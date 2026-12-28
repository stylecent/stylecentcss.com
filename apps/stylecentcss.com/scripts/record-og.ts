// captures the close-ups the social images show: `pnpm record-og [slug ...]`
import { spawn } from "node:child_process";
import { mkdirSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { type Browser, chromium, type Page } from "playwright-core";
import { utilityPages } from "../src/utils/utility-pages.mjs";

const PORT = 3217;
const OUT = "og";
const WORKERS = 4;
// the images show a docs close-up 920px wide and the terminal 620px wide
const DOCS_WIDTH = 920;
const HOME_WIDTH = 620;
const PALETTE = "main .my\\:6.ox\\:auto";
const FRAME = "main .p\\:1.br\\:xl";
// a close-up taller than this runs off the image, so the rest is not kept
const HEIGHT = 380;
const FIELD = { width: "1079px", height: "404px" };

const all = [
	...readdirSync("src/content/docs")
		.filter((file) => file.endsWith(".mdx"))
		.map((file) => file.replace(/\.mdx$/, "")),
	...utilityPages.map((page) => page.slug),
];
const asked = process.argv.slice(2);
const slugs = asked.length ? asked : all;

async function open(
	browser: Browser,
	path: string,
	width: number,
	scale: number,
	colorScheme: "light" | "dark" = "light",
) {
	const page = await browser.newPage({
		viewport: { width, height: 900 },
		deviceScaleFactor: scale,
		colorScheme,
		reducedMotion: "reduce",
	});
	const response = await page.goto(`http://localhost:${PORT}${path}`);
	if (!response?.ok()) throw new Error(`${path} did not load`);
	await page.evaluate(() => document.fonts.ready.then(() => {}));
	return page;
}

/** Saves an element at the width the image draws it, cropped to what shows. */
async function shoot(
	page: Page,
	selector: string,
	width: number,
	name: string,
) {
	const element = page.locator(selector).first();
	await element.scrollIntoViewIfNeeded();
	const box = await element.boundingBox();
	if (!box) throw new Error(`${name} has nothing to capture`);
	const scale = width / box.width;
	const top = box.y + (await page.evaluate(() => window.scrollY));
	await page.screenshot({
		path: join(OUT, `${name}.png`),
		fullPage: true,
		clip: { ...box, y: top, height: Math.min(box.height, HEIGHT / scale) },
	});
}

async function docs(browser: Browser, slug: string) {
	// the docs column is 592px wide in an 800px window
	const page = await open(browser, `/docs/${slug}`, 800, DOCS_WIDTH / 592);
	const palette = page.locator(PALETTE).first();
	const colors = (await palette.count()) > 0;
	// the palette has no frame of its own, so it needs room around it
	if (colors) {
		await palette.evaluate((el) =>
			Object.assign(el.style, { padding: "16px", marginInline: "-16px" }),
		);
	}
	const code = `${FRAME}:has(pre), ${FRAME}:has(table)`;
	await shoot(page, colors ? PALETTE : code, DOCS_WIDTH, slug);
	await page.close();
}

async function home(browser: Browser, scheme: "light" | "dark") {
	const suffix = scheme === "dark" ? "-dark" : "";
	const page = await open(browser, "/", 1024, HOME_WIDTH / 430, scheme);
	await page.locator(FRAME).first().scrollIntoViewIfNeeded();
	await page.waitForTimeout(1500);
	await shoot(page, FRAME, HOME_WIDTH, `home${suffix}`);
	await page.close();
	await field(browser, scheme);
}

/** Saves the wash behind the landing's terminal, which every image sits on. */
async function field(browser: Browser, scheme: "light" | "dark") {
	const page = await open(browser, "/", 1200, 1, scheme);
	await page
		.locator(FRAME)
		.first()
		.evaluate((frame, size) => {
			frame.style.visibility = "hidden";
			const host = frame.parentElement as HTMLElement;
			Object.assign(host.style, {
				position: "fixed",
				inset: "0 auto auto 0",
				zIndex: "999",
				...size,
			});
			// a transformed ancestor would hold the fixed box in place
			document.body.replaceChildren(host);
		}, FIELD);
	await page.waitForTimeout(1500);
	await page.screenshot({
		path: join(OUT, `field-${scheme}.jpg`),
		quality: 88,
		clip: { x: 0, y: 0, width: 1079, height: 404 },
	});
	await page.close();
}

if (!asked.length) rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

const server = spawn("node_modules/.bin/next", ["start", "-p", String(PORT)]);
try {
	await new Promise<void>((ready, fail) => {
		server.stdout.on("data", (data) => /Ready/.test(String(data)) && ready());
		server.on("exit", () => fail(new Error("the site did not start")));
	});
	const browser = await chromium.launch(
		process.env.CHROME_PATH
			? { executablePath: process.env.CHROME_PATH }
			: { channel: "chrome" },
	);
	const jobs = slugs.map((slug) => () => docs(browser, slug));
	if (!asked.length) {
		jobs.push(
			() => home(browser, "light"),
			() => home(browser, "dark"),
		);
	}
	const work = async () => {
		for (let job = jobs.shift(); job; job = jobs.shift()) await job();
	};
	await Promise.all(Array.from({ length: WORKERS }, work));
	await browser.close();
	console.log(`Captured ${slugs.length} pages.`);
} finally {
	server.kill();
}
