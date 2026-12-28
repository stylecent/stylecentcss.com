export interface SearchItem {
	title: string;
	description?: string;
	path: string;
	category: "docs" | "colors" | "reference";
	color?: string;
}

/** What `/api/search` serves: the pages, fetched so their collections stay off the client. */
export interface SearchIndex {
	docs: SearchItem[];
	properties: SearchItem[];
	reference: SearchItem[];
}

let pending: Promise<SearchIndex> | null = null;

export function loadSearchIndex(): Promise<SearchIndex> {
	pending ??= fetch("/api/search")
		.then((res) => {
			if (!res.ok) throw new Error(`/api/search: ${res.status}`);
			return res.json() as Promise<SearchIndex>;
		})
		.catch((error) => {
			pending = null;
			throw error;
		});
	return pending;
}
