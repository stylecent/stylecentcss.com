"use client";

import { type ReactNode, Suspense, useState } from "react";

/** Renders a lazy part from its first opening on, so closing still animates. */
export default function OnceOpen({
	open,
	children,
}: {
	open: boolean;
	children: ReactNode;
}) {
	const [opened, setOpened] = useState(open);
	if (open && !opened) setOpened(true);
	return opened ? <Suspense fallback={null}>{children}</Suspense> : null;
}
