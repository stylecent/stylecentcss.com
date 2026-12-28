"use client";

import { useEffect } from "react";
import { useSeen, useStill } from "./hooks";

const COLS = 25;
const ROWS = 12;
const SHADES = ".:-=+*#%@";

/** The globe as text, turned by `turn` radians. */
function draw(turn: number): string {
	let text = "";
	for (let row = 0; row < ROWS; row++) {
		for (let col = 0; col < COLS; col++) {
			const x = (col - 12) / 12;
			const y = (row - 5.5) / 5.8;
			const edge = x * x + y * y;
			if (edge > 1) {
				text += " ";
				continue;
			}
			const z = Math.sqrt(1 - edge);
			const lon = Math.atan2(x, z) + turn;
			const lat = Math.asin(y);
			const land =
				Math.sin(lon * 2) +
					Math.sin(lat * 3 + lon) +
					Math.cos(lon * 3 - lat * 2) >
				0.35;
			const light = Math.max(0, z * 0.75 - x * 0.5 - y * 0.4);
			if (land) text += SHADES[Math.min(8, Math.floor(light * 9))];
			else text += light > 0.55 ? "·" : " ";
		}
		text += "\n";
	}
	return text;
}

/** A small globe drawn in characters, turning unless motion is reduced. */
export default function Globe() {
	const [ref, seen] = useSeen<HTMLPreElement>();
	const still = useStill();

	useEffect(() => {
		if (still || !seen) return;
		let turn = 0;
		const timer = setInterval(() => {
			turn += 0.07;
			if (ref.current) ref.current.textContent = draw(turn);
		}, 100);
		return () => clearInterval(timer);
	}, [ref, seen, still]);

	return (
		<pre ref={ref} aria-hidden="true" className="m:0 fs:0 ff:m c:accent">
			{draw(0)}
		</pre>
	);
}
