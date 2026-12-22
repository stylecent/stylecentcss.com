import type { Config } from "@stylecent/nitro";
import { type ConfigLine, configLines } from "./config-lines";

export type Library = "base" | "radix" | "aria";

// the site's own `on`, `picked` and `closing` match all three at once
const STATES: Record<Library, Record<string, string>> = {
	base: {
		on: "[data-checked]",
		picked: "[data-highlighted]",
		closing: "[data-ending-style]",
	},
	radix: {
		on: "[data-state='checked']",
		picked: "[data-highlighted]",
		closing: "[data-state='closed']",
	},
	aria: {
		on: "[data-selected]",
		picked: "[data-focused]",
		closing: "[data-exiting]",
	},
};

/** The config behind the component panel, for each library it is built on. */
export function kitConfigs(config: Config): Record<Library, ConfigLine[]> {
	const { colors, easings, keyframes } = config.theme as {
		colors: Record<string, { light: string; dark: string }>;
		easings: Record<string, string>;
		keyframes: Record<string, string>;
	};
	const file = (library: Library) =>
		configLines([
			['import { defineConfig } from "stylecentcss";'],
			[""],
			["export default defineConfig({"],
			["  theme: {"],
			["    colors: {"],
			...["warm", "day", "night", "page", "ink"].map(
				(name): [string, string] => [
					`      ${name}: { light: "${colors[name].light}", dark: "${colors[name].dark}" },`,
					name,
				],
			),
			["    },"],
			["    easings: {"],
			[`      spring: "${easings.spring}",`, "spring"],
			["    },"],
			["    states: {"],
			...Object.entries(STATES[library]).map(
				([name, selector]): [string, string] => [
					`      ${name}: "${selector}",`,
					name,
				],
			),
			["    },"],
			["    keyframes: {"],
			...["pop", "fade"].map((name): [string, string] => [
				`      ${name}: "${keyframes[name]}",`,
				name,
			]),
			["    },"],
			["  },"],
			["});"],
		]);

	return { base: file("base"), radix: file("radix"), aria: file("aria") };
}
