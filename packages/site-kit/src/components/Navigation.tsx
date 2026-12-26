"use client";

import { useEffect, useId, useRef, useState } from "react";
import type {
  CSSProperties,
  FocusEvent,
  KeyboardEvent,
  PointerEvent,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { getCustomerAction } from "../config/contactActions";
import type { SiteConfig, SiteNavigationItem } from "../config/types";
import { useHeaderScroll } from "../hooks/useHeaderScroll";
import { ActionLink } from "./ActionLink";
import { BrandLogo } from "./BrandLogo";
import styles from "./Navigation.module.css";
import { NavigationLabel, isNavigationItemActive } from "./NavigationLabel";
import {
  HORN_PROFILE,
  LIVERY_SIZES,
  NavigationMenu,
  openNavigationMenu,
} from "./NavigationMenu";
import { ThemeToggle } from "./ThemeToggle";
import { UnimarkaBubbles } from "./UnimarkaBubbles";

/** Margen para cruzar del rótulo al panel sin que se cierre por el camino. */
const HOVER_CLOSE_DELAY_MS = 140;

/**
 * Encabezado compartido por las dos marcas, con la librea de cada una.
 *
 * La Nieve lleva el cuerno de la abundancia recortado a la derecha, como en la
 * parte trasera de sus vehículos, y al bajar una ola con ese perfil tiñe la
 * barra de azul. Unimarka marca la opción activa con el punto rojo de su
 * logotipo, corona el botón con las burbujas del isotipo y al bajar el círculo
 * de la U crece hasta llenar la barra.
 *
 * La barra se aparta al leer hacia abajo y vuelve al subir o al recibir foco de
 * teclado. Donde no caben los enlaces, `NavigationMenu` los muestra a pantalla
 * completa.
 */
export function Navigation({ site }: { site: SiteConfig }) {
  const pathname = usePathname();
  const menuId = useId();
  const { scrolled, hidden } = useHeaderScroll();
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const customerAction = getCustomerAction(site);
  const isUnimarka = site.id === "unimarka";

  return (
    <>
      <header
        className={styles.header}
        data-scrolled={scrolled ? "" : undefined}
        data-hidden={hidden && !openGroup ? "" : undefined}
      >
        <div className={styles.surface} aria-hidden="true">
          <span className={styles.wave}>
            {!isUnimarka && (
              <svg className={styles.waveEdge} viewBox="0 0 119.4 100">
                <path d={HORN_PROFILE} />
              </svg>
            )}
          </span>
          {site.livery && (
            <span className={styles.livery}>
              <Image
                src={site.livery.src}
                alt=""
                width={site.livery.width}
                height={site.livery.height}
                sizes={LIVERY_SIZES}
                loading="eager"
                className={styles.liveryArt}
              />
            </span>
          )}
        </div>

        <div className={styles.inner}>
          <Link
            href="/"
            className={styles.logo}
            aria-label={`${site.name}, ir al inicio`}
          >
            <span className={styles.logoColor} aria-hidden="true">
              <BrandLogo logo={site.logo} />
            </span>
            <span className={styles.logoWhite} aria-hidden="true">
              <BrandLogo logo={site.chromeLogo} />
            </span>
          </Link>

          <nav className={styles.nav} aria-label="Navegación principal">
            <ul className={styles.list}>
              {site.navigation.map((item, index) =>
                item.children && item.children.length > 0 ? (
                  <NavigationGroup
                    key={item.href}
                    item={item}
                    index={index}
                    brand={site.id}
                    pathname={pathname}
                    open={openGroup === item.href}
                    onOpenChange={(open) =>
                      setOpenGroup(open ? item.href : null)
                    }
                  />
                ) : (
                  <li
                    key={item.href}
                    style={{ "--item": index } as CSSProperties}
                  >
                    <NavigationLink
                      item={item}
                      brand={site.id}
                      pathname={pathname}
                    />
                  </li>
                )
              )}
            </ul>
          </nav>

          <ThemeToggle className={styles.theme} />

          {customerAction && (
            <div className={styles.action}>
              <ActionLink
                href={customerAction.href}
                variant={isUnimarka ? "solid" : "paper"}
                size="bar"
                className={styles.actionLink}
              >
                <span className={styles.fullLabel}>{customerAction.label}</span>
                <span className={styles.shortLabel}>
                  {customerAction.shortLabel}
                </span>
              </ActionLink>
              {isUnimarka && <UnimarkaBubbles className={styles.bubbles} />}
            </div>
          )}

          {/* `command` abre el menú de forma nativa, incluso antes de que cargue
              React; `onClick` cubre los navegadores que aún no lo soportan. */}
          <button
            type="button"
            className={styles.menuButton}
            aria-haspopup="dialog"
            onClick={() => openNavigationMenu(menuId)}
            {...{ command: "show-modal", commandfor: menuId }}
          >
            Menú
            <span className={styles.menuIcon} aria-hidden="true" />
          </button>
        </div>
      </header>

      <NavigationMenu id={menuId} site={site} pathname={pathname} />
    </>
  );
}

interface NavigationItemProps {
  item: SiteNavigationItem;
  brand: SiteConfig["id"];
  pathname: string;
}

function NavigationLink({
  item,
  brand,
  pathname,
  onSelect,
}: NavigationItemProps & { onSelect?: () => void }) {
  return (
    <Link
      href={item.href}
      aria-current={pathname === item.href ? "page" : undefined}
      data-active={isNavigationItemActive(item, pathname) ? "" : undefined}
      className={styles.link}
      onClick={onSelect}
    >
      <NavigationLabel label={item.label} brand={brand} />
    </Link>
  );
}

/**
 * Enlace con subopciones (Legal). El rótulo sigue siendo un enlace a su página
 * y el botón contiguo despliega las opciones; además abre al pasar el ratón y
 * con foco de teclado. Escape lo cierra y elegir una opción también.
 */
function NavigationGroup({
  item,
  index,
  brand,
  pathname,
  open,
  onOpenChange,
}: NavigationItemProps & {
  index: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const panelId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const pointerType = useRef("");
  const restoringFocus = useRef(false);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  const handlePointerEnter = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    window.clearTimeout(closeTimer.current);
    onOpenChange(true);
  };

  const handlePointerLeave = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    closeTimer.current = window.setTimeout(
      () => onOpenChange(false),
      HOVER_CLOSE_DELAY_MS
    );
  };

  const handleFocus = (event: FocusEvent) => {
    // El clic también da foco: solo el teclado debe abrir por esta vía.
    if (restoringFocus.current) return;
    if (event.target.matches(":focus-visible")) onOpenChange(true);
  };

  const handleBlur = (event: FocusEvent) => {
    if (!event.currentTarget.contains(event.relatedTarget)) onOpenChange(false);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Escape" || !open) return;
    restoringFocus.current = true;
    triggerRef.current?.focus();
    restoringFocus.current = false;
    onOpenChange(false);
  };

  return (
    <li
      className={styles.group}
      style={{ "--item": index } as CSSProperties}
      data-open={open ? "" : undefined}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
    >
      <NavigationLink
        item={item}
        brand={brand}
        pathname={pathname}
        onSelect={() => onOpenChange(false)}
      />
      <button
        ref={triggerRef}
        type="button"
        className={styles.groupTrigger}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={`Opciones de ${item.label}`}
        onPointerDown={(event) => {
          pointerType.current = event.pointerType;
        }}
        onClick={(event) => {
          // Con ratón el panel ya está abierto por el paso del cursor: el clic
          // lo deja abierto en vez de cerrarlo en la cara del visitante.
          const isMouse = event.detail > 0 && pointerType.current === "mouse";
          onOpenChange(isMouse ? true : !open);
        }}
      >
        <ChevronDown aria-hidden="true" />
      </button>

      <ul id={panelId} className={styles.panel}>
        {item.children?.map((child) => (
          <li key={child.href}>
            <Link
              href={child.href}
              aria-current={pathname === child.href ? "page" : undefined}
              className={styles.panelLink}
              onClick={() => onOpenChange(false)}
            >
              {child.label}
            </Link>
          </li>
        ))}
      </ul>
    </li>
  );
}
