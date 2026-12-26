import type { ImageProps } from "next/image";
import type { SiteConfig } from "./types";

/**
 * Cada foto en 12 px de ancho. Se ve borrosa mientras llega la buena, para que
 * ninguna escena empiece vacía. Al cambiar una foto hay que rehacer la suya:
 * reducirla a 12 px, guardarla en WebP y pasarla a base64.
 */
const THUMBNAILS: Record<SiteConfig["id"], Record<string, string>> = {
  "la-nieve": {
    "/images/channels/tienda-nieve-ejemplo-v2-20260824.png":
      "UklGRkwAAABXRUJQVlA4IEAAAAAQAgCdASoMAAgAAwBSJQBOgBwx3DGNtK0AAP7pnT+MFRv1aBQoVC2dGQF6kW94n6bPtg6itfVgUx8ehQFoj0AA",
    "/images/channels/minimercados.png":
      "UklGRlYAAABXRUJQVlA4IEoAAACwAQCdASoMAAgAAwBSJZgAAqrBdmhAAM4pecscCSN0wJGOaqdnY0cHhRJNauzr7B5JkRcZZ58yo2mftfOe+KMF5foH5g82QoAAAA==",
    "/images/channels/mayoristas-v2.png":
      "UklGRl4AAABXRUJQVlA4IFIAAADwAQCdASoMAAkAAwBSJYwCdADaQFWDUAAA/rg8LA5yt3EMM5SKRVjQfNZxj8j/jpH2SaFCp7rejURc70wETBiNxxtcBHLcAmV6o53oCcAnAAAA",
    "/images/channels/institucional.png":
      "UklGRlIAAABXRUJQVlA4IEYAAADwAQCdASoMAAgAAwBSJYwCdAEVjKIOBMAA/k94BLh/sjTCpy80rjBI82I/bKCjZrugAfXycnfaZnujE4Z9n8B+sLUcAAAA",
    "/images/channels/bares-20260825.png":
      "UklGRlIAAABXRUJQVlA4IEYAAADwAQCdASoMAAkAAwBSJZQCdADcEN/rFgAA/thwG1DnUUZz7WPyvocoW3jlS8ymZ2foz5UbrlyGotVjQ0syej49UinUAAAA",
    "/images/channels/otros-20260730-v2.png":
      "UklGRkQAAABXRUJQVlA4IDgAAACQAQCdASoMAAkAAwBSJaQAAlueJkAA9qXShZqItD/nWR6h3eHHbZiYN5hQ2aO2+tFvYRflMAAAAA==",
    "/images/technology/reunion-20261222.webp":
      "UklGRmoAAABXRUJQVlA4IF4AAADQAQCdASoMAAkAAwBSJQBOgBo/aRDMwAD+mqR45m6DGKvCEwrosipa9ELfLFN0mFOtM6KwvM6dTlR30T2n6EFhLW3Z7EF8CxO7psFm6v4lfzdXNHJca2fh6jp+AAAA",
    "/images/technology/bodega-20261222.webp":
      "UklGRlIAAABXRUJQVlA4IEYAAAAQAgCdASoMAAkAAwBSJQBOgMU81ZKzLYCAAN5VuBohpypEtr38/SbX9L98W1RwdLpQbMNJK/auxSiyVM7uZdH/sD/aOTgA",
    "/images/technology/soluciones-transformacion-digital.png":
      "UklGRlwAAABXRUJQVlA4IFAAAADQAQCdASoMAAkAAwBSJagCdADyZlBSAAD2o804YzTZWijvA5+/J492KdsREpQpFLNngmIRVFVHx4CJ4929J0gymCswpwvm9gJoIyBNYk4AAA==",
  },
  unimarka: {
    "/images/channels/tienda-unimarka-ejemplo-v2-20260824.png":
      "UklGRkoAAABXRUJQVlA4ID4AAADwAQCdASoMAAgAAwBSJQBOgCIZhwaU7OAA/tzpowWLv0cDPtonteOEd5y4YMFC/jOiIGr6veCBSKmq250AAA==",
    "/images/channels/minimercados.png":
      "UklGRlIAAABXRUJQVlA4IEYAAADwAQCdASoMAAkAAwBSJQBOgCPOjWJY1AAA++xWMFy4UYHZoAHdHYVUylUDFi4vf5OdOWj/IdwVJmhEd1pNcr8C8fgfwAAA",
    "/images/channels/mayoristas-v2.png":
      "UklGRl4AAABXRUJQVlA4IFIAAADwAQCdASoMAAkAAwBSJZgCdADdhpsbWAAA/so7BhyP7EzE3+Vpgk5Utm05T8YgBajLcmrUE6nMj4t/vIYyKbZd/qzZ4knsoko2sqAfP7YSAYAA",
    "/images/channels/institucional.png":
      "UklGRlQAAABXRUJQVlA4IEgAAADwAQCdASoMAAkAAwBSJZwAAq9eNCaoMhAA/sg5+5TgIZV398gVWsixY+E+9mUKV7gcS29sCx7Vci3M87o4vsJxhmjeHXgAAAA=",
    "/images/channels/bares-20260825.png":
      "UklGRkwAAABXRUJQVlA4IEAAAACwAQCdASoMAAkAAwBSJZwAAtx123WAAP6b8lsSqM3zio/xlTyUeX/KV1RKVU1rkD2uHdmYMxJpOfbQ01/8cAAA",
    "/images/channels/otros-20260730-v2.png":
      "UklGRk4AAABXRUJQVlA4IEIAAADQAQCdASoMAAkAAwBSJZQAAxYO3cxwAAD+0me/djuvYjHt67Azio/4wqC3bXPFW6GLcl9L4ISNHNaBEwa1vfVAAAA=",
    "/images/technology/proyectos.png":
      "UklGRlwAAABXRUJQVlA4IFAAAACQAQCdASoMAAkAAwBSJQBOgBsxMtgA/phNdjw2WJ8OfotBQOCOFV6yLUMAUikvCW6xNmx/TB36RU+q7RfmXbqjnvEs2wtphA8G8HcLeakgAA==",
    "/images/technology/infraestructura-operaciones.png":
      "UklGRlgAAABXRUJQVlA4IEwAAAAQAgCdASoMAAkAAwBSJQBOgCL045dcHhcAAM4adpYZUEfcVn9yPiTd7/7KZgubsma8YxUpOI9v8hnaEFHAzBXVWfs+QqUSZ7/aAAAA",
    "/images/technology/soluciones-transformacion-digital.png":
      "UklGRlQAAABXRUJQVlA4IEgAAADQAQCdASoMAAkAAwBSJZQAApze3rtmgAD+t6R1dA5JYDf7C1f4RSsJ5i+KsI6bhgNuD1xvL4WMeVfK3EJ/1eMdCjkHslFAAAA=",
  },
};

/** Propiedades de `next/image` para insinuar una foto mientras carga. */
export function getPhotoPlaceholder(
  brand: SiteConfig["id"],
  photo: string
): Pick<ImageProps, "placeholder" | "blurDataURL"> {
  const thumbnail = THUMBNAILS[brand][photo];
  return thumbnail
    ? {
        placeholder: "blur",
        blurDataURL: `data:image/webp;base64,${thumbnail}`,
      }
    : {};
}
