import {
	acceptsNegative,
	coreUtils,
	mediaQueries,
	numberFor,
	type Utility,
	valueOf,
} from "@stylecent/core";
import { generator } from "@stylecent/nitro/browser";
import type { SearchItem } from "./search-index";

/** Where each utility is documented, by its name in core. */
export type UtilityPaths = Record<string, string>;

const LIMIT = 8;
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

/** The classes, prefixes and declarations a query names, each with its page. */
export function searchClasses(
	query: string,
	paths: UtilityPaths,
): SearchItem[] {
	const typed = query.trim().replace(/;$/, "");
	const found = new Map<string, SearchItem>();

	const add = (name: string, title: string, description: string) => {
		const path = paths[name];
		if (path && found.size < LIMIT)
			found.set(`${path} ${title}`, {
				title,
				description,
				path,
				category: "classes",
			});
	};
	const addClass = (title: string, among: [string, Utility][]) => {
		const css = write(title);
		const written = css.map(propertyOf);
		const match = among.find(([, { properties }]) =>
			properties.every((property) => written.includes(property)),
		);
		if (match) add(match[0], title, css.map((line) => `${line};`).join(" "));
	};

	// @, @md, @md:
	const queries = typed.startsWith("@")
		? mediaQueries.filter(({ prefix }) => `@${prefix}:`.startsWith(typed))
		: [];
	if (queries.length > 0)
		return queries.slice(0, LIMIT).map(({ prefix, value }) => ({
			title: `@${prefix}:`,
			description: value,
			path: `/docs/${variantPage(value)}`,
			category: "classes",
		}));

	// display, display: flex
	const [, property = "", value] =
		/^(-?[a-z-]+)\s*(?::\s*(.*))?$/i.exec(typed) ?? [];
	const writers = utilities.filter(
		([, { properties }]) =>
			properties.length === 1 && properties[0] === property.toLowerCase(),
	);
	for (const entry of writers) {
		const [name, utility] = entry;
		if (!value) {
			add(name, `${utility.prefix}:`, utility.properties.join(", "));
			continue;
		}
		for (const key of keysFor(utility, value))
			addClass(`${utility.prefix}:${key}`, [entry]);
	}
	if (writers.length > 0) return [...found.values()];

	// mi, mi:, mi:b, @md:c:3
	const [, head = typed, key] = /^(.+):([^:]*)$/.exec(typed) ?? [];
	const at = head.lastIndexOf(":") + 1;
	const before = head.slice(0, at);
	const prefix = head.slice(at);
	const named = utilities.filter(
		([, utility]) => utility.prefix === prefix || utility.oldPrefix === prefix,
	);
	for (const [name, utility] of named) {
		const title = `${before}${utility.prefix}:`;
		if (!key) {
			if (before && write(title + firstKey(utility)).length === 0) continue;
			add(name, title, utility.properties.join(", "));
		} else addClass(title + key, [[name, utility]]);
	}
	if (key) {
		for (const entry of named) {
			const [, utility] = entry;
			const longer = Object.keys(utility.values)
				.filter((other) => other !== key && other.startsWith(key))
				.sort((a, b) => a.length - b.length);
			for (const other of longer.slice(0, LIMIT))
				addClass(`${before}${utility.prefix}:${other}`, [entry]);
		}
	}
	return [...found.values()];
}

const variantPage = (value: string) =>
	value.startsWith("@container")
		? "container-queries"
		: value.startsWith("@starting-style")
			? "starting-style"
			: "media-queries";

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
	].slice(0, LIMIT);
}
