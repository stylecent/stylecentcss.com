type Values = {
	base: number;
	unit?: string;
	min?: number;
	max?: number;
	step?: number;
	keyAsValue?: boolean;
	wrapper?: (value: string) => string;
	extras?: Record<string, string>;
};

// CSS drops a bare zero for a time or an angle
const KEEPS_UNIT_AT_ZERO = new Set(["ms", "deg"]);

export const createValues = ({
	base,
	unit = "",
	min = 0,
	max = 100,
	step = 1,
	keyAsValue = false,
	wrapper,
	extras,
}: Values): Record<string, string> => {
	const values: Record<string, string> = {};

	for (let i = min; i <= max; i += step) {
		const computedValue = base * i;
		const key = keyAsValue ? computedValue.toString() : i.toString();

		let stringifiedValue = computedValue.toString();
		if (stringifiedValue.startsWith("0.")) {
			stringifiedValue = stringifiedValue.slice(1);
		} else if (stringifiedValue.startsWith("-0.")) {
			stringifiedValue = `-${stringifiedValue.slice(2)}`;
		}

		let value =
			computedValue === 0 && !KEEPS_UNIT_AT_ZERO.has(unit)
				? "0"
				: `${stringifiedValue}${unit}`;

		if (wrapper) {
			value = wrapper(value);
		}
		values[key] = value;
	}

	if (extras) {
		Object.assign(values, extras);
	}

	return values;
};
