import { transitionValues } from "@/defaults/values";
import { variants } from "@/defaults/variants/stacks";
import type { Utilities } from "@/interfaces";

export const animation: Utilities = {
	"animation-delay": {
		prefix: "ad",
		properties: ["animation-delay"],
		slug: "animation-delay",
		values: transitionValues,
		variants,
	},

	"animation-duration": {
		prefix: "adu",
		properties: ["animation-duration"],
		slug: "animation-duration",
		values: transitionValues,
		variants,
	},

	"animation-iteration-count": {
		prefix: "aic",
		properties: ["animation-iteration-count"],
		slug: "animation-iteration-count",
		values: {
			1: "1",
			2: "2",
			3: "3",
			i: "infinite",
		},
		variants,
	},

	// names come from theme.keyframes; none is the only one built in
	"animation-name": {
		prefix: "an",
		properties: ["animation-name"],
		slug: "animation-name",
		values: {
			none: "none",
		},
		variants,
	},

	"animation-timing-function": {
		prefix: "atf",
		properties: ["animation-timing-function"],
		slug: "animation-timing-function",
		values: {
			l: "linear",
			ei: "ease-in",
			eo: "ease-out",
			io: "ease-in-out",
		},
		variants,
	},

	"animation-direction": {
		prefix: "adi",
		properties: ["animation-direction"],
		slug: "animation-direction",
		values: {
			a: "alternate",
			ar: "alternate-reverse",
			n: "normal",
			r: "reverse",
		},
		variants,
	},

	"animation-fill-mode": {
		prefix: "afm",
		properties: ["animation-fill-mode"],
		slug: "animation-fill-mode",
		values: {
			b: "backwards",
			bo: "both",
			f: "forwards",
			none: "none",
		},
		variants,
	},

	"animation-play-state": {
		prefix: "aps",
		properties: ["animation-play-state"],
		slug: "animation-play-state",
		values: {
			p: "paused",
			r: "running",
		},
		variants,
	},
};
