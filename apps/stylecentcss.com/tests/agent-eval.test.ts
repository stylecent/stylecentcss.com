import { describe, expect, it } from "vite-plus/test";
import { scoreAnswer, share } from "../scripts/agent-eval/score";

describe("agent eval", () => {
	it("sorts real classes from made-up ones", () => {
		const score = scoreAnswer(
			`<p class="d:f p:4 d:f">a</p><p class='h:bg:indigo-7 p-4'>b</p>`,
		);
		expect(score.valid).toEqual(["d:f", "p:4", "h:bg:indigo-7"]);
		expect(score.invalid).toEqual(["p-4"]);
	});

	it("counts malformed classes against the answer", () => {
		expect(
			scoreAnswer(`<p class="w-[37px] [&amp;>p]:m-0">a</p>`).invalid,
		).toEqual(["w-[37px]", "[&>p]:m-0"]);
	});

	it("reads only class attributes", () => {
		expect(scoreAnswer(`<p data-class="nope">class of 2026</p>`)).toEqual({
			valid: [],
			invalid: [],
		});
	});

	it("pools classes across answers", () => {
		const scores = [
			{ valid: ["d:f", "p:4", "m:0"], invalid: [] },
			{ valid: [], invalid: ["p-4"] },
		];
		expect(share(scores)).toBe(0.75);
		expect(share([])).toBe(0);
	});
});
