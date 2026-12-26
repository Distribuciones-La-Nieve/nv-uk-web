"use client";

import { useId, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { cn } from "../lib/cn";
import { runThemeTransition } from "../lib/themeTransition";
import styles from "./ThemeToggle.module.css";

export interface ThemeToggleProps {
  className?: string;
  /** Nombre del interruptor para lectores de pantalla y ayuda emergente. */
  label?: string;
}

const subscribeToMount = () => () => undefined;

/**
 * Interruptor de modo oscuro: un icono pequeño, sin caja y del color de los
 * enlaces. De día muestra la luna y de noche, el sol.
 *
 * El dibujo cambia solo con CSS a partir de la clase `.dark` que next-themes
 * pone antes del primer pintado, así que nunca parpadea ni espera a React. El
 * estado accesible (`aria-checked`) se completa al hidratar.
 */
export function ThemeToggle({
  className,
  label = "Modo oscuro",
}: ThemeToggleProps) {
  const maskId = useId();
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    subscribeToMount,
    () => true,
    () => false
  );
  const isDark = mounted && resolvedTheme === "dark";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={label}
      title={label}
      onClick={() =>
        runThemeTransition(() => setTheme(isDark ? "light" : "dark"))
      }
      className={cn(styles.toggle, className)}
    >
      <svg
        viewBox="0 0 24 24"
        className={styles.icon}
        aria-hidden="true"
        focusable="false"
        data-theme-icon=""
      >
        <mask id={maskId}>
          <rect width="24" height="24" fill="#fff" />
          <circle className={styles.bite} cx="17" cy="7.5" r="7.5" />
        </mask>
        <circle
          className={styles.disc}
          cx="12"
          cy="12"
          r="9"
          mask={`url(#${maskId})`}
        />
        <path
          className={styles.rays}
          d="M12 2v0M19.07 4.93v0M22 12v0M19.07 19.07v0M12 22v0M4.93 19.07v0M2 12v0M4.93 4.93v0"
        />
      </svg>
    </button>
  );
}
