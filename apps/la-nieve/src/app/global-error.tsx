"use client";

import { ErrorPage } from "@corporativo/site-kit/scenes";
import "@corporativo/site-kit/styles.css";
import { brandFontVariables } from "./fonts";

/**
 * El último recurso: lo que falla es el encabezado, el menú o el pie. Reemplaza el
 * documento entero, así que trae su propia marca.
 */
export default function GlobalError() {
  return (
    <html lang="es" className={`brand-la-nieve ${brandFontVariables}`}>
      <body>
        <title>La Nieve</title>
        <ErrorPage />
      </body>
    </html>
  );
}
