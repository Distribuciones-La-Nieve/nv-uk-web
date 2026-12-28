"use client";

import { useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import gsap from "gsap";
import {
  cameraAt,
  computeEntry,
  framePhoto,
  getPhotoPlaceholder,
  type CameraEntry,
  type Point,
  type SiteConfig,
  useSafeEffect,
} from "@corporativo/site-kit/scenes";
import styles from "./TechnologyBubbles.module.css";

/** La foto de cada tema, en el mismo orden en que los presenta el sitio. */
const SCENES: readonly {
  photo: string;
  alt: string;
  /** Qué parte de la foto conservar al recortarla, de 0 a 1. */
  focus: Point;
  /** Dónde está la burbuja que lleva a la foto siguiente, en sus píxeles. */
  bubble: { x: number; y: number; r: number };
}[] = [
  {
    photo: "/images/technology/proyectos.png",
    alt: "Equipo que revisa un plan de rutas y cifras sobre la pared",
    focus: [0.36, 0.12],
    bubble: { x: 672, y: 240, r: 74 },
  },
  {
    photo: "/images/technology/infraestructura-operaciones.png",
    alt: "Una persona con chaleco rojo registra un pedido en la bodega",
    focus: [0.12, 0.5],
    bubble: { x: 498, y: 618, r: 74 },
  },
  {
    photo: "/images/technology/soluciones-transformacion-digital.png",
    alt: "Equipo que consulta rutas y datos de la operación en sus pantallas",
    focus: [0.3, 0.5],
    bubble: { x: 555, y: 592, r: 86 },
  },
];

/** Radio mínimo en pantalla: que se pueda tocar con el dedo. */
const MIN_RADIUS = 44;

/** Onda que señala la burbuja al aparecer. */
const RIPPLE: Keyframe[] = [
  { opacity: 0.95, transform: "scale(1)" },
  { opacity: 0, transform: "scale(1.7)" },
];

/**
 * Tecnología de Unimarka: en cada foto hay una burbuja y dentro de ella ya se ve
 * la siguiente. Al tocarla se infla hasta llenar la escena, como si la cámara
 * entrara; elegir el tema anterior la devuelve a su tamaño. Tras la última
 * vuelve la primera.
 *
 * Los nombres hacen lo mismo con teclado y lector de pantalla. Sin JavaScript
 * se leen los tres temas; con movimiento reducido, la foto se funde.
 */
export function TechnologyBubbles({ site }: { site: SiteConfig }) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const travelTo = useRef<(index: number) => void>(null);
  const inflate = useRef<(amount: number) => void>(null);
  const [topic, setTopic] = useState(0);
  const { title, description, items } = site.innovation;
  const next = (topic + 1) % SCENES.length;

  useSafeEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const total = SCENES.length;
    const planes = gsap.utils.toArray<HTMLElement>("[data-plane]", viewport);
    const ring = viewport.querySelector<HTMLElement>("[data-ring]")!;
    const button = viewport.querySelector<HTMLElement>("[data-enter]")!;
    // La foto de afuera, cuánto se ha entrado en su burbuja y cuánto está inflada.
    const scene = { outside: 0, advance: 0, growth: 0 };
    let entries: CameraEntry[] = [];
    let radii: number[] = [];
    let timeline: gsap.core.Timeline | undefined;
    let pending: number | undefined;
    let ripple: Animation | undefined;

    const paint = () => {
      const { outside, advance, growth } = scene;
      const inside = (outside + 1) % total;
      const entry = entries[outside];
      const shot = cameraAt(entry, advance);
      const radius = radii[outside] * shot.magnification * growth;

      planes.forEach((plane, i) => {
        plane.style.visibility =
          i === outside || i === inside ? "visible" : "hidden";
        plane.style.zIndex = i === inside ? "3" : "1";
      });
      planes[outside].style.transform = shot.current;
      planes[outside].style.clipPath = "none";
      planes[inside].style.transform = shot.next;
      planes[inside].style.clipPath =
        `circle(${(radius / shot.size).toFixed(2)}px at ${entry.landing[0]}px ${entry.landing[1]}px)`;
      ring.style.transform = `translate(${shot.center[0]}px, ${shot.center[1]}px) scale(${((radius * 1.07 + 3 * growth) / 50).toFixed(4)})`;
    };

    const measure = () => {
      const width = viewport.clientWidth;
      const height = viewport.clientHeight;
      radii = [];
      entries = SCENES.map(({ bubble: { x, y, r }, focus }, i) => {
        const { scale } = framePhoto(focus, width, height);
        const half = Math.max(r, MIN_RADIUS / scale);
        radii.push(half * scale);
        return computeEntry(
          [
            [x - half, y - half],
            [x + half, y - half],
            [x + half, y + half],
            [x - half, y + half],
          ],
          0,
          focus,
          SCENES[(i + 1) % total].focus,
          width,
          height
        );
      });
      placeButton();
      paint();
    };

    /** El botón ocupa el lugar de la burbuja en reposo. */
    const placeButton = () => {
      const [x, y] = entries[scene.outside].opening;
      button.style.setProperty("--x", `${x}px`);
      button.style.setProperty("--y", `${y}px`);
      button.style.setProperty("--r", `${radii[scene.outside]}px`);
    };

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const sprout = () => {
      placeButton();
      gsap.killTweensOf(scene, "growth");
      if (reducedMotion.matches) {
        scene.growth = 1;
        paint();
        return;
      }
      gsap.to(scene, {
        growth: 1,
        duration: 0.9,
        ease: "elastic.out(1, 0.55)",
        onUpdate: paint,
      });
      // Dos veces, y luego se queda quieta.
      ripple = button.animate(RIPPLE, {
        pseudoElement: "::after",
        delay: 700,
        duration: 1500,
        easing: "cubic-bezier(0.23, 1, 0.32, 1)",
        iterations: 2,
      });
    };

    const arrive = () => {
      timeline = undefined;
      if (pending !== undefined && pending !== scene.outside) {
        const index = pending;
        pending = undefined;
        enter(index);
        return;
      }
      pending = undefined;
      sprout();
    };

    const enter = (index: number) => {
      gsap.killTweensOf(scene, "growth");
      ripple?.cancel();

      if (reducedMotion.matches) {
        Object.assign(scene, { outside: index, advance: 0, growth: 1 });
        placeButton();
        paint();
        planes[index].animate([{ opacity: 0 }, { opacity: 1 }], 220);
        return;
      }

      const forward = index === (scene.outside + 1) % total;
      timeline = gsap.timeline({ onUpdate: paint, onComplete: arrive });

      if (forward) {
        timeline
          .to(scene, { growth: 0.86, duration: 0.12, ease: "power2.out" })
          .to(scene, { growth: 1, duration: 0.3, ease: "power2.out" })
          .to(
            scene,
            { advance: 1, duration: 0.95, ease: "power2.inOut" },
            "<-0.02"
          )
          .add(() => {
            Object.assign(scene, { outside: index, advance: 0, growth: 0 });
          });
        return;
      }

      timeline
        .to(scene, { growth: 0, duration: 0.14, ease: "power2.out" })
        .add(() => {
          Object.assign(scene, { outside: index, advance: 1, growth: 1 });
        })
        .to(scene, { advance: 0, duration: 0.9, ease: "power2.inOut" })
        .to(
          scene,
          { growth: 0.84, duration: 0.14, ease: "power2.out" },
          "<0.76"
        );
    };

    travelTo.current = (index) => {
      if (timeline) {
        // Lo que ya empezó termina enseguida y luego sale hacia lo último pedido.
        pending = index;
        timeline.timeScale(4);
        return;
      }
      if (index !== scene.outside) enter(index);
    };

    inflate.current = (amount) => {
      if (timeline || reducedMotion.matches) return;
      gsap.to(scene, {
        growth: amount,
        duration: 0.7,
        ease: "elastic.out(1, 0.5)",
        overwrite: "auto",
        onUpdate: paint,
      });
    };

    measure();
    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(viewport);
    const appearance = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        appearance.disconnect();
        if (!timeline) sprout();
      },
      { threshold: 0.45 }
    );
    appearance.observe(viewport);

    return () => {
      resizeObserver.disconnect();
      appearance.disconnect();
      timeline?.kill();
      gsap.killTweensOf(scene);
      travelTo.current = null;
      inflate.current = null;
    };
  }, []);

  const select = (index: number) => {
    setTopic(index);
    travelTo.current?.(index);
  };

  return (
    <section
      id="innovation"
      aria-labelledby="technology-title"
      className={styles.section}
    >
      <div className={styles.intro}>
        <h2 id="technology-title" className={styles.title}>
          {title}
        </h2>
        <p>{description}</p>
      </div>

      <div className={styles.body}>
        <div ref={viewportRef} className={styles.viewport}>
          {SCENES.map((scene, i) => (
            <div
              key={scene.photo}
              data-plane=""
              aria-hidden={i !== topic}
              className={styles.plane}
              style={
                {
                  "--fx": scene.focus[0],
                  "--fy": scene.focus[1],
                } as CSSProperties
              }
            >
              <div className={styles.photo}>
                <Image
                  {...getPhotoPlaceholder(site.id, scene.photo)}
                  src={scene.photo}
                  alt={scene.alt}
                  fill
                  sizes="(min-width: 60rem) and (orientation: landscape) max(81vw, 145vh), max(108vw, 76vh)"
                />
              </div>
            </div>
          ))}
          <span data-ring="" className={styles.ring} aria-hidden="true" />
          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            data-enter=""
            className={styles.enter}
            onClick={() => select(next)}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") inflate.current?.(1.1);
            }}
            onPointerLeave={() => inflate.current?.(1)}
          />
        </div>

        <span className={styles.disc} aria-hidden="true" />

        <ul className={styles.topics}>
          {items.map((item, i) => (
            <li key={item.title} data-open={i === topic || undefined}>
              <h3>
                <button
                  type="button"
                  aria-expanded={i === topic}
                  className={styles.name}
                  onClick={() => select(i)}
                >
                  {item.title}
                </button>
              </h3>
              <div className={styles.detail}>
                <p>{item.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
