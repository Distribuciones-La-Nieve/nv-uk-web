// El viaje de la crema dental y el jabón: dejan la caja y se posan en su lugar dentro de la pieza
// de Colgate-Palmolive, la primera de la vitrina de aliados.
import { Matrix4, Quaternion, Vector3 } from "three";
import { proyeccion } from "../camara.js";
import { limita, mezcla, RAD, suave } from "../recorrido.js";

/**
 * Los dos empaques, en orden de dibujo: la crema dental va delante del jabón.
 *
 * - `x`, `y`, `ancho`, `alto`: centro y tamaño de su frente en la pieza, en fracciones de la imagen.
 *   Si cambia la foto, cambia también el recorte de AlliesShowcase.module.css.
 * - `mide`: ancho, alto y fondo de verdad, en metros.
 * - `voltea`: grados que gira en el camino, para que se vea su volumen.
 */
const EMPAQUES = [
  {
    nombre: "protex",
    x: 0.57015,
    y: 0.59971,
    ancho: 0.23392,
    alto: 0.21504,
    mide: [0.106, 0.0668, 0.0318],
    voltea: 16,
  },
  {
    nombre: "colgate",
    x: 0.6062,
    y: 0.7771,
    ancho: 0.3387,
    alto: 0.10693,
    mide: [0.1961, 0.0435, 0.035],
    voltea: -12,
  },
];
const CREMA = EMPAQUES[1];
/** Distancia a la que parece tomada la foto de la pieza, en metros. */
const LEJOS = 1.6;
/** Altura de la pantalla a la que la pieza recoge los empaques. */
const ENCUENTRO = 0.8;
/** Cuánto antes empieza a recogerlos: así no arrancan de golpe. */
const SUAVIZA = 0.08;

/** El menor de los dos, sin esquina donde se cruzan. */
function menor(a, b, borde) {
  const h = limita(0.5 + (b - a) / (2 * borde));
  return mezcla(b, a, h) - borde * h * (1 - h);
}

/**
 * Cuánto llevan del viaje, de 0 a 1, según lo que ha subido la página desde el final de la historia.
 *
 * @param {{ subio: number, pieza: { x: number, y: number, ancho: number, alto: number } }} llegada
 *   `pieza` es el lugar de la imagen completa en la pantalla.
 * @param {number} visible Alto de la pantalla.
 */
export function avance({ subio, pieza }, visible) {
  if (subio <= 0) return 0;
  const alPrincipio = pieza.y + CREMA.y * pieza.alto + subio;
  return limita(subio / Math.max(1, alPrincipio - ENCUENTRO * visible));
}

const DE_FRENTE = new Quaternion();
const VERTICAL = new Vector3(0, 1, 0);
const vista = new Matrix4();
const lente = new Matrix4();
const centro = new Vector3();
const giro = new Quaternion();
const vuelta = new Quaternion();
const nada = new Vector3();

/** Matriz completa de un empaque en vuelo: parte de como se ve en la caja y termina como en la foto. */
function ubica(empaque, orden, nodo, { k, cx, cy, f, pieza, visible }, w, h) {
  const { mide, voltea } = empaque;
  const pasa = suave(k);

  // En la caja: lugar, tamaño y giro de su frente para la cámara de la historia
  vista.copy(nodo.enCamara).decompose(nada, giro, nada);
  centro.set(0, mide[1] / 2, mide[2] / 2).applyMatrix4(nodo.enCamara);
  const lejos = 1 / mezcla(-1 / centro.z, 1 / LEJOS, pasa);
  const sesgoX = (centro.x / -centro.z) * (1 - pasa);
  const sesgoY = (centro.y / -centro.z) * (1 - pasa);
  const caja = {
    x: cx + (f * centro.x) / -centro.z,
    y: cy - (f * centro.y) / -centro.z,
    escala: f / -centro.z,
  };

  // En la pieza: flota hasta que ella sube a su altura y lo recoge
  const destino = pieza.y + empaque.y * pieza.alto;
  const encuentro = ENCUENTRO * visible + (empaque.y - CREMA.y) * pieza.alto;
  const borde = SUAVIZA * visible;
  const x = mezcla(caja.x, pieza.x + empaque.x * pieza.ancho, pasa);
  const flota = mezcla(caja.y, encuentro + borde, pasa);
  const y = menor(flota, destino, borde);
  const final = (empaque.ancho * pieza.ancho) / mide[0];
  const escala = Math.exp(mezcla(Math.log(caja.escala), Math.log(final), pasa));
  // El alto se ajusta al de la foto, que no guarda del todo las proporciones reales
  const estira = (empaque.alto * pieza.alto) / (final * mide[1]);

  giro.slerp(DE_FRENTE, pasa);
  const grados = voltea * Math.sin(Math.PI * pasa);
  giro.multiply(vuelta.setFromAxisAngle(VERTICAL, grados * RAD));
  vista.makeRotationFromQuaternion(giro);
  // Lejos del centro de la cámara un objeto se ve algo de lado: eso se pierde al llegar
  const v = vista.elements;
  for (let i = 0; i < 12; i += 4) {
    v[i] += sesgoX * v[i + 2];
    v[i + 1] += sesgoY * v[i + 2];
  }
  for (let i = 4; i < 7; i += 1) v[i] *= mezcla(1, estira, pasa);
  vista.setPosition(0, 0, -lejos);
  vista.multiply(
    (nodo.alCentro ??= new Matrix4().makeTranslation(
      0,
      -mide[1] / 2,
      -mide[2] / 2
    ))
  );

  proyeccion(w, h, escala * lejos, x, y, lejos - 0.4, lejos + 0.4, lente);
  // Siempre delante de la caja, cada uno en su propia franja de profundidad
  const p = lente.elements;
  for (let i = 0; i < 16; i += 4) {
    p[i + 2] = p[i + 2] * 0.02 - p[i + 3] * (0.93 + 0.05 * orden);
  }
  return lente.multiply(vista).multiply(nodo.malla.matrix);
}

/** Pone los empaques donde van. `vuelo` es null mientras siguen en la caja. */
export function vuela(nodos, vuelo, camara, w, h) {
  EMPAQUES.forEach((empaque, orden) => {
    const nodo = nodos[empaque.nombre];
    const { uniforms } = nodo.malla.material;
    uniforms.uVuela.value = vuelo ? 1 : 0;
    uniforms.uPieza.value = vuelo ? suave(limita((vuelo.k - 0.45) / 0.5)) : 0;
    if (!vuelo) return;
    nodo.enCamara ??= new Matrix4();
    nodo.enCamara.multiplyMatrices(
      camara.matrixWorldInverse,
      nodo.o.matrixWorld
    );
    uniforms.uLente.value.copy(ubica(empaque, orden, nodo, vuelo, w, h));
  });
}
