import Image from "next/image";
import type { CSSProperties } from "react";

const EYE = "tor:c an:blink adu:calc(5s) aic:i @prm:an:none";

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

/** The Faves mascot in its own colors, blinking now and then. */
export function FavesArt() {
	return (
		<svg
			viewBox="41 32 158 176"
			aria-hidden="true"
			className="p:a l:0 r:0 b:calc(30%) @md:b:calc(26%) mx:auto w:calc(50%) max-w:45 @md:max-w:80"
		>
			<path
				fill="#ff6b35"
				d="M41 84A52 52 0 0 1 93 32L147 32A52 52 0 0 1 199 84L199 175.46A20 20 0 0 1 169.97 193.3L125.87 170.97A13 13 0 0 0 114.13 170.97L70.03 193.3A20 20 0 0 1 41 175.46Z"
			/>
			{[85, 135].map((x) => (
				<rect
					key={x}
					x={x}
					y="91"
					width="20"
					height="42"
					rx="10"
					fill="#060606"
					style={{ transformBox: "fill-box" }}
					className={EYE}
				/>
			))}
		</svg>
	);
}
