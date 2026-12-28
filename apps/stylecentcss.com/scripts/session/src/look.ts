import { clsx } from "clsx";

/** How the demo app looks: its colors, then the classes each part wears. */
export interface Look {
	/** The brand color, as hex. The tints are generated from it. */
	brand: string;
	/** The page's background, as hex: light, then dark. */
	page: [light: string, dark: string];
	/** The text color, as hex: light, then dark. */
	ink: [light: string, dark: string];
	/** The whole app: its width and color scheme. */
	app: string;
	/** Cards. */
	card: string;
	/** Buttons and links. */
	control: string;
	/** Tags and the logo. */
	tag: string;
	/** Each bar of the chart. */
	bar: string;
}

export const look: Look = {
	brand: "#296ff0",
	page: ["#ffffff", "#15171c"],
	ink: ["#09090b", "#fafafa"],
	app: clsx("w:100% cs:l"),
	card: clsx("br:xl"),
	control: clsx("br:lg"),
	tag: clsx("br:md"),
	bar: clsx("btlr:sm btrr:sm"),
};
