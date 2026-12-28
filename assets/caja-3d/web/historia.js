// La historia detrás de cada entrega: la foto, la ola azul y la caja que se abre con el scroll.
import { creaEscena, pideFoto } from "./escena.js";
import { acomoda, cuadro, densidad } from "./recorrido.js";
import { ENCUADRES } from "./encuadres.js";

export { TRAMOS } from "./recorrido.js";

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
    /** `_llegada` no se usa: estos cartones no viajan a la vitrina. `toma`, en `cuadro`. */
    dibuja(a, b, ventana, _llegada, toma) {
      if (!medidas) return;
      const e = cuadro(medidas, puntero, a, b, ventana, toma);
      escena.dibuja(e);
      return { t: e.t, ola: e.ola };
    },
    destruye() {
      escena.destruye();
    },
  };
}
