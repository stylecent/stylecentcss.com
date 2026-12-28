import type { CSSProperties } from "react";
import type { Look } from "./look";
import type { Vars } from "./themes";

const LINKS = [
	{ name: "Overview", d: "M4 4h6v8H4zM4 16h6v4H4zM14 12h6v8h-6zM14 4h6v4h-6z" },
	{ name: "Orders", d: "M6 8h12l1 12H5zM9 11V7a3 3 0 0 1 6 0v4" },
	{
		name: "Customers",
		d: "M8 7a4 4 0 1 0 8 0a4 4 0 1 0-8 0M6 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2",
	},
	{
		name: "Payouts",
		d: "M3 8a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3zM3 10h18M7 15h1M11 15h2",
	},
	{
		name: "Settings",
		d: "M4 7h9M17 7h3M13 7a2 2 0 1 0 4 0a2 2 0 1 0-4 0M4 17h3M11 17h9M7 17a2 2 0 1 0 4 0a2 2 0 1 0-4 0",
	},
];
const STATS = [
	{ name: "Sales", value: "$12,480", show: "d:g" },
	{ name: "Orders", value: "318", show: "d:g" },
	{ name: "Returns", value: "4", show: "d:none @c:xxs:d:g" },
];
const BARS = [38, 52, 45, 64, 58, 71, 49, 66, 82, 74, 90, 100];
const ORDERS = [
	{ name: "Mara Lindqvist", state: "Paid", total: "$240" },
	{ name: "Theo Okafor", state: "Shipped", total: "$86" },
];

const tint = (i: number) => {
	if (i < 3) return "bg:var(--tint-1)";
	if (i < 7) return "bg:var(--tint-2)";
	return i < 10 ? "bg:var(--tint-3)" : "bg:var(--brand)";
};

const EASE = "tp:a tdu:1000 ttf:io @prm:tp:none";
const CARD = `min-w:0 bw:1 bc:var(--line) c:var(--ink) ${EASE}`;
const BRAND = `bg:var(--brand) ${EASE}`;
const TAG = `bg:var(--soft) c:var(--deep) ${EASE}`;

function Icon({ d, className = "" }: { d: string; className?: string }) {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth={1.5}
			strokeLinecap="round"
			strokeLinejoin="round"
			className={`fs:0 w:4 h:4 ${className}`}
		>
			<path d={d} />
		</svg>
	);
}

/** A made-up dashboard: colors come from its variables, layout from its own width. */
export default function DemoApp({ look, vars }: { look: Look; vars: Vars }) {
	return (
		<div
			style={vars as CSSProperties}
			className={`ct:is o:h h:128 mx:auto br:lg bs-o:xxl fs:sm lh:2 ${EASE} ${look.app}`}
		>
			<div
				className={`d:f fd:cr h:100% bg:var(--page) c:var(--ink) @c:xs:fd:r ${EASE}`}
			>
				<div
					className={`d:f ai:c jc:sb fs:0 h:16 px:4 btw:1 bc:var(--line) @c:xs:fd:c @c:xs:ai:s @c:xs:jc:fs @c:xs:g:1 @c:xs:w:44 @c:xs:h:auto @c:xs:p:4 @c:xs:btw:0 @c:xs:brw:1 ${EASE}`}
				>
					<span className="d:none ai:c g:2 h:9 px:3 mb:3 fw:600 @c:xs:d:f">
						<i className={`w:4 h:4 ${look.tag} ${BRAND}`} />
						Renildo
					</span>
					{LINKS.map(({ name, d }, i) => (
						<span
							key={name}
							className={`d:f ai:c jc:c g:3 w:11 h:10 @c:xs:jc:fs @c:xs:w:100% @c:xs:h:9 @c:xs:px:3 ${look.control} ${i ? `o:70 ${EASE}` : TAG}`}
						>
							<Icon d={d} />
							<span className="d:none @c:xs:d:i">{name}</span>
						</span>
					))}
				</div>

				<div className="d:f fd:c f:1 g:4 min-w:0 min-h:0 p:5 @c:xs:g:5 @c:xs:p:7">
					<div className="d:f ai:c jc:sb g:4">
						<span className="fs:xxl lh:1 ws:nw @c:xs:fs:3xl">Good morning</span>
						<span
							className={`d:f ai:c jc:c w:9 h:9 fs:0 c:white ws:nw @c:xxs:w:auto @c:xxs:px:4 ${look.control} ${BRAND}`}
						>
							<Icon d="M12 5v14M5 12h14" className="@c:xxs:d:none" />
							<span className="d:none fs:sm @c:xxs:d:i">New order</span>
						</span>
					</div>

					<div className="d:g gtc:2 g:2 @c:xxs:gtc:3 @c:xs:g:3">
						{STATS.map(({ name, value, show }) => (
							<div
								key={name}
								className={`g:2 px:3 py:4 @c:xs:px:4 ${show} ${look.card} ${CARD}`}
							>
								<span className="fs:xs o:70">{name}</span>
								<span className="fs:lg lh:1 fvn:tn @c:xs:fs:xl">{value}</span>
							</div>
						))}
					</div>

					<div
						className={`d:f ai:fe g:1 f:1 min-h:0 p:4 @c:xs:g:2 @c:xs:p:5 ${look.card} ${CARD}`}
					>
						{BARS.map((height, i) => (
							<i
								key={height}
								style={
									{
										"--height": `${height}%`,
										"--delay": `${i * 45}ms`,
										animationFillMode: "both",
									} as CSSProperties
								}
								className={`f:1 h:var(--height) ad:var(--delay) tor:b @prm:an:none ${look.bar} ${tint(i)} ${EASE}`}
							/>
						))}
					</div>

					<div>
						{ORDERS.map(({ name, state, total }) => (
							<div
								key={name}
								className={`d:f ai:c g:4 h:11 btw:1 bc:var(--line) c:var(--ink) ${EASE}`}
							>
								<span className="f:1">{name}</span>
								<span
									className={`d:none px:2 py:1 fs:xs @c:xxs:d:b ${look.tag} ${TAG}`}
								>
									{state}
								</span>
								<span className="w:12 ta:r fvn:tn">{total}</span>
							</div>
						))}
					</div>
				</div>
			</div>
		</div>
	);
}
