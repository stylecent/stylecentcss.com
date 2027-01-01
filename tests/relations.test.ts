import { generator, validateClasses } from "@stylecent/nitro";
import { ConfigSchema } from "@stylecent/nitro";
import { merge } from "stylecentcss/merge";
import { describe, expect, it } from "vite-plus/test";

const css = (classes: string[], theme = {}) =>
	generator(new Set(classes), { normalize: false, theme });
const order = (out: string, parts: string[]) => {
	const at = parts.map((part) => out.indexOf(part));
	expect(at).not.toContain(-1);
	expect(at).toEqual([...at].sort((a, b) => a - b));
};

describe("relations", () => {
	it.each([
		["has:c:o:50", ":has(:checked)"],
		["not:lc:o:50", ":not(:last-child)"],
		["parent:f:o:50", ":is(:focus > *)"],
		["prev:i:o:50", ":is(:invalid + *)"],
		["parent:parent:f:o:50", ":is(:is(:focus > *) > *)"],
		["parent:has:i:o:50", ":is(:has(:invalid) > *)"],
		["parent:f:fv:o:50", ":is(:focus > *):focus-visible"],
		["prev:c:b::o:50", ":is(:checked + *):before"],
	])("%s writes %s", (name, selector) => {
		expect(css([name])).toContain(`.${name.replace(/:/g, "\\:")}${selector} {`);
	});

	it("keeps the query hover sits in", () => {
		expect(css(["parent:h:o:50"])).toMatch(
			/^@media \(hover: hover\) \{\n {2}\.parent\\:h\\:o\\:50:is\(:hover > \*\)/,
		);
	});

	it("takes a state the config names", () => {
		expect(
			css(["parent:shown:o:50"], { states: { shown: "[open]" } }),
		).toContain(":is([open] > *)");
	});

	it("refuses a word with no state, and has inside has", () => {
		const bad = [
			"parent:o:50",
			"has:b::o:50",
			"has:has:c:o:50",
			"has:parent:has:c:o:50",
		];
		expect(validateClasses(bad, {}).invalid).toEqual(bad);
	});
});

describe("queries", () => {
	it("puts a wider breakpoint last, past 100rem too", () => {
		order(
			css(["@3xl:o:50", "@md:o:50", "@xxl:o:50"], {
				screens: { "3xl": "112rem" },
			}),
			["48rem", "96rem", "112rem"],
		);
	});

	it("puts the narrowest last under a width", () => {
		order(css(["@c:max-sm:o:50", "@c:max-lg:o:50", "@c:max-md:o:50"]), [
			"(width < 64rem)",
			"(width < 48rem)",
			"(width < 40rem)",
		]);
	});

	it("puts forced colors after the breakpoints", () => {
		order(css(["@fc:bw:1", "@md:bw:0"]), ["48rem", "forced-colors"]);
	});

	it("queries a container by name", () => {
		const theme = { containers: ["sidebar"] };
		expect(css(["cn:sidebar"], theme)).toContain("container-name: sidebar;");
		expect(css(["@c:sidebar:md:o:50"], theme)).toContain(
			"@container sidebar (min-width: 48rem)",
		);
		expect(css(["@c:sidebar:max-md:o:50"], theme)).toContain(
			"@container sidebar (width < 48rem)",
		);
		expect(css(["cn:sidebar", "@c:sidebar:md:o:50"])).toBe("");
	});

	it("names a feature query", () => {
		expect(
			css(["@lanes:o:50"], { supports: { lanes: "(display: grid-lanes)" } }),
		).toContain("@supports (display: grid-lanes) {");
	});

	it.each([
		{ containers: ["md"] },
		{ containers: ["none"] },
		{ supports: { md: "(gap: 1px)" } },
		{ supports: { lanes: "display: grid" } },
		{ states: { parent: "[open]" } },
	])("refuses %o", (theme) => {
		expect(ConfigSchema.safeParse({ theme }).success).toBe(false);
	});
});

describe("merge", () => {
	it("compares within a relation and within a container query", () => {
		expect(merge("parent:h:p:4 p:2 parent:h:p:8")).toBe("p:2 parent:h:p:8");
		expect(merge("has:c:p:4 parent:c:p:8")).toBe("has:c:p:4 parent:c:p:8");
		expect(merge("@c:md:p:4 @c:max-md:p:2 @c:md:p:8")).toBe(
			"@c:max-md:p:2 @c:md:p:8",
		);
	});
});
