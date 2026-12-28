"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import { ScrollArea } from "@base-ui/react/scroll-area";
import {
	type CSSProperties,
	type ReactNode,
	useCallback,
	useEffect,
	useRef,
	useState,
} from "react";
import { FRAME, FRAME_HEAD, SHEET } from "../ui/inset";
import Scroller from "../ui/scroller";
import Diff from "./diff";
import Globe from "./globe";
import { useFollow, useSeen, useStill, wait } from "./hooks";
import type { Step, Turn } from "./session";
import Wash from "./wash";

const SPINNER = "⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏";
// slower than the recording, so each step can be read
const PACE = 1600;
// the longest a visitor waits on one thought
const PATIENCE = 6000;
const DETAILS = [
	"agent",
	"",
	"~/harbor",
	"main, 0 changes",
	"CLAUDE.md loaded",
	"stylecent lint found",
	"",
	"What are we building?",
];

/** How each prompt gets in: pasted, typed, or typed until a suggestion fits. */
const ENTRY = ["paste", "type", "tab", "tab", "type"] as const;

const between = (low: number, high: number) =>
	low + Math.random() * (high - low);

/** The pause after a key, as uneven as a person's. */
function keyPause(key: string): number {
	if (key === " ") return between(90, 210);
	if (/[,.]/.test(key)) return between(180, 360);
	return Math.random() < 0.07 ? between(220, 420) : between(55, 150);
}

const doing = (step: Step) => {
	if (step.kind === "lint") return "Running stylecent lint";
	return `${step.kind === "read" ? "Reading" : "Writing"} ${step.file}`;
};

type Entry =
	| { kind: "prompt"; text: string }
	| { kind: "step"; step: Step }
	| { kind: "done"; seconds: number };

const DIM = "c:ink/60";

function Cursor() {
	return <span aria-hidden="true" className="d:ib w:2 h:4 bg:ink va:m" />;
}

/** An edit, which opens to the code it changed. */
function Edit({
	step,
	open,
	onOpen,
}: {
	step: Step & { kind: "edit" };
	open: boolean;
	onOpen: (open: boolean) => void;
}) {
	return (
		<Collapsible.Root open={open} onOpenChange={onOpen}>
			<Collapsible.Trigger className="d:b w:100% ta:l br:xs h:bg:hover fv:oc:accent fv:ow:2">
				<span aria-hidden="true" className={DIM}>
					{open ? "▾ " : "▸ "}
				</span>
				Edit {step.file}
				<span className="c:accent">
					{`  +${step.now.length} -${step.was.length}`}
				</span>
			</Collapsible.Trigger>
			<Collapsible.Panel>
				<Diff step={step} />
			</Collapsible.Panel>
		</Collapsible.Root>
	);
}

function Report({ step }: { step: Exclude<Step, { kind: "edit" }> }) {
	if (step.kind === "read") {
		return (
			<div>
				<span className={DIM}>◇ </span>
				Read {step.file}
				<span className={DIM}>
					{`  ${step.lines} ${step.lines === 1 ? "line" : "lines"}`}
				</span>
			</div>
		);
	}
	const clean = step.wrong.length === 0;
	return (
		<div>
			<span className={clean ? "c:diff-add" : "c:diff-remove"}>
				{clean ? "✓ " : "✕ "}
			</span>
			Run stylecent lint
			{clean ? (
				<div className={DIM}>{"  └ every class exists"}</div>
			) : (
				step.wrong.map(({ name, near }) => (
					<div key={name} className="pl:4 c:diff-remove">
						└ {name} does not exist{near && `, did you mean ${near}?`}
					</div>
				))
			)}
		</div>
	);
}

function Row({
	entry,
	open,
	onOpen,
}: {
	entry: Entry;
	open: boolean;
	onOpen: (open: boolean) => void;
}): ReactNode {
	if (entry.kind === "step")
		return entry.step.kind === "edit" ? (
			<Edit step={entry.step} open={open} onOpen={onOpen} />
		) : (
			<Report step={entry.step} />
		);
	if (entry.kind === "done")
		return <div className={DIM}>{`  Done in ${entry.seconds}s`}</div>;
	return (
		<div className="mt:3 mx:-4 px:4 py:1 bg:hover">
			<span className={DIM}>{"> "}</span>
			{entry.text}
		</div>
	);
}

/** A recorded agent session, replayed at a person's pace from its startup on. */
export default function AgentTerminal({
	turns,
	field,
}: {
	turns: Turn[];
	/** The field's colors once the agent has changed the brand. */
	field: Record<string, string>;
}) {
	const [ref, seen] = useSeen<HTMLDivElement>();
	const still = useStill();
	// the edits being read, by their place in the log
	const [open, setOpen] = useState<number[]>([]);
	const reading = useRef(false);
	const log = useFollow<HTMLDivElement>(open.length > 0);
	const [entries, setEntries] = useState<Entry[]>([]);
	const [busy, setBusy] = useState<string>();
	const [input, setInput] = useState({ text: "", ghost: "" });
	const [branded, setBranded] = useState(false);

	const show = useCallback((edits: number[]) => {
		reading.current = edits.length > 0;
		setOpen(edits);
	}, []);

	useEffect(() => {
		if (!seen) return;
		const stop = new AbortController();
		const { signal } = stop;
		const pause = async (ms: number) => {
			signal.throwIfAborted();
			if (still) return;
			await wait(ms, signal);
			// the replay holds while someone reads an edit
			while (reading.current) await wait(120, signal);
		};
		const add = (entry: Entry) => setEntries((now) => [...now, entry]);
		const type = async (text: string, show: (typed: string) => void) => {
			for (let i = 1; i <= text.length && !still; i++) {
				show(text.slice(0, i));
				await pause(keyPause(text[i - 1]));
			}
		};
		const spin = async (label: string, ms: number) => {
			for (let i = 0; i < ms / 90 && !still; i++) {
				setBusy(`${SPINNER[i % SPINNER.length]} ${label}`);
				await pause(90);
			}
		};

		const enter = async (prompt: string, how: (typeof ENTRY)[number]) => {
			if (how === "paste") {
				await pause(900);
			} else if (how === "type") {
				await type(prompt, (text) => setInput({ text, ghost: "" }));
			} else {
				const cut = prompt.indexOf(" ", Math.floor(prompt.length * 0.35));
				await type(prompt.slice(0, cut), (text) =>
					setInput({
						text,
						ghost: text.length > 7 ? prompt.slice(text.length) : "",
					}),
				);
				await pause(750);
			}
			setInput({ text: prompt, ghost: "" });
			await pause(how === "paste" ? 1100 : 700);
			setInput({ text: "", ghost: "" });
			add({ kind: "prompt", text: prompt });
		};

		const run = async () => {
			do {
				setEntries([]);
				show([]);
				setBusy(undefined);
				setInput({ text: "", ghost: "" });
				setBranded(false);
				await pause(2200);
				for (const [i, { prompt, steps, seconds }] of turns.entries()) {
					await enter(prompt, ENTRY[i % ENTRY.length]);
					for (const step of steps) {
						// a long gap is the agent thinking before it acts
						if (step.after > 1)
							await spin("Thinking", Math.min(step.after * PACE, PATIENCE));
						await spin(doing(step), 650);
						setBusy(undefined);
						add({ kind: "step", step });
						if (step.kind === "edit" && step.brand) setBranded(true);
						const caught = step.kind === "lint" && step.wrong.length > 0;
						await pause(caught ? 1900 : 260);
					}
					add({ kind: "done", seconds });
					await pause(2300);
				}
				await pause(5000);
			} while (!still);
		};
		run().catch((error) => {
			if (!signal.aborted) throw error;
		});

		return () => stop.abort(new Error("stopped"));
	}, [seen, still, turns, show]);

	return (
		<div
			style={field as CSSProperties}
			className="p:r min-w:0 px:4 py:12 btw:1 bc:border @lg:px:10 @lg:py:32 @lg:btw:0 @lg:blw:1"
		>
			<Wash
				className={`tp:a tdu:1000 @prm:tp:none ${branded ? "c:var(--wash) f:var(--glyph)" : "c:wash f:glyph"}`}
			/>
			<div ref={ref} className={`p:r ${FRAME}`}>
				<div className={`${FRAME_HEAD} jc:sb pr:3`}>
					<span className="ff:m">Your agent</span>
					<span className="ff:m">~/harbor</span>
				</div>
				<div className={`d:f fd:c h:84 ff:m fs:xs lh:5 c:ink ${SHEET}`}>
					<Scroller
						viewportRef={log}
						viewportProps={{
							role: "log",
							"aria-live": "off",
							"aria-label": "Recorded agent session, read only",
						}}
						contain={false}
						className="f:1 min-h:0"
						viewportClassName="px:4 pt:4 pb:2 ws:pw ow:bw"
					>
						<ScrollArea.Content>
							<div className="d:f g:5 lh:4">
								<Globe />
								<div className="min-w:0">
									{DETAILS.map((line, i) => (
										// biome-ignore lint/suspicious/noArrayIndexKey: fixed lines
										<div key={i} className="min-h:4">
											{line}
										</div>
									))}
								</div>
							</div>
							{entries.map((entry, i) => (
								// biome-ignore lint/suspicious/noArrayIndexKey: entries only ever append
								<Row
									key={i}
									entry={entry}
									open={open.includes(i)}
									onOpen={(next) =>
										show(next ? [...open, i] : open.filter((at) => at !== i))
									}
								/>
							))}
							{busy && (
								<div>
									<span className="c:accent">{busy.slice(0, 1)}</span>
									<span className={DIM}>{busy.slice(1)}</span>
								</div>
							)}
						</ScrollArea.Content>
					</Scroller>
					<div aria-hidden="true" className="fs:0">
						<div className="mx:3 px:3 py:2 bw:1 bc:border br:md ws:pw">
							<span className={DIM}>{"> "}</span>
							{input.text}
							<Cursor />
							<span className="c:ink/40">{input.ghost}</span>
						</div>
						<div className={`d:f jc:sb px:4 pt:1 pb:3 ${DIM}`}>
							<span>main</span>
							<span className="ws:p">{"/ commands   @ files"}</span>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
