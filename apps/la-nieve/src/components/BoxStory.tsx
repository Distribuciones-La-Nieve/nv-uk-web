"use client";

import { useRef, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersLessData, useSafeEffect } from "@corporativo/site-kit/scenes";
import {
  clamp,
  smooth,
  type BoxImage,
  type BoxOpening,
  type Scene,
  type Viewport,
} from "./boxGeometry";
import { createFlatStory } from "./flatStory";
import { hasGraphicsCard } from "./graphicsCard";
import { createDelivery, type Handoff } from "./productDelivery";
import styles from "./BoxStory.module.css";

gsap.registerPlugin(ScrollTrigger);

/** Lo que comparten las dos versiones de la caja; lo propio de cada una va en `BoxContents`. */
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
/** Milisegundos que el 3D espera, como mucho, a las imágenes del dibujo plano. */
const FLAT_FIRST = 3000;
/** Milisegundos que puede tardar un paso del arranque del 3D sin que se note al bajar. */
const LIGHT = 30;
/** Milisegundos sin desplazarse que ya cuentan como una pausa. */
const PAUSE = 250;
/** Milisegundos que el 3D espera, como mucho, a que haya una pausa. */
const PATIENCE = 2000;
/** Cuánto se puede adelantar o atrasar, en avance, la caja con la que entra el 3D. */
const NEAR = 0.04;
/** Avance en que el 3D pierde esa diferencia. */
const BLEND = 0.08;
/** Milisegundos entre un cuadro y otro desde los que el 3D se ve a saltos. */
const CHOPPY = 45;
/** Milisegundos de atraso acumulado con los que se deja el 3D. */
const LAG_LIMIT = 600;
/** Milisegundos que se espera, como mucho, a tener con qué dibujar la caja. */
const LAST_CALL = 20000;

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
  /**
   * Con `entrega` devuelve cuánto llevan del viaje a la vitrina, de 0 a 1. `toma`
   * es el avance con que se ve abierta la caja, si no es `avance`.
   */
  dibuja(
    retiro: number,
    avance: number,
    ventana: Viewport,
    entrega?: Handoff,
    toma?: number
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

/** Lo que sale de la caja: su módulo 3D y sus imágenes. */
export interface BoxContents {
  readonly load: () => Promise<StoryModule>;
  /** La caja abierta. Es también lo que ve quien navega sin animaciones. */
  readonly open: BoxImage & { readonly alt: string };
  /** La apertura en imágenes, para dibujarla sin el 3D. */
  readonly opening: BoxOpening;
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
 * La historia detrás de cada entrega. El azul de la portada se retira y la foto
 * crece hacia las manos hasta llenar la pantalla; luego el azul vuelve como una
 * ola, se lleva todo menos la caja, y ella se abre con el scroll para mostrar a
 * los aliados.
 *
 * Se ve completa desde el primer desplazamiento, haya llegado o no el 3D: la
 * empieza un dibujo plano, con la foto que ya está en la portada y la apertura en
 * imágenes. El 3D lo releva cuando los dos muestran lo mismo, así que la caja
 * siempre va donde va el scroll. La página mide lo mismo desde el principio y nada
 * salta. `data-mode` dice quién dibuja:
 *
 * - `flat`: el dibujo plano (`flatStory.ts`). Sigue hasta el final si el 3D
 *   falla o el equipo no tiene tarjeta gráfica (`graphicsCard.ts`).
 * - `relay`: los dos, mientras el 3D aparece sobre el dibujo plano.
 * - `live`: el 3D. Si va a saltos por un rato, vuelve el dibujo plano.
 * - `static`: con ahorro de datos, si el navegador no deja dibujar o si no llega
 *   nada con qué hacerlo, una imagen y los textos, sin recorrido. Sin JavaScript o
 *   con menos movimiento es igual, y sin atributo.
 */
export function BoxStory({
  children,
  contents,
}: {
  children: ReactNode;
  contents: BoxContents;
}) {
  const { load, open, opening, landsInShowcase } = contents;
  const sectionRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const flatRef = useRef<HTMLCanvasElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useSafeEffect(() => {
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
      /** Dónde entró el 3D y cuánto se adelantaba (o atrasaba) la caja que encontró. */
      const entry = { b: 0, gap: 0 };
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
      /** Las imágenes del dibujo plano ya llegaron, o fallaron. */
      let isFlatSettled = false;
      let lastRequest = 0;
      let lastScroll = -PAUSE;
      /** El último cuadro del 3D y cuánto atraso lleva junto. */
      const pace = { frame: 0, time: 0, lag: 0 };
      let isChoppy = false;

      const isFlatShown = () => root.dataset.mode !== "live";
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
        if (isFlatShown()) flat.draw(a, b, viewport);
        if (!story) {
          enter();
          return;
        }
        // Entró con la caja como estaba dibujada: la diferencia se pierde al avanzar
        const rest = 1 - Math.abs(b - entry.b) / BLEND;
        if (rest <= 0) entry.gap = 0;
        const pose = b + entry.gap * Math.max(0, rest);
        const trip = story.dibuja(a, b, viewport, handoff, pose);
        delivery?.write(trip ?? 0, scene.height);
        watchPace();
      };

      const flat = createFlatStory(flatCanvas, {
        hero: image,
        open,
        opening,
        // Con el 3D a la vista, sus imágenes solo se están preparando
        repaint: () => {
          if (isFlatShown()) paint();
        },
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

        if (isFlatShown()) flat.measure(scene);
        story?.mide({
          ancho: scene.width,
          alto: height,
          visible,
          hueco: slot,
          encuadre: scene.focus,
          disposicion: landscape ? "lado" : "pila",
          textos: scene.textBottoms,
        });
      };

      const refresh = () => {
        measure();
        paint();
      };

      /** Deja el 3D: el dibujo plano sigue por el resto de la visita. */
      const dropStory = () => {
        delivery?.destroy();
        delivery = null;
        story = null;
        arrived = null;
        root.dataset.mode = "flat";
        refresh();
      };

      /**
       * Una tarjeta gráfica débil mueve el 3D a saltos. El dibujo plano casi no la
       * usa: si el 3D se atrasa por un rato, sigue él.
       */
      const watchPace = () => {
        const { frame } = gsap.ticker;
        if (isChoppy || isFlatShown() || frame === pace.frame) return;
        const now = performance.now();
        // Solo cuentan cuadros seguidos: entre un gesto y otro no se dibuja
        if (frame === pace.frame + 1) {
          // Cada uno suma hasta un límite: un tropiezo suelto no alcanza
          const delay = Math.min(now - pace.time - CHOPPY, LAG_LIMIT / 4);
          pace.lag = Math.max(0, pace.lag + delay);
        }
        pace.frame = frame;
        pace.time = now;
        if (pace.lag < LAG_LIMIT) return;

        isChoppy = true;
        void flat.load().then(() => {
          const choppy = story;
          // Sin imágenes no habría qué mostrar: mejor a saltos
          if (signal.aborted || !choppy || !flat.isReady()) return;
          dropStory();
          choppy.destruye();
        });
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
       * El 3D releva al dibujo plano con la caja tal como estaba: así, ni quieta se
       * nota el cambio. Si al dibujo le falta la imagen que toca, espera a que llegue
       * o a que el scroll pase por donde sí la hay: que la caja se devuelva o corra a
       * alcanzarlo parece un reinicio. Si la imagen falló, no espera más.
       */
      const enter = () => {
        if (!arrived) return;
        const position = storyScroll();
        const isPast = position > storyEnd() + 2 * scene.height;
        // Con la vitrina ya a la vista los productos no pueden salir de la caja
        if (!isPast && position > storyEnd()) return;
        const b = boxProgress(advance.px);
        const gap = isPast ? 0 : flat.gapAt(b);
        if (Math.abs(gap) > NEAR && !isFlatSettled) return;

        Object.assign(entry, { b, gap });
        story = arrived;
        arrived = null;
        root.dataset.mode = "relay";
        if (landsInShowcase) {
          delivery = createDelivery(root, { repaint: paint, signal });
        }
        if (isPast) jump(position);
        refresh();
      };
      // En el CSS, el 3D aparece sobre el dibujo plano (`relieve`)
      canvas.addEventListener(
        "animationend",
        () => {
          root.dataset.mode = "live";
          flat.clear();
        },
        { signal }
      );

      /** Hasta cuándo espera el 3D a que haya una pausa. */
      let patience = 0;
      /** Lo que ha tardado el paso más pesado de su arranque, en milisegundos. */
      let heaviest = 0;
      /**
       * Se espera antes de cada paso pesado del arranque del 3D. Un equipo rápido los
       * hace sin que se note. En uno lento frenan la página: si alguien está bajando
       * sigue el dibujo plano, que no los necesita, y ellos van en la primera pausa.
       */
      const calm = async () => {
        await wait(0);
        patience ||= performance.now() + PATIENCE;
        while (
          !signal.aborted &&
          heaviest > LIGHT &&
          performance.now() < Math.min(lastScroll + PAUSE, patience)
        ) {
          await wait(50);
        }
        // El paso empieza apenas termina esta función, y el aviso espera a que acabe
        const start = performance.now();
        window.setTimeout(() => {
          heaviest = Math.max(heaviest, performance.now() - start);
        });
      };

      const update = () => {
        enter();
        follow(storyScroll());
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

      /**
       * Deja la versión fija. Quien iba por la historia la ve de frente, y quien ya la
       * había pasado sigue donde estaba, aunque arriba la página mida menos.
       */
      const giveUp = () => {
        const position = storyScroll();
        const isPast = position > storyEnd();
        const isInside = !isPast && position > metrics.overflow;
        const { bottom } = root.getBoundingClientRect();
        media.revert();
        root.dataset.mode = "static";
        if (isPast) {
          window.scrollBy(0, root.getBoundingClientRect().bottom - bottom);
        }
        if (isInside) track.scrollIntoView();
        ScrollTrigger.refresh();
      };

      /** Espera a `loads`. Si no queda con qué dibujar la caja, deja la versión fija. */
      const settle = async (loads: Promise<unknown>) => {
        await Promise.race([loads, wait(LAST_CALL)]);
        if (!signal.aborted && !story && !arrived && !flat.isReady()) giveUp();
      };

      const requestStory = async () => {
        if (signal.aborted || !hasGraphicsCard()) return;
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
        enter();
      };

      // La portada va primero: lo demás se pide cuando la página ya cargó, o antes
      // si alguien empieza a bajar. Llegan las imágenes del dibujo plano y detrás
      // el 3D, que pesa 1 MB: al tiempo, les quitaría la red.
      const request = async () => {
        if (isRequested) return;
        isRequested = true;
        // En su propia tarea: junto con el arranque de la página, tantos pedidos la frenan
        await wait(0);
        if (signal.aborted) return;
        const flatLoad = flat.load().then(() => {
          isFlatSettled = true;
        });
        await Promise.race([flatLoad, wait(FLAT_FIRST)]);
        // Si el 3D no llega, sigue el dibujo plano
        const storyLoad = requestStory().catch(() => undefined);
        await settle(Promise.all([flatLoad, storyLoad]));
      };
      const requestSoon = () => void request();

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
          // También avisa cuando lo suelta `watchPace`
          if (!story && !arrived) return;
          event.preventDefault();
          dropStory();
          void settle(flat.load());
        },
        { signal }
      );

      return () => {
        controller.abort();
        ScrollTrigger.removeEventListener("refreshInit", refresh);
        gsap.killTweensOf([advance, gaze, cover, flatCanvas]);
        releaseCover();
        // Si ya salió de la página no hace falta, y GSAP la mediría entera
        if (root.isConnected) {
          gsap.set([cover, flatCanvas], { clearProps: "transform" });
        }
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
    media.add("(prefers-reduced-motion: no-preference)", () => {
      try {
        return begin();
      } catch (error) {
        console.error(error);
        root.dataset.mode = "static";
      }
    });
    return () => media.revert();
  }, [landsInShowcase, load, open, opening]);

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
          <div className={styles.canvases} aria-hidden="true">
            <canvas ref={flatRef} className={styles.flat} />
            <canvas ref={canvasRef} className={styles.canvas} />
          </div>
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
