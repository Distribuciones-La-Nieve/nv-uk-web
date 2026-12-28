"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { FileUp, Send } from "lucide-react";
import type { SiteConfig } from "../config/types";
import { RevealGroup } from "../components/RevealGroup";
import { ContactChannels } from "../components/ContactChannels";
import { TurnstileWidget } from "../components/TurnstileWidget";
import { FIELD_CLASS, SELECT_CLASS } from "../lib/fieldClass";
import {
  createClientRequestId,
  isValidEmail,
  sanitizeDigits,
  sanitizePersonName,
  sanitizePhone,
} from "../lib/formValidation";

type SupplierType = "merchandise" | "services";

const PRODUCT_CATEGORIES = [
  "Alimentos y bebidas",
  "Aseo del hogar",
  "Cuidado personal",
  "Productos institucionales",
  "Licores",
  "Otros",
] as const;

const DISTRIBUTION_SEGMENTS = [
  "Tiendas",
  "Minimercados y supermercados",
  "Mayoristas",
  "Institucional",
  "Bares y licoreras",
  "Otros",
] as const;

function SupplierIntroduction({
  site,
  supplierType,
}: {
  site: SiteConfig;
  supplierType: SupplierType;
}) {
  const isMerchandise = supplierType === "merchandise";

  return (
    <div>
      <span className="section-lead">{site.suppliers.eyebrow}</span>
      <h1 className="page-title mt-2">{site.suppliers.title}</h1>
      <p className="mt-5 text-lg font-bold text-foreground">
        Quiero ser proveedor de {isMerchandise ? "mercancía" : "servicios"}.
      </p>
      <p className="mt-3 max-w-xl leading-relaxed text-muted-foreground">
        Te damos la bienvenida al formulario de inscripción inicial para hacer
        parte de nuestra comunidad de proveedores de {site.name}.
      </p>
      <p className="mt-3 max-w-xl leading-relaxed text-muted-foreground">
        Al diligenciar este formulario aceptas nuestra política de protección de
        datos personales, disponible en la sección de{" "}
        <Link
          href="/legal/tratamiento-de-datos"
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          tratamiento de datos
        </Link>
        .
      </p>
    </div>
  );
}

/** Registration form for merchandise and service suppliers. */
export function SuppliersPage({ site }: { site: SiteConfig }) {
  const [supplierType, setSupplierType] = useState<SupplierType>("merchandise");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<
    "idle" | "success" | "error"
  >("idle");
  const [submitMessage, setSubmitMessage] = useState("");
  const [turnstileResetSignal, setTurnstileResetSignal] = useState(0);
  const clientRequestIdRef = useRef<string | null>(null);

  function selectSupplierType(nextType: SupplierType) {
    setSupplierType(nextType);
    setSubmitStatus("idle");
    setSubmitMessage("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const formElement = event.currentTarget;
    setIsSubmitting(true);
    setSubmitStatus("idle");
    setSubmitMessage("");

    try {
      const form = new FormData(formElement);
      form.set("supplierType", supplierType);
      const clientRequestId =
        clientRequestIdRef.current ?? createClientRequestId();
      clientRequestIdRef.current = clientRequestId;
      form.set("clientRequestId", clientRequestId);
      const response = await fetch("/api/forms/suppliers", {
        method: "POST",
        body: form,
      });
      const result = (await response.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
        trackingNumber?: string;
        notificationSent?: boolean;
      } | null;

      if (!response.ok || !result?.ok) {
        throw new Error(
          result?.error || "No fue posible enviar el registro de proveedor."
        );
      }

      formElement.reset();
      clientRequestIdRef.current = null;
      setSubmitStatus("success");
      setSubmitMessage(
        result?.trackingNumber
          ? result.notificationSent === false
            ? `Tu registro quedó radicado con el número ${result.trackingNumber}. La confirmación por correo está pendiente.`
            : `Tu registro quedó radicado con el número ${result.trackingNumber}. Te enviamos la confirmación por correo.`
          : "Recibimos tu registro. Nuestro equipo revisará la información enviada."
      );
    } catch (error) {
      setSubmitStatus("error");
      setSubmitMessage(
        error instanceof Error
          ? error.message
          : "No fue posible enviar el registro. Intenta de nuevo."
      );
    } finally {
      setTurnstileResetSignal((current) => current + 1);
      setIsSubmitting(false);
    }
  }

  return (
    <section className="bg-background pb-16 pt-[calc(var(--header-height)+clamp(1.75rem,6svh,3.5rem))] sm:pb-24">
      {/* En celular el formulario va antes que los otros canales. */}
      <div className="mx-auto grid max-w-page grid-cols-1 items-start gap-8 px-gutter lg:grid-cols-[minmax(0,1fr)_clamp(30rem,46vw,54rem)] lg:grid-rows-[auto_1fr] lg:gap-x-12 lg:gap-y-10 xl:gap-x-16">
        <RevealGroup>
          <SupplierIntroduction site={site} supplierType={supplierType} />
        </RevealGroup>

        <RevealGroup className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <form
            method="post"
            onSubmit={handleSubmit}
            aria-labelledby="suppliers-form-title"
            aria-describedby="suppliers-form-status"
            className="relative min-w-0 rounded-3xl border border-primary/20 bg-primary/10 p-5 shadow-card sm:p-8 lg:p-10"
          >
            <h2 id="suppliers-form-title" className="sr-only">
              Registro de proveedores
            </h2>

            <div
              className="grid grid-cols-2 gap-2 sm:gap-3"
              role="tablist"
              aria-label="Tipo de proveedor"
            >
              <button
                type="button"
                role="tab"
                aria-selected={supplierType === "merchandise"}
                aria-controls="supplier-fields"
                onClick={() => selectSupplierType("merchandise")}
                className={
                  "min-h-14 cursor-pointer rounded-2xl px-3 py-2 text-sm font-bold leading-tight transition-[background-color,color,transform,box-shadow] hover:-translate-y-0.5 motion-reduce:transform-none sm:min-h-12 sm:rounded-full sm:px-5 " +
                  (supplierType === "merchandise"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-background/90 text-foreground hover:bg-background")
                }
              >
                Proveedor de mercancía
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={supplierType === "services"}
                aria-controls="supplier-fields"
                onClick={() => selectSupplierType("services")}
                className={
                  "min-h-14 cursor-pointer rounded-2xl px-3 py-2 text-sm font-bold leading-tight transition-[background-color,color,transform,box-shadow] hover:-translate-y-0.5 motion-reduce:transform-none sm:min-h-12 sm:rounded-full sm:px-5 " +
                  (supplierType === "services"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-background/90 text-foreground hover:bg-background")
                }
              >
                Proveedor de servicios
              </button>
            </div>

            <input type="hidden" name="supplierType" value={supplierType} />

            <div
              id="supplier-fields"
              role="tabpanel"
              className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2"
            >
              <label className="text-sm font-semibold text-foreground sm:col-span-2">
                Razón social
                <input
                  className={FIELD_CLASS}
                  type="text"
                  name="companyName"
                  autoComplete="organization"
                  placeholder="Razón social"
                  maxLength={160}
                  required
                />
              </label>

              <label className="text-sm font-semibold text-foreground sm:col-span-2">
                NIT
                <input
                  className={FIELD_CLASS}
                  type="text"
                  name="nit"
                  inputMode="numeric"
                  placeholder="NIT"
                  pattern="[0-9]+"
                  maxLength={15}
                  required
                  onChange={(event) => {
                    event.currentTarget.value = sanitizeDigits(
                      event.currentTarget.value
                    );
                  }}
                />
              </label>

              <label className="text-sm font-semibold text-foreground sm:col-span-2">
                Nombre del contacto
                <input
                  className={FIELD_CLASS}
                  type="text"
                  name="contactName"
                  autoComplete="name"
                  placeholder="Nombre completo"
                  maxLength={120}
                  required
                  onChange={(event) => {
                    event.currentTarget.value = sanitizePersonName(
                      event.currentTarget.value
                    );
                  }}
                />
              </label>

              <label className="text-sm font-semibold text-foreground">
                Teléfono
                <input
                  className={FIELD_CLASS}
                  type="tel"
                  name="phone"
                  autoComplete="tel"
                  inputMode="numeric"
                  placeholder="Teléfono"
                  pattern="[0-9]+"
                  maxLength={15}
                  required
                  onChange={(event) => {
                    event.currentTarget.value = sanitizePhone(
                      event.currentTarget.value
                    );
                  }}
                />
              </label>

              <label className="text-sm font-semibold text-foreground">
                Correo electrónico
                <input
                  className={FIELD_CLASS}
                  type="email"
                  name="email"
                  autoComplete="email"
                  inputMode="email"
                  placeholder="nombre@empresa.com"
                  maxLength={254}
                  required
                  onChange={(event) =>
                    event.currentTarget.setCustomValidity(
                      isValidEmail(event.currentTarget.value)
                        ? ""
                        : "Ingresa un correo electrónico válido."
                    )
                  }
                />
              </label>

              {supplierType === "merchandise" ? (
                <>
                  <label className="text-sm font-semibold text-foreground sm:col-span-2">
                    ¿Qué categoría de productos ofrece?
                    <select
                      className={SELECT_CLASS}
                      name="productCategory"
                      defaultValue=""
                      required
                    >
                      <option value="" disabled>
                        Selecciona una categoría
                      </option>
                      {PRODUCT_CATEGORIES.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="text-sm font-semibold text-foreground sm:col-span-2">
                    ¿Cuáles son las marcas que ofrece?
                    <input
                      className={FIELD_CLASS}
                      type="text"
                      name="brands"
                      placeholder="Indica las marcas que representa"
                      maxLength={500}
                      required
                    />
                  </label>

                  <label className="text-sm font-semibold text-foreground sm:col-span-2">
                    ¿Qué tipo de productos ofrece?
                    <textarea
                      className={`${FIELD_CLASS} min-h-28 resize-y`}
                      name="productTypes"
                      placeholder="Describe brevemente los productos"
                      maxLength={1000}
                      required
                    />
                  </label>

                  <label className="text-sm font-semibold text-foreground sm:col-span-2">
                    ¿Tiene o ha tenido presencia en el mercado colombiano?
                    <select
                      className={SELECT_CLASS}
                      name="marketPresence"
                      defaultValue=""
                      required
                    >
                      <option value="" disabled>
                        Selecciona una opción
                      </option>
                      <option value="Sí">Sí</option>
                      <option value="No">No</option>
                    </select>
                  </label>

                  <label className="text-sm font-semibold text-foreground sm:col-span-2">
                    ¿Es competencia de alguna de las marcas representadas por{" "}
                    {site.name}?
                    <select
                      className={SELECT_CLASS}
                      name="isCompetitor"
                      defaultValue=""
                      required
                    >
                      <option value="" disabled>
                        Selecciona una opción
                      </option>
                      <option value="Sí">Sí</option>
                      <option value="No">No</option>
                    </select>
                  </label>

                  <label className="text-sm font-semibold text-foreground sm:col-span-2">
                    ¿A qué segmento comercial desea que se realice la
                    distribución?
                    <select
                      className={SELECT_CLASS}
                      name="distributionSegment"
                      defaultValue=""
                      required
                    >
                      <option value="" disabled>
                        Selecciona un segmento
                      </option>
                      {DISTRIBUTION_SEGMENTS.map((segment) => (
                        <option key={segment} value={segment}>
                          {segment}
                        </option>
                      ))}
                    </select>
                  </label>
                </>
              ) : (
                <>
                  <label className="text-sm font-semibold text-foreground sm:col-span-2">
                    Describa los servicios ofrecidos por su compañía
                    <textarea
                      className={`${FIELD_CLASS} min-h-32 resize-y`}
                      name="servicesDescription"
                      placeholder="Describe los servicios ofrecidos"
                      maxLength={2000}
                      required
                    />
                  </label>

                  <label className="text-sm font-semibold text-foreground sm:col-span-2">
                    Ubicación de su compañía
                    <textarea
                      className={`${FIELD_CLASS} min-h-28 resize-y`}
                      name="companyLocation"
                      placeholder="Ciudad de la oficina principal y ciudades donde presta el servicio"
                      maxLength={500}
                      required
                    />
                  </label>

                  <label className="text-sm font-semibold text-foreground sm:col-span-2">
                    Página web
                    <input
                      className={FIELD_CLASS}
                      type="url"
                      name="websiteUrl"
                      inputMode="url"
                      autoComplete="url"
                      placeholder="https://www.empresa.com"
                      maxLength={300}
                    />
                  </label>
                </>
              )}

              <label className="text-sm font-semibold text-foreground sm:col-span-2">
                Portafolio o propuesta comercial
                <span className="mt-1 block text-xs font-normal text-muted-foreground">
                  Archivo opcional en PDF, DOC, DOCX, PPT o PPTX. Máximo 10 MB.
                </span>
                <span className="mt-2 flex min-h-12 items-center gap-3 rounded-xl border border-dashed border-input bg-background px-4 py-3">
                  <FileUp
                    className="h-5 w-5 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <input
                    className="min-w-0 flex-1 text-sm text-muted-foreground file:mr-3 file:rounded-lg file:border-0 file:bg-primary/10 file:px-3 file:py-2 file:font-semibold file:text-primary"
                    type="file"
                    name="portfolio"
                    accept=".pdf,.doc,.docx,.ppt,.pptx"
                  />
                </span>
              </label>

              <label className="flex min-h-11 items-start gap-3 py-2 text-sm leading-relaxed text-foreground sm:col-span-2">
                <input
                  type="checkbox"
                  name="data-policy-acceptance"
                  className="mt-0.5 h-5 w-5 shrink-0 accent-primary"
                  required
                />
                <span>
                  Acepto el tratamiento de mis datos personales conforme a la{" "}
                  <Link
                    href="/legal/tratamiento-de-datos"
                    className="font-semibold text-primary underline-offset-4 hover:underline"
                  >
                    política de tratamiento de datos
                  </Link>
                  .
                </span>
              </label>
            </div>

            <TurnstileWidget
              action="suppliers"
              resetSignal={turnstileResetSignal}
            />

            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="absolute -left-[9999px] h-px w-px overflow-hidden"
            />

            <div
              id="suppliers-form-status"
              className={
                "mt-5 leading-relaxed " +
                (submitStatus === "error"
                  ? "text-sm font-semibold text-destructive"
                  : submitStatus === "success"
                    ? "text-base font-semibold text-primary sm:text-lg"
                    : "text-xs text-muted-foreground")
              }
              aria-live="polite"
            >
              <p>
                {submitMessage ||
                  "Completa los campos para enviar el registro de tu empresa."}
              </p>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 font-bold text-primary-foreground transition-[filter,transform] hover:-translate-y-0.5 hover:brightness-110 disabled:cursor-wait disabled:opacity-65 motion-reduce:transform-none"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              {isSubmitting ? "Enviando…" : "Enviar registro"}
            </button>
          </form>
        </RevealGroup>

        {/* En computador acompaña al formulario, que es mucho más alto, si la
            ventana alcanza para mostrar todos los canales. */}
        <RevealGroup className="lg:top-[calc(var(--header-height)+1rem)] lg:[@media(min-height:38rem)]:sticky">
          <ContactChannels site={site} />
        </RevealGroup>
      </div>
    </section>
  );
}
