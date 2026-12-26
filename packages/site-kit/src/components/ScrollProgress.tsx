"use client";

import { useScrollProgress } from "../hooks/useScrollProgress";
import { cn } from "../lib/cn";

export interface ScrollProgressProps {
  className?: string;
  indicatorClassName?: string;
  trackClassName?: string;
}

/**
 * Barra vertical que muestra cuánto se ha leído de la página. Es un apoyo
 * visual, repite lo que ya dice la barra del navegador: los lectores de
 * pantalla no la anuncian.
 */
export function ScrollProgress({
  className,
  indicatorClassName,
  trackClassName,
}: ScrollProgressProps) {
  const ref = useScrollProgress<HTMLDivElement>();

  return (
    <div
      className={cn(
        "pointer-events-none fixed right-4 top-1/2 z-50 hidden",
        "-translate-y-1/2 lg:block",
        className
      )}
      aria-hidden="true"
    >
      <div
        className={cn(
          "relative h-32 w-1 overflow-hidden rounded-full bg-border",
          trackClassName
        )}
      >
        <div
          ref={ref}
          className={cn(
            "absolute inset-0 origin-bottom scale-y-0 rounded-full bg-primary",
            indicatorClassName
          )}
        />
      </div>
    </div>
  );
}
