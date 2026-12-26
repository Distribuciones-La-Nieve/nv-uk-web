import Link from "next/link";
import { ArrowRight, FileText, MessageSquareText } from "lucide-react";
import type { SiteConfig } from "../config/types";
import { PageIntro } from "../components/PageIntro";
import { RevealGroup } from "../components/RevealGroup";

/**
 * Legal hub linking to the separate data-treatment and PQRS routes.
 */
export function LegalPage({ site }: { site: SiteConfig }) {
  const destinations = [
    {
      href: "/legal/tratamiento-de-datos",
      title: site.dataPolicy.title,
      description: site.dataPolicy.description,
      icon: FileText,
    },
    {
      href: "/legal/pqrs",
      title: site.pqrs.title,
      description: site.pqrs.description,
      icon: MessageSquareText,
    },
  ];

  return (
    <>
      <PageIntro copy={site.legal} />

      <section className="mx-auto max-w-page px-gutter py-12 sm:py-20">
        <RevealGroup
          className="grid gap-4 md:grid-cols-2 md:gap-6"
          stagger={0.1}
        >
          {destinations.map((destination) => (
            <Link
              key={destination.href}
              href={destination.href}
              className="group flex flex-col rounded-3xl border border-border bg-card p-6 shadow-sm transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-1 hover:border-primary/35 hover:shadow-card motion-reduce:transform-none sm:p-8"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                <destination.icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <h2 className="mt-5 text-2xl font-bold tracking-tight">
                {destination.title}
              </h2>
              <p className="mb-5 mt-3 max-w-[60ch] leading-relaxed text-muted-foreground">
                {destination.description}
              </p>
              <span className="mt-auto inline-flex items-center gap-2 font-semibold text-primary">
                Consultar página
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </span>
            </Link>
          ))}
        </RevealGroup>
      </section>
    </>
  );
}
