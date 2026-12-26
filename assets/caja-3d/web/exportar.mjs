// Pasa la coreografía a JSON para que Blender use exactamente la misma que la web.
import { mkdirSync, writeFileSync } from "node:fs";
const { CAJA } = process.env;
const { LUCES, pose } = await import(
  CAJA === "productos" ? "./productos/coreografia.js" : "./coreografia.js"
);
const SALIDA = CAJA === "productos" ? "../out/productos/" : "../out/";

const PASOS = 200;
const poses = {};
for (let i = 0; i <= PASOS; i += 1) {
  poses[(i / PASOS).toFixed(3)] = pose(i / PASOS);
}
for (const luz of LUCES) poses[luz.toFixed(3)] = pose(luz);

mkdirSync(new URL(SALIDA, import.meta.url), { recursive: true });
writeFileSync(
  new URL(`${SALIDA}coreografia.json`, import.meta.url),
  JSON.stringify({ luces: LUCES, poses })
);
console.log("poses", Object.keys(poses).length);
