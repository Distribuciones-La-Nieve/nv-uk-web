import { createWhatsAppUrl } from "../lib/whatsapp";
import type { SiteConfig } from "./types";

export interface ContactAction {
  readonly label: string;
  readonly href: string;
}

export interface CustomerAction extends ContactAction {
  /** Rótulo para la barra cuando el completo no cabe. */
  readonly shortLabel: string;
}

/** Acción comercial principal: escribir al WhatsApp oficial para ser cliente. */
export function getCustomerAction(site: SiteConfig): CustomerAction | null {
  const href = createWhatsAppUrl(
    site,
    `Hola, quiero ser cliente de ${site.name}.`
  );

  return href
    ? { label: "Quiero ser cliente", shortLabel: "Ser cliente", href }
    : null;
}

/** Acción para empresas que quieren vender a través de la marca. */
export const SUPPLIER_ACTION: ContactAction = {
  label: "Quiero ser proveedor",
  href: "/proveedores",
};
