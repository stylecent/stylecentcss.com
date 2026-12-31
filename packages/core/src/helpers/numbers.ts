import type { Numbers, Utility } from "@/interfaces";

/** The spacing scale: `0` to `max` in quarters, a whole step being `0.25rem`. */
export const spacing = (max = 384): Numbers => ({
	base: 0.25,
	unit: "rem",
	step: 0.25,
	max,
});

// one spelling per number, so `1.50`, `01` and `.5` are not classes
const NUMBER = /^(?:0|[1-9]\d*)(?:\.\d*[1-9])?$/;

const write = (n: number, unit: string) =>
	n === 0 ? "0" : `${String(n).replace(/^0\./, ".")}${unit}`;

/** The value a utility writes for a key, named or a number on its scale. */
export function valueOf(utility: Utility, key: string): string | undefined {
	if (Object.hasOwn(utility.values, key)) return utility.values[key];

	const { numbers, wrap } = utility;
	if (!numbers || !NUMBER.test(key)) return undefined;
	const n = Number(key);
	if (n > numbers.max || n % numbers.step !== 0) return undefined;
	const value = write(n * numbers.base, numbers.unit);
	return wrap ? wrap(value) : value;
}

/** The number on a utility's scale that writes this value, if one does. */
export function numberFor(utility: Utility, value: string): string | undefined {
	const { numbers } = utility;
	const written = /\d*\.?\d+/.exec(value)?.[0];
	if (!numbers || !written) return undefined;
	const key = String(Number(written) / numbers.base);
	const plain = value.replace(/(^|[^\d])0\./g, "$1.");
	return valueOf(utility, key) === plain ? key : undefined;
}

/** The number on a utility's scale closest to this one. */
export function nearestNumber(
	{ numbers }: Utility,
	n: number,
): string | undefined {
	if (!numbers) return undefined;
	const near = Math.round(n / numbers.step) * numbers.step;
	return String(Math.min(near, numbers.max));
}
