// Coreografía de la caja: única fuente para la web y para Blender (exportar.mjs la muestrea a JSON).
// t va de 0 (cerrada, como en la foto) a 1 (abierta, con el contenido fuera). Ángulos en grados: 0 cerrada, 90 vertical, 180 abierta.
const limita = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const tramo = (t, a, b) => limita((t - a) / (b - a));
/** Arranca despacio (el cartón se resiste), acelera y se asienta con un rebote corto. */
function bisagra(x, final, exceso) {
  const s = x * x * x * (x * (x * 6 - 15) + 10);
  const rebote =
    Math.sin(tramo(x, 0.62, 1) * Math.PI) *
    exceso *
    (1 - tramo(x, 0.62, 1) * 0.35);
  return final * s + rebote;
}
const salida = (x) => 1 - (1 - x) ** 3;
const vaiven = (x) => x * x * (3 - 2 * x);

export const SOLAPAS = {
  solapa_frente: { de: 0.05, a: 0.34, final: 221, exceso: 7 },
  solapa_fondo: { de: 0.13, a: 0.42, final: 214, exceso: 7 },
  solapa_izq: { de: 0.33, a: 0.56, final: 207, exceso: 6 },
  solapa_der: { de: 0.39, a: 0.62, final: 211, exceso: 6 },
};

// Orden de salida: una ola que recorre la caja de izquierda a derecha y de atrás hacia adelante
const ORDEN = [3, 5, 7, 1.4, 4, 6, 0, 2, 5.5];
const ALZA = [0.252, 0.26, 0.25, 0.27, 0.284, 0.268, 0.286, 0.296, 0.282];

export function pose(t) {
  const angulos = {};
  for (const [n, s] of Object.entries(SOLAPAS))
    angulos[n] = bisagra(tramo(t, s.de, s.a), s.final, s.exceso);
  const paquetes = ORDEN.map((o, i) => {
    const x = tramo(t, 0.56 + o * 0.022, 0.8 + o * 0.022);
    const sube = vaiven(x) * 0.62 + salida(x) * 0.38;
    const abre = vaiven(tramo(t, 0.72 + o * 0.012, 1));
    return {
      sube: sube * ALZA[i],
      abre,
      giro: Math.sin(x * Math.PI) * (i % 2 ? 1 : -1) * 2.2,
    };
  });
  return { angulos, paquetes };
}
/** Momentos en que se hornea la luz; la web interpola entre ellos. */
export const LUCES = [
  0, 0.15, 0.2, 0.26, 0.34, 0.42, 0.52, 0.64, 0.76, 0.88, 1,
];
