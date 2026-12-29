import type { Variants } from "./variants";

export interface Utility {
	readonly prefix: string;
	/** The prefix it had before a rename. It writes the same CSS, and lint suggests `prefix`. */
	readonly oldPrefix?: string;
	readonly properties: readonly string[];
	readonly slug: string;
	readonly values: { readonly [key: string]: string };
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
