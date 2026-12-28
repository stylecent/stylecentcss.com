// written by scripts/record-session.ts from a real agent session; do not edit

/** One thing the agent did, `after` that many seconds. */
export type Step = { after: number } & (
	| { kind: "read"; file: string; lines: number }
	/** `brand` is set when the edit changed the brand color. */
	| {
			kind: "edit";
			file: string;
			added: number;
			removed: number;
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
				added: 3,
				removed: 3,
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
				added: 1,
				removed: 1,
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
				added: 3,
				removed: 3,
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
				added: 3,
				removed: 3,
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
				added: 3,
				removed: 3,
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
				added: 1,
				removed: 1,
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
				added: 1,
				removed: 1,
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
