import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import OgImage, { type Picture } from "@/components/og-image";
import { docs } from "@/utils/docs";

type Scheme = "light" | "dark";

const TITLE = 112;
// what a letter of a title takes, as a share of its size, and the room for them
const LETTER = 0.47;
const ROOM = 1010;

const dataUrl = (type: string, data: Buffer) =>
	`data:image/${type};base64,${data.toString("base64")}`;

/** A capture from `pnpm record-og`, or null for a page not captured yet. */
async function closeUp(name: string): Promise<Picture | null> {
	const file = join(process.cwd(), "og", `${name}.png`);
	if (!existsSync(file)) return null;
	const data = await readFile(file);
	// a PNG keeps its width and height at these two offsets
	return {
		src: dataUrl("png", data),
		width: data.readUInt32BE(16),
		height: data.readUInt32BE(20),
	};
}

async function render(
	image: { lines: string[]; size: number; top: number },
	capture: string,
	scheme: Scheme = "light",
) {
	const field = await readFile(
		join(process.cwd(), "og", `field-${scheme}.jpg`),
	);
	// the image renderer reads woff, not woff2
	const font = await readFile(
		join(
			process.cwd(),
			"node_modules/@fontsource/inter/files/inter-latin-400-normal.woff",
		),
	);
	return new ImageResponse(
		<OgImage
			{...image}
			scheme={scheme}
			field={dataUrl("jpeg", field)}
			closeUp={await closeUp(capture)}
		/>,
		{
			width: 1200,
			height: 630,
			fonts: [{ name: "Inter", data: font, weight: 400, style: "normal" }],
		},
	);
}

/** The landing's social image. */
export function homeOg(scheme: Scheme = "light") {
	const lines = ["The lightest CSS your", "agent will ever write"];
	const capture = scheme === "dark" ? "home-dark" : "home";
	return render({ lines, size: 84, top: 250 }, capture, scheme);
}

/** A docs page's social image. */
export async function docsOg(slug: string) {
	const doc = docs.find((d) => d._meta.path === slug);
	if (!doc) return new Response("Not found", { status: 404 });
	const fit = Math.floor(ROOM / (doc.title.length * LETTER));
	return render(
		{ lines: [doc.title], size: Math.min(TITLE, fit), top: 226 },
		slug,
	);
}
