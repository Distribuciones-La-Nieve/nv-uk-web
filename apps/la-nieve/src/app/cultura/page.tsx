import { CulturePage, createPageMetadata } from "@corporativo/site-kit";
import { ExpiryQueue } from "@/components/ExpiryQueue";
import { siteConfig } from "@/site.config";

export const metadata = createPageMetadata(siteConfig, "culture");

/** Renders the customer resources area for Distribuciones La Nieve. */
export default function Page() {
  return (
    <CulturePage
      site={siteConfig}
      handsOn={{ file: "fechas", Scene: ExpiryQueue }}
    />
  );
}
