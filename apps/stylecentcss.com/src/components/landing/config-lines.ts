import { highlight } from "@/lib/highlighter";

/** A line of a config file: its text, its highlighted markup and the part it sets. */
export interface ConfigLine {
	text: string;
	html: string;
	key?: string;
}

/** Highlights a config line by line, so the client can mark some without a highlighter. */
export function configLines(
	rows: [text: string, key?: string][],
): ConfigLine[] {
	const html = highlight(rows.map(([text]) => text).join("\n"), "js");
	const inner = html.slice(
		html.indexOf("<code>") + 6,
		html.lastIndexOf("</code>"),
	);
	const lines = inner.split("\n");
	return rows.map(([text, key], i) => ({ text, key, html: lines[i] }));
}
