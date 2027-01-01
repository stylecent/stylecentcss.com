"use client";

import { type ReactNode, Suspense, useEffect, useState } from "react";

type Part = (open: boolean) => ReactNode;

/** Renders a lazy part from its first opening on, so closing still animates. */
export default function OnceOpen({
	open,
	children,
}: {
	open: boolean;
	children: Part;
}) {
	const [opened, setOpened] = useState(open);
	if (open && !opened) setOpened(true);
	return opened ? (
		<Suspense fallback={null}>
			<OpenAfterMount open={open}>{children}</OpenAfterMount>
		</Suspense>
	) : null;
}

// Base UI does not animate a popup that mounts open, so the first render is closed
function OpenAfterMount({ open, children }: { open: boolean; children: Part }) {
	const [mounted, setMounted] = useState(false);
	useEffect(() => setMounted(true), []);
	return children(open && mounted);
}
