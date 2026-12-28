// Los encuadres de la caja con productos. Qué es cada medida, en `../encuadres.js`.
import { encuadra } from "../recorrido.js";

/** Termina más baja que la de los cartones (60° y no 74°): así las etiquetas se leen de frente. */
const CAMARA = [
  { t: 0.13, giro: 30, alto: 16, dist: 2.9, z: 0 },
  { t: 0.34, giro: 24, alto: 36, dist: 2.35, z: 0.02 },
  { t: 0.6, giro: 13, alto: 52, dist: 2.1, z: 0.06 },
  { t: 0.82, giro: 4, alto: 58, dist: 2, z: 0.13 },
  { t: 1, giro: 1, alto: 60, dist: 2, z: 0.17 },
];

export const ENCUADRES = {
  lado: encuadra(CAMARA, [
    { a: 0.74, x: 0.62, y: 0.57 },
    { a: 0.62, x: 0.66, y: 0.6 },
    { a: 0.6, x: 0.665, y: 0.6 },
    { a: 0.62, x: 0.665, y: 0.6 },
    { a: 0.64, x: 0.665, y: 0.58 },
  ]),
  pila: encuadra(CAMARA, [
    { a: 0.86, x: 0.5, y: 0.62, sobre: [0.56, 0], bajo: 0.5 },
    { a: 0.74, x: 0.5, y: 0.66, sobre: [0.71, 0], bajo: 0.575 },
    { a: 0.7, x: 0.5, y: 0.66, sobre: [0.63, 0.51], bajo: 0.57 },
    { a: 0.7, x: 0.5, y: 0.66, sobre: [0, 0.6], bajo: 0.5 },
    { a: 0.72, x: 0.5, y: 0.65, sobre: [0, 0.6], bajo: 0.5 },
  ]),
};
