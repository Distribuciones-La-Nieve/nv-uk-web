"use client";

import { useEffect, type DependencyList, type EffectCallback } from "react";

function attempt<T>(run: () => T) {
  try {
    return run();
  } catch (error) {
    console.error(error);
  }
}

/**
 * Como `useEffect`, para lo que mueve o mide la página. Si en algún navegador
 * falla, al empezar o al limpiar, se anota en la consola y el contenido se queda
 * como llegó: con `useEffect`, React quitaría la página entera.
 */
export function useSafeEffect(effect: EffectCallback, deps: DependencyList) {
  useEffect(() => {
    const cleanup = attempt(effect);
    return cleanup && (() => attempt(cleanup));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- las revisa donde se usa
  }, deps);
}
