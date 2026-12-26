"use client";

import type { SiteFeature } from "../config/types";
import { useTiltCard } from "../hooks/useTiltCard";
import { SiteIcon } from "./SiteIcon";

/**
 * Reusable feature card with the 3D interaction inherited from the base app.
 */
export function FeatureCard({ feature }: { feature: SiteFeature }) {
  const cardRef = useTiltCard<HTMLDivElement>({ maxTilt: 4, scale: 1.01 });

  return (
    <article
      ref={cardRef}
      className="group relative h-full rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7 transition-[border-color,box-shadow] duration-300 hover:border-primary/30 hover:shadow-xl"
    >
      <div
        className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-br from-primary/0 to-primary/0 transition-colors group-hover:from-primary/8 group-hover:to-transparent"
        aria-hidden="true"
      />
      {/* En celular el icono va al lado del texto y la tarjeta mide la mitad. */}
      <div className="relative flex gap-4 sm:block">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition-transform duration-300 group-hover:scale-110 motion-reduce:transform-none sm:h-12 sm:w-12">
          <SiteIcon name={feature.icon} className="h-6 w-6" />
        </span>
        <div>
          <h2 className="text-xl font-bold tracking-tight text-card-foreground sm:mt-5">
            {feature.title}
          </h2>
          <p className="mt-1.5 leading-relaxed text-muted-foreground sm:mt-3">
            {feature.description}
          </p>
        </div>
      </div>
    </article>
  );
}
