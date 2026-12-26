import { hasContentUnder, type Zone } from "./contentUnder";

/* Milisegundos. Mientras la página se mueve se mira de vez en cuando; al
   detenerse, una vez, y otra más tarde por las animaciones que siguen. */
const LOOK_EVERY = 120;
const SETTLE = 260;
const LOOK_AGAIN = 900;

/* Lo que cambia solo, como un carrusel, se vigila sin prisa. */
const PATROL = 2000;

/* Aire alrededor del botón, en píxeles. */
const AIR = 8;

const TEXT_FIELDS =
  "select, textarea, input:not([type=checkbox], [type=radio], [type=file])";

/** El sitio que ocupa un elemento de la ventana, con un poco de aire. */
export function readZone(element: Element): Zone {
  const { left, top, right, bottom } = element.getBoundingClientRect();
  return {
    left: left - AIR,
    top: top - AIR,
    right: right + AIR,
    bottom: bottom + AIR,
  };
}

/** En una pantalla táctil, escribir abre el teclado: el botón no hace falta. */
function isTyping() {
  return (
    window.matchMedia("(pointer: coarse)").matches &&
    Boolean(document.activeElement?.matches(TEXT_FIELDS))
  );
}

/**
 * Aparta un botón flotante mientras taparía algo útil y lo devuelve cuando la
 * página se detiene en un sitio libre. El estado queda en `data-state` y el
 * movimiento lo pone la hoja de estilos.
 *
 * Se va en cuanto estorba, pero solo vuelve cuando la persona deja de mover la
 * página: así no entra y sale con cada renglón que pasa.
 *
 * @param float Contenedor quieto, del tamaño del botón entero.
 * @returns Deja de vigilar.
 */
export function stepAside(
  float: HTMLElement,
  { onRest, onLeave }: { onRest: () => void; onLeave: () => void }
) {
  let lastLook = 0;
  let settle = 0;
  let again = 0;

  const isAside = () => float.dataset.state === "aside";

  const look = () => {
    lastLook = performance.now();
    const isBusy = isTyping() || hasContentUnder(readZone(float));
    float.dataset.state = isBusy ? "aside" : "whole";
    if (isBusy) onLeave();
  };
  const lookIfWhole = () => {
    if (!isAside() && !document.hidden) look();
  };
  const lookWhenSettled = () => {
    window.clearTimeout(settle);
    window.clearTimeout(again);
    settle = window.setTimeout(() => {
      look();
      if (!isAside()) onRest();
    }, SETTLE);
    again = window.setTimeout(() => {
      const wasAside = isAside();
      look();
      if (wasAside && !isAside()) onRest();
    }, LOOK_AGAIN);
  };
  const onMove = () => {
    onLeave();
    if (performance.now() - lastLook > LOOK_EVERY) lookIfWhole();
    lookWhenSettled();
  };
  const onFocus = () => {
    lookIfWhole();
    lookWhenSettled();
  };

  // Con «capture» también se oyen las listas y galerías con scroll propio.
  const passive = { capture: true, passive: true };
  document.addEventListener("scroll", onMove, passive);
  window.addEventListener("resize", onMove, passive);
  window.addEventListener("load", lookWhenSettled);
  document.addEventListener("click", lookWhenSettled);
  document.addEventListener("focusin", onFocus);
  document.addEventListener("focusout", lookWhenSettled);
  const patrol = window.setInterval(lookIfWhole, PATROL);
  lookWhenSettled();

  return () => {
    document.removeEventListener("scroll", onMove, passive);
    window.removeEventListener("resize", onMove, passive);
    window.removeEventListener("load", lookWhenSettled);
    document.removeEventListener("click", lookWhenSettled);
    document.removeEventListener("focusin", onFocus);
    document.removeEventListener("focusout", lookWhenSettled);
    window.clearInterval(patrol);
    window.clearTimeout(settle);
    window.clearTimeout(again);
    onLeave();
  };
}
