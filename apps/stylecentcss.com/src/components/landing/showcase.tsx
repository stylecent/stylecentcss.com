import Image from "next/image";
import { Lead, PAD, Row } from "./row";

const ADD =
	"https://github.com/stylecent/stylecentcss.com/issues/new?title=Made+with+Stylecent%3A+";
const PICTURE = "p:r d:b o:h h:clamp(16rem,40vw,30rem)";
const LINK = "d:f fd:c td:none c:ink fv:oc:ink fv:ow:2 fv:oo:-2";
const CAPTION = "d:f ai:c jc:sb g:4 px:6 py:6 @lg:px:10";

/** Sites made with Stylecent, with room for the next ones. */
export default function Showcase() {
	return (
		<Row>
			<div className={`pt:20 pb:16 @lg:pt:32 ${PAD}`}>
				<Lead title="Made with Stylecent">
					The first one is already out there. The next one could be yours.
				</Lead>
			</div>
			<ul className="d:g gtc:1 g:px m:0 p:0 lst:none bg:border btw:1 bc:border @md:gtc:2">
				<li className="bg:page">
					<a href="https://prisharp.com" className={LINK}>
						<span className={`bg:accent-dim ${PICTURE}`}>
							<Image
								src="/sites/prisharp.jpg"
								alt=""
								width={1920}
								height={1200}
								sizes="(min-width: 48rem) 40rem, 120vw"
								className="p:a t:10 l:10 h:100% w:calc(118%) max-w:384 of:c op:lt br:xl @lg:t:14 @lg:l:14"
							/>
						</span>
						<span className={CAPTION}>
							<span className="fs:xl">Prisharp</span>
							<span className="fs:sm c:ink/70">prisharp.com</span>
						</span>
					</a>
				</li>
				{[2, 3, 4].map((slot) => (
					<li key={slot} className="bg:page">
						<a href={ADD} className={LINK}>
							<span
								aria-hidden="true"
								className={`bg:hover h:bg:press tp:c tdu:300 ${PICTURE}`}
							/>
							<span className={CAPTION}>
								<span className="fs:xl">Your site</span>
								<span className="fs:sm c:accent">Add yours</span>
							</span>
						</a>
					</li>
				))}
			</ul>
		</Row>
	);
}
