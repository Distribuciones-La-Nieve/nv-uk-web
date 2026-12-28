"use client";

import { useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import {
  ActionLink,
  AllyMark,
  type HomeAlly,
  useSafeEffect,
} from "@corporativo/site-kit/scenes";
import { packCircles, type Frame } from "../lib/circlePacking";
import styles from "./AlliesCluster.module.css";

/** Lugar de un logo en reposo, en anchos del marco. */
interface Slot {
  readonly x: number;
  readonly y: number;
  readonly r: number;
  /** Ancho del logo dentro de su círculo. */
  readonly width: number;
}

export interface ClusterLayout {
  readonly frame: Frame;
  readonly gap: number;
  /** Radio de la burbuja inflada. */
  readonly inflated: number;
  readonly slots: readonly Slot[];
}

interface ClusterAlly extends HomeAlly {
  readonly crop?: readonly [x: number, y: number, d: number];
  readonly whatsapp: string | null;
}

/**
 * Mueve el centro de la burbuja para que quepa en el marco. En columna se
 * recuesta contra el lado más cercano y deja un solo pasillo para los demás.
 */
function keepInside(x: number, y: number, r: number, frame: Frame) {
  if (frame !== "disc") {
    return {
      x: x < 0.5 ? r : 1 - r,
      y: Math.min(Math.max(y, r), frame.height - r),
      r,
    };
  }
  const distance = Math.hypot(x - 0.5, y - 0.5) || 1;
  const portion = Math.min(1, (0.488 - r) / distance);
  return { x: 0.5 + (x - 0.5) * portion, y: 0.5 + (y - 0.5) * portion, r };
}

/**
 * Racimo de logos que se comporta como burbujas: al elegir uno se infla ahí
 * mismo y muestra sus productos, y los demás le abren espacio sin salirse del
 * círculo. Se puede cambiar de idea a mitad de camino: cada logo sigue desde
 * donde va.
 */
export function AlliesClusterView({
  title,
  allies,
  disc,
  column,
}: {
  title: string;
  allies: readonly ClusterAlly[];
  disc: ClusterLayout;
  column: ClusterLayout;
}) {
  const clusterRef = useRef<HTMLUListElement>(null);
  const move = useRef<(selected: number, hovered?: number) => void>(null);
  const [selected, setSelected] = useState(-1);
  const [requested, setRequested] = useState<ReadonlySet<number>>(new Set());
  const ally = allies[selected] as ClusterAlly | undefined;

  useSafeEffect(() => {
    const frame = clusterRef.current;
    if (!frame) return;

    const slots = gsap.utils.toArray<HTMLElement>("[data-ally]", frame);
    const parts = slots.map((slot) => ({
      bubble: slot.querySelector<HTMLElement>("[data-bubble]")!,
      logo: slot.querySelector<HTMLElement>("[data-logo]")!,
    }));
    const wide = window.matchMedia("(min-width: 40rem)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let expanded = -1;

    /** A dónde va cada uno cuando `one` crece hasta `radius`. */
    const distribute = (layout: ClusterLayout, one: number, radius: number) => {
      const { frame: shape, gap, slots: rest } = layout;
      const center =
        expanded < 0
          ? { ...rest[one], r: radius }
          : keepInside(rest[one].x, rest[one].y, radius, shape);
      let scale = expanded < 0 ? 1 : 0.84;

      for (;;) {
        const { circles, overlap } = packCircles(
          rest.map((slot, i) =>
            i === one ? center : { ...slot, r: slot.r * scale }
          ),
          shape,
          { gap: gap * 0.6, home: rest, pinned: one, passes: 240 }
        );
        if (overlap < 0.002 || scale < 0.5) return { circles, scale };
        scale -= 0.04;
      }
    };

    const place = (hovered: number, instant: boolean) => {
      const layout = wide.matches ? disc : column;
      const { slots: rest, inflated } = layout;
      const width = frame.clientWidth;
      const one = expanded < 0 ? hovered : expanded;
      const hasPhoto = one >= 0 && Boolean(allies[one].crop);
      const radius =
        expanded < 0
          ? (rest[one]?.r ?? 0) * 1.14
          : inflated * (hasPhoto ? 1 : 0.66);
      const goal = one < 0 ? undefined : distribute(layout, one, radius);
      const immediate = instant || reducedMotion.matches;

      slots.forEach((slot, i) => {
        const { x, y, r } = rest[i];
        const target = goal?.circles[i] ?? rest[i];
        const inflate = i === expanded;
        const distance = goal
          ? Math.hypot(x - goal.circles[one].x, y - goal.circles[one].y)
          : 0;
        const shared = immediate
          ? { duration: 0, overwrite: true }
          : {
              duration: inflate ? 0.85 : 0.95,
              ease: "elastic.out(1, 0.72)",
              // El empujón llega primero a los de al lado.
              delay: i === one ? 0 : Math.max(distance - radius, 0) * 0.16,
              overwrite: true,
            };
        const logo = rest[i].width;
        const ratio = allies[i].ratio;

        slot.style.zIndex = inflate ? "3" : i === one ? "2" : "";
        gsap.to(slot, {
          ...shared,
          x: (target.x - x) * width,
          y: (target.y - y) * width,
          scale: inflate ? 1 : i === one ? target.r / r : (goal?.scale ?? 1),
        });
        gsap.to(parts[i].logo, {
          ...shared,
          opacity: 1,
          y: inflate && hasPhoto ? radius * 0.655 * width : 0,
          scale: inflate
            ? hasPhoto
              ? Math.min((0.84 * radius) / logo, (0.27 * radius * ratio) / logo)
              : Math.min((1.3 * radius) / logo, (0.9 * radius * ratio) / logo)
            : 1,
        });
        if (inflate) {
          gsap.to(parts[i].bubble, {
            ...shared,
            startAt: immediate ? { scale: 1 } : undefined,
            scale: radius / inflated,
            autoAlpha: 1,
          });
        } else {
          gsap.to(parts[i].bubble, {
            scale: immediate ? undefined : r / inflated,
            autoAlpha: 0,
            duration: instant ? 0 : 0.26,
            ease: "power3.out",
            overwrite: true,
          });
        }
      });
    };

    move.current = (next, hovered = -1) => {
      expanded = next;
      place(hovered, false);
    };

    // Los logos brotan del centro la primera vez que se ven.
    const { top, bottom } = frame.getBoundingClientRect();
    const outside = top > window.innerHeight || bottom < 0;
    let entrance: gsap.core.Tween | undefined;
    const appearance = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        appearance.disconnect();
        entrance?.play();
      },
      { threshold: 0.2 }
    );
    if (outside && !reducedMotion.matches) {
      const { slots: rest, frame: shape } = wide.matches ? disc : column;
      const middle = shape === "disc" ? 0.5 : shape.height / 2;
      entrance = gsap.from(
        parts.map(({ logo }) => logo),
        {
          scale: 0.55,
          opacity: 0,
          duration: 0.9,
          ease: "elastic.out(1, 0.7)",
          delay: (i) => Math.hypot(rest[i].x - 0.5, rest[i].y - middle) * 0.55,
          paused: true,
        }
      );
      appearance.observe(frame);
    }

    let width = frame.clientWidth;
    const resizeObserver = new ResizeObserver(() => {
      if (frame.clientWidth === width) return;
      width = frame.clientWidth;
      place(-1, true);
    });
    resizeObserver.observe(frame);

    return () => {
      appearance.disconnect();
      resizeObserver.disconnect();
      const all = [
        ...slots,
        ...parts.flatMap(({ bubble, logo }) => [bubble, logo]),
      ];
      gsap.killTweensOf(all);
      gsap.set(all, { clearProps: "transform,opacity,visibility,zIndex" });
      move.current = null;
    };
  }, [allies, disc, column]);

  const preload = (index: number) => {
    if (!allies[index].crop || requested.has(index)) return;
    setRequested(new Set(requested).add(index));
  };

  const select = (index: number) => {
    const next = index === selected ? -1 : index;
    if (next >= 0) preload(next);
    setSelected(next);
    move.current?.(next);
  };

  return (
    <section
      id="brands"
      aria-labelledby="allies-title"
      className={styles.section}
      onKeyDown={(event) => {
        if (event.key === "Escape" && selected >= 0) select(selected);
      }}
    >
      <h2 id="allies-title" className={styles.title}>
        {title}
      </h2>

      <div className={styles.body}>
        <div className={styles.paper}>
          <ul
            ref={clusterRef}
            className={styles.cluster}
            onClick={(event) => {
              if (event.target === event.currentTarget && selected >= 0) {
                select(selected);
              }
            }}
          >
            {allies.map((one, i) => {
              const [inDisc, inColumn] = [disc.slots[i], column.slots[i]];
              // Cada logo se pide del ancho que ocupa: su parte del grupo, que
              // mide lo que dice la hoja de estilos, más el margen del archivo.
              const [discPart, columnPart] = [inDisc, inColumn].map(
                ({ width }) => (width / one.ink[2]).toFixed(3)
              );
              return (
                <li
                  key={one.name}
                  data-ally=""
                  className={styles.ally}
                  style={
                    {
                      "--x": inColumn.x,
                      "--y": inColumn.y,
                      "--r": inColumn.r,
                      "--logo": inColumn.width,
                      "--dx": inDisc.x,
                      "--dy": inDisc.y,
                      "--dr": inDisc.r,
                      "--dlogo": inDisc.width,
                    } as CSSProperties
                  }
                >
                  <button
                    type="button"
                    aria-pressed={i === selected}
                    className={styles.button}
                    onClick={() => select(i)}
                    onFocus={() => preload(i)}
                    onPointerDown={() => preload(i)}
                    onPointerEnter={(event) => {
                      if (event.pointerType !== "mouse") return;
                      preload(i);
                      if (selected < 0) move.current?.(-1, i);
                    }}
                    onPointerLeave={() => {
                      if (selected < 0) move.current?.(-1);
                    }}
                  >
                    <span className="sr-only">{one.name}</span>
                    <span data-bubble="" className={styles.bubble}>
                      {one.advert && one.crop && requested.has(i) && (
                        <Image
                          src={one.advert.src}
                          alt=""
                          width={one.advert.width}
                          height={one.advert.height}
                          sizes="(min-width: 40rem) 640px, 420px"
                          loading="eager"
                          className={styles.photo}
                          style={
                            {
                              "--fx": one.crop[0] / one.crop[2],
                              "--fy": one.crop[1] / one.crop[2],
                              "--fa": one.advert.width / one.crop[2],
                            } as CSSProperties
                          }
                        />
                      )}
                      {one.crop && <span className={styles.band} />}
                    </span>
                    <span data-logo="" className={styles.logo}>
                      <AllyMark
                        ally={one}
                        sizes={`(min-width: 60rem) and (orientation: landscape) calc(min(51vw, 88vh, 62rem) * ${discPart}), (min-width: 40rem) calc(min(100vw, 44rem) * ${discPart}), calc((100vw - 2.3rem) * ${columnPart})`}
                      />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className={styles.detail}>
          <div aria-live="polite" className={styles.note}>
            {ally ? (
              <>
                <h3>{ally.name}</h3>
                {ally.brandNames && <p>{ally.brandNames}</p>}
              </>
            ) : (
              <p className={styles.hint}>
                Elige un aliado para ver sus productos.
              </p>
            )}
          </div>
          {ally?.whatsapp ? (
            <ActionLink
              href={ally.whatsapp}
              variant="paper"
              size="bar"
              className={styles.action}
            >
              Escríbenos
            </ActionLink>
          ) : (
            <Link href="/aliados-comerciales" className={styles.allLink}>
              Todos los aliados
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
