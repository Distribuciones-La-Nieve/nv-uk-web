import { flushSync } from "react-dom";

let active: ViewTransition | null = null;

/**
 * Cambia de tema con un fundido corto de toda la página.
 *
 * Mientras dura, `data-theme-change` apaga las transiciones de cada pieza (ver
 * `globals.css`): sin eso, cada una llegaría a su color a un ritmo distinto. Sin
 * soporte de View Transitions el cambio es inmediato.
 */
export function runThemeTransition(applyTheme: () => void) {
  if (typeof document.startViewTransition !== "function") {
    applyTheme();
    return;
  }

  const root = document.documentElement;
  root.dataset.themeChange = "";

  const transition = document.startViewTransition(() => flushSync(applyTheme));
  active = transition;

  // Un segundo toque interrumpe la transición anterior: su promesa se rechaza y
  // solo la última limpia el documento.
  transition.ready.catch(() => undefined);
  void transition.finished
    .catch(() => undefined)
    .then(() => {
      if (active !== transition) return;

      active = null;
      delete root.dataset.themeChange;
    });
}
