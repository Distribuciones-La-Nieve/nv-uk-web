import type { SitePageCopy } from "../config/types";

/**
 * Apertura de las páginas interiores. En pantallas anchas el título va a la
 * izquierda y la descripción a la derecha, sobre la misma línea de base; en las
 * demás, uno debajo del otro.
 */
export function PageIntro({ copy }: { copy: SitePageCopy }) {
  return (
    <header className="relative overflow-hidden border-b border-border bg-muted/30 pb-10 pt-[calc(var(--header-height)+clamp(1.75rem,7svh,4.5rem))] sm:pb-14">
      <div
        className="mesh-gradient absolute inset-0 opacity-80"
        aria-hidden="true"
      />
      <div className="relative mx-auto grid max-w-page items-end gap-x-16 gap-y-5 px-gutter lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div>
          <p className="section-lead">{copy.eyebrow}</p>
          <h1 className="page-title mt-3">{copy.title}</h1>
        </div>
        <p className="max-w-[56ch] text-pretty text-lg leading-relaxed text-muted-foreground sm:text-xl sm:leading-relaxed">
          {copy.description}
        </p>
      </div>
    </header>
  );
}
