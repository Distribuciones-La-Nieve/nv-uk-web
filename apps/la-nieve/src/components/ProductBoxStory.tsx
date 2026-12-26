"use client";

import type { ReactNode } from "react";
import { BoxStory, CLOSED_BOX, loadStory, type BoxContents } from "./BoxStory";

/**
 * Nueve productos de los cinco aliados principales, modelados en
 * `assets/caja-3d/productos`. La crema dental y el jabón terminan en la primera
 * pieza de `AlliesShowcase`.
 */
const PRODUCTS: BoxContents = {
  load: () => loadStory("/box-story/productos/historia.js"),
  closed: CLOSED_BOX,
  open: {
    src: "/box-story/productos/caja-abierta.webp",
    alt: "Caja de La Nieve abierta con productos de Colgate-Palmolive, Alpina, Nestlé, Electrolit y Purina",
    width: 1440,
    height: 1200,
    front: 0.5375,
    side: { size: 0.64, x: 0.665, y: 0.58 },
    stack: { size: 0.72, x: 0.5, y: 0.65, above: 0.6, below: 0.5 },
  },
  landsInShowcase: true,
};

/** La historia detrás de cada entrega, con productos reconocibles en la caja. */
export function ProductBoxStory({ children }: { children: ReactNode }) {
  return <BoxStory contents={PRODUCTS}>{children}</BoxStory>;
}
