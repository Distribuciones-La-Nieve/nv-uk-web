/** Áreas en las que se publica una vacante. */
export type CareerArea = "commercial" | "logistics" | "administrative";

/** Vacante de Trabaja con nosotros. */
export interface CareerJob {
  /** Parte de su dirección: `/trabaja-con-nosotros/<id>/postulacion`. */
  readonly id: string;
  readonly title: string;
  readonly area: CareerArea;
  readonly department: string;
  readonly city: string;
  readonly workMode: string;
  readonly experience: string;
  readonly salary: string;
  readonly schedule: string;
  readonly contract: string;
  readonly published: string;
  readonly summary: string;
  readonly description: readonly string[];
  readonly responsibilities: readonly string[];
  readonly requirements: readonly string[];
}

/**
 * Vacantes abiertas. Vacía, la página solo invita a enviar el currículum; con
 * una o más, muestra la lista con sus filtros y el detalle. Las dos marcas leen
 * esta misma lista: una vacante agregada aquí sale en ambas.
 */
export const CAREER_JOBS: readonly CareerJob[] = [];

export const CAREER_AREA_LABELS: Record<CareerArea, string> = {
  commercial: "Comercial",
  logistics: "Logística y distribución",
  administrative: "Administrativa",
};

export function getCareerJob(jobId: string) {
  return CAREER_JOBS.find((job) => job.id === jobId);
}
