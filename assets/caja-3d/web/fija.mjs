// Imágenes de la caja, con el fondo transparente. Con ellas la historia se dibuja en plano mientras llega el 3D:
// - nítidas, como está en la foto y abierta. La abierta es también para quien navega sin animaciones.
// - livianas, los pasos de la apertura: solo se ven mientras la caja se mueve.
// Con CAJA=productos salen las de los productos; sin él, las de los cartones. La de la foto es la misma en las dos.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { chromium } from "playwright-core";
import sharp from "sharp";
import { FOTO } from "./camara.js";
import { cuadro, TRAMOS } from "./recorrido.js";

const PUBLICO = fileURLToPath(
  new URL("../../../apps/la-nieve/public/box-story/", import.meta.url)
);
const DESTINO = process.env.DESTINO ?? PUBLICO;
const conProductos = process.env.CAJA === "productos";
const carpeta = conProductos ? "productos/" : "";
const { ENCUADRES } = await import(`./${carpeta}encuadres.js`);
/** Lo que la página necesita saber de los pasos: en qué momento es cada uno y por dónde va la caja. */
const DATOS =
  process.env.DATOS ??
  fileURLToPath(
    new URL(
      `../../../apps/la-nieve/src/components/${conProductos ? "product" : "carton"}BoxFrames.json`,
      import.meta.url
    )
  );
/** Píxeles en los que la sombra del piso se desvanece antes del borde. */
const DESVANECE = 110;
const GRADOS = Math.PI / 180;

const pantalla = { x: 0, y: 0, w: 1440, h: 780 };
/** La cámara de la historia en un momento de la apertura, en grados y metros. */
const camaraEn = (t) => {
  const [de, a] = TRAMOS.abre;
  const { cam, logo } = cuadro(
    {
      ancho: pantalla.w,
      alto: pantalla.h,
      visible: pantalla.h,
      disposicion: "lado",
      hueco: pantalla,
      encuadre: [0.5, 0.5],
      encuadres: ENCUADRES.lado,
    },
    { x: 0, y: 0 },
    1,
    de + (a - de) * t,
    [0, 0, pantalla.w, pantalla.h]
  );
  return {
    t,
    logo,
    cam: {
      ...cam,
      giro: cam.giro / GRADOS,
      alto: cam.alto / GRADOS,
      mira: cam.mira[2],
    },
  };
};

/**
 * `frente` es la parte del ancho de la imagen que ocuparían 45 cm, el frente de la caja: con ella
 * `boxGeometry.ts` pone la imagen donde el 3D dibujaría la caja.
 */
const PASO = {
  ancho: 720,
  alto: 600,
  frente: conProductos ? 0.5375 : 0.55,
  centro: 0.5,
};
const ABIERTA = {
  ...PASO,
  ...camaraEn(1),
  archivo: `${carpeta}caja-abierta.webp`,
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
const FIJAS = conProductos ? [ABIERTA, EN_LA_FOTO] : [ABIERTA];

/**
 * Los momentos de la apertura, de 0 a 1. Van más juntos donde giran las solapas, que son lo que más se
 * mueve. `BoxStory.tsx` cuenta con que no haya más de 0,1 entre uno y otro.
 */
const PASOS = [
  0.04, 0.08, 0.12, 0.15, 0.18, 0.21, 0.24, 0.27, 0.3, 0.34, 0.38, 0.42, 0.45,
  0.48, 0.51, 0.54, 0.58, 0.62, 0.66, 0.71, 0.76, 0.82, 0.9, 1,
];
const nombre = (t) => String(Math.round(t * 100)).padStart(3, "0");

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

/** Una vista de la caja, al doble de su tamaño y sin cortes en la sombra. */
async function retrata(vista) {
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
  return sharp(data, { raw: info });
}
const kb = (bytes) => `${Math.round(bytes / 1024)} KB`;

for (const vista of FIJAS) {
  const { size } = await (
    await retrata(vista)
  )
    .webp({ quality: 84, alphaQuality: 88, effort: 6 })
    .toFile(join(DESTINO, vista.archivo));
  console.log(vista.archivo, kb(size));
}

await mkdir(join(DESTINO, carpeta, "apertura"), { recursive: true });
// Las tomas salen de a una; convertirlas, que es lo que tarda, va en paralelo
const pasos = [];
for (const t of PASOS) {
  const imagen = await retrata({ ...PASO, ...camaraEn(t) });
  pasos.push(
    imagen
      .resize(PASO.ancho)
      .avif({ quality: 45, effort: 6 })
      .toFile(join(DESTINO, carpeta, `apertura/${nombre(t)}.avif`))
  );
}
const peso = (await Promise.all(pasos)).reduce((suma, p) => suma + p.size, 0);
console.log(`${carpeta}apertura/ (${PASOS.length} pasos)`, kb(peso));

await writeFile(
  DATOS,
  `${JSON.stringify(
    {
      width: PASO.ancho,
      height: PASO.alto,
      front: PASO.frente,
      frames: PASOS.map((t) => ({
        src: `/box-story/${carpeta}apertura/${nombre(t)}.avif`,
        at: t,
      })),
      path: {
        side: ENCUADRES.lado.map(({ t, a, x, y }) => ({
          at: t,
          size: a,
          x,
          y,
        })),
        stack: ENCUADRES.pila.map(({ t, a, x, y, sobre, bajo }) => ({
          at: t,
          size: a,
          x,
          y,
          above: sobre,
          below: bajo,
        })),
      },
    },
    null,
    2
  )}\n`
);
await navegador.close();
servidor.close();
