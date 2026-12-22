import { Grok, OpenCode } from "./logos";
import { MODELS } from "./models";
import { PAD, Row } from "./row";

const AGENTS = [
	...MODELS.slice(0, 2),
	{ name: "Grok Build", Logo: Grok },
	{ name: "OpenCode", Logo: OpenCode },
];

/** The agents Stylecent works with, closing the first screen. */
export default function Agents() {
	return (
		<Row
			className={`d:f fd:c ai:c jc:sb g:5 py:7 w:100% btw:1 @md:fd:r ${PAD}`}
		>
			<h2 className="m:0 fw:400 fs:sm c:ink/70">Works with</h2>
			<ul className="d:g gtc:2 g:4 m:0 p:0 lst:none @sm:d:f @sm:g:8">
				{AGENTS.map(({ name, Logo }) => (
					<li key={name} className="d:f ai:c g:2 fs:md c:ink">
						<Logo aria-hidden="true" className="fs:0 w:5 h:5" />
						{name}
					</li>
				))}
			</ul>
		</Row>
	);
}
