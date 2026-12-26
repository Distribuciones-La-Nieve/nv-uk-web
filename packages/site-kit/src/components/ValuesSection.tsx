"use client";

import { Pin, PinOff } from "lucide-react";
import { useId, useRef, useState } from "react";
import type { SiteValue } from "../config/types";
import { RevealGroup } from "./RevealGroup";
import styles from "./ValuesSection.module.css";

/**
 * Tarjeta que se voltea de dos maneras: al pasar el ratón, solo con CSS, y con
 * un clic, un toque o Enter, que la deja abierta. Cuál está abierta lo sabe el
 * componente padre (`pinnedTitles`); esta no guarda nada.
 */
function ValueCard({
  value,
  isPinned,
  onTogglePin,
}: {
  value: SiteValue;
  isPinned: boolean;
  onTogglePin: () => void;
}) {
  const descriptionId = useId();
  const frontRef = useRef<HTMLButtonElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const PinIcon = isPinned ? Pin : PinOff;

  /** El foco pasa a la cara que queda a la vista. */
  function flip() {
    const next = isPinned ? frontRef : backRef;
    onTogglePin();
    requestAnimationFrame(() => next.current?.focus({ preventScroll: true }));
  }

  return (
    <article className={styles.card} data-pinned={isPinned ? "" : undefined}>
      <div className={styles.inner}>
        <button
          ref={frontRef}
          type="button"
          onClick={flip}
          aria-expanded={isPinned}
          aria-describedby={descriptionId}
          aria-label={`${value.title}. Pasa el cursor, toca o presiona Enter para ver la descripción.`}
          tabIndex={isPinned ? -1 : 0}
          aria-hidden={isPinned}
          className={styles.front}
        >
          <span id={descriptionId} className="sr-only">
            {value.title}. {value.description}
          </span>
          <span className={styles.name}>{value.title}</span>
          <span className={styles.hint}>Conocer este valor</span>
        </button>

        {/* El reverso entero responde al clic, menos el texto: así se puede
            seleccionar o desplazar sin que la tarjeta se cierre. */}
        <div onClick={flip} aria-hidden={!isPinned} className={styles.back}>
          <button
            ref={backRef}
            type="button"
            aria-expanded={isPinned}
            aria-label={`${value.title}. Toca o haz clic para volver al frente.`}
            tabIndex={isPinned ? 0 : -1}
            className={styles.heading}
          >
            {value.title}
            <PinIcon className={styles.pin} aria-hidden="true" />
          </button>
          <p
            onClick={(event) => event.stopPropagation()}
            className={styles.description}
          >
            {value.description}
          </p>
        </div>
      </div>
    </article>
  );
}

/** Valores y pilares corporativos, comunes a las dos marcas. */
export function ValuesSection({ values }: { values: readonly SiteValue[] }) {
  const [pinnedTitles, setPinnedTitles] = useState<ReadonlySet<string>>(
    () => new Set()
  );

  function togglePin(title: string) {
    setPinnedTitles((current) => {
      const next = new Set(current);
      if (next.has(title)) next.delete(title);
      else next.add(title);
      return next;
    });
  }

  return (
    <section
      id="valores"
      aria-labelledby="corporate-values-title"
      className="scroll-mt-24 border-y border-border bg-surface py-14 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-page px-gutter">
        <div className="mb-8 max-w-4xl lg:mb-10">
          <p className="section-lead">Lo que nos orienta</p>
          <h2 id="corporate-values-title" className="section-title mt-2">
            Nuestros valores y pilares corporativos
          </h2>
        </div>

        <RevealGroup className={styles.values} stagger={0.06}>
          {values.map((value) => (
            <ValueCard
              key={value.title}
              value={value}
              isPinned={pinnedTitles.has(value.title)}
              onTogglePin={() => togglePin(value.title)}
            />
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
