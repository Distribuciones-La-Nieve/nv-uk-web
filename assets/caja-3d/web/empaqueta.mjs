// Junta la historia con three.js en el archivo que carga el sitio: public/box-story/historia.js
// Con CAJA=productos, la de los productos: public/box-story/productos/historia.js
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { brotliCompressSync } from "node:zlib";
import { build } from "esbuild";

const carpeta = process.env.CAJA === "productos" ? "productos/" : "";
const DESTINO =
  process.env.DESTINO ??
  fileURLToPath(
    new URL(
      `../../../apps/la-nieve/public/box-story/${carpeta}historia.js`,
      import.meta.url
    )
  );
const { version } = JSON.parse(
  readFileSync(
    new URL("./node_modules/three/package.json", import.meta.url),
    "utf8"
  )
);

await build({
  entryPoints: [
    fileURLToPath(new URL(`./${carpeta}historia.js`, import.meta.url)),
  ],
  outfile: DESTINO,
  bundle: true,
  format: "esm",
  minify: true,
  target: "es2022",
  legalComments: "none",
  define: { "process.env.NODE_ENV": '"production"' },
  banner: {
    js: `/* eslint-disable -- archivo generado. Incluye three.js r${version.split(".")[1]}, licencia MIT: https://threejs.org/license */`,
  },
});

const archivo = readFileSync(DESTINO);
const kb = (bytes) => `${(bytes / 1024).toFixed(1)} KB`;
console.log(
  `${carpeta}historia.js ${kb(archivo.length)}, ${kb(brotliCompressSync(archivo).length)} comprimido`
);
