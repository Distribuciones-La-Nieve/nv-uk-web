// Lo que lleva la caja de hoy: nueve cajas de cartón con el logotipo de un aliado en la tapa.
import { Quaternion, Vector2, Vector3 } from "three";
import { LUCES, pose } from "./coreografia.js";
import { mapa } from "./mapa.js";

const Y = new Vector3(0, 1, 0);
const giro = new Quaternion();

/**
 * Un contenido le dice a la escena qué nodos del modelo son suyos, qué texturas
 * trae, cómo se pinta cada malla y dónde va cada pieza. La escena pone lo demás:
 * la caja, la foto, la luz horneada y la cámara.
 */
export const PAQUETES = {
  LUCES,
  pose,
  nodos: "paquete_\\d\\d",
  texturas: (base, aniso) => ({
    uTapas: mapa(`${base}/tapas.webp`, { srgb: true, mip: true, aniso }),
  }),
  material(_, nodo) {
    const i = nodo?.startsWith("paquete") ? Number(nodo.slice(-2)) - 1 : 0;
    return {
      uniforms: { uTapa: { value: new Vector2(i % 3, Math.floor(i / 3)) } },
    };
  },
  coloca(nodos, { paquetes }, { t }) {
    paquetes.forEach((k, i) => {
      const d = nodos[`paquete_${String(i + 1).padStart(2, "0")}`];
      d.o.position.set(
        d.p.x * (1 + 0.2 * k.abre),
        d.p.y + k.sube,
        d.p.z * (1 + 0.24 * k.abre)
      );
      d.o.quaternion
        .copy(d.q)
        .multiply(giro.setFromAxisAngle(Y, (k.giro * Math.PI) / 180));
      d.o.visible = t > 0.045;
    });
  },
};
