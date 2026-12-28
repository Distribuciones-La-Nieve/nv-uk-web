"use client";

import { useRef } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import type { SiteConfig } from "../config/types";
import { hasContentUnder } from "../lib/contentUnder";
import { readZone, stepAside } from "../lib/stepAside";
import { getWhatsAppContactUrl } from "../lib/whatsapp";
import styles from "./WhatsAppButton.module.css";
import { WhatsAppGlyph } from "./WhatsAppGlyph";
import { useSafeEffect } from "../hooks/useSafeEffect";

/* El personaje saluda una vez en cada pausa y vuelve el icono. Milisegundos. */
const GREETS_AFTER = 3000;
const SPEAKS_AFTER = 500;
const STAYS = 4200;

/** Cambia el icono por el personaje, y su globo solo aparece si no tapa nada. */
function createGreeting(float: HTMLElement) {
  const character = float.querySelector<HTMLImageElement>("[data-character]");
  let turns = Number(float.style.getPropertyValue("--turns")) || 0;
  let timer = 0;

  const show = (isCharacter: boolean) => {
    if (turns % 2 === Number(isCharacter)) return;
    turns += 1;
    float.style.setProperty("--turns", String(turns));
  };
  const wait = (time: number, next: () => void) => {
    timer = window.setTimeout(next, time);
  };
  const stop = () => {
    window.clearTimeout(timer);
    timer = 0;
    delete float.dataset.speaks;
    // Apartado no se ve cuál de los dos queda: vuelve al icono sin que se note.
    if (float.dataset.state === "aside") show(false);
  };
  const speak = () => {
    const prompt = float.querySelector("[data-prompt]");
    if (prompt && !hasContentUnder(readZone(prompt))) float.dataset.speaks = "";
    wait(STAYS, () => {
      delete float.dataset.speaks;
      show(false);
    });
  };
  const start = () => {
    stop();
    show(false);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    wait(GREETS_AFTER, () => {
      const pause = timer;
      // Sin el dibujo listo, el giro mostraría un círculo en blanco.
      character?.decode().then(
        () => {
          if (timer !== pause) return;
          show(true);
          wait(SPEAKS_AFTER, speak);
        },
        () => undefined
      );
    });
  };

  return { start, stop };
}

/**
 * Acceso directo a WhatsApp de la marca activa. Está siempre a un toque: entero
 * cuando su esquina está libre y como una pestaña, en el margen de la página,
 * mientras taparía un texto, un logo o un control.
 */
export function WhatsAppButton({ site }: { site: SiteConfig }) {
  const pathname = usePathname();
  const floatRef = useRef<HTMLElement>(null);

  useSafeEffect(() => {
    const float = floatRef.current;
    if (!float) return;
    const greeting = createGreeting(float);
    return stepAside(float, {
      onRest: greeting.start,
      onLeave: greeting.stop,
    });
  }, [pathname]);

  const href = getWhatsAppContactUrl(site);
  if (!href) return null;

  const character =
    site.id === "unimarka"
      ? {
          src: "/images/whatsapp-personaje-unimarka-v2.webp",
          width: 190,
          prompt: "Charla con Doña Ceci",
        }
      : {
          src: "/images/whatsapp-personaje.webp",
          width: 176,
          prompt: "Charla con Don Tulio",
        };

  return (
    <aside
      ref={floatRef}
      aria-label="Contacto por WhatsApp"
      className={styles.float}
      data-whatsapp-float=""
    >
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        aria-label={`Escribir a ${site.name} por WhatsApp`}
        className={styles.button}
      >
        <span className={styles.disc} aria-hidden="true">
          <span className={styles.rotator}>
            <span className={styles.iconFace}>
              <Image
                src="/images/whatsapp.webp"
                alt=""
                width={48}
                height={48}
                className={styles.icon}
              />
            </span>
            <span className={styles.characterFace}>
              <Image
                src={character.src}
                alt=""
                width={character.width}
                height={256}
                data-character=""
                className={styles.character}
              />
            </span>
          </span>
          <span className={styles.tab}>
            <WhatsAppGlyph className={styles.glyph} />
          </span>
        </span>
        <span className={styles.prompt} data-prompt="" aria-hidden="true">
          {character.prompt}
        </span>
        <span className={styles.label} aria-hidden="true">
          WhatsApp
        </span>
      </a>
    </aside>
  );
}
