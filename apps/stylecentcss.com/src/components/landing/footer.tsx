import Link from "next/link";
import Logomark from "../ui/logomark";

const GITHUB = "https://github.com/stylecent/stylecentcss.com";
const LINKS = [
	["Docs", "/docs/installation"],
	["Changelog", `${GITHUB}/releases`],
	["GitHub", GITHUB],
	["MIT", `${GITHUB}/blob/main/LICENSE`],
];

/** The landing's footer: the name and four links. */
export default function Footer() {
	return (
		<footer className="d:f fd:c ai:c jc:sb g:4 mx:auto max-w:280 px:4 py:8 @sm:fd:r @sm:px:6 @lg:px:10">
			<Link
				href="/"
				className="d:f ai:c g:2 td:none fs:sm fw:600 c:ink fv:oc:ink fv:ow:2"
			>
				<Logomark className="w:5 h:5" />
				stylecentcss
			</Link>
			<nav aria-label="Footer" className="d:f">
				{LINKS.map(([label, href]) => (
					<Link
						key={label}
						href={href}
						className="d:f ai:c h:11 px:3 td:none fs:sm c:ink/70 h:c:ink fv:oc:ink fv:ow:2"
					>
						{label}
					</Link>
				))}
			</nav>
		</footer>
	);
}
