import { Fragment, type ComponentType, type ReactNode } from "react";
import { CoverageSection } from "../components/CoverageSection";
import { Hero } from "../components/Hero";
import type { SiteConfig } from "../config/types";

type Scene = ComponentType<{ site: SiteConfig }>;

/** Las escenas con las que cada marca cuenta las secciones comunes del inicio. */
export interface HomeScenes {
  /** Envuelve la portada cuando una historia nace de ella. */
  Opening?: ComponentType<{ children: ReactNode }>;
  Allies: Scene;
  Channels: Scene;
  Technology: Scene;
}

/**
 * Shared home composition for both corporate brands. Every section reads from
 * the active site's configuration; each app brings the scenes with its own
 * way of moving.
 */
export function HomePage({
  site,
  scenes,
}: {
  site: SiteConfig;
  scenes: HomeScenes;
}) {
  const { Opening = Fragment, Allies, Channels, Technology } = scenes;

  return (
    <>
      <Opening>
        <Hero site={site} />
      </Opening>
      <Allies site={site} />
      <CoverageSection site={site} />
      <Channels site={site} />
      <Technology site={site} />
    </>
  );
}
