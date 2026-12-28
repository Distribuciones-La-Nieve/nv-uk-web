// Traduce el avance del scroll en foto, ola azul y cámara. Lo comparten las historias de la caja.
import { FOTO } from "./camara.js";

export const limita = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const tramo = (x, a, b) => limita((x - a) / (b - a));
export const suave = (x) => x * x * x * (x * (x * 6 - 15) + 10);
export const mezcla = (a, b, k) => a + (b - a) * k;
export const RAD = Math.PI / 180;

/** Tramos del recorrido (b va de 0 a 1 después de que se retira la portada). */
export const TRAMOS = {
  acerca: [0, 0.2],
  ola: [0.1, 0.31],
  abre: [0.27, 0.93],
};

/** Junta la cámara de cada momento con el lugar de la caja en la pantalla. */
export const encuadra = (camara, lugares) =>
  camara.map((toma, i) => ({ ...toma, ...lugares[i] }));

/** Ancho en que se mide la caja: en pila, el de la pantalla, salvo que sea muy baja. */
const anchoUtil = (disposicion, w, v) =>
  disposicion === "lado" ? Math.min(w * 0.6, v * 0.96) : Math.min(w, v * 0.72);

/** Aire, en píxeles, entre la caja y el texto, y entre la caja y el borde de abajo. */
const AIRE = { texto: 16, borde: 20 };

/** En pila la caja usa el espacio que deja el texto: primero baja y, si no alcanza, se encoge hasta la mitad. */
export function acomoda({ ancho, visible, textos = [] }, encuadres) {
  const util = anchoUtil("pila", ancho, visible);
  const fondo = visible - AIRE.borde;
  return encuadres.map((e) => {
    const topes = textos
      .map((texto, i) => ({ y: texto + AIRE.texto, sobre: e.sobre[i] }))
      .filter((tope) => tope.sobre);
    const natural = e.a * util;
    const cabe = Math.min(
      natural,
      ...topes.map((tope) => (fondo - tope.y) / (tope.sobre + e.bajo))
    );
    const caja = Math.max(natural / 2, cabe);
    return {
      ...e,
      a: caja / util,
      y:
        Math.max(
          e.y * visible,
          ...topes.map((tope) => tope.y + tope.sobre * caja)
        ) / visible,
    };
  });
}

/** Interpolación cúbica monótona (Fritsch-Carlson): la cámara nunca se pasa ni frena entre encuadres. */
function curva(xs, ys, x) {
  const n = xs.length;
  if (x <= xs[0]) return ys[0];
  if (x >= xs[n - 1]) return ys[n - 1];
  const d = xs.slice(1).map((v, i) => (ys[i + 1] - ys[i]) / (v - xs[i]));
  const m = ys.map((_, i) =>
    i === 0 || i === n - 1
      ? 0
      : d[i - 1] * d[i] <= 0
        ? 0
        : (3 * (xs[i + 1] - xs[i - 1])) /
          ((2 * xs[i + 1] - xs[i] - xs[i - 1]) / d[i - 1] +
            (xs[i + 1] + xs[i] - 2 * xs[i - 1]) / d[i])
  );
  let i = 0;
  while (x > xs[i + 1]) i += 1;
  const h = xs[i + 1] - xs[i];
  const u = (x - xs[i]) / h;
  return (
    (1 + 2 * u) * (1 - u) ** 2 * ys[i] +
    u * (1 - u) ** 2 * h * m[i] +
    u * u * (3 - 2 * u) * ys[i + 1] +
    u * u * (u - 1) * h * m[i + 1]
  );
}

// Centro de la caja en la foto, en píxeles de la foto
const CAJA_X = FOTO.lado / 2 + (FOTO.f * FOTO.tx) / FOTO.dist;
const CAJA_Y = FOTO.lado / 2 - (FOTO.f * FOTO.tz) / FOTO.dist;
const CAJA_ANCHO = 510;

/** Resolución del lienzo: la de la pantalla, sin pasar de 2 ni de 2,6 millones de píxeles. */
export function densidad(ancho, alto) {
  const dpr = Math.min(
    window.devicePixelRatio || 1,
    2,
    Math.sqrt(2.6e6 / (ancho * alto))
  );
  return Math.max(1, dpr);
}

/**
 * Lo que la escena necesita para dibujar un momento.
 *
 * - `a`: retiro del azul de la portada (0–1).
 * - `b`: resto de la historia (0–1).
 * - `ventana`: parte de la pantalla donde se ve la foto; la da la portada, que es quien la destapa.
 * - `toma`: avance con que se ve abierta la caja, si no es `b`. Su lugar en la pantalla no cambia.
 */
export function cuadro(medidas, puntero, a, b, ventana, toma = b) {
  const {
    ancho: w,
    alto: h,
    visible: v,
    encuadre,
    encuadres,
    disposicion,
    hueco,
  } = medidas;
  const lado = disposicion === "lado";

  // --- la foto crece desde su lugar en la portada hasta llenar la pantalla y la cámara se acerca a la caja.
  // Tamaño y posición avanzan a la par: así la foto siempre cubre la ventana y nunca frena de golpe.
  const crece = suave(limita((a - 0.02) / (lado ? 0.56 : 0.8))); // por delante del azul, que se retira más despacio
  const acerca = suave(tramo(b, ...TRAMOS.acerca));
  const cubre = (s, x, y) => ({
    s,
    ox: limita(x - CAJA_X * s, w - FOTO.lado * s, 0),
    oy: limita(y - CAJA_Y * s, h - FOTO.lado * s, 0),
  });
  const s0 = Math.max(hueco.w, hueco.h) / FOTO.lado;
  const s1 = Math.max(w, h) / FOTO.lado;
  const anchoCaja = lado ? Math.min(w * 0.56, v * 0.98) : w * 0.94;
  const e0 = {
    s: s0,
    ox: hueco.x + (hueco.w - FOTO.lado * s0) * encuadre[0],
    oy: hueco.y + (hueco.h - FOTO.lado * s0) * encuadre[1],
  };
  const e1 = cubre(s1, w * (lado ? 0.52 : 0.5), v * (lado ? 0.62 : 0.6));
  const e2 = cubre(
    Math.max(s1 * 1.02, anchoCaja / CAJA_ANCHO),
    w * (lado ? 0.54 : 0.5),
    v * (lado ? 0.56 : 0.58)
  );
  const [s, ox, oy] = ["s", "ox", "oy"].map((k) =>
    mezcla(mezcla(e0[k], e1[k], crece), e2[k], acerca)
  );
  const lados = FOTO.lado * s;
  const rect = [
    Math.max(ventana[0], ox),
    Math.max(ventana[1], oy),
    Math.min(ventana[2], ox + lados),
    Math.min(ventana[3], oy + lados),
  ];

  // --- la ola azul de la portada vuelve y se lleva la foto; la caja se queda
  const ola = tramo(b, ...TRAMOS.ola);
  const frente = mezcla(
    lado ? -0.72 : -0.62,
    lado ? 0.78 : 0.98,
    ola < 0.5 ? 2 * ola * ola : 1 - 2 * (1 - ola) ** 2
  );

  // --- cámara: parte de la foto y recorre los encuadres
  const t = tramo(toma, ...TRAMOS.abre);
  const lugar = tramo(b, ...TRAMOS.abre);
  const c0 = {
    t: 0,
    giro: FOTO.giro / RAD,
    alto: FOTO.alto / RAD,
    dist: FOTO.dist,
    a: 0,
    x: (ox + CAJA_X * s) / w,
    y: (oy + CAJA_Y * s) / v,
    z: 0,
  };
  const amp0 = (FOTO.f * s) / FOTO.dist; // píxeles por metro a la distancia de la caja
  const util = anchoUtil(disposicion, w, v);
  c0.a = (amp0 * 0.45) / util;
  const E = [c0, ...encuadres];
  const xs = E.map((e) => e.t);
  const en = (k, x = t) =>
    curva(
      xs,
      E.map((e) => e[k]),
      x
    );
  const suelta = suave(tramo(t, 0, 0.16));
  const dist = en("dist");
  const f = ((en("a", lugar) * util) / 0.45) * dist;
  const ex = (FOTO.tx / FOTO.dist) * (1 - suelta);
  const ez = (FOTO.tz / FOTO.dist) * (1 - suelta);
  return {
    t,
    logo: suave(tramo(t, 0, 0.3)),
    ola,
    foto: ola < 1 ? 1 : 0,
    marco: { rect, s, ox, oy, frente, lado },
    f,
    cx: en("x", lugar) * w - f * ex,
    cy: en("y", lugar) * v + f * ez,
    cam: {
      giro: (en("giro") + puntero.x * 2.2 * suelta) * RAD,
      alto: (en("alto") - puntero.y * 1.6 * suelta) * RAD,
      alabeo: FOTO.alabeo * (1 - suelta),
      tx: ex * dist,
      dist,
      tz: ez * dist,
      mira: [0, 0, en("z")],
    },
  };
}
