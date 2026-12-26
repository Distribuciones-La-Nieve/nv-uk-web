/**
 * Aspecto común de los campos de formulario. El texto mide 16 px: con menos, un
 * iPhone acerca la página al tocar el campo y hay que alejarla a mano.
 */
export const FIELD_CLASS =
  "mt-2 min-h-12 min-w-0 w-full rounded-xl border border-input bg-background px-4 py-3 text-base font-normal text-foreground transition-[border-color,box-shadow] placeholder:text-muted-foreground/75 hover:border-primary focus:border-primary focus:ring-2 focus:ring-primary/20";

/** Listas desplegables: la flecha va a la distancia del borde que lleva el texto. */
export const SELECT_CLASS = `${FIELD_CLASS} select-arrow pr-11 text-ellipsis`;
