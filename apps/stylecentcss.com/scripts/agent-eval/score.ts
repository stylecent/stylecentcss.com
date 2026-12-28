import { validateClasses } from "@stylecent/nitro";

export interface Score {
	valid: string[];
	invalid: string[];
}

const decode = (value: string) =>
	value
		.replaceAll("&gt;", ">")
		.replaceAll("&lt;", "<")
		.replaceAll("&quot;", '"')
		.replaceAll("&#39;", "'")
		.replaceAll("&amp;", "&");

/** Sorts the distinct classes of an HTML answer into real and made up. */
export function scoreAnswer(html: string): Score {
	const classes = new Set<string>();
	// every token counts, so a malformed class is not skipped the way lint skips it
	for (const [, double, single] of html.matchAll(
		/\sclass\s*=\s*(?:"([^"]*)"|'([^']*)')/g,
	)) {
		for (const name of decode(double ?? single ?? "").split(/\s+/)) {
			if (name) classes.add(name);
		}
	}
	return validateClasses(classes, {});
}

/** The share of classes that exist, across every answer. */
export function share(scores: Score[]): number {
	const valid = scores.reduce((sum, score) => sum + score.valid.length, 0);
	const total = scores.reduce(
		(sum, score) => sum + score.valid.length + score.invalid.length,
		0,
	);
	return total === 0 ? 0 : valid / total;
}
