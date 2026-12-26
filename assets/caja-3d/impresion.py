"""Arte impreso en el cartón: cuerno, nombre y lema de La Nieve.

El cuerno es el del sitio; el nombre sale en vector del manual de marca.
"""

import numpy as np
import pymupdf
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from PIL import Image, ImageDraw, ImageFont

from rutas import MANUAL, NIEVE, PUBLICO, TEX, informa

LEMA = "Sirviendo Con Pasión"
TINTA = (88, 87, 86)

# Roboto Condensed del sitio, en el grosor del lema
letra = TTFont(NIEVE / "src/app/fonts/roboto-condensed-latin.woff2")
letra.flavor = None
if "fvar" in letra:
    letra = instantiateVariableFont(letra, {"wght": 430})
letra.save(TEX / "lema.ttf")

# Nombre: página 5 del manual, solo el recuadro del logotipo
pagina = pymupdf.open(MANUAL)[4]
recorte = pagina.get_pixmap(
    matrix=pymupdf.Matrix(5, 5), clip=pymupdf.Rect(604, 360, 1052, 540), alpha=True
)
pixeles = np.frombuffer(recorte.samples, np.uint8)
pixeles = pixeles.reshape(recorte.h, recorte.w, recorte.n).copy()
nombre = Image.fromarray(pixeles, "RGBA").split()[3]
nombre = nombre.crop(nombre.getbbox())
ancho, alto = nombre.size

# Lema: 70 % del ancho del nombre, alineado a la derecha como en el logotipo
fuente = ImageFont.truetype(TEX / "lema.ttf", 200)
caja = fuente.getbbox(LEMA)
tamano = round(200 * 0.70 * ancho / (caja[2] - caja[0]))
fuente = ImageFont.truetype(TEX / "lema.ttf", tamano)
caja = fuente.getbbox(LEMA)
sello = Image.new("L", (ancho, round(alto * 1.36)), 0)
sello.paste(nombre, (0, 0))
lugar = (ancho - caja[2] - round(ancho * 0.018), round(alto * 1.10) - caja[1])
ImageDraw.Draw(sello).text(lugar, LEMA, font=fuente, fill=255)
nombre = Image.new("RGBA", sello.size, (*TINTA, 0))
nombre.putalpha(sello)
nombre.save(TEX / "nombre.png")

cuerno = Image.open(NIEVE / "public/brand/cuerno-lanieve.webp").convert("RGBA")
cuerno.save(TEX / "cuerno.png")

# Atlas para la web: cuerno a la izquierda y nombre a la derecha
W, H = 1280, 568
atlas = Image.new("RGBA", (W, H), (*TINTA, 0))
cuerno = Image.open(TEX / "cuerno.png").resize((int(W * 0.4), H), Image.LANCZOS)
nombre = nombre.crop((0, 0, 2162, 1067))
nombre = nombre.resize((int(W * 0.58), int(H * 0.55)), Image.LANCZOS)
atlas.paste(cuerno, (0, 0))
atlas.paste(nombre, (round(W * 0.42), 0))
atlas.save(PUBLICO / "impresion.webp", quality=88, method=6)
informa(PUBLICO / "impresion.webp")
