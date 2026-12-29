import {
	blendModeValues,
	blurValues,
	boxShadowInsetValues,
	boxShadowOutsetValues,
	grayscaleValues,
	textShadowValues,
} from "@/defaults/values";
import { variants } from "@/defaults/variants/stacks";
import type { Utilities } from "@/interfaces";

const blur = (v: string) => `blur(${v})`;
const grayscale = (v: string) => `grayscale(${v})`;

// a mask that fades an edge out: opaque where the image stays
const fade = (to: string) => `linear-gradient(to ${to}, #000, transparent)`;

export const effect: Utilities = {
	"backdrop-blur": {
		prefix: "bf-b",
		properties: ["backdrop-filter"],
		slug: "backdrop-blur",
		wrap: blur,
		values: blurValues,
		variants,
	},

	"backdrop-grayscale": {
		prefix: "bf-g",
		properties: ["backdrop-filter"],
		slug: "backdrop-grayscale",
		wrap: grayscale,
		values: grayscaleValues,
		variants,
	},

	blur: {
		prefix: "f-b",
		properties: ["filter"],
		slug: "blur",
		wrap: blur,
		values: blurValues,
		variants,
	},

	"box-shadow-outset": {
		prefix: "bs-o",
		properties: ["box-shadow"],
		slug: "box-shadow#outset",
		values: boxShadowOutsetValues,
		variants,
	},

	"box-shadow-inset": {
		prefix: "bs-i",
		properties: ["box-shadow"],
		slug: "box-shadow#inset",
		values: boxShadowInsetValues,
		variants,
	},

	grayscale: {
		prefix: "f-g",
		oldPrefix: "fgr",
		properties: ["filter"],
		slug: "grayscale",
		wrap: grayscale,
		values: grayscaleValues,
		variants,
	},

	"mix-blend-mode": {
		prefix: "mbm",
		properties: ["mix-blend-mode"],
		slug: "mix-blend-mode",
		values: blendModeValues,
		variants,
	},

	opacity: {
		prefix: "o",
		properties: ["opacity"],
		slug: "opacity",
		values: {
			0: "0",
			10: ".1",
			20: ".2",
			30: ".3",
			40: ".4",
			50: ".5",
			60: ".6",
			70: ".7",
			80: ".8",
			90: ".9",
			100: "1",
		},
		variants,
	},

	"clip-path": {
		prefix: "cp",
		properties: ["clip-path"],
		slug: "clip-path",
		values: {
			bb: "border-box",
			c: "circle()",
			cb: "content-box",
			e: "ellipse()",
			fb: "fill-box",
			mb: "margin-box",
			none: "none",
			pb: "padding-box",
			sb: "stroke-box",
			vb: "view-box",
		},
		variants,
	},

	"mask-clip": {
		prefix: "mc",
		properties: ["mask-clip"],
		slug: "mask-clip",
		values: {
			bb: "border-box",
			cb: "content-box",
			fb: "fill-box",
			nc: "no-clip",
			pb: "padding-box",
			sb: "stroke-box",
			vb: "view-box",
		},
		variants,
	},

	"mask-composite": {
		prefix: "mco",
		properties: ["mask-composite"],
		slug: "mask-composite",
		values: {
			a: "add",
			e: "exclude",
			i: "intersect",
			s: "subtract",
		},
		variants,
	},

	"mask-image": {
		prefix: "mi",
		properties: ["mask-image"],
		slug: "mask-image",
		values: {
			b: fade("bottom"),
			l: fade("left"),
			none: "none",
			r: fade("right"),
			t: fade("top"),
		},
		variants,
	},

	"mask-mode": {
		prefix: "mm",
		properties: ["mask-mode"],
		slug: "mask-mode",
		values: {
			a: "alpha",
			l: "luminance",
			ms: "match-source",
		},
		variants,
	},

	"mask-origin": {
		prefix: "mo",
		properties: ["mask-origin"],
		slug: "mask-origin",
		values: {
			bb: "border-box",
			cb: "content-box",
			fb: "fill-box",
			pb: "padding-box",
			sb: "stroke-box",
			vb: "view-box",
		},
		variants,
	},

	"mask-position": {
		prefix: "mp",
		properties: ["mask-position"],
		slug: "mask-position",
		values: {
			b: "bottom",
			c: "center",
			l: "0",
			lb: "0 100%",
			lt: "0 0",
			r: "100%",
			rb: "100% 100%",
			rt: "100% 0",
			t: "top",
		},
		variants,
	},

	"mask-repeat": {
		prefix: "mre",
		properties: ["mask-repeat"],
		slug: "mask-repeat",
		values: {
			nr: "no-repeat",
			r: "repeat",
			ro: "round",
			rx: "repeat-x",
			ry: "repeat-y",
			s: "space",
		},
		variants,
	},

	"mask-size": {
		prefix: "ms",
		properties: ["mask-size"],
		slug: "mask-size",
		values: {
			auto: "auto",
			c: "cover",
			co: "contain",
		},
		variants,
	},

	"text-shadow": {
		prefix: "tsh",
		properties: ["text-shadow"],
		slug: "text-shadow",
		values: textShadowValues,
		variants,
	},
};
