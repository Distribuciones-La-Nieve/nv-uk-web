import type { SiteConfig, SiteImageConfig } from "../config/types";
import { getAllyArt, type AllyArt } from "./allyArt";

/** Casas que en el catálogo de marcas aparecen con otro nombre. */
const CATALOGUE_HOUSES: Record<string, string> = {
  "Grupo Familia": "Essity / Grupo Familia",
  // Su pieza publicitaria muestra las marcas que el catálogo da a Grupo BIOS.
  Contegral: "Grupo BIOS",
  Americandy: "Americandy / Dulces La Americana",
};

/** Un aliado de la portada con lo que el sitio ya sabe de él. */
export interface HomeAlly extends AllyArt {
  readonly name: string;
  /** Foto de su pieza publicitaria, si está publicada. */
  readonly advert?: SiteImageConfig & { readonly id: string };
  /** Sus marcas en el catálogo, ya escritas como texto. */
  readonly brandNames: string;
}

const formatList = new Intl.ListFormat("es", { type: "conjunction" });

/** Reúne logo, pieza publicitaria y marcas de cada aliado de la portada. */
export function getHomeAllies(site: SiteConfig): HomeAlly[] {
  const { logos, items, advertisements } = site.allies;

  return logos.map(({ name, image }) => {
    const house = CATALOGUE_HOUSES[name] ?? name;
    // Un nombre como «Pisa Farmacéutica – Electrolit» ya dice su marca
    const namesInTitle = name.split(" – ");
    const brandNames = items
      .filter((item) => item.commercialHouse === house)
      .map((item) => item.name)
      .filter((brand) => !namesInTitle.includes(brand));
    const advert = advertisements.find(({ logo }) => logo?.name === name);

    return {
      ...getAllyArt(image),
      name,
      advert: advert && { ...advert.main, id: advert.id },
      brandNames: formatList.format(brandNames),
    };
  });
}
