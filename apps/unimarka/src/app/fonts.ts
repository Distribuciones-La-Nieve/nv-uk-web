import localFont from "next/font/local";

/**
 * El manual de Unimarka usa HP Simplified, una fuente propiedad de HP. Signika
 * Negative es la alternativa libre más parecida a la muestra del manual y se
 * sirve desde el propio sitio con licencia SIL Open Font (`fonts/OFL.txt`).
 */
const brand = localFont({
  src: "./fonts/signika-negative-latin.woff2",
  weight: "300 700",
  variable: "--font-brand-text",
  display: "swap",
});

export const brandFontVariables = brand.variable;
