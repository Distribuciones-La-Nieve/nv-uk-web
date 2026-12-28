"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import type { SiteConfig } from "../config/types";
import { Footer } from "./Footer";
import { Navigation } from "./Navigation";
import { RouteScroll } from "./RouteScroll";
import { ScrollProgress } from "./ScrollProgress";
import { ThemeProvider } from "./ThemeProvider";
import { WhatsAppButton } from "./WhatsAppButton";

/**
 * Persistent application shell shared across all routes and both brands.
 */
export function SiteChrome({
  site,
  children,
}: {
  site: SiteConfig;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const isLegal = pathname === "/legal" || pathname.startsWith("/legal/");

  // Le avisa a `LoadGuard` que el código llegó y la página ya responde
  useEffect(() => {
    window.dispatchEvent(new Event("siteready"));
  }, []);

  return (
    <ThemeProvider>
      <RouteScroll />
      <a className="skip-link" href="#main-content">
        Saltar al contenido
      </a>
      <Navigation site={site} />
      <ScrollProgress />
      <main id="main-content" className="grow">
        {children}
      </main>
      <Footer site={site} />
      {!isLegal && <WhatsAppButton site={site} />}
    </ThemeProvider>
  );
}
