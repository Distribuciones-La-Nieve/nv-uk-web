import type { CSSProperties } from "react";
import Image from "next/image";
import type { AllyArt } from "../lib/allyArt";
import styles from "./AllyMark.module.css";

/**
 * El logo sin el margen vacío de su archivo: ocupa todo el ancho que le den y
 * conserva su proporción. No lleva texto alternativo porque el nombre siempre
 * está escrito al lado o en el control que lo contiene.
 */
export function AllyMark({ ally, sizes }: { ally: AllyArt; sizes: string }) {
  const [x, y, width, height] = ally.ink;

  return (
    <span
      className={styles.logo}
      style={
        {
          "--ink-ratio": ally.ratio.toFixed(4),
          "--ink-x": x,
          "--ink-y": y,
          "--ink-width": width,
          "--ink-height": height,
        } as CSSProperties
      }
    >
      <Image
        src={ally.logo}
        alt=""
        width={ally.width}
        height={ally.height}
        sizes={sizes}
      />
    </span>
  );
}
