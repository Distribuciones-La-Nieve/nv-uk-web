"use client";

import { useState } from "react";
import { useSafeEffect } from "./useSafeEffect";

export interface HeaderScrollState {
  /** El visitante ya empezó a bajar: el encabezado toma su color de marca. */
  readonly scrolled: boolean;
  /** Va leyendo hacia abajo: el encabezado se aparta hasta que vuelva a subir. */
  readonly hidden: boolean;
}

export interface UseHeaderScrollOptions {
  /** Píxeles a partir de los cuales el encabezado cambia de color. */
  scrolledAfter?: number;
  /** Píxeles a partir de los cuales puede esconderse. */
  hideAfter?: number;
}

/** Desplazamiento mínimo para no reaccionar al temblor del dedo o del ratón. */
const DIRECTION_THRESHOLD = 6;

/**
 * Sigue la posición y el sentido del scroll. React solo vuelve a pintar cuando
 * cambia alguno de los dos estados, no en cada cuadro.
 */
export function useHeaderScroll({
  scrolledAfter = 24,
  hideAfter = 480,
}: UseHeaderScrollOptions = {}): HeaderScrollState {
  const [state, setState] = useState<HeaderScrollState>({
    scrolled: false,
    hidden: false,
  });

  useSafeEffect(() => {
    let frame: number | null = null;
    let lastY = Math.max(0, window.scrollY);

    const update = () => {
      frame = null;
      const y = Math.max(0, window.scrollY);
      const delta = y - lastY;
      const turned = Math.abs(delta) >= DIRECTION_THRESHOLD;
      if (turned) lastY = y;

      setState((current) => {
        const scrolled = y > scrolledAfter;
        const hidden = y > hideAfter && (turned ? delta > 0 : current.hidden);

        return scrolled === current.scrolled && hidden === current.hidden
          ? current
          : { scrolled, hidden };
      });
    };

    const schedule = () => {
      frame ??= window.requestAnimationFrame(update);
    };

    window.addEventListener("scroll", schedule, { passive: true });
    schedule();

    return () => {
      window.removeEventListener("scroll", schedule);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, [hideAfter, scrolledAfter]);

  return state;
}
