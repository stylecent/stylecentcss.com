import {
	acceptsNegative,
	coreUtils,
	mediaQueries,
	numberFor,
	type Utility,
	valueOf,
} from "@stylecent/core";
import { generator } from "@stylecent/nitro/browser";

/** Where each utility is documented, by its name in core. */
export type UtilityPaths = Record<string, string>;

const CONFIG = { normalize: false };
const utilities = Object.entries(coreUtils());

/** The declarations a class writes, or none when it is not a class. */
function write(name: string): string[] {
	const css = generator(new Set([name]), CONFIG);
	const body = /\{([^{}]*)\}/.exec(css)?.[1] ?? "";
	return body
		.split(";")
		.map((line) => line.trim())
		.filter(Boolean);
}

const propertyOf = (declaration: string) =>
	declaration.slice(0, declaration.indexOf(":"));

/** A class the query names, on the page that documents it. */
export interface ClassHit {
	/** A class, or a prefix with its colon. */
	title: string;
	/** What the class writes; a prefix writes nothing yet. */
	css?: string;
	path: string;
}

/** The pages a class, a prefix or a declaration leads to, each with its closest class. */
export function searchClasses(query: string, paths: UtilityPaths): ClassHit[] {
	const typed = query.trim().replace(/;$/, "");
	const found = new Map<string, ClassHit>();
	const add = (hit: ClassHit) => {
		if (!found.has(hit.path)) found.set(hit.path, hit);
	};
	// the first of these that is a class of this utility
	const addClass = (name: string, utility: Utility, titles: string[]) => {
		const path = paths[name];
		if (!path) return;
		for (const title of titles) {
			const css = write(title);
			const written = css.map(propertyOf);
			if (!utility.properties.every((p) => written.includes(p))) continue;
			add({ title, css: css.map((line) => `${line};`).join(" "), path });
			return;
		}
	};
	const addPrefix = (name: string, title: string) => {
		const path = paths[name];
		if (path) add({ title, path });
	};

	// @, @md, @md:
	if (typed.startsWith("@")) {
		for (const { prefix, value } of mediaQueries)
			if (`@${prefix}:`.startsWith(typed))
				add({ title: `@${prefix}:`, css: value, path: variantPage(value) });
		if (found.size > 0) return [...found.values()];
	}

	// display, display: flex
	const [, property = "", value] =
		/^(-?[a-z-]+)\s*(?::\s*(.*))?$/i.exec(typed) ?? [];
	const writers = utilities.filter(
		([, { properties }]) =>
			properties.length === 1 && properties[0] === property.toLowerCase(),
	);
	for (const [name, utility] of writers) {
		if (!value) addPrefix(name, `${utility.prefix}:`);
		else
			addClass(
				name,
				utility,
				keysFor(utility, value).map((key) => `${utility.prefix}:${key}`),
			);
	}
	if (writers.length > 0) return [...found.values()];

	// mi, mi:, mi:b, @md:c:3
	const [, head = typed, key] = /^(.+):([^:]*)$/.exec(typed) ?? [];
	const at = head.lastIndexOf(":") + 1;
	const before = head.slice(0, at);
	const prefix = head.slice(at);
	for (const [name, utility] of utilities) {
		if (utility.prefix !== prefix && utility.oldPrefix !== prefix) continue;
		const title = `${before}${utility.prefix}:`;
		if (key) {
			const longer = Object.keys(utility.values)
				.filter((other) => other !== key && other.startsWith(key))
				.sort((a, b) => a.length - b.length);
			addClass(
				name,
				utility,
				[key, ...longer.slice(0, 1)].map((end) => title + end),
			);
		} else if (!before || write(title + firstKey(utility)).length > 0)
			addPrefix(name, title);
	}
	return [...found.values()];
}

const variantPage = (value: string) =>
	value.startsWith("@container")
		? "/docs/container-queries"
		: value.startsWith("@starting-style")
			? "/docs/starting-style"
			: "/docs/media-queries";

const firstKey = ({ values }: Utility) => Object.keys(values)[0] ?? "0";

const plain = (value: string) =>
	value.toLowerCase().replace(/\s+/g, " ").replace(/\b0\./g, ".");

/** The keys that write a CSS value, the exact ones before those it starts. */
function keysFor(utility: Utility, value: string): string[] {
	const wanted = plain(value);
	const minus = wanted.startsWith("-") && acceptsNegative(utility.properties);
	const number = numberFor(utility, minus ? wanted.slice(1) : wanted);
	const keys = Object.keys(utility.values);
	const written = (key: string) => plain(valueOf(utility, key) ?? "");
	return [
		...new Set([
			...(number ? [`${minus ? "-" : ""}${number}`] : []),
			...keys.filter((key) => key === wanted || written(key) === wanted),
			...keys.filter((key) => written(key).startsWith(wanted)),
		]),
	];
}
