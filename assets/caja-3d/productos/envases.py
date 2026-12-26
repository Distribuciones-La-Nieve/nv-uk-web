"""Los nueve envases como los usan Blender y la web. Solo numpy.

modelos.py los construye y los deja en `out/productos/envases.npz`. Aquí se les
da su gráfica (UV0, sobre la imagen que arma atlas.py) y su luz (UV1, en el mismo
atlas de la caja), con el mismo formato de las piezas de geometria.py.
"""

import json
import struct

import numpy as np

from rutas import SALIDA

ARCHIVO = SALIDA / "envases.npz"
# Texeles de luz por centímetro: lo que se ve de frente, lo de atrás y la tapa con estrías
NITIDA, SUAVE, FINA = 6.2, 1.8, 11.0
# Qué tan mate es cada envase, de 0 (espejo) a 1, en el orden en que salen de la caja
RUGOSO = {
    "dogchow": 0.3,
    "milo": 0.3,
    "leche": 0.3,
    "electrolit": 0.14,
    "klim": 0.28,
    "bonyurt": 0.2,
    "felix": 0.28,
    "protex": 0.3,
    "colgate": 0.32,
}


class Envase:
    """Rejillas de un producto. El origen queda en el centro de su base."""

    def __init__(self, nombre):
        self.nombre, self.partes = nombre, []

    def rejilla(self, P, uv, celda, dens=NITIDA, usa=None, grupo=None):
        """`P` y `uv` van por filas (de abajo arriba) y columnas; `usa` marca los cuadros que existen.

        `grupo` dice con qué otros nudos comparte normal un nudo en el mismo lugar.
        """
        filas, columnas = P.shape[:2]
        usa = np.ones((filas - 1, columnas - 1), bool) if usa is None else usa
        grupo = np.zeros((filas, columnas), int) if grupo is None else grupo
        self.partes.append(dict(P=P, uv=uv, celda=celda, dens=dens, usa=usa, g=grupo))

    def ajusta(self, factor):
        """Centra la base en el origen y pasa a metros."""
        todo = np.concatenate([p["P"].reshape(-1, 3) for p in self.partes])
        a, b = todo.min(0), todo.max(0)
        origen = np.array([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2]])
        for p in self.partes:
            p["P"] = (p["P"] - origen) * factor
        return self

    def pide(self, at):
        """Reserva en el atlas de luz un rectángulo del tamaño real de cada rejilla."""
        for p in self.partes:
            pasos_x = np.linalg.norm(np.diff(p["P"], axis=1), axis=-1).mean(0)
            pasos_y = np.linalg.norm(np.diff(p["P"], axis=0), axis=-1).mean(1)
            p["s"] = np.r_[0, np.cumsum(pasos_x)] / pasos_x.sum()
            p["t"] = np.r_[0, np.cumsum(pasos_y)] / pasos_y.sum()
            ancho, alto = pasos_x.sum() * 100, pasos_y.sum() * 100
            p["parche"] = at.pide(ancho, alto, float(p["dens"]))

    def cierra(self, at, lugar, medida):
        """Devuelve la malla con el mismo formato de las piezas de la caja, más sus normales."""
        v, f, uv, lm, g, n = [], [], [], [], [], 0
        for p in self.partes:
            filas, columnas = p["P"].shape[:2]
            v.append(p["P"].reshape(-1, 3))
            x, y, w, h = lugar[str(p["celda"])]
            a = p["uv"].reshape(-1, 2).clip(0, 1)
            # media muestra hacia adentro: la gráfica nunca toma color de su vecina
            u = (x + 0.5 + a[:, 0] * (w - 1)) / medida[0]
            uv.append(
                np.stack([u, 1 - (y + 0.5 + (1 - a[:, 1]) * (h - 1)) / medida[1]], -1)
            )
            S, T = np.meshgrid(p["s"], p["t"])
            lm.append(np.stack(at.uv(p["parche"], S.ravel(), T.ravel()), -1))
            i = np.arange(filas * columnas).reshape(filas, columnas) + n
            q = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1)
            f.append(q[p["usa"]])
            g.append(p["g"].ravel())
            n += filas * columnas
        v, f = np.concatenate(v), np.concatenate(f)
        return dict(
            nombre=self.nombre,
            nodo=self.nombre,
            material=f"etiqueta_{self.nombre}",
            hornea=True,
            v=v,
            f=f,
            uv=np.concatenate(uv),
            lm=np.concatenate(lm),
            ao=np.ones(len(v)),
            n=normales(v, f, np.concatenate(g)),
        )


def normales(v, f, grupo):
    """Normal de cada nudo, promediada entre los que están en el mismo lugar y grupo."""
    a, b, c, d = (v[f[:, k]] for k in range(4))
    cara = np.cross(c - a, d - b)
    _, k = np.unique(
        np.c_[np.round(v * 1e6), grupo].astype(np.int64), axis=0, return_inverse=True
    )
    k = k.ravel()
    suma = np.zeros((k.max() + 1, 3))
    for j in range(4):
        np.add.at(suma, k[f[:, j]], cara)
    largo = np.linalg.norm(suma, axis=1, keepdims=True)
    return (suma / np.maximum(largo, 1e-20))[k]


def guarda(envases):
    datos = {}
    for e in envases:
        for i, p in enumerate(e.partes):
            for k, a in p.items():
                datos[f"{e.nombre}/{i}/{k}"] = np.asarray(a)
    np.savez_compressed(ARCHIVO, **datos)


def carga():
    """Los envases que dejó modelos.py, en el orden de RUGOSO."""
    if not ARCHIVO.exists():
        raise SystemExit("Faltan los envases: python -m productos.modelos")
    envases = {n: Envase(n) for n in RUGOSO}
    with np.load(ARCHIVO) as datos:
        for clave in datos.files:
            nombre, i, k = clave.split("/")
            partes = envases[nombre].partes
            while len(partes) <= int(i):
                partes.append({})
            partes[int(i)][k] = datos[clave]
    return list(envases.values())


def pide(at):
    """Reserva la luz de todos los envases. Devuelve lo que `cierra` necesita."""
    envases = carga()
    for e in envases:
        e.pide(at)
    return envases


def cierra(envases, at):
    datos = json.loads((SALIDA / "etiquetas.json").read_text(encoding="utf-8"))
    return [e.cierra(at, datos["lugar"], datos["medida"]) for e in envases]


def exporta(mallas):
    """Mallas finas para glb.mjs, que las aligera: ejes de glTF (Y arriba) y UV desde arriba."""
    cabeza, cuerpo, n = [], [], 0
    for m in mallas:
        gira = lambda a: np.stack([a[:, 0], a[:, 2], -a[:, 1]], -1)
        tri = np.concatenate([m["f"][:, [0, 1, 2]], m["f"][:, [0, 2, 3]]])
        partes = dict(
            posicion=gira(m["v"]),
            normal=gira(m["n"]),
            uv=m["uv"] * [1, -1] + [0, 1],
            luz=m["lm"] * [1, -1] + [0, 1],
            indice=tri,
        )
        fila = {"nombre": m["nombre"], "rugoso": RUGOSO[m["nombre"]]}
        for k, a in partes.items():
            datos = a.astype("<u4" if k == "indice" else "<f4").tobytes()
            fila[k] = [n, a.size]
            cuerpo.append(datos)
            n += len(datos)
        cabeza.append(fila)
    texto = json.dumps(cabeza).encode()
    texto += b" " * (-len(texto) % 4)
    destino = SALIDA / "productos.bin"
    destino.write_bytes(struct.pack("<I", len(texto)) + texto + b"".join(cuerpo))
    print(destino.name, round(destino.stat().st_size / 1e6, 1), "MB")
