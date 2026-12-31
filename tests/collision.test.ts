import type { Utility } from "@stylecent/core";
import { coreUtils, valueOf } from "@stylecent/core";
import { generator } from "@stylecent/nitro";
import { describe, expect, it } from "vite-plus/test";
import { merge } from "stylecentcss/merge";

describe("Check for class name collisions", () => {
	it("should not have any class name collisions", () => {
		const utils = coreUtils();
		const classMap = new Map<string, string[]>();
		const collisions: Array<{ class: string; utilities: string[] }> = [];

		for (const [utilityName, utility] of Object.entries(utils)) {
			const { prefix, values } = utility as Utility;

			for (const [valueSuffix, _cssValue] of Object.entries(values)) {
				const className =
					valueSuffix === "base" || valueSuffix === ""
						? prefix
						: `${prefix}:${valueSuffix}`;

				if (!classMap.has(className)) {
					classMap.set(className, []);
				}
				const utilities = classMap.get(className);
				if (utilities) {
					utilities.push(utilityName);
				}
			}
		}

		for (const [className, utilities] of classMap.entries()) {
			if (utilities.length > 1) {
				collisions.push({ class: className, utilities });
			}
		}

		if (collisions.length > 0) {
			const report = collisions
				.map(
					(c) =>
						`  - "${c.class}" conflicts between: ${c.utilities.join(", ")}`,
				)
				.join("\n");

			throw new Error(
				`Found ${collisions.length} class name collision(s):\n${report}`,
			);
		}

		expect(collisions).toHaveLength(0);
	});
});

describe("Check number scales on shared prefixes", () => {
	it("leaves every number on a scale to one utility", () => {
		const utils = Object.values(coreUtils()) as Utility[];
		const shared: string[] = [];
		for (const scale of utils.filter((u) => u.numbers)) {
			for (const other of utils) {
				if (other === scale || other.prefix !== scale.prefix) continue;
				const taken = Object.keys(other.values).some(
					(key) => valueOf(scale, key) !== undefined,
				);
				if (other.numbers || taken) shared.push(scale.prefix);
			}
		}
		expect(shared).toEqual([]);
	});
});

describe("Check renamed prefixes", () => {
	const utils = Object.values(coreUtils()) as Utility[];
	const renamed = utils.filter((u) => u.oldPrefix);

	it("shares neither name, so a function value has one meaning", () => {
		expect(renamed.map((u) => `${u.oldPrefix} ${u.prefix}`).sort()).toEqual([
			"bin bi",
			"cests cess",
			"fgr f-g",
			"sbc sc",
			"sbg sg",
		]);
		const names = utils.flatMap((u) => [u.prefix, u.oldPrefix]);
		for (const { prefix, oldPrefix } of renamed) {
			expect(names.filter((name) => name === prefix)).toHaveLength(1);
			expect(names.filter((name) => name === oldPrefix)).toHaveLength(1);
		}
	});

	it("writes the same CSS under both names, and merge reads them as one", () => {
		const css = (name: string) =>
			generator(new Set([name]), { normalize: false }).replace(
				/^(\s*)\.\S+/m,
				"$1.x",
			);
		for (const { prefix, oldPrefix, values } of renamed) {
			for (const value of [...Object.keys(values), "var(--x)"]) {
				for (const variant of ["", "h:", "@sm:"]) {
					const now = `${variant}${prefix}:${value}`;
					const old = `${variant}${oldPrefix}:${value}`;
					expect(css(now), now).toContain("{");
					expect(css(old), old).toBe(css(now));
					expect(merge(`${old} ${now}`)).toBe(now);
					expect(merge(`${now} ${old}`)).toBe(old);
				}
			}
		}
	});
});

const size = (u: Utility) =>
	Object.keys(u.values).length + (u.numbers?.max ?? 0);

describe("Check function values on shared prefixes", () => {
	it("gives var() to one utility, and merge agrees", () => {
		const utils = Object.values(coreUtils()) as Utility[];
		const shared = [...new Set(utils.map((u) => u.prefix))].filter(
			(prefix) => utils.filter((u) => u.prefix === prefix).length > 1,
		);
		expect(shared).toContain("s");

		for (const prefix of shared) {
			const rule = generator(new Set([`${prefix}:var(--x)`]), {
				buildOptions: { reset: false },
			} as never);
			const property = /([a-z-]+): var\(--x\)/.exec(rule)?.[1];
			const owner = utils.find(
				(u) => u.prefix === prefix && u.properties[0] === property,
			);
			const named = Object.keys(owner?.values ?? {})[0];

			// var() goes to the utility with the most values, and s:var() is a scale
			const most = utils
				.filter((u) => u.prefix === prefix)
				.sort((a, b) => size(b) - size(a))[0];
			expect(owner?.slug, prefix).toBe(prefix === "s" ? "scale" : most?.slug);

			// a later named class of the same utility covers the var() class
			expect(merge(`${prefix}:var(--x) ${prefix}:${named}`), prefix).toBe(
				`${prefix}:${named}`,
			);
		}
	});
});
