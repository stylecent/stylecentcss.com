import { readFileSync } from "node:fs";
import { coreUtils } from "@stylecent/core";
import { describe, expect, it } from "vite-plus/test";
import { extractUtilities } from "@/utils/doc-properties";
import { searchClasses } from "@/utils/search-classes";
import { filterSearchResults } from "@/utils/search-data";
import { extractConfigKeys, extractReference } from "@/utils/search-reference";

const page = (path: string) => readFileSync(`src/content/${path}.mdx`, "utf8");

describe("search reference", () => {
	it("finds the CLI's flags under the section that documents them", () => {
		expect(
			extractReference(page("docs/configuration")).find(
				(e) => e.title === "--allow",
			)?.description,
		).toMatch(/· stylecent lint$/);
	});

	it("finds the lint flags and the bundler plugins' options", () => {
		expect(
			extractReference(page("docs/configuration")).map((e) => e.title),
		).toContain("--allow");
		expect(
			extractReference(page("docs/installation")).map((e) => e.title),
		).toEqual(expect.arrayContaining(["config", "configPath", "cwd"]));
	});

	it("names every stylecent.config.mjs key under Setting up a project", () => {
		const keys = extractConfigKeys(page("docs/configuration")).map(
			(entry) => entry.title,
		);
		expect(keys).toEqual(
			expect.arrayContaining([
				"source",
				"output",
				"safelist",
				"theme.states",
				"theme.keyframes",
			]),
		);
		expect(keys).not.toContain("build");
	});

	it("skips tables that list classes rather than things to type", () => {
		expect(extractReference(page("docs/naming-convention"))).toEqual([]);
	});
});

describe("search by class", () => {
	const paths = Object.fromEntries(
		Object.keys(coreUtils()).map((name) => [name, `/docs/${name}`]),
	);
	const search = (query: string) =>
		searchClasses(query, paths).map(
			({ title, css, path }) => `${title} ${css ?? path.slice(6)}`,
		);

	it.each([
		["mi", "mi: mask-image"],
		["mi:", "mi: mask-image"],
		["@md:mi:", "@md:mi: mask-image"],
		["@md", "@md: @media (min-width: 48rem)"],
		["@c:md:", "@c:md: @container (min-width: 48rem)"],
		["-webkit-line-clamp", "lc: line-clamp"],
		["display", "d: display"],
		["d:f", "d:f display: flex;"],
		["@md:c:3", "@md:c:3 columns: 3;"],
		["h:h:4", "h:h:4 height: 1rem;"],
		["p:1.5", "p:1.5 padding: .375rem;"],
		["mt:-2", "mt:-2 margin-top: -.5rem;"],
		["bin:a", "bi:a break-inside: avoid;"],
		["w:calc(100%-1rem)", "w:calc(100%-1rem) width: calc(100% - 1rem);"],
		["display: flex", "d:f display: flex;"],
		["display:flex;", "d:f display: flex;"],
		["padding: 0.375rem", "p:1.5 padding: .375rem;"],
		["margin-top: -1rem", "mt:-4 margin-top: -1rem;"],
	])("answers %s with %s", (query, first) => {
		expect(search(query)[0]).toBe(first);
	});

	it("lists every property on a shared prefix", () => {
		expect(search("c:").sort()).toEqual([
			"c: color",
			"c: columns",
			"c: cursor",
		]);
	});

	it("completes a value, one class to a page", () => {
		expect(search("bg:ind")).toHaveLength(1);
		expect(search("bg:ind")[0]).toMatch(/^bg:indigo /);
		expect(search("p:1")).toEqual(["p:1 padding: .25rem;"]);
		expect(search("@").length).toBe(3);
	});

	it("puts the class on the page's own row, once and first", () => {
		const page = (title: string, path: string) =>
			({ title, path, category: "docs" }) as const;
		const found = filterSearchResults("mt:2", {
			docs: [page("Margin", "/docs/margin")],
			properties: [page("Margin Top", "/docs/margin#margin-top")],
			reference: [],
			utilities: { "margin-top": "/docs/margin#margin-top" },
		});
		expect(found).toEqual([
			{
				...page("Margin Top", "/docs/margin#margin-top"),
				code: "mt:2",
				description: "margin-top: .5rem;",
			},
		]);
	});

	it.each(["h:4.3", "zz:mi:", "zz:d:f", "margin guide", "", "(", "toString"])(
		"finds no class in %j",
		(query) => {
			expect(search(query)).toEqual([]);
		},
	);

	it("reads a page's tables, one name or several", () => {
		expect(
			extractUtilities(
				'<Reference category="text" name="hyphens" />\n<Reference category="boxModel" names={["height", "max-height"]} />',
			),
		).toEqual([
			{ name: "hyphens" },
			{ name: "height" },
			{ name: "max-height", anchor: "max-height" },
		]);
	});
});
