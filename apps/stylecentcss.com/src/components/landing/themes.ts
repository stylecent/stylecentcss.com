import { createColors } from "@stylecent/core";
import { type ConfigLine, configLines } from "./config-lines";

const THEMES = [
	{
		brand: "#296ff0",
		page: ["#ffffff", "#15171c"],
		ink: ["#09090b", "#fafafa"],
	},
	{
		brand: "#c2410c",
		page: ["#fffaf5", "#1a1310"],
		ink: ["#2a1408", "#fdeee2"],
	},
	{
		brand: "#047857",
		page: ["#f7fbf8", "#0f1713"],
		ink: ["#0b2018", "#e3f5ec"],
	},
	{
		brand: "#a21caf",
		page: ["#fdf8ff", "#18111b"],
		ink: ["#2b0f30", "#f8e8fc"],
	},
];

/** One look for the demo app: the variables its classes read, and the config behind it. */
export interface Theme {
	vars: Record<`--${string}`, string>;
	config: ConfigLine[];
}

/** Every look the demo cycles through, its tints generated from the one brand color. */
export function themes(): Theme[] {
	return THEMES.map(({ brand, page, ink }) => {
		const steps = createColors({ pick: brand });
		const tint = (light: number, dark: number) =>
			`light-dark(${steps[`pick-${light}`]}, ${steps[`pick-${dark}`]})`;
		const text = `light-dark(${ink[0]}, ${ink[1]})`;

		return {
			vars: {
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
			},
			config: configLines([
				['import { defineConfig } from "stylecentcss";'],
				[""],
				["export default defineConfig({"],
				['  source: ["./src/**/*.tsx"],'],
				["  theme: {"],
				["    colors: {"],
				[`      brand: "${brand}",`, "color"],
				[`      page: { light: "${page[0]}", dark: "${page[1]}" },`, "theme"],
				[`      ink: { light: "${ink[0]}", dark: "${ink[1]}" },`, "theme"],
				["    },"],
				["    easings: {"],
				['      smooth: "cubic-bezier(.2, .9, .2, 1)",', "motion"],
				["    },"],
				["    keyframes: {"],
				['      grow: "from { scale: 1 .04; }",', "motion"],
				["    },"],
				["  },"],
				["});"],
			]),
		};
	});
}
