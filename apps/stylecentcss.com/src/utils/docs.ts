import { allDocs } from "content-collections";
import UtilityPage from "@/components/utility-page";
import { extractReference } from "@/utils/search-reference";
import { NEWEST, utilityBody, utilityPages } from "@/utils/utility-pages.mjs";

/** Every docs page: the MDX files, then the utility pages the table renders. */
export const docs = [
	...allDocs,
	...utilityPages.map((page) => {
		const content = utilityBody(page);
		return {
			title: page.title,
			description: page.description,
			content,
			slug: page.slug,
			since: page.since,
			_meta: { path: page.slug },
			mdx: () => UtilityPage({ page }),
			wordCount: content.split(/\s+/).length,
			reference: extractReference(content),
		};
	}),
];

export type Doc = (typeof docs)[number];

/** The release that added a page, while it is the newest one that added any. */
export function newIn(doc?: Doc): string | undefined {
	const since = doc && "since" in doc ? doc.since : undefined;
	return since && since === NEWEST ? since : undefined;
}
