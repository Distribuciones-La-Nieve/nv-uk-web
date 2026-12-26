import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const alliesHtml = readFileSync(
  "apps/la-nieve/.next/server/app/aliados-comerciales.html",
  "utf8"
);
const homeHtml = readFileSync(
  "apps/la-nieve/.next/server/app/index.html",
  "utf8"
);

/** Las casas en el mismo orden de la portada y, en cada una, sus marcas. */
const expectedOrder = [
  "010",
  "006",
  "004",
  "003",
  "008",
  "002",
  "012",
  "011",
  "014",
  "061",
  "057",
  "060",
  "016",
  "021",
  "015",
  "018",
  "022",
  "017",
  "019",
  "023",
  "020",
  "electrolit",
  "035",
  "036",
  "039",
  "038",
  "037",
  "056",
  "054",
  "055",
  "043",
  "044",
  "046",
  "045",
  "047",
  "029",
  "028",
  "027",
];

function renderedImages(html) {
  return html.match(/<img\b[^>]*>/g) ?? [];
}

function extractedLogoId(imageTag) {
  return imageTag.match(/logo-(\d{3})\.webp/)?.[1];
}

/** El logo de Electrolit no salió del catálogo: su archivo lleva su nombre. */
function allyLogoId(imageTag) {
  return extractedLogoId(imageTag) ?? imageTag.match(/(electrolit)\.png/)?.[1];
}

const total = expectedOrder.length;
const renderedOrder = renderedImages(alliesHtml)
  .map(allyLogoId)
  .filter(Boolean);
const homeExtractedLogos = renderedImages(homeHtml).filter(extractedLogoId);
const allyLogoStages =
  alliesHtml.match(/<div[^>]*data-ally-logo-stage="true"[^>]*>/g) ?? [];

assert.deepEqual(
  renderedOrder,
  expectedOrder,
  `La página debe presentar las ${total} marcas en el orden editorial aprobado`
);

assert.doesNotMatch(
  alliesHtml,
  /Casa comercial|>\d+ marcas</,
  "La cuadrícula no debe repetir la casa comercial ni el conteo de marcas"
);

assert.equal(
  allyLogoStages.length,
  total,
  "Cada logo debe tener una zona visual independiente del texto"
);

// Todas las marcas pesan igual: `--share` es la raíz de la proporción del logo
// y con ella cada uno cubre la misma superficie, sea ancho o alto.
const shares = [...alliesHtml.matchAll(/--share:([\d.]+)/g)].map(([, n]) =>
  Number(n)
);
const ratios = [...alliesHtml.matchAll(/--ink-ratio:([\d.]+)/g)].map(([, n]) =>
  Number(n)
);
assert.equal(
  shares.length,
  total,
  "Cada logo debe declarar su parte de casilla"
);
assert.equal(ratios.length, total, "Cada logo debe usar sus medidas reales");
ratios.forEach((ratio, i) => {
  assert.ok(
    Math.abs(shares[i] ** 2 / ratio - 1) < 0.01,
    `El logo ${renderedOrder[i]} no cubre la misma superficie que los demás`
  );
});

assert.match(
  alliesHtml,
  /data-allies-logo-grid="true"/,
  "La cuadrícula debe usar la aparición progresiva exclusiva de aliados"
);
assert.equal(
  (alliesHtml.match(/data-ally-card="true"/g) ?? []).length,
  total,
  "Cada logo debe participar individualmente en la aparición progresiva"
);
assert.equal(
  homeExtractedLogos.length,
  0,
  "El catálogo extraído no debe renderizarse en el carrusel del inicio"
);

console.log("Aliados La Nieve: orden, tamaño parejo y aparición verificados.");
