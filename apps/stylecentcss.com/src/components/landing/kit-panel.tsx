"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { Select } from "@base-ui/react/select";
import { Slider } from "@base-ui/react/slider";
import { Switch } from "@base-ui/react/switch";
import * as Radix from "radix-ui";
import {
	type ComponentType,
	type CSSProperties,
	type ReactNode,
	useState,
} from "react";
import * as Aria from "react-aria-components";
import { NavArrowDown } from "@/icons";
import type { Library } from "./kit-config";

const ROOMS = ["Living room", "Kitchen", "Bedroom", "Studio"];
const SCENES = [
	{ name: "Warm", color: "bg:warm" },
	{ name: "Day", color: "bg:day" },
	{ name: "Night", color: "bg:night" },
];

export interface Light {
	on: boolean;
	level: number;
	scene: string;
	room: string;
}

interface Controls {
	light: Light;
	set: (change: Partial<Light>) => void;
	onMenu: () => void;
	/** Where a popup mounts, so it stays inside the panel's theme. */
	box: HTMLElement | null;
}

// one set of classes, whichever library renders them
const SWITCH =
	"p:r d:f ai:c fs:0 w:14 h:8 p:1 m:0 bw:0 br:9999 c:p bg:ink/15 on:bg:ink tp:c tdu:300 fv:oc:ink fv:ow:2 fv:oo:2";
const KNOB =
	"d:b w:6 h:6 br:9999 bg:page tp:t tdu:500 ttf:spring on:ttx:6 @prm:tp:none";
const TRIGGER =
	"d:f ai:c g:2 h:10 px:4 m:0 bw:0 br:9999 bg:ink/5 h:bg:ink/10 c:ink ff:body fs:sm c:p tp:c tdu:150 fv:oc:ink fv:ow:2 fv:oo:2";
const POPUP =
	"w:50 p:1 m:0 br:xl bw:1 bc:ink/10 bg:page c:ink ff:body fs:sm bs-o:xl zi:20 os:none tor:tl adu:200 an:pop closing:an:fade @prm:an:none";
const ITEM =
	"d:f ai:c jc:sb h:9 px:3 br:lg c:p os:none c:ink/70 picked:bg:ink/5 picked:c:ink on:c:ink";
const SLIDER = "p:r d:f ai:c w:100% h:8 ta:none us:none";
const TRACK = "p:r d:b w:100% h:2 br:9999 bg:ink/10";
const FILL = "p:a d:b h:2 br:9999 bg:ink";
const THUMB =
	"d:b w:6 h:6 br:9999 bg:page bw:2 bc:ink c:p os:none fv:oc:ink fv:ow:2 fv:oo:2";
const GROUP = "d:g gtc:3 g:2 w:100%";
const SCENE =
	"d:f ai:c jc:c g:2 h:11 m:0 p:0 bw:0 br:xl bg:transparent c:ink/60 h:c:ink ff:body fs:sm c:p on:bg:ink/5 on:c:ink tp:c tdu:200 fv:oc:ink fv:ow:2";

/** Custom properties, for the values that change as the panel is used. */
const vars = (values: Record<`--${string}`, string | number>) =>
	values as CSSProperties;

// a popup keeps its last frame until the library unmounts it
const HOLD = { animationFillMode: "forwards" };
const Chevron = () => <NavArrowDown aria-hidden="true" className="w:4 h:4" />;
const Dot = ({ color }: { color: string }) => (
	<span className={`w:3 h:3 br:9999 ${color}`} />
);

function OnBase({ light, set, onMenu, box }: Controls) {
	return (
		<Layout
			light={light}
			room={
				<Select.Root
					value={light.room}
					onValueChange={(room) => room && set({ room })}
					onOpenChange={onMenu}
					modal={false}
				>
					<Select.Trigger aria-label="Room" className={TRIGGER}>
						<Select.Value />
						<Chevron />
					</Select.Trigger>
					<Select.Portal container={box}>
						<Select.Positioner
							// the first pass measures from the document, and focusing there scrolls the page
							positionMethod="fixed"
							sideOffset={8}
							align="start"
							alignItemWithTrigger={false}
							className="zi:20"
						>
							<Select.Popup className={POPUP} style={HOLD}>
								{ROOMS.map((room) => (
									<Select.Item key={room} value={room} className={ITEM}>
										<Select.ItemText>{room}</Select.ItemText>
									</Select.Item>
								))}
							</Select.Popup>
						</Select.Positioner>
					</Select.Portal>
				</Select.Root>
			}
			power={
				<Switch.Root
					aria-label="Light"
					checked={light.on}
					onCheckedChange={(on) => set({ on })}
					className={SWITCH}
				>
					<Switch.Thumb className={KNOB} />
				</Switch.Root>
			}
			level={
				<Slider.Root
					value={light.level}
					onValueChange={(level) => set({ level: level as number })}
					className="w:100%"
				>
					<Slider.Control className={SLIDER}>
						<Slider.Track className={TRACK}>
							<Slider.Indicator className={FILL} />
							<Slider.Thumb aria-label="Brightness" className={THUMB} />
						</Slider.Track>
					</Slider.Control>
				</Slider.Root>
			}
			scene={
				<RadioGroup
					aria-label="Scene"
					value={light.scene}
					onValueChange={(scene) => set({ scene: scene as string })}
					className={GROUP}
				>
					{SCENES.map(({ name, color }) => (
						<Radio.Root key={name} value={name} className={SCENE}>
							<Dot color={color} />
							{name}
						</Radio.Root>
					))}
				</RadioGroup>
			}
		/>
	);
}

function OnRadix({ light, set, onMenu, box }: Controls) {
	const {
		DropdownMenu,
		RadioGroup: Radios,
		Slider: Range,
		Switch: Toggle,
	} = Radix;
	return (
		<Layout
			light={light}
			room={
				<DropdownMenu.Root modal={false} onOpenChange={onMenu}>
					<DropdownMenu.Trigger aria-label="Room" className={TRIGGER}>
						{light.room}
						<Chevron />
					</DropdownMenu.Trigger>
					<DropdownMenu.Portal container={box}>
						<DropdownMenu.Content
							sideOffset={8}
							align="start"
							className={POPUP}
							style={HOLD}
						>
							<DropdownMenu.RadioGroup
								value={light.room}
								onValueChange={(room) => set({ room })}
							>
								{ROOMS.map((room) => (
									<DropdownMenu.RadioItem
										key={room}
										value={room}
										className={ITEM}
									>
										{room}
									</DropdownMenu.RadioItem>
								))}
							</DropdownMenu.RadioGroup>
						</DropdownMenu.Content>
					</DropdownMenu.Portal>
				</DropdownMenu.Root>
			}
			power={
				<Toggle.Root
					aria-label="Light"
					checked={light.on}
					onCheckedChange={(on) => set({ on })}
					className={SWITCH}
				>
					<Toggle.Thumb className={KNOB} />
				</Toggle.Root>
			}
			level={
				<Range.Root
					value={[light.level]}
					onValueChange={([level]) => set({ level })}
					className={SLIDER}
				>
					<Range.Track className={TRACK}>
						<Range.Range className={FILL} />
					</Range.Track>
					<Range.Thumb aria-label="Brightness" className={THUMB} />
				</Range.Root>
			}
			scene={
				<Radios.Root
					aria-label="Scene"
					value={light.scene}
					onValueChange={(scene) => set({ scene })}
					className={GROUP}
				>
					{SCENES.map(({ name, color }) => (
						<Radios.Item key={name} value={name} className={SCENE}>
							<Dot color={color} />
							{name}
						</Radios.Item>
					))}
				</Radios.Root>
			}
		/>
	);
}

function OnAria({ light, set, onMenu, box }: Controls) {
	return (
		<Layout
			light={light}
			room={
				<Aria.Select
					aria-label="Room"
					selectedKey={light.room}
					onSelectionChange={(room) => room && set({ room: String(room) })}
					onOpenChange={onMenu}
				>
					<Aria.Button className={TRIGGER}>
						<Aria.SelectValue />
						<Chevron />
					</Aria.Button>
					<Aria.Popover
						isNonModal
						UNSTABLE_portalContainer={box ?? undefined}
						offset={8}
						placement="bottom start"
						className={POPUP}
						style={HOLD}
					>
						<Aria.ListBox className="os:none">
							{ROOMS.map((room) => (
								<Aria.ListBoxItem key={room} id={room} className={ITEM}>
									{room}
								</Aria.ListBoxItem>
							))}
						</Aria.ListBox>
					</Aria.Popover>
				</Aria.Select>
			}
			power={
				<Aria.Switch
					aria-label="Light"
					isSelected={light.on}
					onChange={(on) => set({ on })}
					className={SWITCH}
				>
					{({ isSelected }) => (
						<span data-selected={isSelected || undefined} className={KNOB} />
					)}
				</Aria.Switch>
			}
			level={
				<Aria.Slider
					aria-label="Brightness"
					value={light.level}
					onChange={(level) => set({ level: level as number })}
					className="w:100%"
				>
					<Aria.SliderTrack className={SLIDER}>
						<span className={TRACK}>
							<span
								className={`${FILL} w:var(--level)`}
								style={vars({ "--level": `${light.level}%` })}
							/>
						</span>
						<Aria.SliderThumb className={`${THUMB} t:50%`} />
					</Aria.SliderTrack>
				</Aria.Slider>
			}
			scene={
				<Aria.RadioGroup
					aria-label="Scene"
					value={light.scene}
					onChange={(scene) => set({ scene })}
					className={GROUP}
				>
					{SCENES.map(({ name, color }) => (
						<Aria.Radio key={name} value={name} className={SCENE}>
							<Dot color={color} />
							{name}
						</Aria.Radio>
					))}
				</Aria.RadioGroup>
			}
		/>
	);
}

const LIBRARIES: Record<Library, ComponentType<Controls>> = {
	base: OnBase,
	radix: OnRadix,
	aria: OnAria,
};

/** The panel's design: four controls around the lamp they drive. */
function Layout({
	light,
	room,
	power,
	level,
	scene,
}: {
	light: Light;
	room: ReactNode;
	power: ReactNode;
	level: ReactNode;
	scene: ReactNode;
}) {
	const glow = SCENES.find(({ name }) => name === light.scene)?.color ?? "";
	const strength = light.on ? light.level / 100 : 0;

	return (
		<div className="p:r d:f fd:c g:5 p:5 br:xl bg:page c:ink ff:body bs-o:xxl us:none">
			<div className="d:f ai:c jc:sb g:4">
				{room}
				{power}
			</div>
			<div className="p:r o:h d:f ai:fe p:5 h:60 br:lg bg:ink/5">
				<span
					style={vars({ "--o": strength, "--s": 0.6 + strength * 0.9 })}
					className={`p:a l:calc(50%-9.5rem) t:-38 w:76 h:76 br:9999 f-b:lg o:var(--o) s:var(--s) tp:a tdu:700 ${glow}`}
				/>
				<span
					style={vars({ "--o": 0.18 + strength * 0.82 })}
					className={`p:a l:calc(50%-2.25rem) t:12 w:18 h:18 br:9999 o:var(--o) tp:a tdu:700 ${glow}`}
				/>
				<span className="p:a t:0 l:50% w:px h:12 bg:ink/20" />
				<span className="p:r fs:5xl lh:1 ls:1 fvn:tn">
					{light.on ? light.level : 0}
					<span className="fs:lg">%</span>
				</span>
			</div>
			{level}
			{scene}
		</div>
	);
}

/** One panel, drawn by whichever library is picked. */
export default function KitPanel({
	library,
	...controls
}: { library: Library } & Omit<Controls, "box">) {
	const [box, setBox] = useState<HTMLElement | null>(null);
	const Panel = LIBRARIES[library];

	return (
		<div ref={setBox} data-chrome className="p:r">
			<Panel {...controls} box={box} />
		</div>
	);
}
