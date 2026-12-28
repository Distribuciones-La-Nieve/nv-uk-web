import { getImageProps } from "next/image";
import gsap from "gsap";
import {
  BEATS,
  elapsed,
  placeBox,
  placePhoto,
  wavePath,
  type BoxImage,
  type BoxOpening,
  type Scene,
  type Viewport,
} from "./boxGeometry";

const BASE = "/box-story";
const PHOTO = `${BASE}/foto.webp`;
/** Celeste del borde de la ola: `--la-nieve-sky`, el mismo que usa el 3D. */
const SKY = "#6dc6d9";
/** Cuánto se tienen que diferenciar dos tomas para fundirlas, si la caja está quieta. */
const LEAP = 0.12;

/** La caja en un momento de la apertura: de 0, como está en la foto, a 1, abierta. */
interface Pose extends BoxImage {
  readonly at: number;
}

/** La caja vista desde donde se tomó la foto: así la deja la ola. */
const IN_PHOTO: Pose = {
  src: `${BASE}/caja-en-la-foto.webp`,
  width: 1440,
  height: 920,
  front: 0.6,
  at: 0,
};

/** Trae una imagen y la deja lista para dibujar sin frenar la página. */
async function fetchImage(url: string, signal: AbortSignal) {
  const response = await fetch(url, {
    // Sin esto, el servidor de imágenes responde en JPEG, que no tiene transparencia
    headers: { Accept: "image/webp" },
    signal,
  });
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  const file = await response.blob();
  try {
    return await createImageBitmap(file);
  } catch {
    // Puede que el navegador muestre ese formato en la página pero no lo abra así
    const image = new Image();
    image.src = url;
    await image.decode();
    return createImageBitmap(image);
  }
}

/** La versión más liviana que se ve nítida con ese ancho en píxeles. */
function pickVersion({ src, width, height }: BoxImage, needed: number) {
  const { props } = getImageProps({
    src,
    alt: "",
    width,
    height,
    sizes: "100vw",
  });
  const versions = (props.srcSet ?? "").split(", ").map((version) => {
    const [url, size] = version.split(" ");
    return { url, size: Number.parseInt(size, 10) };
  });
  const enough = versions.find(({ size }) => size >= needed);
  return (enough ?? versions.at(-1))?.url || src;
}

/**
 * La historia de la caja dibujada en plano, sin el 3D: la foto crece hacia las
 * manos, la ola se la lleva y queda la caja, que gira y se abre con el scroll. Se
 * ve desde el primer desplazamiento, porque empieza con la foto que ya está en la
 * portada, y el 3D la releva cuando llega.
 *
 * La apertura es una secuencia de imágenes tomadas del 3D, como las de una
 * película. Son livianas porque solo se ven en movimiento y por poco tiempo.
 *
 * @param hero La foto de la portada: se dibuja mientras llega la nítida.
 * @param open La caja abierta, nítida.
 * @param repaint Vuelve a dibujar donde vaya la historia.
 */
export function createFlatStory(
  canvas: HTMLCanvasElement,
  {
    hero,
    open,
    opening: { frames, path, ...size },
    repaint,
  }: {
    hero: HTMLImageElement;
    open: BoxImage;
    opening: BoxOpening;
    repaint: () => void;
  }
) {
  const poses: readonly Pose[] = [
    IN_PHOTO,
    ...frames.map((frame) => ({ ...size, ...frame })),
    { ...open, at: 1 },
  ];
  const context = canvas.getContext("2d");
  // Hay extensiones de privacidad y equipos de empresa que lo bloquean
  if (!context) throw new Error("El navegador no deja dibujar en la página");
  /** La toma que se ve y, mientras se funden, la que había antes. */
  const shown = { pose: -1, previous: -1, fade: 1 };
  let photo: ImageBitmap | undefined;
  let images: (ImageBitmap | undefined)[] = [];
  let controller = new AbortController();
  let scene: Scene | null = null;
  let ratio = 1;
  let lastB = 0;
  let isOpenRequested = false;

  /** De las tomas que ya llegaron, la más cercana. Si dos empatan, la última: es la nítida. */
  const nearest = (b: number) => {
    const at = elapsed(b, BEATS.open);
    const gap = (i: number) => Math.abs(poses[i].at - at);
    return poses.reduce(
      (best, _, i) =>
        images[i] && (best < 0 || gap(i) <= gap(best)) ? i : best,
      -1
    );
  };

  const request = async (url: string, keep: (image: ImageBitmap) => void) => {
    const { signal } = controller;
    try {
      const image = await fetchImage(url, signal);
      if (signal.aborted) image.close();
      else keep(image);
    } catch {
      // Si una imagen no llega, se ve la más cercana
    }
  };

  const requestPose = (index: number, url = poses[index].src) =>
    request(url, (image) => {
      images[index] = image;
      if (nearest(lastB) !== shown.pose) repaint();
    });

  /** Una toma nítida, en la versión que pide esta pantalla. */
  const requestSharp = (index: number, b: number) => {
    if (!scene) return;
    const width = placeBox(path, scene, b).front / poses[index].front;
    return requestPose(index, pickVersion(poses[index], width * ratio));
  };

  /** Pide la foto nítida y la apertura. Se cumple cuando llegan, o si fallan. */
  const load = () =>
    Promise.all([
      request(PHOTO, (image) => {
        photo = image;
        repaint();
      }),
      requestSharp(0, BEATS.open[0]),
      ...frames.map((_, i) => requestPose(i + 1)),
    ]);

  /** Elige la toma de la caja. */
  const choose = (b: number) => {
    const isStill = b === lastB;
    lastB = b;
    const next = nearest(b);
    if (next === shown.pose) return;
    // Con el scroll, una toma sigue a la otra. Si la caja está quieta y la que toca
    // llegó tarde, se funden: cuando son muy distintas o cuando llega la nítida.
    const leap =
      shown.pose < 0 ? null : Math.abs(poses[next].at - poses[shown.pose].at);
    const isLate =
      isStill &&
      b > BEATS.wave[0] &&
      leap !== null &&
      (leap > LEAP || leap === 0);
    gsap.killTweensOf(shown);
    shown.previous = isLate ? shown.pose : -1;
    shown.pose = next;
    shown.fade = 1;
    if (isLate) {
      gsap.from(shown, {
        fade: 0,
        duration: 0.2,
        ease: "none",
        onUpdate: repaint,
      });
    }
  };

  const drawPose = (index: number, b: number, opacity: number) => {
    const image = images[index];
    if (!scene || !image || opacity <= 0) return;
    const pose = poses[index];
    const place = placeBox(path, scene, b);
    const width = place.front / pose.front;
    const height = (width * pose.height) / pose.width;
    context.globalAlpha = opacity;
    context.drawImage(
      image,
      place.x - width / 2,
      place.y - height / 2,
      width,
      height
    );
    context.globalAlpha = 1;
  };

  return {
    load,

    /** Si ya llegó alguna toma de la caja. */
    isReady: () => images.some(Boolean),

    /** Ajusta el lienzo. Lo borra: hay que volver a dibujar. */
    measure(next: Scene) {
      scene = next;
      const { width, height } = next;
      // Como el 3D: la de la pantalla, sin pasar de 2 ni de 2,6 millones de píxeles
      const most = Math.sqrt(2.6e6 / (width * height));
      ratio = Math.max(1, Math.min(window.devicePixelRatio || 1, 2, most));
      canvas.width = Math.floor(width * ratio);
      canvas.height = Math.floor(height * ratio);
    },

    /**
     * @param retreat Cuánto se ha retirado el azul de la portada, de 0 a 1.
     * @param b Avance del resto de la historia, de 0 a 1.
     * @param viewport Lo que la portada deja ver de la foto.
     */
    draw(retreat: number, b: number, [left, top, right, bottom]: Viewport) {
      if (!scene) return;
      choose(b);
      // Antes de bajar se ve la foto de la portada: el lienzo espera a la nítida
      if (retreat === 0 && !photo) return;
      const { width, height } = scene;
      const wave = elapsed(b, BEATS.wave);
      if (b >= BEATS.open[1] && !isOpenRequested) {
        // Ya abierta se queda quieta: si el 3D no ha llegado, que se vea nítida
        isOpenRequested = true;
        void requestSharp(poses.length - 1, 1);
      }

      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, width, height);
      context.imageSmoothingQuality = "high";

      if (wave > 0) {
        // Sumadas, la que sale y la que entra dan siempre una caja entera
        drawPose(shown.previous, b, 1 - shown.fade);
        context.globalCompositeOperation = "lighter";
        drawPose(shown.pose, b, shown.fade);
        context.globalCompositeOperation = "source-over";
      }
      if (wave === 1) return;

      // La ola pasa por delante de la caja: primero su franja celeste y encima la foto
      if (wave > 0) {
        context.fillStyle = SKY;
        context.fill(wavePath(scene, wave, "sky"));
      }
      const isHeroReady = hero.complete && hero.naturalWidth > 0;
      const source = photo ?? (isHeroReady ? hero : null);
      if (!source) return;
      const { x, y, side } = placePhoto(scene, retreat, b);
      context.save();
      context.beginPath();
      context.rect(left, top, right - left, bottom - top);
      context.clip();
      if (wave > 0) context.clip(wavePath(scene, wave, "photo"));
      context.drawImage(source, x, y, side, side);
      context.restore();
    },

    /**
     * Cuánto se adelanta (o se atrasa, si es negativo) la toma que se ve frente a
     * donde va la historia. Mientras pasa la ola no cuenta: la caja apenas gira, y
     * correr la ola sí se notaría.
     */
    gapAt(b: number) {
      if (b < BEATS.wave[1] || shown.pose < 0) return 0;
      const [from, to] = BEATS.open;
      return (poses[shown.pose].at - elapsed(b, BEATS.open)) * (to - from);
    },

    /** Suelta las imágenes y el lienzo. Con `load` y `measure` vuelve a empezar. */
    clear() {
      controller.abort();
      controller = new AbortController();
      gsap.killTweensOf(shown);
      Object.assign(shown, { pose: -1, previous: -1, fade: 1 });
      photo?.close();
      photo = undefined;
      images.forEach((image) => image?.close());
      images = [];
      isOpenRequested = false;
      canvas.width = 0;
      canvas.height = 0;
    },
  };
}
