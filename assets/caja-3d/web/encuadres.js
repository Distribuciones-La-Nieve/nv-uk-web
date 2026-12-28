// Los encuadres de la historia, por avance de la apertura (`t`).
import { encuadra } from "./recorrido.js";

/**
 * Giro, altura y distancia de la cámara, y altura del punto que mira (`z`). Es la misma al lado del texto
 * y en pila: así las imágenes de `fija.mjs` coinciden con el 3D en cualquier pantalla.
 */
const CAMARA = [
  { t: 0.13, giro: 30, alto: 16, dist: 2.9, z: 0 },
  { t: 0.34, giro: 24, alto: 36, dist: 2.35, z: 0.02 },
  { t: 0.6, giro: 13, alto: 56, dist: 2.1, z: 0.05 },
  { t: 0.82, giro: 4, alto: 68, dist: 2, z: 0.14 },
  { t: 1, giro: 0, alto: 74, dist: 2, z: 0.24 },
];

/**
 * Lugar de la caja en la pantalla. `a` es la fracción del ancho disponible que ocupan sus 45 cm. En pila,
 * `sobre` y `bajo` dicen cuánto sobresale de su centro, en anchos de caja: `sobre` lleva un valor por cada
 * texto que se lee en ese momento y cuenta las solapas al levantarse.
 */
export const ENCUADRES = {
  lado: encuadra(CAMARA, [
    { a: 0.74, x: 0.62, y: 0.57 },
    { a: 0.64, x: 0.66, y: 0.59 },
    { a: 0.62, x: 0.665, y: 0.55 },
    { a: 0.64, x: 0.665, y: 0.54 },
    { a: 0.68, x: 0.665, y: 0.525 },
  ]),
  pila: encuadra(CAMARA, [
    { a: 0.86, x: 0.5, y: 0.62, sobre: [0.56, 0], bajo: 0.5 },
    { a: 0.74, x: 0.5, y: 0.66, sobre: [0.71, 0], bajo: 0.575 },
    { a: 0.72, x: 0.5, y: 0.64, sobre: [0.63, 0.51], bajo: 0.57 },
    { a: 0.72, x: 0.5, y: 0.63, sobre: [0, 0.51], bajo: 0.54 },
    { a: 0.745, x: 0.5, y: 0.625, sobre: [0, 0.44], bajo: 0.54 },
  ]),
};
