import Code from "@/components/ui/code";
import { Lead, PAD, Row } from "./row";
import Wash from "./wash";

const PROMPT = `Set up Stylecent in this project.
Follow https://stylecentcss.com/docs/installation.md and pick the Vite plugin, PostCSS or the CLI to match the build.
Then add https://stylecentcss.com/agents.md to the end of your rules file: CLAUDE.md, AGENTS.md or GEMINI.md.`;

/** The setup prompt, ready to copy. */
export default function Setup() {
	return (
		<Row className="d:g gtc:1 @lg:gtc:2">
			<div className={`d:f fd:c jc:fe py:16 @lg:py:32 ${PAD}`}>
				<Lead title="One prompt sets it all up">
					Paste it into your agent and go get a coffee. A small one, it won't
					take long.
				</Lead>
			</div>
			<div className="p:r min-w:0 px:4 py:12 btw:1 bc:border @lg:px:10 @lg:py:32 @lg:btw:0 @lg:blw:1">
				<Wash />
				<div className="p:r">
					<Code title="prompt" raw={PROMPT}>
						<code className="d:b ws:pw ow:bw fs:sm lh:6 c:ink">{PROMPT}</code>
					</Code>
				</div>
			</div>
		</Row>
	);
}
