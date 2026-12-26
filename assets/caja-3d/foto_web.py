"""Foto de la portada para la historia y, aparte, las manos que tapan la caja."""

import cv2
import numpy as np

from rutas import FOTO, PUBLICO, TEX, informa

foto = cv2.imread(str(FOTO))
alfa = cv2.imread(str(TEX / "mano-alfa.png"), 0)  # la crea manos.py
manos = np.dstack([foto, alfa])
manos[alfa == 0] = 0

for nombre, imagen in (("foto.webp", foto), ("manos.webp", manos)):
    datos = cv2.imencode(".webp", imagen, [cv2.IMWRITE_WEBP_QUALITY, 84])[1]
    (PUBLICO / nombre).write_bytes(datos.tobytes())
    informa(PUBLICO / nombre)
