"use client";

import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { SiteAdvertisingCampaign } from "../config/types";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import styles from "./AdvertisingShowcase.module.css";
import { useSafeEffect } from "../hooks/useSafeEffect";

const SLIDE_DURATION_MS = 10_000;

/** Píxeles que debe recorrer el dedo para pasar a otra pieza. */
const SWIPE_DISTANCE = 40;

/**
 * Campañas de los aliados, una a la vez.
 *
 * Solo monta la visible, la que está saliendo y, cuando la visible terminó de
 * cargar, la siguiente: así la página no descarga todo el catálogo de entrada.
 * Avanza sola hasta que el visitante elige una con las flechas, los puntos o el
 * dedo: ahí se queda. Con menos movimiento no avanza, y con mala señal espera a
 * que la siguiente haya cargado.
 */
export function AdvertisingShowcase({
  campaigns,
}: {
  campaigns: readonly SiteAdvertisingCampaign[];
}) {
  const [{ active, previous }, setPosition] = useState<{
    active: number;
    previous: number | null;
  }>({ active: 0, previous: null });
  const [loadedIds, setLoadedIds] = useState<ReadonlySet<string>>(new Set());
  const [chosen, setChosen] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const touchRef = useRef<{ x: number; y: number } | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const count = campaigns.length;
  const next = (active + 1) % count;
  const advancing =
    count > 1 &&
    !chosen &&
    !prefersReducedMotion &&
    loadedIds.has(campaigns[next].id);

  useSafeEffect(() => {
    if (!advancing) return;

    const timer = window.setTimeout(
      () =>
        setPosition((current) => ({
          active: (current.active + 1) % count,
          previous: current.active,
        })),
      SLIDE_DURATION_MS
    );

    return () => window.clearTimeout(timer);
  }, [active, advancing, count]);

  const activeCampaign = campaigns[active];
  if (!activeCampaign) return null;

  // La pieza más alta fija el alto de todas: al cambiar, la página no salta.
  const tallest = Math.min(
    ...campaigns.map(({ main }) => main.width / main.height)
  );

  const isMounted = (index: number) =>
    index === active ||
    index === previous ||
    (index === next && loadedIds.has(activeCampaign.id));

  // Elegir una pieza es también la manera de detener el avance
  const show = (index: number) => {
    setChosen(true);
    setPosition((current) =>
      index === current.active
        ? current
        : { active: (index + count) % count, previous: current.active }
    );
  };

  const readSwipe = (event: PointerEvent) => {
    const start = touchRef.current;
    if (!start) return 0;
    const x = event.clientX - start.x;
    return Math.abs(x) > Math.abs(event.clientY - start.y) ? x : 0;
  };
  const release = () => {
    touchRef.current = null;
    stageRef.current?.style.removeProperty("--drag");
  };

  const markLoaded = (id: string) =>
    setLoadedIds((current) =>
      current.has(id) ? current : new Set(current).add(id)
    );

  return (
    <section
      aria-label="Campañas y piezas publicitarias"
      aria-roledescription="carrusel"
      data-changed={previous === null ? undefined : ""}
      className={styles.showcase}
      style={{ "--tallest": tallest } as CSSProperties}
    >
      <div className={styles.ambient} aria-hidden="true">
        {campaigns.map(
          (campaign, index) =>
            (index === active || index === previous) && (
              <Image
                key={campaign.id}
                src={campaign.main.src}
                alt=""
                fill
                // Va desenfocada a pantalla completa: basta la versión mínima.
                sizes="(min-width: 640px) 96px, 32px"
                loading="eager"
                fetchPriority={index === active ? "high" : "low"}
                data-active={index === active ? "" : undefined}
                className={styles.ambientImage}
              />
            )
        )}
      </div>

      <div className={styles.content}>
        <div
          ref={stageRef}
          className={styles.stage}
          onPointerDown={(event) => {
            if (event.pointerType === "mouse" || !event.isPrimary) return;
            touchRef.current = { x: event.clientX, y: event.clientY };
          }}
          onPointerMove={(event) => {
            if (!touchRef.current || prefersReducedMotion) return;
            // La pieza cede un poco: así se nota que el dedo la mueve
            stageRef.current?.style.setProperty(
              "--drag",
              `${readSwipe(event) * 0.3}px`
            );
          }}
          onPointerUp={(event) => {
            const swipe = count > 1 ? readSwipe(event) : 0;
            release();
            if (Math.abs(swipe) < SWIPE_DISTANCE) return;
            show(active + (swipe < 0 ? 1 : -1));
          }}
          onPointerCancel={release}
        >
          {campaigns.map(
            (campaign, index) =>
              isMounted(index) && (
                <div
                  key={campaign.id}
                  aria-hidden={index !== active}
                  data-active={index === active ? "" : undefined}
                  className={styles.slide}
                >
                  <div
                    className={styles.frame}
                    style={
                      {
                        "--ratio": campaign.main.width / campaign.main.height,
                        "--natural-width": `${campaign.main.width}px`,
                      } as CSSProperties
                    }
                  >
                    <Image
                      src={campaign.main.src}
                      alt={campaign.main.alt}
                      fill
                      sizes="(min-width: 1600px) 1488px, (min-width: 640px) calc(100vw - 11rem), calc(100vw - 2rem)"
                      loading="eager"
                      fetchPriority={index === active ? "high" : "low"}
                      onLoad={() => markLoaded(campaign.id)}
                    />
                  </div>
                </div>
              )
          )}
        </div>

        {count > 1 && (
          <div className={styles.controls}>
            <div
              className={styles.dots}
              role="group"
              aria-label="Seleccionar pieza publicitaria"
            >
              {campaigns.map((campaign, index) => (
                <button
                  key={campaign.id}
                  type="button"
                  onClick={() => show(index)}
                  aria-label={`Mostrar pieza ${index + 1} de ${count}`}
                  aria-current={index === active ? "true" : undefined}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => show(active - 1)}
              className={styles.previous}
              aria-label="Mostrar publicidad anterior"
            >
              <ChevronLeft aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => show(active + 1)}
              className={styles.next}
              aria-label="Mostrar publicidad siguiente"
            >
              <ChevronRight aria-hidden="true" />
            </button>
            {/* Solo para lectores de pantalla: en qué pieza quedó quien la eligió */}
            <p className="sr-only" aria-live="polite">
              {chosen && `${active + 1} de ${count}`}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
