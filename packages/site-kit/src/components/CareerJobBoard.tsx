"use client";

import { useDeferredValue, useRef, useState } from "react";
import Link from "next/link";
import {
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  ChevronDown,
  Clock3,
  MapPin,
  Search,
  SlidersHorizontal,
  WalletCards,
  X,
} from "lucide-react";
import { CAREER_AREA_LABELS, type CareerJob } from "../config/careersContent";
import { ACTION_CLASS } from "../lib/actionClass";
import { cn } from "../lib/cn";
import { FIELD_CLASS, SELECT_CLASS } from "../lib/fieldClass";
import { scrollToElement } from "../lib/scrollToElement";

function normalizeSearch(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

/** Vacantes abiertas: los filtros, la lista y el detalle de la elegida. */
export function CareerJobBoard({
  jobs,
  legalName,
}: {
  jobs: readonly CareerJob[];
  legalName: string;
}) {
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [areaFilter, setAreaFilter] = useState("");
  const [cityFilter, setCityFilter] = useState("");
  const [experienceFilter, setExperienceFilter] = useState("");
  const [scheduleFilter, setScheduleFilter] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const deferredSearch = useDeferredValue(search);
  const detailRef = useRef<HTMLElement>(null);

  function selectJob(job: CareerJob) {
    setSelectedJobId(job.id);
    if (window.innerWidth < 1024) {
      requestAnimationFrame(() => scrollToElement(detailRef.current, "start"));
    }
  }

  function clearFilters() {
    setSearch("");
    setAreaFilter("");
    setCityFilter("");
    setExperienceFilter("");
    setScheduleFilter("");
  }

  const normalizedSearch = normalizeSearch(deferredSearch.trim());
  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      !normalizedSearch ||
      normalizeSearch(
        `${job.title} ${job.department} ${job.city} ${job.summary}`
      ).includes(normalizedSearch);
    return (
      matchesSearch &&
      (!areaFilter || job.area === areaFilter) &&
      (!cityFilter || job.city === cityFilter) &&
      (!experienceFilter || job.experience === experienceFilter) &&
      (!scheduleFilter || job.schedule === scheduleFilter)
    );
  });
  const selectedJob =
    filteredJobs.find((job) => job.id === selectedJobId) ??
    filteredJobs[0] ??
    null;
  const activeFilterCount = [
    search,
    areaFilter,
    cityFilter,
    experienceFilter,
    scheduleFilter,
  ].filter(Boolean).length;

  return (
    <section
      aria-label="Vacantes disponibles"
      className="grid items-start gap-5 lg:grid-cols-[23rem_minmax(0,1fr)] xl:grid-cols-[26rem_minmax(0,1fr)]"
    >
      <aside className="rounded-3xl border border-border bg-card px-5 py-2.5 shadow-sm md:py-5 lg:col-span-2">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-card-foreground">
            {/* En celular los filtros se abren al tocar: así las vacantes
                    quedan a la vista desde el principio. */}
            <button
              type="button"
              onClick={() => setShowFilters((isOpen) => !isOpen)}
              aria-expanded={showFilters}
              aria-controls="job-filters"
              className="flex min-h-11 cursor-pointer items-center gap-2 md:hidden"
            >
              <SlidersHorizontal
                className="h-5 w-5 text-primary"
                aria-hidden="true"
              />
              Filtros
              <ChevronDown
                className={cn(
                  "h-5 w-5 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none",
                  showFilters && "rotate-180"
                )}
                aria-hidden="true"
              />
            </button>
            <span className="hidden items-center gap-2 md:flex">
              <SlidersHorizontal
                className="h-5 w-5 text-primary"
                aria-hidden="true"
              />
              Filtros
            </span>
          </h2>
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-lg px-2 text-sm font-bold text-primary transition-colors hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              Limpiar
            </button>
          )}
        </div>

        <div
          id="job-filters"
          className={cn(
            "gap-4 pb-3 pt-2 sm:grid-cols-2 md:grid md:grid-cols-3 md:pb-0 md:pt-4 xl:grid-cols-5",
            showFilters ? "grid" : "hidden"
          )}
        >
          <label className="text-sm font-semibold text-card-foreground">
            Buscar
            <span className="relative mt-2 block">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.currentTarget.value)}
                placeholder="Cargo o palabra clave"
                className={cn(FIELD_CLASS, "mt-0 pl-10")}
              />
            </span>
          </label>

          <label className="text-sm font-semibold text-card-foreground">
            Categoría
            <select
              value={areaFilter}
              onChange={(event) => setAreaFilter(event.currentTarget.value)}
              className={SELECT_CLASS}
            >
              <option value="">Todas las áreas</option>
              {Object.entries(CAREER_AREA_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          <label className="text-sm font-semibold text-card-foreground">
            Lugar de trabajo
            <select
              value={cityFilter}
              onChange={(event) => setCityFilter(event.currentTarget.value)}
              className={SELECT_CLASS}
            >
              <option value="">Todas las ciudades</option>
              {[...new Set(jobs.map((job) => job.city))].map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </label>

          <label className="text-sm font-semibold text-card-foreground">
            Experiencia
            <select
              value={experienceFilter}
              onChange={(event) =>
                setExperienceFilter(event.currentTarget.value)
              }
              className={SELECT_CLASS}
            >
              <option value="">Cualquier experiencia</option>
              {[...new Set(jobs.map((job) => job.experience))].map(
                (experience) => (
                  <option key={experience} value={experience}>
                    {experience}
                  </option>
                )
              )}
            </select>
          </label>

          <label className="text-sm font-semibold text-card-foreground">
            Jornada
            <select
              value={scheduleFilter}
              onChange={(event) => setScheduleFilter(event.currentTarget.value)}
              className={SELECT_CLASS}
            >
              <option value="">Todas las jornadas</option>
              {[...new Set(jobs.map((job) => job.schedule))].map((schedule) => (
                <option key={schedule} value={schedule}>
                  {schedule}
                </option>
              ))}
            </select>
          </label>
        </div>
      </aside>

      <section
        aria-labelledby="job-results-title"
        className="min-w-0 rounded-3xl border border-border bg-surface p-3 sm:p-4 lg:sticky lg:top-[calc(var(--header-height)+1rem)] lg:max-h-[calc(100svh-var(--header-height)-2rem)] lg:overflow-y-auto"
      >
        <div className="flex items-center justify-between gap-3 px-2 pb-4 pt-1">
          <h2
            id="job-results-title"
            className="text-xl font-bold text-foreground"
          >
            {filteredJobs.length}{" "}
            {filteredJobs.length === 1 ? "vacante" : "vacantes"}
          </h2>
          {activeFilterCount > 0 && (
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
              {activeFilterCount}{" "}
              {activeFilterCount === 1 ? "filtro" : "filtros"}
            </span>
          )}
        </div>

        {filteredJobs.length > 0 ? (
          <ul className="grid gap-3 sm:max-lg:grid-cols-2">
            {filteredJobs.map((job) => {
              const isSelected = selectedJob?.id === job.id;
              return (
                <li key={job.id}>
                  <button
                    type="button"
                    onClick={() => selectJob(job)}
                    aria-pressed={isSelected}
                    className={
                      "h-full w-full cursor-pointer rounded-2xl border p-4 text-left sm:p-5 transition-[border-color,background-color,box-shadow,transform] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transform-none " +
                      (isSelected
                        ? "border-primary bg-card shadow-card"
                        : "border-border bg-card/80 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm")
                    }
                  >
                    <h3 className="text-lg font-bold text-card-foreground">
                      {job.title}
                    </h3>
                    <p className="mt-1 text-sm font-semibold text-primary">
                      {job.department}
                    </p>
                    <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
                      <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                      {job.city} · {job.workMode}
                    </p>
                    <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                      <WalletCards
                        className="h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                      {job.salary}
                    </p>
                    <p className="mt-4 text-xs font-medium text-muted-foreground">
                      {job.published}
                    </p>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center">
            <Search
              className="mx-auto h-7 w-7 text-muted-foreground"
              aria-hidden="true"
            />
            <p className="mt-4 font-bold text-card-foreground">
              No encontramos vacantes
            </p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Prueba con otros criterios o limpia los filtros aplicados.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 min-h-11 rounded-xl bg-primary px-4 py-2 text-sm font-bold text-primary-foreground"
            >
              Limpiar filtros
            </button>
          </div>
        )}
      </section>

      <article
        ref={detailRef}
        aria-live="polite"
        aria-label="Detalle de la vacante seleccionada"
        className="min-w-0 scroll-mt-20 rounded-3xl border border-border bg-card shadow-card"
      >
        {selectedJob ? (
          <>
            <header className="border-b border-border p-5 sm:p-8 xl:p-10">
              <h2 className="text-2xl font-extrabold tracking-tight text-card-foreground sm:text-3xl xl:text-4xl">
                {selectedJob.title}
              </h2>
              <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                <Building2
                  className="h-4 w-4 text-primary"
                  aria-hidden="true"
                />
                {legalName} · {selectedJob.department}
              </p>

              <Link
                href={`/trabaja-con-nosotros/${selectedJob.id}/postulacion`}
                className={ACTION_CLASS + " mt-5 w-full sm:w-auto"}
              >
                Postularme
              </Link>
            </header>

            <div className="p-5 sm:p-8 xl:p-10">
              <h3 className="text-lg font-bold text-card-foreground">
                Resumen
              </h3>
              <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-4 xl:grid-cols-3">
                {[
                  {
                    icon: WalletCards,
                    label: "Salario",
                    value: selectedJob.salary,
                  },
                  {
                    icon: BriefcaseBusiness,
                    label: "Contrato",
                    value: selectedJob.contract,
                  },
                  {
                    icon: Clock3,
                    label: "Jornada",
                    value: selectedJob.schedule,
                  },
                  {
                    icon: MapPin,
                    label: "Modalidad",
                    value: selectedJob.workMode,
                  },
                  {
                    icon: CalendarDays,
                    label: "Experiencia",
                    value: selectedJob.experience,
                  },
                  {
                    icon: Building2,
                    label: "Ubicación",
                    value: selectedJob.city,
                  },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="relative min-h-9 sm:pl-12">
                    <dt className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                      <span className="absolute left-0 top-0 hidden h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary sm:flex">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      {label}
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-card-foreground">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>

              <section className="mt-8 border-t border-border pt-7">
                <h3 className="text-lg font-bold text-card-foreground">
                  Descripción de la oferta
                </h3>
                <div className="mt-3 max-w-[72ch] space-y-4 leading-relaxed text-muted-foreground">
                  {selectedJob.description.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </section>

              <section className="mt-8">
                <h3 className="text-lg font-bold text-card-foreground">
                  Responsabilidades
                </h3>
                <ul className="mt-3 max-w-[72ch] space-y-2.5 leading-relaxed text-muted-foreground">
                  {selectedJob.responsibilities.map((responsibility) => (
                    <li key={responsibility} className="flex gap-3">
                      <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                      <span>{responsibility}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="mt-8">
                <h3 className="text-lg font-bold text-card-foreground">
                  Requisitos
                </h3>
                <ul className="mt-3 max-w-[72ch] space-y-2.5 leading-relaxed text-muted-foreground">
                  {selectedJob.requirements.map((requirement) => (
                    <li key={requirement} className="flex gap-3">
                      <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                      <span>{requirement}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </>
        ) : (
          <div className="flex min-h-80 flex-col items-center justify-center p-8 text-center">
            <BriefcaseBusiness
              className="h-9 w-9 text-muted-foreground"
              aria-hidden="true"
            />
            <h2 className="mt-4 text-xl font-bold text-card-foreground">
              Selecciona una vacante
            </h2>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Cuando existan resultados, el detalle completo aparecerá en este
              espacio.
            </p>
          </div>
        )}
      </article>
    </section>
  );
}
