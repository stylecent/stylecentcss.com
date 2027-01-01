// the state that follows takes the place of &, so relations nest
export const relations = [
	{ prefix: "has", value: ":has(&)" },
	{ prefix: "not", value: ":not(&)" },
	{ prefix: "parent", value: ":is(& > *)" },
	{ prefix: "prev", value: ":is(& + *)" },
] as const;
