"use client";

import { useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import gsap from "gsap";
import { cn, useSafeEffect } from "@corporativo/site-kit/scenes";
import styles from "./ExpiryQueue.module.css";

/** De la que vence antes a la que vence después: ese es el orden correcto. */
const CARTONS = [
  { date: "12 MAR", spoken: "12 de marzo", month: "marzo" },
  { date: "28 MAR", spoken: "28 de marzo", month: "marzo" },
  { date: "9 ABR", spoken: "9 de abril", month: "abril" },
  { date: "30 MAY", spoken: "30 de mayo", month: "mayo" },
] as const;
/** Cómo se encuentra la fila, de adelante hacia atrás. */
const SHUFFLED = [3, 1, 2, 0] as const;

/** La que llega al fondo cuando sale la primera. */
const NEW_CARTON = { id: CARTONS.length, date: "18 JUN" };

/** Tamaño de cada puesto de la fila: el fondo se ve más pequeño. */
const slotScale = (slot: number) => 1 / (1 + slot * 0.1364);

/** Una de cada dos tablas del estante, todas hacia el punto de fuga. */
const PLANKS = Array.from({ length: 17 }, (_, i) => {
  const x = (i - 8) * 368 - 2;
  const farX = (edge: number) => (edge + (1497 - edge) * 0.3567).toFixed(1);
  return `M${x} 214H${x + 184}L${farX(x + 184)} -20H${farX(x)}z`;
});

const POSES = ["pregunta", "niega", "acierta", "celebra"] as const;
type Pose = (typeof POSES)[number];

interface Moment {
  pose: Pose;
  phrase: string;
  hint?: string;
}

const INITIAL_MOMENT: Moment = {
  pose: "pregunta",
  phrase: "¿Cuál va adelante?",
  hint: "Toca la que vence primero.",
};

/** La caja de leche, dibujada como las ilustraciones de Don Tulio. */
function MilkCarton({ date }: { date: string }) {
  return (
    <svg viewBox="0 0 224 328" aria-hidden="true">
      <path className={styles.side} d="M154 119l64-30v205l-64 30z" />
      <path className={styles.front} d="M4 119h150v205H4z" />
      <path
        className={styles.wave}
        d="M4 247c26-25 50-27 74-9s48 21 76-8v94H4z"
      />
      <path
        className={styles.waveSide}
        d="M154 230c22-19 42-25 64-22v86l-64 30z"
      />
      <path className={styles.fold} d="M154 119l64-30-32-43z" />
      <path className={styles.roof} d="M4 119h150l32-73H36z" />
      <path className={styles.closing} d="M36 19h150v27H36z" />
      <path className={styles.seal} d="M44 32.500h134" />
      <text
        className={styles.date}
        transform="matrix(1 0 -0.438 1 101 98)"
        textAnchor="middle"
      >
        {date}
      </text>{" "}
      <text className={styles.name} x="79" y="182" textAnchor="middle">
        Leche
      </text>
    </svg>
  );
}

/**
 * La regla PEPS hecha con las manos: la fila está desordenada y quien visita
 * trae al frente, en orden, lo que vence primero. Don Tulio pregunta, corrige
 * y celebra. Cada leche es un botón, así que se ordena igual con el teclado.
 */
export function ExpiryQueue({
  title,
  detail,
}: {
  title: string;
  detail: string;
}) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const [order, setOrder] = useState<readonly number[]>(SHUFFLED);
  const [placed, setPlaced] = useState(0);
  const [moment, setMoment] = useState<Moment>(INITIAL_MOMENT);
  const done = placed === CARTONS.length;

  // Las poses que faltan se piden al acercarse, para que respondan al instante.
  const [near, setNear] = useState(false);
  useSafeEffect(() => {
    if (!sceneRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        observer.disconnect();
      },
      { rootMargin: "400px" }
    );
    observer.observe(sceneRef.current);
    return () => observer.disconnect();
  }, []);

  const saleTimeline = useRef<gsap.core.Timeline>(null);
  useSafeEffect(() => {
    const root = sceneRef.current;
    return () => {
      saleTimeline.current?.kill();
      if (root) gsap.killTweensOf(root.querySelectorAll("[data-carton]"));
    };
  }, []);

  const prefersStill = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cartonElement = (carton: number) =>
    sceneRef.current?.querySelector<HTMLElement>(`[data-carton="${carton}"]`) ??
    null;

  /** Lleva cada leche a su puesto; la elegida pasa por encima de las demás. */
  const move = (nextOrder: readonly number[], selected: number | null) => {
    nextOrder.forEach((carton, slot) => {
      const element = cartonElement(carton);
      if (!element) return;
      const target = { "--s": slotScale(slot) };
      gsap.killTweensOf(element);
      if (prefersStill()) {
        gsap.set(element, { ...target, "--lift": 0, zIndex: 9 - slot });
        return;
      }
      if (carton === selected) {
        gsap
          .timeline()
          .set(element, { zIndex: 20 })
          .to(element, { "--lift": 118, duration: 0.3, ease: "power2.out" })
          .to(element, { ...target, duration: 0.62, ease: "power2.inOut" }, 0.1)
          .to(
            element,
            { "--lift": 0, duration: 0.34, ease: "power2.inOut" },
            0.5
          )
          .set(element, { zIndex: 9 - slot });
        return;
      }
      gsap.to(element, {
        ...target,
        "--lift": 0,
        zIndex: 9 - slot,
        duration: 0.55,
        delay: selected === null ? slot * 0.05 : 0.12 + slot * 0.06,
        ease: "power2.inOut",
      });
    });
  };

  /** La regla en acción: sale la primera, avanza la fila y entra una nueva. */
  const sell = () => {
    if (prefersStill()) return;
    const timeline = gsap.timeline({ delay: 1.3 });
    timeline.to(cartonElement(0), {
      "--s": 1.24,
      opacity: 0,
      duration: 0.7,
      ease: "power2.in",
    });
    [1, 2, 3, NEW_CARTON.id].forEach((carton, slot) => {
      timeline.to(
        cartonElement(carton),
        {
          "--s": slotScale(slot),
          opacity: 1,
          duration: 0.8,
          ease: "power2.inOut",
        },
        0.42 + slot * 0.09
      );
    });
    saleTimeline.current = timeline;
  };

  const select = (carton: number) => {
    const slot = order.indexOf(carton);
    if (slot < placed) return;

    if (carton !== placed) {
      const element = cartonElement(carton);
      if (element && !prefersStill()) {
        gsap.killTweensOf(element, "--lift");
        gsap
          .timeline()
          .to(element, { "--lift": 26, duration: 0.16, ease: "power2.out" })
          .to(element, { "--lift": 0, duration: 0.42, ease: "power3.out" });
      }
      const misleading =
        Number.parseInt(CARTONS[carton].date) <
        Number.parseInt(CARTONS[placed].date);
      setMoment({
        pose: "niega",
        phrase: misleading
          ? `Mira el mes: ${CARTONS[placed].month} llega antes que ${CARTONS[carton].month}.`
          : "Esa vence después.",
        hint: misleading ? undefined : "Busca la fecha más cercana.",
      });
      return;
    }

    const nextOrder = order.filter((l) => l !== carton);
    nextOrder.splice(placed, 0, carton);
    // La última queda en su sitio sola.
    const placedCount = placed + 1 === CARTONS.length - 1 ? 4 : placed + 1;
    setOrder(nextOrder);
    setPlaced(placedCount);
    move(nextOrder, carton);
    if (placedCount === CARTONS.length) sell();
    setMoment(
      placedCount === CARTONS.length
        ? {
            pose: "celebra",
            phrase: "¡Listo! Sale primero lo que vence primero.",
          }
        : placedCount === 1
          ? { pose: "acierta", phrase: "¡Eso es!", hint: "¿Y la que sigue?" }
          : { pose: "acierta", phrase: "Vas muy bien.", hint: "Falta una." }
    );
  };

  const restart = () => {
    setOrder(SHUFFLED);
    setPlaced(0);
    setMoment(INITIAL_MOMENT);
    saleTimeline.current?.kill();
    gsap.set(cartonElement(0), { "--s": 1, opacity: 1 });
    gsap.set(cartonElement(NEW_CARTON.id), { "--s": slotScale(5), opacity: 0 });
    move(SHUFFLED, null);
    // El botón desaparece al usarlo: el foco pasa a la primera de la fila.
    cartonElement(SHUFFLED[0])
      ?.querySelector("button")
      ?.focus({ preventScroll: true });
  };

  return (
    <section
      id="fechas"
      aria-labelledby="expiry-title"
      className={styles.section}
    >
      <div className={styles.text}>
        <h3 id="expiry-title">{title}</h3>
        <p>{detail}</p>
      </div>

      <div ref={sceneRef} className={styles.scene}>
        <div className={styles.tulio} aria-hidden="true">
          {POSES.map(
            (pose) =>
              (near || pose === "pregunta") && (
                <Image
                  key={pose}
                  src={`/images/tips/tulio-${pose}-20261223.webp`}
                  alt=""
                  width={540}
                  height={680}
                  sizes="(orientation: landscape) 24rem, 60vw"
                  loading={pose === "pregunta" ? "lazy" : "eager"}
                  data-active={moment.pose === pose || undefined}
                />
              )
          )}
        </div>

        <svg
          className={styles.shelf}
          viewBox="0 0 640 260"
          aria-hidden="true"
          preserveAspectRatio="none"
        >
          <path d="M-3000 -20H4000V214H-3000z" />
          <g>
            {PLANKS.map((d) => (
              <path key={d} d={d} />
            ))}
          </g>
        </svg>
        <div className={styles.rail} aria-hidden="true">
          <span>Adelante</span>
        </div>

        <ul
          // El traductor del navegador borra las fechas dibujadas en las cajas
          translate="no"
          className={styles.queue}
          aria-label={`Fila de leches, ${done ? "en orden" : "desordenada"}`}
        >
          {SHUFFLED.map((i, slot) => {
            const carton = CARTONS[i];
            const settled = order.indexOf(i) < placed;
            return (
              <li
                key={carton.date}
                data-carton={i}
                className={styles.carton}
                style={
                  {
                    "--s": slotScale(slot),
                    "--lift": 0,
                    zIndex: 9 - slot,
                  } as CSSProperties
                }
              >
                <button
                  type="button"
                  aria-disabled={settled || undefined}
                  tabIndex={done ? -1 : undefined}
                  // Empieza por lo impreso en la caja: así también sirve al dictar
                  aria-label={`${carton.date} Leche, vence el ${carton.spoken}${settled ? ", ya en su lugar" : ""}`}
                  onClick={() => select(i)}
                >
                  <MilkCarton date={carton.date} />
                </button>
              </li>
            );
          })}
          <li
            data-carton={NEW_CARTON.id}
            aria-hidden="true"
            className={cn(styles.carton, styles.incoming)}
            style={{ "--s": slotScale(5), "--lift": 0 } as CSSProperties}
          >
            <MilkCarton date={NEW_CARTON.date} />
          </li>
        </ul>

        <div className={styles.speech}>
          <div role="status">
            <p key={moment.phrase}>
              <strong>{moment.phrase}</strong>
              {moment.hint && <span>{moment.hint}</span>}
            </p>
          </div>
          {done && (
            <button type="button" onClick={restart}>
              Desordenar otra vez
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
