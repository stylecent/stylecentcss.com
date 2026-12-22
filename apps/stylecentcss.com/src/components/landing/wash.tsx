"use client";

import { useEffect, useRef } from "react";
import { wash } from "./glyphs";

/** A field of glyphs filling its parent, blue unless `quiet` or given its own colors. */
export default function Wash({
	quiet = false,
	className = quiet ? "c:ink/40 f:ink" : "c:wash f:glyph",
}: {
	quiet?: boolean;
	className?: string;
}) {
	const ref = useRef<HTMLDivElement>(null);

	useEffect(
		() => (ref.current ? wash(ref.current, quiet) : undefined),
		[quiet],
	);

	return (
		<div
			ref={ref}
			aria-hidden="true"
			className={`p:a i:0 o:h pe:none ${className}`}
		/>
	);
}
