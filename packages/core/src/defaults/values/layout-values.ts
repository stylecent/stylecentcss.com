import { createValues } from "@/helpers/create-values";

export const columnCountValues: Record<string, string> = {
	...createValues({ base: 1, min: 1, max: 12 }),
	auto: "auto",
};

export const lengthValues = createValues({
	base: 0.25,
	unit: "rem",
	max: 384,
});
