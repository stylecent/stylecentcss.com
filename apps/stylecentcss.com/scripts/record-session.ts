// records the landing's agent session: `pnpm record-session [claude flags]`
import { spawn } from "node:child_process";
import {
	cpSync,
	mkdirSync,
	mkdtempSync,
	readFileSync,
	symlinkSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { createInterface } from "node:readline";
import { pathToFileURL } from "node:url";
import type { Step, Turn } from "../src/components/landing/session";
import { agentRules } from "../src/utils/agent-rules";
import type { Look } from "./session/src/look";

const PROMPTS = [
	"Make the brand a warm orange, and let the page pick up some of that warmth.",
	"Now switch it to dark.",
	"Make the corners rounder, and shape them like squircles.",
	"Show it at phone width, but never wider than the page.",
	"Make the bars grow in when it opens.",
];
const LINT = "npx stylecent lint";
const PROJECT = "scripts/session";
const OUT = "src/components/landing/session.ts";

const app = mkdtempSync(join(tmpdir(), "stylecent-session-"));
const lookFile = join(app, "src/look.ts");
cpSync(PROJECT, app, { recursive: true });
mkdirSync(join(app, "node_modules/.bin"), { recursive: true });
for (const name of ["stylecentcss", "@stylecent", "clsx"])
	symlinkSync(resolve("node_modules", name), join(app, "node_modules", name));
symlinkSync(
	resolve("../../packages/cli/dist/cli.mjs"),
	join(app, "node_modules/.bin/stylecent"),
);
writeFileSync(join(app, "package.json"), '{ "type": "module" }\n');
writeFileSync(
	join(app, "CLAUDE.md"),
	`${agentRules().replace("pnpm dlx stylecentcss lint", LINT)}
## This project

- \`src/look.ts\` holds the whole look of the app in \`src/demo-app.tsx\`. Change only that file.
- Run lint after every edit, as \`npx stylecent lint\` on its own. It is installed, and it suggests the closest class for one that does not exist, so it settles a class you are unsure of.
`,
);

let version = 0;
const readLook = async (): Promise<Look> =>
	(await import(`${pathToFileURL(lookFile).href}?v=${version++}`)).look;

interface Block {
	type: string;
	id?: string;
	name?: string;
	text?: string;
	input?: Record<string, string>;
	tool_use_id?: string;
	content?: unknown;
}

const count = (text = "") => text.split("\n").length;
const trimmed = (text: string) => text.split("\n").map((line) => line.trim());

const turns: Turn[] = [];
let { brand } = await readLook();
let source = readFileSync(lookFile, "utf8");

for (const prompt of PROMPTS) {
	const child = spawn(
		"claude",
		[
			"-p",
			prompt,
			...(turns.length ? ["--continue"] : []),
			"--output-format=stream-json",
			"--verbose",
			"--setting-sources=project",
			"--strict-mcp-config",
			"--tools=Read,Edit,Bash",
			"--allowedTools=Read,Edit,Bash(npx stylecent lint:*),Bash(npx --no-install stylecent lint:*)",
			...process.argv.slice(2),
		],
		{ cwd: app, stdio: ["ignore", "pipe", "inherit"] },
	);
	// each line is stamped as it arrives, so the replay keeps the agent's pauses
	const began = performance.now();
	const lines: { at: number; line: string }[] = [];
	for await (const line of createInterface({ input: child.stdout }))
		lines.push({ at: (performance.now() - began) / 1000, line });
	writeFileSync(
		join(app, `turn-${turns.length}.jsonl`),
		lines.map(({ line }) => line).join("\n"),
	);

	const steps: Step[] = [];
	const calls = new Map<string, Block>();
	const blocks = lines
		.map(({ at, line }) => ({ at, ...JSON.parse(line) }))
		.filter(({ type }) => type === "assistant" || type === "user")
		.flatMap(({ at, message }) =>
			message.content.map((block: Block) => ({ at, block })),
		) as { at: number; block: Block }[];
	let previous = 0;
	const since = (at: number) => {
		const after = Number((at - previous).toFixed(1));
		previous = at;
		return after;
	};
	let say = "";
	for (const { at, block } of blocks) {
		if (block.type === "text" && block.text) say = block.text.trim();
		if (block.type === "tool_use" && block.id) calls.set(block.id, block);
		if (block.type !== "tool_result") continue;
		const { name, input = {} } = calls.get(block.tool_use_id ?? "") ?? {};
		const output =
			typeof block.content === "string"
				? block.content
				: JSON.stringify(block.content);
		if (name === "Read")
			steps.push({
				kind: "read",
				after: since(at),
				file: input.file_path.replace(`${app}/`, ""),
				lines: count(readFileSync(input.file_path, "utf8").trimEnd()),
			});
		if (
			name === "Edit" &&
			input.file_path === lookFile &&
			source.includes(input.old_string)
		) {
			const line = count(source.slice(0, source.indexOf(input.old_string)));
			// each edit is applied again here, to know the brand color it left
			source = source.replace(input.old_string, () => input.new_string);
			writeFileSync(lookFile, source);
			const next = (await readLook()).brand;
			steps.push({
				kind: "edit",
				after: since(at),
				file: input.file_path.replace(`${app}/`, ""),
				line,
				was: trimmed(input.old_string),
				now: trimmed(input.new_string),
				...(next !== brand && { brand: next }),
			});
			brand = next;
		}
		if (name === "Bash" && input.command.includes("stylecent lint")) {
			// a check before any edit has nothing new to report
			if (!steps.some(({ kind }) => kind === "edit")) continue;
			// a call the sandbox refused printed no report
			if (!/Stylecent generates|does not generate/.test(output)) continue;
			// one class a line, with its closest match when it has one
			const wrong = output.matchAll(
				/^. {13}(\S+)(?: did you mean (\S+)\?)?$/gm,
			);
			steps.push({
				kind: "lint",
				after: since(at),
				wrong: [...wrong].map(([, name, near]) => ({ name, near })),
			});
		}
	}
	const last = steps.findLast(({ kind }) => kind === "lint");
	if (last?.kind !== "lint" || last.wrong.length)
		throw new Error(`"${prompt}" ended without a clean lint: ${say}`);
	turns.push({ prompt, steps, seconds: Math.round(lines.at(-1)?.at ?? 0) });
}

const types = readFileSync(OUT, "utf8").split("// recorded")[0];
writeFileSync(
	OUT,
	`${types}// recorded
export const turns: Turn[] = ${JSON.stringify(turns, null, "\t")};
`,
);
cpSync(OUT, join(app, "session.ts"));
console.log(`${OUT} written. The transcript is in ${app}.`);
