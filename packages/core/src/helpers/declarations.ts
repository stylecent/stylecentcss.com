import type { Utility } from "@/interfaces";

/** The declarations a utility writes for one of its values, in order. */
export function declarations(
	{ properties, suffix = "", with: beside = {} }: Utility,
	value: string,
): [property: string, value: string][] {
	return [
		...Object.entries(beside),
		...properties.map((p): [string, string] => [p, `${value}${suffix}`]),
	];
}
