"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./AlliesLogoGrid.module.css";
import { useSafeEffect } from "../hooks/useSafeEffect";
import { releaseMotion } from "../lib/releaseMotion";

gsap.registerPlugin(ScrollTrigger);

/** Cuadrícula de marcas aliadas, que aparecen de a una fila. */
export function AlliesLogoGrid({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLUListElement | null>(null);

  useSafeEffect(() => {
    const grid = ref.current;
    if (!grid) return;

    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
      // Lo que ya está a la vista, por ejemplo al volver atrás, se queda como
      // está: esconderlo para volver a mostrarlo se vería como un parpadeo.
      const cards = gsap.utils
        .toArray<HTMLElement>("[data-ally-card='true']", grid)
        .filter(
          (card) => card.getBoundingClientRect().top >= window.innerHeight
        );
      if (cards.length === 0) return;

      gsap.set(cards, { autoAlpha: 0, filter: "blur(3px)", y: 18 });

      ScrollTrigger.batch(cards, {
        batchMax: () =>
          Number(getComputedStyle(grid).getPropertyValue("--columns")) || 1,
        interval: 0.08,
        once: true,
        start: "top 90%",
        onEnter: (batch) => {
          gsap.to(batch, {
            autoAlpha: 1,
            clearProps: "filter,opacity,transform,visibility",
            duration: 0.48,
            ease: "power2.out",
            filter: "blur(0px)",
            stagger: 0.06,
            y: 0,
          });
        },
      });
    });

    return () => releaseMotion(media, grid);
  }, []);

  return (
    <ul
      ref={ref}
      role="list"
      className={styles.grid}
      data-allies-logo-grid="true"
    >
      {children}
    </ul>
  );
}
