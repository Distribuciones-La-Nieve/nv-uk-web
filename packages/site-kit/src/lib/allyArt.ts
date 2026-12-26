import type { SiteImageConfig } from "../config/types";
import { ALLY_LOGO_BOUNDS } from "../config/allyLogoBounds";

/** Logos que venían con el fondo blanco pegado, ya recortados. */
const CLEAN_LOGOS: Record<string, string> = {
  "/brands/indulacteos.png": "/brands/indulacteos-20261222.webp",
  "/brands/precocidos-del-oriente.png":
    "/brands/precocidos-del-oriente-20261222.webp",
  "/brands/unidad-licores-meta.png":
    "/brands/unidad-licores-meta-20261222.webp",
};

/** El logo de un aliado con lo que ocupa su dibujo dentro del archivo. */
export interface AllyArt {
  readonly logo: string;
  /** Tamaño del archivo del logo. */
  readonly width: number;
  readonly height: number;
  /** Parte dibujada dentro del archivo, de 0 a 1. */
  readonly ink: readonly [x: number, y: number, width: number, height: number];
  /** Ancho entre alto de la parte dibujada. */
  readonly ratio: number;
}

/** Busca las medidas de un logo; sin medir, cuenta el archivo completo. */
export function getAllyArt(image: SiteImageConfig): AllyArt {
  const file = typeof image.src === "string" ? image.src : image.src.src;
  const [x, y, width, height, ratio] = ALLY_LOGO_BOUNDS[file] ?? [
    0,
    0,
    1,
    1,
    image.width / image.height,
  ];

  return {
    logo: CLEAN_LOGOS[file] ?? file,
    width: image.width,
    height: image.height,
    ink: [x, y, width, height],
    ratio,
  };
}
