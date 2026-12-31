"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Scroller from "@/components/ui/scroller";
import { useReveal } from "@/utils/reveal";

interface NavItem {
	slug: string;
	title: string;
	/** The release that added the page, when it is the current one. */
	since?: string;
}

/** Marks a page the current release added. */
export function NewDot() {
	return (
		<span
			aria-hidden
			className="fs:0 w:calc(6px) h:calc(6px) br:9999 bg:accent"
		/>
	);
}

/** How many of a section's pages the current release added, beside its title. */
export function NewCount({ items }: { items: { since?: string }[] }) {
	const count = items.filter((item) => item.since).length;
	if (!count) return null;
	return (
		<>
			{" "}
			<span className="ml:1 c:accent fs:xs fw:400">{count} new</span>
		</>
	);
}

interface NavGroup {
	title: string;
	items: NavItem[];
}

interface NavSection {
	title: string;
	entries: (NavItem | NavGroup)[];
}

interface Props {
	sections: NavSection[];
	basePath: string;
}

export default function SidebarNav({ sections, basePath }: Props) {
	const pathname = usePathname();
	const { viewport, active } = useReveal(pathname);

	return (
		<aside className="d:none @lg:d:b @lg:gc-s:3 @lg:pt:20">
			<Scroller
				viewportRef={viewport}
				className="p:st t:20 max-h:calc(100dvh-5rem)"
				viewportClassName="d:f fd:c g:8 mx:-4 px:4 pt:1 pb:12"
			>
				{sections.map((section) => (
					<div key={section.title} className="d:f fd:c g:3">
						<h3 className="fs:sm fw:500 c:ink">
							{section.title}
							<NewCount
								items={section.entries.flatMap((entry) =>
									"slug" in entry ? entry : entry.items,
								)}
							/>
						</h3>
						<ul className="d:f fd:c g:2">
							{section.entries.map((entry) => {
								if ("slug" in entry) {
									const href = `${basePath}/${entry.slug}`;
									const isActive = pathname === href;
									return (
										<li
											key={entry.slug}
											ref={isActive ? active : undefined}
											className="d:f ai:c g:3"
										>
											<Link
												href={href}
												className={`p:r d:if ai:c g:2 px:2 py:1 my:-1 ml:-2 br:9999 fs:sm fv:oc:ink fv:oo:2 fv:ow:2 ${isActive ? "c:accent fw:500" : "c:ink/70 h:c:accent"}`}
											>
												{entry.title}
												{entry.since && (
													<>
														<span className="p:a w:px h:px o:h">
															, new in {entry.since}
														</span>
														<NewDot />
													</>
												)}
											</Link>
										</li>
									);
								}

								const group = entry as NavGroup;
								return (
									<li key={group.title} className="d:f fd:c g:2">
										<span className="c:ink/60 fs:sm">{group.title}</span>
										<ul className="d:f fd:c g:1">
											{group.items.map((child) => {
												const href = `${basePath}/${child.slug}`;
												const isActive = pathname === href;
												return (
													<li
														key={child.slug}
														ref={isActive ? active : undefined}
														className="d:f ai:c g:3"
													>
														<Link
															href={href}
															className={`p:r d:if ai:c g:2 px:2 py:1 my:-1 ml:-2 br:9999 fs:sm fv:oc:ink fv:oo:2 fv:ow:2 ${isActive ? "c:accent fw:500" : "c:ink/70 h:c:accent"}`}
														>
															{child.title}
															{child.since && (
																<>
																	<span className="p:a w:px h:px o:h">
																		, new in {child.since}
																	</span>
																	<NewDot />
																</>
															)}
														</Link>
													</li>
												);
											})}
										</ul>
									</li>
								);
							})}
						</ul>
					</div>
				))}
			</Scroller>
		</aside>
	);
}
