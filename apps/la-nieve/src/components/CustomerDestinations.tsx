"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ActionLink,
  createWhatsAppUrl,
  CUSTOMER_CHANNEL_IMAGES,
  getPhotoPlaceholder,
  type SiteConfig,
  type SiteIconName,
  useSafeEffect,
} from "@corporativo/site-kit/scenes";
import styles from "./CustomerDestinations.module.css";

gsap.registerPlugin(ScrollTrigger);

/**
 * Cuánto mide cada foto. En celulares de triple resolución basta con el doble:
 * no se nota y pesa un tercio menos.
 */
const PHOTO_SIZES =
  "(min-width: 60rem) and (orientation: landscape) max(58vw, 134vh), (min-width: 40rem) and (orientation: landscape) and (max-height: 30rem) max(54vw, 134vh), (min-resolution: 2.5dppx) max(67vw, 42vh), max(100vw, 62vh)";

/** Cuándo va la foto al lado de los textos, igual que en la hoja de estilos. */
const SIDE_BY_SIDE =
  "(min-width: 60rem) and (orientation: landscape), (min-width: 40rem) and (orientation: landscape) and (max-height: 30rem)";

/** Qué dejar siempre a la vista al recortar cada foto. */
const FOCUS: Partial<Record<SiteIconName, string>> = {
  store: "46% 50%",
  building: "72% 50%",
  "package-check": "66% 50%",
  wine: "56% 50%",
  users: "36% 50%",
};

/**
 * A dónde llega la caja: los tipos de negocio pasan al ritmo normal del scroll
 * junto a una sola foto, y una ola trae la de cada uno. El recorrido manda la
 * ola en los dos sentidos, así que se puede devolver o interrumpir a mitad de
 * camino. Sin movimiento, la foto se funde.
 */
export function CustomerDestinations({ site }: { site: SiteConfig }) {
  const section = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);
  const channels = site.channels.items;

  useSafeEffect(() => {
    const frame = section.current;
    if (!frame) return;

    const loadObserver = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        loadObserver.disconnect();
      },
      { rootMargin: "400px 0px" }
    );
    loadObserver.observe(frame);
    return () => loadObserver.disconnect();
  }, []);

  useSafeEffect(() => {
    const frame = section.current;
    if (!frame) return;

    const rows = gsap.utils.toArray<HTMLElement>("[data-row]", frame);
    const waves = gsap.utils.toArray<HTMLElement>("[data-wave]", frame);
    const activate = (index: number) => {
      rows.forEach((row, i) => row.toggleAttribute("data-active", i === index));
      waves.forEach((wave, i) =>
        wave.toggleAttribute("data-arrived", i <= index)
      );
    };
    activate(0);

    // Altura de lectura: el centro, o el centro de lo que deja la foto. Se calcula
    // en cada medida, y no con un `matchMedia` que rehaga los disparadores: al
    // crear uno, GSAP olvida la posición y girar el celular llevaba al inicio.
    const line = () => (window.matchMedia(SIDE_BY_SIDE).matches ? 52 : 72);
    const media = gsap.matchMedia();

    media.add("all", () => {
      rows.forEach((row, i) =>
        ScrollTrigger.create({
          trigger: row,
          start: () => `top ${line()}%`,
          end: () => `bottom ${line()}%`,
          onEnter: () => activate(i),
          onEnterBack: () => activate(i),
        })
      );
    });

    media.add("(prefers-reduced-motion: no-preference)", () => {
      rows.forEach((row, i) => {
        if (i === 0) return;
        gsap.fromTo(
          waves[i],
          { "--p": 0 },
          {
            "--p": 1,
            ease: "sine.inOut",
            // La foto que terminó de llegar tapa a las anteriores.
            onUpdate(this: gsap.core.Tween) {
              waves[i].toggleAttribute("data-full", this.progress() === 1);
            },
            scrollTrigger: {
              trigger: row,
              start: () => `top ${line() + 15}%`,
              end: () => `top ${line() - 13}%`,
              scrub: 0.5,
            },
          }
        );
      });

      return () => waves.forEach((wave) => wave.removeAttribute("data-full"));
    });

    return () => media.revert();
  }, []);

  return (
    <section
      ref={section}
      id="canales"
      aria-labelledby="channels-title"
      className={styles.section}
    >
      <h2 id="channels-title" className={styles.title}>
        {site.channels.title}
      </h2>

      <div className={styles.frame} aria-hidden="true">
        {channels.map((channel, i) => {
          const photo = CUSTOMER_CHANNEL_IMAGES[site.id][channel.icon];
          return (
            <div key={channel.title} data-wave="" className={styles.layer}>
              {i > 0 && <span className={styles.foam} />}
              <div className={styles.wave}>
                <div className={styles.lens}>
                  {photo && (i === 0 || near) && (
                    <Image
                      {...getPhotoPlaceholder(site.id, photo)}
                      src={photo}
                      alt=""
                      fill
                      sizes={PHOTO_SIZES}
                      loading={i === 0 ? "lazy" : "eager"}
                      fetchPriority="low"
                      style={{ objectPosition: FOCUS[channel.icon] }}
                    />
                  )}
                </div>
              </div>
            </div>
          );
        })}
        <svg
          className={styles.curveSide}
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          <path className={styles.sky} d="M100 0V100H60C84 74 86 34 70 0Z" />
          <path
            className={styles.backdrop}
            d="M100 0V100H76C91 72 92 30 77 0Z"
          />
        </svg>
        <svg
          className={styles.curveBelow}
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          <path className={styles.sky} d="M0 100V12C28 64 68 78 100 44V100Z" />
          <path
            className={styles.backdrop}
            d="M0 100V56C30 92 70 98 100 72V100Z"
          />
        </svg>
      </div>

      <ul className={styles.list}>
        {channels.map((channel) => {
          const href = createWhatsAppUrl(
            site,
            `Hola, quiero ser cliente de ${site.name}. Mi negocio es del canal: ${channel.title}.`
          );
          return (
            <li key={channel.title} data-row="" className={styles.row}>
              <h3 className={styles.name}>{channel.title}</h3>
              <p className={styles.pitch}>{channel.description}</p>
              {href && (
                <ActionLink href={href} className={styles.action}>
                  Escríbenos
                </ActionLink>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
