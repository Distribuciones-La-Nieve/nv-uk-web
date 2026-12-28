// La historia de la caja con productos: la misma foto y la misma ola; cambia lo que sale y desde dónde se mira.
import { creaEscena, pideFoto } from "../escena.js";
import { acomoda, cuadro, densidad, limita } from "../recorrido.js";
import { PRODUCTOS_EN_CAJA } from "./contenido.js";
import { avance } from "./vuelo.js";
import { ENCUADRES } from "./encuadres.js";

export { TRAMOS } from "../recorrido.js";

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
     * @param {number} [toma] Avance con que se ve abierta la caja, si no es `b`.
     * @returns {number} Cuánto llevan del viaje, de 0 a 1.
     */
    dibuja(a, b, ventana, llegada, toma) {
      if (!medidas) return 0;
      const e = cuadro(medidas, puntero, a, b, ventana, toma);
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
