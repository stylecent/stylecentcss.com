"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { useSeen, useStill } from "./hooks";

/** A site's page moving by itself: a recording while on screen, or its picture panning. */
export default function LivePage({
	picture,
	video,
}: {
	picture: string;
	video?: string;
}) {
	const [ref, seen] = useSeen<HTMLSpanElement>();
	const still = useStill();
	const player = useRef<HTMLVideoElement>(null);

	useEffect(() => {
		// a browser may refuse to play, and the picture under it stays
		if (seen && !still) player.current?.play().catch(() => {});
		else player.current?.pause();
	}, [seen, still]);

	return (
		<span ref={ref} className="p:r d:b ar:16/9 o:h">
			<Image
				src={picture}
				alt=""
				width={1920}
				height={1200}
				sizes="(min-width: 70rem) 30rem, (min-width: 40rem) 42vw, 84vw"
				className={`d:b w:100% h:auto ${video ? "" : "an:pan adu:calc(14s) atf:io aic:i adi:a @prm:an:none"}`}
			/>
			{video && !still && (
				<video
					ref={player}
					src={video}
					width={960}
					height={600}
					muted
					loop
					playsInline
					preload="none"
					aria-hidden="true"
					tabIndex={-1}
					className="p:a t:0 l:0 d:b w:100% h:auto"
				/>
			)}
		</span>
	);
}
