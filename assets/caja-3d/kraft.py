"""Textura repetible de cartón kraft: nube de formación, fibras y motas.

El azar lleva semilla fija, así que siempre sale la misma textura.
"""

import cv2
import numpy as np

from rutas import PUBLICO, TEX, informa

N = 1536  # lado en píxeles
CM = 30.0  # lado en centímetros
PPC = N / CM
MARGEN = 128
azar = np.random.default_rng(11)
eje = np.fft.fftfreq(N) * N
FRECUENCIA = np.hypot(*np.meshgrid(eje, eje)).astype(np.float32)


def ruido(desde, hasta, caida=0.0):
    """Ruido repetible entre dos frecuencias, con desviación 1."""
    base = azar.standard_normal((N, N)).astype(np.float32)
    banda = (FRECUENCIA >= desde) & (FRECUENCIA <= hasta)
    peso = banda * np.where(FRECUENCIA > 0, FRECUENCIA, 1) ** caida
    z = np.fft.ifft2(np.fft.fft2(base) * peso).real
    return (z / z.std()).astype(np.float32)


def fibras(cantidad, corta, larga, angulo, desvio, ondula, lotes=28, grosor=1):
    """Fibras curvas dibujadas una a una; las que salen por un borde entran por el otro."""
    lado = N + 2 * MARGEN
    suma = np.zeros((lado, lado), np.float32)
    n = cantidad // lotes
    s = np.linspace(0, 1, 10)[None]
    for i in range(lotes):
        x, y = azar.uniform(MARGEN, MARGEN + N, (2, n, 1))
        largo = azar.uniform(corta, larga, (n, 1)) * PPC / 10
        a = (
            azar.normal(angulo, desvio, (n, 1))
            + azar.normal(0, ondula, (n, 1)) * s
            + azar.normal(0, ondula * 0.7, (n, 1)) * np.sin(s * 6)
        )
        puntos = np.stack(
            [
                x + np.cumsum(np.cos(a), 1) * largo / 10,
                y + np.cumsum(np.sin(a), 1) * largo / 10,
            ],
            -1,
        )
        lote = np.zeros(suma.shape, np.uint8)
        trazos = list(np.int32(puntos * 16))
        cv2.polylines(lote, trazos, False, 255, grosor, cv2.LINE_AA, 4)
        fuerza = azar.uniform(0.35, 1) * (1 if i % 5 in (0, 2, 3) else -1)
        suma += lote.astype(np.float32) / 255 * fuerza
    for i in (0, 1):
        suma = np.moveaxis(suma, i, 0)
        suma[N : N + MARGEN] += suma[:MARGEN]
        suma[MARGEN : 2 * MARGEN] += suma[N + MARGEN :]
        suma = np.moveaxis(suma[MARGEN : N + MARGEN], 0, i)
    return suma


def suaviza(imagen, radio):
    return cv2.GaussianBlur(imagen, (0, 0), radio)


nube = ruido(1, 9, -0.7) * 0.6 + ruido(9, 46, -0.8) * 0.5
grano = suaviza(ruido(120, 760), 0.6)
grano /= grano.std()
finas = suaviza(fibras(42000, 1.2, 5, 0, 0.8, 0.9), 0.55)
gruesas = suaviza(fibras(7000, 3.5, 11, 0, 0.6, 0.8, 20, 2), 0.8)
finas /= finas.std()
gruesas /= gruesas.std()

motas = np.zeros((N, N), np.float32)
for x, y, a, b, giro, tono in zip(
    azar.integers(0, N, 620),
    azar.integers(0, N, 620),
    azar.integers(1, 4, 620),
    azar.integers(1, 2, 620),
    azar.uniform(0, 180, 620),
    azar.choice([-1, -1, -0.7, 0.8], 620),
):
    centro, ejes = (int(x), int(y)), (int(a), int(b))
    cv2.ellipse(motas, centro, ejes, float(giro), 0, 360, float(tono), -1, cv2.LINE_AA)
motas = suaviza(motas, 0.7)

tono = (
    0.022 * nube
    + 0.020 * np.clip(finas, -3, 3)
    + 0.017 * np.clip(gruesas, -2.5, 3)
    + 0.013 * grano
    + 0.13 * motas
)

# Para Blender: color y relieve
relieve = 0.5 * finas + 0.55 * gruesas + 0.3 * grano + 0.35 * nube
relieve = np.clip((relieve + 4) / 8, 0, 1)
cv2.imwrite(str(TEX / "kraft-relieve.png"), (relieve * 65535).astype(np.uint16))


def a_lineal(c):
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def a_srgb(c):
    curva = 1.055 * np.clip(c, 1e-6, 1) ** (1 / 2.4) - 0.055
    return np.where(c <= 0.0031308, c * 12.92, curva)


base = a_lineal(np.array([199, 149, 111]) / 255)
color = a_srgb(base[None, None] * (1 + tono[..., None] * np.array([1, 1.1, 1.25])))
color = (np.clip(color, 0, 1) * 255).round().astype(np.uint8)[..., ::-1]
cv2.imwrite(str(TEX / "kraft-color.png"), color)

# Para la web: solo el tono, en gris
gris = (np.clip(0.5 + tono.astype(np.float32) * 2.4, 0, 1) * 255).astype(np.uint8)
gris = cv2.resize(gris, (1024, 1024), interpolation=cv2.INTER_AREA)
datos = cv2.imencode(".webp", gris, [cv2.IMWRITE_WEBP_QUALITY, 46])[1]
(PUBLICO / "kraft.webp").write_bytes(datos.tobytes())
informa(PUBLICO / "kraft.webp")
