import type { ReactNode } from "react";

/** The inner spacing every section of the landing shares. */
export const PAD = "px:6 @lg:px:10";

const DIAMOND =
	"p:a b:calc(-3px) w:calc(5px) h:calc(5px) ro:9 bg:page bw:1 bc:ink/40 zi:10 pe:none";

/** One section: a rule across the page, the frame's two lines, a diamond where they meet. */
export function Row({
	children,
	className = "",
}: {
	children: ReactNode;
	className?: string;
}) {
	return (
		<section className="ox:c bbw:1 bc:border">
			<div
				className={`p:r mx:auto max-w:280 blw:1 brw:1 bc:border ${className}`}
			>
				{children}
				<span aria-hidden="true" className={`${DIAMOND} l:calc(-3px)`} />
				<span aria-hidden="true" className={`${DIAMOND} r:calc(-3px)`} />
			</div>
		</section>
	);
}

/** A section's heading and the lines under it. */
export function Lead({
	title,
	children,
}: {
	title: string;
	children?: ReactNode;
}) {
	return (
		<div className="d:f fd:c g:6 max-w:160">
			<h2 className="m:0 ff:display fw:400 fs:4xl lh:1 c:ink tw:b @sm:fs:5xl">
				{title}
			</h2>
			{children && (
				<p className="m:0 max-w:120 fs:md lh:5 c:ink/70 tw:p">{children}</p>
			)}
		</div>
	);
}
