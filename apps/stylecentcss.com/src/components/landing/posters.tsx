import Image from "next/image";
import type { CSSProperties } from "react";

/** The prism from Prisharp's home page. */
export function PrisharpArt() {
	return (
		<span
			style={
				{
					"--fade":
						"linear-gradient(transparent, #000 22%, #000 70%, transparent)",
					"--at": "77%",
				} as CSSProperties
			}
			className="p:a l:0 r:0 b:calc(22%) h:calc(66%) mi:var(--fade)"
		>
			<Image
				src="/sites/prisharp-art.jpg"
				alt=""
				fill
				sizes="(min-width: 40rem) 55rem, 32rem"
				className="of:c op:var(--at)"
			/>
		</span>
	);
}

/** The Faves mascot hopping between little sites, still under reduced motion. */
export function FavesArt() {
	return (
		<picture>
			<source
				media="(prefers-reduced-motion: reduce)"
				srcSet="/sites/faves-art.svg#still"
			/>
			<Image
				src="/sites/faves-art.svg"
				alt=""
				width={559}
				height={740}
				unoptimized
				className="p:a l:0 b:-5 @xl:b:0 w:100% h:auto"
			/>
		</picture>
	);
}
