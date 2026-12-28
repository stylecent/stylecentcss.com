import { createColors } from "@stylecent/core";
import type { Look } from "./look";

/** The variables the demo app's classes read. */
export type Vars = Record<`--${string}`, string>;

/** A look's variables, with the tints generated from its one brand color. */
export function vars({ brand, page, ink }: Look): Vars {
	const steps = createColors({ pick: brand });
	const tint = (light: number, dark: number) =>
		`light-dark(${steps[`pick-${light}`]}, ${steps[`pick-${dark}`]})`;
	const text = `light-dark(${ink[0]}, ${ink[1]})`;

	return {
		"--brand": brand,
		"--page": `light-dark(${page[0]}, ${page[1]})`,
		"--ink": text,
		"--line": `color-mix(in oklch, ${text} 14%, transparent)`,
		"--soft": tint(1, 10),
		"--deep": tint(9, 2),
		"--tint-1": tint(2, 9),
		"--tint-2": tint(3, 8),
		"--tint-3": tint(5, 7),
		"--wash": brand,
		"--glyph": steps["pick-11"],
	};
}
