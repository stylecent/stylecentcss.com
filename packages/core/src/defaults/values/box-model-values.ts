const sizeValues: Record<string, string> = {
	"10%": "10%",
	"20%": "20%",
	"30%": "30%",
	"40%": "40%",
	"50%": "50%",
	"60%": "60%",
	"70%": "70%",
	"80%": "80%",
	"90%": "90%",
	"100%": "100%",
	auto: "auto",
	dvh: "100dvh",
	dvw: "100dvw",
	fc: "fit-content",
	lg: "64rem",
	lvh: "100lvh",
	lvw: "100lvw",
	max: "max-content",
	md: "48rem",
	min: "min-content",
	px: "1px",
	s: "stretch",
	sm: "40rem",
	svh: "100svh",
	svw: "100svw",
	vb: "100vb",
	vh: "100vh",
	vi: "100vi",
	vmax: "100vmax",
	vmin: "100vmin",
	vw: "100vw",
	xl: "80rem",
	xs: "32rem",
	xxl: "96rem",
};

export const heightValues = sizeValues;
export const widthValues = sizeValues;

export const marginValues: Record<string, string> = {
	auto: "auto",
	px: "1px",
};

export const paddingValues: Record<string, string> = {
	px: "1px",
};

// the same scale, for a property CSS gives no `auto`
export const withoutAuto = (values: Record<string, string>) =>
	Object.fromEntries(Object.entries(values).filter(([key]) => key !== "auto"));

export const maxHeightValues = withoutAuto(heightValues);
export const maxWidthValues = withoutAuto(widthValues);
