import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vite-plus/test";
import { pageTop } from "../src/utils/page-top";
import { utilityBody, utilityPages } from "../src/utils/utility-pages.mjs";
import { rootDir } from "./helpers";

const DOCS = join(rootDir, "src/content/docs");
const pages = [
	...readdirSync(DOCS)
		.filter((file) => file.endsWith(".mdx"))
		.map((file) => ({
			title: file,
			content: readFileSync(join(DOCS, file), "utf8").replace(
				/^---\n[\s\S]*?\n---\n/,
				"",
			),
		})),
	...utilityPages.map((page) => ({
		title: page.slug,
		content: utilityBody(page),
	})),
];

describe("social images", () => {
	it("finds code, a table or a palette on every docs page", () => {
		const bare = pages.filter(
			(page) =>
				!pageTop(page).blocks.some(
					({ kind }) => kind !== "heading" && kind !== "text",
				),
		);
		expect(bare.map((page) => page.title)).toEqual([]);
	});
});
