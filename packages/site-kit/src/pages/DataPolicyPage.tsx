import {
  BookOpenText,
  ChevronDown,
  FileCheck2,
  ShieldAlert,
} from "lucide-react";
import { PageIntro } from "../components/PageIntro";
import {
  LA_NIEVE_DATA_POLICY_DOCUMENT,
  UNIMARKA_DATA_POLICY_DOCUMENT,
} from "../config/dataPolicyContent";
import type {
  SiteConfig,
  SiteDataPolicyDocument,
  SiteDataPolicySection,
} from "../config/types";

function PolicySection({
  index,
  section,
}: {
  readonly index: number;
  readonly section: SiteDataPolicySection;
}) {
  // Cada renglón del original es una definición, un paso o un punto de una lista
  const blocks = section.body.split(/\n{2,}/).map((block) => block.split("\n"));

  return (
    <article
      id={section.id}
      className="scroll-mt-24 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-8"
    >
      {/* En celular el número acompaña solo al título y el texto usa todo el
          ancho; con más espacio, el número tiene su propia columna. */}
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-4 sm:gap-y-5">
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-sm font-bold text-primary"
          aria-hidden="true"
        >
          {String(index + 1).padStart(2, "0")}
        </span>
        <h2 className="text-xl font-bold leading-tight tracking-tight sm:text-2xl">
          {section.title}
        </h2>
        <div className="col-span-2 space-y-6 break-words leading-7 text-muted-foreground sm:col-span-1 sm:col-start-2 lg:text-[1.0625rem] lg:leading-[1.75]">
          {blocks.map((lines, blockIndex) => (
            <div key={blockIndex} className="space-y-2.5">
              {lines.map((line, lineIndex) => (
                <p key={lineIndex}>{line}</p>
              ))}
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}

function TableOfContents({
  document,
  className,
}: {
  readonly document: SiteDataPolicyDocument;
  readonly className: string;
}) {
  return (
    <ol className={className}>
      {document.sections.map((section, index) => (
        <li key={section.id}>
          <a
            href={`#${section.id}`}
            className="flex min-h-11 items-center gap-2 rounded-lg px-2 py-1.5 text-sm leading-snug text-muted-foreground transition-colors hover:bg-primary/5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="font-semibold text-primary" aria-hidden="true">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span>{section.title}</span>
          </a>
        </li>
      ))}
    </ol>
  );
}

/**
 * Readable policy route with a sticky table of contents. A document is only
 * rendered for the brand explicitly named by its local legal source.
 */
export function DataPolicyPage({ site }: { site: SiteConfig }) {
  const document =
    site.dataPolicy.documentId === "la-nieve"
      ? LA_NIEVE_DATA_POLICY_DOCUMENT
      : site.dataPolicy.documentId === "unimarka"
        ? UNIMARKA_DATA_POLICY_DOCUMENT
        : null;

  return (
    <>
      <PageIntro copy={site.dataPolicy} />

      {!document ? (
        <section className="mx-auto max-w-page px-gutter py-12 sm:py-20">
          <div className="rounded-3xl border border-dashed border-primary/40 bg-card p-7 shadow-sm sm:p-10">
            <ShieldAlert className="h-8 w-8 text-primary" aria-hidden="true" />
            <h2 className="mt-5 text-2xl font-bold tracking-tight sm:text-3xl">
              Documento no disponible para {site.name}
            </h2>
            <p className="mt-4 leading-relaxed text-foreground">
              {site.dataPolicy.applicability}
            </p>
          </div>
        </section>
      ) : (
        <section className="mx-auto max-w-page px-gutter py-8 sm:py-14">
          <aside className="mb-5 flex max-w-[72rem] items-start gap-3 rounded-2xl border border-primary/25 bg-primary/5 p-5 text-sm leading-relaxed sm:mb-8">
            <FileCheck2
              className="mt-0.5 h-5 w-5 shrink-0 text-primary"
              aria-hidden="true"
            />
            <p className="font-semibold text-foreground">
              {site.dataPolicy.applicability}
            </p>
          </aside>

          <div className="grid items-start gap-5 lg:grid-cols-[17rem_minmax(0,52rem)] lg:gap-12">
            {/* La lista va plegada en celular y siempre abierta al costado en
                pantallas anchas; solo una de las dos se muestra. */}
            <details className="group rounded-2xl border border-border bg-card px-5 shadow-sm lg:hidden">
              <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 font-bold [&::-webkit-details-marker]:hidden">
                <BookOpenText
                  className="h-5 w-5 text-primary"
                  aria-hidden="true"
                />
                Contenido
                <ChevronDown
                  className="ml-auto h-5 w-5 text-muted-foreground transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
                  aria-hidden="true"
                />
              </summary>
              <TableOfContents
                document={document}
                className="-mx-2 pb-3 sm:grid sm:grid-cols-2"
              />
            </details>

            <nav
              aria-label={`Tabla de contenido de ${document.title}`}
              className="hidden rounded-2xl border border-border bg-card p-5 shadow-sm lg:sticky lg:top-[calc(var(--header-height)+1rem)] lg:block lg:max-h-[calc(100svh-var(--header-height)-2rem)] lg:overflow-y-auto"
            >
              <h2 className="flex items-center gap-3 font-bold">
                <BookOpenText
                  className="h-5 w-5 text-primary"
                  aria-hidden="true"
                />
                Contenido
              </h2>
              <TableOfContents document={document} className="mt-3" />
            </nav>

            <div className="min-w-0 space-y-4 sm:space-y-6">
              <header className="rounded-2xl bg-primary p-5 text-primary-foreground sm:p-8">
                <p className="section-lead text-primary-foreground/90">
                  {document.owner}
                </p>
                <h2 className="mt-3 text-2xl font-bold tracking-tight text-primary-foreground sm:text-3xl">
                  {document.title}
                </h2>
              </header>

              {document.sections.map((section, index) => (
                <PolicySection
                  key={section.id}
                  index={index}
                  section={section}
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
