import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import OgImage from "@/components/og-image";
import { docs } from "@/utils/docs";

type Scheme = "light" | "dark";

// the largest a heading gets on one line and on two
const ONE_LINE = 176;
const TWO_LINES = 118;
// what a letter takes, as a share of the size, and the room a line has
const LETTER = 0.52;
const ROOM = 1000;

const fit = (text: string, max: number) =>
	Math.min(max, Math.floor(ROOM / (text.length * LETTER)));

/** Sets a title on one line, or on two when that lets it be larger. */
function setHeading(title: string): { heading: string[]; size: number } {
	const size = fit(title, ONE_LINE);
	const words = title.split(" ");
	if (size >= TWO_LINES || words.length < 2) return { heading: [title], size };
	const [first] = words
		.slice(1)
		.map((_, i) => [
			words.slice(0, i + 1).join(" "),
			words.slice(i + 1).join(" "),
		])
		.sort(
			(a, b) =>
				Math.max(...a.map((line) => line.length)) -
				Math.max(...b.map((line) => line.length)),
		);
	const heading = first as string[];
	return {
		heading,
		size: Math.min(...heading.map((line) => fit(line, TWO_LINES))),
	};
}

async function render(
	image: { heading: string[]; size: number; description: string },
	scheme: Scheme = "light",
) {
	const font = async (weight: 400 | 600) => ({
		name: "Inter",
		weight,
		style: "normal" as const,
		// the image renderer reads woff, not woff2
		data: await readFile(
			join(
				process.cwd(),
				`node_modules/@fontsource/inter/files/inter-latin-${weight}-normal.woff`,
			),
		),
	});
	return new ImageResponse(<OgImage {...image} scheme={scheme} />, {
		width: 1200,
		height: 630,
		fonts: await Promise.all([font(400), font(600)]),
	});
}

/** The landing's social image. */
export function homeOg(scheme: Scheme = "light") {
	return render(
		{
			heading: ["The lightest CSS your", "agent will ever write"],
			size: 104,
			description:
				"Let your agent write the styles while Stylecent ships them as one lightweight stylesheet.",
		},
		scheme,
	);
}

/** A docs page's social image. */
export async function docsOg(slug: string) {
	const doc = docs.find((d) => d._meta.path === slug);
	if (!doc) return new Response("Not found", { status: 404 });
	return render({
		...setHeading(doc.title),
		description: doc.description ?? "",
	});
}
