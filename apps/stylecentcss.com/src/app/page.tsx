import type { Metadata } from "next";
import Agents from "@/components/landing/agents";
import Field from "@/components/landing/field";
import Footer from "@/components/landing/footer";
import Frameworks from "@/components/landing/frameworks";
import LandingHeader from "@/components/landing/header";
import { HotkeyLink } from "@/components/landing/keys";
import Kit from "@/components/landing/kit";
import { kitConfigs } from "@/components/landing/kit-config";
import LiveTerminal from "@/components/landing/live-terminal";
import Questions from "@/components/landing/questions";
import { Lead, PAD, Row } from "@/components/landing/row";
import Setup from "@/components/landing/setup";
import Showcase from "@/components/landing/showcase";
import SizeChart from "@/components/landing/size-chart";
import Stage from "@/components/landing/stage";
import { themes } from "@/components/landing/themes";
import Wash from "@/components/landing/wash";
import SkipLink from "@/components/ui/skip-link";
import { siteConfig } from "@/lib/site-config";
import { ver } from "@/utils/version";

export const metadata: Metadata = {
	alternates: { canonical: "/" },
};

const HEAD = `pt:20 pb:16 @lg:pt:32 ${PAD}`;

export default async function Home() {
	const config = await siteConfig();

	return (
		<>
			<SkipLink />

			<div className="bbw:1 bc:border">
				<div className="p:r mx:auto max-w:280 blw:1 brw:1 bc:border">
					<LandingHeader />
				</div>
			</div>

			<main id="main">
				{/* the hero and the agents fill the first screen together */}
				<div className="d:f fd:c min-h:calc(100dvh-4rem-1px)">
					<div className="f:1 d:f fd:c w:100% mx:auto max-w:280 blw:1 brw:1 bc:border @lg:p:r">
						<section className="p:r zi:10 d:f fd:c jc:fe g:10 px:6 py:10 bg:page @lg:p:a @lg:t:0 @lg:b:0 @lg:r:0 @lg:w:115 @lg:px:10 @lg:py:12 @lg:blw:1 @lg:bc:border">
							<div className="d:f fd:c g:6">
								<h1 className="m:0 ff:display fw:400 fs:4xl lh:1 c:ink @sm:fs:5xl">
									The lightest CSS your agent will ever write
								</h1>
								<p className="m:0 fs:sm lh:5 ls:3 c:ink/70">
									Let your agent write the styles while Stylecent ships them as
									one lightweight stylesheet with the full power of atomic CSS
								</p>
								<div className="d:f fd:c @lg:ai:fs">
									<HotkeyLink href="/docs/get-started" hotkey="G" primary>
										Get started
									</HotkeyLink>
								</div>
							</div>
						</section>

						<div className="p:r f:1 min-h:50 btw:1 bc:border @lg:p:a @lg:t:0 @lg:b:0 @lg:l:0 @lg:r:115 @lg:h:auto @lg:btw:0">
							<div className="p:a i:0">
								<Field />
							</div>
						</div>
					</div>
					<Agents />
				</div>

				<Setup />
				<SizeChart />

				<Row>
					<div className={HEAD}>
						<Lead title="Bring your own components">
							This panel is real, and it was built three times. Switch the
							library: a few lines change in the config, and the design stays
							put. Go on, touch everything.
						</Lead>
					</div>
					<Kit configs={kitConfigs(config)} />
				</Row>

				<Row>
					<div className={HEAD}>
						<Lead title="The newest CSS comes standard">
							One line recolors a whole app, flips it to dark, reshapes its
							corners, fits it to less space or sets it in motion.
						</Lead>
					</div>
					<Stage themes={themes()} />
				</Row>

				<Showcase />
				<Frameworks />

				<Row className="d:g gtc:1 @lg:gtc:2">
					<div className="p:r min-w:0 px:4 py:12 bbw:1 bc:border @lg:px:10 @lg:py:32 @lg:bbw:0 @lg:brw:1">
						<Wash />
						<div className="p:r">
							<LiveTerminal config={config} version={ver} />
						</div>
					</div>
					<div className={`d:f fd:c jc:fe py:16 @lg:py:20 ${PAD}`}>
						<Lead title="Only ships what you use">
							And it's blazingly fast. The CSS for this whole website takes less
							than a tenth of a second. The terminal is building this very page
							in your browser, so go ahead, check the numbers.
						</Lead>
					</div>
				</Row>

				<Questions />

				<Row className="o:h">
					<div className="p:a i:0">
						<Field />
					</div>
					<div
						className={`p:r d:f fd:c ai:c g:8 pt:60 pb:20 ta:c pe:none @lg:pt:80 @lg:pb:28 ${PAD}`}
					>
						<h2 className="m:0 ff:display fw:400 fs:4xl lh:1 c:ink tw:b @sm:fs:5xl">
							Ready when your agent is
						</h2>
						<div className="pe:auto">
							<HotkeyLink href="/docs/get-started" primary>
								Get started
							</HotkeyLink>
						</div>
					</div>
				</Row>
			</main>

			<Footer />
		</>
	);
}
