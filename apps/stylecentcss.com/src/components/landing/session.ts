// written by scripts/record-session.ts from a real agent session; do not edit
import type { Look } from "./look";

/** One thing the agent did, in the order it did it. */
export type Step =
	| { kind: "read"; file: string }
	| { kind: "edit"; file: string; added: number; removed: number; look: Look }
	/** Each class lint refused, with the closest one, if any is close. */
	| { kind: "lint"; wrong: { name: string; near?: string }[] };

/** One prompt and everything the agent did about it. */
export interface Turn {
	prompt: string;
	steps: Step[];
}

// recorded
export const start: Look = {
	brand: "#296ff0",
	page: ["#ffffff", "#15171c"],
	ink: ["#09090b", "#fafafa"],
	app: "w:100% cs:l",
	card: "br:xl",
	control: "br:lg",
	tag: "br:md",
	bar: "btlr:sm btrr:sm",
};

export const turns: Turn[] = [
	{
		prompt:
			"Make the brand a warm orange, and let the page pick up some of that warmth.",
		steps: [
			{
				kind: "read",
				file: "CLAUDE.md",
			},
			{
				kind: "read",
				file: "stylecent.config.mjs",
			},
			{
				kind: "read",
				file: "package.json",
			},
			{
				kind: "read",
				file: "src/themes.ts",
			},
			{
				kind: "read",
				file: "src/demo-app.tsx",
			},
			{
				kind: "read",
				file: "src/look.ts",
			},
			{
				kind: "lint",
				wrong: [],
			},
			{
				kind: "edit",
				file: "src/look.ts",
				added: 3,
				removed: 3,
				look: {
					brand: "#ea580c",
					page: ["#fffaf5", "#1d1714"],
					ink: ["#1c1412", "#fdf5ee"],
					app: "w:100% cs:l",
					card: "br:xl",
					control: "br:lg",
					tag: "br:md",
					bar: "btlr:sm btrr:sm",
				},
			},
			{
				kind: "lint",
				wrong: [],
			},
		],
	},
	{
		prompt: "Now switch it to dark.",
		steps: [
			{
				kind: "edit",
				file: "src/look.ts",
				added: 1,
				removed: 1,
				look: {
					brand: "#ea580c",
					page: ["#fffaf5", "#1d1714"],
					ink: ["#1c1412", "#fdf5ee"],
					app: "w:100% cs:d",
					card: "br:xl",
					control: "br:lg",
					tag: "br:md",
					bar: "btlr:sm btrr:sm",
				},
			},
			{
				kind: "lint",
				wrong: [],
			},
		],
	},
	{
		prompt: "Make the corners rounder, and shape them like squircles.",
		steps: [
			{
				kind: "lint",
				wrong: [],
			},
			{
				kind: "edit",
				file: "src/look.ts",
				added: 3,
				removed: 3,
				look: {
					brand: "#ea580c",
					page: ["#fffaf5", "#1d1714"],
					ink: ["#1c1412", "#fdf5ee"],
					app: "w:100% cs:d",
					card: "br:xl csh:sq",
					control: "br:lg csh:sq",
					tag: "br:md csh:sq",
					bar: "btlr:sm btrr:sm",
				},
			},
			{
				kind: "lint",
				wrong: [
					{
						name: "csh:sq",
						near: "cs:s",
					},
				],
			},
			{
				kind: "edit",
				file: "src/look.ts",
				added: 3,
				removed: 3,
				look: {
					brand: "#ea580c",
					page: ["#fffaf5", "#1d1714"],
					ink: ["#1c1412", "#fdf5ee"],
					app: "w:100% cs:d",
					card: "br:xl cs:s",
					control: "br:lg cs:s",
					tag: "br:md cs:s",
					bar: "btlr:sm btrr:sm",
				},
			},
			{
				kind: "lint",
				wrong: [],
			},
			{
				kind: "edit",
				file: "src/look.ts",
				added: 3,
				removed: 3,
				look: {
					brand: "#ea580c",
					page: ["#fffaf5", "#1d1714"],
					ink: ["#1c1412", "#fdf5ee"],
					app: "w:100% cs:d",
					card: "br:xxl cs:s",
					control: "br:xl cs:s",
					tag: "br:lg cs:s",
					bar: "btlr:sm btrr:sm",
				},
			},
			{
				kind: "lint",
				wrong: [],
			},
		],
	},
	{
		prompt: "Show it at phone width, but never wider than the page.",
		steps: [
			{
				kind: "edit",
				file: "src/look.ts",
				added: 1,
				removed: 1,
				look: {
					brand: "#ea580c",
					page: ["#fffaf5", "#1d1714"],
					ink: ["#1c1412", "#fdf5ee"],
					app: "w:96 max-w:100% cs:d",
					card: "br:xxl cs:s",
					control: "br:xl cs:s",
					tag: "br:lg cs:s",
					bar: "btlr:sm btrr:sm",
				},
			},
			{
				kind: "lint",
				wrong: [],
			},
		],
	},
	{
		prompt: "Make the bars grow in when it opens.",
		steps: [
			{
				kind: "edit",
				file: "src/look.ts",
				added: 1,
				removed: 1,
				look: {
					brand: "#ea580c",
					page: ["#fffaf5", "#1d1714"],
					ink: ["#1c1412", "#fdf5ee"],
					app: "w:96 max-w:100% cs:d",
					card: "br:xxl cs:s",
					control: "br:xl cs:s",
					tag: "br:lg cs:s",
					bar: "btlr:sm btrr:sm an:grow adu:1000",
				},
			},
			{
				kind: "lint",
				wrong: [],
			},
		],
	},
];
