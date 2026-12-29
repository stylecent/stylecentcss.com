import { coreUtils, declarations } from "@stylecent/core";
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
			for (const raw of Object.values(utility.values)) {
				for (const [property, value] of declarations(utility, raw)) {
					if (lexer.matchProperty(property, value).error)
						invalid.add(`${property}: ${value}`);
				}
			}
		}
		expect([...invalid].sort()).toEqual(UNLISTED);
	});
});
