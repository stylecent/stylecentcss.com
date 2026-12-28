import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { ReactElement } from "react";
import { DocsOg, HomeOg } from "@/components/og-image";
import { docs } from "@/utils/docs";
import { pageTop } from "@/utils/page-top";

async function render(image: ReactElement) {
	const font = async (name: string, file: string, weight: 400 | 600) => ({
		name,
		weight,
		style: "normal" as const,
		// the image renderer reads woff, not woff2
		data: await readFile(
			join(process.cwd(), "node_modules/@fontsource", `${file}.woff`),
		),
	});
	return new ImageResponse(image, {
		width: 1200,
		height: 630,
		fonts: await Promise.all([
			font("Inter", "inter/files/inter-latin-400-normal", 400),
			font("Inter", "inter/files/inter-latin-600-normal", 600),
			font("Mono", "jetbrains-mono/files/jetbrains-mono-latin-400-normal", 400),
		]),
	});
}

/** The landing's social image. */
export async function homeOg(scheme: "light" | "dark" = "light") {
	const still = await readFile(
		join(process.cwd(), "public", "og", `field-${scheme}.png`),
	);
	const field = `data:image/png;base64,${still.toString("base64")}`;
	return render(<HomeOg scheme={scheme} field={field} />);
}

/** A docs page's social image: the top of the page itself. */
export async function docsOg(slug: string) {
	const doc = docs.find((d) => d._meta.path === slug);
	if (!doc) return new Response("Not found", { status: 404 });
	return render(<DocsOg page={pageTop(doc)} />);
}
