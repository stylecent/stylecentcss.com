// the renderer reads no classes, so these repeat the theme in stylecent.config.mjs
const SCHEMES = {
	light: {
		page: "#ffffff",
		ink: "#09090b",
		border: "#e4e4e7",
		edge: "#a1a1aa",
	},
	dark: { page: "#15171c", ink: "#fafafa", border: "#2b2f38", edge: "#6b7280" },
};

/** A picture as a data URL, with the size to draw it at. */
export interface Picture {
	src: string;
	width: number;
	height: number;
}

const WIDTH = 1200;
const HEIGHT = 630;
// the site's frame lines, and the room over a close-up that runs off the bottom
const GUTTER = 60;
const PADDING = 46;

/** A social image: the page's title over a close-up of the page itself. */
export default function OgImage({
	lines,
	size,
	top,
	field,
	closeUp,
	scheme = "light",
}: {
	/** The title, a string per line. */
	lines: string[];
	size: number;
	/** Where the title ends and the field starts. */
	top: number;
	field: string;
	closeUp: Picture | null;
	scheme?: keyof typeof SCHEMES;
}) {
	const { page, ink, border, edge } = SCHEMES[scheme];
	const room = HEIGHT - top;
	const rule = { position: "absolute", background: border } as const;
	return (
		<div
			style={{
				display: "flex",
				position: "relative",
				width: WIDTH,
				height: HEIGHT,
				background: page,
				color: ink,
				fontFamily: "Inter",
			}}
		>
			<div
				style={{
					position: "absolute",
					left: GUTTER + 30,
					top: 0,
					height: top,
					display: "flex",
					flexDirection: "column",
					justifyContent: "center",
					fontSize: size,
					lineHeight: 1.02,
					letterSpacing: "-0.045em",
					whiteSpace: "nowrap",
				}}
			>
				{lines.map((line) => (
					<span key={line}>{line}</span>
				))}
			</div>
			<img
				src={field}
				alt=""
				width={WIDTH - GUTTER * 2}
				height={room}
				style={{ position: "absolute", left: GUTTER, top }}
			/>
			<div
				style={{ ...rule, left: GUTTER, top: 0, width: 1, height: HEIGHT }}
			/>
			<div
				style={{
					...rule,
					left: WIDTH - GUTTER,
					top: 0,
					width: 1,
					height: HEIGHT,
				}}
			/>
			<div style={{ ...rule, left: 0, top, width: WIDTH, height: 1 }} />
			<svg
				width={WIDTH}
				height={14}
				style={{ position: "absolute", left: 0, top: top - 6.5 }}
			>
				{[GUTTER, WIDTH - GUTTER].map((x) => (
					<path
						key={x}
						d={`M${x + 0.5} 0.5l6.5 6.5l-6.5 6.5l-6.5 -6.5z`}
						fill={page}
						stroke={edge}
					/>
				))}
			</svg>
			{closeUp && (
				<div
					style={{
						position: "absolute",
						left: (WIDTH - closeUp.width) / 2 - 8,
						// a short close-up sits in the middle of the field
						top: top + Math.max(PADDING, (room - closeUp.height) / 2) - 8,
						display: "flex",
						padding: 8,
						borderRadius: 26,
						background: "rgba(255, 255, 255, 0.35)",
						boxShadow: "0 24px 60px rgba(30, 58, 138, 0.25)",
					}}
				>
					<img
						src={closeUp.src}
						alt=""
						width={closeUp.width}
						height={closeUp.height}
						style={{ borderRadius: 18 }}
					/>
				</div>
			)}
		</div>
	);
}
