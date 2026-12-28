"use client";

import { useRef, useState, type RefObject } from "react";
import Image from "next/image";
import { Pause, Play } from "lucide-react";
import type { CultureTip } from "../config/cultureTips";
import type { SiteConfig } from "../config/types";
import { cn } from "../lib/cn";
import { prefersLessData } from "../lib/connection";
import styles from "./CultureTips.module.css";
import { useSafeEffect } from "../hooks/useSafeEffect";

/** Franja de la pantalla, justo bajo el centro, que le da el turno a cada video. */
const READING_LINE = "-54% 0px -45% 0px";
/** Cuánto debe quedarse ahí: quien pasa de largo no descarga nada. */
const DWELL_MS = 250;
/** Con menos de esta parte a la vista, el video se detiene. */
const MIN_VISIBLE = 0.35;
/** La mitad de peso con la misma calidad; quien no lo conoce usa el otro. */
const AV1 = 'video/mp4; codecs="av01.0.05M.08"';

/** Con menos movimiento o menos datos, el video espera a que lo pidan. */
const canAutoplay = () =>
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
  !prefersLessData();

function Tip({
  tip,
  character,
  currentRef,
}: {
  tip: CultureTip;
  character: string;
  /** El video que se está viendo en la lista: solo hay uno a la vez. */
  currentRef: RefObject<HTMLVideoElement | null>;
}) {
  const article = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  /** Quien lo pausa no quiere que vuelva a empezar solo. */
  const stopped = useRef(false);
  // Al tocar, la forma se abre de una vez; si empieza solo, espera a la imagen.
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);

  useSafeEffect(() => {
    const player = video.current;
    if (!article.current || !viewport.current || !player) return;

    let timer = 0;
    const turn = new IntersectionObserver(
      ([entry]) => {
        window.clearTimeout(timer);
        if (!entry.isIntersecting) {
          // Se fue antes de tener imagen: ya no hace falta que empiece
          if (!player.paused && player.currentTime === 0) player.pause();
          return;
        }
        timer = window.setTimeout(() => {
          if (stopped.current || !player.paused || !canAutoplay()) return;
          player.currentTime = 0;
          // Si el navegador no lo permite, queda la ilustración con su botón
          player.play().catch(() => {});
        }, DWELL_MS);
      },
      { rootMargin: READING_LINE }
    );
    turn.observe(article.current);

    const visible = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio < MIN_VISIBLE) player.pause();
      },
      { threshold: [0, MIN_VISIBLE] }
    );
    visible.observe(viewport.current);

    return () => {
      window.clearTimeout(timer);
      turn.disconnect();
      visible.disconnect();
    };
  }, []);

  const toggle = () => {
    const player = video.current;
    if (!player) return;
    stopped.current = open;
    if (open) {
      player.pause();
      return;
    }
    setOpen(true);
    player.play().catch(() => setOpen(false));
  };

  return (
    <article
      ref={article}
      className={styles.tip}
      data-open={open || undefined}
      data-playing={playing || undefined}
    >
      <div ref={viewport} className={styles.viewport}>
        <div className={styles.image}>
          <Image
            src={`/images/tips/${tip.file}.jpg`}
            alt={`${character}: ${tip.title}`}
            fill
            sizes="(orientation: landscape) 58vw, 130vw"
          />
          <video
            ref={video}
            muted
            playsInline
            disablePictureInPicture
            disableRemotePlayback
            preload="none"
            aria-hidden="true"
            tabIndex={-1}
            onPlaying={({ currentTarget }) => {
              // El anterior sigue hasta que este tiene imagen: no hay un vacío
              if (currentRef.current !== currentTarget)
                currentRef.current?.pause();
              currentRef.current = currentTarget;
              setOpen(true);
              setPlaying(true);
            }}
            onPause={() => {
              setOpen(false);
              setPlaying(false);
            }}
          >
            <source
              src={`/videos/tips/${tip.file}-20261223.av1.mp4`}
              type={AV1}
            />
            <source
              src={`/videos/tips/${tip.file}-20261223.mp4`}
              type="video/mp4"
            />
          </video>
        </div>
        <button
          type="button"
          className={styles.button}
          aria-label={`${open ? "Pausar" : "Ver"} a ${character}: ${tip.title}`}
          onClick={toggle}
        >
          <Play aria-hidden="true" data-hidden={open || undefined} />
          <Pause aria-hidden="true" data-hidden={!open || undefined} />
        </button>
      </div>
      <div className={styles.copy}>
        <h3>{tip.title}</h3>
        <p>{tip.detail}</p>
      </div>
    </article>
  );
}

/**
 * Los consejos que se cuentan con video, sin sonido. Cada uno empieza solo
 * cuando le llega el turno al bajar, se ve una vez y se puede pausar.
 *
 * La ilustración se asoma por la forma de cada marca —una ola en La Nieve, un
 * círculo en Unimarka— y al reproducirlo esa misma forma se abre hasta mostrar
 * el cuadro completo. Al terminar vuelve a su forma.
 */
export function CultureTips({
  site,
  tips,
}: {
  site: SiteConfig;
  tips: readonly CultureTip[];
}) {
  const isLaNieve = site.id === "la-nieve";
  const currentRef = useRef<HTMLVideoElement>(null);

  return (
    <div
      className={cn(styles.list, isLaNieve ? styles.laNieve : styles.unimarka)}
    >
      {tips.map((tip) => (
        <Tip
          key={tip.file}
          tip={tip}
          character={isLaNieve ? "Don Tulio" : "Doña Ceci"}
          currentRef={currentRef}
        />
      ))}
    </div>
  );
}
