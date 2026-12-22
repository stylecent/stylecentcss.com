"use client";

import { Accordion } from "@base-ui/react/accordion";
import { useState } from "react";
import { Plus } from "@/icons";
import { Lead, PAD, Row } from "./row";

const QUESTIONS = [
	[
		"Why use this if there's a proven, mature alternative?",
		"Everything mature was new once, and people laughed at that too. Same 25 components, less than half the CSS. The chart is right up there. Take your time.",
	],
	[
		"Why does this even exist?",
		"Because agents write most of the CSS now, and they write a lot of it. Stylecent keeps it short, checks every class and ships only what's used. You're welcome.",
	],
	[
		"CSS was fine. You people ruined it.",
		"And? It's still CSS. 234 of the 248 utilities set exactly one property and are named after it. Your precious cascade is safe.",
	],
	[
		"Those class names look like a typo.",
		"First letters of the property, then the value. That's the whole secret. You learned to center a div, you'll survive this.",
	],
	[
		"So it's just inline styles.",
		"Put a hover on an inline style. Go on, I'll wait. Now add a breakpoint. Having fun yet?",
	],
	[
		"Wait, no arbitrary values?",
		"Nope. If a value matters, it gets a name in the config. If it's math, calc() works. If it's a random number you nudged until it looked right, that's between you and your designer.",
	],
];

/** The questions people ask before they switch, one open to start. */
export default function Questions() {
	const [open, setOpen] = useState<number[]>([0]);

	return (
		<Row className={`d:g gtc:1 g:12 py:20 @lg:gtc:2 @lg:py:32 ${PAD}`}>
			<Lead title="Before you switch">
				A small warning: Stylecent is not an alternative to anything. It has its
				own way of doing things, and it's very happy there.
			</Lead>
			<Accordion.Root multiple value={open} onValueChange={setOpen}>
				{QUESTIONS.map(([question, answer], i) => (
					<Accordion.Item key={question} value={i} className="bbw:1 bc:border">
						<Accordion.Header className="m:0 fw:400">
							<Accordion.Trigger className="d:f ai:c jc:sb g:4 w:100% min-h:18 p:0 bw:0 bg:transparent ff:body fs:md c:ink ta:l c:p us:none fv:oc:ink fv:ow:2">
								{question}
								<Plus
									className={`fs:0 w:4 h:4 c:ink/60 tp:t tdu:500 ttf:out-quart @prm:tp:none ${open.includes(i) ? "ro:9" : ""}`}
								/>
							</Accordion.Trigger>
						</Accordion.Header>
						<Accordion.Panel className="o:h h:var(--accordion-panel-height) tp:h tdu:500 ttf:out-quart opening:h:0 closing:h:0 @prm:tp:none">
							<p className="m:0 pb:6 max-w:140 fs:sm lh:5 ls:3 c:ink/70">
								{answer}
							</p>
						</Accordion.Panel>
					</Accordion.Item>
				))}
			</Accordion.Root>
		</Row>
	);
}
