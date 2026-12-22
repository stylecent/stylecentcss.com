"use client";

import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { useEffect, useId, useState } from "react";
import { CopyButton } from "../ui/code";
import CodeTabs from "../ui/code-tabs";
import { FRAME, SHEET } from "../ui/inset";
import ConfigBlock from "./config-block";
import DemoApp, { CORNERS } from "./demo-app";
import { useCopy, useDark, useSeen, useStill } from "./hooks";
import { PILL, PILLS } from "./pills";
import type { Theme } from "./themes";
import Wash from "./wash";

type Feature = "color" | "theme" | "shape" | "space" | "motion";
type View = "preview" | "config";

// the steps each feature plays before the next one takes over
const FEATURES: { id: Feature; name: string; from: number; to: number }[] = [
	{ id: "color", name: "Color", from: 1, to: 4 },
	{ id: "theme", name: "Theme", from: 1, to: 2 },
	{ id: "shape", name: "Shape", from: 0, to: 3 },
	{ id: "space", name: "Space", from: 1, to: 2 },
	{ id: "motion", name: "Motion", from: 1, to: 4 },
];
const VIEWS: { id: View; label: string }[] = [
	{ id: "preview", label: "Preview" },
	{ id: "config", label: "stylecent.config.mjs" },
];
const BEAT = 3000;

/** One app, recolored, flipped, reshaped, resized and set in motion on a loop. */
export default function Stage({ themes }: { themes: Theme[] }) {
	const id = useId();
	const dark = useDark();
	const still = useStill();
	const [ref, seen] = useSeen<HTMLDivElement>();
	const [{ index, step }, setAt] = useState({ index: 0, step: 1 });
	// a picked feature repeats; until then they take turns
	const [picked, setPicked] = useState(false);
	const [view, setView] = useState<View>("preview");

	const feature = FEATURES[index].id;
	// utilities do these two, so there is no config to show
	const bare = feature === "shape" || feature === "space";
	const reading = view === "config" && !bare;
	const theme = themes[feature === "color" ? step % themes.length : 0];
	const [copied, copy] = useCopy(
		theme.config.map(({ text }) => text).join("\n"),
	);

	useEffect(() => {
		if (!seen || still || reading) return;
		const { to } = FEATURES[index];
		const wait = feature === "motion" && step % 2 ? 700 : BEAT;
		const timer = setTimeout(() => {
			if (picked || step < to) return setAt({ index, step: step + 1 });
			const next = (index + 1) % FEATURES.length;
			setAt({ index: next, step: FEATURES[next].from });
		}, wait);
		return () => clearTimeout(timer);
	}, [seen, still, reading, index, step, feature, picked]);

	const pick = (next: number) => {
		setPicked(true);
		setAt({
			index: next,
			step: next === index ? step + 1 : FEATURES[next].from,
		});
	};

	const flipped = feature === "theme" && step % 2 === 1;
	const app = (
		<DemoApp
			vars={theme.vars}
			scheme={flipped === dark ? "cs:l" : "cs:d"}
			corners={feature === "shape" ? CORNERS[step % CORNERS.length] : undefined}
			narrow={feature === "space" && step % 2 === 1}
			beat={feature === "motion" ? step : undefined}
			className={bare ? "bs-o:xxl" : ""}
		/>
	);

	return (
		<div ref={ref} style={theme.vars} className="p:r btw:1 bc:border">
			<Wash className="c:var(--wash) f:var(--glyph) tp:a tdu:1000 @prm:tp:none" />
			<div className="p:r d:f fd:c ai:c g:6 px:4 py:10 @lg:px:20 @lg:py:16">
				<div
					className={`w:100% tp:c tdu:300 @prm:tp:none ${bare ? "p:1 br:xl bw:1 bg:transparent bc:transparent" : `bs-o:xxl ${FRAME}`}`}
				>
					<div className={`tp:o tdu:300 @prm:tp:none ${bare ? "o:0 v:h" : ""}`}>
						<CodeTabs
							idPrefix={id}
							tabs={VIEWS}
							active={view}
							onSelect={setView}
							action={<CopyButton copied={copied} onCopy={copy} />}
						/>
					</div>
					<div
						role="tabpanel"
						id={`${id}-panel-${view}`}
						aria-labelledby={`${id}-tab-${view}`}
						className={bare ? "bw:1 bc:transparent" : `${SHEET}`}
					>
						{reading ? (
							<ConfigBlock
								lines={theme.config}
								hot={[feature]}
								className="h:140"
							/>
						) : (
							<div aria-hidden="true" className="us:none">
								{app}
							</div>
						)}
					</div>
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
