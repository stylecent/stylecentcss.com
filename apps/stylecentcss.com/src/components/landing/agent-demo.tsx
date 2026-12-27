"use client";

import { useEffect, useRef, useState } from "react";
import { FRAME, FRAME_HEAD, SHEET } from "../ui/inset";
import DemoApp from "./demo-app";
import { useSeen, useStill, wait } from "./hooks";
import type { Look } from "./look";
import type { Step, Turn } from "./session";
import type { Vars } from "./themes";
import Wash from "./wash";

/** A look with the variables made from it. */
export interface Scene {
	look: Look;
	vars: Vars;
}

/** A recorded turn, with the scene each edit left. */
export interface DemoTurn {
	prompt: Turn["prompt"];
	steps: { step: Step; scene?: Scene }[];
}

interface Line {
	mark: string;
	tone?: string;
	text: string;
	prompt?: boolean;
}

const QUIET = "c:ink/60";

function linesOf(step: Step): Line[] {
	switch (step.kind) {
		case "read":
			return [{ mark: "·", text: `read  ${step.file}` }];
		case "edit":
			return [
				{
					mark: "◇",
					text: `edit  ${step.file} +${step.added} -${step.removed}`,
				},
			];
		case "lint":
			return step.wrong.length
				? step.wrong.map(({ name, near }) => ({
						mark: "✕",
						tone: "c:diff-remove",
						text: `lint  ${name} does not exist${near ? `, did you mean ${near}?` : ""}`,
					}))
				: [{ mark: "✓", tone: "c:diff-add", text: "lint  Every class exists" }];
	}
}

const PAUSE = { read: 350, edit: 1300, lint: 1800 };

/** A recorded agent session beside the app it changed, replayed on a loop. */
export default function AgentDemo({
	start,
	turns,
}: {
	start: Scene;
	turns: DemoTurn[];
}) {
	const [ref, seen] = useSeen<HTMLDivElement>();
	const still = useStill();
	const log = useRef<HTMLDivElement>(null);
	const [lines, setLines] = useState<Line[]>([]);
	const [typed, setTyped] = useState("");
	const [scene, setScene] = useState(start);

	useEffect(() => {
		if (!seen) return;
		const stop = new AbortController();
		const { signal } = stop;
		const pause = (ms: number) =>
			still ? Promise.resolve(signal.throwIfAborted()) : wait(ms, signal);

		const run = async () => {
			do {
				setLines([]);
				setTyped("");
				setScene(start);
				await pause(1200);
				for (const { prompt, steps } of turns) {
					for (let i = 1; i <= prompt.length && !still; i++) {
						setTyped(prompt.slice(0, i));
						await pause(32);
					}
					await pause(500);
					setTyped("");
					setLines((now) => [
						...now,
						{ mark: ">", text: prompt, prompt: true },
					]);
					await pause(700);
					for (const { step, scene: next } of steps) {
						setLines((now) => [...now, ...linesOf(step)]);
						if (next) setScene(next);
						const caught = step.kind === "lint" && step.wrong.length > 0;
						await pause(caught ? 3200 : PAUSE[step.kind]);
					}
				}
				await pause(5000);
			} while (!still);
		};
		run().catch((error) => {
			if (!signal.aborted) throw error;
		});

		return () => stop.abort(new Error("stopped"));
	}, [seen, still, start, turns]);

	// biome-ignore lint/correctness/useExhaustiveDependencies: each new line scrolls the log
	useEffect(() => {
		log.current?.scrollTo({ top: log.current.scrollHeight });
	}, [lines, typed]);

	return (
		<div
			ref={ref}
			style={scene.vars}
			className="p:r d:g gtc:1 btw:1 bc:border @lg:gtc:5"
		>
			<div className="d:f fd:c min-w:0 p:4 bbw:1 bc:border @lg:gcs:1 @lg:gce:3 @lg:p:6 @lg:bbw:0 @lg:brw:1">
				<div className={`d:f fd:c f:1 ${FRAME}`}>
					<div className={FRAME_HEAD}>
						<span className="ff:m">Your agent</span>
					</div>
					<div className={`d:f fd:c f:1 ${SHEET}`}>
						<div className="p:r h:72 @lg:f:1 @lg:h:auto">
							<div
								ref={log}
								role="log"
								aria-live="off"
								aria-label="Recorded agent session, read only"
								// biome-ignore lint/a11y/noNoninteractiveTabindex: the box scrolls, so the keyboard needs to reach it
								tabIndex={0}
								className="p:a i:0 p:4 oy:auto ff:m fs:xs lh:5 c:ink ws:pw ow:bw fv:oc:accent fv:ow:2 fv:oo:-2"
							>
								{lines.map(({ mark, tone, text, prompt }, i) => (
									<div
										// biome-ignore lint/suspicious/noArrayIndexKey: printed lines only ever append
										key={i}
										className={`d:f g:2 ${prompt && i ? "pt:5" : ""}`}
									>
										<span className={`fs:0 w:3 ${tone ?? QUIET}`}>{mark}</span>
										<span className="min-w:0">{text}</span>
									</div>
								))}
							</div>
						</div>
						<div
							aria-hidden="true"
							className="d:f g:2 h:18 p:4 btw:1 bc:border ff:m fs:xs lh:5 c:ink"
						>
							<span className={`fs:0 w:3 ${QUIET}`}>{">"}</span>
							<span className="min-w:0">
								{typed}
								<span className="d:ib w:2 h:4 bg:ink va:m" />
							</span>
						</div>
					</div>
				</div>
			</div>
			<div className="p:r min-w:0 px:4 py:10 @lg:gcs:3 @lg:gce:6 @lg:px:10 @lg:py:16">
				<Wash className="c:var(--wash) f:var(--glyph) tp:a tdu:1000 @prm:tp:none" />
				<div aria-hidden="true" className="p:r us:none">
					<DemoApp look={scene.look} vars={scene.vars} />
				</div>
			</div>
		</div>
	);
}
