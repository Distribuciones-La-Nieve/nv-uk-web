/** Cómo se acomoda la historia: texto y caja lado a lado, o uno encima del otro. */
export type Layout = "side" | "stack";

/** Medidas en proporción, como las del 3D: el tamaño, sobre el ancho útil. */
interface Shot {
  /** Ancho del frente de la caja. */
  readonly size: number;
  /** Centro de la caja en la pantalla. */
  readonly x: number;
  readonly y: number;
}

/** En pila la caja se aparta del texto: cuánto ocupa sobre y bajo su centro. */
interface StackShot extends Shot {
  readonly above: number;
  readonly below: number;
}

/** Una imagen de la caja, tomada en un encuadre del 3D. */
export interface BoxStill {
  readonly src: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
  /** Parte del ancho de la imagen que ocupa el frente de la caja. */
  readonly front: number;
  readonly side: Shot;
  readonly stack: StackShot;
}

/** Aire, en píxeles, entre la caja y el texto, y entre la caja y el borde. */
const AIR = { text: 16, edge: 20 };

/**
 * Pone una imagen fija justo donde el 3D dibuja la caja, para que uno releve al
 * otro sin que nada se mueva. Son las cuentas de `recorrido.js`, en
 * `assets/caja-3d/web`: si cambian allá, cambian aquí.
 *
 * @param textBottom Dónde termina el texto que la acompaña, en píxeles.
 * @returns Centro y ancho de la imagen, en píxeles.
 */
export function placeStill(
  still: BoxStill,
  {
    layout,
    width,
    visible,
    textBottom,
  }: { layout: Layout; width: number; visible: number; textBottom: number }
) {
  if (layout === "side") {
    const { size, x, y } = still.side;
    const front = size * Math.min(width * 0.6, visible * 0.96);
    return { x: x * width, y: y * visible, width: front / still.front };
  }

  const { size, x, y, above, below } = still.stack;
  const natural = size * Math.min(width, visible * 0.72);
  const top = textBottom + AIR.text;
  const room = (visible - AIR.edge - top) / (above + below);
  const front = Math.max(natural / 2, Math.min(natural, room));
  return {
    x: x * width,
    y: Math.max(y * visible, top + above * front),
    width: front / still.front,
  };
}
