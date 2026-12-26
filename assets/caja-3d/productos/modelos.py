"""Construye los nueve envases, en metros: python -m productos.modelos

Las bolsas vienen de la película simulada (bolsas.py) y los rígidos, de formas.py.
"""

import numpy as np

from productos import formas
from productos.envases import FINA, NITIDA, RUGOSO, SUAVE, Envase, guarda
from rutas import AQUI

# Todos crecen por igual: ganan presencia sin cambiar las proporciones entre ellos
ESCALA = 1.06
BOLSAS = AQUI / "out" / "bolsas"


# ---------- bolsas ----------
def proyecta(P, frente, orilla=0.014):
    """Lleva la foto a la bolsa fila por fila, de silueta a silueta. Lo que no se ve de frente repite el borde."""
    x, z = P[..., 0], P[..., 2]
    a, b = x.min(1, keepdims=True), x.max(1, keepdims=True)
    u, v = (x - a) / (b - a), (z - z[:1]) / (z[-1:] - z[:1])
    u = np.where(frente, u, np.where(u < 0.5, 0.0, 1.0))
    return np.stack([u.clip(orilla, 1 - orilla), v.clip(0.004, 0.996)], -1)


def almohada(nombre, aire=7e-4, lateral=False):
    """Dos láminas selladas arriba y abajo (y a los lados, si `lateral`)."""
    d = np.load(BOLSAS / f"{nombre}.npz")
    v, ia, ib = d["v"].copy(), d["ia"], d["ib"]
    libre = ia != ib
    falta = np.maximum(aire - (v[ib[libre], 1] - v[ia[libre], 1]), 0) / 2
    v[ia[libre], 1] -= falta  # las láminas nunca se tocan fuera del sello
    v[ib[libre], 1] += falta
    A, B = v[ia], v[ib]
    dobles = ~(libre[:-1, :-1] | libre[:-1, 1:] | libre[1:, 1:] | libre[1:, :-1])
    # Sin sello lateral la película da la vuelta: ahí las dos láminas comparten normal
    ga, gb = np.ones(ia.shape, int), np.full(ia.shape, 2)
    if not lateral:
        for g in (ga, gb):
            g[:, [0, -1]] = 0
    return A, B, ~dobles, ga, gb, d["uv"][ia]


def bolsa(nombre, **op):
    A, B, atras, ga, gb, _ = almohada(nombre, **op)
    e = Envase(nombre)
    ambas = proyecta(np.concatenate([A, B], 1), np.arange(2 * A.shape[1]) < A.shape[1])
    e.rejilla(A, ambas[:, : A.shape[1]], nombre, grupo=ga)
    e.rejilla(
        B[:, ::-1],
        ambas[:, A.shape[1] :][:, ::-1],
        nombre,
        SUAVE,
        atras[:, ::-1],
        gb[:, ::-1],
    )
    return e.ajusta(ESCALA)


def leche():
    """La lámina de la leche se conoce completa: la gráfica va por su lugar en la película."""
    A, B, atras, ga, gb, st = almohada("leche", aire=9e-4)
    e = Envase("leche")
    e.rejilla(A, st, "leche", grupo=ga)
    e.rejilla(
        B[:, ::-1],
        st * [0, 1] + [0.5, 0],
        "leche_atras",
        SUAVE,
        atras[:, ::-1],
        gb[:, ::-1],
    )
    return e.ajusta(ESCALA)


def tubo(nombre, separa=None):
    """Bolsa con fuelles o de fondo abierto: se corta por los costados en frente y espalda."""
    d = np.load(BOLSAS / f"{nombre}.npz")
    P = d["v"][d["ia"]]
    nc = P.shape[1]
    if separa:
        P = separa(P, np.arange(nc) / nc)
    q = nc // 4
    frente, atras = np.arange(q, 3 * q + 1), np.arange(3 * q, 5 * q + 1) % nc
    e = Envase(nombre)
    uv = proyecta(P, (np.arange(nc) >= q) & (np.arange(nc) <= 3 * q))
    # Delante de la silueta la foto; detrás, el color del borde
    x = P[..., 0]
    a, b = x[:, frente].argmin(1) + q, x[:, frente].argmax(1) + q
    k = np.arange(nc)[None]
    uv[..., 0] = np.where(
        k < a[:, None], 0.014, np.where(k > b[:, None], 0.986, uv[..., 0])
    )
    e.rejilla(P[:, frente], uv[:, frente], nombre)
    e.rejilla(P[:, atras], uv[:, atras], nombre, SUAVE)
    # El canto del sello: une frente y espalda para que no se vea el interior desde arriba
    canto = np.stack([P[-1, frente], P[-1, atras[::-1]]])
    e.rejilla(canto, np.repeat(uv[-1:, frente], 2, 0), nombre, SUAVE)
    return e.ajusta(ESCALA)


def aparta_fuelles(P, c):
    """Junto al sello, el frente y la espalda se separan de los fuelles plegados."""
    P = P.copy()
    z = P[..., 2]
    k = np.clip((z - z.max() + 0.052) / 0.03, 0, 1)
    k = k * k * (3 - 2 * k)
    panel = 0.127 / 0.394 / 2 * 1.02
    frente, atras = np.abs(c - 0.5) < panel, np.abs(c - 0.5) > 0.5 - panel
    P[..., 1] += k * 0.0011 * (atras.astype(float) - frente)
    return P


# ---------- rígidos ----------
def electrolit():
    e = Envase("electrolit")
    P, uv = formas.botella()
    uv[..., 1] = uv[..., 1] / (1 - 70 / 531)  # a la gráfica se le quitó la tapa
    n = P.shape[1] - 1
    a, b = round(n * 0.18), round(n * 0.82)
    e.rejilla(P[:, a : b + 1], uv[:, a : b + 1], "electrolit")
    vuelta = np.r_[np.arange(b, n), np.arange(0, a + 1)]
    e.rejilla(P[:, vuelta], uv[:, vuelta], "electrolit", SUAVE)
    aro, tapa = formas.tapa()
    liso = lambda p: np.full((*p.shape[:2], 2), 0.5)
    e.rejilla(aro, liso(aro), "blanco", NITIDA)
    e.rejilla(tapa, liso(tapa), "tapa", FINA)
    return e.ajusta(ESCALA / 100)


def carton(nombre, w, h, d, **op):
    e = Envase(nombre)
    celdas = {"frente": nombre, "atras": nombre}
    for cara, (P, uv) in formas.caja(w, h, d, **op).items():
        vista = cara not in ("atras", "abajo")
        e.rejilla(
            P, uv, celdas.get(cara, f"{nombre}_{cara}"), NITIDA if vista else SUAVE
        )
    return e.ajusta(ESCALA / 100)


def bonyurt():
    e = Envase("bonyurt")
    celdas = {"blanco": "blanco", "cuerpo": "bonyurt"}
    for parte, (P, uv) in formas.vaso().items():
        celda = celdas.get(parte, f"bonyurt_{parte}")
        n = P.shape[1] - 1
        a, b = round(n * 0.2), round(n * 0.8)
        if parte in ("tapa", "aro", "blanco"):
            e.rejilla(P, uv, celda, NITIDA)
            continue
        e.rejilla(P[:, a : b + 1], uv[:, a : b + 1], celda)
        vuelta = np.r_[np.arange(b, n), np.arange(0, a + 1)]
        e.rejilla(P[:, vuelta], uv[:, vuelta], celda, SUAVE)
    # Bon Yurt mide menos que en la pieza, donde está más cerca de la cámara
    return e.ajusta(0.86 * ESCALA / 100)


HACE = {
    "dogchow": lambda: tubo("dogchow", aparta_fuelles),
    "milo": lambda: tubo("milo"),
    "leche": leche,
    "electrolit": electrolit,
    "klim": lambda: bolsa("klim"),
    "bonyurt": bonyurt,
    "felix": lambda: bolsa("felix", lateral=True),
    "protex": lambda: carton("protex", 10.0, 6.3, 3.0, bisel=0.32, nb=4),
    "colgate": lambda: carton("colgate", 18.5, 4.1, 3.3),
}

if __name__ == "__main__":
    envases = [HACE[n]() for n in RUGOSO]
    guarda(envases)
    for e in envases:
        todo = np.concatenate([p["P"].reshape(-1, 3) for p in e.partes])
        print(f"{e.nombre:11s}", (np.ptp(todo, 0) * 100).round(1), "cm")
