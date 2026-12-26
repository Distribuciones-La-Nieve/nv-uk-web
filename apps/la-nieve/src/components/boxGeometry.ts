/**
 * Dónde va cada cosa en la historia de la caja. Son las cuentas del 3D
 * (`recorrido.js`, `camara.js` y la ola de `escena.js`, en `assets/caja-3d/web`),
 * para dibujar lo mismo sin él y que uno releve al otro sin que nada se mueva:
 * si cambian allá, cambian aquí.
 */

/** Cómo se acomoda la historia: texto y caja lado a lado, o uno encima del otro. */
export type Layout = "side" | "stack";

/** Parte de la pantalla donde se ve la foto, en píxeles. */
export type Viewport = readonly [
  left: number,
  top: number,
  right: number,
  bottom: number,
];

/** Lo que mide la pantalla en que se cuenta la historia, en píxeles. */
export interface Scene {
  readonly layout: Layout;
  readonly width: number;
  /** Alto del escenario, y el que queda con la barra del navegador a la vista. */
  readonly height: number;
  readonly visible: number;
  /** Lugar de la foto en la portada. */
  readonly slot: { x: number; y: number; w: number; h: number };
  /** Qué parte de la foto centra la portada, de 0 a 1 (`object-position`). */
  readonly focus: readonly [x: number, y: number];
  /** Dónde termina cada texto, desde arriba. */
  readonly textBottoms: readonly number[];
}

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

/** Una imagen de la caja, con ella en el centro. */
export interface BoxImage {
  readonly src: string;
  readonly width: number;
  readonly height: number;
  /** Parte del ancho de la imagen que ocupa el frente de la caja. */
  readonly front: number;
}

/** Una imagen tomada en uno de los encuadres del 3D. */
export interface BoxShot extends BoxImage {
  readonly side: Shot;
  readonly stack: StackShot;
}

/** Centro de la caja y ancho de su frente, en píxeles de la pantalla. */
export interface BoxPlace {
  readonly x: number;
  readonly y: number;
  readonly front: number;
}

/** Momentos de la historia después de que se retira el azul, de 0 a 1. */
export const BEATS = {
  /** La cámara se acerca a las manos. */
  approach: [0, 0.2],
  /** La ola se lleva la foto y deja la caja. */
  wave: [0.1, 0.31],
  /** La caja gira desde como está en la foto hasta el primer encuadre. */
  turn: [0.27, 0.356],
} as const;

/** La foto y la caja que aparece en ella, en píxeles de la foto. */
const PHOTO = {
  side: 1254,
  box: { x: 681.676, y: 805.278, front: 444.363 },
  /** Ancho de la caja de lado a lado, no solo de su frente. */
  boxWidth: 510,
} as const;

/** Aire, en píxeles, entre la caja y el texto, y entre la caja y el borde. */
const AIR = { text: 16, edge: 20 } as const;

export const clamp = (value: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value));
export const mix = (from: number, to: number, amount: number) =>
  from + (to - from) * amount;
export const smooth = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);
/** Qué parte de un momento ha pasado, de 0 a 1. */
export const elapsed = (at: number, [from, to]: readonly [number, number]) =>
  clamp((at - from) / (to - from));

/**
 * La foto: crece desde su lugar en la portada hasta llenar la pantalla y se
 * acerca a las manos.
 *
 * @param retreat Cuánto se ha retirado el azul de la portada, de 0 a 1.
 * @param b Avance del resto de la historia, de 0 a 1.
 */
export function placePhoto(scene: Scene, retreat: number, b: number) {
  const { width, height, visible, slot, focus } = scene;
  const isSide = scene.layout === "side";
  const { side, box, boxWidth } = PHOTO;

  /** Llena la pantalla con la caja lo más cerca posible de un punto. */
  const cover = (scale: number, x: number, y: number) => [
    scale,
    clamp(x - box.x * scale, width - side * scale, 0),
    clamp(y - box.y * scale, height - side * scale, 0),
  ];
  const inHero = Math.max(slot.w, slot.h) / side;
  const full = Math.max(width, height) / side;
  const closeWidth = isSide
    ? Math.min(width * 0.56, visible * 0.98)
    : width * 0.94;

  const hero = [
    inHero,
    slot.x + (slot.w - side * inHero) * focus[0],
    slot.y + (slot.h - side * inHero) * focus[1],
  ];
  const filled = cover(
    full,
    width * (isSide ? 0.52 : 0.5),
    visible * (isSide ? 0.62 : 0.6)
  );
  const close = cover(
    Math.max(full * 1.02, closeWidth / boxWidth),
    width * (isSide ? 0.54 : 0.5),
    visible * (isSide ? 0.56 : 0.58)
  );

  const grows = smooth(clamp((retreat - 0.02) / (isSide ? 0.56 : 0.8)));
  const nears = smooth(elapsed(b, BEATS.approach));
  const [scale, x, y] = hero.map((start, i) =>
    mix(mix(start, filled[i], grows), close[i], nears)
  );
  return {
    x,
    y,
    side: side * scale,
    /** La caja dentro de la foto. */
    box: {
      x: x + box.x * scale,
      y: y + box.y * scale,
      front: box.front * scale,
    } satisfies BoxPlace,
  };
}

/** La caja en uno de los encuadres del 3D, junto al texto que la acompaña. */
export function placeBox(shot: BoxShot, scene: Scene, text: 0 | 1): BoxPlace {
  const { layout, width, visible, textBottoms } = scene;
  if (layout === "side") {
    const { size, x, y } = shot.side;
    const front = size * Math.min(width * 0.6, visible * 0.96);
    return { x: x * width, y: y * visible, front };
  }

  const { size, x, y, above, below } = shot.stack;
  const natural = size * Math.min(width, visible * 0.72);
  const top = textBottoms[text] + AIR.text;
  const room = (visible - AIR.edge - top) / (above + below);
  const front = Math.max(natural / 2, Math.min(natural, room));
  return { x: x * width, y: Math.max(y * visible, top + above * front), front };
}

/**
 * La parte de la pantalla que la ola todavía no se ha llevado. Su borde es la
 * curva de la portada, una parábola: por eso basta una curva de Bézier.
 *
 * @param progress Cuánto ha pasado la ola, de 0 a 1.
 * @param edge `sky` incluye la franja celeste del borde; `photo`, solo la foto.
 */
export function wavePath(
  { layout, width, height }: Scene,
  progress: number,
  edge: "sky" | "photo"
) {
  const isPhoto = edge === "photo";
  const eased =
    progress < 0.5 ? 2 * progress ** 2 : 1 - 2 * (1 - progress) ** 2;
  const path = new Path2D();

  // El borde es `a + b·t + c·t²`: a lo alto si la foto está al lado, a lo ancho si está arriba
  if (layout === "side") {
    const a = mix(-0.72, 0.78, eased) + 0.36 + (isPhoto ? 0.006 : 0);
    const b = -0.3;
    const c = 0.44 + (isPhoto ? 0.115 : 0);
    path.moveTo(a * width, 0);
    path.quadraticCurveTo(
      (a + b / 2) * width,
      height / 2,
      (a + b + c) * width,
      height
    );
    path.lineTo(3 * width, height);
    path.lineTo(3 * width, 0);
  } else {
    const a = 0.71 - mix(-0.62, 0.98, eased) - (isPhoto ? 0.008 : 0);
    const b = 0.62;
    const c = -0.79 - (isPhoto ? 0.07 : 0);
    path.moveTo(0, a * height);
    path.quadraticCurveTo(
      width / 2,
      (a + b / 2) * height,
      width,
      (a + b + c) * height
    );
    path.lineTo(width, -3 * height);
    path.lineTo(0, -3 * height);
  }
  path.closePath();
  return path;
}
