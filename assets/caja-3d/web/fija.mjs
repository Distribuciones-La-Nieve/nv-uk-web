// Imágenes fijas de la caja, con el fondo transparente: como está en la foto, cerrada y abierta.
// Con ellas la historia se dibuja en plano mientras llega el 3D. La abierta es también para quien navega sin animaciones.
// Con CAJA=productos salen las tres; sin él, solo la abierta de los cartones: las otras dos son iguales en ambas versiones.
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { chromium } from "playwright-core";
import sharp from "sharp";
import { FOTO } from "./camara.js";

const PUBLICO = fileURLToPath(
  new URL("../../../apps/la-nieve/public/box-story/", import.meta.url)
);
const DESTINO = process.env.DESTINO ?? PUBLICO;
const conProductos = process.env.CAJA === "productos";
/** Píxeles en los que la sombra del piso se desvanece antes del borde. */
const DESVANECE = 110;
const GRADOS = Math.PI / 180;
/**
 * Desde dónde se mira, en grados y metros. `frente` es la parte del ancho de la imagen que ocuparían
 * 45 cm, el frente de la caja: con ella `boxGeometry.ts` pone la imagen donde el 3D dibujaría la caja.
 */
// El último encuadre de la historia; el de celular, que es donde más se ve.
const ABIERTA = {
  archivo: conProductos ? "productos/caja-abierta.webp" : "caja-abierta.webp",
  ancho: 720,
  alto: 600,
  t: 1,
  logo: 1,
  frente: conProductos ? 0.5375 : 0.55,
  centro: 0.5,
  cam: conProductos
    ? { giro: 1, alto: 60, dist: 2, mira: 0.17 }
    : { giro: 4, alto: 70, dist: 2, mira: 0.17 },
};
// El primer encuadre de la historia, entre la toma de computador (15°) y la de celular (16°).
const CERRADA = {
  archivo: "caja-cerrada.webp",
  ancho: 720,
  alto: 580,
  t: 0.13,
  logo: 0.377,
  frente: 0.64,
  centro: 0.5,
  cam: { giro: 30, alto: 15.5, dist: 2.9, mira: 0 },
};
// La toma de la fotografía: al pasar la ola, la caja queda donde estaba en la foto.
const EN_LA_FOTO = {
  archivo: "caja-en-la-foto.webp",
  ancho: 720,
  alto: 460,
  t: 0,
  logo: 0,
  frente: 0.6,
  centro: 0.5,
  cam: {
    ...FOTO,
    giro: FOTO.giro / GRADOS,
    alto: FOTO.alto / GRADOS,
    mira: 0,
  },
};
const VISTAS = conProductos ? [ABIERTA, CERRADA, EN_LA_FOTO] : [ABIERTA];

const { outputFiles } = await build({
  stdin: {
    contents: `export { creaEscena } from "./escena.js";
      export { PRODUCTOS_EN_CAJA } from "./productos/contenido.js";`,
    resolveDir: fileURLToPath(new URL(".", import.meta.url)),
  },
  bundle: true,
  format: "esm",
  minify: true,
  target: "es2022",
  write: false,
});
const PAGINA = `<!doctype html>
<style>
  html, body { margin: 0; background: transparent; }
  canvas { display: block; }
</style>
<canvas></canvas>
<script type="module">
  import { creaEscena, PRODUCTOS_EN_CAJA } from "/escena.js";
  const lienzo = document.querySelector("canvas");
  const escena = await (${conProductos}
    ? creaEscena(lienzo, "/productos", { comun: "", contenido: PRODUCTOS_EN_CAJA })
    : creaEscena(lienzo, ""));
  const grados = ${GRADOS};
  window.dibuja = ({ ancho, alto, t, logo, frente, centro, cam }) => {
    const { dist, alabeo = 0, tx = 0, tz = 0 } = cam;
    const f = ((frente * ancho) / 0.45) * dist;
    lienzo.style.cssText = \`width: \${ancho}px; height: \${alto}px\`;
    escena.tamano(ancho, alto, 2);
    escena.dibuja({
      t,
      foto: 0,
      logo,
      f,
      cx: ancho / 2 - (f * tx) / dist,
      cy: alto * centro + (f * tz) / dist,
      cam: { giro: cam.giro * grados, alto: cam.alto * grados, alabeo, tx, tz, dist, mira: [0, 0, cam.mira] },
    });
  };
  window.listo = true;
</script>`;

const servidor = createServer(async (pide, responde) => {
  const { pathname } = new URL(pide.url, "http://localhost");
  if (pathname === "/") {
    responde.setHeader("content-type", "text/html").end(PAGINA);
  } else if (pathname === "/escena.js") {
    responde.setHeader("content-type", "text/javascript");
    responde.end(outputFiles[0].contents);
  } else {
    try {
      responde.end(await readFile(join(PUBLICO, normalize(pathname))));
    } catch {
      responde.writeHead(404).end();
    }
  }
});
await new Promise((sigue) => servidor.listen(0, "127.0.0.1", sigue));

const navegador = await chromium.launch({
  channel: process.env.NAVEGADOR ?? "msedge",
});
const pagina = await navegador.newPage({ deviceScaleFactor: 2 });
await pagina.goto(`http://127.0.0.1:${servidor.address().port}/`);
await pagina.waitForFunction("window.listo", null, { timeout: 30_000 });

for (const vista of VISTAS) {
  await pagina.setViewportSize({ width: vista.ancho, height: vista.alto });
  await pagina.evaluate((v) => window.dibuja(v), vista);
  const captura = await pagina.screenshot({ omitBackground: true });
  const { data, info } = await sharp(captura)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  for (let y = 0; y < info.height; y += 1) {
    for (let x = 0; x < info.width; x += 1) {
      const alfa = (y * info.width + x) * 4 + 3;
      if (data[alfa] >= 235) continue; // la caja no se toca
      const borde = Math.min(x, y, info.width - 1 - x, info.height - 1 - y);
      const k = Math.min(1, borde / DESVANECE);
      data[alfa] = Math.round(data[alfa] * k * k * (3 - 2 * k));
    }
  }
  const { size } = await sharp(data, { raw: info })
    .webp({ quality: 84, alphaQuality: 88, effort: 6 })
    .toFile(join(DESTINO, vista.archivo));
  console.log(vista.archivo, Math.round(size / 1024), "KB");
}
await navegador.close();
servidor.close();
