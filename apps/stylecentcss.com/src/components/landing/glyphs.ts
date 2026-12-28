const GLYPHS = "=+xX0S8#@";
const FONT = "12px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
const CELL = 16;

type Draw = (
	g: CanvasRenderingContext2D,
	width: number,
	height: number,
	time: number,
	delta: number,
) => void;

/** A canvas over its host that redraws every `every` ms, only while on screen. */
function surface(host: HTMLElement, every: number, draw: Draw): () => void {
	const canvas = document.createElement("canvas");
	canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
	host.append(canvas);

	const g = canvas.getContext("2d");
	const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
	let time = 20;
	let last = 0;
	let frame = 0;
	let shown = false;

	const paint = (delta: number) => {
		const width = host.clientWidth;
		const height = host.clientHeight;
		if (!g || !shown || !width || !height) return;
		const ratio = devicePixelRatio || 1;
		const w = Math.round(width * ratio);
		const h = Math.round(height * ratio);
		if (canvas.width !== w || canvas.height !== h) {
			canvas.width = w;
			canvas.height = h;
		}
		g.setTransform(ratio, 0, 0, ratio, 0, 0);
		g.clearRect(0, 0, width, height);
		draw(g, width, height, time, delta);
	};

	const loop = (now: number) => {
		frame = requestAnimationFrame(loop);
		if (now - last < every) return;
		const delta = Math.min(0.2, (now - last) / 1000);
		time += delta;
		last = now;
		paint(delta);
	};

	const seen = new IntersectionObserver((entries) => {
		cancelAnimationFrame(frame);
		shown = entries.at(-1)?.isIntersecting ?? false;
		if (!shown) return;
		paint(0);
		if (!still) frame = requestAnimationFrame(loop);
	});
	seen.observe(host);
	const size = new ResizeObserver(() => paint(0));
	size.observe(host);
	const scheme = matchMedia("(prefers-color-scheme: dark)");
	const repaint = () => paint(0);
	scheme.addEventListener("change", repaint);

	return () => {
		cancelAnimationFrame(frame);
		seen.disconnect();
		size.disconnect();
		scheme.removeEventListener("change", repaint);
		canvas.remove();
	};
}

/** How dense a cell is at a moment, from 0 to 1: three slow waves crossing. */
const wave = (x: number, y: number, t: number) =>
	(Math.sin(x * 0.17 + t * 0.4) +
		Math.sin(x * 0.07 - t * 0.25 + y * 0.6) +
		Math.sin((x + y) * 0.11 + t * 0.2)) /
		6 +
	0.5;

const glyph = (density: number) =>
	GLYPHS[Math.min(GLYPHS.length - 1, Math.floor(density * GLYPHS.length))];

function write(g: CanvasRenderingContext2D, bold = false) {
	g.font = bold ? `700 ${FONT}` : FONT;
	g.textAlign = "center";
	g.textBaseline = "middle";
}

/** Glyphs over a wash, in the host's own `color` and `fill`; `quiet` is the faint one. */
export function wash(host: HTMLElement, quiet: boolean): () => void {
	const tint = document.createElement("canvas");
	const f = tint.getContext("2d");
	const [floor, range] = quiet ? [0.16, 0.3] : [0.35, 0.65];
	const base = quiet ? 0.12 : 0.3;

	return surface(host, 80, (g, width, height, t) => {
		if (!f) return;
		const cols = Math.ceil(width / CELL) + 1;
		const rows = Math.ceil(height / CELL);
		const top = (height - rows * CELL) / 2;
		const { color, fill } = getComputedStyle(host);

		// one pixel a cell, scaled up smooth
		tint.width = cols;
		tint.height = rows;
		f.fillStyle = color;
		for (let y = 0; y < rows; y++) {
			for (let x = 0; x < cols; x++) {
				f.globalAlpha = floor + wave(x, y, t) * range;
				f.fillRect(x, y, 1, 1);
			}
		}
		g.globalAlpha = 1;
		g.drawImage(tint, 0, top, cols * CELL, rows * CELL);

		write(g);
		g.fillStyle = fill;
		for (let y = 0; y < rows; y++) {
			for (let x = 0; x < cols; x++) {
				const v = 0.25 + wave(x, y, t) * 0.75;
				g.globalAlpha = base + v * 0.35;
				g.fillText(glyph(v), x * CELL + CELL / 2, top + y * CELL + CELL / 2);
			}
		}
	});
}

interface Box {
	l: number;
	r: number;
	t: number;
	b: number;
}

interface Way {
	from: [number, number];
	to: [number, number];
	/** Unit direction, along the line and then on through the glyphs. */
	step: [number, number];
	/** How far past the panel's edge the mark's clearing begins. */
	end: number;
}

interface Run {
	id: number;
	way: number;
	/** Distance covered on the line, then inside the panel. */
	on: number;
	inside: number;
}

// cells kept clear on each side of the middle one
const CLEAR = 5;
const LINE_SPEED = 420;
const GLYPH_SPEED = 190;
const TAIL = 110;

const noise = (x: number, y: number, seed: number) => {
	const v = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
	return v - Math.floor(v);
};

/** The pulses' ways in: the grid's own lines that meet the panel. */
function waysIn(grid: HTMLElement, panel: HTMLElement): [Box, Way[]] {
	const o = grid.getBoundingClientRect();
	const box = (el: Element): Box => {
		const r = el.getBoundingClientRect();
		return {
			l: r.left - o.left,
			r: r.right - o.left,
			t: r.top - o.top,
			b: r.bottom - o.top,
		};
	};
	const p = box(panel);
	const cells = [...grid.querySelectorAll("[data-cell]")].map(box);
	const wide = p.l > 10;
	const half = CLEAR * CELL + CELL / 2;
	const tall = (p.b - p.t) / 2 - half;
	const across = (p.r - p.l) / 2 - half;

	const x = wide ? cells[2].r + 0.5 : o.width / 2;
	const ways: Way[] = [
		{ from: [x, 0], to: [x, p.t], step: [0, 1], end: tall },
		{ from: [x, o.height], to: [x, p.b], step: [0, -1], end: tall },
	];
	if (wide) {
		const left = cells[0].b + 0.5;
		const right = cells[4].b + 0.5;
		ways.push(
			{ from: [0, left], to: [p.l, left], step: [1, 0], end: across },
			{ from: [o.width, right], to: [p.r, right], step: [-1, 0], end: across },
		);
	}
	return [p, ways];
}

/**
 * Pulses run in along a grid's lines, then hop from character to character
 * towards the clearing in the middle of its panel.
 */
export function pulses(
	grid: HTMLElement,
	lines: HTMLElement,
	panel: HTMLElement,
): () => void {
	let runs: Run[] = [];
	let id = 0;
	let next = 0.6;
	let last = -1;
	let [box, ways] = waysIn(grid, panel);

	const size = new ResizeObserver(() => {
		[box, ways] = waysIn(grid, panel);
		runs = [];
	});
	size.observe(grid);

	const stopLines = surface(lines, 0, (g, _w, _h, _t, delta) => {
		next -= delta;
		if (next < 0) {
			let way = last;
			while (way === last) way = Math.floor(Math.random() * ways.length);
			last = way;
			runs.push({ id: ++id, way, on: 0, inside: 0 });
			next = 0.75 + Math.random() * 0.5;
		}

		const { color } = getComputedStyle(lines);
		for (const run of runs) {
			const { from, to, step } = ways[run.way];
			const [dx, dy] = step;
			const length = Math.abs(to[0] - from[0]) + Math.abs(to[1] - from[1]);
			run.on += LINE_SPEED * delta;
			if (run.on > length) run.inside += GLYPH_SPEED * delta;

			const start = Math.max(0, run.on - TAIL);
			const end = Math.min(length, run.on);
			if (start >= end) continue;
			const at = (d: number): [number, number] => [
				from[0] + dx * d,
				from[1] + dy * d,
			];
			const paint = g.createLinearGradient(...at(run.on - TAIL), ...at(run.on));
			paint.addColorStop(0, "transparent");
			paint.addColorStop(1, color);
			g.strokeStyle = paint;
			g.lineWidth = 1;
			g.beginPath();
			g.moveTo(...at(start));
			g.lineTo(...at(end));
			g.stroke();
		}
		runs = runs.filter((run) => run.inside < 700);
	});

	const lit = (px: number, py: number, x: number, y: number) => {
		let v = 0;
		for (const run of runs) {
			if (run.inside <= 0) continue;
			const { to, step, end } = ways[run.way];
			const [dx, dy] = step;
			const ex = to[0] - box.l;
			const ey = to[1] - box.t;
			const along = (px - ex) * dx + (py - ey) * dy;
			const side = dx ? ey - py : ex - px;
			const gap = run.inside - along;
			if (along < 0 || along > end || gap < 0) continue;
			// one character thick
			if (side < -CELL / 2 || side >= CELL / 2) continue;
			if (noise(x, y, run.id) < 0.85) v = Math.max(v, Math.exp(-gap / TAIL));
		}
		return v;
	};

	const stopGlyphs = surface(panel, 40, (g, width, height, t) => {
		// an odd count each way, so one cell sits in the middle
		const odd = (n: number) => Math.ceil(n / CELL) | 1;
		const cols = odd(width);
		const rows = odd(height);
		const left = (width - cols * CELL) / 2;
		const top = (height - rows * CELL) / 2;
		const { color, fill } = getComputedStyle(panel);
		const bright: [number, string, number, number][] = [];

		write(g);
		g.fillStyle = color;
		for (let y = 0; y < rows; y++) {
			for (let x = 0; x < cols; x++) {
				const px = left + x * CELL + CELL / 2;
				const py = top + y * CELL + CELL / 2;
				const middle =
					Math.abs(x - (cols - 1) / 2) <= CLEAR &&
					Math.abs(y - (rows - 1) / 2) <= CLEAR;
				const cut = px < 5 || px > width - 5 || py < 6 || py > height - 6;
				if (middle || cut) continue;
				const v = 0.25 + wave(x, y, t) * 0.75;
				g.globalAlpha = 0.08 + v * v * 0.5;
				g.fillText(glyph(v), px, py);
				const glow = lit(px, py, x, y);
				if (glow > 0.03) bright.push([glow, glyph(v), px, py]);
			}
		}
		write(g, true);
		g.fillStyle = fill;
		for (const [glow, char, px, py] of bright) {
			g.globalAlpha = Math.min(1, glow * 1.15);
			g.fillText(char, px, py);
		}
	});

	return () => {
		size.disconnect();
		stopLines();
		stopGlyphs();
	};
}
