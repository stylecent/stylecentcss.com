import { BY_VALUE, BY_VAR, PREFIXES, VARIANTS } from "./merge-map";

const SHORTHANDS: Record<string, string[]> = {
	padding: ["padding-inline", "padding-block"],
	"padding-inline": ["padding-inline-start", "padding-inline-end"],
	"padding-block": ["padding-block-start", "padding-block-end"],
	margin: ["margin-inline", "margin-block"],
	"margin-inline": ["margin-inline-start", "margin-inline-end"],
	"margin-block": ["margin-block-start", "margin-block-end"],
	inset: ["inset-inline", "inset-block"],
	"inset-inline": ["inset-inline-start", "inset-inline-end"],
	"inset-block": ["inset-block-start", "inset-block-end"],
	columns: ["column-width", "column-count"],
	gap: ["row-gap", "column-gap"],
	overflow: ["overflow-x", "overflow-y"],
	"overscroll-behavior": ["overscroll-behavior-x", "overscroll-behavior-y"],
	"place-content": ["align-content", "justify-content"],
	"place-items": ["align-items", "justify-items"],
	"place-self": ["align-self", "justify-self"],
	"border-block-width": ["border-block-start-width", "border-block-end-width"],
	"border-inline-width": [
		"border-inline-start-width",
		"border-inline-end-width",
	],
	"corner-shape": ["corner-block-start-shape", "corner-block-end-shape"],
	"corner-block-start-shape": [
		"corner-start-start-shape",
		"corner-start-end-shape",
	],
	"corner-block-end-shape": ["corner-end-start-shape", "corner-end-end-shape"],
	"corner-inline-start-shape": [
		"corner-start-start-shape",
		"corner-end-start-shape",
	],
	"corner-inline-end-shape": ["corner-start-end-shape", "corner-end-end-shape"],
	"corner-top-shape": ["corner-top-left-shape", "corner-top-right-shape"],
	"corner-bottom-shape": [
		"corner-bottom-left-shape",
		"corner-bottom-right-shape",
	],
	"corner-left-shape": ["corner-top-left-shape", "corner-bottom-left-shape"],
	"corner-right-shape": ["corner-top-right-shape", "corner-bottom-right-shape"],
	"scroll-margin": [
		"scroll-margin-inline-start",
		"scroll-margin-inline-end",
		"scroll-margin-block-start",
		"scroll-margin-block-end",
	],
	"scroll-padding": [
		"scroll-padding-inline-start",
		"scroll-padding-inline-end",
		"scroll-padding-block-start",
		"scroll-padding-block-end",
	],
	flex: ["flex-grow", "flex-shrink", "flex-basis"],
	"grid-column": ["grid-column-start", "grid-column-end"],
	"grid-row": ["grid-row-start", "grid-row-end"],
	"text-decoration": [
		"text-decoration-line",
		"text-decoration-style",
		"text-decoration-color",
		"text-decoration-thickness",
	],
	"border-width": ["border-block-width", "border-inline-width"],
	"border-color": ["border-block-color", "border-inline-color"],
	"border-radius": [
		"border-start-start-radius",
		"border-start-end-radius",
		"border-end-start-radius",
		"border-end-end-radius",
	],
};

// the same four edges by side; an axis maps to them only through the writing mode
const PHYSICAL: Record<string, string[]> = {
	"scroll-margin": [
		"scroll-margin-top",
		"scroll-margin-right",
		"scroll-margin-bottom",
		"scroll-margin-left",
	],
	"scroll-padding": [
		"scroll-padding-top",
		"scroll-padding-right",
		"scroll-padding-bottom",
		"scroll-padding-left",
	],
	"corner-shape": [
		"corner-top-left-shape",
		"corner-top-right-shape",
		"corner-bottom-right-shape",
		"corner-bottom-left-shape",
	],
	padding: ["padding-top", "padding-right", "padding-bottom", "padding-left"],
	inset: ["top", "right", "bottom", "left"],
	margin: ["margin-top", "margin-right", "margin-bottom", "margin-left"],
	"border-width": [
		"border-top-width",
		"border-right-width",
		"border-bottom-width",
		"border-left-width",
	],
	"border-color": [
		"border-top-color",
		"border-right-color",
		"border-bottom-color",
		"border-left-color",
	],
	"border-radius": [
		"border-top-left-radius",
		"border-top-right-radius",
		"border-bottom-right-radius",
		"border-bottom-left-radius",
	],
};

// the same two edges, named by side and by flow, in horizontal text
const EDGES: [string[], string[]][] = [
	...["margin", "padding", "scroll-margin", "scroll-padding"].flatMap((p) =>
		edges((side) => `${p}-${side}`, `${p}-`),
	),
	...edges((side) => side, "inset-"),
	...edges((side) => `border-${side}-width`, "border-", "-width"),
	...["radius", "shape"].flatMap((end) => {
		const corner = end === "radius" ? "border" : "corner";
		const pair = (a: string, b: string) => [
			`${corner}-${a}-${end}`,
			`${corner}-${b}-${end}`,
		];
		return [
			[pair("top-left", "top-right"), pair("start-start", "start-end")],
			[pair("bottom-left", "bottom-right"), pair("end-start", "end-end")],
		] as [string[], string[]][];
	}),
];

function edges(
	side: (name: string) => string,
	before: string,
	after = "",
): [string[], string[]][] {
	const flow = (axis: string) =>
		["start", "end"].map((end) => `${before}${axis}-${end}${after}`);
	return [
		[[side("left"), side("right")], flow("inline")],
		[[side("top"), side("bottom")], flow("block")],
	];
}

// marks an edge its axis covered, which never adds up to a whole shorthand
const viaAxis = (edge: string) => `axis:${edge}`;

/** The edges a class replaces by setting the same axis under its other names. */
function axisEdges(set: Set<string>): string[] {
	return EDGES.flatMap(([a, b]) => [
		...(a.every((edge) => set.has(edge)) ? b : []),
		...(b.every((edge) => set.has(edge)) ? a : []),
	]).map(viaAxis);
}

function expand(property: string, into: Set<string>): void {
	const parts = SHORTHANDS[property];
	if (!parts) {
		into.add(property);
		return;
	}
	for (const part of parts) expand(part, into);
}

interface Resolved {
	variant: string;
	/** Per property, the sets of longhands that each cover it whole. */
	properties: string[][][];
	/** The edges it replaces under their other names. */
	axis: string[];
}

const CACHE = new Map<string, Resolved | null>();

function splitVariants(className: string): { variant: string; base: string } {
	let variant = "";
	let rest = className;

	while (rest.includes(":")) {
		const match = /^(@c:[a-z0-9-]+|@?[a-z0-9-]+)(::|:)/.exec(rest);
		if (!match) break;

		const [full, name = "", separator] = match;
		const token = `${name}${separator}`;
		if (!VARIANTS.has(token)) break;

		// a leading token is a variant only if what follows still holds a colon,
		// so `h:4` is a height and `h:h:4` is a height under hover
		const remainder = rest.slice(full.length);
		if (!remainder.includes(":")) break;

		variant += token;
		rest = remainder;
	}

	return { variant, base: rest };
}

function resolve(className: string): Resolved | null {
	const cached = CACHE.get(className);
	if (cached !== undefined) return cached;

	const { variant, base: withOpacity } = splitVariants(className);
	const base = withOpacity.split("/")[0] ?? "";

	const colon = base.indexOf(":");
	const prefix = colon === -1 ? base : base.slice(0, colon);
	if (!PREFIXES[prefix]) {
		CACHE.set(className, null);
		return null;
	}

	const value = colon === -1 ? "" : base.slice(colon + 1);
	const properties =
		(value.startsWith("var(") ? BY_VAR[prefix] : BY_VALUE[prefix]?.[value]) ??
		PREFIXES[prefix];

	const sets = properties.map((property) => {
		const longhands = new Set<string>();
		expand(property, longhands);
		const sides = PHYSICAL[property];
		return sides ? [[...longhands], sides] : [[...longhands]];
	});
	const resolved = {
		variant,
		properties: sets,
		axis: axisEdges(new Set(sets.flat(2))),
	};
	CACHE.set(className, resolved);
	return resolved;
}

/** What `merge` accepts: class strings, and the falsy values a condition such as `count && "ml:6"` leaves behind. */
export type ClassValue = string | number | boolean | null | undefined;

export function merge(...input: ClassValue[]): string {
	// only strings are classes; 0, false and the rest drop out
	const classes = input
		.filter((value): value is string => typeof value === "string")
		.join(" ")
		.split(/\s+/)
		.filter(Boolean);

	const kept: string[] = [];
	const covered = new Map<string, Set<string>>();

	for (const className of classes.reverse()) {
		const resolved = resolve(className);

		if (!resolved) {
			kept.push(className);
			continue;
		}

		const seen = covered.get(resolved.variant) ?? new Set<string>();
		const redundant = resolved.properties.every((sets) =>
			sets.some(
				(set) =>
					set.every((longhand) => seen.has(longhand)) ||
					set.every((longhand) => seen.has(viaAxis(longhand))),
			),
		);
		if (redundant) continue;

		for (const longhand of resolved.properties.flat(2)) seen.add(longhand);
		for (const edge of resolved.axis) seen.add(edge);
		covered.set(resolved.variant, seen);
		kept.push(className);
	}

	return kept.reverse().join(" ");
}
