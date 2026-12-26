import type { ReactNode } from "react";
import Link from "next/link";
import { cn } from "../lib/cn";
import styles from "./ActionLink.module.css";
import { WhatsAppGlyph } from "./WhatsAppGlyph";

export interface ActionLinkProps {
  href: string;
  children: ReactNode;
  /**
   * `solid` es la acción principal; `outline`, la secundaria; `paper` va sobre
   * fondos de marca (el cuerno del encabezado o el menú azul).
   */
  variant?: "solid" | "outline" | "paper";
  size?: "bar" | "regular";
  className?: string;
}

/**
 * Enlace con aspecto de botón y la forma propia de cada marca. Los enlaces de
 * WhatsApp se abren en otra pestaña y llevan su símbolo para anunciar a dónde
 * conducen.
 */
export function ActionLink({
  href,
  children,
  variant = "solid",
  size = "regular",
  className,
}: ActionLinkProps) {
  const classes = cn(styles.action, styles[variant], styles[size], className);

  if (href.startsWith("https://wa.me/")) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={classes}>
        <WhatsAppGlyph className={styles.glyph} />
        <span className={styles.label}>{children}</span>
        <span className="sr-only"> por WhatsApp, se abre en otra pestaña</span>
      </a>
    );
  }

  return (
    <Link href={href} className={classes}>
      <span className={styles.label}>{children}</span>
    </Link>
  );
}
