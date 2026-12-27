// records the landing's agent session: `pnpm record-session [claude flags]`
import { spawnSync } from "node:child_process";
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
import { pathToFileURL } from "node:url";
import type { Look } from "../src/components/landing/look";
import type { Step, Turn } from "../src/components/landing/session";
import { agentRules } from "../src/utils/agent-rules";

const PROMPTS = [
	"Make the brand a warm orange, and let the page pick up some of that warmth.",
	"Now switch it to dark.",
	"Make the corners rounder, and shape them like squircles.",
	"Show it at phone width, but never wider than the page.",
	"Make the bars grow in when it opens.",
];
const LINT = "npx stylecent lint";
const LANDING = "src/components/landing";
const OUT = `${LANDING}/session.ts`;

const app = mkdtempSync(join(tmpdir(), "stylecent-session-"));
const lookFile = join(app, "src/look.ts");
mkdirSync(join(app, "src"));
mkdirSync(join(app, "node_modules/.bin"), { recursive: true });
for (const file of ["look.ts", "demo-app.tsx", "themes.ts"])
	cpSync(join(LANDING, file), join(app, "src", file));
for (const name of ["stylecentcss", "@stylecent", "clsx"])
	symlinkSync(resolve("node_modules", name), join(app, "node_modules", name));
symlinkSync(
	resolve("../../packages/cli/dist/cli.mjs"),
	join(app, "node_modules/.bin/stylecent"),
);
cpSync("stylecent.config.mjs", join(app, "stylecent.config.mjs"));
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

const turns: Turn[] = [];
const start = await readLook();
let source = readFileSync(lookFile, "utf8");

for (const prompt of PROMPTS) {
	const { stdout, status } = spawnSync(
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
		{ cwd: app, encoding: "utf8", maxBuffer: 2 ** 28 },
	);
	if (status) throw new Error(stdout);
	writeFileSync(join(app, `turn-${turns.length}.jsonl`), stdout);

	const steps: Step[] = [];
	const calls = new Map<string, Block>();
	const blocks: Block[] = stdout
		.trim()
		.split("\n")
		.map((line) => JSON.parse(line))
		.filter(({ type }) => type === "assistant" || type === "user")
		.flatMap(({ message }) => message.content);
	let say = "";
	for (const block of blocks) {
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
				file: input.file_path.replace(`${app}/`, ""),
			});
		if (
			name === "Edit" &&
			input.file_path === lookFile &&
			source.includes(input.old_string)
		) {
			// each edit is applied again here, to know the look it left
			source = source.replace(input.old_string, () => input.new_string);
			writeFileSync(lookFile, source);
			steps.push({
				kind: "edit",
				file: input.file_path.replace(`${app}/`, ""),
				added: count(input.new_string),
				removed: count(input.old_string),
				look: await readLook(),
			});
		}
		if (name === "Bash" && input.command.includes("stylecent lint")) {
			// a call the sandbox refused printed no report
			if (!/Stylecent generates|does not generate/.test(output)) continue;
			// one class a line, with its closest match when it has one
			const wrong = output.matchAll(
				/^. {13}(\S+)(?: did you mean (\S+)\?)?$/gm,
			);
			steps.push({
				kind: "lint",
				wrong: [...wrong].map(([, name, near]) => ({ name, near })),
			});
		}
	}
	const last = steps.findLast(({ kind }) => kind === "lint");
	if (last?.kind !== "lint" || last.wrong.length)
		throw new Error(`"${prompt}" ended without a clean lint: ${say}`);
	turns.push({ prompt, steps });
}

const types = readFileSync(OUT, "utf8").split("// recorded")[0];
writeFileSync(
	OUT,
	`${types}// recorded
export const start: Look = ${JSON.stringify(start, null, "\t")};

export const turns: Turn[] = ${JSON.stringify(turns, null, "\t")};
`,
);
cpSync(OUT, join(app, "session.ts"));
console.log(`${OUT} written. The transcript is in ${app}.`);
