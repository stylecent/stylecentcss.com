// written by scripts/record-session.ts from a real agent session; do not edit

/** One thing the agent did, `after` that many seconds. */
export type Step = { after: number } & (
	| { kind: "read"; file: string; lines: number }
	/** The lines from `line` on, before and after. `brand` is set when it changed. */
	| {
			kind: "edit";
			file: string;
			line: number;
			was: string[];
			now: string[];
			brand?: string;
	  }
	/** Each class lint refused, with the closest one, if any is close. */
	| { kind: "lint"; wrong: { name: string; near?: string }[] }
);

/** One prompt, everything the agent did about it and how long it took. */
export interface Turn {
	prompt: string;
	steps: Step[];
	seconds: number;
}

// recorded
export const turns: Turn[] = [
	{
		prompt:
			"Make the brand a warm orange, and let the page pick up some of that warmth.",
		steps: [
			{
				kind: "read",
				after: 3.2,
				file: "CLAUDE.md",
				lines: 35,
			},
			{
				kind: "read",
				after: 0.2,
				file: "stylecent.config.mjs",
				lines: 61,
			},
			{
				kind: "read",
				after: 0.2,
				file: "package.json",
				lines: 1,
			},
			{
				kind: "read",
				after: 0.2,
				file: "src/themes.ts",
				lines: 27,
			},
			{
				kind: "read",
				after: 0.2,
				file: "src/demo-app.tsx",
				lines: 149,
			},
			{
				kind: "read",
				after: 0.2,
				file: "src/look.ts",
				lines: 32,
			},
			{
				kind: "edit",
				after: 7.1,
				file: "src/look.ts",
				line: 24,
				was: [
					'brand: "#296ff0",',
					'page: ["#ffffff", "#15171c"],',
					'ink: ["#09090b", "#fafafa"],',
				],
				now: [
					'brand: "#ea580c",',
					'page: ["#fffaf5", "#1d1714"],',
					'ink: ["#1c1412", "#fdf5ee"],',
				],
				brand: "#ea580c",
			},
			{
				kind: "lint",
				after: 0.6,
				wrong: [],
			},
		],
		seconds: 14,
	},
	{
		prompt: "Now switch it to dark.",
		steps: [
			{
				kind: "edit",
				after: 1.8,
				file: "src/look.ts",
				line: 27,
				was: ['app: clsx("w:100% cs:l"),'],
				now: ['app: clsx("w:100% cs:d"),'],
			},
			{
				kind: "lint",
				after: 0.6,
				wrong: [],
			},
		],
		seconds: 3,
	},
	{
		prompt: "Make the corners rounder, and shape them like squircles.",
		steps: [
			{
				kind: "edit",
				after: 11.0,
				file: "src/look.ts",
				line: 28,
				was: [
					'card: clsx("br:xl"),',
					'control: clsx("br:lg"),',
					'tag: clsx("br:md"),',
				],
				now: [
					'card: clsx("br:xl csh:sq"),',
					'control: clsx("br:lg csh:sq"),',
					'tag: clsx("br:md csh:sq"),',
				],
			},
			{
				kind: "lint",
				after: 0.6,
				wrong: [
					{
						name: "csh:sq",
						near: "cs:s",
					},
				],
			},
			{
				kind: "edit",
				after: 3.1,
				file: "src/look.ts",
				line: 28,
				was: [
					'card: clsx("br:xl csh:sq"),',
					'control: clsx("br:lg csh:sq"),',
					'tag: clsx("br:md csh:sq"),',
				],
				now: [
					'card: clsx("br:xl cs:s"),',
					'control: clsx("br:lg cs:s"),',
					'tag: clsx("br:md cs:s"),',
				],
			},
			{
				kind: "lint",
				after: 0.6,
				wrong: [],
			},
			{
				kind: "edit",
				after: 2.5,
				file: "src/look.ts",
				line: 28,
				was: [
					'card: clsx("br:xl cs:s"),',
					'control: clsx("br:lg cs:s"),',
					'tag: clsx("br:md cs:s"),',
				],
				now: [
					'card: clsx("br:xxl cs:s"),',
					'control: clsx("br:xl cs:s"),',
					'tag: clsx("br:lg cs:s"),',
				],
			},
			{
				kind: "lint",
				after: 0.7,
				wrong: [],
			},
		],
		seconds: 19,
	},
	{
		prompt: "Show it at phone width, but never wider than the page.",
		steps: [
			{
				kind: "edit",
				after: 2.6,
				file: "src/look.ts",
				line: 27,
				was: ['app: clsx("w:100% cs:d"),'],
				now: ['app: clsx("w:96 max-w:100% cs:d"),'],
			},
			{
				kind: "lint",
				after: 0.7,
				wrong: [],
			},
		],
		seconds: 4,
	},
	{
		prompt: "Make the bars grow in when it opens.",
		steps: [
			{
				kind: "edit",
				after: 4.3,
				file: "src/look.ts",
				line: 31,
				was: ['bar: clsx("btlr:sm btrr:sm"),'],
				now: ['bar: clsx("btlr:sm btrr:sm an:grow adu:1000"),'],
			},
			{
				kind: "lint",
				after: 0.7,
				wrong: [],
			},
		],
		seconds: 6,
	},
];
