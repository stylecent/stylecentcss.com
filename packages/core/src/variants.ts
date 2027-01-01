import {
	mediaQueries as mq,
	opacity as op,
	pseudoClasses as pc,
	pseudoElements as pe,
	relations as rl,
} from "./defaults/variants";

export const mediaQueries = mq;
export const opacity = op;
export const pseudoClasses = pc;
export const pseudoElements = pe;
/** Words that put the next state on another element: a child, the parent or the previous sibling. */
export const relations = rl;

export type MediaQueryPrefix = (typeof mq)[number]["prefix"];
export type OpacityPrefix = (typeof op)[number]["prefix"];
export type PseudoClassPrefix = (typeof pc)[number]["prefix"];
export type PseudoElementPrefix = (typeof pe)[number]["prefix"];

export type RelationPrefix = (typeof rl)[number]["prefix"];

export type VariantPrefix =
	| MediaQueryPrefix
	| OpacityPrefix
	| PseudoClassPrefix
	| PseudoElementPrefix
	| RelationPrefix;
