"use client";

import GradientASCII from "./gradient-ascii";
import { useDark } from "./hooks";

/** The landing page's field, on the component's defaults in the brand blues. */
export default function Field() {
	const dark = useDark();

	return (
		<GradientASCII
			key={dark ? "dark" : "light"}
			colors={
				dark
					? ["#1d4ed8", "#eef4ff", "#93b4f5", "#5b8cff"]
					: ["#ffffff", "#bfdbfe", "#60a5fa", "#2563eb"]
			}
			lightMode={!dark}
		/>
	);
}
