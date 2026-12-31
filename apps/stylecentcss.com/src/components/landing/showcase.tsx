import Image from "next/image";
import { Star } from "@/icons";
import { Lead, PAD, Row } from "./row";

const ADD =
	"https://github.com/stylecent/stylecentcss.com/issues/new?title=Made+with+Stylecent%3A+";
const LINE = "d:f ai:c jc:sb g:4 min-h:14";

interface Site {
	name: string;
	domain: string;
	/** 1920 by 1200, in public/sites. */
	picture: string;
	/** Gets a star and goes before the rest. */
	favorite?: boolean;
}

const LIST: Site[] = [
	{
		name: "Prisharp",
		domain: "prisharp.com",
		picture: "/sites/prisharp.jpg",
		favorite: true,
	},
	{
		name: "Faves",
		domain: "link.dutfolio.com",
		picture: "/sites/faves.jpg",
		favorite: true,
	},
];

const SITES = [
	...LIST.filter((site) => site.favorite),
	...LIST.filter((site) => !site.favorite),
];

/** Sites made with Stylecent, all in view and favorites first: two a row, with the first alone when they are odd. */
export default function Showcase() {
	return (
		<Row>
			<div className={`pt:16 pb:12 @lg:pt:24 ${PAD}`}>
				<Lead title="Made with Stylecent">
					The first ones are already out there. The next one could be yours.
				</Lead>
			</div>
			<ul className="d:g gtc:1 g:px m:0 p:0 lst:none bg:border btw:1 bbw:1 bc:border @md:gtc:2">
				{SITES.map(({ name, domain, picture, favorite }, i) => {
					const wide = i === 0 && SITES.length % 2 === 1;
					return (
						<li key={domain} className={`bg:page ${wide ? "@md:gc-s:2" : ""}`}>
							<a
								href={`https://${domain}`}
								className="d:b td:none c:ink fv:oc:ink fv:ow:2 fv:oo:-2"
							>
								<Image
									src={picture}
									alt=""
									width={1920}
									height={1200}
									sizes={
										wide
											? "(min-width: 70rem) 70rem, 100vw"
											: "(min-width: 70rem) 35rem, (min-width: 48rem) 50vw, 100vw"
									}
									className="d:b w:100% h:auto"
								/>
								<span className={`${LINE} ${PAD}`}>
									<span className="d:if ai:c g:2 fs:xl">
										{name}
										{favorite && (
											<Star
												role="img"
												aria-label="Favorite"
												fill="currentColor"
												className="w:4 h:4 c:accent"
											/>
										)}
									</span>
									<span className="fs:sm c:ink/70">{domain}</span>
								</span>
							</a>
						</li>
					);
				})}
			</ul>
			<div className={`fs:sm ${LINE} ${PAD}`}>
				<span className="c:ink/70">Made something with Stylecent?</span>
				<a
					href={ADD}
					className="d:if ai:c min-h:11 td:none c:accent h:td:u fv:oc:ink fv:ow:2"
				>
					Add yours
				</a>
			</div>
		</Row>
	);
}
