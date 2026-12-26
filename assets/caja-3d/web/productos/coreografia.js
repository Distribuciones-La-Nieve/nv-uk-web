// Coreografía de los productos: única fuente para la web, Blender y la prueba de choques.
// t va de 0 (caja cerrada, como en la foto) a 1 (los nueve productos afuera). Después de 1,
// la crema dental y el jabón ya dejaron la caja y van hacia la vitrina de aliados.
// Medidas en centímetros y grados, en los ejes de la caja: x hacia la derecha, y hacia
// el fondo y z hacia arriba. Cada producto se apoya en el centro de su base.
import { pose as poseCaja } from "../coreografia.js";

const limita = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const tramo = (t, a, b) => limita((t - a) / (b - a));
const mezcla = (a, b, k) => a + (b - a) * k;
const vaiven = (x) => x * x * (3 - 2 * x);
const suave = (x) => x * x * x * (x * (x * 6 - 15) + 10);
const salida = (x) => 1 - (1 - x) ** 3;

/**
 * Van en el orden en que salen: los altos del fondo primero y la crema dental, al
 * frente, de última. Así ninguno atraviesa a otro.
 *
 * - `dentro`: x, y, z y giro mientras está guardado, de pie.
 * - `fuera`: x, y, z, cuánto se reclina, giro y ladeo al final.
 * - `sale`: tramo de t en que sube.
 * - `oscila`: grados que se voltea en el camino, y vuelve.
 * - `avanza`: desde qué parte de su recorrido se mueve de lado.
 * - `arco`: cuánto pasa por encima del borde antes de posarse.
 * - `vuela`: sale de la caja hacia la vitrina; ese viaje lo dibuja vuelo.js. El número es la x
 *   que ocupa, aparte de todo, cuando se hornea su luz en el aire.
 */
export const PRODUCTOS = {
  dogchow: {
    dentro: [-14.8, 7.7, -13.8, 0],
    fuera: [-14.6, 3.7, 7, 27, -3, -4],
    sale: [0.5, 0.78],
    oscila: -4,
    avanza: 0.04,
  },
  milo: {
    dentro: [13.8, 8.1, -13.8, 0],
    fuera: [13.9, 3.7, 7, 27, 4, 4],
    sale: [0.53, 0.81],
    oscila: 4,
    avanza: 0.06,
  },
  leche: {
    dentro: [-0.6, 1.6, -13.8, 0],
    fuera: [-0.6, 1.2, 4.2, 27, 0, 1],
    sale: [0.565, 0.84],
    oscila: 6,
  },
  electrolit: {
    dentro: [9, -4.1, -10, -30],
    fuera: [8.6, -4.4, 7.4, 27, 3, 4],
    sale: [0.6, 0.88],
  },
  klim: {
    dentro: [-11.5, -3, -9, 0],
    fuera: [-10.4, -3.7, 7.6, 28, -4, -3],
    sale: [0.625, 0.89],
    oscila: -4,
    avanza: 0.4,
  },
  bonyurt: {
    dentro: [17, -7.2, -7.5, 32],
    fuera: [16.7, -7.4, 9.2, 26, -8, 3],
    sale: [0.655, 0.91],
  },
  felix: {
    dentro: [-16.2, -8.5, -7, 0],
    fuera: [-16.7, -8.7, 8.6, 30, -5, -4],
    sale: [0.68, 0.93],
    oscila: -8,
  },
  protex: {
    dentro: [-0.7, -3.4, -2, 0],
    fuera: [-0.1, -6.2, 10.9, 28, 0, -2],
    sale: [0.7, 0.94],
    oscila: 2.5,
    vuela: -20,
  },
  colgate: {
    dentro: [0.4, -10.2, -2, 0],
    fuera: [0.4, -11.6, 14.8, 32, 0, -2],
    sale: [0.725, 0.98],
    oscila: 4,
    avanza: 0.6,
    arco: 3.4,
    vuela: 20,
  },
};

/** Lugar de un producto en el momento t. */
function producto(datos, t) {
  const { dentro, fuera, sale, oscila = 0, avanza = 0.12, arco = 0 } = datos;
  if (datos.vuela && t > 1) {
    // Lejos de la caja y sin taparse: solo sirve para hornear la luz que reciben en el aire
    return { x: datos.vuela, y: -70, z: 40, reclina: 32, gira: 0, ladea: 0 };
  }
  const x = tramo(t, ...sale);
  const sube = vaiven(x) * 0.6 + salida(x) * 0.4; // arranca con ganas y se asienta
  const corre = vaiven(tramo(x, avanza, 1));
  const cae = suave(tramo(x, 0.2, 1));
  const vuelta =
    oscila * Math.sin(Math.PI * vaiven(tramo(x, Math.max(0.1, avanza), 1)));
  return {
    x: mezcla(dentro[0], fuera[0], corre),
    y: mezcla(dentro[1], fuera[1], corre),
    z: mezcla(dentro[2], fuera[2], sube) + arco * Math.sin(Math.PI * x) ** 2,
    reclina: fuera[3] * cae,
    gira: mezcla(dentro[3], fuera[4], vaiven(tramo(x, 0.15, 1))) + vuelta,
    ladea: fuera[5] * cae - vuelta * 0.25,
  };
}

export function pose(t) {
  const { angulos } = poseCaja(t);
  const productos = {};
  for (const [nombre, datos] of Object.entries(PRODUCTOS)) {
    productos[nombre] = producto(datos, t);
  }
  return { angulos, productos };
}

/** Momentos en que se hornea la luz; la web interpola entre ellos. El último es ya sin los que vuelan. */
export const LUCES = [0, 0.15, 0.22, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.1];
