// how many longhands each shorthand sets; every other property sets one
const LONGHANDS: Record<string, number> = {
	"border-color": 4,
	"border-radius": 4,
	"border-width": 4,
	"corner-shape": 4,
	inset: 4,
	margin: 4,
	padding: 4,
	"scroll-margin": 4,
	"scroll-padding": 4,
	"text-decoration": 4,

	flex: 3,

	"border-block-width": 2,
	"border-inline-width": 2,
	columns: 2,
	"corner-block-end-shape": 2,
	"corner-block-start-shape": 2,
	"corner-bottom-shape": 2,
	"corner-inline-end-shape": 2,
	"corner-inline-start-shape": 2,
	"corner-left-shape": 2,
	"corner-right-shape": 2,
	"corner-top-shape": 2,
	gap: 2,
	"grid-column": 2,
	"grid-row": 2,
	"inset-block": 2,
	"inset-inline": 2,
	"margin-block": 2,
	"margin-inline": 2,
	overflow: 2,
	"overscroll-behavior": 2,
	"padding-block": 2,
	"padding-inline": 2,
	"place-content": 2,
	"place-items": 2,
	"place-self": 2,
};

/** How many longhands these properties set, so a side can be written after its shorthand. */
export function breadth(properties: readonly string[]): number {
	return properties.reduce((sum, p) => sum + (LONGHANDS[p] ?? 1), 0);
}
