import { coreUtils } from "@stylecent/core";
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
		for (const { properties, values } of Object.values(coreUtils())) {
			for (const property of properties) {
				for (const value of Object.values(values)) {
					if (lexer.matchProperty(property, value).error)
						invalid.add(`${property}: ${value}`);
				}
			}
		}
		expect([...invalid].sort()).toEqual(UNLISTED);
	});
});
