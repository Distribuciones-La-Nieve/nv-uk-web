"use client";

import type { CSSProperties, MouseEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { getCustomerAction } from "../config/contactActions";
import type { SiteConfig } from "../config/types";
import { ActionLink } from "./ActionLink";
import { BrandLogo } from "./BrandLogo";
import { NavigationLabel, isNavigationItemActive } from "./NavigationLabel";
import styles from "./NavigationMenu.module.css";
import { UnimarkaBubbles } from "./UnimarkaBubbles";

/** El menú pide la misma versión que la barra para encontrarla ya descargada. */
export const LIVERY_SIZES =
  "(min-width: 48rem) 61rem, (min-resolution: 2.5dppx) 24rem, 36rem";

/**
 * Perfil izquierdo del cuerno: una curva por pétalo, ajustada a los vectores del
 * manual. Se dibuja en una caja de 119.4 × 100.
 */
export const HORN_PROFILE =
  "M119.4 0C101.9 3.6 95.9 22.3 89.4 36.6C76.4 42.7 68.8 56.3 65.7 69.9C54 73.2 46.1 83.2 40.8 93.7C38 97.4 24 99.6 0 100H119.4Z";

/** El navegador abre y cierra el diálogo por sí solo con `command`. */
const supportsCommands = () =>
  typeof HTMLButtonElement !== "undefined" &&
  "commandForElement" in HTMLButtonElement.prototype;

/** Abre el menú donde el navegador todavía no entiende `command`. */
export function openNavigationMenu(id: string) {
  if (supportsCommands()) return;

  const menu = document.getElementById(id);
  if (menu instanceof HTMLDialogElement && !menu.open) menu.showModal();
}

/**
 * Menú a pantalla completa para pantallas donde no caben los enlaces.
 *
 * Es un `<dialog>` modal nativo: el navegador atrapa el foco, bloquea la página
 * de atrás, cierra con Escape y devuelve el foco al botón que lo abrió. La
 * entrada y la salida son CSS: en La Nieve la ola entra desde la derecha; en
 * Unimarka crece una burbuja desde el botón.
 */
export function NavigationMenu({
  id,
  site,
  pathname,
}: {
  id: string;
  site: SiteConfig;
  pathname: string;
}) {
  const customerAction = getCustomerAction(site);
  const isUnimarka = site.id === "unimarka";
  const phoneDigits = site.contact.phone?.replace(/\D/g, "");

  // Elegir cualquier destino cierra el menú mientras carga la página.
  const handleClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target instanceof Element && event.target.closest("a")) {
      event.currentTarget.close();
    }
  };

  return (
    <dialog
      id={id}
      className={styles.menu}
      aria-label={`Menú de ${site.name}`}
      onClick={handleClick}
    >
      {!isUnimarka && (
        <svg
          className={styles.edge}
          viewBox="0 0 119.4 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d={HORN_PROFILE} />
        </svg>
      )}

      <div className={styles.sheet}>
        {site.livery && (
          <span className={styles.livery} aria-hidden="true">
            <Image
              src={site.livery.src}
              alt=""
              width={site.livery.width}
              height={site.livery.height}
              sizes={LIVERY_SIZES}
              className={styles.liveryArt}
            />
          </span>
        )}

        <div className={styles.top}>
          <button
            type="button"
            className={styles.close}
            onClick={(event) => {
              if (!supportsCommands()) {
                event.currentTarget.closest("dialog")?.close();
              }
            }}
            {...{ command: "close", commandfor: id }}
          >
            Cerrar
            <span className={styles.closeIcon} aria-hidden="true" />
          </button>
          <span className={styles.logo} aria-hidden="true">
            <span className={styles.logoColor}>
              <BrandLogo logo={site.logo} />
            </span>
            <span className={styles.logoWhite}>
              <BrandLogo logo={site.chromeLogo} />
            </span>
          </span>
        </div>

        <nav aria-label="Navegación principal" className={styles.nav}>
          <ul className={styles.list}>
            {site.navigation.map((item, index) => (
              <li
                key={item.href}
                className={styles.item}
                style={{ "--item": index } as CSSProperties}
              >
                <Link
                  href={item.href}
                  aria-current={pathname === item.href ? "page" : undefined}
                  data-active={
                    isNavigationItemActive(item, pathname) ? "" : undefined
                  }
                  className={styles.link}
                >
                  <NavigationLabel label={item.label} brand={site.id} />
                </Link>

                {item.children && item.children.length > 0 && (
                  <ul className={styles.children}>
                    {item.children.map((child) => (
                      <li key={child.href}>
                        <Link
                          href={child.href}
                          aria-current={
                            pathname === child.href ? "page" : undefined
                          }
                          className={styles.childLink}
                        >
                          {child.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.contact}>
          {customerAction && (
            <div className={styles.actionSlot}>
              {isUnimarka && <UnimarkaBubbles className={styles.bubbles} />}
              <ActionLink
                href={customerAction.href}
                variant={isUnimarka ? "solid" : "paper"}
                className={styles.action}
              >
                {customerAction.label}
              </ActionLink>
            </div>
          )}
          {phoneDigits && (
            <a href={`tel:+57${phoneDigits}`} className={styles.phone}>
              Llamar al {site.contact.phone}
            </a>
          )}
        </div>
      </div>
    </dialog>
  );
}
