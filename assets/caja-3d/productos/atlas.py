"""Junta las gráficas de los nueve envases en una sola imagen.

Las gráficas están en `graficas/`. Cada una va a su tamaño, sin estirarla. Las caras que no aparecen en
las piezas publicitarias llevan el color liso del borde: no se inventa nada.
"""

import json

import cv2
import numpy as np

from rutas import AQUI, PUBLICO, SALIDA, TEX, informa

MARGEN = 6  # píxeles que se repiten alrededor de cada gráfica
FUENTES = AQUI / "productos" / "graficas"


def lee(nombre):
    return cv2.imread(str(FUENTES / f"{nombre}.png"))


def tira(franja, eje, suaviza):
    """Color de un borde, sin textos: se promedia a lo ancho y se suaviza a lo largo."""
    color = np.median(franja, eje, keepdims=True).astype(np.float32)
    nucleo = (0, 0)
    color = cv2.GaussianBlur(color, nucleo, suaviza, borderType=cv2.BORDER_REPLICATE)
    return np.repeat(color, 8, eje).astype(np.uint8)


def carton(nombre, recorte=np.s_[:, :]):
    """El frente de una caja y sus otras caras en el color de cada borde."""
    f = lee(nombre)[recorte]
    return {
        nombre: f,
        f"{nombre}_arriba": tira(f[1:7], 0, 6),
        f"{nombre}_abajo": tira(f[-6:-1], 0, 6),
        f"{nombre}_izquierda": tira(f[:, 2:8], 1, 1.2),
        f"{nombre}_derecha": tira(f[:, -8:-2], 1, 1.2),
    }


def graficas():
    """Todas las gráficas, en BGR."""
    leche, botella = lee("leche"), lee("electrolit")
    alto, ancho = leche.shape[:2]
    orilla = leche[:, round(0.075 * ancho) : round(0.095 * ancho)]
    muestra = lambda *bgr: np.full((8, 8, 3), bgr, np.uint8)
    return {
        "leche": leche,
        "leche_atras": tira(orilla, 1, 0.9),
        **{n: lee(n) for n in ("milo", "klim", "dogchow", "felix")},
        "electrolit": botella[70:],
        "tapa": muestra(205, 78, 4),
        "blanco": muestra(246, 246, 246),
        **carton("colgate"),
        **carton("protex", np.s_[4:-3, 5:-5]),
        "bonyurt": lee("bonyurt"),
        "bonyurt_cupula": lee("bonyurt-cupula"),
        "bonyurt_aro": lee("bonyurt-aro"),
        "bonyurt_tapa": lee("bonyurt-tapa"),
    }


def reparte(tamanos, ancho):
    """Acomoda rectángulos de mayor a menor en el hueco más bajo; devuelve su lugar y el alto usado."""
    cielo = np.zeros(ancho, int)
    lugar = {}
    for n in sorted(tamanos, key=lambda k: (-tamanos[k][1], -tamanos[k][0])):
        w, h = (lado + 2 * MARGEN for lado in tamanos[n])
        if w > ancho:
            return None, 10**9
        topes = np.lib.stride_tricks.sliding_window_view(cielo, w).max(1)
        x = int(topes.argmin())
        y = int(topes[x])
        cielo[x : x + w] = y + h
        lugar[n] = (x + MARGEN, y + MARGEN, *tamanos[n])
    return lugar, int(cielo.max())


def arma():
    """Devuelve la imagen completa y el lugar de cada gráfica, en píxeles."""
    piezas = graficas()
    tamanos = {n: im.shape[1::-1] for n, im in piezas.items()}
    ancho = min(
        range(1024, 1601, 8), key=lambda a: a * max(reparte(tamanos, a)[1], 900)
    )
    lugar, alto = reparte(tamanos, ancho)
    alto += -alto % 4
    todo = np.full((alto, ancho, 3), 128, np.uint8)
    for n, (x, y, w, h) in lugar.items():
        borde = cv2.copyMakeBorder(piezas[n], *[MARGEN] * 4, cv2.BORDER_REPLICATE)
        zona = np.s_[y - MARGEN : y + h + MARGEN, x - MARGEN : x + w + MARGEN]
        todo[zona] = borde
    return todo, lugar


if __name__ == "__main__":
    imagen, lugar = arma()
    cv2.imwrite(str(TEX / "etiquetas.png"), imagen)
    medida = imagen.shape[1::-1]
    datos = {"medida": medida, "lugar": lugar}
    (SALIDA / "etiquetas.json").write_text(json.dumps(datos), encoding="utf-8")
    webp = cv2.imencode(".webp", imagen, [cv2.IMWRITE_WEBP_QUALITY, 84])[1]
    (PUBLICO / "etiquetas.webp").write_bytes(webp.tobytes())
    print("atlas", *medida)
    informa(PUBLICO / "etiquetas.webp")
