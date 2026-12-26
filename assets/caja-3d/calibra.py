"""Iguala el cartón del modelo al tono de la foto: color e intensidad de cada luz.

Solo hace falta si cambia la fotografía. Antes hay que sacar una imagen con cada
luz sola (ver README). Escribe pesos.json.
"""

import json
import sys

import cv2
import numpy as np
import OpenEXR
from scipy.optimize import lsq_linear

from rutas import AQUI, FOTO, SALIDA

LUCES = ["cenital", "frontal", "lateral", "trasera", "mundo"]
LADO = 1254  # lado de la foto, en píxeles
# Zonas del cartón sin manos ni logotipo, en píxeles de la foto
ZONAS = {
    "tapa": (640, 656, 800, 663),
    "frente alto": (600, 690, 900, 725),
    "frente izquierda": (575, 730, 615, 860),
    "frente derecha": (865, 700, 915, 830),
    "frente centro bajo": (740, 835, 890, 880),
    "lado alto": (440, 690, 540, 735),
    "lado medio": (440, 760, 540, 810),
    "lado bajo": (442, 830, 540, 880),
}
# Cuánto se resiste cada luz a alejarse de las demás
RIGIDEZ = float(sys.argv[1]) if len(sys.argv) > 1 else 0.35


def lee_exr(nombre):
    canales = OpenEXR.File(str(SALIDA / nombre)).channels()
    imagen = next(iter(canales.values())).pixels.astype(np.float32)
    return imagen[..., :3] / np.maximum(imagen[..., 3:4], 1e-3)


def a_srgb(c):
    curva = 1.055 * np.clip(c, 1e-6, 1) ** (1 / 2.4) - 0.055
    return np.where(c <= 0.0031308, c * 12.92, curva) * 255


solas = [lee_exr(f"solo-{luz}.exr") for luz in LUCES]
lado = solas[0].shape[0]
foto = cv2.imread(str(FOTO))[..., ::-1].astype(np.float32) / 255
foto = np.where(foto <= 0.04045, foto / 12.92, ((foto + 0.055) / 1.055) ** 2.4)
foto = cv2.resize(foto, (lado, lado), interpolation=cv2.INTER_AREA)

escala = lado / LADO
zonas = {
    nombre: np.s_[
        round(y0 * escala) : round(y1 * escala),
        round(x0 * escala) : round(x1 * escala),
    ]
    for nombre, (x0, y0, x1, y1) in ZONAS.items()
}
importa = [((x1 - x0) * (y1 - y0)) ** 0.25 for x0, y0, x1, y1 in ZONAS.values()]

pesos = []
for canal in range(3):
    aporte = np.array(
        [
            [k * sola[zona][..., canal].mean() for sola in solas]
            for k, zona in zip(importa, zonas.values())
        ]
    )
    meta = np.array(
        [k * foto[zona][..., canal].mean() for k, zona in zip(importa, zonas.values())]
    )
    medio = meta.sum() / aporte.sum()
    freno = np.eye(5) * RIGIDEZ * np.linalg.norm(aporte) / 5**0.5
    ajuste = lsq_linear(
        np.vstack([aporte, freno]),
        np.concatenate([meta, freno @ np.full(5, medio)]),
        bounds=(medio * 0.12, medio * 6),
    )
    pesos.append(ajuste.x)
pesos = np.array(pesos).T

datos = {luz: pesos[i].round(4).tolist() for i, luz in enumerate(LUCES)}
(AQUI / "pesos.json").write_text(json.dumps(datos, indent=2) + "\n", encoding="utf-8")

modelo = sum(sola * peso for sola, peso in zip(solas, pesos))
for nombre, zona in zonas.items():
    tonos = [a_srgb(i[zona].mean((0, 1))).round().astype(int) for i in (foto, modelo)]
    print(f"{nombre:20s} foto {tonos[0]}  modelo {tonos[1]}")
