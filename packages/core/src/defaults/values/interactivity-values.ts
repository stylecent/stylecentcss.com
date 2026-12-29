import { marginValues, paddingValues, withoutAuto } from "./box-model-values";

export const scrollMarginValues = withoutAuto(marginValues);
export const scrollPaddingValues: Record<string, string> = {
	...paddingValues,
	auto: "auto",
};

export const overscrollBehaviorValues = {
	auto: "auto",
	c: "contain",
	none: "none",
};
