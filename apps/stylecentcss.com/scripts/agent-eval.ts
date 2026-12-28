// measures how often an agent writes classes that exist: `pnpm agent-eval [--model id] [--only name]`
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseArgs } from "node:util";
import Anthropic from "@anthropic-ai/sdk";
import { agentRules } from "../src/utils/agent-rules";
import { PROMPTS } from "./agent-eval/prompts";
import { type Score, scoreAnswer, share } from "./agent-eval/score";

const { values: flags } = parseArgs({
	options: {
		model: { type: "string", default: "claude-opus-5-6" },
		only: { type: "string" },
	},
});
const AT_ONCE = 20;
const TASK =
	"Style it with Stylecent, the atomic CSS library. Answer with one HTML fragment and nothing else: every style in a class attribute, with no style element, no style attribute and no script. You have no tools, so nothing can be looked up or linted.";

const client = new Anthropic({ maxRetries: 5 });
const out = mkdtempSync(join(tmpdir(), "stylecent-agent-eval-"));

interface Answer {
	name: string;
	rules: boolean;
	score: Score;
	cost: { input: number; output: number };
}

async function ask(name: string, rules: boolean): Promise<Answer> {
	const prompt = PROMPTS[name as keyof typeof PROMPTS];
	const message = await client.messages
		.stream({
			model: flags.model,
			max_tokens: 32000,
			output_config: { effort: "medium" },
			...(rules && { system: agentRules() }),
			messages: [{ role: "user", content: `${prompt}\n\n${TASK}` }],
		})
		.finalMessage();
	// a cut or refused answer has no fair score
	if (message.stop_reason !== "end_turn")
		throw new Error(`${name} stopped with ${message.stop_reason}`);

	const html = message.content
		.map((block) => (block.type === "text" ? block.text : ""))
		.join("");
	writeFileSync(join(out, `${name}.${rules ? "with" : "without"}.html`), html);
	const score = scoreAnswer(html);
	if (score.valid.length + score.invalid.length === 0)
		throw new Error(`${name} answered with no classes`);
	const { input_tokens: input, output_tokens: output } = message.usage;
	return { name, rules, score, cost: { input, output } };
}

const names = Object.keys(PROMPTS).filter(
	(name) => !flags.only || name === flags.only,
);
if (names.length === 0) throw new Error(`No prompt is named ${flags.only}`);

const queue = names.flatMap((name) => [
	{ name, rules: false },
	{ name, rules: true },
]);
const answers: Answer[] = [];
await Promise.all(
	Array.from({ length: AT_ONCE }, async () => {
		for (let next = queue.shift(); next; next = queue.shift())
			answers.push(await ask(next.name, next.rules));
	}),
);

const percent = (value: number) => `${(value * 100).toFixed(1)}%`;
const scoresOf = (rules: boolean, name?: string) =>
	answers
		.filter((one) => one.rules === rules && (!name || one.name === name))
		.map((one) => one.score);
const invalidOf = (rules: boolean) =>
	scoresOf(rules).flatMap((score) => score.invalid);

console.table(
	Object.fromEntries(
		names.map((name) => [
			name,
			{
				without: percent(share(scoresOf(false, name))),
				with: percent(share(scoresOf(true, name))),
			},
		]),
	),
);
for (const rules of [false, true]) {
	const scores = scoresOf(rules);
	const clean = scores.filter((score) => score.invalid.length === 0).length;
	console.log(
		`${rules ? "With" : "Without"} agents.md: ${percent(share(scores))} of classes exist, ${clean} of ${scores.length} answers have no made-up class`,
	);
}
console.log(`Made up with agents.md: ${invalidOf(true).join(" ") || "none"}`);
const spent = (kind: "input" | "output") =>
	answers.reduce((sum, one) => sum + one.cost[kind], 0);
console.log(
	`${flags.model}: ${spent("input")} tokens in, ${spent("output")} out. Answers in ${out}`,
);
