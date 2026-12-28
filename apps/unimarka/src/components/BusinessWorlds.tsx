"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import Image from "next/image";
import {
  ActionLink,
  createWhatsAppUrl,
  prefersLessData,
  CUSTOMER_CHANNEL_IMAGES,
  getPhotoPlaceholder,
  type SiteConfig,
  type SiteIconName,
  useSafeEffect,
} from "@corporativo/site-kit/scenes";
import styles from "./BusinessWorlds.module.css";

/** Qué dejar siempre a la vista al recortar cada foto en círculo. */
const FOCUS: Partial<Record<SiteIconName, string>> = {
  store: styles.focusStore,
  building: styles.focusMinimarket,
  "package-check": styles.focusWholesaler,
  briefcase: styles.focusInstitutional,
  wine: styles.focusBar,
  users: styles.focusOther,
};

/** Hacia dónde ceden las burbujas vecinas, en píxeles, cuando una crece. */
const NUDGES = [
  [0, 0],
  [7, 9],
  [4, -11],
  [13, -3],
  [10, 6],
  [9, 8],
] as const;

/** Un resorte breve: se pasa un poco y vuelve. */
const SPRING =
  "linear(0, 0.07, 0.238, 0.45, 0.664, 0.851, 0.996, 1.093, 1.146, 1.163, 1.153, 1.126, 1.092, 1.057, 1.026, 1.002, 0.985, 0.976, 0.973, 0.975, 0.979, 0.985, 0.99, 0.996, 1)";

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Cada negocio tiene su propio mundo. La composición es el isotipo: la U es el
 * círculo grande con la foto del negocio elegido y las burbujas son los demás.
 * Al elegir uno, su burbuja crece hasta llenar la U y el anterior ocupa el lugar
 * que quedó libre.
 *
 * Los nombres son pestañas; las burbujas repiten la misma acción para el puntero.
 */
export function BusinessWorlds({ site }: { site: SiteConfig }) {
  const channels = site.channels.items;
  const scene = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const circles = useRef<(HTMLDivElement | null)[]>([]);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);

  /** Lugar de cada negocio: 0 es la U; del 1 en adelante, las burbujas. */
  const [places, setPlaces] = useState(() => channels.map((_, i) => i));
  /** Color con el que cada uno sale de su burbuja o vuelve a ella. */
  const [tones, setTones] = useState(() => channels.map((_, i) => i || 1));
  const [peek, setPeek] = useState<number | null>(null);
  const [near, setNear] = useState(false);
  const active = places.indexOf(0);

  useSafeEffect(() => {
    const frame = scene.current;
    if (!frame) return;

    // Las demás fotos se piden cuando la sección ya está por aparecer. Dentro de
    // una burbuja cerrada el navegador no las considera visibles: por eso van sin
    // carga diferida. Con ahorro de datos esperan a que alguien elija su negocio.
    const loadObserver = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(!prefersLessData());
        loadObserver.disconnect();
      },
      { rootMargin: "300px 0px" }
    );
    loadObserver.observe(frame);

    if (
      prefersReducedMotion() ||
      frame.getBoundingClientRect().top < innerHeight
    ) {
      return () => loadObserver.disconnect();
    }

    // Las burbujas salen de la U la primera vez que se ve la escena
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
      loadObserver.disconnect();
      entrance.disconnect();
      delete frame.dataset.waiting;
      delete frame.dataset.entering;
    };
  }, []);

  const select = (i: number) => {
    if (i === active) return;
    const freed = places[i];
    if (scene.current) delete scene.current.dataset.entering;
    setPlaces(places.map((l, j) => (j === i ? 0 : j === active ? freed : l)));
    setTones(tones.map((t, j) => (j === active ? freed : t)));
    setPeek(null);

    if (prefersReducedMotion()) return;
    // Chrome 109 y Safari 16 no conocen `linear()`, y `animate` falla con ella
    const spring = CSS.supports("animation-timing-function", SPRING)
      ? SPRING
      : "ease-in-out";
    circles.current.forEach((circle, j) => {
      if (!circle || j === i || j === active) return;
      const [x, y] = NUDGES[places[j]] ?? [0, 0];
      circle.animate(
        [
          { translate: "0 0", easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
          { translate: `${x}px ${y}px`, offset: 0.24, easing: spring },
          { translate: "0 0" },
        ],
        { duration: 900, delay: 60 + places[j] * 24 }
      );
    });
  };

  const onKeys = (event: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[
      event.key
    ];
    const total = channels.length;
    const target =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? total - 1
          : step && (active + step + total) % total;
    if (typeof target !== "number") return;
    event.preventDefault();
    select(target);
    tabs.current[target]?.focus();
  };

  // En pantallas táctiles, la foto también se pasa con el dedo
  const release = (event: PointerEvent) => {
    const initial = drag.current;
    drag.current = null;
    if (!initial || initial.id !== event.pointerId) return;
    const dx = event.clientX - initial.x;
    const dy = event.clientY - initial.y;
    if (Math.abs(dx) < 44 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
    select((active + (dx < 0 ? 1 : -1) + channels.length) % channels.length);
  };

  return (
    <section
      id="canales"
      aria-labelledby="channels-title"
      className={styles.section}
    >
      <div className={styles.canvas}>
        <h2 id="channels-title" className={styles.title}>
          {site.channels.title}
        </h2>

        <div
          ref={scene}
          className={styles.scene}
          onPointerDown={(event) => {
            if (event.pointerType !== "touch" || !event.isPrimary) return;
            drag.current = {
              id: event.pointerId,
              x: event.clientX,
              y: event.clientY,
            };
          }}
          onPointerUp={release}
          onPointerCancel={() => {
            drag.current = null;
          }}
        >
          {channels.map((channel, i) => {
            const photo = CUSTOMER_CHANNEL_IMAGES[site.id][channel.icon];

            return (
              <div
                key={channel.title}
                ref={(node) => {
                  circles.current[i] = node;
                }}
                className={styles.world}
                data-place={places[i]}
                data-tone={tones[i]}
                data-peek={peek === i || undefined}
                onClick={() => select(i)}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") setPeek(i);
                }}
                onPointerLeave={() => setPeek(null)}
              >
                <div className={styles.bubble}>
                  <div className={styles.viewport}>
                    {photo && (i === active || near) && (
                      <Image
                        {...getPhotoPlaceholder(site.id, photo)}
                        src={photo}
                        alt={i === active ? channel.title : ""}
                        fill
                        sizes="(min-width: 60rem) 40vw, (min-width: 40rem) 62vw, 70vw"
                        loading={i === active ? "lazy" : "eager"}
                        fetchPriority={i === active ? "auto" : "low"}
                        className={FOCUS[channel.icon]}
                        draggable={false}
                      />
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className={styles.businesses}>
          <div
            role="tablist"
            aria-orientation="vertical"
            aria-labelledby="channels-title"
            className={styles.names}
            onKeyDown={onKeys}
          >
            {channels.map((channel, i) => (
              <button
                key={channel.title}
                ref={(node) => {
                  tabs.current[i] = node;
                }}
                type="button"
                role="tab"
                id={`channel-${i}`}
                aria-selected={i === active}
                tabIndex={i === active ? 0 : -1}
                className={styles.name}
                onClick={() => select(i)}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") setPeek(i);
                }}
                onPointerLeave={() => setPeek(null)}
              >
                {channel.title}
              </button>
            ))}
          </div>

          <div className={styles.panels}>
            {channels.map((channel, i) => {
              const href = createWhatsAppUrl(
                site,
                `Hola, quiero ser cliente de ${site.name}. Mi negocio es del canal: ${channel.title}.`
              );

              return (
                <div
                  key={channel.title}
                  role="tabpanel"
                  aria-labelledby={`channel-${i}`}
                  data-name={channel.title}
                  data-active={i === active || undefined}
                  className={styles.panel}
                >
                  <p>{channel.description}</p>
                  {href && <ActionLink href={href}>Escríbenos</ActionLink>}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
