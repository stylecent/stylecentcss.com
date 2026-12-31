"use client";

import { CSSNew, TailwindCSS, UnoCSS } from "@ridemountainpig/svgl-react";
import type { CSSProperties } from "react";
import Logomark from "../ui/logomark";
import { useSeen } from "./hooks";
import { Lead, PAD, Row } from "./row";
import Wash from "./wash";

// kilobytes, measured as ARCHITECTURE.md describes under "The landing"
const SIZES = [
	{ name: "Stylecent", size: 11.3, Logo: Logomark },
	{ name: "Tailwind", size: 23.8, Logo: TailwindCSS },
	{ name: "UnoCSS", size: 26.7, Logo: UnoCSS },
	{ name: "CSS Modules", size: 33.2, Logo: CSSNew },
];
const TALLEST = Math.max(...SIZES.map(({ size }) => size));
const DELAY = ["td:0", "td:100", "td:250", "td:350"];

/** The same components built four ways, as pillars that rise into view. */
export default function SizeChart() {
	const [ref, seen] = useSeen<HTMLUListElement>();

	return (
		<Row className={`d:g gtc:1 g:12 py:16 @lg:gtc:3 @lg:py:24 ${PAD}`}>
			<div className="d:f fd:c jc:sb g:8">
				<Lead title="Less than half the CSS">
					Proven CSS frameworks cause big bundle sizes and ship unnecessary
					variables and functions, but Stylecent keeps everything purged out of
					the box.
				</Lead>
				<p className="m:0 max-w:120 fs:xs lh:5 c:ink/60">
					The same 25 components in kilobytes, minified, without resets.
					Tailwind CSS 4.3.5 and UnoCSS 66.14 with the same class list.
					Compressed: 3.1, 4.8, 4.7 and 4.7.
				</p>
			</div>
			<ul
				ref={ref}
				className="d:g gtc:4 g:2 m:0 p:0 lst:none @sm:g:4 @lg:gc-s:2"
			>
				{SIZES.map(({ name, size, Logo }, i) => (
					<li key={name} className="d:f fd:c g:5 min-w:0">
						<div className="d:f fd:c jc:fe h:125 o:h br:xl">
							<div
								style={
									{ "--share": `${(size / TALLEST) * 100}%` } as CSSProperties
								}
								className={`p:r o:h h:var(--share) p:3 br:xl @sm:p:5 @prm:tp:none ${i ? "bg:hover" : "bg:brand/75"} ${
									seen
										? `tty:0 tp:t tdu:1000 ttf:smooth ${DELAY[i]}`
										: "tty:100% @prm:tty:0"
								}`}
							>
								<div
									style={
										{
											"--fade": "linear-gradient(transparent 4rem, #000 8rem)",
										} as CSSProperties
									}
									className="p:a i:0 mi:var(--fade)"
								>
									<Wash quiet={i > 0} />
								</div>
								<span
									className={`p:r fs:xl lh:1 ls:2 fvn:tn @sm:fs:5xl ${i ? "c:ink" : "c:white"}`}
								>
									{size}
								</span>
							</div>
						</div>
						<span className="d:f fd:c g:2 fs:xs c:ink @sm:fd:r @sm:ai:c @sm:g:3 @sm:fs:md">
							<Logo aria-hidden="true" className="fs:0 w:5 h:5" />
							{name}
						</span>
					</li>
				))}
			</ul>
		</Row>
	);
}
