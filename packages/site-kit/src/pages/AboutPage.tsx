import Image from "next/image";
import { Eye, Flag, type LucideIcon } from "lucide-react";
import type { SiteConfig } from "../config/types";
import { CompanyHistory } from "../components/CompanyHistory";
import { PageIntro } from "../components/PageIntro";
import { RevealGroup } from "../components/RevealGroup";
import { ValuesSection } from "../components/ValuesSection";
import { cn } from "../lib/cn";

function Statement({
  icon: Icon,
  title,
  text,
  className,
  iconClassName,
}: {
  icon: LucideIcon;
  title: string;
  text: string;
  className: string;
  iconClassName: string;
}) {
  return (
    <article
      className={cn(
        "flex flex-col rounded-2xl border p-5 sm:p-7 xl:justify-center xl:p-9",
        className
      )}
    >
      <h2 className="flex items-center gap-3 text-2xl font-bold tracking-tight xl:text-3xl">
        <span
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
            iconClassName
          )}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        {title}
      </h2>
      <p className="mt-4 leading-relaxed text-muted-foreground xl:text-lg xl:leading-relaxed">
        {text}
      </p>
    </article>
  );
}

/**
 * Company profile route with editable mission, vision and corporate values.
 */
export function AboutPage({ site }: { site: SiteConfig }) {
  return (
    <>
      <PageIntro copy={site.about} />

      <CompanyHistory site={site} />

      <section className="mx-auto max-w-page px-gutter py-12 sm:py-20 lg:py-24">
        <RevealGroup className="grid gap-5 xl:grid-cols-[1.15fr_1fr] xl:gap-14">
          <figure className="overflow-hidden rounded-3xl border border-border bg-muted">
            <Image
              src={site.about.image.src}
              alt={site.about.image.alt}
              width={site.about.image.width}
              height={site.about.image.height}
              loading="eager"
              sizes="(min-width: 1280px) 52vw, 100vw"
              className="aspect-[4/3] h-full w-full object-cover sm:aspect-[16/9] xl:aspect-auto"
            />
          </figure>

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-1">
            <Statement
              icon={Flag}
              title="Misión"
              text={site.about.mission}
              className="border-primary/20 bg-primary/5"
              iconClassName="bg-primary text-primary-foreground"
            />
            <Statement
              icon={Eye}
              title="Visión"
              text={site.about.vision}
              className="border-secondary/30 bg-secondary/10"
              iconClassName="bg-secondary text-secondary-foreground"
            />
          </div>
        </RevealGroup>
      </section>

      <ValuesSection values={site.about.values} />
    </>
  );
}
