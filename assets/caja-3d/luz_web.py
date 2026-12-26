"""Une la luz horneada de cada momento en un solo atlas para la web.

Limpia los bordes, suaviza dentro de cada parche y codifica en sRGB. Escribe
luz.webp y luz.json, que dice dónde está cada momento y dónde va el logotipo.
"""

import json

import cv2
import numpy as np

import geometria
from rutas import PUBLICO, SALIDA, informa

MAXIMO = 1.7  # luz que equivale a blanco en el atlas
COLUMNAS = 4
LADO = geometria.LADO

_, _, atlas = geometria.construye()
alto = atlas.usado
coreografia = json.loads((SALIDA / "coreografia.json").read_text(encoding="utf-8"))
archivos = [SALIDA / f"luz-{k:02d}.npy" for k in range(len(coreografia["luces"]))]
faltan = [archivo.name for archivo in archivos if not archivo.exists()]
if faltan:
    raise SystemExit(f"Falta hornear: {', '.join(faltan)}")
filas = -(-len(archivos) // COLUMNAS)
PARCHE_SUELO = len(atlas.p) - 1


def limpia(parche, radio):
    """Quita granos y suaviza sin mezclar con los parches vecinos."""
    dentro = parche[1:-1, 1:-1]
    dentro = np.stack([cv2.medianBlur(dentro[..., c], 3) for c in range(3)], -1)
    dentro = cv2.GaussianBlur(dentro, (0, 0), radio, borderType=cv2.BORDER_REPLICATE)
    return cv2.copyMakeBorder(dentro, 1, 1, 1, 1, cv2.BORDER_REPLICATE)


def agranda(parche, margen):
    return cv2.copyMakeBorder(
        parche, margen, margen, margen, margen, cv2.BORDER_REPLICATE
    )


total = np.zeros((filas * alto, COLUMNAS * LADO, 3), np.float32)
celdas, suelo = [], None
for i, archivo in enumerate(archivos):
    luz = np.load(archivo).astype(np.float32)
    salida = np.zeros_like(luz)
    for j, (x, y, w, h) in atlas.r.items():
        parche = luz[y : y + h, x : x + w].copy()
        if min(w, h) > 12:
            parche = limpia(parche, 1.4 if j == PARCHE_SUELO else 1.0)
        m = atlas.m
        parche = agranda(parche, m)
        zona = np.s_[max(0, y - m) : y + h + m, max(0, x - m) : x + w + m]
        salida[zona] = parche[max(0, m - y) :, max(0, m - x) :]
        if j == PARCHE_SUELO and i == len(archivos) - 1:
            brillo = parche @ np.array([0.2126, 0.7152, 0.0722])
            suelo = float(np.percentile(brillo, 60))
    fila, columna = divmod(i, COLUMNAS)
    destino = np.s_[
        fila * alto : (fila + 1) * alto, columna * LADO : (columna + 1) * LADO
    ]
    total[destino] = salida[:alto][::-1]
    celdas.append([columna / COLUMNAS, fila / filas])

total = np.clip(total / MAXIMO, 0, 1)
total = np.where(total <= 0.0031308, total * 12.92, 1.055 * total ** (1 / 2.4) - 0.055)
imagen = (total * 255).round().astype(np.uint8)[..., ::-1]
datos = cv2.imencode(".webp", imagen, [cv2.IMWRITE_WEBP_QUALITY, 82])[1]
(PUBLICO / "luz.webp").write_bytes(datos.tobytes())
informa(PUBLICO / "luz.webp")

# En glTF, v' = 1 - v sobre LADO; el atlas solo guarda la altura usada.
corte = [1 / COLUMNAS, (LADO / alto) / filas]
desfase = (1 - LADO / alto) / filas
# Lugar del cuerno y del nombre en el frente, en centímetros: como se ven en la
# foto y con las proporciones del logotipo. La historia pasa de uno al otro.
arriba = geometria.H * 100
logo = {
    "foto": {
        "cuerno": [7.40, arriba - 16.43, 10.60, 10.10],
        "nombre": [19.57, arriba - 15.83, 14.46, 5.63],
    },
    "real": {
        "cuerno": [7.75, arriba - 17.0, 9.92, 11.0],
        "nombre": [19.60, arriba - 16.65, 13.60, 13.60 * 1067 / 2162],
    },
}
datos = {
    "max": MAXIMO,
    "suelo": suelo,
    "corte": corte,
    "celdas": [[columna, fila + desfase] for columna, fila in celdas],
    "logo": logo,
}
(PUBLICO / "luz.json").write_text(json.dumps(datos), encoding="utf-8")
informa(PUBLICO / "luz.json")
