import Link from "next/link";
import { CareerJobBoard } from "../components/CareerJobBoard";
import { PageIntro } from "../components/PageIntro";
import { CAREER_JOBS } from "../config/careersContent";
import type { SiteConfig } from "../config/types";
import { ACTION_CLASS } from "../lib/actionClass";

/**
 * Trabaja con nosotros. Con vacantes abiertas muestra el tablero para verlas y
 * postularse; siempre, la invitación a enviar el currículum.
 */
export function CareersPage({ site }: { site: SiteConfig }) {
  return (
    <>
      <PageIntro copy={site.careers} />

      <div className="mx-auto grid max-w-page grid-cols-1 gap-5 px-gutter pb-16 pt-8 sm:pb-24 sm:pt-14 lg:gap-8">
        {CAREER_JOBS.length > 0 && (
          <CareerJobBoard jobs={CAREER_JOBS} legalName={site.legalName} />
        )}

        <section
          aria-labelledby="send-resume-title"
          className="flex flex-col items-start justify-between gap-5 rounded-3xl border border-primary/20 bg-primary/5 p-5 sm:p-8 lg:flex-row lg:items-center"
        >
          <div className="max-w-2xl">
            <h2
              id="send-resume-title"
              className="text-2xl font-bold sm:text-3xl"
            >
              Tu talento también tiene espacio aquí
            </h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">
              Compártenos tu experiencia para tenerte en cuenta en futuras
              oportunidades.
            </p>
          </div>
          <Link
            href="/trabaja-con-nosotros/envia-tu-curriculum"
            className={ACTION_CLASS + " w-full shrink-0 lg:w-auto"}
          >
            Danos tu currículum
          </Link>
        </section>
      </div>
    </>
  );
}
