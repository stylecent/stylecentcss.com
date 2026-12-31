import Image from "next/image";
import type { ComponentType, CSSProperties } from "react";
import LivePage from "./live-page";
import { FavesArt, PrisharpArt } from "./posters";
import { Lead, PAD, Row } from "./row";

const ADD =
	"https://github.com/stylecent/stylecentcss.com/issues/new?title=Made+with+Stylecent%3A+";

interface Site {
	name: string;
	domain: string;
	author: { name: string; url: string };
	/** The home page, 1920 by 1200, in public/sites. */
	picture: string;
	/** Makes it a favorite: it goes first, on a poster of its own. */
	poster?: {
		line: string;
		ground: string;
		ink: string;
		Art: ComponentType;
		/** The page scrolling down and back, 960 by 600, in public/sites. */
		video?: string;
	};
}

const SITES: Site[] = [
	{
		name: "Prisharp",
		domain: "prisharp.com",
		author: { name: "Renildo", url: "https://x.com/rrenildoo" },
		picture: "/sites/prisharp-home.jpg",
		poster: {
			line: "See what any site is built with",
			ground: "#0d0e12",
			ink: "#fafafa",
			Art: PrisharpArt,
			video: "/sites/prisharp-scroll.mp4",
		},
	},
	{
		name: "Faves",
		domain: "faves.dutfolio.com",
		author: { name: "Dut", url: "https://x.com/mayrannesays" },
		picture: "/sites/faves.jpg",
		poster: {
			line: "Projects we wish we’d made",
			ground: "#151517",
			ink: "#fafafa",
			Art: FavesArt,
		},
	},
];

const favorites = SITES.filter((site) => site.poster);
const others = SITES.filter((site) => !site.poster);

// what the last row has left: of two cells on a phone, of three above it
const REST = [
	others.length % 2 ? "gc-s:1" : "gc-s:2",
	["@md:gc-s:6", "@md:gc-s:4", "@md:gc-s:2"][others.length % 3],
].join(" ");

const LINK = "d:ib py:3 my:-3 td:none fv:oc:ink fv:ow:2";

function Caption({ site, className }: { site: Site; className: string }) {
	const { name, domain, author } = site;
	return (
		<div className={className}>
			<span className={site.poster ? "fs:xl c:ink" : "fs:md c:ink"}>
				{name}
			</span>
			<span className="fs:sm c:ink/70">
				<a href={`https://${domain}`} className={`${LINK} c:ink/70 h:c:ink`}>
					{domain}
				</a>{" "}
				by{" "}
				<a href={author.url} className={`${LINK} fw:500 c:ink`}>
					{author.name}
				</a>
			</span>
		</div>
	);
}

function Poster({ site, span }: { site: Site; span: string }) {
	if (!site.poster) return null;
	const { line, ground, ink, Art, video } = site.poster;
	return (
		<li className={`bg:page ${span}`}>
			<a
				href={`https://${site.domain}`}
				style={{ "--ground": ground, "--on": ink } as CSSProperties}
				className="p:r d:b o:h h:120 td:none bg:var(--ground) c:var(--on) fv:oc:var(--on) fv:ow:2 fv:oo:-4 @md:h:clamp(32.5rem,60vw,46.25rem)"
			>
				<Art />
				<span className={`p:r d:f fd:c g:2 pt:6 @lg:pt:10 ${PAD}`}>
					<span className="ff:display fw:500 fs:clamp(2.75rem,6vw,4.5rem) lh:1 ls:calc(-0.045em)">
						{site.name}
					</span>
					<span className="fs:lg lh:6">{line}</span>
				</span>
				<span
					style={
						{
							"--lift": "0 -1px 0 1px #ffffff24, 0 -16px 48px #00000073",
						} as CSSProperties
					}
					className="p:a l:calc(8%) r:calc(8%) b:calc(-1px) px:2 btlr:calc(1rem) btrr:calc(1rem) bg:window-bar bs-o:var(--lift)"
				>
					<span
						aria-hidden="true"
						className="p:r d:f ai:c jc:c h:9 fs:xs c:white/70"
					>
						<span className="p:a l:1 d:f g:1">
							<span className="w:calc(10px) h:calc(10px) br:9999 bg:white/20" />
							<span className="w:calc(10px) h:calc(10px) br:9999 bg:white/20" />
							<span className="w:calc(10px) h:calc(10px) br:9999 bg:white/20" />
						</span>
						{site.domain}
					</span>
					{/* the outer radius less the margin, so the corners run parallel */}
					<span className="d:b o:h btlr:calc(0.5rem) btrr:calc(0.5rem) bg:window">
						<LivePage picture={site.picture} video={video} />
					</span>
				</span>
			</a>
			<Caption
				site={site}
				className={`d:f fw:w ai:c jc:sb cg:2 rg:1 min-h:16 py:4 ${PAD}`}
			/>
		</li>
	);
}

function Card({ site, span }: { site: Site; span: string }) {
	return (
		<li className={`bg:page ${span}`}>
			<a
				href={`https://${site.domain}`}
				aria-label={site.name}
				className="d:b fv:oc:ink fv:ow:2 fv:oo:-2"
			>
				<Image
					src={site.picture}
					alt=""
					width={1920}
					height={1200}
					sizes="(min-width: 70rem) 24rem, (min-width: 48rem) 33vw, 50vw"
					className="d:b w:100% h:auto"
				/>
			</a>
			<Caption site={site} className="d:f fd:c g:1 p:4 @lg:px:6" />
		</li>
	);
}

/** Sites made with Stylecent, all in view: favorites on posters and first, the rest three a row. */
export default function Showcase() {
	return (
		<Row>
			<div className={`pt:16 pb:12 @lg:pt:24 ${PAD}`}>
				<Lead title="See what people are building with Stylecent">
					The first ones are already out there. The next one could be yours.
				</Lead>
			</div>
			<ul className="d:g gtc:2 g:px m:0 p:0 lst:none bg:border btw:1 bc:border @md:gtc:6">
				{favorites.map((site, i) => (
					<Poster
						key={site.domain}
						site={site}
						span={
							i === 0 && favorites.length % 2
								? "gc-s:2 @md:gc-s:6"
								: "gc-s:2 @sm:gc-s:1 @md:gc-s:3"
						}
					/>
				))}
				{others.map((site) => (
					<Card key={site.domain} site={site} span="gc-s:1 @md:gc-s:2" />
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
