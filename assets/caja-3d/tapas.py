"""Imprime los logotipos de los aliados en las tapas de los nueve cartones.

Para cambiar un aliado: edita LOGOS y el nombre en PAQUETES (geometria.py).
"""

import numpy as np
from PIL import Image

import geometria
from rutas import NIEVE, PUBLICO, TEX, informa

LOGOS = {
    "alicorp": "alicorp.png",
    "alpina": "alpina.png",
    "harinera": "harinera-del-valle.png",
    "nestle": "nestle-alimentos.png",
    "purina": "nestle-purina.png",
    "colgate": "colgate-palmolive.png",
    "softys": "softys.png",
    "incauca": "incauca.png",
    "levapan": "levapan.png",
}

# Cada celda del atlas de 3 x 3; se dibuja al doble y se reduce
ANCHO, ALTO, DETALLE = 640, 360, 2


def lee_logo(nombre):
    """Logotipo recortado a su dibujo. Si trae fondo blanco, se vuelve tinta."""
    imagen = Image.open(NIEVE / "public" / "brands" / LOGOS[nombre]).convert("RGBA")
    pixeles = np.asarray(imagen).astype(float) / 255
    if (pixeles[..., 3] > 0.98).mean() > 0.97:
        alfa = 1 - pixeles[..., :3].min(-1)
        cubierto = alfa[..., None]
        color = np.where(
            cubierto > 1e-3,
            (pixeles[..., :3] - (1 - cubierto)) / np.maximum(cubierto, 1e-3),
            0,
        )
        tinta = np.clip(np.dstack([color, alfa]), 0, 1) * 255
        imagen = Image.fromarray(tinta.round().astype(np.uint8), "RGBA")
    dibujo = ((np.asarray(imagen)[..., 3] > 12) * 255).astype(np.uint8)
    return imagen.crop(Image.fromarray(dibujo).getbbox())


def imprime_tapa(nombre, proporcion):
    """Logotipo centrado en una tapa y estirado a la celda del atlas."""
    logo = lee_logo(nombre)
    ancho, alto = int(ALTO * DETALLE * proporcion), ALTO * DETALLE
    ocupa = 0.74 if logo.width / logo.height > 2.2 else 0.62
    escala = min(ancho * ocupa / logo.width, alto * 0.60 / logo.height)
    medida = [max(1, round(lado * escala)) for lado in logo.size]
    logo = logo.resize(medida, Image.LANCZOS)
    tapa = Image.new("RGBA", (ancho, alto), (0, 0, 0, 0))
    tapa.alpha_composite(logo, ((ancho - logo.width) // 2, (alto - logo.height) // 2))
    return tapa.resize((ANCHO, ALTO), Image.LANCZOS)


atlas = Image.new("RGBA", (ANCHO * 3, ALTO * 3), (255, 255, 255, 0))
for i, (_, _, ancho, fondo, _, nombre, _) in enumerate(geometria.PAQUETES):
    lugar = ((i % 3) * ANCHO, (2 - i // 3) * ALTO)
    atlas.paste(imprime_tapa(nombre, ancho / fondo), lugar)

atlas.save(TEX / "tapas.png")  # la usa Blender
atlas.save(PUBLICO / "tapas.webp", quality=78, method=6)
informa(PUBLICO / "tapas.webp")
