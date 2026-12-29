import { execFileSync } from "node:child_process";
import { appendFileSync, existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(fileURLToPath(import.meta.url), "../..");
const REPO = "stylecent/stylecentcss.com";

const read = (p) => readFileSync(path.join(rootDir, p), "utf-8");
const git = (args) =>
	execFileSync("git", args, { cwd: rootDir, encoding: "utf-8" }).trim();

const fail = (message) => {
	console.error(`✗ ${message}`);
	process.exit(1);
};

const version = process.argv[2] ?? JSON.parse(read("package.json")).version;
if (!/^\d+\.\d+\.\d+(-[\w.]+)?$/.test(version)) {
	fail(`Not a version: ${version}`);
}
const tag = `v${version}`;

const manifests = [
	"package.json",
	...readdirSync(path.join(rootDir, "packages"), { withFileTypes: true })
		.filter((e) => e.isDirectory())
		.map((e) => `packages/${e.name}/package.json`)
		// a folder left behind by a removed package has no manifest
		.filter((f) => existsSync(path.join(rootDir, f))),
];
const stale = manifests.filter((f) => JSON.parse(read(f)).version !== version);
if (stale.length > 0) {
	fail(`Not at ${version}: ${stale.join(", ")}. Run \`pnpm bump ${version}\`.`);
}

const branch = git(["rev-parse", "--abbrev-ref", "HEAD"]);
if (branch !== "main") fail(`On ${branch}. Releases are cut from main.`);
if (git(["status", "--porcelain"])) fail("Working tree is dirty.");

git(["fetch", "origin", "main", "--tags"]);
if (git(["rev-parse", "HEAD"]) !== git(["rev-parse", "origin/main"])) {
	fail("main and origin/main disagree. Push or pull first.");
}
if (git(["tag", "--list", tag])) fail(`${tag} already exists.`);

const changelog = read("CHANGELOG.md");
const start = changelog.indexOf(`\n## [${version}]`);
if (start === -1) fail(`CHANGELOG.md has no section for ${version}.`);
const after = changelog.indexOf("\n", start + 1);
const ends = [
	changelog.indexOf("\n## ", after),
	changelog.indexOf("\n[", after),
].filter((i) => i !== -1);
const body = changelog
	.slice(after, ends.length > 0 ? Math.min(...ends) : undefined)
	.trim();
if (!body) fail(`The ${version} section is empty.`);

console.log(`${tag}, from ${git(["rev-parse", "--short", "HEAD"])} on main\n`);
console.log(body);
console.log();

const url =
	`https://github.com/${REPO}/releases/new` +
	`?tag=${encodeURIComponent(tag)}` +
	`&title=${encodeURIComponent(tag)}` +
	`&body=${encodeURIComponent(body)}`;
// GitHub refuses an address much longer than this
if (url.length > 8000) fail(`The ${version} section is too long for a link.`);

console.log(`Open this and press Publish, which runs publish.yml:\n${url}`);
if (process.env.GITHUB_STEP_SUMMARY) {
	appendFileSync(
		process.env.GITHUB_STEP_SUMMARY,
		`## [Open the ${tag} release](<${url}>)\n\nCheck the notes and press Publish.\n`,
	);
}
