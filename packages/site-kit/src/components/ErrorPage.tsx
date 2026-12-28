"use client";

import { ACTION_CLASS } from "../lib/actionClass";

/**
 * Lo que se ve si una página falla mientras se dibuja. Reemplaza el aviso de Next,
 * que es blanco y en inglés. El encabezado y el pie siguen en su lugar.
 */
export function ErrorPage() {
  return (
    <section
      aria-labelledby="error-title"
      className="mx-auto flex min-h-[80svh] max-w-4xl flex-col items-center justify-center px-gutter pb-12 pt-[calc(var(--header-height)+2rem)] text-center"
    >
      <h1 id="error-title" className="page-title">
        Esta página no cargó bien
      </h1>
      <p className="mt-5 max-w-xl text-pretty text-lg leading-relaxed text-muted-foreground">
        Vuelve a cargarla. Si sigue igual, inténtalo más tarde.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-2">
        <button
          type="button"
          onClick={() => window.location.reload()}
          className={ACTION_CLASS}
        >
          Volver a cargar
        </button>
        {/* Sin `Link`: puede que lo que falló sea justo la navegación de Next */}
        <a
          href="/"
          className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4"
        >
          Ir al inicio
        </a>
      </div>
    </section>
  );
}
