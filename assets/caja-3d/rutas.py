"""Carpetas y archivos que comparten los guiones de la caja."""

import os
from pathlib import Path

AQUI = Path(__file__).resolve().parent
PROYECTO = AQUI.parents[1]
NIEVE = PROYECTO / "apps" / "la-nieve"

# Fotografía de la portada y manual de marca
FOTO = PROYECTO / "assets" / "Cliente Nieve2.png"
MANUAL = PROYECTO / "assets" / "MANUAL DE MARCA NIEVE.pdf"

# Qué trae la caja: los nueve cartones con logotipos o, con CAJA=productos, los
# envases de los aliados. Cada versión se publica en su propia carpeta.
CON_PRODUCTOS = os.environ.get("CAJA") == "productos"

# Lo que publica el sitio
BASE_PUBLICA = NIEVE / "public" / "box-story"
PUBLICO = BASE_PUBLICA / "productos" if CON_PRODUCTOS else BASE_PUBLICA

# Archivos de trabajo: se regeneran y git no los guarda
TEX = AQUI / "tex"
SALIDA = AQUI / "out" / "productos" if CON_PRODUCTOS else AQUI / "out"

for carpeta in (TEX, SALIDA, PUBLICO):
    carpeta.mkdir(parents=True, exist_ok=True)


def informa(archivo):
    """Escribe el nombre y el peso de un archivo recién creado."""
    print(archivo.name, round(archivo.stat().st_size / 1024), "KB")
