import type { SiteConfig, SiteNavigationItem } from "../config/types";
import styles from "./NavigationLabel.module.css";

/** Returns whether a route or one of its descendants is currently active. */
export function isNavigationItemActive(
  item: SiteNavigationItem,
  pathname: string
) {
  if (pathname === item.href) return true;

  return Boolean(
    item.children?.some(
      (child) =>
        pathname === child.href || pathname.startsWith(`${child.href}/`)
    )
  );
}

/**
 * Rótulo de una opción con la marca de activo de cada empresa: un trazo con la
 * forma del primer pétalo del cuerno (La Nieve) o un punto rojo como el que el
 * logotipo lleva sobre la «i» (Unimarka).
 *
 * La marca se enciende con `data-active` en el enlace que lo contiene.
 */
export function NavigationLabel({
  label,
  brand,
}: {
  label: string;
  brand: SiteConfig["id"];
}) {
  return (
    <span className={styles.label}>
      {label}
      {brand === "la-nieve" && (
        <svg
          className={styles.petal}
          viewBox="0 0 150 20"
          preserveAspectRatio="none"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M0 9C50 27 118 22 150 0C112 13 45 17 0 9Z" />
        </svg>
      )}
    </span>
  );
}
