import { cn } from "../lib/cn";
import styles from "./UnimarkaBubbles.module.css";

export interface UnimarkaBubblesProps {
  className?: string;
}

/**
 * Las cuatro burbujas del isotipo de Unimarka, con las posiciones y tamaños
 * exactos del manual. Se dibujan alrededor del centro del círculo de la U y se escalan con
 * la variable CSS `--bubble-unit` (píxeles por unidad del manual).
 */
export function UnimarkaBubbles({ className }: UnimarkaBubblesProps) {
  return (
    <span className={cn(styles.bubbles, className)} aria-hidden="true">
      <span className={cn(styles.bubble, styles.first)} />
      <span className={cn(styles.bubble, styles.second)} />
      <span className={cn(styles.bubble, styles.third)} />
      <span className={cn(styles.bubble, styles.fourth)} />
    </span>
  );
}
