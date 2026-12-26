// Aligera el modelo que exporta Blender: le pone nombre a cada material, quita las normales que no se usan y comprime.
import { readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { dedup, meshopt, prune, quantize } from "@gltf-transform/functions";
import { MeshoptDecoder, MeshoptEncoder } from "meshoptimizer";
import { agregaEnvases } from "./productos/mallas.mjs";

const ruta = (texto) => fileURLToPath(new URL(texto, import.meta.url));
const conProductos = process.env.CAJA === "productos";
const carpeta = conProductos ? "productos/" : "";
const TRABAJO = ruta(`../out/${carpeta}`);
const DESTINO = ruta(
  `../../../apps/la-nieve/public/box-story/${carpeta}caja.glb`
);
const { blancos, ...extras } = JSON.parse(
  readFileSync(`${TRABAJO}caja.json`, "utf8")
);

await MeshoptEncoder.ready;
await MeshoptDecoder.ready;
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({
    "meshopt.encoder": MeshoptEncoder,
    "meshopt.decoder": MeshoptDecoder,
  });
const documento = await io.read(`${TRABAJO}caja.glb`);
const materiales = {};
const material = (nombre) =>
  (materiales[nombre] ??= documento.createMaterial(nombre));

/** Blender exporta sin materiales: se deducen del nombre de la pieza y, en el frente, de su posición. */
function tipo(nombre, parte) {
  if (nombre.startsWith("cinta")) return "cinta";
  if (nombre.startsWith("suelo")) return "suelo";
  if (nombre.startsWith("paquete")) {
    return blancos.includes(nombre.slice(-2))
      ? "paquete_blanco"
      : "paquete_kraft";
  }
  if (nombre.endsWith("_canto")) return "canto";
  if (nombre.endsWith("_int")) return "kraft_int";
  const posicion = parte.getAttribute("POSITION");
  const [menor, mayor] = [posicion.getMin([]), posicion.getMax([])];
  const frente =
    nombre === "cuerpo_ext" && menor[2] > 0.1 && mayor[2] - menor[2] < 0.03;
  return frente ? "kraft_frente" : "kraft";
}

for (const malla of documento.getRoot().listMeshes()) {
  for (const parte of malla.listPrimitives()) {
    const nombre = tipo(malla.getName(), parte);
    parte.setMaterial(material(nombre));
    if (nombre !== "cinta") parte.setAttribute("NORMAL", null);
  }
}

if (conProductos) {
  await agregaEnvases(documento, `${TRABAJO}productos.bin`);
  // Las luces del estudio viajan con el modelo: la web calcula con ellas los brillos
  documento.getRoot().listScenes()[0].setExtras(extras);
}

await documento.transform(
  dedup({ keepUniqueNames: true }),
  quantize({
    quantizePosition: 14,
    quantizeTexcoord: 14,
    quantizeColor: 8,
    quantizeNormal: conProductos ? 12 : 8,
    quantizationVolume: "mesh",
  }),
  prune({ keepAttributes: true }),
  meshopt({
    encoder: MeshoptEncoder,
    level: "high",
    quantizePosition: 14,
    quantizeTexcoord: 14,
    ...(conProductos && { quantizeNormal: 12 }),
  })
);
await io.write(DESTINO, documento);
console.log("caja.glb", Math.round(statSync(DESTINO).size / 1024), "KB");
