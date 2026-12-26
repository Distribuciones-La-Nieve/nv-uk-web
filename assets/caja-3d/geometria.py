"""Caja corrugada paramétrica, en metros. Solo numpy: la usan Blender y los guiones.

X = ancho (derecha), Y = fondo (se aleja de la cámara; el frente es -Y) y Z = arriba.
El origen es el centro de la caja.
"""

import math
import numpy as np

from rutas import CON_PRODUCTOS

# Medidas exteriores resueltas a partir de la foto (camara.py)
W, D, H = 0.450, 0.249, 0.286
T = 0.0042  # grosor del cartón corrugado (flauta C)
M = T / 2
RO = 0.0046  # radio de las aristas verticales
RB = 0.0030  # radio de la arista inferior
LINER = 0.00045  # papel exterior e interior
ONDA = 0.0079  # paso de la flauta
ZM = H / 2 - M  # eje de giro de las solapas mayores (frente y fondo)
ZN = ZM - T - 0.0004  # eje de las menores (lados): cierran por debajo
LM = D / 2 - M - 0.0006  # largo de cada solapa, hasta la costura central
LADO = 1024  # atlas de luz
DENS = 5.8 if CON_PRODUCTOS else 6.6  # texeles por centímetro


class Atlas:
    """Reparte rectángulos en el atlas de luz (UV1) sin solaparlos."""

    def __init__(self, lado=LADO, margen=3):
        self.lado, self.m, self.p, self.r = lado, margen, [], {}

    def pide(self, w_cm, h_cm, dens=DENS, minimo=4):
        self.p.append(
            (max(minimo, round(w_cm * dens)), max(minimo, round(h_cm * dens)))
        )
        return len(self.p) - 1

    def empaca(self):
        orden = sorted(range(len(self.p)), key=lambda i: (-self.p[i][1], -self.p[i][0]))
        x = y = alto = 0
        for i in orden:
            w, h = self.p[i]
            if x + w + 2 * self.m > self.lado:
                x, y, alto = 0, y + alto, 0
            self.r[i] = (x + self.m, y + self.m, w, h)
            x += w + 2 * self.m
            alto = max(alto, h + 2 * self.m)
        self.usado = y + alto
        if self.usado > self.lado:
            raise ValueError(f"no cabe en el atlas: {self.usado}/{self.lado}")
        return self.usado / self.lado

    def uv(self, i, s, t):
        x, y, w, h = self.r[i]
        return (x + s * w) / self.lado, (y + t * h) / self.lado


class Pieza:
    """Malla con UV0 en centímetros, UV1 de luz y un factor de sombra propio por vértice."""

    def __init__(self, nombre, nodo, material, hornea=True):
        self.nombre, self.nodo, self.material, self.hornea = (
            nombre,
            nodo,
            material,
            hornea,
        )
        self.v, self.uv, self.lm, self.ao, self.f, self.n = [], [], [], [], [], 0

    def rejilla(self, fn, us, vs, uv0, parche=None, st=None, ao=1.0, voltea=False):
        us, vs = np.asarray(us, float), np.asarray(vs, float)
        U, V = np.meshgrid(us, vs)
        u, v = U.ravel(), V.ravel()
        P = np.stack(np.broadcast_arrays(*fn(u, v)), -1).astype(float)
        self.v.append(P)
        self.uv.append(np.stack(np.broadcast_arrays(*uv0(u, v)), -1).astype(float))
        if st is None:
            s, t = (u - us.min()) / np.ptp(us), (v - vs.min()) / np.ptp(vs)
        else:
            s, t = st(u, v)
        s, t = np.broadcast_arrays(np.asarray(s, float), np.asarray(t, float))
        self.lm.append((parche, s, t))
        a = ao(u, v) if callable(ao) else np.full(u.shape, float(ao))
        self.ao.append(np.broadcast_to(a, u.shape).astype(float))
        nu, nv = len(us), len(vs)
        i = (np.arange(nv - 1)[:, None] * nu + np.arange(nu - 1)[None]).ravel() + self.n
        q = np.stack([i, i + 1, i + 1 + nu, i + nu], -1)
        self.f.append(q[:, ::-1] if voltea else q)
        self.n += len(u)
        return self

    def cierra(self, atlas):
        V = np.concatenate(self.v)
        UV = np.concatenate(self.uv)
        LM = np.concatenate([np.stack(atlas.uv(p, s, t), -1) for p, s, t in self.lm])
        return dict(
            nombre=self.nombre,
            nodo=self.nodo,
            material=self.material,
            hornea=self.hornea,
            v=V,
            f=np.concatenate(self.f),
            uv=UV,
            lm=LM,
            ao=np.concatenate(self.ao)
            * (0.8 if self.material in ("kraft", "kraft_int") else 1.0),
        )


def tramo(a, b, n):
    return np.linspace(a, b, n + 1)


def suave(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


FALDA = 0.0007  # solape entre mallas vecinas, en metros


def doblez(x):
    """Tono de la línea de doblez a `x` metros de la arista: surco oscuro y filo claro. En la web se multiplica por 1,25."""
    return (
        1
        - 0.17 * np.exp(-(((x - 0.0048) / 0.0014) ** 2))
        + 0.07 * np.exp(-(((x - 0.0080) / 0.0016) ** 2))
    )


# ---------- cuerpo ----------
def paredes(at):
    """Cuatro paredes con cara exterior, pliegue superior e interior; esquinas redondeadas y base."""
    ext, inte, canto = (
        Pieza("cuerpo_ext", "cuerpo", "kraft"),
        Pieza("cuerpo_int", "cuerpo", "kraft_int"),
        Pieza("cuerpo_canto", "cuerpo", "canto", hornea=False),
    )
    # nombre, normal exterior, dirección u, medio ancho, distancia a la cara, altura del eje, desfase UV en cm
    datos = [
        ("frente", (0, -1), (1, 0), W / 2, D / 2, ZM, 0.0, 1.0),
        ("derecha", (1, 0), (0, 1), D / 2, W / 2, ZN, 45.0, 1.0),
        ("fondo", (0, 1), (-1, 0), W / 2, D / 2, ZM, 70.0, 0.5),
        ("izquierda", (-1, 0), (0, -1), D / 2, W / 2, ZN, 115.0, 1.0),
    ]
    parches = {}
    for nombre, n, e, med, dist, zc, du, dens in datos:
        n, e = np.array(n, float), np.array(e, float)
        ao_, ai_ = med - RO, med - T
        ancho = 2 * med * 100

        def pone(u, fuera, z, n=n, e=e):
            return n[0] * fuera + e[0] * u, n[1] * fuera + e[1] * u, z

        def hendido(z, zc=zc):  # línea de doblez marcada bajo la arista
            return 0.0007 * np.exp(-((((zc - z) - 0.0046) / 0.0016) ** 2))

        def comba(u, z, a=med):  # el cartón lleno se comba apenas
            return (
                0.0016
                * (1 - (u / a) ** 2)
                * np.clip(1 - (2 * z / H) ** 2, 0, 1)
                * (1 + 0.25 * np.sin(u * 23 + dist * 40))
            )

        p = at.pide(ancho, H * 100, DENS * dens)
        parches[nombre] = p
        z0 = -H / 2 + RB
        zs = np.concatenate([tramo(z0, zc - 0.014, 12)[:-1], tramo(zc - 0.014, zc, 12)])
        # Faldones: la cara sigue unas décimas por debajo de la arista vecina para que no quede rendija entre mallas
        zf = np.concatenate([[z0 - FALDA], zs, [zc + FALDA]])
        hunde = lambda z, z0=z0, zc=zc: 0.0005 * ((z < z0 - 1e-6) | (z > zc + 1e-6))
        ext.rejilla(
            lambda u, z: pone(
                u, dist + comba(u, np.clip(z, z0, zc)) - hendido(z) - hunde(z), z
            ),
            tramo(-ao_, ao_, 16),
            zf,
            lambda u, z: (u * 100 + med * 100 + du, z * 100 + H * 50),
            p,
            st=lambda u, z, z0=z0, zc=zc, m_=ao_: (
                (u + m_) / (2 * m_),
                np.clip((z - z0) / (zc - z0), 0, 1),
            ),
            ao=lambda u, z, zc=zc: doblez(np.maximum(zc - z, 0)),
        )
        # arista redonda superior (de fuera hacia dentro)
        pr = at.pide(ancho, 0.62, DENS * dens, 4)
        r = M - 0.00022
        ext.rejilla(
            lambda u, q: pone(u, dist - M + r * np.cos(q), zc + r * np.sin(q)),
            tramo(-(med - 0.0012), med - 0.0012, 8),
            tramo(0, math.pi, 8),
            lambda u, q: (u * 100 + med * 100 + du, H * 100 + q * M * 100),
            pr,
        )
        # cara interior
        pi_ = at.pide(ancho, H * 100, DENS * 0.8)
        zi = np.concatenate(
            [tramo(-H / 2 + T, zc - 0.012, 8)[:-1], tramo(zc - 0.012, zc, 6)]
        )
        inte.rejilla(
            lambda u, z: pone(u, dist - T + comba(u, z) * 0.6 + hendido(z) * 0.6, z),
            tramo(-ai_, ai_, 10),
            zi,
            lambda u, z: (u * 100 + med * 100 + du + 7.3, z * 100 + H * 50 + 11.1),
            pi_,
            voltea=True,
        )
        # canto vertical del tramo que sobresale sobre las paredes menores
        if zc > ZN + 0.001:
            for lado in (-1, 1):
                canto.rejilla(
                    lambda a, z: pone(
                        np.full_like(a, lado * (med - 0.0012)),
                        dist - T + 0.0003 + a * (T - 0.0006),
                        z,
                    ),
                    [0, 0.12, 0.5, 0.88, 1],
                    [ZN - 0.004, zc + M * 0.55],
                    lambda a, z: (a * T * 100, z * 100),
                    p,
                    st=lambda a, z, lado=lado: (
                        np.full_like(a, 0.5 + lado * 0.485),
                        np.full_like(a, 0.985),
                    ),
                    ao=lambda a, z: np.where((a > 0.05) & (a < 0.95), 0.5, 0.95),
                    voltea=lado < 0,
                )
    # esquinas verticales redondeadas
    esquinas = [
        (1, -1, -math.pi / 2, 45.0),
        (1, 1, 0.0, 70.0),
        (-1, 1, math.pi / 2, 115.0),
        (-1, -1, math.pi, 139.8),
    ]
    for sx, sy, a0, du in esquinas:
        p = at.pide(0.9, H * 100, DENS, 5)
        cx, cy = sx * (W / 2 - RO), sy * (D / 2 - RO)
        tope = ZN - 0.0016
        MED, zb = math.pi / 2, -H / 2 + RB

        def esquina(a, z, a0=a0, cx=cx, cy=cy):
            q = np.clip(a, 0, MED)
            sigue = (a - q) * RO
            r = RO - 0.00012 * (np.abs(sigue) > 1e-9) - 0.0005 * (z < zb - 1e-6)
            return (
                cx + r * np.cos(a0 + q) - np.sin(a0 + q) * sigue,
                cy + r * np.sin(a0 + q) + np.cos(a0 + q) * sigue,
                z,
            )

        ext.rejilla(
            esquina,
            np.concatenate([[-0.12], tramo(0, MED, 12), [MED + 0.12]]),
            np.concatenate([[zb - FALDA], tramo(zb, tope, 10)]),
            lambda a, z: (du + (a - math.pi / 4) * RO * 100, z * 100 + H * 50),
            p,
            st=lambda a, z: (
                np.clip(a / MED, 0, 1),
                np.clip((z - zb) / (tope - zb), 0, 1),
            ),
            ao=lambda a, z: 1
            - 0.32 * np.exp(-(((a / MED - 0.46) / 0.12) ** 2))
            + 0.15 * np.exp(-(((a / MED - 0.76) / 0.11) ** 2))
            + 0.06 * np.exp(-(((a / MED - 0.15) / 0.1) ** 2)),
        )
        ix, iy = sx * (W / 2 - T), sy * (D / 2 - T)
        canto.rejilla(
            lambda a, k: (
                cx + (RO * np.cos(a0 + a)) * k + (ix - cx) * (1 - k),
                cy + (RO * np.sin(a0 + a)) * k + (iy - cy) * (1 - k),
                np.full_like(a, tope),
            ),
            tramo(0, math.pi / 2, 6),
            [0, 0.15, 0.5, 0.85, 1],
            lambda a, k: (a, k),
            p,
            st=lambda a, k: (np.full_like(a, 0.5), np.full_like(a, 0.99)),
            ao=lambda a, k: np.where((k > 0.1) & (k < 0.9), 0.5, 0.9),
        )
    # borde inferior redondeado y base (dentro y fuera)
    rect = []
    for sx, sy, a0, du in esquinas:
        for a in tramo(0, math.pi / 2, 4):
            rect.append(
                (
                    sx * (W / 2 - RO),
                    sy * (D / 2 - RO),
                    math.cos(a0 + a),
                    math.sin(a0 + a),
                )
            )
    rect.append(rect[0])
    R = np.array(rect)
    pb = at.pide(100, 0.6, DENS, 4)
    idx = np.arange(len(R))
    ext.rejilla(
        lambda i, q: (
            R[i.astype(int), 0] + R[i.astype(int), 2] * (RO - RB + RB * np.sin(q)),
            R[i.astype(int), 1] + R[i.astype(int), 3] * (RO - RB + RB * np.sin(q)),
            -H / 2 + RB - RB * np.cos(q),
        ),
        idx,
        tramo(0, math.pi / 2, 5),
        lambda i, q: (i * 8.0, q * RB * 100),
        pb,
    )
    pf = at.pide(20, 11, DENS, 4)
    ext.rejilla(
        lambda x, y: (x, y, np.full_like(x, -H / 2)),
        tramo(-W / 2 + RB, W / 2 - RB, 2),
        tramo(-D / 2 + RB, D / 2 - RB, 2),
        lambda x, y: (x * 100, y * 100),
        pf,
        voltea=True,
    )
    pp = at.pide(W * 100, D * 100, DENS * 0.6)
    inte.rejilla(
        lambda x, y: (x, y, np.full_like(x, -H / 2 + T)),
        tramo(-W / 2 + T, W / 2 - T, 6),
        tramo(-D / 2 + T, D / 2 - T, 4),
        lambda x, y: (x * 100 + 3.7, y * 100 + 5.1),
        pp,
    )
    return [ext, inte, canto], parches


# ---------- solapas ----------
SOLAPAS = {  # nodo: (origen del eje, dirección u, dirección v cerrada, ancho, orden UV)
    "solapa_frente": ((0, -D / 2 + M, ZM), (1, 0, 0), (0, 1, 0), W - 0.0024, 0.0),
    "solapa_fondo": ((0, D / 2 - M, ZM), (-1, 0, 0), (0, -1, 0), W - 0.0024, 70.0),
    "solapa_izq": (
        (-W / 2 + M, 0, ZN),
        (0, -1, 0),
        (1, 0, 0),
        D - 2 * T - 0.0030,
        115.0,
    ),
    "solapa_der": ((W / 2 - M, 0, ZN), (0, 1, 0), (-1, 0, 0), D - 2 * T - 0.0030, 45.0),
}


def solapa(at, nodo, ancho, du, semilla):
    """Solapa en coordenadas locales: X a lo largo del eje, Y hacia el borde libre, Z hacia la cara exterior."""
    a, L = ancho / 2, LM
    mayor = ancho > 0.3
    r = np.random.default_rng(semilla)
    f1, f2, c1 = r.uniform(0, 6, 3)
    k_curva = 0.0011 if mayor else 0.0016

    def curva(u, v):  # el cartón nunca queda perfectamente plano
        q = suave(v / L)
        return k_curva * q * (
            0.5 + 0.5 * np.sin(u / a * 2.1 + f1)
        ) + 0.0006 * q * np.sin(u / a * 5 + f2) * (
            0.4 + 0.6 * np.sin(v / L * 3 + c1) ** 2
        )

    def hendido(v):
        return 0.0008 * np.exp(-(((v - 0.0050) / 0.0017) ** 2))

    ext, inte, canto = (
        Pieza(nodo + "_ext", nodo, "kraft"),
        Pieza(nodo + "_int", nodo, "kraft_int"),
        Pieza(nodo + "_canto", nodo, "canto", hornea=False),
    )
    us = tramo(-a, a, 22 if mayor else 14)
    vs = np.concatenate([tramo(0, 0.012, 10)[:-1], tramo(0.012, L, 9)])
    pe, pi_ = at.pide(ancho * 100, L * 100, DENS), at.pide(ancho * 100, L * 100, DENS)
    ext.rejilla(
        lambda u, v: (u, v, M + curva(u, v) - hendido(v)),
        us,
        vs,
        lambda u, v: (u * 100 + ancho * 50 + du, H * 100 + 0.6 + v * 100),
        pe,
        ao=lambda u, v: doblez(v),
    )
    inte.rejilla(
        lambda u, v: (u, v, -M + curva(u, v) + hendido(v) * 0.7),
        us,
        vs,
        lambda u, v: (u * 100 + ancho * 50 + du + 7.3, H * 100 + 11.7 + v * 100),
        pi_,
        voltea=True,
    )
    pr = at.pide(ancho * 100, 0.66, DENS, 4)
    ext.rejilla(
        lambda u, q: (u, -M * np.sin(q), -M * np.cos(q)),
        us,
        tramo(0, math.pi, 10),
        lambda u, q: (
            u * 100 + ancho * 50 + du,
            H * 100 + 0.6 - (math.pi - q) * M * 100,
        ),
        pr,
    )
    # cantos laterales: papel, hueco en sombra, papel
    for lado in (-1, 1):
        canto.rejilla(
            lambda k, v: (
                np.full_like(k, lado * a),
                v,
                -M + k * T + curva(np.full_like(k, lado * a), v),
            ),
            [0, 0.11, 0.13, 0.5, 0.87, 0.89, 1],
            tramo(0, L, 8),
            lambda k, v: (k * T * 100, v * 100),
            pe,
            st=lambda k, v, lado=lado: (np.full_like(k, 0.5 + lado * 0.492), v / L),
            ao=lambda k, v: np.where((k > 0.12) & (k < 0.88), 0.42, 0.97),
            voltea=lado < 0,
        )
    # borde libre: la onda del corrugado, modelada
    papel = lambda s: (lambda u, v: (0.5 + u / ancho, np.full_like(u, s)))
    uu = tramo(-a, a, 40)
    for z0, z1 in ((M - LINER, M), (-M, -M + LINER)):
        canto.rejilla(
            lambda u, z: (u, np.full_like(u, L), z + curva(u, np.full_like(u, L))),
            uu,
            [z0, z1],
            lambda u, z: (u * 100, z * 100),
            pe,
            st=papel(0.985),
            ao=0.98,
            voltea=True,
        )
    canto.rejilla(
        lambda u, z: (u, np.full_like(u, L - 0.0065), z + curva(u, np.full_like(u, L))),
        uu,
        [-M + LINER, M - LINER],
        lambda u, z: (u * 100, z * 100),
        pe,
        st=papel(0.985),
        ao=0.16,
        voltea=True,
    )
    for z, vol in (
        (M - LINER, True),
        (-M + LINER, False),
    ):  # reverso de los papeles junto al borde
        canto.rejilla(
            lambda u, v: (u, v, z + curva(u, v)),
            uu,
            [L - 0.0065, L],
            lambda u, v: (u * 100, v * 100),
            pe,
            st=papel(0.985),
            ao=lambda u, v: np.where(v > L - 0.001, 0.75, 0.2),
            voltea=vol,
        )
    nper = round(ancho / ONDA)
    uo = tramo(-a, a, nper * 10)
    A = M - LINER - 0.00016
    onda = lambda u: A * np.sin((u + a) / ancho * nper * 2 * math.pi)
    g = 0.00017
    for s, vol in ((g, False), (-g, True)):
        canto.rejilla(
            lambda u, v: (u, v, onda(u) + s + curva(u, v)),
            uo,
            [L - 0.0065, L - 0.0002],
            lambda u, v: (u * 100, v * 100),
            pe,
            st=papel(0.985),
            ao=lambda u, v: np.where(v > L - 0.001, 0.8, 0.22),
            voltea=vol,
        )
    canto.rejilla(
        lambda u, k: (
            u,
            np.full_like(u, L - 0.0002),
            onda(u) + k + curva(u, np.full_like(u, L)),
        ),
        uo,
        [-g, g],
        lambda u, k: (u * 100, k * 100),
        pe,
        st=papel(0.985),
        ao=0.92,
        voltea=True,
    )
    piezas = [ext, inte, canto]
    if mayor:  # media cinta de empaque, pegada junto a la costura
        cinta = Pieza("cinta_" + nodo.split("_")[1], nodo, "cinta", hornea=False)
        an = 0.0245
        arruga = (
            lambda u, v: 0.00016
            + 0.00007 * np.sin(u * 310 + f1) * np.sin((v - L) * 420 + f2)
            + 0.00006 * np.sin(u * 97 + c1)
        )
        cinta.rejilla(
            lambda u, v: (u, v, M + curva(u, v) + arruga(u, v)),
            tramo(-a, a, 90),
            tramo(L - an, L + 0.0002, 6),
            lambda u, v: (u * 100 + a * 100, (v - L) * 100),
            pe,
            st=lambda u, v: (0.5 + u / ancho, v / (L + 0.0003)),
        )
        piezas.append(cinta)
    return piezas


# ---------- contenido ----------
# Reparto del interior (cm, origen en la esquina delantera izquierda): x, y, ancho, fondo, altura, logo, cartón
PAQUETES = [
    (0.0, 0.0, 16.2, 8.2, 11.8, "harinera", "blanco"),
    (16.2, 0.0, 12.4, 8.2, 13.6, "alpina", "blanco"),
    (28.6, 0.0, 15.5, 8.2, 12.4, "alicorp", "kraft"),
    (0.0, 8.2, 13.4, 7.9, 13.2, "nestle", "blanco"),
    (13.4, 8.2, 17.0, 7.9, 12.0, "purina", "kraft"),
    (30.4, 8.2, 13.7, 7.9, 13.4, "colgate", "blanco"),
    (0.0, 16.1, 14.2, 7.9, 12.6, "levapan", "kraft"),
    (14.2, 16.1, 14.4, 7.9, 13.8, "softys", "blanco"),
    (28.6, 16.1, 15.5, 7.9, 12.2, "incauca", "blanco"),
]
HUNDIDO = 5.2  # cm entre el borde de la caja y la tapa más alta


def paquete(at, i, w, d, h, carton):
    """Cartón pequeño de aristas redondeadas. Origen en el centro de su base."""
    p = Pieza(f"paquete_{i + 1:02d}", f"paquete_{i + 1:02d}", "paquete_" + carton)
    b = np.array([w / 2, d / 2, h / 2])
    r = 0.0016
    arc = lambda m: np.concatenate(
        [
            [-m],
            -m + r * (1 - np.cos(tramo(0, math.pi / 2, 3)))[1:],
            (m - r * (1 - np.cos(tramo(0, math.pi / 2, 3))))[::-1][:-1],
            [m],
        ]
    )

    def redondea(P):
        q = np.clip(P, -(b - r), b - r)
        n = P - q
        l = np.linalg.norm(n, axis=1, keepdims=True)
        return q + np.where(l > 0, n / np.maximum(l, 1e-9) * r, 0)

    def cara(eje, signo, ue, ve, voltea, parche, uvs):
        def fn(u, v):
            P = np.zeros((len(u), 3))
            P[:, eje] = signo * b[eje]
            P[:, ue] = u
            P[:, ve] = v
            Q = redondea(P)
            Q[:, 2] += h / 2
            return Q[:, 0], Q[:, 1], Q[:, 2]

        p.rejilla(fn, arc(b[ue]), arc(b[ve]), uvs, parche, voltea=voltea)

    pt = at.pide(w * 100, d * 100, DENS * 0.85)
    cara(
        2, 1, 0, 1, False, pt, lambda u, v: (u / w + 0.5 + 100 * (i + 1), v / d + 0.5)
    )  # UV0 de la tapa: 0..1 + 100*(índice)
    for eje, s, ue, vol, an in (
        (1, -1, 0, False, w),
        (1, 1, 0, True, w),
        (0, 1, 1, False, d),
        (0, -1, 1, True, d),
    ):
        cara(
            eje,
            s,
            ue,
            2,
            vol,
            at.pide(an * 100, h * 100, DENS * 0.36),
            lambda u, v: (u * 100 - 60, v * 100 - 60),
        )
    return p


def suelo(at, lado=1.9):
    p = Pieza("suelo", "suelo", "suelo")
    pa = at.pide(100, 100, 1.6)
    p.rejilla(
        lambda x, y: (x, y, np.zeros_like(x)),
        tramo(-lado / 2, lado / 2, 2),
        tramo(-lado / 2, lado / 2, 2),
        lambda x, y: (x * 100, y * 100),
        pa,
    )
    return p


def construye():
    """Devuelve (piezas, nodos, atlas). Cada nodo: origen, base 3x3 (columnas u,v,w) y padre."""
    at = Atlas()
    piezas, _ = paredes(at)
    nodos = {"cuerpo": (np.zeros(3), np.eye(3))}
    for k, (nodo, (o, u, v, an, du)) in enumerate(SOLAPAS.items()):
        piezas += solapa(at, nodo, an, du, 31 + k)
        u, v = np.array(u, float), np.array(v, float)
        nodos[nodo] = (np.array(o, float), np.stack([u, v, np.cross(u, v)], 1))
    envases = []
    if CON_PRODUCTOS:
        from productos.envases import pide

        envases = pide(at)
        nodos |= {e.nombre: (np.zeros(3), np.eye(3)) for e in envases}
    else:
        x0, y0, g = -W / 2 + T + 0.0002, -D / 2 + T + 0.0002, 0.0018
        for i, (x, y, w, d, h, logo, carton) in enumerate(PAQUETES):
            w_, d_ = w / 100 - g, d / 100 - g
            piezas.append(paquete(at, i, w_, d_, h / 100, carton))
            nodos[f"paquete_{i + 1:02d}"] = (
                np.array(
                    [
                        x0 + (x + w / 2) / 100,
                        y0 + (y + d / 2) / 100,
                        H / 2 - (HUNDIDO + 13.8) / 100,
                    ]
                ),
                np.eye(3),
            )
    piezas.append(suelo(at))
    nodos["suelo"] = (np.array([0, 0, -H / 2 - 0.0004]), np.eye(3))
    at.empaca()
    mallas = [p.cierra(at) for p in piezas]
    if envases:
        from productos.envases import cierra

        mallas += cierra(envases, at)
    return mallas, nodos, at


if __name__ == "__main__":
    P, N, A = construye()
    print(
        "piezas",
        len(P),
        "nodos",
        len(N),
        "ocupación del atlas %.0f%%" % (100 * A.usado / A.lado),
    )
    print(
        "vértices", sum(len(p["v"]) for p in P), "cuadros", sum(len(p["f"]) for p in P)
    )
    for p in P:
        if not np.isfinite(p["v"]).all() or p["lm"].min() < 0 or p["lm"].max() > 1:
            print("REVISAR", p["nombre"])
