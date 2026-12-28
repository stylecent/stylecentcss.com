import type { RootContent } from "mdast";
import type { MdxJsxFlowElement } from "mdast-util-mdx-jsx";
import { type CodeToken, tokenLines } from "@/lib/highlighter";
import { type Baseline, baselineFor } from "@/utils/baseline";
import { COLOR_FAMILIES, generateShades, toHex } from "@/utils/colors";
import {
	attrs,
	expressionStrings,
	inlineText,
	parseMdx,
} from "@/utils/mdx-markdown";
import {
	type Category,
	getReferenceData,
	type ReferenceRow,
} from "@/utils/stylecent";

/** One piece of a docs page, as its social image draws it. */
export type TopBlock =
	| { kind: "heading"; text: string }
	| { kind: "text"; words: { text: string; code: boolean }[] }
	| { kind: "code"; tabs: string[]; lines: CodeToken[][] }
	| { kind: "table"; rows: ReferenceRow[] }
	| { kind: "palette"; families: { name: string; shades: string[] }[] };

/** What a docs page shows before anyone scrolls. */
export interface PageTop {
	title: string;
	description: string;
	baseline: Baseline | null;
	blocks: TopBlock[];
}

// more than the image has room for, so the frame always crops the last one
const BLOCKS = 6;
const ROWS = 8;
const LINES = 12;

function words(node: RootContent): { text: string; code: boolean }[] {
	const out: { text: string; code: boolean }[] = [];
	const visit = (child: RootContent) => {
		if (child.type === "inlineCode") {
			out.push({ text: child.value, code: true });
		} else if ("children" in child && child.type !== "paragraph") {
			for (const inner of child.children) visit(inner as RootContent);
		} else {
			const value = inlineText(child);
			value.split(/\s+/).forEach((word, i) => {
				const last = out.at(-1);
				// punctuation right after a code span belongs to it
				if (i === 0 && last && /^[.,:;)]+$/.test(word)) last.text += word;
				else if (word) out.push({ text: word, code: false });
			});
		}
	};
	if ("children" in node) {
		for (const child of node.children) visit(child as RootContent);
	}
	return out;
}

function code(
	node: Extract<RootContent, { type: "code" }>,
	tabs: string[],
): TopBlock {
	const lines = tokenLines(node.value, node.lang ?? "text");
	return { kind: "code", tabs, lines: lines.slice(0, LINES) };
}

const fileName = (meta?: string | null) =>
	/title="([^"]+)"/.exec(meta ?? "")?.[1];

function read(nodes: RootContent[]): TopBlock[] {
	return nodes.flatMap((node): TopBlock[] => {
		if (node.type === "heading") {
			return [{ kind: "heading", text: inlineText(node) }];
		}
		if (node.type === "paragraph") {
			return [{ kind: "text", words: words(node) }];
		}
		if (node.type === "code") {
			return [code(node, [fileName(node.meta) ?? node.lang ?? "text"])];
		}
		if (node.type !== "mdxJsxFlowElement") return [];
		return component(node);
	});
}

function component(node: MdxJsxFlowElement): TopBlock[] {
	const a = attrs(node);
	if (node.name === "Reference") {
		const name = a.name ?? expressionStrings(node, "names")[0];
		const data = name && getReferenceData(a.category as Category, name);
		return data ? [{ kind: "table", rows: data.rows.slice(0, ROWS) }] : [];
	}
	if (node.name === "Palette") {
		const families = COLOR_FAMILIES.slice(0, ROWS).map(({ name, color }) => ({
			name,
			shades: Object.values(generateShades(color)).map(toHex),
		}));
		return [{ kind: "palette", families }];
	}
	const children = node.children as RootContent[];
	if (node.name === "CodeGroup") {
		const fences = children.filter((child) => child.type === "code");
		const tabs = fences.map((f) => fileName(f.meta) ?? f.lang ?? "text");
		return fences[0] ? [code(fences[0], tabs)] : [];
	}
	if (node.name === "Step" && a.title) {
		return [{ kind: "heading", text: a.title }, ...read(children)];
	}
	return node.name === "Stepper" ? read(children) : [];
}

/** Reads the top of a docs page from its source. */
export function pageTop(doc: {
	title: string;
	description?: string;
	content: string;
}): PageTop {
	const path = /<Availability path="([^"]+)"/.exec(doc.content)?.[1];
	return {
		title: doc.title,
		description: doc.description ?? "",
		baseline: path ? baselineFor(path) : null,
		blocks: read(parseMdx(doc.content)).slice(0, BLOCKS),
	};
}
