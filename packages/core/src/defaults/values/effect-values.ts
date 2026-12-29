import {
	blur,
	boxShadowInset3xl,
	boxShadowInsetLg,
	boxShadowInsetMd,
	boxShadowInsetSm,
	boxShadowInsetXl,
	boxShadowInsetXs,
	boxShadowInsetXxl,
	boxShadowOutset3xl,
	boxShadowOutsetLg,
	boxShadowOutsetMd,
	boxShadowOutsetSm,
	boxShadowOutsetXl,
	boxShadowOutsetXs,
	boxShadowOutsetXxl,
	grayscale,
	textShadowLg,
	textShadowMd,
	textShadowSm,
	textShadowXl,
	textShadowXs,
} from "../variables";

export const blurValues: Record<string, string> = {
	none: `blur()`,
	xs: `blur(${blur}px)`,
	sm: `blur(${blur * 2}px)`,
	md: `blur(${blur * 4}px)`,
	lg: `blur(${blur * 8}px)`,
	xl: `blur(${blur * 16}px)`,
};

export const boxShadowOutsetValues: Record<string, string> = {
	none: "none",
	xs: boxShadowOutsetXs,
	sm: boxShadowOutsetSm,
	md: boxShadowOutsetMd,
	lg: boxShadowOutsetLg,
	xl: boxShadowOutsetXl,
	xxl: boxShadowOutsetXxl,
	"3xl": boxShadowOutset3xl,
};

export const boxShadowInsetValues: Record<string, string> = {
	none: "none",
	xs: boxShadowInsetXs,
	sm: boxShadowInsetSm,
	md: boxShadowInsetMd,
	lg: boxShadowInsetLg,
	xl: boxShadowInsetXl,
	xxl: boxShadowInsetXxl,
	"3xl": boxShadowInset3xl,
};

export const grayscaleValues: Record<string, string> = {
	0: "grayscale(0%)",
	10: `grayscale(${grayscale}%)`,
	20: `grayscale(${grayscale * 2}%)`,
	30: `grayscale(${grayscale * 3}%)`,
	40: `grayscale(${grayscale * 4}%)`,
	50: `grayscale(${grayscale * 5}%)`,
	60: `grayscale(${grayscale * 6}%)`,
	70: `grayscale(${grayscale * 7}%)`,
	80: `grayscale(${grayscale * 8}%)`,
	90: `grayscale(${grayscale * 9}%)`,
	100: `grayscale()`,
};

export const textShadowValues: Record<string, string> = {
	none: "none",
	xs: textShadowXs,
	sm: textShadowSm,
	md: textShadowMd,
	lg: textShadowLg,
	xl: textShadowXl,
};

// background-blend-mode takes no plus-darker or plus-lighter
export const backgroundBlendModeValues: Record<string, string> = {
	n: "normal",
	m: "multiply",
	s: "screen",
	o: "overlay",
	d: "darken",
	l: "lighten",
	cd: "color-dodge",
	cb: "color-burn",
	hl: "hard-light",
	sl: "soft-light",
	df: "difference",
	e: "exclusion",
	h: "hue",
	st: "saturation",
	c: "color",
	lu: "luminosity",
};

export const blendModeValues: Record<string, string> = {
	...backgroundBlendModeValues,
	pd: "plus-darker",
	pl: "plus-lighter",
};
