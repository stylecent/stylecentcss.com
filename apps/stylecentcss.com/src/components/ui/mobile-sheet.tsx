"use client";

import { Drawer } from "@base-ui/react/drawer";
import { Input } from "@base-ui/react/input";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
	type CSSProperties,
	useCallback,
	useMemo,
	useRef,
	useState,
} from "react";
import Scroller from "@/components/ui/scroller";
import { Search } from "@/icons";
import { useReveal } from "@/utils/reveal";
import type { ClassHit } from "@/utils/search-classes";
import { loadSearchIndex } from "@/utils/search-index";
import { NewCount, NewDot } from "./sidebar-nav";

interface NavItem {
	title: string;
	href: string;
	/** The release that added the page, when it is the current one. */
	since?: string;
}

export interface NavSection {
	title: string;
	items: NavItem[];
}

interface Props {
	menu: NavSection[];
	isOpen: boolean;
	onClose: () => void;
}

// Base UI's sheet motion; ARCHITECTURE.md, "Phone menu", has the reasoning. It moves by transform, the one tp:t animates
const MOTION = {
	"--sheet-ease": "cubic-bezier(0.32, 0.72, 0, 1)",
	"--sheet-close": "calc(var(--drawer-swipe-strength, 1) * 400ms)",
	"--sheet-fade": "calc(1 - var(--drawer-swipe-progress, 0))",
	"--sheet-offstage": "calc(100% - 3rem + 2px)",
} as CSSProperties;

type ClassSearch = (query: string) => ClassHit[];

const ROW =
	"p:r d:f ai:c g:2 h:10 mx:4 px:3 br:xl fs:md us:none a:bg:surface fv:oc:ink fv:oo:-2 fv:ow:2";

/** The phone menu: a sheet from the bottom with a filter and the area's links. */
export default function MobileSheet({ menu, isOpen, onClose }: Props) {
	const pathname = usePathname();
	const [query, setQuery] = useState("");
	const popup = useRef<HTMLDivElement>(null);
	const { viewport, active } = useReveal(`${pathname} ${isOpen}`);

	// reading a class takes the generator, so it loads when the field is used
	const [searchClasses, setSearchClasses] = useState<ClassSearch>();
	const loadClasses = useCallback(() => {
		if (searchClasses) return;
		Promise.all([import("@/utils/search-classes"), loadSearchIndex()]).then(
			([search, index]) =>
				setSearchClasses(
					() => (text: string) => search.searchClasses(text, index.utilities),
				),
			() => {},
		);
	}, [searchClasses]);

	const typed = query.trim();
	const hits = useMemo(() => {
		const found = typed && searchClasses ? searchClasses(typed) : [];
		const byPage = new Map<string, ClassHit>();
		for (const hit of found) {
			const page = hit.path.split("#")[0] ?? "";
			if (!byPage.has(page)) byPage.set(page, hit);
		}
		return byPage;
	}, [typed, searchClasses]);

	const sections = useMemo(() => {
		if (!typed) return menu;
		const needle = typed.toLowerCase();
		const byHit = (a: NavItem, b: NavItem) =>
			Number(hits.has(b.href)) - Number(hits.has(a.href));
		// what a class names comes before what only shares its letters
		return menu
			.map((section) => ({
				...section,
				items: section.items
					.filter(
						(item) =>
							hits.has(item.href) || item.title.toLowerCase().includes(needle),
					)
					.sort(byHit),
			}))
			.filter((section) => section.items.length > 0)
			.sort((a, b) => byHit(a.items[0] as NavItem, b.items[0] as NavItem));
	}, [menu, typed, hits]);

	return (
		<Drawer.Root
			open={isOpen}
			onOpenChange={(next) => !next && onClose()}
			onOpenChangeComplete={(next) => !next && setQuery("")}
			swipeDirection="down"
		>
			<Drawer.Portal>
				<Drawer.Backdrop
					style={MOTION}
					className="p:f i:0 zi:10 min-h:dvh bg:black/60 o:var(--sheet-fade) tp:o tdu:300 ttf:var(--sheet-ease) opening:o:0 closing:o:0 closing:tdu:var(--sheet-close) swiping:tdu:0 @prm:tp:none @lg:d:none"
				/>
				<Drawer.Viewport className="d:f p:f i:0 zi:10 ai:fe jc:c ta:none @lg:d:none">
					<Drawer.Popup
						ref={popup}
						data-chrome
						aria-label="Menu"
						initialFocus={popup}
						style={MOTION}
						className="p:r d:f fd:c o:h w:100% max-w:sm h:calc(100dvh-4rem+3rem) mb:-12 btr:3xl bc:border bg:page c:ink btw:1 os:none ta:none tp:t tdu:300 ttf:var(--sheet-ease) opening:tty:var(--sheet-offstage) closing:tty:var(--sheet-offstage) closing:tdu:var(--sheet-close) swiping:tdu:0 swiping:us:none @prm:tp:none @sm:blw:1 @sm:brw:1"
					>
						<div className="p:r fs:0 px:4 pt:6 pb:2 ta:none us:none">
							<div
								aria-hidden
								className="p:a t:2 l:0 r:0 w:10 h:1 mx:auto br:9999 bg:border"
							/>
							<div className="d:f ai:c g:3 h:11 px:4 bc:border bg:surface c:ink/60 bw:1 br:9999 fw:oc:ink fw:ow:2">
								<Search className="fs:0 w:4 h:4" />
								<Input
									type="text"
									aria-label="Search pages"
									placeholder="Search pages"
									value={query}
									onFocus={loadClasses}
									onChange={(e) => setQuery(e.target.value)}
									autoCapitalize="none"
									autoCorrect="off"
									spellCheck={false}
									className="f:1 min-w:0 bg:transparent c:ink os:none fs:md"
								/>
							</div>
							{/* the list fades out under the field as it scrolls */}
							<span
								aria-hidden
								className="p:a t:100% l:0 r:0 zi:10 h:4 bg:page mi:b pe:none"
							/>
						</div>

						<Drawer.Content className="d:f f:1 min-h:0 min-w:0 ta:auto">
							<Scroller
								viewportRef={viewport}
								viewportClassName="d:f fd:c g:6 pt:4 pb:16"
								className="f:1 min-h:0 min-w:0"
							>
								{sections.length === 0 && (
									<p className="px:4 py:8 c:ink/60 ta:c">
										No results for "{typed}"
									</p>
								)}
								{sections.map((section) => (
									<section key={section.title} className="d:f fd:c">
										<h3 className="mb:2 px:7 c:ink fs:sm fw:500">
											{section.title}
											<NewCount items={section.items} />
										</h3>
										<ul>
											{section.items.map((item) => {
												const isActive = pathname === item.href;
												const hit = hits.get(item.href);
												return (
													<li
														key={item.href}
														ref={isActive ? active : undefined}
													>
														<Drawer.Close
															nativeButton={false}
															render={<Link href={hit?.path ?? item.href} />}
															className={`${ROW} ${
																isActive
																	? "bg:accent/10 c:accent fw:500"
																	: "c:ink/80 h:bg:hover"
															}`}
														>
															<span className="d:f min-w:0 ai:b g:2">
																<span className="fs:0">{item.title}</span>
																{hit && (
																	<>
																		<code className="fs:0 ff:m fs:sm c:code">
																			{hit.title}
																		</code>
																		<span className="o:h min-w:0 c:ink/60 fs:sm to:e ws:nw">
																			{hit.css}
																		</span>
																	</>
																)}
															</span>
															{item.since && (
																<>
																	<span className="p:a w:px h:px o:h">
																		, new in {item.since}
																	</span>
																	<NewDot />
																</>
															)}
														</Drawer.Close>
													</li>
												);
											})}
										</ul>
									</section>
								))}
							</Scroller>
						</Drawer.Content>
					</Drawer.Popup>
				</Drawer.Viewport>
			</Drawer.Portal>
		</Drawer.Root>
	);
}
