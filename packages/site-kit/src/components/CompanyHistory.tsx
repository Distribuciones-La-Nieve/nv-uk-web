"use client";

import {
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { SiteConfig } from "../config/types";
import { CurrentYear } from "./CurrentYear";
import { cn } from "../lib/cn";
import { COUNTRY_OUTLINE, joinDepartments } from "../config/colombiaMap";
import styles from "./CompanyHistory.module.css";
import { useSafeEffect } from "../hooks/useSafeEffect";

gsap.registerPlugin(ScrollTrigger);

/** Cuadro de Colombia y centro de los Llanos, en unidades del mapa. */
const COUNTRY = { x: 420, y: 100, width: 920, height: 1410 };
const LLANOS = { x: 1010, y: 785 };
/** Hasta dónde llega el frente para cubrir el departamento más lejano. */
const REACH = 760;
/** Tamaño en pantalla, en píxeles, con el que el nombre se va y se lee bien. */
const LEGIBLE = { from: 10, to: 13 };
/** Parte del recorrido que hay que arrastrar para que la burbuja se decida. */
const COMMIT_AT = 0.3;

/** Frente de avance de cada marca, con radio 100: una ola o un círculo. */
const FRONTS: Record<SiteConfig["id"], string> = {
  "la-nieve":
    "M108.1 0.0L109.1 11.5L106.6 22.7L101.2 32.9L94.0 41.8L86.6 50.0L79.9 58.1L73.9 66.6L67.6 75.1L60.0 82.6L50.7 87.8L40.3 90.4L29.6 91.0L19.3 90.7L9.5 90.8L0.0 91.5L-9.7 92.5L-19.7 92.9L-30.0 92.3L-40.5 90.9L-51.3 88.8L-62.5 86.0L-73.7 81.9L-83.8 75.5L-91.4 66.4L-95.4 55.1L-95.9 42.7L-94.2 30.6L-92.3 19.6L-91.4 9.6L-91.9 0.0L-92.8 -9.8L-92.9 -19.7L-91.3 -29.7L-88.0 -39.2L-83.6 -48.3L-78.8 -57.3L-73.5 -66.2L-67.3 -74.7L-59.8 -82.3L-51.0 -88.4L-41.4 -93.1L-31.5 -97.0L-21.5 -101.0L-11.1 -105.2L-0.0 -108.5L11.5 -109.4L22.7 -106.6L32.5 -100.1L40.6 -91.1L47.0 -81.4L52.8 -72.7L59.0 -65.6L66.0 -59.4L73.5 -53.4L80.8 -46.7L87.6 -39.0L93.8 -30.5L99.5 -21.1L104.6 -11.0Z",
  unimarka: "M100 0A100 100 0 1 1 -100 0A100 100 0 1 1 100 0Z",
};

const clamp = (n: number) => Math.min(Math.max(n, 0), 1);
const smooth = (n: number) => n * n * (3 - 2 * n);
const placeFront = (radius: number) =>
  `translate(${LLANOS.x} ${LLANOS.y}) scale(${Math.max(radius / 100, 0.0001).toFixed(4)})`;

/**
 * Nuestra historia sobre el mapa: empieza cerca de los Llanos, donde nació la
 * empresa, y la cámara se aleja hasta mostrar dónde opera hoy. Entre los dos
 * momentos no hay fechas porque la empresa no las ha publicado.
 *
 * En La Nieve el recorrido lo lleva el scroll y el avance es una ola; en
 * Unimarka se arrastra una burbuja y el avance es un círculo con rebote. Sin
 * JavaScript o con menos movimiento se leen los dos momentos junto al mapa.
 */
export function CompanyHistory({ site }: { site: SiteConfig }) {
  const isLaNieve = site.id === "la-nieve";
  const brand = isLaNieve ? "laNieve" : "unimarka";
  const id = useId();
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  const moveTo = useRef<(target: number, released: boolean) => void>(null);
  const [resting, setResting] = useState(0);
  const covered = joinDepartments((d) => d[brand] > 0 && !d.llanos);
  const milestones = site.about.timeline.map((milestone) => ({
    ...milestone,
    displayPeriod: milestone.isCurrent ? <CurrentYear /> : milestone.period,
  }));

  useSafeEffect(() => {
    const root = sectionRef.current;
    const frame = frameRef.current;
    const camera = cameraRef.current;
    const copy = textRef.current;
    if (!root || !frame || !camera || !copy) return;

    const fronts = camera.querySelectorAll<SVGPathElement>("[data-front]");
    const region = camera.querySelector<HTMLElement>("[data-region]");
    const media = gsap.matchMedia();

    media.add(
      "(scripting: enabled) and (prefers-reduced-motion: no-preference)",
      () => {
        // Si el código llegó tarde, `LoadGuard` ya la dejó como sin JavaScript
        if (!getComputedStyle(frame).getPropertyValue("--landing")) return;

        const state = { t: 0 };
        // La toma cercana la compone el CSS; aquí solo se mide.
        let closeShot = { s: 1, x: 0, y: 0 };
        let wideShot = { s: 1, x: 0, y: 0 };
        let nameSize = 0;

        const paint = () => {
          const { t } = state;
          const inside = clamp(t);
          const bounce = t - inside;
          const zoom =
            smooth(clamp(isLaNieve ? inside / 0.92 : inside)) + bounce / 2;
          const s = closeShot.s * (wideShot.s / closeShot.s) ** zoom;
          const remaining = (s - wideShot.s) / (closeShot.s - wideShot.s || 1);
          const x = (wideShot.x - closeShot.x) * (1 - remaining);
          const y = (wideShot.y - closeShot.y) * (1 - remaining);
          const radius = Math.max((t - 0.14) / 0.76, 0) * REACH;

          camera.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${(s / closeShot.s).toFixed(5)})`;
          fronts[0]?.setAttribute(
            "transform",
            placeFront(radius + Math.min(radius, 70))
          );
          fronts[1]?.setAttribute("transform", placeFront(radius));
          if (region) {
            // El nombre viaja pegado al mapa mientras el Meta le dé tamaño.
            const size = (nameSize * s) / closeShot.s;
            region.style.opacity = clamp(
              (size - LEGIBLE.from) / (LEGIBLE.to - LEGIBLE.from)
            ).toFixed(3);
          }
          copy.style.setProperty("--t", inside.toFixed(4));
          copy.style.setProperty("--bounce", Math.abs(bounce).toFixed(4));
        };

        const measure = () => {
          const { clientWidth: width, clientHeight: height } = frame;
          const [x, y, fitX, fitY] = getComputedStyle(frame)
            .getPropertyValue("--landing")
            .trim()
            .split(/\s+/)
            .map(Number);
          const s = Math.min(
            (width * fitX) / COUNTRY.width,
            (height * fitY) / COUNTRY.height
          );
          closeShot = {
            s: camera.offsetWidth / COUNTRY.width,
            x: camera.offsetLeft,
            y: camera.offsetTop,
          };
          wideShot = {
            s,
            x: width * x - (COUNTRY.width * s) / 2,
            y: height * y - (COUNTRY.height * s) / 2,
          };
          nameSize = region ? parseFloat(getComputedStyle(region).fontSize) : 0;
          paint();
        };

        measure();
        const resizeObserver = new ResizeObserver(measure);
        resizeObserver.observe(frame);

        if (isLaNieve) {
          gsap.to(state, {
            t: 1,
            ease: "none",
            onUpdate: paint,
            scrollTrigger: {
              trigger: root,
              start: "top top",
              end: "bottom bottom",
              scrub: 0.4,
            },
          });
        }

        // La burbuja se asoma una vez para contar que se puede arrastrar.
        const peek = new IntersectionObserver(
          ([entry]) => {
            if (!entry.isIntersecting) return;
            peek.disconnect();
            gsap
              .timeline({ delay: 0.7, onUpdate: paint })
              .to(state, { t: 0.09, duration: 0.3, ease: "power2.out" })
              .to(state, { t: 0, duration: 1, ease: "elastic.out(1, 0.5)" });
          },
          { threshold: 0.7 }
        );
        if (!isLaNieve) peek.observe(frame);

        moveTo.current = (target, released) => {
          peek.disconnect();
          gsap.to(state, {
            t: target,
            duration: released ? 1.15 : 0.18,
            ease: released ? "elastic.out(1, 0.62)" : "power2.out",
            overwrite: true,
            onUpdate: paint,
          });
        };

        return () => {
          resizeObserver.disconnect();
          peek.disconnect();
          gsap.killTweensOf(state);
          moveTo.current = null;
          camera.style.removeProperty("transform");
          region?.style.removeProperty("opacity");
          copy.style.removeProperty("--t");
          copy.style.removeProperty("--bounce");
          fronts.forEach((front) =>
            front.setAttribute("transform", placeFront(0))
          );
        };
      }
    );

    return () => media.revert();
  }, [isLaNieve]);

  useSafeEffect(() => {
    const entry = slider.current;
    if (!entry) return;

    // «change» llega al soltar, aunque el dedo termine fuera del control.
    const onRelease = () => {
      const value = Number(entry.value);
      const target =
        Math.abs(value - resting) > COMMIT_AT ? 1 - resting : resting;
      entry.value = String(target);
      setResting(target);
      moveTo.current?.(target, true);
    };
    entry.addEventListener("change", onRelease);
    return () => entry.removeEventListener("change", onRelease);
  }, [resting]);

  const onKeys = (event: KeyboardEvent<HTMLInputElement>) => {
    const target = {
      ArrowRight: 1,
      ArrowUp: 1,
      PageUp: 1,
      End: 1,
      ArrowLeft: 0,
      ArrowDown: 0,
      PageDown: 0,
      Home: 0,
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    event.currentTarget.value = String(target);
    setResting(target);
    moveTo.current?.(target, true);
  };

  return (
    <section
      ref={sectionRef}
      id="historia"
      aria-labelledby={`${id}-title`}
      className={cn(styles.section, styles[brand])}
    >
      <div className={styles.stage}>
        <div ref={frameRef} className={styles.frame}>
          <div ref={cameraRef} className={styles.camera}>
            <svg
              viewBox={`${COUNTRY.x} ${COUNTRY.y} ${COUNTRY.width} ${COUNTRY.height}`}
              className={styles.map}
              role="img"
              aria-label={`Mapa de Colombia: ${site.name} nació en los Llanos Orientales y hoy opera en los departamentos resaltados`}
            >
              <defs>
                {["crest", "today"].map((front) => (
                  <clipPath key={front} id={`${id}-${front}`}>
                    <path
                      data-front=""
                      d={FRONTS[site.id]}
                      transform={placeFront(0)}
                    />
                  </clipPath>
                ))}
              </defs>
              <path className={styles.rest} d={COUNTRY_OUTLINE} />
              {["crest", "today"].map((layer) => (
                <path
                  key={layer}
                  className={styles[layer]}
                  style={{ "--clip": `url(#${id}-${layer})` } as CSSProperties}
                  d={covered}
                />
              ))}
              <path
                className={styles.llanos}
                d={joinDepartments((d) => Boolean(d.llanos))}
              />
            </svg>
            <span data-region="" className={styles.region} aria-hidden="true">
              Llanos
              <br />
              Orientales
            </span>
          </div>
        </div>

        <div ref={textRef} className={styles.text}>
          <h2 id={`${id}-title`} className={styles.title}>
            Nuestra Historia
          </h2>
          <ol className={styles.milestones}>
            {milestones.map((milestone, i) => (
              <li
                key={milestone.period}
                className={styles.milestone}
                style={{ "--milestone": i } as CSSProperties}
              >
                <h3 className={styles.period}>
                  <span>{milestone.displayPeriod}</span>
                </h3>
                <p>{milestone.description}</p>
              </li>
            ))}
          </ol>

          {!isLaNieve && (
            <div className={styles.line}>
              <span aria-hidden="true">{milestones[0].displayPeriod}</span>
              <span aria-hidden="true">{milestones[1].displayPeriod}</span>
              <span className={styles.bubble} aria-hidden="true" />
              <input
                ref={slider}
                type="range"
                min={0}
                max={1}
                step={0.01}
                defaultValue={0}
                aria-label="Recorre la historia"
                aria-valuetext={
                  milestones[resting].isCurrent
                    ? String(new Date().getFullYear())
                    : milestones[resting].period
                }
                className={styles.control}
                onInput={(event) =>
                  moveTo.current?.(Number(event.currentTarget.value), false)
                }
                onKeyDown={onKeys}
              />
            </div>
          )}
        </div>
      </div>

      {isLaNieve && (
        <svg
          className={styles.closing}
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            className={styles.closingEdge}
            d="M0 26C38 50 78 50 100 6V60H0Z"
          />
          <path
            className={styles.closingFill}
            d="M0 40C38 62 78 66 100 28V100H0Z"
          />
        </svg>
      )}
    </section>
  );
}
