import type { Variants } from "./variants";

/** A scale whose values are computed from a rule instead of listed. */
export interface Numbers {
	/** What `1` is worth, in `unit`. */
	readonly base: number;
	readonly unit: string;
	/** The distance between two numbers, such as `0.25` for quarters. */
	readonly step: number;
	/** The last number. The first is `0`. */
	readonly max: number;
}

export interface Utility {
	readonly prefix: string;
	/** The prefix it had before a rename. It writes the same CSS, and lint suggests `prefix`. */
	readonly oldPrefix?: string;
	readonly properties: readonly string[];
	readonly slug: string;
	/** The named values. A number on a scale is in `numbers`; `valueOf()` reads both. */
	readonly values: { readonly [key: string]: string };
	/** The scale of numbers it takes beside its named values. */
	readonly numbers?: Numbers;
	readonly variants?: Variants;
	/** Wraps a `var()` or math function value the way `values` are written, such as `translateX()` around a length. */
	readonly wrap?: (value: string) => string;
	/** Set to `false` to leave `var()` and math function values to another utility sharing the prefix. */
	readonly functions?: false;
	/** Text written after every value, for a property that needs a second part the class does not name. */
	readonly suffix?: string;
	/** Declarations written beside the property, for one that does nothing alone. */
	readonly with?: { readonly [property: string]: string };
}

export interface Utilities {
	readonly [key: string]: Utility;
}
