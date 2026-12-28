"use client";

import type { ReactNode } from "react";
import { BoxStory, loadStory, type BoxContents } from "./BoxStory";
import opening from "./cartonBoxFrames.json";

/** Nueve cajas de cartón con el logotipo de un aliado. */
const CARTONS: BoxContents = {
  load: () => loadStory("/box-story/historia.js"),
  open: {
    src: "/box-story/caja-abierta.webp",
    alt: "Caja de La Nieve abierta con productos de sus aliados",
    width: 1440,
    height: 1200,
    front: 0.55,
  },
  opening,
};

/**
 * La primera versión de `ProductBoxStory`. Ninguna página la usa: se conserva de
 * respaldo.
 */
export function CartonBoxStory({ children }: { children: ReactNode }) {
  return <BoxStory contents={CARTONS}>{children}</BoxStory>;
}
