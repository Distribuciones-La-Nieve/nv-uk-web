"""Envases rígidos, en centímetros: botella, tapa, cajas y vaso.

Cada forma devuelve rejillas (puntos y gráfica) de pie sobre el origen y con el
frente hacia -Y. La gráfica va de 0 a 1, con la v hacia arriba.
"""

import numpy as np
from scipy.interpolate import PchipInterpolator

# La botella se midió sobre su pieza publicitaria: 474 píxeles son 18 cm
PX = 18 / 474
PIE = 622  # fila de la pieza donde se apoya la botella


def superelipse(a, n, th):
    """Punto de un cuadrado redondeado de medio lado `a` en la dirección `th`."""
    c, s = np.cos(th), np.sin(th)
    r = (np.abs(c / a) ** n + np.abs(s / a) ** n) ** (-1 / n)
    return r * c, r * s


def angulos(nu):
    """Vuelta completa que empieza y termina atrás: el frente queda en el centro."""
    return -np.pi / 2 + np.linspace(-np.pi, np.pi, nu + 1)


# Perfil de la botella: fila de la pieza, medio ancho en píxeles y qué tan cuadrada es
PERFIL = np.array(
    [
        (214, 42.5, 2),
        (218.5, 43.5, 2),
        (220.5, 46.6, 2),
        (225.5, 47, 2),
        (228, 49.5, 2.2),
        (232, 57, 2.5),
        (239, 70.5, 3.0),
        (247, 81, 3.5),
        (257, 87, 3.9),
        (268, 89.6, 4.2),
        (284, 89.3, 4.3),
        (292, 87.4, 4.4),
        (299, 84.3, 4.5),
        (308, 84.7, 4.6),
        (315, 87.3, 4.7),
        (324, 89.3, 4.8),
        (335, 89.8, 4.8),
        (420, 89.8, 4.8),
        (492, 89.8, 4.8),
        (503, 89, 4.8),
        (512, 86.2, 4.8),
        (520, 84.6, 4.8),
        (537, 85.2, 4.8),
        (543, 88, 4.8),
        (550, 89.7, 4.8),
        (572, 89.7, 4.8),
        (600, 89, 4.8),
        (609, 87, 4.6),
        (616, 83, 4.4),
        (620.5, 77, 4.2),
        (622, 71, 4),
    ],
    float,
)


def botella(nu=112):
    """Cuerpo de la botella. El frente se proyecta desde adelante; los costados repiten el borde."""
    ancho, cuadrada = (PchipInterpolator(PERFIL[:, 0], PERFIL[:, k]) for k in (1, 2))
    filas = np.concatenate(
        [
            np.linspace(214, 262, 22),
            np.linspace(262, 340, 26),
            np.linspace(340, 490, 10),
            np.linspace(490, 560, 24),
            np.linspace(560, PIE, 14),
        ]
    )
    th, y = np.meshgrid(angulos(nu), np.unique(filas)[::-1])
    px, py = superelipse(ancho(y) * PX, cuadrada(y), th)
    u = ((px / PX + 90) / 180).clip(0.018, 0.982)
    return np.stack([px, py, (PIE - y) * PX], -1), np.stack(
        [u, 1 - (y - 148) / 474], -1
    )


def tapa(nu=192, estrias=32):
    """Aro blanco y tapa con estrías. Son de un solo color: la gráfica apunta al centro de su muestra."""
    th = angulos(nu)
    aro = np.array([(217.5, 47.3), (216.5, 48.6), (209.5, 49.4), (208.6, 48.6)])
    # fila, radio y qué tanto se marca la estría
    perfil = np.array(
        [
            (208.5, 48.0, 0),
            (208, 49.6, 0),
            (202.5, 49.4, 0),
            (200.5, 48.9, 0.25),
            (198.5, 48.7, 1),
            (182, 48.2, 1),
            (165.5, 47.7, 1),
            (161.5, 47.0, 0.9),
            (158.5, 45.6, 0.55),
            (156, 43.2, 0.2),
            (154.6, 40.2, 0),
            (154.0, 37, 0),
            (153.9, 34, 0),
            (154.6, 32.6, 0),
            (154.7, 20, 0),
            (154.7, 0.4, 0),
        ]
    )

    def gira(filas, radio):
        a, y = np.meshgrid(th, filas)
        r = radio(a) * PX
        return np.stack([r * np.cos(a), r * np.sin(a), (PIE - y) * PX], -1)

    surco = lambda a: np.exp(-(((((a * estrias / (2 * np.pi)) % 1) - 0.5) / 0.13) ** 2))
    return (
        gira(aro[:, 0], lambda a: aro[:, 1:2] + 0 * a),
        gira(perfil[:, 0], lambda a: perfil[:, 1:2] - 1.7 * surco(a) * perfil[:, 2:3]),
    )


def caja(w, h, d, bisel=0.06, nb=3):
    """Caja de cartoncillo de w × h × d, con las aristas apenas redondeadas. Una rejilla por cara."""
    q = np.linspace(0, np.pi / 2, nb + 1)
    x, y, z = np.eye(3)

    def cara(U, V, N, a, b, c):
        eje = lambda m: np.r_[
            -m + bisel - bisel * np.sin(q[::-1]), 0, m - bisel + bisel * np.sin(q)
        ]
        A, B = np.meshgrid(eje(a), eje(b))
        da = np.maximum(np.abs(A) - (a - bisel), 0)
        db = np.maximum(np.abs(B) - (b - bisel), 0)
        cae = bisel - np.sqrt(
            bisel**2 - np.minimum(np.hypot(da, db), bisel * 0.9999) ** 2
        )
        P = A[..., None] * U + B[..., None] * V + (c - cae)[..., None] * N
        return P + [0, 0, h / 2], np.stack([(A / a + 1) / 2, (B / b + 1) / 2], -1)

    a, b, c = w / 2, h / 2, d / 2
    return {
        "frente": cara(x, z, -y, a, b, c),
        "atras": cara(-x, z, y, a, b, c),
        "arriba": cara(x, y, z, a, c, b),
        "abajo": cara(x, -y, -z, a, c, b),
        "izquierda": cara(-y, z, -x, c, b, a),
        "derecha": cara(y, z, x, c, b, a),
    }


def vaso(nu=112):
    """Bon Yurt: base, etiqueta cónica, aro y cúpula, con la gráfica de cada parte entre 0 y 1."""
    th = np.linspace(-np.pi, np.pi, nu + 1)
    frente = np.radians(82)  # hasta dónde se ve la etiqueta en la pieza

    def torno(perfil, uv):
        p = np.array(perfil, float)
        a, k = np.meshgrid(th, np.arange(len(p)))
        r, z = p[k, 0], p[k, 1]
        P = np.stack([r * np.sin(a), -r * np.cos(a), z], -1)
        return P, np.stack(np.broadcast_arrays(*uv(a, r, z)), -1)

    def etiqueta(a, r, z):
        # Detrás se refleja lo que se ve de frente; nunca queda a la vista
        g = np.abs((a / frente + 1) / 2 % 2)
        u = np.where(g > 1, 2 - g, g).clip(0.01, 0.99)
        return u, np.interp(z, (0.42, 10.7), (0.004, 0.996))

    lado = lambda a, tope: (np.sin(a.clip(-np.pi / 2, np.pi / 2)) * tope + 1) / 2
    base = [(0, 0.12), (3.0, 0.12), (3.1, 0), (3.3, 0)]
    base += [(3.40, 0.06), (3.43, 0.16), (3.43, 0.38), (3.40, 0.42)]
    cuerpo = [(3.42 + 0.58 * k, 0.42 + 10.28 * k) for k in np.linspace(0, 1, 9)]
    aro = [(3.95, 10.62), (4.24, 10.66), (4.29, 10.72), (4.29, 11.05), (4.33, 11.1)]
    aro += [(4.39, 11.14), (4.41, 11.2), (4.41, 11.62), (4.38, 11.7), (4.3, 11.75)]
    aro += [(3.98, 11.77)]
    cupula = [(4.0, 11.76), (3.97, 12.1), (3.9, 12.8), (3.82, 13.6), (3.72, 14.4)]
    cupula += [(3.62, 15.05), (3.5, 15.45), (3.33, 15.75), (3.1, 15.98), (2.85, 16.1)]
    cupula += [(2.72, 16.13)]
    techo = [(2.72, 16.13), (2.62, 16.12), (2.52, 16.02), (2.42, 15.98), (1.6, 15.97)]
    techo += [(0.8, 15.96), (0.001, 15.96)]
    return {
        "blanco": torno(base, lambda a, r, z: (0 * a + 0.5, 0 * a + 0.5)),
        "cuerpo": torno(cuerpo, etiqueta),
        "aro": torno(
            aro,
            lambda a, r, z: (lado(a, 1), np.interp(z, (10.62, 11.77), (0.03, 0.97))),
        ),
        "cupula": torno(
            cupula,
            lambda a, r, z: (
                lado(a, 0.985),
                np.interp(z, (11.76, 16.13), (0.01, 0.99)),
            ),
        ),
        "tapa": torno(
            techo,
            lambda a, r, z: (
                0.5 + r / 2.72 * np.sin(a) * 0.47,
                0.5 - r / 2.72 * np.cos(a) * 0.47,
            ),
        ),
    }
