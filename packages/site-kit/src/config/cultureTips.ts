import type { SiteConfig } from "./types";

/** Un consejo de Don Tulio o Doña Ceci para el dueño de un negocio. */
export interface CultureTip {
  /** Nombre común de la ilustración, en `images/tips`, y de su video. */
  readonly file: string;
  readonly title: string;
  readonly detail: string;
}

export const CULTURE_TIPS: Record<SiteConfig["id"], readonly CultureTip[]> = {
  "la-nieve": [
    {
      file: "rotacion",
      title: "Dale protagonismo a los productos de mayor rotación",
      detail:
        "Identifica lo que más compran tus clientes y asegúrate de tener siempre existencias. ¡Evita perder ventas por falta de inventario!",
    },
    {
      file: "fechas",
      title: "Revisa constantemente las fechas de vencimiento",
      detail:
        "Aplica la regla PEPS: primero en entrar, primero en salir. Coloca adelante los productos con fecha de vencimiento más próxima.",
    },
    {
      file: "inventario",
      title: "Controla tu inventario",
      detail:
        "Haz revisiones periódicas para conocer qué tienes, qué se vende más y qué necesitas pedir. Esto te ayuda a reducir faltantes y productos de baja rotación.",
    },
  ],
  unimarka: [
    {
      file: "promociones",
      title: "Mantén precios y promociones visibles",
      detail:
        "Comunica de manera clara las promociones y ofertas. Un cliente que conoce el beneficio tiene más razones para comprar.",
    },
    {
      file: "limpieza",
      title: "Cuida la limpieza y la seguridad",
      detail:
        "Un espacio limpio, iluminado y organizado genera confianza y hace que tus clientes quieran regresar.",
    },
    {
      file: "clientes-v2",
      title: "Conoce a tus clientes",
      detail:
        "Escucha sus necesidades, identifica sus productos favoritos y adapta tu surtido a lo que realmente buscan.",
    },
  ],
};
