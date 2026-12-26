import type { CSSProperties } from "react";
import Image from "next/image";
import { SUPPLIER_ACTION, getCustomerAction } from "../config/contactActions";
import type { SiteConfig } from "../config/types";
import { ActionLink } from "./ActionLink";
import styles from "./Hero.module.css";
import { SiteIcon } from "./SiteIcon";
import { UnimarkaBubbles } from "./UnimarkaBubbles";

/**
 * Portada: el azul de la marca recorta la única foto, y sobre él van el título
 * y las dos acciones que busca un visitante, hacerse cliente o proveedor. En La
 * Nieve el corte es una curva de su logotipo; en Unimarka, el círculo de la U
 * con sus burbujas.
 *
 * El título aparece por líneas y la foto se asienta con animaciones CSS que
 * corren desde el primer pintado, sin esperar a JavaScript. El encuadre de la
 * foto depende de la marca y de la forma de la pantalla: está en
 * `Hero.module.css`.
 */
export function Hero({ site }: { site: SiteConfig }) {
  const { home } = site;
  const { image } = home;
  const customerAction = getCustomerAction(site);
  const titleLines = home.titleLines ?? [home.title];
  const isUnimarka = site.id === "unimarka";
  // La foto cubre su espacio: si es más apaisada que él, manda el alto. Va en
  // `vh` y no en `svh`: con `svh`, Chrome pedía en celulares la versión de
  // computador y después la correcta. Los `33rem` son los `29rem` de la hoja de
  // estilos más la barra del navegador.
  const ratio = image.width / image.height;
  const wideSize = `max(${isUnimarka ? 74 : 58}vw, ${Math.round(84 * ratio)}vh)`;
  const tabletSize = `${Math.max(100, Math.round(62 * ratio))}vw`;
  const phoneSize = `max(100vw, min(${Math.round(38 * ratio)}vh, ${Math.round(100 * ratio)}vh - ${Math.round(33 * ratio)}rem))`;
  const sizes = [
    `(min-width: 40rem) and (orientation: landscape) ${wideSize}`,
    `(min-width: 40rem) ${tabletSize}`,
    // En celulares de triple resolución basta con el doble: no se nota y la
    // portada aparece antes.
    `(min-resolution: 2.5dppx) calc(${phoneSize} * 0.67)`,
    phoneSize,
  ].join(", ");

  return (
    <section
      id="hero"
      aria-labelledby="home-hero-title"
      className={styles.hero}
    >
      <div className={styles.stage}>
        <div className={styles.photo}>
          <Image
            src={image.src}
            alt={image.alt}
            fill
            loading="eager"
            fetchPriority="high"
            sizes={sizes}
          />
        </div>

        {isUnimarka ? (
          <span className={styles.disc} aria-hidden="true">
            <UnimarkaBubbles className={styles.bubbles} />
          </span>
        ) : (
          <>
            <svg
              className={styles.curveSide}
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                className={styles.curveEdge}
                d="M30 0H36C30 34 35 74 63 100H44C24 78 22 36 30 0Z"
              />
              <path
                className={styles.curveField}
                d="M0 0H36C27.5 36 30 78 50 100H0Z"
              />
            </svg>
            <svg
              className={styles.curveBelow}
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                className={styles.curveEdge}
                d="M0 56C32 74 72 68 100 14V64C78 94 38 96 0 80Z"
              />
              <path
                className={styles.curveField}
                d="M0 71C38 87 78 85 100 54V100H0Z"
              />
            </svg>
          </>
        )}

        <div className={styles.content}>
          <h1 id="home-hero-title" className={styles.title}>
            {titleLines.map((line, index) => (
              <span
                key={line}
                className={styles.line}
                style={{ "--line": index } as CSSProperties}
              >
                <span>
                  {line}
                  {index < titleLines.length - 1 && " "}
                </span>
              </span>
            ))}
          </h1>
          <p className={styles.text}>
            <strong>{home.eyebrow}.</strong> {home.description}
          </p>
          <div className={styles.actions}>
            {customerAction && (
              <ActionLink href={customerAction.href} variant="paper">
                {customerAction.label}
              </ActionLink>
            )}
            <ActionLink
              href={SUPPLIER_ACTION.href}
              variant="outline"
              className={styles.outlineOnField}
            >
              {SUPPLIER_ACTION.label}
            </ActionLink>
          </div>
        </div>
      </div>

      <ul className={styles.points}>
        {home.points.map((point) => (
          <li key={point.title}>
            <SiteIcon name={point.icon} className={styles.pointIcon} />
            {point.title}
          </li>
        ))}
      </ul>
    </section>
  );
}
