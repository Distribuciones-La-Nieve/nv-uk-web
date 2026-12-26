// La historia de la caja con productos: la misma foto y la misma ola; cambia lo que sale y desde dónde se mira.
import { creaEscena, pideFoto } from "../escena.js";
import { acomoda, cuadro, densidad, limita } from "../recorrido.js";
import { PRODUCTOS_EN_CAJA } from "./contenido.js";
import { avance } from "./vuelo.js";

export { TRAMOS } from "../recorrido.js";

// Como los de la caja de cartones, pero la cámara termina más baja (60° y no 73°): así las etiquetas se leen de frente.
const ENCUADRES = {
  lado: [
    { t: 0.13, giro: 30, alto: 15, dist: 2.9, a: 0.74, x: 0.62, y: 0.57, z: 0 },
    {
      t: 0.34,
      giro: 25,
      alto: 34,
      dist: 2.35,
      a: 0.62,
      x: 0.66,
      y: 0.6,
      z: 0.02,
    },
    {
      t: 0.6,
      giro: 15,
      alto: 51,
      dist: 2.1,
      a: 0.6,
      x: 0.665,
      y: 0.6,
      z: 0.06,
    },
    { t: 0.82, giro: 6, alto: 58, dist: 2, a: 0.62, x: 0.665, y: 0.6, z: 0.13 },
    { t: 1, giro: 2, alto: 60, dist: 2, a: 0.64, x: 0.665, y: 0.58, z: 0.17 },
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
      alto: 52,
      dist: 2.1,
      a: 0.7,
      x: 0.5,
      y: 0.66,
      z: 0.06,
      sobre: [0.63, 0.51],
      bajo: 0.57,
    },
    {
      t: 0.82,
      giro: 4,
      alto: 58,
      dist: 2,
      a: 0.7,
      x: 0.5,
      y: 0.66,
      z: 0.13,
      sobre: [0, 0.6],
      bajo: 0.5,
    },
    {
      t: 1,
      giro: 1,
      alto: 60,
      dist: 2,
      a: 0.72,
      x: 0.5,
      y: 0.65,
      z: 0.17,
      sobre: [0, 0.6],
      bajo: 0.5,
    },
  ],
};

/**
 * @param {HTMLCanvasElement} lienzo
 * @param {{ base: string, foto: string, manos: string, pausa?: () => Promise<void> }} op
 *   `base` es la carpeta de la caja; los productos van en su subcarpeta. `pausa`, en `creaEscena`.
 */
export async function creaHistoria(lienzo, op) {
  const [escena, foto] = await Promise.all([
    creaEscena(lienzo, `${op.base}/productos`, {
      comun: op.base,
      contenido: PRODUCTOS_EN_CAJA,
      pausa: op.pausa,
    }),
    pideFoto(op.foto, op.manos),
  ]);
  escena.foto(foto);
  await escena.prepara();
  let medidas = null;
  const puntero = { x: 0, y: 0 };

  return {
    escena,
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
    /**
     * @param {{ subio: number, pieza: { x: number, y: number, ancho: number, alto: number }, parte: number, posados: boolean }} [llegada]
     *   Lo que ha subido la página desde el final y dónde está la pieza de la vitrina. Con ella, la
     *   caja se va con la página y dos productos vuelan hasta la pieza. `parte` los devuelve a la caja
     *   y con `posados` ya se ven en la foto: el lienzo deja de dibujarlos.
     * @returns {number} Cuánto llevan del viaje, de 0 a 1.
     */
    dibuja(a, b, ventana, llegada) {
      if (!medidas) return 0;
      const e = cuadro(medidas, puntero, a, b, ventana);
      const { alto, visible } = medidas;
      const { subio, pieza, parte, posados } = llegada ?? {
        subio: 0,
        parte: 0,
      };
      const k = parte && avance(llegada, visible) * parte;
      escena.dibuja({
        ...e,
        cy: e.cy - subio,
        luz: e.t + 0.1 * limita(k / 0.3),
        vuelo: k && {
          k,
          cx: e.cx,
          cy: e.cy,
          f: e.f,
          pieza,
          visible,
          solos: subio > alto,
          posados: k >= 1 && posados,
        },
      });
      return k;
    },
    destruye() {
      escena.destruye();
    },
  };
}
