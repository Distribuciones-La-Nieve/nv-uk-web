import type { SiteConfig } from "../config/types";

/** Convierte un teléfono colombiano configurado al formato que exige WhatsApp. */
export function toWhatsAppNumber(phone: string) {
  const digits = phone.replace(/\D/g, "");

  if (digits.startsWith("57")) return digits;
  return digits.length === 10 ? `57${digits}` : digits;
}

/**
 * Enlace al WhatsApp oficial de la marca con el mensaje ya escrito. Devuelve
 * `null` si la marca no tiene teléfono configurado.
 */
export function createWhatsAppUrl(
  site: Pick<SiteConfig, "contact">,
  message: string
) {
  if (!site.contact.phone) return null;

  return `https://wa.me/${toWhatsAppNumber(site.contact.phone)}?text=${encodeURIComponent(message)}`;
}

/** Enlace al mismo WhatsApp para cualquier consulta, no solo para ser cliente. */
export function getWhatsAppContactUrl(
  site: Pick<SiteConfig, "contact" | "name">
) {
  return createWhatsAppUrl(site, `Hola, quiero comunicarme con ${site.name}.`);
}
