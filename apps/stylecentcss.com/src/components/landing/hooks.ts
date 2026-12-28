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

/** Keeps a log at its last line until the reader scrolls up, and again once they return. */
export function useFollow<T extends Element>(
	/** Leaves the log where it is, while something in it is being read. */
	held: boolean,
): RefObject<T | null> {
	const ref = useRef<T>(null);
	const following = useRef(true);

	useEffect(() => {
		const log = ref.current;
		if (!log) return;
		let last = log.scrollTop;
		const onScroll = () => {
			const left = log.scrollHeight - log.clientHeight - log.scrollTop;
			// only a move up stops it, since new lines also leave a gap below
			if (left < 8) following.current = true;
			else if (log.scrollTop < last) following.current = false;
			last = log.scrollTop;
		};
		log.addEventListener("scroll", onScroll, { passive: true });
		return () => log.removeEventListener("scroll", onScroll);
	}, []);

	useEffect(() => {
		if (!held && following.current && ref.current)
			ref.current.scrollTop = ref.current.scrollHeight;
	});

	return ref;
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
