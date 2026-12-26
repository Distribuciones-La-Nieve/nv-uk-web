"""Comprueba que nada se atraviese en toda la animación: python -m productos.choques

Cada producto se vuelve una rejilla de distancias de 2 mm. En cada momento de la
coreografía se prueban sus puntos contra los demás, contra el cartón y contra las
solapas.
"""

import json

import numpy as np
from scipy import ndimage as nd

from geometria import D, H, LM, SOLAPAS, T, W
from productos.envases import carga
from rutas import SALIDA

PASO = 0.002  # lado de cada celda, en metros
TOLERA = 0.0012  # roces menores que esto no se ven
PUNTOS = 5000  # por producto


def densa(P, usa):
    """Puntos de una rejilla a menos de media celda unos de otros, también en las caras planas."""

    def pasos(eje):
        largo = np.linalg.norm(np.diff(P, axis=eje), axis=-1).max(1 - eje)
        partes = np.ceil(largo / (PASO / 2)).astype(int).clip(1)
        fila = np.repeat(np.arange(len(partes)), partes)
        return fila, np.concatenate([np.arange(n) / n for n in partes])

    (i, s), (j, t) = pasos(0), pasos(1)
    s, t = s[:, None, None], t[None, :, None]
    abajo = (1 - t) * P[i][:, j] + t * P[i][:, j + 1]
    arriba = (1 - t) * P[i + 1][:, j] + t * P[i + 1][:, j + 1]
    return ((1 - s) * abajo + s * arriba)[usa[i][:, j]]


def cuerpo(envase):
    """Origen y distancias de su rejilla (negativas adentro), con una muestra de su superficie."""
    puntos = np.concatenate([densa(p["P"], p["usa"]) for p in envase.partes])
    origen = puntos.min(0) - 4 * PASO
    medida = np.ceil((puntos.max(0) + 4 * PASO - origen) / PASO).astype(int) + 1
    superficie = np.zeros(medida, bool)
    superficie[tuple(np.round((puntos - origen) / PASO).astype(int).T)] = True
    # Se rellena corte por corte: algunas bolsas no tienen fondo y en 3D quedarían huecas
    cerrada = nd.binary_closing(np.pad(superficie, 3), iterations=2)
    cortes = [nd.binary_fill_holes(corte) for corte in np.moveaxis(cerrada, 2, 0)]
    lleno = np.stack(cortes, 2)[3:-3, 3:-3, 3:-3] | superficie
    afuera, adentro = (nd.distance_transform_edt(m) for m in (~lleno, lleno))
    return origen, (afuera - adentro + 0.5) * PASO, puntos[:: len(puntos) // PUNTOS + 1]


def ubica(lugar):
    """Giro y posición de un producto: los mismos de contenido.js."""
    x, y, z = np.radians([-lugar["reclina"], lugar["ladea"], lugar["gira"]])
    c, s = np.cos, np.sin
    rx = np.array([[1, 0, 0], [0, c(x), -s(x)], [0, s(x), c(x)]])
    ry = np.array([[c(y), 0, s(y)], [0, 1, 0], [-s(y), 0, c(y)]])
    rz = np.array([[c(z), -s(z), 0], [s(z), c(z), 0], [0, 0, 1]])
    return rx @ rz @ ry, np.array([lugar["x"], lugar["y"], lugar["z"]]) / 100


def hunde(cuerpos, a, b, puntos, sitios):
    """Cuánto entran los puntos de `a` en `b`."""
    origen, distancia, _ = cuerpos[b]
    giro, lugar = sitios[b]
    i = ((puntos[a] - lugar) @ giro - origen) / PASO
    i = i[((i >= 0) & (i <= np.array(distancia.shape) - 1)).all(1)]
    if not len(i):
        return 0
    return -nd.map_coordinates(distancia, i.T, order=1).min()


def en_el_carton(P):
    """Cuánto entra en las cuatro paredes y en el piso."""
    x, y, z = np.abs(P[:, 0]), np.abs(P[:, 1]), P[:, 2]
    por_fuera = np.minimum(W / 2 - x, D / 2 - y)
    por_dentro = np.maximum(x - W / 2 + T, y - D / 2 + T)
    pared = np.minimum(np.minimum(por_fuera, por_dentro), H / 2 - 0.001 - z).max()
    piso = np.where(por_fuera > 0, T - H / 2 - z, 0).max()
    return pared, piso


def en_la_solapa(P, nombre, grados):
    """Cuánto entra en una solapa abierta esos grados."""
    origen, u, v, ancho, _ = SOLAPAS[nombre]
    u, v = np.array(u, float), np.array(v, float)
    w = np.cross(u, v)
    c, s = np.cos(np.radians(grados)), np.sin(np.radians(grados))
    lejos = P - np.array(origen)
    a, b, h = lejos @ u, lejos @ (c * v + s * w), lejos @ (c * w - s * v)
    plano = np.minimum(ancho / 2 - np.abs(a), np.minimum(b - 0.004, LM - b))
    return np.minimum(plano, T / 2 - np.abs(h)).max()


def revisa(cuerpos, pose):
    """Choques de un momento: {(producto, con qué): metros}."""
    sitios = {n: ubica(q) for n, q in pose["productos"].items()}
    puntos = {n: cuerpos[n][2] @ R.T + lugar for n, (R, lugar) in sitios.items()}
    choques = {}
    nombres = list(sitios)
    for i, a in enumerate(nombres):
        for b in nombres[i + 1 :]:
            separados = (puntos[a].min(0) > puntos[b].max(0) + 0.001) | (
                puntos[b].min(0) > puntos[a].max(0) + 0.001
            )
            if not separados.any():
                choques[a, b] = max(
                    hunde(cuerpos, a, b, puntos, sitios),
                    hunde(cuerpos, b, a, puntos, sitios),
                )
        choques[a, "pared"], choques[a, "piso"] = en_el_carton(puntos[a])
        for solapa, grados in pose["angulos"].items():
            choques[a, solapa] = en_la_solapa(puntos[a], solapa, grados)
    return {k: d for k, d in choques.items() if d > TOLERA}


if __name__ == "__main__":
    archivo = SALIDA / "coreografia.json"
    poses = json.loads(archivo.read_text(encoding="utf-8"))["poses"]
    cuerpos = {e.nombre: cuerpo(e) for e in carga()}
    peores = {}
    for t, pose in poses.items():
        for quienes, hondo in revisa(cuerpos, pose).items():
            peores.setdefault(quienes, []).append((hondo, t))
    print(len(poses), "momentos")
    for (a, b), casos in sorted(peores.items(), key=lambda q: -max(q[1])[0]):
        hondo, t = max(casos)
        print(f"  {a} con {b}: hasta {hondo * 1000:.1f} mm en t = {t}")
    if peores:
        raise SystemExit(1)
    print("sin choques")
