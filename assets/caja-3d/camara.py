"""Resuelve desde dónde se tomó la foto: posición de la cámara y proporciones de la caja.

Ajusta un modelo de caja a las esquinas y aristas medidas a mano sobre la foto.
Solo hace falta si cambia la fotografía. Escribe camara.json.
"""

import json

import numpy as np
from scipy.optimize import least_squares

from rutas import AQUI

CENTRO = 627.0  # mitad del lado de la foto, en píxeles
ANCHO = 0.45  # ancho real de la caja, en metros; fija la escala
FOCAL = 3400  # la que mejor calza con la perspectiva de la foto

# Vértices: F/B frente o fondo, T/B arriba o abajo, L/R izquierda o derecha
ESQUINAS = {"FTL": (555.3, 677.0), "FTR": (930.2, 656.8), "BTL": (424.6, 671.5)}
ARISTAS = [
    ("FTL", "FBL", [(553.4, 692), (557.0, 860), (559.4, 927)]),
    ("BTL", "BBL", [(423.4, 690), (429.2, 882)]),
    ("FTR", "FBR", [(931.2, 700), (935.0, 860)]),
    ("FBL", "FBR", [(752, 956.6), (840, 949.0), (900, 942.2)]),
    ("BTL", "FTL", [(470, 672.9), (530, 675.6)]),
    ("FTL", "FTR", [(650, 671.9), (800, 664.1)]),
]


def vertices(ancho, fondo, alto):
    """Vértices de la caja centrada en el origen; el frente mira a -Y."""
    return {
        f"{f}{t}{l}": (x * ancho / 2, y * fondo / 2, z * alto / 2)
        for f, y in (("F", -1), ("B", 1))
        for t, z in (("T", 1), ("B", -1))
        for l, x in (("L", -1), ("R", 1))
    }


def rotacion(giro, inclina, alabeo):
    """La cámara mira hacia +Y y Z apunta arriba."""
    cy, sy = np.cos(giro), np.sin(giro)
    cp, sp = np.cos(inclina), np.sin(inclina)
    cr, sr = np.cos(alabeo), np.sin(alabeo)
    rz = np.array([[cy, -sy, 0], [sy, cy, 0], [0, 0, 1]])
    rx = np.array([[1, 0, 0], [0, cp, -sp], [0, sp, cp]])
    ry = np.array([[cr, 0, sr], [0, 1, 0], [-sr, 0, cr]])
    return ry @ rx @ rz


def proyecta(camara, punto):
    """Píxel de la foto en el que cae un punto de la caja."""
    giro, inclina, alabeo, tx, tz, distancia, focal = camara
    q = rotacion(giro, inclina, alabeo) @ np.array(punto, float)
    q = q + np.array([tx, distancia, tz])
    return np.array([CENTRO + focal * q[0] / q[1], CENTRO - focal * q[2] / q[1]])


def error(valores, focal):
    """Distancia, en píxeles, entre el modelo y lo medido."""
    *camara, alto, fondo = valores
    camara = (*camara, focal)
    caja = vertices(ANCHO, fondo, alto)
    faltas = []
    for nombre, medido in ESQUINAS.items():
        faltas += list(proyecta(camara, caja[nombre]) - np.array(medido))
    for a, b, puntos in ARISTAS:
        pa, pb = proyecta(camara, caja[a]), proyecta(camara, caja[b])
        normal = np.array([-(pb - pa)[1], (pb - pa)[0]])
        normal /= np.linalg.norm(normal)
        faltas += [float((np.array(p) - pa) @ normal) for p in puntos]
    return np.array(faltas)


def resuelve(focal):
    """Mejor cámara para una focal, probando varios fondos de partida."""
    escala = [0.1, 0.05, 0.05, 0.05, 0.05, 1, 0.1, 0.1]
    mejor = None
    for fondo in (0.2, 0.3, 0.4):
        inicio = [0.4, 0.03, 0.02, 0.02, -0.1, focal * 0.45 / 374, 0.31, fondo]
        ajuste = least_squares(
            lambda v: np.append(error(v, focal), (v[7] - 0.31) * 8),
            inicio,
            x_scale=escala,
            max_nfev=400,
        )
        falla = float(np.sqrt((error(ajuste.x, focal) ** 2).mean()))
        if mejor is None or falla < mejor[0]:
            mejor = (falla, ajuste.x)
    return mejor


if __name__ == "__main__":
    for focal in (1800, 2200, 2600, 3000, 3400, 3800, 4400, 5200):
        falla, x = resuelve(focal)
        print(
            f"focal {focal}: error {falla:.2f} px, giro {np.degrees(x[0]):.1f}°,"
            f" distancia {x[5]:.2f} m, alto {x[6] * 100:.1f} cm,"
            f" fondo {x[7] * 100:.1f} cm"
        )
        if focal == FOCAL:
            nombres = "giro inclina alabeo tx tz distancia alto fondo".split()
            datos = {"focal": focal, **dict(zip(nombres, map(float, x)))}
            texto = json.dumps(datos, indent=2) + "\n"
            (AQUI / "camara.json").write_text(texto, encoding="utf-8")
