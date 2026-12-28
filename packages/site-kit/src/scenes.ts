/**
 * Piezas compartidas con las que cada app arma sus escenas propias. Es una
 * entrada aparte para que una escena no arrastre las páginas completas.
 */
export { ActionLink } from "./components/ActionLink";
export { AllyMark } from "./components/AllyMark";
export { ErrorPage } from "./components/ErrorPage";
export { CUSTOMER_CHANNEL_IMAGES } from "./config/channelAssets";
export { getPhotoPlaceholder } from "./config/photoPlaceholders";
export type { SiteConfig, SiteIconName } from "./config/types";
export { useSafeEffect } from "./hooks/useSafeEffect";
export { cn } from "./lib/cn";
export { prefersLessData } from "./lib/connection";
export { getHomeAllies, type HomeAlly } from "./lib/homeAllies";
export {
  cameraAt,
  computeEntry,
  framePhoto,
  type CameraEntry,
  type Point,
} from "./lib/photoCamera";
export { createWhatsAppUrl } from "./lib/whatsapp";
