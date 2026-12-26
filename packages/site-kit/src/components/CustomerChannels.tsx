"use client";

import Image from "next/image";
import { CUSTOMER_CHANNEL_IMAGES } from "../config/channelAssets";
import type { SiteConfig } from "../config/types";
import { useRevealAnimation } from "../hooks/useRevealAnimation";
import { createWhatsAppUrl } from "../lib/whatsapp";
import styles from "./CustomerChannels.module.css";
import { WhatsAppGlyph } from "./WhatsAppGlyph";

/**
 * Canales de clientes. Cada uno abre el WhatsApp de la marca con un mensaje que
 * ya dice de qué tipo de negocio se trata.
 */
export function CustomerChannels({ site }: { site: SiteConfig }) {
  const sectionRef = useRevealAnimation<HTMLElement>({ type: "fadeUp" });
  const gridRef = useRevealAnimation<HTMLUListElement>({
    type: "fadeUp",
    stagger: 0.08,
  });

  return (
    <section
      ref={sectionRef}
      id="canales"
      aria-labelledby="home-channels-title"
      className="relative overflow-hidden bg-surface py-12 sm:py-14 lg:py-16"
    >
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <span className="section-lead">{site.channels.eyebrow}</span>
          <h2
            id="home-channels-title"
            className="mt-2 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl"
          >
            {site.channels.title}
          </h2>
        </div>

        <ul
          ref={gridRef}
          className="mt-8 grid grid-cols-1 gap-x-7 gap-y-7 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-9 lg:gap-y-8"
        >
          {site.channels.items.map((channel) => {
            const image = CUSTOMER_CHANNEL_IMAGES[site.id][channel.icon];
            const href = createWhatsAppUrl(
              site,
              `Hola, quiero ser cliente de ${site.name}. Mi negocio es del canal: ${channel.title}.`
            );
            const displayTitle =
              channel.title === "Minimercados y Supermercados"
                ? "Minimercados\u00a0y Supermercados"
                : channel.title;

            return (
              <li key={channel.title} className={styles.channel}>
                {image && (
                  <figure className={styles.photo}>
                    <Image
                      src={image}
                      alt={`${channel.title} para ${site.name}`}
                      fill
                      sizes="(min-width: 1280px) 212px, (min-width: 1024px) 17vw, (min-width: 640px) 26vw, 52vw"
                      className="object-cover"
                    />
                  </figure>
                )}
                <div className="min-w-0">
                  <h3 className={styles.title}>
                    {href ? (
                      <a href={href} target="_blank" rel="noreferrer">
                        {displayTitle}
                        <span className="sr-only">
                          : escribir por WhatsApp, se abre en otra pestaña
                        </span>
                      </a>
                    ) : (
                      displayTitle
                    )}
                  </h3>
                  {href && (
                    <span className={styles.action} aria-hidden="true">
                      <WhatsAppGlyph className={styles.glyph} />
                      Escríbenos
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
