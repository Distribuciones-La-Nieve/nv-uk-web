/**
 * Termina las animaciones que un efecto creó con `gsap.matchMedia()`. Solo las
 * deshace si el elemento sigue en la página.
 *
 * Al cambiar de página, el elemento ya salió. Para deshacerlas, GSAP lo mete otra
 * vez en el documento y lo mide, y en cada medida el navegador recalcula la página
 * entera: en Safari 15 y 16 llegaba a 8 segundos sin responder.
 *
 * Al soltarlas no corre la limpieza que devuelva la función de `media.add`: quien
 * tenga una debe usar `media.revert()`.
 */
export function releaseMotion(media: gsap.MatchMedia, element: Element) {
  if (element.isConnected) media.revert();
  else media.kill();
}
