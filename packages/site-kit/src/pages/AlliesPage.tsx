import type { CSSProperties } from "react";
import type { SiteCommercialAlly, SiteConfig } from "../config/types";
import { AdvertisingShowcase } from "../components/AdvertisingShowcase";
import { AlliesLogoGrid } from "../components/AlliesLogoGrid";
import styles from "../components/AlliesLogoGrid.module.css";
import { AllyMark } from "../components/AllyMark";
import { PageIntro } from "../components/PageIntro";
import { RevealGroup } from "../components/RevealGroup";
import { getAllyArt } from "../lib/allyArt";

/** Iniciales que ocupan el lugar de un logo que todavía no se ha entregado. */
function getAllyInitials(name: string) {
  return name
    .split(/[\s–—-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();
}

/** Las marcas de una misma casa van seguidas, en el orden del catálogo. */
function sortByCommercialHouse(items: readonly SiteCommercialAlly[]) {
  const houses = [...new Set(items.map((ally) => ally.commercialHouse))];

  return houses.flatMap((house) =>
    items.filter((ally) => ally.commercialHouse === house)
  );
}

function AllyCard({ ally }: { ally: SiteCommercialAlly }) {
  const art = ally.image && getAllyArt(ally.image);
  const share = art ? Math.sqrt(art.ratio) : 1;
  // Ancho del archivo sobre el de la casilla: el logo ocupa un 36 % de ella por
  // `--share`, y el archivo es más ancho por su margen vacío.
  const portion = art ? (share * 0.36) / art.ink[2] : 1;

  return (
    <li className={styles.ally} data-ally-card="true">
      <div className={styles.stage} data-ally-logo-stage="true">
        {art ? (
          <div
            className={styles.mark}
            style={{ "--share": share.toFixed(4) } as CSSProperties}
          >
            {/* La casilla mide hasta 272 px; en celulares, la mitad de la
                página sin sus márgenes. */}
            <AllyMark
              ally={art}
              sizes={`(min-width: 40rem) ${Math.ceil(272 * portion)}px, calc((50vw - 1.65rem) * ${portion.toFixed(3)})`}
            />
          </div>
        ) : (
          <span className={styles.pending} aria-hidden="true">
            {getAllyInitials(ally.name)}
          </span>
        )}
      </div>
      <p className={styles.name}>{ally.name}</p>
    </li>
  );
}

/** Página de aliados: piezas publicitarias y todas las marcas del catálogo. */
export function AlliesPage({ site }: { site: SiteConfig }) {
  const hasAdvertising = site.allies.advertisements.length > 0;

  return (
    <>
      {hasAdvertising ? (
        <>
          <header
            id="marcas-aliadas"
            className="scroll-mt-24 bg-background pb-7 pt-[calc(var(--header-height)+clamp(1.75rem,6svh,3.5rem))] sm:pb-10"
          >
            <RevealGroup className="mx-auto max-w-page px-gutter">
              <h1 className="page-title">{site.allies.title}</h1>
            </RevealGroup>
          </header>
          <AdvertisingShowcase campaigns={site.allies.advertisements} />
        </>
      ) : (
        <PageIntro copy={site.allies} />
      )}

      <section className="mx-auto max-w-page px-gutter py-14 sm:py-20">
        <RevealGroup className="mx-auto mb-10 max-w-4xl text-center sm:mb-14">
          <p className="text-balance text-xl font-semibold leading-relaxed text-foreground sm:text-2xl">
            Hoy hacen parte de nuestra historia y las representamos con orgullo
            en cada rincón a los que llegamos.
          </p>
        </RevealGroup>
        <AlliesLogoGrid>
          {sortByCommercialHouse(site.allies.items).map((ally) => (
            <AllyCard key={ally.name} ally={ally} />
          ))}
        </AlliesLogoGrid>
      </section>
    </>
  );
}
