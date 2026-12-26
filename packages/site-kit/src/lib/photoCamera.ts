/** Un punto en píxeles de la foto original. */
export type Point = readonly [x: number, y: number];

/** Medida común de las fotos de tecnología de las dos marcas. */
const PHOTO = { width: 1448, height: 1086 };
/** Cuánto sobra de foto alrededor del espacio: tapa los bordes al llegar. */
const OVERSCAN = 1.08;

/** Dónde queda una foto que cubre un espacio de `width` × `height`. */
export function framePhoto(focus: Point, width: number, height: number) {
  const scale = OVERSCAN * Math.max(width / PHOTO.width, height / PHOTO.height);
  return {
    scale,
    x: (width - PHOTO.width * scale) * focus[0],
    y: (height - PHOTO.height * scale) * focus[1],
  };
}

/** La entrada de la cámara por un hueco de la foto. */
export interface CameraEntry {
  /** Centro del hueco y punto de la foto siguiente que cae sobre él. */
  opening: Point;
  landing: Point;
  /** Tamaño e inclinación con que la foto siguiente empieza dentro de él. */
  scale: number;
  angle: number;
}

/**
 * Calcula cómo cabe la foto siguiente dentro del hueco de la actual: el tamaño
 * más pequeño con el que lo cubre entero, y a qué punto llega.
 */
export function computeEntry(
  outline: readonly Point[],
  angle: number,
  focus: Point,
  nextFocus: Point,
  width: number,
  height: number
): CameraEntry {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const us = outline.map(([x, y]) => x * cos + y * sin);
  const vs = outline.map(([x, y]) => y * cos - x * sin);
  const u = (Math.min(...us) + Math.max(...us)) / 2;
  const v = (Math.min(...vs) + Math.max(...vs)) / 2;
  const here = framePhoto(focus, width, height);
  const there = framePhoto(nextFocus, width, height);

  return {
    opening: [
      here.x + (u * cos - v * sin) * here.scale,
      here.y + (u * sin + v * cos) * here.scale,
    ],
    landing: [
      there.x + (PHOTO.width * there.scale) / 2,
      there.y + (PHOTO.height * there.scale) / 2,
    ],
    scale:
      1.03 *
      Math.max(
        (Math.max(...us) - Math.min(...us)) / PHOTO.width,
        (Math.max(...vs) - Math.min(...vs)) / PHOTO.height
      ),
    angle,
  };
}

/** Lleva el punto `center` a `target`, girando y escalando a su alrededor. */
function matrix(center: Point, target: Point, angle: number, scale: number) {
  const a = Math.cos(angle) * scale;
  const b = Math.sin(angle) * scale;
  const x = target[0] - a * center[0] + b * center[1];
  const y = target[1] - b * center[0] - a * center[1];
  return `matrix(${[a, b, -b, a, x, y].map((n) => n.toFixed(4)).join(",")})`;
}

/**
 * Las dos fotos en un instante de la entrada, de 0 a 1. Van pegadas, como si la
 * siguiente estuviera dentro del hueco, y crecen en proporción, que es como el
 * ojo percibe un acercamiento parejo. Al final la siguiente se detiene en su
 * tamaño y el hueco sigue creciendo hasta salir del espacio.
 */
export function cameraAt(entry: CameraEntry, advance: number) {
  const { opening, landing, scale, angle } = entry;
  const final = Math.min(Math.max((advance - 0.5) / 0.5, 0), 1);
  const thrust = 1 + 1.4 * final * final * (3 - 2 * final);
  const joined = scale ** (1 - advance) * thrust;
  const next = joined / (1 + joined ** 8) ** (1 / 8);
  const centering = 1 - (1 - advance) ** 2;
  const center: Point = [
    opening[0] + (landing[0] - opening[0]) * centering,
    opening[1] + (landing[1] - opening[1]) * centering,
  ];
  return {
    center,
    magnification: joined / scale,
    size: next,
    current: matrix(opening, center, -angle * advance, joined / scale),
    next: matrix(landing, center, angle * (1 - advance), next),
  };
}
