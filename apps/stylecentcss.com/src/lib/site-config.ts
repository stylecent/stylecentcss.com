import { join } from "node:path";
import { pathToFileURL } from "node:url";
import type { Config } from "@stylecent/nitro";

/** The site's own Stylecent config, read while a page is prerendered. */
export async function siteConfig(): Promise<Config> {
	const path = join(process.cwd(), "stylecent.config.mjs");
	// the bundler cannot follow the config's import of the package, so Node loads it
	const { default: config } = await import(
		/* turbopackIgnore: true */ pathToFileURL(path).href
	);
	return config;
}
