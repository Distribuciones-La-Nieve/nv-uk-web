"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => undefined;

/**
 * Año en curso. Las páginas se generan al compilar, así que desde el 1 de enero
 * su HTML trae el año anterior: se acepta al hidratar, para que React no rehaga
 * la página, y se corrige enseguida.
 */
export function CurrentYear({ className }: { className?: string }) {
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
  const year = new Date().getFullYear();

  // La clave cambia al hidratar para que el elemento se cree de nuevo.
  return (
    <time
      key={String(hydrated)}
      dateTime={String(year)}
      suppressHydrationWarning
      className={className}
    >
      {year}
    </time>
  );
}
