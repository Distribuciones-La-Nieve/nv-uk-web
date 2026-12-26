/**
 * Lleva un elemento a la vista. El recorrido es animado, salvo que la persona
 * haya pedido menos movimiento en su equipo.
 */
export function scrollToElement(
  element: Element | null | undefined,
  block: ScrollLogicalPosition
) {
  const isCalm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  element?.scrollIntoView({ behavior: isCalm ? "auto" : "smooth", block });
}
