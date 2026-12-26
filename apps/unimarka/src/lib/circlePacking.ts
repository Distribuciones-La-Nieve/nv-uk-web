/** Un círculo por acomodar, en anchos del marco: 1 es todo el ancho. */
export interface Circle {
  readonly x: number;
  readonly y: number;
  readonly r: number;
}

/** Dónde caben: un disco de diámetro 1, o una columna de 1 de ancho y `height`. */
export type Frame = "disc" | { readonly height: number };

interface Options {
  /** Aire que queda entre círculos y contra el borde. */
  readonly gap: number;
  /** A dónde tiende cada uno; sin esto, todos buscan el centro. */
  readonly home?: readonly Circle[];
  /** El que no se mueve: los demás le abren espacio. */
  readonly pinned?: number;
  readonly passes?: number;
}

/**
 * Separa círculos de distinto tamaño hasta que ninguno toque a otro ni se salga
 * del marco. Solo usa sumas, productos y raíces, así que da lo mismo en el
 * servidor y en cualquier navegador. `overlap` es lo que quedó encimado.
 */
export function packCircles(
  initial: readonly Circle[],
  frame: Frame,
  { gap, home, pinned = -1, passes = 700 }: Options
): { circles: Circle[]; overlap: number } {
  const height = frame === "disc" ? 1 : frame.height;
  const c = initial.map(({ x, y, r }) => ({ x, y, r }));
  let overlap = 0;

  for (let pass = 0; pass < passes; pass++) {
    const pull = (home ? 0.03 : 0.006) * (1 - pass / passes);
    overlap = 0;

    for (let i = 0; i < c.length; i++) {
      if (i === pinned) continue;
      c[i].x += ((home?.[i].x ?? 0.5) - c[i].x) * pull;
      c[i].y += ((home?.[i].y ?? height / 2) - c[i].y) * pull;
    }

    for (let i = 0; i < c.length; i++) {
      for (let j = i + 1; j < c.length; j++) {
        const a = c[i];
        const b = c[j];
        const dx = b.x - a.x || 0.0001;
        const dy = b.y - a.y || 0.0001;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const shortfall = a.r + b.r + gap - distance;
        if (shortfall <= 0) continue;
        overlap = Math.max(overlap, shortfall - gap);
        // El pequeño cede más que el grande; el fijo no cede.
        const share =
          i === pinned
            ? 0
            : j === pinned
              ? 1
              : (b.r * b.r) / (a.r * a.r + b.r * b.r);
        a.x -= (dx / distance) * shortfall * share;
        a.y -= (dy / distance) * shortfall * share;
        b.x += (dx / distance) * shortfall * (1 - share);
        b.y += (dy / distance) * shortfall * (1 - share);
      }
    }

    for (const one of c) {
      if (frame === "disc") {
        const dx = one.x - 0.5;
        const dy = one.y - 0.5;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const limit = 0.5 - one.r - gap;
        if (distance > limit) {
          one.x = 0.5 + (dx / distance) * limit;
          one.y = 0.5 + (dy / distance) * limit;
        }
      } else {
        one.x = Math.min(Math.max(one.x, one.r), 1 - one.r);
        one.y = Math.min(Math.max(one.y, one.r), height - one.r);
      }
    }
  }

  return { circles: c, overlap };
}

/** Reparto inicial en filas, para que el orden de lectura se conserve. */
function distribute(radii: readonly number[], frame: Frame): Circle[] {
  const height = frame === "disc" ? 1 : frame.height;
  const columns = Math.max(Math.round(Math.sqrt(radii.length / height)), 1);
  const rows = Math.ceil(radii.length / columns);

  return radii.map((r, i) => {
    const row = Math.floor(i / columns);
    return {
      x: ((i % columns) + (row % 2 ? 0.7 : 0.3)) / columns,
      y: ((row + 0.5) / rows) * height,
      r,
    };
  });
}

/**
 * Acomoda los círculos lo más grandes que quepan en el marco, conservando sus
 * proporciones. Devuelve también el factor con el que quedaron.
 */
export function arrangeCircles(
  radii: readonly number[],
  frame: Frame,
  gap: number
): { circles: Circle[]; factor: number } {
  let low = 0;
  let high = 0.5 / Math.max(...radii);
  let best: Circle[] = distribute(radii, frame);

  for (let attempt = 0; attempt < 14; attempt++) {
    const factor = (low + high) / 2;
    const { circles, overlap } = packCircles(
      distribute(
        radii.map((r) => r * factor),
        frame
      ),
      frame,
      { gap }
    );
    if (overlap > 0.0005) {
      high = factor;
    } else {
      low = factor;
      best = circles;
    }
  }

  return { circles: best, factor: low };
}
