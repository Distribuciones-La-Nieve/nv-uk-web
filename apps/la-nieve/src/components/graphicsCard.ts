/** Cómo se presenta el 3D que dibuja el procesador, a falta de tarjeta gráfica. */
const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render/i;

/**
 * Si el equipo tiene tarjeta gráfica para el 3D. Sin ella, o con su controlador
 * desactivado, lo dibuja el procesador: la caja va a 3 cuadros por segundo y traba
 * la página.
 */
export function hasGraphicsCard() {
  const context = document.createElement("canvas").getContext("webgl2", {
    failIfMajorPerformanceCaveat: true,
  });
  if (!context) return false;

  let renderer = String(context.getParameter(context.RENDERER));
  if (renderer === "WebKit WebGL") {
    // Chrome y Safari esconden el nombre detrás de una extensión; Firefox, no
    const details = context.getExtension("WEBGL_debug_renderer_info");
    if (details) {
      renderer = String(context.getParameter(details.UNMASKED_RENDERER_WEBGL));
    }
  }
  context.getExtension("WEBGL_lose_context")?.loseContext();
  return !SOFTWARE.test(renderer);
}
