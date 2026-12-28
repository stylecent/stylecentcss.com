"use client";

import dynamic from "next/dynamic";

/** The color palette, in its own chunk so only the page that draws it loads the color math. */
const Palette = dynamic(() => import("./palette-grid"));

export default Palette;
