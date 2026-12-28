"use client";

import { useRef } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useSafeEffect } from "../hooks/useSafeEffect";

gsap.registerPlugin(ScrollTrigger);

/**
 * Abre cada página nueva en su inicio y vuelve a medir las animaciones de scroll.
 *
 * Al volver atrás se respeta la posición que recuerda el navegador, y un enlace
 * con `#seccion` lleva a esa sección.
 *
 * El encabezado y el pie viven en el layout y no se desmontan al navegar, así
 * que sus disparadores conservarían la posición medida en la página anterior: si
 * la nueva es más corta, el pie no llegaría a aparecer. Por eso se refresca
 * ScrollTrigger después de que la ruta nueva tenga su contenido en pantalla.
 */
export function RouteScroll() {
  const pathname = usePathname();
  const currentPathname = useRef(pathname);
  const isHistoryNavigation = useRef(false);

  useSafeEffect(() => {
    const handlePopState = () => {
      isHistoryNavigation.current =
        window.location.pathname !== currentPathname.current;
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useSafeEffect(() => {
    const isNewPage = currentPathname.current !== pathname;
    if (isNewPage && !isHistoryNavigation.current && !window.location.hash) {
      window.scrollTo(0, 0);
    }

    currentPathname.current = pathname;
    isHistoryNavigation.current = false;
    const frame = window.requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => window.cancelAnimationFrame(frame);
  }, [pathname]);

  return null;
}
