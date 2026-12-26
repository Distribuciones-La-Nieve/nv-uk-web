"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn, prefersLessData } from "@corporativo/site-kit/scenes";
import { placeStill, type BoxStill, type Layout } from "./boxStills";
import { createDelivery, type Handoff } from "./productDelivery";
import styles from "./BoxStory.module.css";

gsap.registerPlugin(ScrollTrigger);

const BASE = "/box-story";
/**
 * Altos de pantalla que se recorren: primero se retira el azul, luego la caja.
 * La suma es `--length` en la hoja de estilos.
 */
const RETREAT = { side: 0.7, stack: 0.6 } as const;
const TRAVEL = { side: 2.6, stack: 2.3 } as const;
/** Entre qué avances de la caja (0 a 1) se lee cada texto. */
const TEXT_RANGES = {
  side: [
    [0.32, 0.61],
    [0.71, 2],
  ],
  // El primero espera a que la caja baje hasta el espacio que le deja el texto
  stack: [
    [0.35, 0.61],
    [0.71, 2],
  ],
} as const;
/** Avance en que el 3D dibuja la misma toma que la imagen de la caja cerrada. */
const CLOSED_AT = 0.356;
/** Sin el 3D, la caja abierta releva a la cerrada aquí, entre los dos textos. */
const OPENS_AT = 0.66;
/** Milisegundos en que el 3D aparece sobre la imagen fija; igual que en el CSS. */
const RELIEF = 280;
/** Milisegundos que el 3D espera, como mucho, a la imagen de la caja cerrada. */
const STILL_FIRST = 1200;

interface Slot {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Parte de la pantalla donde se ve la foto, en píxeles. */
type Viewport = [x: number, y: number, x2: number, y2: number];

/**
 * El módulo 3D se compila aparte, con sus propios nombres. Sus fuentes están en
 * `assets/caja-3d`.
 */
interface Story {
  mide(medidas: {
    ancho: number;
    alto: number;
    visible: number;
    hueco: Slot;
    encuadre: readonly [number, number];
    disposicion: "lado" | "pila";
    /** Dónde termina cada texto, en píxeles desde arriba. */
    textos: readonly number[];
  }): void;
  apunta(x: number, y: number): void;
  /** Con `entrega` devuelve cuánto llevan del viaje a la vitrina, de 0 a 1. */
  dibuja(
    retiro: number,
    avance: number,
    ventana: Viewport,
    entrega?: Handoff
  ): number | void;
  destruye(): void;
}

interface StoryModule {
  creaHistoria(
    lienzo: HTMLCanvasElement,
    opciones: { base: string; foto: string; manos: string }
  ): Promise<Story>;
}

/** Lo que sale de la caja: su módulo 3D y sus imágenes fijas. */
export interface BoxContents {
  readonly load: () => Promise<StoryModule>;
  readonly closed: BoxStill;
  readonly open: BoxStill;
  /** Dos productos terminan en la primera pieza de la vitrina de aliados (`data-landing`). */
  readonly landsInShowcase?: boolean;
}

/** Trae un módulo ya compilado de `public`, sin que Next lo vuelva a empaquetar. */
export function loadStory(path: string) {
  return import(
    /* webpackIgnore: true */ /* turbopackIgnore: true */ path
  ) as Promise<StoryModule>;
}

/** La caja cerrada es la misma, salga lo que salga de ella. */
export const CLOSED_BOX: BoxStill = {
  src: `${BASE}/caja-cerrada.webp`,
  alt: "",
  width: 1440,
  height: 1160,
  front: 0.64,
  side: { size: 0.74, x: 0.62, y: 0.57 },
  stack: { size: 0.86, x: 0.5, y: 0.62, above: 0.56, below: 0.5 },
};

/**
 * Nueve cajas de cartón con el logotipo de un aliado: la versión anterior, que
 * se conserva de respaldo.
 */
const CARTONS: BoxContents = {
  load: () => loadStory(`${BASE}/historia.js`),
  closed: CLOSED_BOX,
  open: {
    src: `${BASE}/caja-abierta.webp`,
    alt: "Caja de La Nieve abierta con productos de sus aliados",
    width: 1440,
    height: 1200,
    front: 0.55,
    side: { size: 0.68, x: 0.665, y: 0.525 },
    stack: { size: 0.745, x: 0.5, y: 0.625, above: 0.44, below: 0.54 },
  },
};

const clamp = (value: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value));
const smooth = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);

/**
 * La historia detrás de cada entrega. El azul de la portada se retira y la foto
 * crece hasta llenar la pantalla; luego el azul vuelve como una ola, se lleva
 * todo menos la caja, y ella se abre con el scroll para mostrar a los aliados.
 *
 * La portada no cambia: hasta que empieza el recorrido se ve su propio HTML, y
 * la página mide lo mismo desde el principio, así que el 3D puede entrar en
 * cualquier punto sin que nada salte. `data-mode` dice en qué va:
 *
 * - `waiting`: aún no llega (o falló). La portada sube como un telón y detrás
 *   están los mismos textos con la caja en una imagen fija, cerrada y abierta.
 * - `late`: llegó con la historia ya empezada. Releva a la imagen en su misma
 *   toma y se pone al día con el scroll.
 * - `live`: la historia completa.
 * - `static`: con ahorro de datos o sin WebGL 2, una imagen y los textos, sin
 *   recorrido. Sin JavaScript o con menos movimiento es igual, y sin atributo.
 */
export function BoxStory({
  children,
  contents = CARTONS,
}: {
  children: ReactNode;
  contents?: BoxContents;
}) {
  const { load, closed, open, landsInShowcase } = contents;
  const sectionRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = sectionRef.current;
    const cover = coverRef.current;
    const track = trackRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const hero = cover?.querySelector<HTMLElement>("#hero");
    const field = hero?.firstElementChild as HTMLElement | null | undefined;
    const photo = field?.firstElementChild as HTMLElement | null | undefined;
    const content = field?.lastElementChild as HTMLElement | null | undefined;
    const curve = field?.querySelector<SVGElement>("svg");
    const dots = hero?.lastElementChild as HTMLElement | null | undefined;
    if (!root || !cover || !track || !stage || !canvas) return;
    if (!hero || !field || !photo || !content || !dots || !curve) return;

    /** Prepara la historia y devuelve cómo deshacerla. */
    const begin = () => {
      // Un navegador que no conoce `scripting` se queda con la versión fija.
      if (getComputedStyle(stage).position !== "sticky") return;

      const controller = new AbortController();
      const { signal } = controller;
      const texts = [...stage.querySelectorAll<HTMLElement>("[data-text]")];
      const images = [
        ...stage.querySelectorAll<HTMLImageElement>("[data-shot]"),
      ];
      const advance = { px: 0 };
      /** Cuánto lleva el 3D poniéndose al día, y desde qué avance. */
      const catchUp = { from: CLOSED_AT, done: 1 };
      let story: Story | null = null;
      let delivery: ReturnType<typeof createDelivery> = null;
      let layout: Layout = "stack";
      let metrics = {
        width: 0,
        height: 0,
        overflow: 0,
        retreat: 1,
        travel: 1,
        exitDistance: 0,
        slot: { x: 0, y: 0, w: 0, h: 0 },
        fieldHeight: 1,
        strip: 0,
      };
      let isRequested = false;
      let requestTimer = 0;
      let reliefTimer = 0;
      let lastRequest = 0;

      const storyScroll = () => -root.getBoundingClientRect().top;
      const storyEnd = () =>
        metrics.overflow + metrics.retreat + metrics.travel;
      const boxProgress = (px: number) =>
        clamp((px - metrics.overflow - metrics.retreat) / metrics.travel);

      const showTexts = (b: number) => {
        texts.forEach((text, i) => {
          const [start, end] = TEXT_RANGES[layout][i];
          // Sin la foto y la ola, el primero está desde que se abre el telón
          const opens = i === 0 && root.dataset.mode !== "live" ? 0 : start;
          text.toggleAttribute("data-active", b >= opens && b < end);
        });
      };

      const paintLive = (position: number, handoff?: Handoff) => {
        const { width, height, overflow, retreat, exitDistance } = metrics;
        const { slot, fieldHeight, strip } = metrics;
        const rise = overflow - clamp(position, 0, overflow);
        const a = clamp((advance.px - overflow) / retreat);
        const b = boxProgress(advance.px);
        const isSide = layout === "side";

        // El azul se va hacia el lado por el que entra la foto; el texto, un poco antes
        const exit = smooth(clamp((a - 0.04) / 0.96));
        const dropped = smooth(clamp(a / 0.45));
        const axis = isSide ? "x" : "y";
        gsap.set(field, { [axis]: exitDistance * exit });
        gsap.set(content, {
          [axis]: exitDistance * 0.12 * exit,
          opacity: 1 - clamp((a - 0.3) / 0.45),
        });
        gsap.set(dots, { yPercent: 102 * dropped });
        // El azul ocupa también el lugar de la franja: su curva se estira a medida que ella baja
        if (isSide) {
          gsap.set(curve, {
            scaleY:
              a > 0 ? 1 - (1 - dropped) * (strip / (fieldHeight + strip)) : 1,
            transformOrigin: "0 0",
          });
        }
        cover.toggleAttribute("data-retreat", a > 0);
        cover.toggleAttribute("data-outside", a >= 1);

        // La foto se ve justo hasta donde la portada la va destapando
        const ceiling = (slot.y + rise) * (1 - smooth(clamp(a / 0.5)));
        const floor = slot.y + slot.h + rise;
        const viewport: Viewport = isSide
          ? [
              Math.max(0, slot.x + exitDistance * exit),
              ceiling,
              width,
              Math.min(height, floor + (height - floor) * 1.02 * dropped),
            ]
          : [0, ceiling, width, Math.min(height, floor + exitDistance * exit)];
        showTexts(b);
        return story?.dibuja(a, b, viewport, handoff);
      };

      /** Va de la toma de la imagen fija a la que pide el scroll. */
      const paintLate = (handoff?: Handoff) => {
        const { width, height } = metrics;
        const goal = Math.max(CLOSED_AT, boxProgress(advance.px));
        const b = catchUp.from + (goal - catchUp.from) * catchUp.done;
        showTexts(goal);
        return story?.dibuja(1, b, [0, 0, width, height], handoff);
      };

      const paint = () => {
        const { mode } = root.dataset;
        if (!story || (mode !== "live" && mode !== "late")) return;
        // Se lee antes de escribir estilos: así el navegador no recalcula dos veces.
        const position = storyScroll();
        const handoff = delivery?.read(position - storyEnd());
        const trip =
          mode === "live" ? paintLive(position, handoff) : paintLate(handoff);
        delivery?.write(trip ?? 0, metrics.height);
      };

      const releaseCover = () => {
        cover.removeAttribute("data-retreat");
        cover.removeAttribute("data-outside");
        gsap.set([field, content, dots, curve], {
          clearProps: "transform,opacity",
        });
      };

      const measure = () => {
        if (root.dataset.mode === "live") releaseCover();
        const landscape = window.matchMedia(
          "(min-width: 40rem) and (orientation: landscape)"
        ).matches;
        layout = landscape ? "side" : "stack";
        const width = document.documentElement.clientWidth;
        const height = stage.offsetHeight;
        // El alto sin la barra del navegador, que sí cuenta en el del escenario
        const visible =
          (track.offsetHeight - height) / (RETREAT[layout] + TRAVEL[layout]);
        const overflow = track.offsetTop;
        const slot = {
          x: photo.offsetLeft,
          y: field.offsetTop - hero.offsetTop + photo.offsetTop - overflow,
          w: photo.offsetWidth,
          h: photo.offsetHeight,
        };
        metrics = {
          width,
          height,
          slot,
          fieldHeight: field.offsetHeight,
          strip: dots.offsetHeight,
          overflow,
          retreat: visible * RETREAT[layout],
          travel: visible * TRAVEL[layout],
          exitDistance: landscape
            ? -0.74 * field.offsetWidth
            : visible - (slot.y + slot.h - 128),
        };
        root.style.setProperty("--overflow", `${overflow}px`);
        root.style.setProperty("--strip", `${dots.offsetHeight}px`);

        const bottoms = texts.map((text) => text.offsetTop + text.offsetHeight);
        [closed, open].forEach((still, i) => {
          const textBottom = bottoms[i];
          const at = placeStill(still, { layout, width, visible, textBottom });
          images[i].style.setProperty("--x", `${at.x}px`);
          images[i].style.setProperty("--y", `${at.y}px`);
          images[i].style.setProperty("--w", `${at.width}px`);
        });

        if (!story) return;
        const [ex, ey] = getComputedStyle(photo.querySelector("img")!)
          .objectPosition.split(" ")
          .map((value) => Number.parseFloat(value) / 100);
        story.mide({
          ancho: width,
          alto: height,
          visible,
          hueco: slot,
          encuadre: [ex, ey],
          disposicion: landscape ? "lado" : "pila",
          textos: bottoms,
        });
        paint();
      };

      const drive = gsap.quickTo(advance, "px", {
        duration: 0.4,
        ease: "power3.out",
        onUpdate: paint,
      });

      /** Lleva la historia a una posición de una vez, sin suavizado. */
      const jump = (px: number) => {
        advance.px = px;
        drive(px, px);
      };

      const deliver = () => {
        if (!landsInShowcase || delivery) return;
        delivery = createDelivery(root, { repaint: paint, signal });
      };

      /** La historia completa. Solo se llama cuando el cambio no se ve. */
      const goLive = () => {
        const position = storyScroll();
        const isRunning = root.dataset.mode === "late";
        window.clearTimeout(reliefTimer);
        gsap.killTweensOf(catchUp);
        root.dataset.mode = "live";
        delete root.dataset.still;
        root.removeAttribute("data-near-start");
        root.removeAttribute("data-near-end");
        deliver();
        if (!isRunning || position <= metrics.overflow) jump(position);
        measure();
      };

      /** El 3D releva a la imagen fija donde va la historia. */
      const goLate = () => {
        const isOpen = root.dataset.still === "open";
        catchUp.from = isOpen ? 1 : CLOSED_AT;
        catchUp.done = 0;
        root.dataset.mode = "late";
        deliver();
        jump(storyScroll());
        measure();
        const goal = Math.max(CLOSED_AT, boxProgress(advance.px));
        gsap.to(catchUp, {
          done: 1,
          delay: RELIEF / 1000,
          duration: 0.35 + Math.abs(goal - catchUp.from) * 1.5,
          ease: "power2.inOut",
          onUpdate: paint,
        });
        reliefTimer = window.setTimeout(
          () => delete root.dataset.still,
          RELIEF
        );
      };

      /** Mientras no haya 3D: los textos y la caja, cerrada o abierta. */
      const wait = (position: number) => {
        const b = boxProgress(position);
        if (root.dataset.mode !== "waiting") root.dataset.mode = "waiting";
        const [hasClosed, hasOpen] = images.map(
          (image) => image.dataset.loaded !== undefined
        );
        // La abierta se pide apenas llega la cerrada, que sigue mientras tanto
        root.toggleAttribute("data-near-end", hasClosed);
        const isOpen = b >= OPENS_AT && hasOpen;
        const shot = isOpen ? "open" : "closed";
        if (root.dataset.still !== shot) root.dataset.still = shot;
        showTexts(b);
      };

      /** Decide cómo sigue la historia según dónde va la página. */
      const update = () => {
        const position = storyScroll();
        const { overflow, height } = metrics;
        const isCovered = position <= overflow;
        const isPast = position > storyEnd() + 2 * height;

        if (!story) {
          if (position > 0) wait(position);
        } else if (root.dataset.mode === "live") {
          follow(position);
        } else if (isCovered || isPast) {
          goLive();
        } else if (root.dataset.mode !== "late") {
          // Con la vitrina ya a la vista los productos no pueden salir de la caja
          if (position <= storyEnd()) goLate();
        } else {
          const isCoverGone = position > overflow + height;
          const hasPassed = boxProgress(advance.px) > CLOSED_AT;
          if (isCoverGone && hasPassed && catchUp.done === 1) goLive();
          follow(position);
        }
      };

      const follow = (px: number) => {
        const finish = storyEnd();
        if (px > finish && lastRequest > finish) {
          // Pasado el final solo se dibuja si hay productos que entregar y la caja no se ha ido
          const isInView = px - finish <= metrics.height;
          if (delivery && (isInView || !delivery.isOver())) paint();
          return;
        }
        lastRequest = px;
        drive(px);
      };

      const request = () => {
        if (isRequested) return;
        isRequested = true;
        const start = async () => {
          const storyModule = await load();
          const created = await storyModule.creaHistoria(canvas, {
            base: BASE,
            foto: `${BASE}/foto.webp`,
            manos: `${BASE}/manos.webp`,
          });
          if (signal.aborted) {
            created.destruye();
            return;
          }
          story = created;
          update();
        };
        // Si no llega, siguen las imágenes fijas
        start().catch(() => undefined);
      };

      measure();
      showTexts(boxProgress(storyScroll()));
      ScrollTrigger.addEventListener("refreshInit", measure);
      window.addEventListener("scroll", update, { passive: true, signal });
      images.forEach((image) => {
        const reveal = () => {
          image.dataset.loaded = "";
          if (root.dataset.mode === "waiting") update();
          request();
        };
        if (image.complete && image.naturalWidth > 0) reveal();
        image.addEventListener("load", reveal, { signal });
      });

      // La caja responde apenas al puntero, solo con ratón
      const finePointer = window.matchMedia(
        "(hover: hover) and (pointer: fine)"
      );
      const gaze = { x: 0, y: 0 };
      const orbit = {
        duration: 0.9,
        ease: "power3",
        onUpdate: () => {
          story?.apunta(gaze.x, gaze.y);
          paint();
        },
      };
      const turnX = gsap.quickTo(gaze, "x", { duration: 0.9, ease: "power3" });
      const turnY = gsap.quickTo(gaze, "y", orbit);
      stage.addEventListener(
        "pointermove",
        (event) => {
          if (!finePointer.matches || !story) return;
          turnX((event.clientX / window.innerWidth) * 2 - 1);
          turnY((event.clientY / window.innerHeight) * 2 - 1);
        },
        { passive: true, signal }
      );

      // Con teclado, el foco lleva a la parte de la historia donde se ve el enlace
      root.addEventListener(
        "focusin",
        (event) => {
          const { overflow, retreat, travel } = metrics;
          const text = (event.target as HTMLElement).closest("[data-text]");
          const position = storyScroll();
          const base = window.scrollY - position;
          if (text) {
            const [start, end] =
              TEXT_RANGES[layout][texts.indexOf(text as HTMLElement)];
            const goal =
              base +
              overflow +
              retreat +
              travel * Math.min(1, (start + end) / 2);
            if (!text.hasAttribute("data-active")) window.scrollTo(0, goal);
          } else if (
            root.dataset.mode === "live" &&
            cover.contains(event.target as Node)
          ) {
            if (position > overflow) window.scrollTo(0, base + overflow);
          }
        },
        { signal }
      );

      canvas.addEventListener(
        "webglcontextlost",
        (event) => {
          event.preventDefault();
          delivery?.destroy();
          delivery = null;
          story = null;
          releaseCover();
          wait(storyScroll());
        },
        { signal }
      );

      // La portada va primero: la caja se pide cuando la página ya cargó, o antes
      // si alguien empieza a bajar. Llega la imagen y detrás el 3D, que pesa
      // treinta veces más: al tiempo, le quitaría la red.
      const requestSoon = () => {
        if (requestTimer) return;
        root.toggleAttribute("data-near-start", !story);
        requestTimer = window.setTimeout(request, STILL_FIRST);
      };
      if (document.readyState === "complete") requestSoon();
      else {
        window.addEventListener("load", requestSoon, { once: true, signal });
      }
      window.addEventListener("scroll", requestSoon, { once: true, signal });

      return () => {
        controller.abort();
        window.clearTimeout(requestTimer);
        window.clearTimeout(reliefTimer);
        ScrollTrigger.removeEventListener("refreshInit", measure);
        gsap.killTweensOf([advance, catchUp, gaze]);
        releaseCover();
        root.style.removeProperty("--overflow");
        root.style.removeProperty("--strip");
        root.removeAttribute("data-near-start");
        root.removeAttribute("data-near-end");
        delete root.dataset.mode;
        delete root.dataset.still;
        delivery?.destroy();
        story?.destruye();
      };
    };

    if (prefersLessData() || !("WebGL2RenderingContext" in window)) {
      root.dataset.mode = "static";
      return () => {
        delete root.dataset.mode;
      };
    }

    // Si alguien pide menos movimiento a mitad de camino, todo se deshace
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", begin);
    return () => media.revert();
  }, [closed, landsInShowcase, load, open]);

  return (
    <div ref={sectionRef} className={styles.story}>
      <div ref={coverRef} className={styles.cover}>
        {children}
      </div>
      <section
        ref={trackRef}
        className={styles.track}
        aria-labelledby="box-story-title"
      >
        <a href="#tras-la-historia" className={styles.skip}>
          Saltar la historia
        </a>
        <div ref={stageRef} className={styles.stage}>
          {[closed, open].map((still) => (
            <Image
              key={still.src}
              className={cn(
                styles.still,
                still === closed ? styles.closed : styles.open
              )}
              data-shot=""
              src={still.src}
              alt={still.alt}
              width={still.width}
              height={still.height}
              sizes="(min-width: 64rem) 58vw, (min-resolution: 2.5dppx) 90vw, 100vw"
            />
          ))}
          <canvas
            ref={canvasRef}
            className={styles.canvas}
            aria-hidden="true"
          />
          <div className={styles.texts}>
            <div className={styles.text} data-text="1">
              <h2 id="box-story-title">La historia detrás de cada entrega</h2>
              <p>
                Antes de llegar a tus manos, cada caja pasa por el equipo que la
                recibe, la prepara y la lleva.
              </p>
            </div>
            <div className={styles.text} data-text="2">
              <h2>Mucho más que productos</h2>
              <p>
                Hay una red de aliados que comparte nuestro compromiso de llegar
                cada día más lejos.
              </p>
              <Link href="/aliados-comerciales">
                Conoce a todos los aliados
              </Link>
            </div>
          </div>
        </div>
      </section>
      <div id="tras-la-historia" className={styles.anchor} />
    </div>
  );
}
