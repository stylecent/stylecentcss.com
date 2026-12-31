import Image from "next/image";
import { Lead, PAD, Row } from "./row";

const ADD =
	"https://github.com/stylecent/stylecentcss.com/issues/new?title=Made+with+Stylecent%3A+";

interface Site {
	name: string;
	domain: string;
	/** 1920 by 1200, in public/sites. */
	picture: string;
	/** Goes first, with a large picture. */
	favorite?: boolean;
}

const SITES: Site[] = [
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

const favorites = SITES.filter((site) => site.favorite);
const others = SITES.filter((site) => !site.favorite);

// what the last row has left: of two cells on a phone, of three above it
const REST = [
	others.length % 2 ? "gc-s:1" : "gc-s:2",
	["@md:gc-s:6", "@md:gc-s:4", "@md:gc-s:2"][others.length % 3],
].join(" ");

function Card({
	site,
	span,
	sizes,
}: {
	site: Site;
	span: string;
	sizes: string;
}) {
	const { name, domain, picture, favorite } = site;
	return (
		<li className={`bg:page ${span}`}>
			<a
				href={`https://${domain}`}
				className="d:b td:none c:ink fv:oc:ink fv:ow:2 fv:oo:-2"
			>
				<Image
					src={picture}
					alt=""
					width={1920}
					height={1200}
					sizes={sizes}
					className="d:b w:100% h:auto"
				/>
				<span
					className={
						favorite
							? `d:f ai:c jc:sb g:4 min-h:18 ${PAD}`
							: "d:f fd:c g:1 p:4 @lg:px:6"
					}
				>
					<span className={favorite ? "fs:xxl" : "fs:md"}>{name}</span>
					<span className="fs:sm c:ink/70">{domain}</span>
				</span>
			</a>
		</li>
	);
}

/** Sites made with Stylecent, all in view: favorites large and first, the rest three a row. */
export default function Showcase() {
	return (
		<Row>
			<div className={`pt:16 pb:12 @lg:pt:24 ${PAD}`}>
				<Lead title="See what people are building">
					The first ones are already out there. The next one could be yours.
				</Lead>
			</div>
			<ul className="d:g gtc:2 g:px m:0 p:0 lst:none bg:border btw:1 bc:border @md:gtc:6">
				{favorites.map((site, i) => {
					const wide = i === 0 && favorites.length % 2 === 1;
					return (
						<Card
							key={site.domain}
							site={site}
							span={wide ? "gc-s:2 @md:gc-s:6" : "gc-s:2 @md:gc-s:3"}
							sizes={
								wide
									? "(min-width: 70rem) 70rem, 100vw"
									: "(min-width: 70rem) 35rem, (min-width: 48rem) 50vw, 100vw"
							}
						/>
					);
				})}
				{others.map((site) => (
					<Card
						key={site.domain}
						site={site}
						span="gc-s:1 @md:gc-s:2"
						sizes="(min-width: 70rem) 24rem, (min-width: 48rem) 33vw, 50vw"
					/>
				))}
				<li
					className={`d:f fw:w ai:c ac:c jc:sb cg:4 min-h:14 bg:page fs:sm ${REST} ${PAD}`}
				>
					<span className="c:ink/70">Made something with Stylecent?</span>
					<a
						href={ADD}
						className="d:if ai:c min-h:11 td:none c:accent h:td:u fv:oc:ink fv:ow:2"
					>
						Add yours
					</a>
				</li>
			</ul>
		</Row>
	);
}
