import localFont from "next/font/local";

/**
 * Tipografías del manual de identidad de La Nieve (2017): Roboto Condensed para
 * titulares y Roboto para texto. Se sirven desde el propio sitio, con licencia
 * SIL Open Font (`fonts/OFL.txt`), para que el despliegue no dependa de Google.
 */
const text = localFont({
  src: "./fonts/roboto-latin.woff2",
  weight: "100 900",
  variable: "--font-brand-text",
  display: "swap",
});

const display = localFont({
  src: "./fonts/roboto-condensed-latin.woff2",
  weight: "100 900",
  variable: "--font-brand-display",
  display: "swap",
});

export const brandFontVariables = `${text.variable} ${display.variable}`;
