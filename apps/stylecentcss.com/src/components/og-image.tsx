import { Chrome, Edge, Firefox, Safari } from "@ridemountainpig/svgl-react";
import type { CSSProperties, ReactNode } from "react";
import type { Baseline } from "@/utils/baseline";
import type { PageTop, TopBlock } from "@/utils/page-top";
import { ver } from "@/utils/version";

// the renderer reads no classes, so these repeat the theme in stylecent.config.mjs
const SCHEMES = {
	light: {
		backdrop: "#93b4f5",
		page: "#ffffff",
		ink: "#09090b",
		dim: "#52525b",
		mark: "#2563eb",
		border: "#e4e4e7",
		hover: "#f4f4f5",
	},
	dark: {
		backdrop: "#7aa2f7",
		page: "#15171c",
		ink: "#fafafa",
		dim: "#b4b4bb",
		mark: "#5b8cff",
		border: "#2b2f38",
		hover: "#23272e",
	},
};
type Scheme = (typeof SCHEMES)["light"];

const BROWSERS = {
	chrome: Chrome,
	edge: Edge,
	firefox: Firefox,
	safari: Safari,
};
const LEVELS = { high: "#2e7d5b", low: "#2563eb", none: "#b4581a" };

// Tabler's outlines, which the renderer cannot call as components
const ICONS = {
	search: "M3 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0M21 21l-6 -6",
	copy: "M7 9.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667zM4.012 16.737a2 2 0 0 1 -1.012 -1.737v-10c0 -1.1 .9 -2 2 -2h10c.75 0 1.158 .385 1.5 1",
	left: "M15 6l-6 6l6 6",
	right: "M9 6l6 6l-6 6",
};

function Glyph({ d, size, color }: { d: string; size: number; color: string }) {
	return (
		<svg viewBox="0 0 24 24" width={size} height={size} fill="none">
			<path
				d={d}
				stroke={color}
				strokeWidth={1.5}
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	);
}

const row: CSSProperties = { display: "flex", alignItems: "center" };
const column: CSSProperties = { display: "flex", flexDirection: "column" };

/** The page in a frame that runs off the right and the bottom of the image. */
function Frame({ c, children }: { c: Scheme; children: ReactNode }) {
	return (
		<div
			style={{
				display: "flex",
				position: "relative",
				width: 1200,
				height: 630,
				background: c.backdrop,
				color: c.ink,
				fontFamily: "Inter",
			}}
		>
			<div
				style={{
					position: "absolute",
					left: 84,
					top: 68,
					width: 1160,
					height: 620,
					display: "flex",
					padding: 8,
					borderRadius: 34,
					background: "rgba(255, 255, 255, 0.35)",
				}}
			>
				<div
					style={{
						...column,
						width: 1144,
						height: 604,
						overflow: "hidden",
						borderRadius: 26,
						background: c.page,
					}}
				>
					{children}
				</div>
			</div>
		</div>
	);
}

function Logo({ c }: { c: Scheme }) {
	return (
		<div style={{ ...row, gap: 11, fontSize: 27, fontWeight: 600 }}>
			<svg viewBox="0 4 40 40" width={34} height={34}>
				<g fill={c.mark}>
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
	);
}

function Primary({ size }: { size: number }) {
	return (
		<div
			style={{
				...row,
				padding: `${size * 0.55}px ${size * 0.95}px`,
				borderRadius: size * 0.45,
				background: "#296ff0",
				boxShadow: "0 3px 6px rgba(0, 0, 0, 0.2)",
				color: "#ffffff",
				fontSize: size,
			}}
		>
			Get started
		</div>
	);
}

/** The landing's image: its header and its hero. */
export function HomeOg({
	scheme,
	field,
}: {
	scheme: keyof typeof SCHEMES;
	/** The field still, as a data URL. */
	field: string;
}) {
	const c = SCHEMES[scheme];
	return (
		<Frame c={c}>
			<div
				style={{
					...row,
					justifyContent: "space-between",
					height: 84,
					padding: "0 60px 0 28px",
					borderBottom: `1px solid ${c.border}`,
				}}
			>
				<Logo c={c} />
				<Primary size={20} />
			</div>
			<div style={{ display: "flex", height: 520 }}>
				<div
					style={{
						display: "flex",
						width: 500,
						borderRight: `1px solid ${c.border}`,
					}}
				>
					<img src={field} alt="" width={500} height={590} />
				</div>
				<div
					style={{
						...column,
						alignItems: "flex-start",
						justifyContent: "center",
						padding: "0 0 24px 44px",
					}}
				>
					<div
						style={{
							...column,
							marginBottom: 40,
							fontSize: 74,
							lineHeight: 1.08,
							letterSpacing: "-0.035em",
						}}
					>
						<span>The lightest</span>
						<span>CSS your agent</span>
						<span>will ever write</span>
					</div>
					<Primary size={27} />
				</div>
			</div>
		</Frame>
	);
}

function Support({ c, baseline }: { c: Scheme; baseline: Baseline }) {
	return (
		<div
			style={{
				...row,
				alignSelf: "flex-start",
				gap: 12,
				height: 42,
				marginTop: 20,
				padding: "0 18px 0 14px",
				border: `1px solid ${c.border}`,
				borderRadius: 21,
				fontSize: 21,
			}}
		>
			<div
				style={{
					width: 11,
					height: 11,
					borderRadius: 6,
					background: LEVELS[baseline.level || "none"],
				}}
			/>
			{baseline.label}
			<div style={{ width: 1, height: 18, background: c.border }} />
			{baseline.browsers.map((browser) => {
				const Icon = BROWSERS[browser.key as keyof typeof BROWSERS];
				return (
					<div
						key={browser.key}
						style={{ display: "flex", opacity: browser.supported ? 1 : 0.3 }}
					>
						<Icon width={23} height={23} />
					</div>
				);
			})}
		</div>
	);
}

/** The tinted frame the docs put around code and tables. */
function Inset({
	c,
	head,
	children,
}: {
	c: Scheme;
	head: ReactNode;
	children: ReactNode;
}) {
	return (
		<div
			style={{
				...column,
				flexShrink: 0,
				marginTop: 26,
				padding: 6,
				border: `1px solid ${c.border}`,
				borderRadius: 18,
				background: c.hover,
			}}
		>
			<div style={{ ...row, height: 44, color: c.dim, fontSize: 20 }}>
				{head}
			</div>
			<div
				style={{
					...column,
					overflow: "hidden",
					border: `1px solid ${c.border}`,
					borderRadius: 12,
					background: c.page,
				}}
			>
				{children}
			</div>
		</div>
	);
}

function Block({ c, block }: { c: Scheme; block: TopBlock }) {
	if (block.kind === "heading") {
		return (
			<div style={{ marginTop: 34, fontSize: 34, letterSpacing: "-0.02em" }}>
				{block.text}
			</div>
		);
	}
	if (block.kind === "text") {
		return (
			<div
				style={{
					display: "flex",
					flexWrap: "wrap",
					alignItems: "baseline",
					marginTop: 12,
					fontSize: 24,
					lineHeight: 1.5,
				}}
			>
				{block.words.map((word, i) => (
					<span
						key={`${i}:${word.text}`}
						style={{
							marginRight: 7,
							...(word.code && { fontFamily: "Mono", fontSize: 22 }),
						}}
					>
						{word.text}
					</span>
				))}
			</div>
		);
	}
	if (block.kind === "table") {
		const first = { width: 290, flexShrink: 0, paddingLeft: 22 };
		return (
			<Inset
				c={c}
				head={
					<div style={{ display: "flex" }}>
						<div style={first}>Class</div>
						<div>CSS</div>
					</div>
				}
			>
				{block.rows.map((r, i) => (
					<div
						key={r.className}
						style={{
							...row,
							height: 52,
							overflow: "hidden",
							borderTop: i ? `1px solid ${c.border}` : "none",
							fontFamily: "Mono",
							fontSize: 23,
							whiteSpace: "nowrap",
						}}
					>
						<div style={first}>{r.className}</div>
						<div style={{ color: c.dim }}>{r.details.join(" ")}</div>
					</div>
				))}
			</Inset>
		);
	}
	if (block.kind === "palette") {
		return (
			<div style={{ ...column, gap: 8, marginTop: 26 }}>
				{block.families.map((family) => (
					<div key={family.name} style={{ ...row, gap: 8 }}>
						<div style={{ width: 120, color: c.dim, fontSize: 21 }}>
							{family.name}
						</div>
						{family.shades.map((shade, i) => (
							<div
								key={`${i}:${shade}`}
								style={{
									flex: 1,
									height: 44,
									borderRadius: 8,
									background: shade,
								}}
							/>
						))}
					</div>
				))}
			</div>
		);
	}
	return (
		<Inset
			c={c}
			head={block.tabs.map((tab, i) => (
				<div
					key={tab}
					style={{
						...row,
						height: 36,
						padding: "0 16px",
						borderRadius: 10,
						fontFamily: "Mono",
						fontSize: 19,
						...(i === 0 &&
							block.tabs.length > 1 && { background: c.page, color: c.ink }),
					}}
				>
					{tab}
				</div>
			))}
		>
			<div style={{ ...column, padding: "16px 22px" }}>
				{block.lines.map((line, i) => (
					<div
						key={`${i}:${line.length}`}
						style={{
							display: "flex",
							height: 36,
							fontFamily: "Mono",
							fontSize: 22,
							whiteSpace: "pre",
						}}
					>
						{line.map((token, j) => (
							<span
								key={`${j}:${token.content}`}
								style={{ flexShrink: 0, color: token.color }}
							>
								{token.content}
							</span>
						))}
					</div>
				))}
			</div>
		</Inset>
	);
}

/** A docs page's image: its header, title and first blocks. */
export function DocsOg({ page }: { page: PageTop }) {
	const c = SCHEMES.light;
	const button = {
		...row,
		height: 46,
		gap: 10,
		padding: "0 14px",
		border: `1px solid ${c.border}`,
		borderRadius: 12,
		fontSize: 21,
	};
	return (
		<Frame c={c}>
			<div style={{ ...column, width: 960, margin: "0 0 0 76px" }}>
				<div
					style={{ ...row, justifyContent: "space-between", padding: "26px 0" }}
				>
					<div style={{ ...row, gap: 16 }}>
						<Logo c={c} />
						<div
							style={{
								...row,
								height: 32,
								padding: "0 12px",
								borderRadius: 16,
								background: c.hover,
								color: c.dim,
								fontFamily: "Mono",
								fontSize: 17,
							}}
						>
							{`v${ver}`}
						</div>
					</div>
					<div style={{ ...row, gap: 10, color: c.dim, fontSize: 21 }}>
						<Glyph d={ICONS.search} size={24} color={c.dim} />
						Navigation
					</div>
				</div>
				<div style={{ ...row, justifyContent: "space-between", marginTop: 18 }}>
					<div
						style={{
							maxWidth: 640,
							fontSize: 60,
							lineHeight: 1.1,
							letterSpacing: "-0.035em",
						}}
					>
						{page.title}
					</div>
					<div style={{ ...row, gap: 10 }}>
						<div style={button}>
							<Glyph d={ICONS.copy} size={22} color={c.ink} />
							Copy page
						</div>
						<div style={{ ...button, padding: "0 11px" }}>
							<Glyph d={ICONS.left} size={22} color={c.ink} />
						</div>
						<div style={{ ...button, padding: "0 11px" }}>
							<Glyph d={ICONS.right} size={22} color={c.ink} />
						</div>
					</div>
				</div>
				<div style={{ marginTop: 14, color: c.dim, fontSize: 27 }}>
					{page.description}
				</div>
				{page.baseline && <Support c={c} baseline={page.baseline} />}
				{page.blocks.map((block, i) => (
					<Block key={`${i}:${block.kind}`} c={c} block={block} />
				))}
			</div>
		</Frame>
	);
}
