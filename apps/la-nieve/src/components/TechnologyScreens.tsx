"use client";

import { useRef, type CSSProperties } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  cameraAt,
  computeEntry,
  getPhotoPlaceholder,
  type CameraEntry,
  type Point,
  type SiteConfig,
  useSafeEffect,
} from "@corporativo/site-kit/scenes";
import styles from "./TechnologyScreens.module.css";

gsap.registerPlugin(ScrollTrigger);

const DEGREES = Math.PI / 180;
const FOLDER = "/images/technology";

/** La foto de cada tema, en el mismo orden en que los presenta el sitio. */
const SCENES: readonly {
  photo: string;
  alt: string;
  /** Qué parte de la foto conservar al recortarla, de 0 a 1. */
  focus: Point;
  /** La pantalla por la que entra la cámara; la última foto no tiene. */
  screen?: {
    outline: readonly Point[];
    angle: number;
    /** El trozo que muestra antes de entrar y su lugar, en % de la foto. */
    cutout: string;
    box: readonly [x: number, y: number, width: number, height: number];
  };
}[] = [
  {
    photo: `${FOLDER}/reunion-20261222.webp`,
    alt: "Equipo que planea alrededor de una mesa, con una tableta en la mano",
    focus: [0.7, 0.62],
    screen: {
      cutout: `${FOLDER}/reunion-pantalla-20261222.webp`,
      box: [58.633, 69.521, 13.743, 14.549],
      angle: -13.7 * DEGREES,
      outline: [
        [853, 787],
        [968, 759],
        [1043, 857],
        [1026, 891],
        [969, 908],
        [905, 866],
      ],
    },
  },
  {
    photo: `${FOLDER}/bodega-20261222.webp`,
    alt: "Una persona revisa una tableta en la bodega, entre estibas y un montacargas",
    focus: [0.66, 0.5],
    screen: {
      cutout: `${FOLDER}/bodega-pantalla-20261222.webp`,
      box: [53.798, 49.079, 15.124, 14.088],
      angle: -4.3 * DEGREES,
      outline: [
        [783, 549],
        [944, 537],
        [993, 622],
        [974, 667],
        [886, 681],
        [826, 642],
      ],
    },
  },
  {
    photo: "/images/technology/soluciones-transformacion-digital.png",
    alt: "Equipo que analiza datos frente a una pantalla con el mapa de la operación",
    focus: [0.72, 0.3],
  },
];

const clamp = gsap.utils.clamp(0, 1);

/**
 * Tecnología de La Nieve en una sola toma: el scroll acerca la cámara a la
 * tableta que alguien sostiene en la foto, entra por ella y al otro lado está
 * la siguiente. La foto de cada tema es la misma de siempre; solo se recorta la
 * pantalla para poder pasar.
 *
 * Sin JavaScript o con movimiento reducido, los tres temas se leen uno al lado
 * del otro.
 */
export function TechnologyScreens({ site }: { site: SiteConfig }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const { title, description, items } = site.innovation;

  useSafeEffect(() => {
    const track = trackRef.current;
    const viewport = viewportRef.current;
    const stage = viewport?.parentElement;
    if (!track || !viewport || !stage) return;

    const media = gsap.matchMedia();
    media.add(
      "(scripting: enabled) and (prefers-reduced-motion: no-preference)",
      () => {
        // Si el código llegó tarde, `LoadGuard` ya la dejó como sin JavaScript
        if (getComputedStyle(stage).position !== "sticky") return;

        const planes = gsap.utils.toArray<HTMLElement>(
          "[data-plane]",
          viewport
        );
        const cutouts = planes.map((plane) =>
          plane.querySelector<HTMLElement>("[data-cutout]")
        );
        const camera = { first: 0, second: 0 };
        let entries: CameraEntry[] = [];

        const paint = () => {
          const advances = [camera.first, camera.second];

          planes.forEach((plane, i) => {
            const arriving = advances[i - 1] ?? 1;
            const leaving = advances[i] ?? 0;
            const visible = arriving > 0 && leaving < 1;
            plane.style.visibility = visible ? "visible" : "hidden";
            if (!visible) return;

            const cutout = cutouts[i];
            if (cutout) cutout.style.opacity = `${1 - clamp(leaving / 0.2)}`;
            plane.style.opacity = `${1 - clamp((leaving - 0.84) / 0.13)}`;
            plane.style.transform =
              leaving > 0
                ? cameraAt(entries[i], leaving).current
                : arriving < 1
                  ? cameraAt(entries[i - 1], arriving).next
                  : "none";
          });

          track.dataset.topic = String(advances.filter((a) => a > 0.55).length);
        };

        const measure = () => {
          entries = SCENES.flatMap(({ screen, focus }, i) =>
            screen
              ? computeEntry(
                  screen.outline,
                  screen.angle,
                  focus,
                  SCENES[i + 1].focus,
                  viewport.clientWidth,
                  viewport.clientHeight
                )
              : []
          );
          paint();
        };
        measure();
        ScrollTrigger.addEventListener("refreshInit", measure);

        gsap
          .timeline({
            defaults: { duration: 0.36, ease: "sine.inOut" },
            onUpdate: paint,
            scrollTrigger: {
              trigger: track,
              start: "top top",
              end: "bottom bottom",
              scrub: 0.5,
            },
          })
          .to(camera, { first: 1 }, 0.09)
          .to(camera, { second: 1 }, 0.55)
          .to({}, { duration: 0.09 });

        return () => {
          ScrollTrigger.removeEventListener("refreshInit", measure);
          for (const layer of [...planes, ...cutouts]) {
            layer?.style.removeProperty("opacity");
            layer?.style.removeProperty("transform");
            layer?.style.removeProperty("visibility");
          }
          delete track.dataset.topic;
        };
      }
    );

    return () => media.revert();
  }, []);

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

      <div ref={trackRef} className={styles.track} data-topic="0">
        <div className={styles.stage}>
          <div ref={viewportRef} className={styles.viewport}>
            {SCENES.map((scene, i) => (
              <div
                key={scene.photo}
                data-plane=""
                className={styles.plane}
                style={
                  {
                    "--order": i,
                    "--fx": scene.focus[0],
                    "--fy": scene.focus[1],
                  } as CSSProperties
                }
              >
                <div className={styles.photo}>
                  {scene.screen && (
                    <span
                      data-cutout=""
                      className={styles.cutout}
                      style={
                        {
                          "--x": `${scene.screen.box[0]}%`,
                          "--y": `${scene.screen.box[1]}%`,
                          "--width": `${scene.screen.box[2]}%`,
                          "--height": `${scene.screen.box[3]}%`,
                        } as CSSProperties
                      }
                    >
                      <Image
                        src={scene.screen.cutout}
                        alt=""
                        fill
                        unoptimized
                      />
                    </span>
                  )}
                  <Image
                    {...getPhotoPlaceholder(site.id, scene.photo)}
                    src={scene.photo}
                    alt={scene.alt}
                    fill
                    sizes="max(108vw, 145vh)"
                    className={styles.image}
                  />
                </div>
              </div>
            ))}
          </div>

          <ul className={styles.topics}>
            {items.map((topic, i) => (
              <li
                key={topic.title}
                className={styles.topic}
                style={{ "--order": i } as CSSProperties}
              >
                <h3>{topic.title}</h3>
                <p>{topic.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
