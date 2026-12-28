/**
 * Milisegundos que se espera al código desde que ya se puede leer la página. Con
 * una conexión de 250 kb/s tarda 14 segundos.
 */
const PATIENCE = 15_000;
/** Los que se esperan cuando ya cargó todo: a esa altura el código llegó o falló. */
const LAST_CALL = 5_000;

/**
 * Corre en el navegador, escrito en la propia página: no puede usar nada de
 * afuera de esta función.
 */
function guard(patience: number, lastCall: number) {
  /** La página ya responde, o ya se decidió qué hacer sin el código. */
  let isSettled = false;

  /** Voltea las reglas que dependen de JavaScript: queda la página sin él. */
  const rest = () => {
    for (const sheet of document.styleSheets) {
      // Las que agregan las extensiones no se dejan leer
      if (!sheet.href?.includes("/_next/")) continue;
      for (const rule of sheet.cssRules) {
        if (!(rule instanceof CSSMediaRule)) continue;
        rule.media.mediaText = rule.media.mediaText.replace(
          /scripting: (enabled|none)/g,
          (_, value) => `scripting: ${value === "none" ? "enabled" : "none"}`
        );
      }
    }
  };

  const giveUp = () => {
    if (isSettled) return;
    isSettled = true;
    rest();
  };

  window.addEventListener("siteready", () => {
    isSettled = true;
  });

  window.addEventListener(
    "error",
    ({ target }) => {
      const isOurs =
        target instanceof HTMLScriptElement && target.src.includes("/_next/");
      if (isSettled || !isOurs) return;
      isSettled = true;

      const [visit] = performance.getEntriesByType(
        "navigation"
      ) as PerformanceNavigationTiming[];
      if (visit?.type === "reload") {
        rest();
        return;
      }
      // Se recarga solo si el servidor responde: sin red, se perdería lo que ya se lee
      fetch(window.location.href, { cache: "reload" })
        .then(({ ok }) => (ok ? window.location.reload() : rest()))
        .catch(rest);
    },
    true
  );

  document.addEventListener("DOMContentLoaded", () => {
    window.setTimeout(giveUp, patience);
  });
  window.addEventListener("load", () => {
    window.setTimeout(giveUp, lastCall);
  });
}

/**
 * Vigila que llegue el código de la página. Si un archivo falla, recarga una vez:
 * así se recupera quien tenía una copia vieja o perdió la conexión un momento. Si
 * vuelve a fallar, o tarda demasiado, deja a la vista la versión sin JavaScript:
 * hay escenas que esconden contenido porque esperan poder moverlo.
 *
 * `SiteChrome` avisa con el evento `siteready` cuando la página ya responde.
 */
export function LoadGuard() {
  // En desarrollo, la primera compilación tarda más que la espera
  if (process.env.NODE_ENV !== "production") return null;

  return (
    <script
      dangerouslySetInnerHTML={{
        __html: `(${guard})(${PATIENCE}, ${LAST_CALL})`,
      }}
    />
  );
}
