"use client";

import { useRef, type RefObject } from "react";
import { useSafeEffect } from "./useSafeEffect";

/**
 * Estira un elemento a lo alto, de 0 a 1, según cuánto se ha bajado de la
 * página. Lo escribe directo en su estilo, una vez por cuadro: así bajar no
 * obliga a React a volver a pintar.
 */
export function useScrollProgress<
  T extends HTMLElement,
>(): RefObject<T | null> {
  const ref = useRef<T | null>(null);

  useSafeEffect(() => {
    const element = ref.current;
    if (!element) return;

    const root = document.documentElement;
    let range = 0;
    let frame = 0;

    const paint = () => {
      frame = 0;
      const share = range > 0 ? window.scrollY / range : 0;
      const progress = Math.min(1, Math.max(0, share));
      element.style.scale = `1 ${progress.toFixed(4)}`;
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(paint);
    };
    // El alto de la página se mide cuando cambia, no en cada cuadro
    const measure = () => {
      range = root.scrollHeight - window.innerHeight;
      schedule();
    };

    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", measure, { passive: true });
    measure();

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", measure);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return ref;
}
