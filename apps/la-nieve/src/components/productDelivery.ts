import gsap from "gsap";

/** Lo que necesita el módulo 3D para llevar los productos a la vitrina. */
export interface Handoff {
  /** Píxeles que ha subido la página desde el final de la historia. */
  subio: number;
  /** Lugar de la foto completa en la pantalla, también lo que recorta su marco. */
  pieza: { x: number; y: number; ancho: number; alto: number };
  /** Baja de 1 a 0 si alguien elige otro aliado: los productos se devuelven a la caja. */
  parte: number;
  /** Ya se ven en la foto: el lienzo deja de dibujarlos. */
  posados: boolean;
}

/** Hasta aquí los productos pasan por delante del título de la vitrina, si va encima de la foto. */
const HALFWAY = 0.62;
/** Qué parte de la foto centra su marco, de arriba abajo (`object-position`). */
const FOCUS_Y = 0.22;
/** Milisegundos para que el navegador pinte la foto antes de quitar los productos de encima. */
const SETTLE = 250;

/**
 * El paso de dos productos, de la caja a la primera pieza de la vitrina de aliados.
 *
 * La vitrina marca con `data-landing` el marco que los espera (y lo quita apenas
 * alguien elige otro aliado). De vuelta, aquí se le cuenta cómo va el viaje en
 * `data-arrival`: `leaving`, `flying` o `landed`.
 *
 * @returns `null` si en la página no hay una vitrina que los espere.
 */
export function createDelivery(
  root: HTMLElement,
  { repaint, signal }: { repaint: () => void; signal: AbortSignal }
) {
  const frame = document.querySelector<HTMLElement>("[data-landing]");
  if (!frame) return null;

  const ratio = Number(frame.dataset.landing);
  const photos = [...frame.querySelectorAll("img")];
  const share = { parte: 1 };
  let handoff: Handoff | undefined;
  let trip = 0;
  let isOver = false;
  let isSettled = false;
  let isRequested = false;
  let timer = 0;

  const isLoaded = () =>
    photos.every((photo) => photo.complete && photo.naturalWidth > 0);
  const isAwaited = () => frame.hasAttribute("data-landing");

  /** La ola tapa su foto y el navegador, al no verla, no la pediría a tiempo. */
  const request = () => {
    if (isRequested) return;
    isRequested = true;
    photos.forEach((photo) => (photo.loading = "eager"));
  };

  // Con una red lenta los productos llegan antes que la foto: la esperan en su lugar
  photos.forEach((photo) =>
    photo.addEventListener("load", repaint, { signal })
  );

  const observer = new MutationObserver(() => {
    const parte = isAwaited() ? 1 : 0;
    if (trip > 0 && trip < 1) {
      const ease = "power2.inOut";
      gsap.to(share, { parte, duration: 0.35, ease, onUpdate: repaint });
      return;
    }
    share.parte = parte;
    repaint();
  });
  observer.observe(frame, { attributeFilter: ["data-landing"] });

  root.toggleAttribute("data-delivers", true);

  return {
    /** Mide dónde está la foto. Va antes de escribir estilos, para no recalcular dos veces. */
    read(subio: number) {
      handoff = undefined;
      if (subio > -window.innerHeight) request();
      if (subio <= 0) return handoff;
      const { x, y, width, height } = frame.getBoundingClientRect();
      const alto = width / ratio;
      handoff = {
        subio,
        pieza: { x, y: y - (alto - height) * FOCUS_Y, ancho: width, alto },
        parte: share.parte,
        posados: isSettled,
      };
      return handoff;
    },

    /** Cuenta cómo va el viaje, de 0 a 1, después de dibujarlo. */
    write(progress: number, screenHeight: number) {
      trip = progress;
      const { subio = 0, pieza } = handoff ?? {};
      const hasLanded = trip >= 1 && isLoaded();
      if (!hasLanded) {
        window.clearTimeout(timer);
        timer = 0;
        isSettled = false;
      } else if (!timer) {
        timer = window.setTimeout(() => {
          isSettled = true;
          repaint();
        }, SETTLE);
      }

      const isFrameGone = !!pieza && pieza.y + pieza.alto < 0;
      isOver = subio > screenHeight && (isSettled || !trip || isFrameGone);
      root.toggleAttribute("data-handoff", subio > 0);
      root.toggleAttribute("data-delivered", isOver);

      if (isAwaited()) {
        const stage = trip < HALFWAY ? "leaving" : "flying";
        frame.dataset.arrival = hasLanded ? "landed" : stage;
      } else if (frame.dataset.arrival === "leaving") {
        // Ya nadie los espera: el título vuelve y la pieza que entra tapa el marco
        frame.dataset.arrival = "flying";
      }
    },

    /** Cierto cuando la caja salió de la pantalla y no queda nada por dibujar. */
    isOver: () => isOver,

    destroy() {
      observer.disconnect();
      window.clearTimeout(timer);
      gsap.killTweensOf(share);
      root.removeAttribute("data-delivers");
      root.removeAttribute("data-handoff");
      root.removeAttribute("data-delivered");
      delete frame.dataset.arrival;
    },
  };
}
