// La historia detrás de cada entrega: la foto, la ola azul y la caja que se abre con el scroll.
import { creaEscena, pideFoto } from "./escena.js";
import { acomoda, cuadro, densidad } from "./recorrido.js";

export { TRAMOS } from "./recorrido.js";

// Encuadres por avance de la apertura: giro, altura y distancia de la cámara, ancho de la caja y lugar en pantalla.
// `a` es la fracción del ancho disponible que ocupan los 45 cm de la caja; `z`, la altura del punto que mira.
// En pila, `sobre` y `bajo` dicen cuánto sobresale la caja de su centro, en anchos de caja: `sobre` lleva un valor
// por cada texto que se lee en ese momento y cuenta las solapas al levantarse.
const ENCUADRES = {
  lado: [
    { t: 0.13, giro: 30, alto: 15, dist: 2.9, a: 0.74, x: 0.62, y: 0.57, z: 0 },
    {
      t: 0.34,
      giro: 25,
      alto: 34,
      dist: 2.35,
      a: 0.64,
      x: 0.66,
      y: 0.59,
      z: 0.02,
    },
    {
      t: 0.6,
      giro: 15,
      alto: 54,
      dist: 2.1,
      a: 0.62,
      x: 0.665,
      y: 0.55,
      z: 0.05,
    },
    {
      t: 0.82,
      giro: 6,
      alto: 67,
      dist: 2.0,
      a: 0.64,
      x: 0.665,
      y: 0.54,
      z: 0.14,
    },
    {
      t: 1,
      giro: 1.5,
      alto: 73,
      dist: 2.0,
      a: 0.68,
      x: 0.665,
      y: 0.525,
      z: 0.24,
    },
  ],
  pila: [
    {
      t: 0.13,
      giro: 30,
      alto: 16,
      dist: 2.9,
      a: 0.86,
      x: 0.5,
      y: 0.62,
      z: 0,
      sobre: [0.56, 0],
      bajo: 0.5,
    },
    {
      t: 0.34,
      giro: 24,
      alto: 36,
      dist: 2.35,
      a: 0.74,
      x: 0.5,
      y: 0.66,
      z: 0.02,
      sobre: [0.71, 0],
      bajo: 0.575,
    },
    {
      t: 0.6,
      giro: 13,
      alto: 56,
      dist: 2.1,
      a: 0.72,
      x: 0.5,
      y: 0.64,
      z: 0.05,
      sobre: [0.63, 0.51],
      bajo: 0.57,
    },
    {
      t: 0.82,
      giro: 4,
      alto: 68,
      dist: 2.0,
      a: 0.72,
      x: 0.5,
      y: 0.63,
      z: 0.14,
      sobre: [0, 0.51],
      bajo: 0.54,
    },
    {
      t: 1,
      giro: 0,
      alto: 74,
      dist: 2.0,
      a: 0.745,
      x: 0.5,
      y: 0.625,
      z: 0.24,
      sobre: [0, 0.44],
      bajo: 0.54,
    },
  ],
};

/**
 * @param {HTMLCanvasElement} lienzo
 * @param {{ base: string, foto: string, manos: string, luz?: string, pausa?: () => Promise<void> }} op
 */
export async function creaHistoria(lienzo, op) {
  const [escena, foto] = await Promise.all([
    creaEscena(lienzo, op.base, op),
    pideFoto(op.foto, op.manos),
  ]);
  escena.foto(foto);
  await escena.prepara();
  let medidas = null;
  const puntero = { x: 0, y: 0 };

  return {
    escena,
    /** Tamaño del escenario, hueco de la foto en la portada, alto visible, disposición (lado o pila) y dónde termina cada texto. */
    mide(m) {
      const pila = m.disposicion === "pila";
      medidas = {
        ...m,
        encuadres: pila ? acomoda(m, ENCUADRES.pila) : ENCUADRES.lado,
      };
      escena.tamano(m.ancho, m.alto, densidad(m.ancho, m.alto));
    },
    apunta(x, y) {
      puntero.x = x;
      puntero.y = y;
    },
    dibuja(a, b, ventana) {
      if (!medidas) return;
      const e = cuadro(medidas, puntero, a, b, ventana);
      escena.dibuja(e);
      return { t: e.t, ola: e.ola };
    },
    destruye() {
      escena.destruye();
    },
  };
}
