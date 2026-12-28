import { defineConfig } from "stylecentcss";

export default defineConfig({
	source: ["./src/**/*.{ts,tsx}"],
	theme: {
		screens: { xxs: "20rem" },
		keyframes: { grow: "from { scale: 1 .04; }" },
	},
});
