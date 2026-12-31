/** Every whole percent below 100. */
export const opacity = Array.from({ length: 100 }, (_, i) => ({
	prefix: `${i}` as `${number}`,
	value: `${i}%`,
}));
