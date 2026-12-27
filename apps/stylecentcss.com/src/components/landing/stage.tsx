"use client";

import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { useEffect, useState } from "react";
import DemoApp, { CORNERS } from "./demo-app";
import { useDark, useSeen, useStill } from "./hooks";
import { PILL, PILLS } from "./pills";
import type { Theme } from "./themes";
import Wash from "./wash";

type Feature = "color" | "theme" | "shape" | "space" | "motion";

// the steps each feature plays before the next one takes over
const FEATURES: { id: Feature; name: string; from: number; to: number }[] = [
	{ id: "color", name: "Color", from: 1, to: 4 },
	{ id: "theme", name: "Theme", from: 1, to: 2 },
	{ id: "shape", name: "Shape", from: 0, to: 3 },
	{ id: "space", name: "Space", from: 1, to: 2 },
	{ id: "motion", name: "Motion", from: 1, to: 4 },
];
const BEAT = 3000;

/** One app, recolored, flipped, reshaped, resized and set in motion on a loop. */
export default function Stage({ themes }: { themes: Theme[] }) {
	const dark = useDark();
	const still = useStill();
	const [ref, seen] = useSeen<HTMLDivElement>();
	const [{ index, step }, setAt] = useState({ index: 0, step: 1 });
	// a picked feature repeats; until then they take turns
	const [picked, setPicked] = useState(false);

	const feature = FEATURES[index].id;
	const theme = themes[feature === "color" ? step % themes.length : 0];

	useEffect(() => {
		if (!seen || still) return;
		const { to } = FEATURES[index];
		const wait = feature === "motion" && step % 2 ? 700 : BEAT;
		const timer = setTimeout(() => {
			if (picked || step < to) return setAt({ index, step: step + 1 });
			const next = (index + 1) % FEATURES.length;
			setAt({ index: next, step: FEATURES[next].from });
		}, wait);
		return () => clearTimeout(timer);
	}, [seen, still, index, step, feature, picked]);

	const pick = (next: number) => {
		setPicked(true);
		setAt({
			index: next,
			step: next === index ? step + 1 : FEATURES[next].from,
		});
	};

	const flipped = feature === "theme" && step % 2 === 1;

	return (
		<div ref={ref} style={theme.vars} className="p:r btw:1 bc:border">
			<Wash className="c:var(--wash) f:var(--glyph) tp:a tdu:1000 @prm:tp:none" />
			<div className="p:r d:f fd:c ai:c g:6 px:4 py:10 @lg:px:20 @lg:py:16">
				<div aria-hidden="true" className="w:100% us:none">
					<DemoApp
						vars={theme.vars}
						scheme={flipped === dark ? "cs:l" : "cs:d"}
						corners={
							feature === "shape" ? CORNERS[step % CORNERS.length] : undefined
						}
						narrow={feature === "space" && step % 2 === 1}
						beat={feature === "motion" ? step : undefined}
						className="bs-o:xxl"
					/>
				</div>
				<ToggleGroup
					aria-label="What to change"
					value={[feature]}
					onValueChange={([next]) =>
						pick(next ? FEATURES.findIndex((f) => f.id === next) : index)
					}
					className={PILLS}
				>
					{FEATURES.map(({ id: value, name }) => (
						<Toggle key={value} value={value} className={PILL}>
							{name}
						</Toggle>
					))}
				</ToggleGroup>
			</div>
		</div>
	);
}
