"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersLessData } from "@corporativo/site-kit/scenes";
import {
  BEATS,
  clamp,
  mix,
  smooth,
  type BoxShot,
  type Scene,
  type Viewport,
} from "./boxGeometry";
import { createFlatStory } from "./flatStory";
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
/** Milisegundos en que el 3D aparece sobre el dibujo plano; igual que en el CSS. */
const RELIEF = 280;
/** Milisegundos que el 3D espera, como mucho, a las imágenes del dibujo plano. */
const FLAT_FIRST = 1200;
/** Milisegundos sin desplazarse que ya cuentan como una pausa. */
const PAUSE = 250;

const wait = (milliseconds: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, milliseconds));

/**
 * El módulo 3D se compila aparte, con sus propios nombres. Sus fuentes están en
 * `assets/caja-3d`.
 */
interface Story {
  mide(medidas: {
    ancho: number;
    alto: number;
    visible: number;
    hueco: Scene["slot"];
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
    opciones: {
      base: string;
      foto: string;
      manos: string;
      /** Se espera antes de cada paso pesado del arranque. */
      pausa: () => Promise<void>;
    }
  ): Promise<Story>;
}

/** Lo que sale de la caja: su módulo 3D y la imagen con ella abierta. */
export interface BoxContents {
  readonly load: () => Promise<StoryModule>;
  readonly open: BoxShot & { readonly alt: string };
  /** Dos productos terminan en la primera pieza de la vitrina de aliados (`data-landing`). */
  readonly landsInShowcase?: boolean;
}

/** Trae un módulo ya compilado de `public`, sin que Next lo vuelva a empaquetar. */
export function loadStory(path: string) {
  return import(
    /* webpackIgnore: true */ /* turbopackIgnore: true */ path
  ) as Promise<StoryModule>;
}

/**
 * Nueve cajas de cartón con el logotipo de un aliado: la versión anterior, que
 * se conserva de respaldo.
 */
const CARTONS: BoxContents = {
  load: () => loadStory(`${BASE}/historia.js`),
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

/**
 * La historia detrás de cada entrega. El azul de la portada se retira y la foto
 * crece hacia las manos hasta llenar la pantalla; luego el azul vuelve como una
 * ola, se lleva todo menos la caja, y ella se abre con el scroll para mostrar a
 * los aliados.
 *
 * Se ve completa desde el primer desplazamiento, haya llegado o no el 3D: la
 * empieza un dibujo plano, con la foto que ya está en la portada, y el 3D lo
 * releva donde vaya. La página mide lo mismo desde el principio, así que nada
 * salta. `data-mode` dice quién dibuja:
 *
 * - `flat`: el dibujo plano (`flatStory.ts`). Sigue hasta el final si el 3D
 *   falla o no hay WebGL 2.
 * - `relay`: el 3D llegó con la caja ya girando. Aparece encima, en la misma
 *   toma, y se pone al día con el scroll.
 * - `live`: el 3D.
 * - `static`: con ahorro de datos, una imagen y los textos, sin recorrido. Sin
 *   JavaScript o con menos movimiento es igual, y sin atributo.
 */
export function BoxStory({
  children,
  contents = CARTONS,
}: {
  children: ReactNode;
  contents?: BoxContents;
}) {
  const { load, open, landsInShowcase } = contents;
  const sectionRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const flatRef = useRef<HTMLCanvasElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = sectionRef.current;
    const cover = coverRef.current;
    const track = trackRef.current;
    const stage = stageRef.current;
    const flatCanvas = flatRef.current;
    const canvas = canvasRef.current;
    const hero = cover?.querySelector<HTMLElement>("#hero");
    const field = hero?.firstElementChild as HTMLElement | null | undefined;
    const photo = field?.firstElementChild as HTMLElement | null | undefined;
    const image = photo?.querySelector("img");
    const content = field?.lastElementChild as HTMLElement | null | undefined;
    const curve = field?.querySelector<SVGElement>("svg");
    const dots = hero?.lastElementChild as HTMLElement | null | undefined;
    if (!root || !cover || !track || !stage || !flatCanvas || !canvas) return;
    if (!hero || !field || !photo || !image) return;
    if (!content || !dots || !curve) return;

    /** Prepara la historia y devuelve cómo deshacerla. */
    const begin = () => {
      // Un navegador que no conoce `scripting` se queda con la versión fija.
      if (getComputedStyle(stage).position !== "sticky") return;

      const controller = new AbortController();
      const { signal } = controller;
      const texts = [...stage.querySelectorAll<HTMLElement>("[data-text]")];
      const advance = { px: 0 };
      /** Cuánto lleva el 3D poniéndose al día, y desde qué avance. */
      const catchUp = { from: 0, done: 1 };
      let story: Story | null = null;
      /** El 3D ya cargado que espera el momento de entrar. */
      let arrived: Story | null = null;
      let delivery: ReturnType<typeof createDelivery> = null;
      let scene: Scene = {
        layout: "stack",
        width: 0,
        height: 0,
        visible: 0,
        slot: { x: 0, y: 0, w: 0, h: 0 },
        focus: [0.5, 0.5],
        textBottoms: [0, 0],
      };
      let metrics = {
        overflow: 0,
        retreat: 1,
        travel: 1,
        exitDistance: 0,
        fieldHeight: 1,
        strip: 0,
      };
      let isRequested = false;
      let reliefTimer = 0;
      let lastRequest = 0;
      let lastScroll = -PAUSE;

      const storyScroll = () => -root.getBoundingClientRect().top;
      const storyEnd = () =>
        metrics.overflow + metrics.retreat + metrics.travel;
      const boxProgress = (px: number) =>
        clamp((px - metrics.overflow - metrics.retreat) / metrics.travel);

      const showTexts = (b: number) => {
        texts.forEach((text, i) => {
          const [start, end] = TEXT_RANGES[scene.layout][i];
          text.toggleAttribute("data-active", b >= start && b < end);
        });
      };

      /**
       * Retira el azul de la portada.
       *
       * @param a Cuánto se ha retirado, de 0 a 1.
       * @returns La parte de la pantalla donde deja ver la foto.
       */
      const moveCover = (position: number, a: number): Viewport => {
        const { width, height, slot } = scene;
        const { overflow, exitDistance, fieldHeight, strip } = metrics;
        const rise = overflow - clamp(position, 0, overflow);
        const isSide = scene.layout === "side";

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
        return isSide
          ? [
              Math.max(0, slot.x + exitDistance * exit),
              ceiling,
              width,
              Math.min(height, floor + (height - floor) * 1.02 * dropped),
            ]
          : [0, ceiling, width, Math.min(height, floor + exitDistance * exit)];
      };

      const paint = () => {
        // Se lee antes de escribir estilos: así el navegador no recalcula dos veces.
        const position = storyScroll();
        const handoff = delivery?.read(position - storyEnd());
        const a = clamp((advance.px - metrics.overflow) / metrics.retreat);
        const b = boxProgress(advance.px);
        const viewport = moveCover(position, a);
        showTexts(b);
        if (!story) {
          flat.draw(a, b, viewport);
          return;
        }
        const shown = mix(catchUp.from, b, catchUp.done);
        const trip = story.dibuja(a, shown, viewport, handoff);
        delivery?.write(trip ?? 0, scene.height);
      };

      const flat = createFlatStory(flatCanvas, {
        hero: image,
        open,
        repaint: paint,
      });

      const releaseCover = () => {
        cover.removeAttribute("data-retreat");
        cover.removeAttribute("data-outside");
        gsap.set([field, content, dots, curve], {
          clearProps: "transform,opacity",
        });
      };

      /** Mide la página y ajusta los dos lienzos. Después hay que dibujar. */
      const measure = () => {
        releaseCover();
        const landscape = window.matchMedia(
          "(min-width: 40rem) and (orientation: landscape)"
        ).matches;
        const layout = landscape ? "side" : "stack";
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
        const [focusX, focusY] = getComputedStyle(image)
          .objectPosition.split(" ")
          .map((value) => Number.parseFloat(value) / 100);
        scene = {
          layout,
          width: document.documentElement.clientWidth,
          height,
          visible,
          slot,
          focus: [focusX, focusY],
          textBottoms: texts.map((text) => text.offsetTop + text.offsetHeight),
        };
        metrics = {
          overflow,
          retreat: visible * RETREAT[layout],
          travel: visible * TRAVEL[layout],
          exitDistance: landscape
            ? -0.74 * field.offsetWidth
            : visible - (slot.y + slot.h - 128),
          fieldHeight: field.offsetHeight,
          strip: dots.offsetHeight,
        };
        root.style.setProperty("--overflow", `${overflow}px`);
        root.style.setProperty("--strip", `${dots.offsetHeight}px`);

        if (!story) flat.measure(scene);
        else {
          story.mide({
            ancho: scene.width,
            alto: height,
            visible,
            hueco: slot,
            encuadre: scene.focus,
            disposicion: landscape ? "lado" : "pila",
            textos: scene.textBottoms,
          });
        }
      };

      const refresh = () => {
        measure();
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

      /**
       * El 3D releva al dibujo plano. Mientras la caja está como en la foto, los
       * dos dibujan lo mismo y basta cambiar uno por otro. Si ya giró, aparece
       * encima, en la toma que se ve, y de ahí se pone al día con el scroll.
       */
      const takeOver = (created: Story, isPast: boolean) => {
        const position = storyScroll();
        const goal = boxProgress(isPast ? position : advance.px);
        const shown = isPast ? goal : flat.shownAt(goal);
        const isSame = isPast || goal <= BEATS.turn[0];
        if (isPast) jump(position);
        story = created;
        catchUp.from = shown;
        catchUp.done = isSame ? 1 : 0;
        root.dataset.mode = isSame ? "live" : "relay";
        if (landsInShowcase) {
          delivery = createDelivery(root, { repaint: paint, signal });
        }
        refresh();
        if (isSame) {
          flat.clear();
          return;
        }
        gsap.to(catchUp, {
          done: 1,
          delay: RELIEF / 1000,
          duration: 0.35 + Math.abs(goal - shown) * 1.5,
          ease: "power2.inOut",
          onUpdate: paint,
        });
        reliefTimer = window.setTimeout(() => {
          root.dataset.mode = "live";
          flat.clear();
        }, RELIEF);
      };

      /**
       * Arrancar el 3D frena la página un instante. Mientras el dibujo plano se ve
       * igual que él, espera a que la persona haga una pausa.
       */
      const calm = async () => {
        await wait(0);
        while (
          !signal.aborted &&
          performance.now() - lastScroll < PAUSE &&
          boxProgress(advance.px) < BEATS.turn[0]
        ) {
          await wait(50);
        }
      };

      const update = () => {
        const position = storyScroll();
        if (arrived) {
          const isPast = position > storyEnd() + 2 * scene.height;
          // Con la vitrina ya a la vista los productos no pueden salir de la caja
          if (isPast || position <= storyEnd()) {
            takeOver(arrived, isPast);
            arrived = null;
          }
        }
        follow(position);
      };

      const follow = (px: number) => {
        const finish = storyEnd();
        if (px > finish && lastRequest > finish) {
          // Pasado el final solo se dibuja si hay productos que entregar y la caja no se ha ido
          const isInView = px - finish <= scene.height;
          if (delivery && (isInView || !delivery.isOver())) paint();
          return;
        }
        lastRequest = px;
        drive(px);
      };

      // La portada va primero: lo demás se pide cuando la página ya cargó, o antes
      // si alguien empieza a bajar. Llegan las imágenes del dibujo plano y detrás
      // el 3D, que pesa 1 MB: al tiempo, les quitaría la red.
      const request = async () => {
        if (isRequested) return;
        isRequested = true;
        await Promise.race([flat.load(), wait(FLAT_FIRST)]);
        if (signal.aborted || !("WebGL2RenderingContext" in window)) return;
        const storyModule = await load();
        const created = await storyModule.creaHistoria(canvas, {
          base: BASE,
          foto: `${BASE}/foto.webp`,
          manos: `${BASE}/manos.webp`,
          pausa: calm,
        });
        await calm();
        // Con poca memoria, el celular puede soltar el 3D mientras llega
        const isLost = canvas.getContext("webgl2")?.isContextLost();
        if (signal.aborted || isLost) {
          created.destruye();
          return;
        }
        arrived = created;
        update();
      };
      // Si el 3D no llega, sigue el dibujo plano
      const requestSoon = () => void request().catch(() => undefined);

      root.dataset.mode = "flat";
      measure();
      const start = storyScroll();
      const lift = start - metrics.overflow;
      if (lift > 0 && lift < scene.height) {
        // Alguien bajó antes de que la página respondiera: la portada ya iba subiendo.
        // Vuelve a su lugar mientras se retira, sin saltar.
        jump(metrics.overflow);
        gsap.from([cover, flatCanvas], {
          y: -lift,
          duration: 0.4,
          ease: "power3.out",
          clearProps: "transform",
        });
        drive(start);
      } else {
        jump(start);
      }
      paint();
      ScrollTrigger.addEventListener("refreshInit", refresh);
      const handleScroll = () => {
        lastScroll = performance.now();
        update();
      };
      window.addEventListener("scroll", handleScroll, {
        passive: true,
        signal,
      });
      window.addEventListener("scroll", requestSoon, { once: true, signal });
      if (document.readyState === "complete") requestSoon();
      else {
        window.addEventListener("load", requestSoon, { once: true, signal });
      }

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
              TEXT_RANGES[scene.layout][texts.indexOf(text as HTMLElement)];
            const goal =
              base +
              overflow +
              retreat +
              travel * Math.min(1, (start + end) / 2);
            if (!text.hasAttribute("data-active")) window.scrollTo(0, goal);
          } else if (
            position > overflow &&
            cover.contains(event.target as Node)
          ) {
            window.scrollTo(0, base + overflow);
          }
        },
        { signal }
      );

      canvas.addEventListener(
        "webglcontextlost",
        (event) => {
          event.preventDefault();
          window.clearTimeout(reliefTimer);
          delivery?.destroy();
          delivery = null;
          story = null;
          arrived = null;
          root.dataset.mode = "flat";
          refresh();
          void flat.load();
        },
        { signal }
      );

      return () => {
        controller.abort();
        window.clearTimeout(reliefTimer);
        ScrollTrigger.removeEventListener("refreshInit", refresh);
        gsap.killTweensOf([advance, catchUp, gaze, cover, flatCanvas]);
        releaseCover();
        gsap.set([cover, flatCanvas], { clearProps: "transform" });
        root.style.removeProperty("--overflow");
        root.style.removeProperty("--strip");
        delete root.dataset.mode;
        delivery?.destroy();
        flat.clear();
        (story ?? arrived)?.destruye();
      };
    };

    if (prefersLessData()) {
      root.dataset.mode = "static";
      return () => {
        delete root.dataset.mode;
      };
    }

    // Si alguien pide menos movimiento a mitad de camino, todo se deshace
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", begin);
    return () => media.revert();
  }, [landsInShowcase, load, open]);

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
          <Image
            className={styles.still}
            src={open.src}
            alt={open.alt}
            width={open.width}
            height={open.height}
            sizes="(min-width: 64rem) 58vw, (min-resolution: 2.5dppx) 90vw, 100vw"
          />
          <canvas ref={flatRef} className={styles.flat} aria-hidden="true" />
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
