import { getImageProps } from "next/image";
import gsap from "gsap";
import {
  BEATS,
  elapsed,
  mix,
  placeBox,
  placePhoto,
  smooth,
  wavePath,
  type BoxImage,
  type BoxPlace,
  type BoxShot,
  type Scene,
  type Viewport,
} from "./boxGeometry";

const BASE = "/box-story";
const PHOTO = `${BASE}/foto.webp`;
/** Celeste del borde de la ola: `--la-nieve-sky`, el mismo que usa el 3D. */
const SKY = "#6dc6d9";

/** La caja vista desde donde se tomó la foto: así la deja la ola. */
const IN_PHOTO: BoxImage = {
  src: `${BASE}/caja-en-la-foto.webp`,
  width: 1440,
  height: 920,
  front: 0.6,
};
/** La caja en el primer encuadre de la historia. */
const CLOSED: BoxShot = {
  src: `${BASE}/caja-cerrada.webp`,
  width: 1440,
  height: 1160,
  front: 0.64,
  side: { size: 0.74, x: 0.62, y: 0.57 },
  stack: { size: 0.86, x: 0.5, y: 0.62, above: 0.56, below: 0.5 },
};
/** Desde qué avance se ve cada toma: al levantarse la tapa y entre los dos textos. */
const RISES_AT = 0.335;
const OPENS_AT = 0.66;

type Name = "inPhoto" | "closed" | "open";
const NAMES: readonly Name[] = ["inPhoto", "closed", "open"];

/** Trae una imagen y la deja lista para dibujar sin frenar la página. */
async function fetchImage(url: string, signal: AbortSignal) {
  const response = await fetch(url, {
    // Sin esto, el servidor de imágenes responde en JPEG, que no tiene transparencia
    headers: { Accept: "image/webp" },
    priority: "high",
    signal,
  });
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  return createImageBitmap(await response.blob());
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
 * manos, la ola se la lleva y queda la caja, cerrada y luego abierta. Se ve desde
 * el primer desplazamiento, porque empieza con la foto que ya está en la portada,
 * y el 3D la releva cuando llega.
 *
 * @param hero La foto de la portada: se dibuja mientras llega la nítida.
 * @param open La caja abierta, con lo que lleva dentro.
 * @param repaint Vuelve a dibujar donde vaya la historia.
 */
export function createFlatStory(
  canvas: HTMLCanvasElement,
  {
    hero,
    open,
    repaint,
  }: { hero: HTMLImageElement; open: BoxShot; repaint: () => void }
) {
  const shots = { inPhoto: IN_PHOTO, closed: CLOSED, open };
  const context = canvas.getContext("2d");
  const opacity = { inPhoto: 0, closed: 0, open: 0 };
  let images: Partial<Record<Name | "photo", ImageBitmap>> = {};
  let controller = new AbortController();
  let scene: Scene | null = null;
  let ratio = 1;
  let current: Name | undefined;
  let swap: gsap.core.Timeline | undefined;
  let isOpenRequested = false;

  const request = async (name: Name | "photo", url: string) => {
    const { signal } = controller;
    try {
      const image = await fetchImage(url, signal);
      if (signal.aborted) image.close();
      else {
        images[name] = image;
        repaint();
      }
    } catch {
      // Si una imagen no llega, sigue la anterior
    }
  };

  const requestShot = (name: Name, front: number) => {
    const shot = shots[name];
    return request(name, pickVersion(shot, (front / shot.front) * ratio));
  };

  /** Pide la foto nítida y las dos cajas cerradas. Se cumple cuando llegan, o si fallan. */
  const load = () => {
    if (!scene) return Promise.resolve([]);
    const close = placePhoto(scene, 1, 1).box.front;
    return Promise.all([
      request("photo", PHOTO),
      requestShot("inPhoto", close),
      requestShot("closed", placeBox(CLOSED, scene, 0).front),
    ]);
  };

  /** Elige la toma de la caja. Una releva a la otra en un momento, no con el scroll. */
  const choose = (b: number) => {
    const wanted = b < RISES_AT ? 0 : b < OPENS_AT ? 1 : 2;
    const ready = NAMES.filter((name) => images[name]);
    // Mientras no llega la que toca sigue la anterior y, si tampoco está, la que haya
    const next =
      ready.filter((name) => NAMES.indexOf(name) <= wanted).at(-1) ?? ready[0];
    if (next === current) return;
    const others = NAMES.filter((name) => name !== next);
    const hidden = Object.fromEntries(others.map((name) => [name, 0]));
    const isFirst = !current;
    current = next;
    swap?.kill();
    if (!next || b <= BEATS.wave[0]) {
      // Antes de la ola la foto tapa la caja: no hay relevo que mostrar
      Object.assign(opacity, hidden, next && { [next]: 1 });
      return;
    }
    // La que sale espera a que la otra la cubra: así el azul no se trasluce
    swap = gsap
      .timeline({ onUpdate: repaint })
      .to(opacity, { [next]: 1, duration: 0.16 })
      .to(opacity, { ...hidden, duration: 0.12 }, isFirst ? 0 : 0.12);
  };

  const drawBox = (from: BoxPlace, b: number) => {
    if (!context || !scene) return;
    const to = placeBox(CLOSED, scene, 0);
    const turn = smooth(elapsed(b, BEATS.turn));
    const turning: BoxPlace = {
      x: mix(from.x, to.x, turn),
      y: mix(from.y, to.y, turn),
      front: mix(from.front, to.front, turn),
    };
    for (const name of NAMES) {
      const image = images[name];
      if (!image || !opacity[name]) continue;
      const shot = shots[name];
      const place = name === "open" ? placeBox(open, scene, 1) : turning;
      const width = place.front / shot.front;
      const height = (width * shot.height) / shot.width;
      context.globalAlpha = opacity[name];
      context.drawImage(
        image,
        place.x - width / 2,
        place.y - height / 2,
        width,
        height
      );
    }
    context.globalAlpha = 1;
  };

  return {
    load,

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
      if (!context || !scene) return;
      // Antes de bajar se ve la foto de la portada: el lienzo espera a la nítida
      if (retreat === 0 && !images.photo) return;
      const { width, height } = scene;
      const photo = placePhoto(scene, retreat, b);
      const wave = elapsed(b, BEATS.wave);
      choose(b);
      if (b > 0 && images.closed && !isOpenRequested) {
        isOpenRequested = true;
        void requestShot("open", placeBox(open, scene, 1).front);
      }

      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, width, height);
      context.imageSmoothingQuality = "high";

      if (wave > 0) drawBox(photo.box, b);
      if (wave === 1) return;

      // La ola pasa por delante de la caja: primero su franja celeste y encima la foto
      if (wave > 0) {
        context.fillStyle = SKY;
        context.fill(wavePath(scene, wave, "sky"));
      }
      const isHeroReady = hero.complete && hero.naturalWidth > 0;
      const source = images.photo ?? (isHeroReady ? hero : null);
      if (!source) return;
      context.save();
      context.beginPath();
      context.rect(left, top, right - left, bottom - top);
      context.clip();
      if (wave > 0) context.clip(wavePath(scene, wave, "photo"));
      context.drawImage(source, photo.x, photo.y, photo.side, photo.side);
      context.restore();
    },

    /** Avance en que el 3D dibuja lo mismo que se está viendo aquí. */
    shownAt: (b: number) =>
      current === "open" ? 1 : Math.min(b, BEATS.turn[1]),

    /** Suelta las imágenes y el lienzo. Con `load` y `measure` vuelve a empezar. */
    clear() {
      controller.abort();
      controller = new AbortController();
      swap?.kill();
      Object.values(images).forEach((image) => image.close());
      images = {};
      current = undefined;
      isOpenRequested = false;
      canvas.width = 0;
      canvas.height = 0;
    },
  };
}
