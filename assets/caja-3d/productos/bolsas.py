"""Las cinco bolsas del surtido: python -m productos.bolsas [nombre ...]

Las medidas salen de las fichas de cada producto y de sus proporciones en la
pieza publicitaria; el volumen es el del contenido. Quedan en `out/bolsas/`.
"""

import sys
import time

import numpy as np

from productos.pelicula import Bolsa, Tubo
from rutas import AQUI

DESTINO = AQUI / "out" / "bolsas"


def leche():
    b = Bolsa(
        0.154,
        0.246,
        sello=(0.010, 0.010, 0),
        volumen=930e-6,
        caida=1.0,
        doblez=2e-8,
        arruga=6e-4,
        semilla=1,
    )
    return b.resuelve((24, 38, 160), (48, 76, 120), (96, 152, 80))


def klim():
    b = Bolsa(
        0.0945,
        0.170,
        sello=(0.0135, 0.0125, 0),
        volumen=175e-6,
        caida=1.4,
        doblez=1.2e-8,
        arruga=4e-4,
        semilla=5,
    )
    return b.resuelve((24, 42, 160), (48, 84, 110), (92, 164, 70))


def felix():
    b = Bolsa(
        0.096,
        0.140,
        sello=(0.0085, 0.0075, 0.0065),
        volumen=88e-6,
        caida=0.8,
        doblez=1.2e-8,
        arruga=4e-4,
        semilla=9,
    )
    return b.resuelve((24, 34, 160), (48, 68, 110), (92, 134, 70))


def contorno(ancho, fondo, c):
    """Rectángulo recorrido desde el centro de atrás hacia la izquierda; el frente queda en c = 0,5."""
    vuelta = 2 * (ancho + fondo)
    u = (c * vuelta) % vuelta
    a, b = ancho / 2, ancho / 2 + fondo
    lados = [u < a, u < b, u < b + ancho, u < b + ancho + fondo]
    x = np.select(lados, [-u, -a, u - b - a, a], a - (u - b - ancho - fondo))
    y = np.select(
        lados,
        [fondo / 2, fondo / 2 - (u - a), -fondo / 2, -fondo / 2 + (u - b - ancho)],
        fondo / 2,
    )
    return x, y


def dogchow():
    """Fuelles a los lados: el sello de arriba los pliega hacia adentro."""
    ancho, fondo, alto, sello = 0.127, 0.070, 0.235, 0.014

    def forma(c, t):
        x, y = contorno(ancho, fondo, c)
        k = np.clip((alto - sello - t) / (fondo * 0.62), 0, 1)
        k = k * k * (3 - 2 * k)
        lado = np.abs(x) >= ancho / 2 - 1e-9
        pliegue = (fondo / 2 - np.abs(y)) * lado
        grosor = np.where(lado, 0.0002, 0.0006)
        return np.stack(
            [
                x - np.sign(x) * pliegue * (1 - k) * 0.98,
                np.sign(y) * grosor * (1 - k) + y * k,
                t,
            ],
            -1,
        )

    def fija(c, t):
        return (t > alto - sello - 1e-9) | (t < 1e-9)

    b = Tubo(
        2 * (ancho + fondo),
        alto,
        forma,
        fija,
        volumen=1180e-6,
        caida=0.8,
        doblez=1.5e-8,
        arruga=3e-4,
        semilla=3,
    )
    return b.resuelve((56, 34, 160), (112, 68, 110), (224, 136, 60))


def milo():
    """Frente y espalda sellados a los lados; el fuelle de abajo la mantiene abierta."""
    ancho, alto, fondo, sello = 0.148, 0.246, 0.064, 0.036

    def forma(c, t):
        a = (c - 0.5) * 4
        frente = np.abs(a) <= 1
        x = np.where(frente, a, np.sign(a) * (2 - np.abs(a))) * ancho / 2
        k = 1 - np.clip(t / (alto - sello), 0, 1) ** 1.6
        centro = 1 - (2 * x / ancho) ** 2
        panza = fondo / 2 * k * centro.clip(0) ** 0.8
        return np.stack(
            [
                x * (1 - 0.03 * k),
                np.where(frente, -1, 1) * (panza + 1e-4),
                t - 0.009 * centro * np.clip(1 - t / 0.05, 0, 1),
            ],
            -1,
        )

    def fija(c, t):
        costado = np.abs(np.abs((c - 0.5) * 4) - 1) < 0.085
        return (t > alto - sello - 1e-9) | (t < 1e-9) | costado

    b = Tubo(
        2 * ancho,
        alto,
        forma,
        fija,
        volumen=760e-6,
        caida=1.2,
        doblez=1.5e-8,
        arruga=4e-4,
        semilla=3,
    )
    return b.resuelve((56, 46, 160), (112, 92, 110), (224, 184, 50))


BOLSAS = {f.__name__: f for f in (leche, klim, felix, dogchow, milo)}

if __name__ == "__main__":
    DESTINO.mkdir(parents=True, exist_ok=True)
    for nombre in sys.argv[1:] or BOLSAS:
        inicio = time.time()
        print(nombre, flush=True)
        np.savez(DESTINO / f"{nombre}.npz", **BOLSAS[nombre]().malla)
        print(f"  {time.time() - inicio:.0f} s")
