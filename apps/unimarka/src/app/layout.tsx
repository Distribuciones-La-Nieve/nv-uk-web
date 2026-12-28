import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import {
  JsonLd,
  LoadGuard,
  SiteChrome,
  buildOrganizationAndWebsiteJsonLd,
  createSiteMetadata,
} from "@corporativo/site-kit";
import "@corporativo/site-kit/styles.css";
import { siteConfig } from "@/site.config";
import { brandFontVariables } from "./fonts";

export const metadata: Metadata = createSiteMetadata(siteConfig);

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: siteConfig.themeColor,
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang="es"
      className={`brand-${siteConfig.id} ${brandFontVariables}`}
      suppressHydrationWarning
    >
      <head>
        <LoadGuard />
      </head>
      <body>
        <JsonLd data={buildOrganizationAndWebsiteJsonLd(siteConfig)} />
        <SiteChrome site={siteConfig}>{children}</SiteChrome>
      </body>
    </html>
  );
}
