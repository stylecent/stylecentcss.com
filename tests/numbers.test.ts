import { coreUtils, numberFor, valueOf } from "@stylecent/core";
import { generator, suggestClasses, validateClasses } from "@stylecent/nitro";
import { describe, expect, it } from "vite-plus/test";
import { merge } from "stylecentcss/merge";
import { tokenizer } from "../packages/nitro/src/tokenizer";

const css = (name: string) =>
	generator(new Set([name]), { normalize: false } as never);

describe("Number scales", () => {
	it.each([
		["p:1.25", "padding: .3125rem;"],
		["p:1.5", "padding: .375rem;"],
		["p:1.75", "padding: .4375rem;"],
		["p:0.25", "padding: .0625rem;"],
		["h:383.75", "height: 95.9375rem;"],
		["h:384", "height: 96rem;"],
		["w:0", "width: 0;"],
		["mt:-1.5", "margin-top: -.375rem;"],
		["@md:h:g:2.5", "gap: .625rem;"],
		["tr:1.5", "translate: .375rem .375rem;"],
		["tr:-1.5", "translate: -.375rem -.375rem;"],
		["ttx:-1.5", "transform: translateX(-.375rem);"],
		["fb:4.5", "flex-basis: 1.125rem;"],
		["per:0.5", "perspective: .125rem;"],
		["bs:1.5", "border-spacing: .375rem;"],
		["bg:white/7", "7%, transparent)"],
	])("%s writes %s", (className, declaration) => {
		expect(css(className)).toContain(declaration);
		expect(css(className)).not.toContain("calc(");
	});

	it("refuses a number off the scale, or spelled another way", () => {
		const off = ["h:385", "h:384.25", "h:4.3", "h:37px", "h:4.125", "p:-1.5"];
		const spelled = ["h:1.50", "h:1.0", "h:.5", "h:01", "h:1.", "h:1e1"];
		const whole = ["gtc:1.5", "gcs:1.5", "zi:10.5", "or:1.5", "cco:1.5"];
		const opacity = ["bg:white/100", "bg:white/7.5", "bg:white/07"];
		const all = [...off, ...spelled, ...whole, ...opacity];
		expect(validateClasses(all, {} as never).valid).toEqual([]);
	});

	it.each([
		["p:1.3", "p:1.25"],
		["p-1.5", "p:1.5"],
		["h:385", "h:384"],
		["h:4.4", "h:4.5"],
		["@md:h:h:4.4", "@md:h:h:4.5"],
		["mt:-1.3", "mt:-1.25"],
		["mt--1.5", "mt:-1.5"],
		["gap-1.5", "g:1.5"],
	])("answers %s with %s", (from, to) => {
		expect(suggestClasses([from], {}).get(from)).toBe(to);
	});

	it("reads a number back from the value it writes", () => {
		for (const utility of Object.values(coreUtils())) {
			for (const key of utility.numbers ? ["0", "0.25", "1.5", "8"] : []) {
				const value = valueOf(utility, key) ?? "";
				expect(numberFor(utility, value), utility.slug).toBe(key);
			}
			expect(numberFor(utility, ".3rem")).toBeUndefined();
		}
	});

	it("is read from a file and merged like any other value", () => {
		const found = tokenizer('<p className="p:1.5 @md:mt:-2.25" />', "a.tsx");
		expect([...found]).toEqual(
			expect.arrayContaining(["p:1.5", "@md:mt:-2.25"]),
		);
		expect(merge("p:1.5 p:2")).toBe("p:2");
		expect(merge("pt:4 p:1.5")).toBe("p:1.5");
	});
});
