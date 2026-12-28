"use client";

import {
	type CSSProperties,
	type ReactNode,
	useEffect,
	useRef,
	useState,
} from "react";
import { FRAME, FRAME_HEAD, SHEET } from "../ui/inset";
import Globe from "./globe";
import { useSeen, useStill, wait } from "./hooks";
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

/** What runs in the shell first, with what it prints. */
const SHELL = [
	{ command: "git status --short" },
	{ command: "ls src", output: "demo-app.tsx  look.ts  themes.ts" },
	{ command: "agent" },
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

function Report({ step }: { step: Step }) {
	if (step.kind !== "lint") {
		return (
			<div>
				<span className={DIM}>◇ </span>
				{step.kind === "read" ? "Read" : "Edit"} {step.file}
				<span className={DIM}>
					{"  "}
					{step.kind === "read"
						? `${step.lines} ${step.lines === 1 ? "line" : "lines"}`
						: `+${step.added} -${step.removed}`}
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

function Row({ entry }: { entry: Entry }): ReactNode {
	if (entry.kind === "step") return <Report step={entry.step} />;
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
	const log = useRef<HTMLDivElement>(null);
	const [shell, setShell] = useState<{ typed: string; output?: string }[]>([]);
	const [up, setUp] = useState(false);
	const [details, setDetails] = useState(0);
	const [entries, setEntries] = useState<Entry[]>([]);
	const [busy, setBusy] = useState<string>();
	const [input, setInput] = useState({ text: "", ghost: "" });
	const [branded, setBranded] = useState(false);

	useEffect(() => {
		if (!seen) return;
		const stop = new AbortController();
		const { signal } = stop;
		const pause = (ms: number) =>
			still ? Promise.resolve(signal.throwIfAborted()) : wait(ms, signal);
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
				setShell([]);
				setUp(false);
				setDetails(0);
				setEntries([]);
				setBusy(undefined);
				setInput({ text: "", ghost: "" });
				setBranded(false);
				for (const { command, output } of SHELL) {
					const show = (typed: string, printed?: string) =>
						setShell((now) => [
							...now.slice(0, -1),
							{ typed, output: printed },
						]);
					setShell((now) => [...now, { typed: "" }]);
					await pause(700);
					await type(command, (typed) => show(typed));
					await pause(260);
					show(command, output);
					await pause(output ? 700 : 250);
				}
				await pause(700);
				setUp(true);
				for (let i = 1; i <= DETAILS.length; i++) {
					setDetails(i);
					await pause(130);
				}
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
	}, [seen, still, turns]);

	// biome-ignore lint/correctness/useExhaustiveDependencies: each change scrolls the log
	useEffect(() => {
		log.current?.scrollTo({ top: log.current.scrollHeight });
	}, [shell, up, details, entries, busy, input]);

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
					<div
						ref={log}
						role="log"
						aria-live="off"
						aria-label="Recorded agent session, read only"
						// biome-ignore lint/a11y/noNoninteractiveTabindex: the box scrolls, so the keyboard needs to reach it
						tabIndex={0}
						className="f:1 min-h:0 px:4 pt:4 pb:2 oy:auto ws:pw ow:bw fv:oc:accent fv:ow:2 fv:oo:-2"
					>
						{shell.map(({ typed, output }, i) => (
							// biome-ignore lint/suspicious/noArrayIndexKey: commands only ever append
							<div key={i}>
								<span className="c:accent">~/harbor </span>
								<span className={DIM}>main $ </span>
								{typed}
								{!up && i === shell.length - 1 && <Cursor />}
								{output && <div>{output}</div>}
							</div>
						))}
						{up && (
							<div className="d:f g:5 mt:3 lh:4">
								<Globe />
								<div className="min-w:0">
									{DETAILS.slice(0, details).map((line, i) => (
										// biome-ignore lint/suspicious/noArrayIndexKey: fixed lines
										<div key={i} className="min-h:4">
											{line}
										</div>
									))}
								</div>
							</div>
						)}
						{entries.map((entry, i) => (
							// biome-ignore lint/suspicious/noArrayIndexKey: entries only ever append
							<Row key={i} entry={entry} />
						))}
						{busy && (
							<div>
								<span className="c:accent">{busy.slice(0, 1)}</span>
								<span className={DIM}>{busy.slice(1)}</span>
							</div>
						)}
					</div>
					{up && (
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
					)}
				</div>
			</div>
		</div>
	);
}
