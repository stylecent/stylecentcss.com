import { coreUtils, declarations, valueOf } from "@stylecent/core";
import { lexer } from "css-tree";
import { describe, expect, it } from "vite-plus/test";

// real CSS that css-tree's tables lack
const UNLISTED = [
	"text-align: justify-all",
	"text-orientation: sideways-right",
];

describe("core values", () => {
	it("writes only declarations CSS accepts", () => {
		const invalid = new Set<string>();
		for (const utility of Object.values(coreUtils())) {
			const { numbers, values } = utility;
			const steps = numbers ? numbers.max / numbers.step + 1 : 0;
			const scale = Array.from({ length: steps }, (_, i) =>
				valueOf(utility, String(i * (numbers?.step ?? 1))),
			);
			expect(scale, utility.slug).not.toContain(undefined);
			for (const raw of [...Object.values(values), ...(scale as string[])]) {
				for (const [property, value] of declarations(utility, raw)) {
					if (lexer.matchProperty(property, value).error)
						invalid.add(`${property}: ${value}`);
				}
			}
		}
		expect([...invalid].sort()).toEqual(UNLISTED);
	});
});
