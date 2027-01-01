import { columnCountValues, columnValues } from "@/defaults/values";
import { variants } from "@/defaults/variants/stacks";
import { spacing } from "@/helpers/numbers";
import type { Utilities } from "@/interfaces";

export const layout: Utilities = {
	"container-name": {
		prefix: "cn",
		properties: ["container-name"],
		slug: "container-name",
		values: {
			none: "none",
		},
		variants,
	},

	"container-type": {
		prefix: "ct",
		properties: ["container-type"],
		slug: "container-type",
		values: {
			is: "inline-size",
			n: "normal",
			s: "size",
		},
		variants,
	},

	clear: {
		prefix: "cl",
		properties: ["clear"],
		slug: "clear",
		values: {
			b: "both",
			ie: "inline-end",
			is: "inline-start",
			l: "left",
			none: "none",
			r: "right",
		},
		variants,
	},

	"table-layout": {
		prefix: "tl",
		properties: ["table-layout"],
		slug: "table-layout",
		values: {
			auto: "auto",
			f: "fixed",
		},
		variants,
	},

	display: {
		prefix: "d",
		properties: ["display"],
		slug: "display",
		values: {
			b: "block",
			f: "flex",
			fr: "flow-root",
			g: "grid",
			i: "inline",
			ib: "inline-block",
			if: "inline-flex",
			ig: "inline-grid",
			it: "inline-table",
			none: "none",
			t: "table",
			tc: "table-cell",
			tco: "table-column",
			tr: "table-row",
		},
		variants,
	},

	float: {
		prefix: "fl",
		properties: ["float"],
		slug: "float",
		values: {
			ie: "inline-end",
			is: "inline-start",
			l: "left",
			none: "none",
			r: "right",
		},
		variants,
	},

	isolation: {
		prefix: "is",
		properties: ["isolation"],
		slug: "isolation",
		values: {
			auto: "auto",
			i: "isolate",
		},
		variants,
	},

	"break-inside": {
		prefix: "bi",
		oldPrefix: "bin",
		properties: ["break-inside"],
		slug: "break-inside",
		values: {
			a: "avoid",
			ac: "avoid-column",
			ap: "avoid-page",
			auto: "auto",
		},
		variants,
	},

	"column-count": {
		prefix: "cco",
		properties: ["column-count"],
		slug: "column-count",
		values: columnCountValues,
		variants,
	},

	"column-width": {
		prefix: "cw",
		properties: ["column-width"],
		slug: "column-width",
		values: { auto: "auto" },
		numbers: spacing(),
		variants,
	},

	columns: {
		prefix: "c",
		properties: ["columns"],
		slug: "columns",
		// c:var() is a color, and c:auto a cursor
		functions: false,
		values: columnValues,
		variants,
	},

	contain: {
		prefix: "con",
		properties: ["contain"],
		slug: "contain",
		values: {
			c: "content",
			is: "inline-size",
			l: "layout",
			none: "none",
			p: "paint",
			s: "strict",
			st: "style",
			sz: "size",
		},
		variants,
	},

	"contain-intrinsic-size": {
		prefix: "cis",
		properties: ["contain-intrinsic-size"],
		slug: "contain-intrinsic-size",
		values: { none: "none" },
		numbers: spacing(),
		variants,
	},

	"content-visibility": {
		prefix: "cv",
		properties: ["content-visibility"],
		slug: "content-visibility",
		values: {
			auto: "auto",
			h: "hidden",
			v: "visible",
		},
		variants,
	},
};
