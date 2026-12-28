import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vite-plus/test";
import { utilityPages } from "../src/utils/utility-pages.mjs";
import { rootDir } from "./helpers";

const slugs = [
	...readdirSync(join(rootDir, "src/content/docs"))
		.filter((file) => file.endsWith(".mdx"))
		.map((file) => file.replace(/\.mdx$/, "")),
	...utilityPages.map((page) => page.slug),
];

describe("social images", () => {
	it("has a close-up for every docs page, from `pnpm record-og`", () => {
		const missing = slugs.filter(
			(slug) => !existsSync(join(rootDir, "og", `${slug}.png`)),
		);
		expect(missing).toEqual([]);
	});

	it("keeps no close-up of a page that is gone", () => {
		const known = new Set([...slugs, "home", "home-dark"]);
		const stale = readdirSync(join(rootDir, "og"))
			.filter((file) => file.endsWith(".png"))
			.map((file) => file.replace(/\.png$/, ""))
			.filter((name) => !known.has(name));
		expect(stale).toEqual([]);
	});
});
