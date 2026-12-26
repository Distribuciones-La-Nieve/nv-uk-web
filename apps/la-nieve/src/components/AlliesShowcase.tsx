import {
  createWhatsAppUrl,
  getHomeAllies,
  type SiteConfig,
} from "@corporativo/site-kit/scenes";
import { AlliesShowcaseView } from "./AlliesShowcaseView";

/** Su pieza está oculta a pedido; aquí tampoco se invita a comprar. */
const WITHOUT_ORDERS = "BAT";

/** Aliados de La Nieve: todos los logos a la vista junto a una sola pieza. */
export function AlliesShowcase({ site }: { site: SiteConfig }) {
  return (
    <AlliesShowcaseView
      title={site.allies.title}
      allies={getHomeAllies(site).map((ally) => ({
        ...ally,
        whatsapp:
          ally.name === WITHOUT_ORDERS
            ? null
            : createWhatsAppUrl(
                site,
                `Hola, me interesan los productos de ${ally.name} que distribuye ${site.name}.`
              ),
      }))}
    />
  );
}
