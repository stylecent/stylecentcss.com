"use client";

import {
	Nextjs,
	Nuxt,
	ReactLight,
	Solidjs,
	Svelte,
	Vite,
} from "@ridemountainpig/svgl-react";
import { type CSSProperties, useEffect, useRef } from "react";
import Logomark from "../ui/logomark";
import { pulses } from "./glyphs";
import { Astro, TanStack } from "./logos";
import { Lead, PAD, Row } from "./row";

// each cell's rows on a phone, then its place in the wide grid
const BEFORE = [
	{
		name: "Next.js",
		Logo: Nextjs,
		at: "gr-s:3 @lg:gcs:1 @lg:grs:1 @lg:gre:6",
	},
	{
		name: "Svelte",
		Logo: Svelte,
		at: "gr-s:4 @lg:gcs:1 @lg:grs:6 @lg:gre:13",
	},
	{ name: "Vite", Logo: Vite, at: "gr-s:4 @lg:gcs:2 @lg:grs:1 @lg:gre:4" },
	{
		name: "React",
		Logo: ReactLight,
		at: "gr-s:3 @lg:gcs:3 @lg:grs:1 @lg:gre:4",
	},
];
const AFTER = [
	{ name: "Astro", Logo: Astro, at: "gr-s:3 @lg:gcs:4 @lg:grs:1 @lg:gre:8" },
	{ name: "Nuxt", Logo: Nuxt, at: "gr-s:4 @lg:gcs:4 @lg:grs:8 @lg:gre:13" },
	{
		name: "TanStack",
		Logo: TanStack,
		at: "gr-s:4 @lg:gcs:2 @lg:grs:10 @lg:gre:13",
	},
	{
		name: "Solid",
		Logo: Solidjs,
		at: "gr-s:3 @lg:gcs:3 @lg:grs:10 @lg:gre:13",
	},
];

function Cell({ name, Logo, at }: (typeof BEFORE)[number]) {
	return (
		<div data-cell className={`d:f fd:c jc:sb p:5 bg:page @lg:p:7 ${at}`}>
			<Logo aria-hidden="true" className="w:8 h:8 @lg:w:10 @lg:h:10" />
			<span className="fs:sm c:ink @lg:fs:lg">{name}</span>
		</div>
	);
}

/** Frameworks around the logomark, with pulses running in along the grid's lines. */
export default function Frameworks() {
	const grid = useRef<HTMLDivElement>(null);
	const lines = useRef<HTMLDivElement>(null);
	const panel = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (!grid.current || !lines.current || !panel.current) return;
		return pulses(grid.current, lines.current, panel.current);
	}, []);

	return (
		<Row>
			<div className={`py:16 @lg:py:24 ${PAD}`}>
				<Lead title="& yes, it works with everything">
					Since Stylecent has official integrations with Vite and PostCSS, you
					can use it with frameworks such as Next.js, Vite+, React, Astro,
					TanStack, and many more. For plain HTML, PHP or htmx, there's the CLI.
				</Lead>
			</div>
			<div
				ref={grid}
				style={
					{
						"--rows": "repeat(20, 2.75rem)",
						"--wide": "repeat(12, 3.25rem)",
					} as CSSProperties
				}
				className="p:r d:g gtc:2 gtr:var(--rows) g:px bg:border btw:1 bc:border @lg:gtc:4 @lg:gtr:var(--wide)"
			>
				{BEFORE.map((cell) => (
					<Cell key={cell.name} {...cell} />
				))}
				<div className="p:r d:f ai:c jc:c o:h gc-s:2 gr-s:6 bg:page @lg:gcs:2 @lg:gce:4 @lg:grs:4 @lg:gre:10">
					<div
						ref={panel}
						aria-hidden="true"
						className="p:a i:0 c:accent f:lit"
					/>
					<Logomark className="p:r w:20 h:20 @lg:w:24 @lg:h:24" />
				</div>
				{AFTER.map((cell) => (
					<Cell key={cell.name} {...cell} />
				))}
				<div ref={lines} aria-hidden="true" className="p:a i:0 pe:none c:lit" />
			</div>
		</Row>
	);
}
