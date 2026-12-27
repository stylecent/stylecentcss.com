"use client";

import {
	type RefObject,
	useEffect,
	useRef,
	useState,
	useSyncExternalStore,
} from "react";

function useMedia(query: string): boolean {
	return useSyncExternalStore(
		(changed) => {
			const media = window.matchMedia(query);
			media.addEventListener("change", changed);
			return () => media.removeEventListener("change", changed);
		},
		() => window.matchMedia(query).matches,
		() => false,
	);
}

/** Whether the visitor's device asks for a dark scheme. */
export const useDark = () => useMedia("(prefers-color-scheme: dark)");

/** Whether the visitor asked for less motion. */
export const useStill = () => useMedia("(prefers-reduced-motion: reduce)");

/** Whether an element is on screen, `margin` past its edges included. */
export function useSeen<T extends Element>(
	margin = "0px",
): [RefObject<T | null>, boolean] {
	const ref = useRef<T>(null);
	const [seen, setSeen] = useState(false);

	useEffect(() => {
		if (!ref.current) return;
		const observer = new IntersectionObserver(
			(entries) => setSeen(entries.at(-1)?.isIntersecting ?? false),
			{ rootMargin: margin },
		);
		observer.observe(ref.current);
		return () => observer.disconnect();
	}, [margin]);

	return [ref, seen];
}

/** Resolves after `ms`, or rejects once the run is stopped. */
export const wait = (ms: number, signal: AbortSignal) =>
	new Promise<void>((resolve, reject) => {
		const timer = setTimeout(resolve, ms);
		signal.addEventListener("abort", () => {
			clearTimeout(timer);
			reject(signal.reason);
		});
	});
