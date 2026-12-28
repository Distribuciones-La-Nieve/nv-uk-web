"use client";

import { useRef, useState, type CSSProperties } from "react";
import Image, { getImageProps } from "next/image";
import Link from "next/link";
import {
  ActionLink,
  AllyMark,
  type HomeAlly,
  useSafeEffect,
} from "@corporativo/site-kit/scenes";
import styles from "./AlliesShowcase.module.css";

interface ShowcaseAlly extends HomeAlly {
  readonly whatsapp: string | null;
}

/** Logos por fila: tres si el muro es angosto (celular o al lado de la foto) y cinco si no. */
const COLUMNS = { narrow: 3, wide: 5 } as const;
const IMAGE_SIZES =
  "(min-width: 60rem) and (orientation: landscape) min(50vw, 94vh), 100vw";
const LOGO_SIZES = "(min-width: 40rem) 160px, 128px";

/** Ancho máximo de un logo alargado, en lados de uno cuadrado de igual área. */
const MAX_STRETCH = 2.05;

/** Lo que muestra la vitrina para un aliado; entra cuando su foto está lista. */
function Layer({
  ally,
  isFirst,
  onArrive,
}: {
  ally: ShowcaseAlly;
  isFirst: boolean;
  onArrive: () => void;
}) {
  const { advert } = ally;
  const [ready, setReady] = useState(!advert);

  useSafeEffect(() => {
    // Con una red lenta la ola pasa igual y la foto aparece después.
    const timer = window.setTimeout(() => setReady(true), 900);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div
      className={styles.layer}
      data-entering={isFirst ? undefined : ""}
      data-awaits={isFirst || undefined}
      data-ready={ready || undefined}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) onArrive();
      }}
    >
      <span className={styles.foam} />
      <div className={styles.wave}>
        <div className={styles.lens}>
          {advert ? (
            <Image
              src={advert.src}
              alt={isFirst ? advert.alt : ""}
              width={advert.width}
              height={advert.height}
              sizes={IMAGE_SIZES}
              loading={isFirst ? "lazy" : "eager"}
              onLoad={() => setReady(true)}
            />
          ) : (
            <span className={styles.logoOnly}>
              <AllyMark ally={ally} sizes="320px" />
            </span>
          )}
        </div>
      </div>
      {/* La misma foto, recortada a los dos productos que llegan de la caja */}
      {isFirst && advert && (
        <Image
          className={styles.delivered}
          src={advert.src}
          alt=""
          width={advert.width}
          height={advert.height}
          sizes={IMAGE_SIZES}
        />
      )}
    </div>
  );
}

/**
 * Vitrina de aliados: el muro de logos queda siempre a la vista y, al elegir
 * uno, una ola trae su pieza publicitaria. Si se elige otro antes de que
 * termine, la nueva ola pasa por encima de la anterior.
 *
 * La primera pieza espera a que `ProductBoxStory` traiga dos de sus productos:
 * se posan en su lugar y la ola descubre el resto alrededor. Si la caja no se
 * anima, se ve desde el principio.
 */
export function AlliesShowcaseView({
  title,
  allies,
}: {
  title: string;
  allies: readonly ShowcaseAlly[];
}) {
  const firstIndex = Math.max(
    allies.findIndex(({ advert }) => advert),
    0
  );
  const [selected, setSelected] = useState(firstIndex);
  const [layers, setLayers] = useState([{ id: 0, ally: firstIndex }]);
  const counter = useRef(0);
  const requested = useRef(new Set([firstIndex]));
  const ally = allies[selected];
  const firstAdvert = allies[firstIndex].advert;
  const isUntouched = layers.at(-1)?.id === 0;

  /** Adelanta la foto apenas hay intención de verla. */
  const preload = (index: number) => {
    const { advert } = allies[index];
    if (!advert || requested.current.has(index)) return;
    requested.current.add(index);
    const { props } = getImageProps({
      src: advert.src,
      alt: "",
      width: advert.width,
      height: advert.height,
      sizes: IMAGE_SIZES,
    });
    const photo = new window.Image();
    photo.sizes = props.sizes ?? "";
    photo.srcset = props.srcSet ?? "";
    photo.src = props.src;
  };

  const select = (index: number) => {
    if (index === selected) return;
    counter.current += 1;
    const id = counter.current;
    setSelected(index);
    setLayers((previous) => [...previous.slice(-2), { id, ally: index }]);
  };

  return (
    <section
      id="brands"
      aria-labelledby="allies-title"
      className={styles.section}
    >
      <svg
        className={styles.sheet}
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          className={styles.sky}
          d="M0 5C13 -2 36 -5 43 11C50.5 28 42.5 52 50 74C57 89 81 95 100 87V100H0Z"
        />
        <path
          className={styles.paper}
          d="M0 9C12 3 33 -1 40 13C47 28 39 52 47 76C54 93 80 100 100 93V100H0Z"
        />
      </svg>

      <h2 id="allies-title" className={styles.title}>
        {title}
      </h2>

      <div className={styles.showcase}>
        <div className={styles.piece}>
          <div
            className={styles.viewport}
            data-landing={
              firstAdvert && isUntouched
                ? firstAdvert.width / firstAdvert.height
                : undefined
            }
          >
            {layers.map((layer) => (
              <Layer
                key={layer.id}
                ally={allies[layer.ally]}
                isFirst={layer.id === 0}
                onArrive={() =>
                  setLayers((previous) =>
                    previous.slice(
                      previous.findIndex(({ id }) => id === layer.id)
                    )
                  )
                }
              />
            ))}
          </div>
          <div className={styles.detail}>
            <div aria-live="polite" className={styles.note}>
              <h3>{ally.name}</h3>
              {ally.brandNames && <p>{ally.brandNames}</p>}
            </div>
            {ally.whatsapp && (
              <ActionLink href={ally.whatsapp} variant="paper" size="bar">
                Escríbenos
              </ActionLink>
            )}
          </div>
        </div>
        <svg
          className={styles.curve}
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path className={styles.sky} d="M0 100V12C28 64 68 78 100 44V100Z" />
          <path
            className={styles.paper}
            d="M0 104V56C30 92 70 98 100 72V104Z"
          />
        </svg>
      </div>

      <p className={styles.hint}>Elige un aliado para ver sus productos.</p>
      <ul className={styles.wall}>
        {allies.map((one, i) => (
          <li key={one.name}>
            <button
              type="button"
              aria-pressed={i === selected}
              className={styles.button}
              onClick={() => select(i)}
              onFocus={() => preload(i)}
              onPointerDown={() => preload(i)}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") preload(i);
              }}
            >
              <span className="sr-only">{one.name}</span>
              <span
                className={styles.logo}
                style={
                  {
                    "--logo": Math.min(
                      Math.sqrt(one.ratio),
                      MAX_STRETCH
                    ).toFixed(3),
                  } as CSSProperties
                }
              >
                <AllyMark ally={one} sizes={LOGO_SIZES} />
              </span>
            </button>
          </li>
        ))}
        <li>
          <Link href="/aliados-comerciales" className={styles.allLink}>
            Todos los aliados
          </Link>
        </li>
        <li
          className={styles.marker}
          aria-hidden="true"
          style={
            {
              "--column": selected % COLUMNS.narrow,
              "--row": Math.floor(selected / COLUMNS.narrow),
              "--wide-column": selected % COLUMNS.wide,
              "--wide-row": Math.floor(selected / COLUMNS.wide),
            } as CSSProperties
          }
        >
          <svg viewBox="0 0 100 16" preserveAspectRatio="none">
            <path d="M0 0C28 15 72 15 100 0C74 21 26 21 0 0Z" />
          </svg>
        </li>
      </ul>
    </section>
  );
}
