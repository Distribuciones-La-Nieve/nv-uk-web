"use client";

import { useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import type { SiteConfig } from "../config/types";
import { cn } from "../lib/cn";
import styles from "./CoverageSection.module.css";
import {
  COUNTRY_OUTLINE,
  DEPARTMENTS,
  joinDepartments,
} from "../config/colombiaMap";
import { useSafeEffect } from "../hooks/useSafeEffect";

interface City {
  name: string;
  photo: string;
  /** Posición en el cuadro de 1600 unidades del mapa. */
  x: number;
  y: number;
  /** Color de su zona en el mapa. */
  zone: 1 | 2 | 3;
}

const CITIES: Record<SiteConfig["id"], readonly City[]> = {
  "la-nieve": [
    { name: "Riohacha", photo: "riohacha.jpg", x: 929, y: 188, zone: 2 },
    { name: "Santa Marta", photo: "santa-marta.jpg", x: 777, y: 239, zone: 2 },
    { name: "Valledupar", photo: "valledupar.jpg", x: 851, y: 282, zone: 2 },
    { name: "Sincelejo", photo: "sincelejo.jpg", x: 712, y: 359, zone: 2 },
    { name: "Montería", photo: "monteria.jpg", x: 687, y: 414, zone: 2 },
    { name: "Duitama", photo: "duitama.jpg", x: 862, y: 647, zone: 1 },
    { name: "Yopal", photo: "yopal.webp", x: 918, y: 697, zone: 1 },
    { name: "Cota", photo: "cota.jpg", x: 789, y: 746, zone: 3 },
    { name: "Bogotá", photo: "bogota.jpg", x: 801, y: 771, zone: 3 },
    {
      name: "Villavicencio",
      photo: "villavicencio.png",
      x: 840,
      y: 803,
      zone: 1,
    },
  ],
  unimarka: [
    { name: "Duitama", photo: "duitama.jpg", x: 862, y: 647, zone: 2 },
    { name: "Yopal", photo: "yopal.jpg", x: 918, y: 697, zone: 2 },
    { name: "Bogotá", photo: "bogota.jpg", x: 801, y: 771, zone: 3 },
    {
      name: "Villavicencio",
      photo: "villavicencio.png",
      x: 840,
      y: 803,
      zone: 2,
    },
  ],
};

const WAREHOUSE_NAMES: Record<SiteConfig["id"], string> = {
  "la-nieve": "Bodega La Nieve",
  unimarka: "Bodega Unimarka",
};

const CHARACTERS: Record<SiteConfig["id"], { src: string; alt: string }> = {
  "la-nieve": {
    src: "/images/personajes-final-03-20261223.png",
    alt: "Don Tulio presenta el mapa",
  },
  unimarka: {
    src: "/images/personajes-final-07.png",
    alt: "Doña Ceci presenta el mapa",
  },
};

/** Parte del cuadro que ocupa Colombia. */
const FRAME = { x: 420, y: 100, width: 920, height: 1410 };
/** A qué distancia, en píxeles, un toque o el puntero eligen una ciudad. */
const REACH = { touch: 72, pen: 56, mouse: 44 } as const;

const toFrame = (city: City) => ({
  u: (city.x - FRAME.x) / FRAME.width,
  v: (city.y - FRAME.y) / FRAME.height,
});

/**
 * Cobertura nacional. El mapa reconoce la ciudad más cercana al toque, así que
 * los puntos vecinos no compiten entre sí, y se acerca a ella como una cámara
 * hasta dejarla siempre en el mismo lugar, debajo de su foto. La lista de
 * nombres hace lo mismo con teclado y lector de pantalla.
 *
 * Los departamentos con cobertura se encienden al llegar: en La Nieve los trae
 * una ola; en Unimarka crecen en círculo desde Bogotá.
 */
export function CoverageSection({ site }: { site: SiteConfig }) {
  const cities = CITIES[site.id];
  const character = CHARACTERS[site.id];
  const brand = site.id === "unimarka" ? "unimarka" : "laNieve";
  const sceneRef = useRef<HTMLDivElement>(null);
  const planeRef = useRef<HTMLDivElement>(null);
  const namesRef = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const [near, setNear] = useState<number | null>(null);
  const selected = active === null ? null : cities[active];
  const departments = DEPARTMENTS.filter((d) => d[brand] > 0);

  useSafeEffect(() => {
    const frame = sceneRef.current;
    if (!frame) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (frame.getBoundingClientRect().top < window.innerHeight * 0.7) return;

    frame.dataset.waiting = "";
    const entrance = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        delete frame.dataset.waiting;
        frame.dataset.entering = "";
        entrance.disconnect();
      },
      { threshold: 0.35 }
    );
    entrance.observe(frame);

    return () => {
      entrance.disconnect();
      delete frame.dataset.waiting;
      delete frame.dataset.entering;
    };
  }, []);

  useSafeEffect(() => {
    if (active === null) return;
    const button = namesRef.current?.querySelectorAll("button")[active];
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActive(null);
    };
    window.addEventListener("keydown", onEscape);
    return () => {
      window.removeEventListener("keydown", onEscape);
      // «Ver todo el país» desaparece al usarlo: el foco vuelve a la ciudad.
      if (document.activeElement === document.body) {
        button?.focus({ preventScroll: true });
      }
    };
  }, [active]);

  const findNearest = (
    event: Pick<PointerEvent, "clientX" | "clientY" | "pointerType">
  ) => {
    const box = planeRef.current?.getBoundingClientRect();
    if (!box) return null;
    const distances = cities.map((city) => {
      const { u, v } = toFrame(city);
      return Math.hypot(
        box.left + u * box.width - event.clientX,
        box.top + v * box.height - event.clientY
      );
    });
    const shortest = Math.min(...distances);
    const reach = REACH[event.pointerType as keyof typeof REACH] ?? 44;
    return shortest <= reach ? distances.indexOf(shortest) : null;
  };

  const aim = selected ? toFrame(selected) : { u: 0.5, v: 0.5 };

  return (
    <section
      id="cobertura"
      aria-labelledby="coverage-title"
      className={cn(styles.section, styles[brand])}
    >
      <div className={styles.canvas}>
        <div className={styles.text}>
          <h2 id="coverage-title" className={styles.title}>
            {site.stats.title}
          </h2>
          <p className={styles.figures}>
            <strong>{departments.length}</strong> departamentos y{" "}
            <strong>{cities.length}</strong> ciudades con bodega.
          </p>

          <ul
            ref={namesRef}
            className={styles.cities}
            aria-label="Ciudades con bodega"
          >
            {cities.map((city, i) => (
              <li key={city.name}>
                <button
                  type="button"
                  aria-pressed={active === i}
                  data-zone={city.zone}
                  data-near={near === i || undefined}
                  className={styles.city}
                  onClick={() => setActive(active === i ? null : i)}
                  onPointerEnter={(event) => {
                    if (event.pointerType === "mouse") setNear(i);
                  }}
                  onPointerLeave={() => setNear(null)}
                >
                  {city.name}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div
          ref={sceneRef}
          className={styles.map}
          data-active={selected ? "" : undefined}
          data-near={near === null ? undefined : ""}
          style={{ "--u": aim.u, "--v": aim.v } as CSSProperties}
          onPointerMove={(event) => {
            if (event.pointerType === "mouse") setNear(findNearest(event));
          }}
          onPointerLeave={() => setNear(null)}
          onClick={(event) => {
            const i = findNearest(event.nativeEvent as PointerEvent);
            setActive(i === active ? null : i);
          }}
        >
          <div className={styles.view}>
            <div ref={planeRef} className={styles.plane}>
              <svg
                viewBox={`${FRAME.x} ${FRAME.y} ${FRAME.width} ${FRAME.height}`}
                className={styles.base}
                role="img"
                aria-label={`Mapa de Colombia con los departamentos donde opera ${site.name} resaltados`}
              >
                <path d={COUNTRY_OUTLINE} />
              </svg>
              <svg
                viewBox={`${FRAME.x} ${FRAME.y} ${FRAME.width} ${FRAME.height}`}
                className={styles.covered}
                aria-hidden="true"
              >
                {[1, 2, 3].map((zone) => (
                  <path
                    key={zone}
                    d={joinDepartments((d) => d[brand] === zone)}
                    data-zone={zone}
                  />
                ))}
              </svg>
              {cities.map((city, i) => {
                const { u, v } = toFrame(city);
                return (
                  <span
                    key={city.name}
                    aria-hidden="true"
                    className={styles.dot}
                    data-keep-clear=""
                    data-active={active === i || undefined}
                    data-near={near === i || undefined}
                    style={
                      { "--px": u, "--py": v, "--order": i } as CSSProperties
                    }
                  >
                    <span className={styles.label}>{city.name}</span>
                  </span>
                );
              })}
            </div>
          </div>

          <Image
            src={character.src}
            alt={character.alt}
            width={1080}
            height={1080}
            sizes="(min-width: 60rem) 300px, 170px"
            className={styles.character}
          />

          {selected && (
            <figure key={selected.name} className={styles.viewport}>
              <div className={styles.photo}>
                <Image
                  src={`/images/warehouses/${selected.photo}`}
                  alt={`Vista de ${selected.name}`}
                  fill
                  sizes="300px"
                />
              </div>
              <figcaption>
                <strong>{selected.name}</strong>
                <span>{WAREHOUSE_NAMES[site.id]}</span>
              </figcaption>
            </figure>
          )}

          {selected && (
            <button
              type="button"
              className={styles.back}
              onClick={(event) => {
                event.stopPropagation();
                setActive(null);
              }}
            >
              Ver todo el país
            </button>
          )}
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {selected ? `${selected.name}. ${WAREHOUSE_NAMES[site.id]}` : ""}
      </p>
    </section>
  );
}
