import { useEffect, useRef } from "react";
import type { Step } from "./session";

const TOKEN = /([\s"(),[\]]+)/;

/** Splits a line into its tokens, each marked when the other line lacks it there. */
function compare(
	line: string,
	other = "",
): { text: string; changed: boolean }[] {
	const a = line.split(TOKEN);
	const b = other.split(TOKEN);
	if (a.length === b.length)
		return a.map((text, i) => ({ text, changed: text !== b[i] }));
	const shortest = Math.min(a.length, b.length);
	let start = 0;
	while (start < shortest && a[start] === b[start]) start++;
	let end = 0;
	while (end < shortest - start && a.at(-1 - end) === b.at(-1 - end)) end++;
	return a.map((text, i) => ({
		text,
		changed: i >= start && i < a.length - end,
	}));
}

/** The lines an edit took out and the ones it put in. */
export default function Diff({ step }: { step: Step & { kind: "edit" } }) {
	const ref = useRef<HTMLDivElement>(null);

	// scrolls the log alone, since scrollIntoView would move the page as well
	useEffect(() => {
		const log = ref.current?.closest("[role=log]");
		if (!log || !ref.current) return;
		const below =
			ref.current.getBoundingClientRect().bottom -
			log.getBoundingClientRect().bottom;
		if (below > 0) log.scrollTop += below + 8;
	}, []);

	const side = (lines: string[], others: string[], added: boolean) =>
		lines.map((line, i) => (
			<div
				key={`${added}${line}`}
				className={`d:f pr:2 ${added ? "bg:diff-add/10" : "bg:diff-remove/10"}`}
			>
				<span className="fs:0 w:7 pr:2 ta:r c:ink/60">{step.line + i}</span>
				<span className={`fs:0 w:4 ${added ? "c:diff-add" : "c:diff-remove"}`}>
					{added ? "+" : "-"}
				</span>
				<span className="min-w:0">
					{compare(line, others[i]).map(({ text, changed }, at) => (
						<span
							// biome-ignore lint/suspicious/noArrayIndexKey: a recorded line never changes
							key={at}
							className={
								changed
									? `br:xs ${added ? "bg:diff-add/30" : "bg:diff-remove/25"}`
									: undefined
							}
						>
							{text}
						</span>
					))}
				</span>
			</div>
		));

	return (
		<div ref={ref} className="mt:1 mb:2 bw:1 bc:border br:md o:h">
			{side(step.was, step.now, false)}
			{side(step.now, step.was, true)}
		</div>
	);
}
