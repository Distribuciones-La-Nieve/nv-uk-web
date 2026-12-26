// La cámara de la foto y las matrices con que se dibuja la caja.

/** Cámara resuelta de la fotografía (grados de libertad en radianes, metros y píxeles de la foto). */
export const FOTO = {
  lado: 1254,
  f: 3400,
  giro: 0.57293,
  alto: 0.02826,
  alabeo: -0.02388,
  tx: 0.05537,
  dist: 3.44313,
  tz: -0.18054,
};

/** Matriz de vista (mundo de Three, Y arriba) a partir de giro, altura, alabeo y traslación en ejes del modelo. */
export function vista(c, sale) {
  const [cy, sy, cp, sp, cr, sr] = [
    Math.cos(c.giro),
    Math.sin(c.giro),
    Math.cos(c.alto),
    Math.sin(c.alto),
    Math.cos(c.alabeo),
    Math.sin(c.alabeo),
  ];
  // R = Rr·Rx·Rz sobre (x, y, z) del modelo
  const a = [
    [cy, -sy, 0],
    [cp * sy, cp * cy, -sp],
    [sp * sy, sp * cy, cp],
  ];
  const R = [
    a[0].map((v, i) => cr * v + sr * a[2][i]),
    a[1],
    a[2].map((v, i) => -sr * a[0][i] + cr * v),
  ];
  const m = c.mira ?? [0, 0, 0];
  const t = [c.tx, c.dist, c.tz].map(
    (v, i) => v - (R[i][0] * m[0] + R[i][1] * m[1] + R[i][2] * m[2])
  );
  // cámara: x = Qx, y = Qz, z = -Qy ; modelo (x, y, z) = three (x, -z, y)
  const f = (r) => [r[0], r[2], -r[1]];
  const [u, v, w] = [f(R[0]), f(R[2]), f(R[1])];
  return sale.set(
    u[0],
    u[1],
    u[2],
    t[0],
    v[0],
    v[1],
    v[2],
    t[2],
    -w[0],
    -w[1],
    -w[2],
    -t[1],
    0,
    0,
    0,
    1
  );
}

/** Proyección con el centro de la imagen en (cx, cy), en píxeles; n y l son el plano cercano y el lejano. */
export function proyeccion(w, h, f, cx, cy, n, l, sale) {
  return sale.set(
    (2 * f) / w,
    0,
    1 - (2 * cx) / w,
    0,
    0,
    (2 * f) / h,
    (2 * cy) / h - 1,
    0,
    0,
    0,
    -(l + n) / (l - n),
    (-2 * l * n) / (l - n),
    0,
    0,
    -1,
    0
  );
}
