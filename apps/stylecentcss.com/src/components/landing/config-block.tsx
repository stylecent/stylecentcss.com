"use client";

import { PRE_CLASSES } from "@/lib/code-decorate.mjs";
import type { ConfigLine } from "./config-lines";

/** A config file as the docs draw one, with the lines setting `hot` marked. */
export default function ConfigBlock({
	lines,
	hot,
	className = "",
}: {
	lines: ConfigLine[];
	hot: string[];
	className?: string;
}) {
	return (
		// biome-ignore lint/a11y/noNoninteractiveTabindex: the box scrolls, so the keyboard needs to reach it
		<pre
			tabIndex={0}
			className={`m:0 ff:m fs:xs lh:5 ${PRE_CLASSES} ${className}`}
		>
			<code className="d:b w:fc min-w:100%">
				{lines.map(({ text, key, html }, i) => (
					<span
						// biome-ignore lint/suspicious/noArrayIndexKey: a file's lines keep their order
						key={i}
						className={`d:b mx:-4 px:4 min-h:5 tp:c tdu:300 @prm:tp:none ${key && hot.includes(key) ? "bg:accent-dim/20" : ""}`}
						// biome-ignore lint/security/noDangerouslySetInnerHtml: server-generated Shiki output from the site's own config
						dangerouslySetInnerHTML={{ __html: html || text }}
					/>
				))}
			</code>
		</pre>
	);
}
