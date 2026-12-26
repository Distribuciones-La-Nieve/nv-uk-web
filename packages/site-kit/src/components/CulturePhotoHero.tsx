import Image from "next/image";
import type { SiteCultureHeroImage, SitePageCopy } from "../config/types";
import styles from "./CulturePhotoHero.module.css";

const panelClasses = [styles.panelOne, styles.panelTwo, styles.panelThree];
/** Ancho de cada panel, en porcentaje de la pantalla. */
const PANEL_WIDTHS = [38, 46, 32] as const;

/**
 * La foto cubre un panel más alto que ancho, así que necesita más píxeles que
 * ese ancho: una apaisada, siempre; una vertical, solo en celular, donde el
 * panel es muy angosto.
 */
function getPhotoSizes(image: SiteCultureHeroImage, panelWidth: number) {
  if (image.width > image.height) return `${Math.round(panelWidth * 1.5)}vw`;
  return `(max-width: 767px) ${Math.round(panelWidth * 1.35)}vw, ${panelWidth}vw`;
}

/** Editorial photographic opening with CSS-built diagonal panels. */
export function CulturePhotoHero({
  images,
  siteName,
  copy,
}: {
  images: readonly [
    SiteCultureHeroImage,
    SiteCultureHeroImage,
    SiteCultureHeroImage,
  ];
  siteName: string;
  copy: SitePageCopy;
}) {
  return (
    <section
      className={styles.hero}
      aria-label={`Historias de clientes de ${siteName}`}
    >
      {images.map((image, index) => (
        <div
          key={typeof image.src === "string" ? image.src : image.alt}
          className={`${styles.panel} ${panelClasses[index]}`}
        >
          <div className={styles.imageFrame}>
            <Image
              src={image.src}
              alt={image.alt}
              fill
              loading="eager"
              fetchPriority="high"
              sizes={getPhotoSizes(image, PANEL_WIDTHS[index])}
              className={styles.image}
              style={{
                objectFit: image.fit ?? "cover",
                objectPosition: image.objectPosition ?? "50% 50%",
                transform: image.visualScale
                  ? `scale(${image.visualScale})`
                  : undefined,
                transformOrigin: image.transformOrigin,
              }}
            />
          </div>
        </div>
      ))}

      <div className={styles.overlay} aria-hidden="true" />
      <div className="absolute inset-x-0 bottom-0 z-30 mx-auto w-full max-w-page px-gutter pb-8 text-white sm:pb-12 lg:pb-14">
        <span className="section-lead text-white">{copy.eyebrow}</span>
        <h1 className="page-title mt-2 max-w-[18em] text-white">
          {copy.title}
        </h1>
        <p className="mt-4 max-w-[60ch] text-balance text-base leading-relaxed text-white sm:text-lg sm:leading-relaxed lg:text-xl lg:leading-relaxed">
          {copy.description}
        </p>
      </div>
      <div
        className={`${styles.separator} ${styles.separatorOne}`}
        aria-hidden="true"
      />
      <div
        className={`${styles.separator} ${styles.separatorTwo}`}
        aria-hidden="true"
      />
    </section>
  );
}
