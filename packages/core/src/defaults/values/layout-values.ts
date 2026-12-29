import { createValues } from "@/helpers/create-values";

export const columnValues = createValues({ base: 1, min: 1, max: 12 });

export const columnCountValues: Record<string, string> = {
	...columnValues,
	auto: "auto",
};

export const lengthValues = createValues({
	base: 0.25,
	unit: "rem",
	max: 384,
});
