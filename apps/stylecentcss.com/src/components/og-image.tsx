// the renderer reads no classes, so these repeat the theme in stylecent.config.mjs
// the lines are darker than the site's, which fade out at the size a feed shows
const SCHEMES = {
	light: {
		page: "#ffffff",
		ink: "#09090b",
		dim: "#52525b",
		mark: "#2563eb",
		line: "#d4d4d8",
		corner: "#a1a1aa",
	},
	dark: {
		page: "#15171c",
		ink: "#fafafa",
		dim: "#b4b4bb",
		mark: "#5b8cff",
		line: "#3a3f4a",
		corner: "#71757f",
	},
};

const WIDTH = 1200;
const HEIGHT = 630;
const LINE = 2;
// the frame's outer lines, and the two that split it into rows
const COLUMNS = [60, WIDTH - 60];
const ROWS = [126, 478] as const;
const TEXT = 100;

/** The social image: the logotype, a heading and a description, a row each. */
export default function OgImage({
	heading,
	size,
	description,
	scheme = "light",
}: {
	/** The heading, a string per line. */
	heading: string[];
	size: number;
	description: string;
	scheme?: keyof typeof SCHEMES;
}) {
	const { page, ink, dim, mark, line, corner } = SCHEMES[scheme];
	const row = (top: number, bottom: number) =>
		({
			position: "absolute",
			left: TEXT,
			top,
			height: bottom - top,
			display: "flex",
			alignItems: "center",
		}) as const;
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
			<svg
				width={WIDTH}
				height={HEIGHT}
				style={{ position: "absolute", left: 0, top: 0 }}
			>
				{COLUMNS.map((x) => (
					<path
						key={x}
						d={`M${x} 0V${HEIGHT}`}
						stroke={line}
						strokeWidth={LINE}
					/>
				))}
				{ROWS.map((y) => (
					<path
						key={y}
						d={`M0 ${y}H${WIDTH}`}
						stroke={line}
						strokeWidth={LINE}
					/>
				))}
				{COLUMNS.flatMap((x) =>
					ROWS.map((y) => (
						<path
							key={`${x} ${y}`}
							d={`M${x} ${y - 7}l7 7l-7 7l-7 -7z`}
							fill={page}
							stroke={corner}
							strokeWidth={1.5}
						/>
					)),
				)}
			</svg>
			<div
				style={{
					...row(0, ROWS[0]),
					gap: 13,
					fontSize: 32,
					fontWeight: 600,
					letterSpacing: "-0.015em",
				}}
			>
				<svg viewBox="0 4 40 40" width={40} height={40}>
					<g fill={mark}>
						<path
							opacity={0.7}
							d="m5.03741 15.4637c.7506-2.8008 3.62961-5.67985 6.43049-6.43044l17.4617-4.67957c2.8009-.7506 4.4629.91146 3.7123 3.71231l-4.6795 17.4617c-.7506 2.8009-3.6297 5.6799-6.4305 6.4305l-17.46175 4.6796c-2.80085.7505-4.462904-.9115-3.712306-3.7124z"
						/>
						<path
							opacity={0.7}
							d="m12.0355 22.4642c.7506-2.8008 3.6296-5.6799 6.4304-6.4305l17.4617-4.6795c2.8009-.7506 4.4629.9114 3.7123 3.7123l-4.6795 17.4617c-.7506 2.8009-3.6296 5.6799-6.4305 6.4305l-17.4617 4.6795c-2.80085.7506-4.46291-.9114-3.71231-3.7123z"
						/>
					</g>
				</svg>
				stylecentcss
			</div>
			<div
				style={{
					...row(...ROWS),
					flexDirection: "column",
					alignItems: "flex-start",
					justifyContent: "center",
					// large letters carry space of their own on the left
					marginLeft: -size * 0.05,
					fontSize: size,
					lineHeight: 1.04,
					letterSpacing: "-0.045em",
					whiteSpace: "nowrap",
				}}
			>
				{heading.map((text) => (
					<span key={text}>{text}</span>
				))}
			</div>
			<div
				style={{
					...row(ROWS[1], HEIGHT),
					width: 940,
					color: dim,
					fontSize: 32,
					lineHeight: 1.35,
					letterSpacing: "-0.018em",
					textWrap: "balance",
				}}
			>
				{description}
			</div>
		</div>
	);
}
