import {
  createWhatsAppUrl,
  getHomeAllies,
  type HomeAlly,
  type SiteConfig,
} from "@corporativo/site-kit/scenes";
import { arrangeCircles, type Frame } from "../lib/circlePacking";
import { AlliesClusterView, type ClusterLayout } from "./AlliesClusterView";

/**
 * Qué parte de cada pieza se ve en la burbuja, en píxeles de su archivo: el
 * centro de los productos y el diámetro que los abarca sin tocar los textos.
 */
const CROPS: Record<string, readonly [x: number, y: number, d: number]> = {
  unilever: [1118, 444, 1100],
  brinsa: [1206, 457, 940],
  "grupo-familia": [1099, 430, 1000],
  "tork-institucional": [1100, 498, 1100],
  contegral: [1099, 550, 1000],
  quala: [1099, 458, 1050],
  reckitt: [1064, 492, 1080],
};

/** Ancho máximo de un logo alargado, en lados de uno cuadrado de igual área. */
const MAX_STRETCH = 1.9;

function arrangeAllies(
  allies: readonly HomeAlly[],
  frame: Frame,
  gap: number,
  inflated: number
): ClusterLayout {
  // Todos ocupan la misma área: ninguno pesa más que otro.
  const widths = allies.map(({ ratio }) =>
    Math.min(Math.sqrt(ratio), MAX_STRETCH)
  );
  const radii = widths.map(
    (width, i) => Math.hypot(width, width / allies[i].ratio) / 2 / 0.86
  );
  const { circles, factor } = arrangeCircles(radii, frame, gap);
  const round = (n: number) => Math.round(n * 1e4) / 1e4;

  return {
    frame,
    gap,
    inflated,
    slots: circles.map(({ x, y, r }, i) => ({
      x: round(x),
      y: round(y),
      r: round(r),
      width: round(widths[i] * factor),
    })),
  };
}

/**
 * Aliados de Unimarka: sus logos flotan juntos dentro de un gran círculo. El
 * reparto se calcula aquí, en el servidor, así que la escena llega armada.
 */
export function AlliesCluster({ site }: { site: SiteConfig }) {
  const allies = getHomeAllies(site);

  return (
    <AlliesClusterView
      title={site.allies.title}
      disc={arrangeAllies(allies, "disc", 0.012, 0.25)}
      column={arrangeAllies(allies, { height: 1.62 }, 0.02, 0.36)}
      allies={allies.map((ally) => ({
        ...ally,
        crop: ally.advert && CROPS[ally.advert.id],
        whatsapp: createWhatsAppUrl(
          site,
          `Hola, me interesan los productos de ${ally.name} que distribuye ${site.name}.`
        ),
      }))}
    />
  );
}
