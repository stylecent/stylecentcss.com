"use client";

import { lazy } from "react";
import { loadSearchIndex } from "@/utils/search-index";
import OnceOpen from "./once-open";

const load = () => import("./search-dialog");
const SearchDialog = lazy(load);

/** Fetches the dialog and its index ahead of a click. */
export const preloadSearch = () => {
	load().catch(() => {});
	loadSearchIndex().catch(() => {});
};

/** The search dialog, loaded the first time it opens. */
export default function SearchPanel(props: {
	open: boolean;
	onClose: () => void;
}) {
	return (
		<OnceOpen open={props.open}>
			{(open) => <SearchDialog {...props} open={open} />}
		</OnceOpen>
	);
}
