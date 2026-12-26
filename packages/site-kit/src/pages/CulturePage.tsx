import type { ComponentType } from "react";
import Image from "next/image";
import { CULTURE_TIPS, type CultureTip } from "../config/cultureTips";
import type { SiteConfig } from "../config/types";
import { CulturePhotoHero } from "../components/CulturePhotoHero";
import { CultureTips } from "../components/CultureTips";
import { RevealGroup } from "../components/RevealGroup";
import { cn } from "../lib/cn";

/** Un consejo que se practica en la página, en lugar de verse en video. */
export interface HandsOnTip {
  file: string;
  Scene: ComponentType<Pick<CultureTip, "title" | "detail">>;
}

/**
 * Editorial route prepared for commercial tips and educational resources.
 */
export function CulturePage({
  site,
  handsOn,
}: {
  site: SiteConfig;
  handsOn?: HandsOnTip;
}) {
  const character = site.id === "la-nieve" ? "Don Tulio" : "Doña Ceci";
  const tips = CULTURE_TIPS[site.id];
  const practice = tips.find((tip) => tip.file === handsOn?.file);
  const hasFeaturedImage =
    site.culture.imagePresentation === "featured-before-intro";

  return (
    <>
      <CulturePhotoHero
        images={site.culture.heroImages}
        siteName={site.name}
        copy={site.culture}
      />

      {hasFeaturedImage && (
        <section
          aria-label={`Collage de ${site.name}`}
          className="bg-muted/25 py-6 sm:py-10 lg:py-12"
        >
          <RevealGroup className="mx-auto max-w-page px-gutter">
            <figure className="overflow-hidden rounded-3xl shadow-card">
              <Image
                src={site.culture.image.src}
                alt={site.culture.image.alt}
                width={site.culture.image.width}
                height={site.culture.image.height}
                sizes="(min-width: 1920px) 1792px, 94vw"
                className="h-auto w-full object-contain"
                loading="eager"
                fetchPriority="high"
              />
            </figure>
          </RevealGroup>
        </section>
      )}

      <section aria-labelledby="tips-title">
        <RevealGroup
          className={cn(
            "mx-auto max-w-page px-gutter pt-14 sm:pt-20",
            practice && "pb-12 sm:pb-20"
          )}
        >
          {/* La misma composición que abre las otras páginas (`PageIntro`). */}
          <div className="grid items-end gap-x-16 gap-y-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
            <div>
              <span className="section-lead">Contenido para crecer</span>
              <h2 id="tips-title" className="section-title mt-2">
                Herramientas prácticas para cada negocio
              </h2>
            </div>
            <p className="max-w-[56ch] text-pretty text-lg leading-relaxed text-muted-foreground">
              Un buen consejo hace crecer tu negocio. Deja que {character} te
              acompañe con una idea para poner en práctica.
            </p>
          </div>
        </RevealGroup>
        {handsOn && practice && (
          <handsOn.Scene title={practice.title} detail={practice.detail} />
        )}
        <CultureTips
          site={site}
          tips={tips.filter((tip) => tip !== practice)}
        />
      </section>
    </>
  );
}
