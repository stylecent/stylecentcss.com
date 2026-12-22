"use client";

import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import dynamic from "next/dynamic";
import { useState } from "react";
import { CopyButton } from "../ui/code";
import { FRAME, FRAME_HEAD, SHEET } from "../ui/inset";
import ConfigBlock from "./config-block";
import type { ConfigLine } from "./config-lines";
import { useCopy, useSeen } from "./hooks";
import type { Library } from "./kit-config";
import type { Light } from "./kit-panel";
import { PILL, PILLS } from "./pills";
import Wash from "./wash";

const LIBRARIES: { id: Library; name: string }[] = [
	{ id: "base", name: "Base UI" },
	{ id: "radix", name: "Radix UI" },
	{ id: "aria", name: "React Aria" },
];
// the config lines a switch of library changes
const STATES = ["on", "picked", "closing"];

const KitPanel = dynamic(() => import("./kit-panel"), { ssr: false });

/** One panel on three component libraries, beside the config that styles it. */
export default function Kit({
	configs,
}: {
	configs: Record<Library, ConfigLine[]>;
}) {
	const [ref, near] = useSeen<HTMLDivElement>("800px");
	const [loaded, setLoaded] = useState(false);
	const [library, setLibrary] = useState<Library>("base");
	const [hot, setHot] = useState(STATES);
	const [light, setLight] = useState<Light>({
		on: true,
		level: 72,
		scene: "Warm",
		room: "Living room",
	});
	const lines = configs[library];
	const [copied, copy] = useCopy(lines.map(({ text }) => text).join("\n"));

	// loaded near the screen, then kept
	if (near && !loaded) setLoaded(true);

	const set = (change: Partial<Light>) => {
		setLight((now) => ({ ...now, ...change }));
		if (change.scene) setHot(["on", change.scene.toLowerCase()]);
		else if (change.level !== undefined) {
			setHot([light.scene.toLowerCase(), "ink"]);
		} else if (change.room) setHot(["on", "closing", "fade"]);
		else setHot(["on", "spring"]);
	};

	return (
		<div ref={ref} className="d:g gtc:1 btw:1 bc:border @lg:gtc:2">
			<div className="p:r min-w:0 px:4 py:10 @sm:px:10 @lg:py:16">
				<Wash />
				<div className="p:r d:f fd:c g:5">
					<ToggleGroup
						aria-label="Component library"
						value={[library]}
						onValueChange={([next]) => {
							if (!next) return;
							setLibrary(next as Library);
							setHot(STATES);
						}}
						className={`mx:auto ${PILLS}`}
					>
						{LIBRARIES.map(({ id, name }) => (
							<Toggle key={id} value={id} className={PILL}>
								{name}
							</Toggle>
						))}
					</ToggleGroup>
					<div className="w:100% min-h:118 max-w:105 mx:auto">
						{loaded && (
							<KitPanel
								key={library}
								library={library}
								light={light}
								set={set}
								onMenu={() => setHot(["picked", "closing", "pop", "fade"])}
							/>
						)}
					</div>
				</div>
			</div>
			<div className="d:f fd:c jc:c min-w:0 px:4 py:10 btw:1 bc:border @sm:px:10 @lg:btw:0 @lg:blw:1">
				<div className={FRAME}>
					<div className={`jc:sb ${FRAME_HEAD}`}>
						<span className="ff:m">stylecent.config.mjs</span>
						<CopyButton copied={copied} onCopy={copy} />
					</div>
					<div className={SHEET}>
						<ConfigBlock lines={lines} hot={hot} />
					</div>
				</div>
			</div>
		</div>
	);
}
