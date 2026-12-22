"use client";

import type { Config } from "@stylecent/nitro/browser";
import { useEffect, useRef, useState } from "react";
import { FRAME, FRAME_HEAD, SHEET } from "../ui/inset";
import { useSeen, useStill } from "./hooks";

interface Line {
	/** The rail or prompt before the text. */
	mark?: string;
	done?: boolean;
	text?: string;
}

/** What Stylecent makes of the page as it stands, built in the browser. */
async function buildPage(config: Config) {
	const { generator, validateClasses } =
		await import("@stylecent/nitro/browser");
	const classes = new Set<string>();
	let elements = 0;
	for (const element of document.querySelectorAll("[class]")) {
		const own = [...element.classList].filter((name) => name.includes(":"));
		if (own.length) elements++;
		for (const name of own) classes.add(name);
	}

	const start = performance.now();
	const css = generator(classes, config);
	const ms = Math.max(1, Math.round(performance.now() - start));
	const { invalid } = validateClasses(classes, config);
	const bytes = new TextEncoder().encode(css).length;
	const zipped = new Blob([css])
		.stream()
		.pipeThrough(new CompressionStream("gzip"));
	const gzip = (await new Response(zipped).arrayBuffer()).byteLength;
	return { elements, classes: classes.size, invalid, bytes, gzip, ms };
}

/** Resolves after `ms`, or rejects once the run is stopped. */
const wait = (ms: number, signal: AbortSignal) =>
	new Promise<void>((resolve, reject) => {
		const timer = setTimeout(resolve, ms);
		signal.addEventListener("abort", () => {
			clearTimeout(timer);
			reject(signal.reason);
		});
	});

/** A terminal running the real engine on the page around it. */
export default function LiveTerminal({
	config,
	version,
}: {
	config: Config;
	version: string;
}) {
	const [ref, seen] = useSeen<HTMLDivElement>();
	const still = useStill();
	const log = useRef<HTMLDivElement>(null);
	const [lines, setLines] = useState<Line[]>([{ mark: "$ " }]);

	useEffect(() => {
		if (!seen) return;
		const stop = new AbortController();
		const { signal } = stop;
		const pause = (ms: number) =>
			still ? Promise.resolve(signal.throwIfAborted()) : wait(ms, signal);
		const print = async (line: Line, ms = 0) => {
			setLines((now) => [...now, line]);
			await pause(ms);
		};
		const type = async (text: string) => {
			for (let i = still ? text.length : 1; i <= text.length; i++) {
				const line = { mark: "$ ", text: text.slice(0, i) };
				setLines((now) => [...now.slice(0, -1), line]);
				await pause(48);
			}
			await pause(450);
		};

		const run = async () => {
			do {
				setLines([{ mark: "$ " }]);
				await pause(900);
				await type("stylecent build");
				const built = await buildPage(config);
				signal.throwIfAborted();
				await print({ mark: "┌  ", text: `stylecent ${version}` }, 350);
				await print({ mark: "│" });
				await print(
					{
						mark: "◇  ",
						done: true,
						text: `scan       ${built.elements} elements, ${built.classes} classes`,
					},
					420,
				);
				await print(
					{
						mark: "◇  ",
						done: true,
						text: `write      page.css ${(built.bytes / 1024).toFixed(1)} KB`,
					},
					300,
				);
				await print({ mark: "│" });
				await print(
					{ mark: "└  ", text: `done       Built in ${built.ms} ms` },
					2600,
				);
				await print({ mark: "$ " });
				await type("stylecent lint");
				const { invalid } = built;
				await print(
					invalid.length
						? {
								text: `${invalid.length} classes Stylecent does not generate: ${invalid.join(" ")}`,
							}
						: {
								mark: "└  ",
								text: "done       Every class is one Stylecent generates.",
							},
					2400,
				);
				await print({ mark: "$ " });
				await type("gzip -c page.css | wc -c");
				await print({ text: String(built.gzip) }, 1200);
				await print({ mark: "$ " }, 12000);
			} while (!still);
		};
		run().catch((error) => {
			if (!signal.aborted) throw error;
		});

		return () => stop.abort(new Error("stopped"));
	}, [seen, still, config, version]);

	// biome-ignore lint/correctness/useExhaustiveDependencies: each new line scrolls the log
	useEffect(() => {
		log.current?.scrollTo({ top: log.current.scrollHeight });
	}, [lines]);

	return (
		<div ref={ref} className={FRAME}>
			<div className={FRAME_HEAD}>
				<span className="ff:m">Terminal</span>
			</div>
			<div className={SHEET}>
				<div
					ref={log}
					role="log"
					aria-live="off"
					aria-label="Terminal, read only"
					// biome-ignore lint/a11y/noNoninteractiveTabindex: the box scrolls, so the keyboard needs to reach it
					tabIndex={0}
					className="h:84 p:4 oy:auto ff:m fs:xs lh:5 c:ink ws:pw ow:bw fv:oc:accent fv:ow:2 fv:oo:-2"
				>
					{lines.map(({ mark, done, text }, i) => (
						// biome-ignore lint/suspicious/noArrayIndexKey: printed lines only ever append
						<div key={i}>
							<span className={done ? "c:diff-add" : "c:ink/60"}>{mark}</span>
							{text}
							{i === lines.length - 1 && (
								<span aria-hidden="true" className="d:ib w:2 h:4 bg:ink va:m" />
							)}
						</div>
					))}
				</div>
			</div>
		</div>
	);
}
