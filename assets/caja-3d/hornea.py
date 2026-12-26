"""Hornea la luz de cada momento de la historia con varios Blender a la vez.

Uso: python hornea.py [muestras] [procesos]      (96 y 3, si no se dice otra cosa)
La variable de entorno BLENDER indica dónde está el programa.

Cycles a veces se queda quieto al hornear: si un proceso deja de usar el
procesador, se relanza y sigue por la tanda en que iba.
"""

import json
import os
import subprocess
import sys
import time

import psutil

from rutas import AQUI, SALIDA

BLENDER = os.environ.get("BLENDER", "blender")
MUESTRAS = sys.argv[1] if len(sys.argv) > 1 else "96"
PROCESOS = int(sys.argv[2]) if len(sys.argv) > 2 else 3
HILOS = str(max(1, (os.cpu_count() or 4) // PROCESOS - 1))
# Sin esto, el Cycles de Windows busca una tarjeta compatible y puede trabarse
ENTORNO = {
    **os.environ,
    "ONEAPI_DEVICE_SELECTOR": "opencl:cpu",
    "ZE_ENABLE_ALT_DRIVERS": "ninguno.dll",
    "SYCL_CACHE_PERSISTENT": "0",
}
PRIORIDAD = getattr(subprocess, "BELOW_NORMAL_PRIORITY_CLASS", 0)

coreografia = json.loads((SALIDA / "coreografia.json").read_text(encoding="utf-8"))
MOMENTOS = range(len(coreografia["luces"]))


def lanza(grupo):
    """Abre un Blender con los momentos que le faltan a su grupo."""
    faltan = [k for k in grupo if not (SALIDA / f"luz-{k:02d}.npy").exists()]
    if not faltan:
        return None
    orden = [BLENDER, "-b", "--factory-startup", "-P", str(AQUI / "caja.py"), "--"]
    orden += ["hornea", "--muestras", MUESTRAS, "--hilos", HILOS]
    orden += ["--k", ",".join(map(str, faltan))]
    registro = open(SALIDA / f"hornea-{grupo[0]}.log", "w", encoding="utf-8")
    proceso = subprocess.Popen(
        orden,
        stdout=registro,
        stderr=subprocess.STDOUT,
        env=ENTORNO,
        creationflags=PRIORIDAD,
    )
    return {
        "proceso": proceso,
        "uso": psutil.Process(proceso.pid),
        "inicio": time.time(),
        "historial": [],
    }


def quieto(trabajo):
    """Cierto si en los últimos segundos casi no usó el procesador."""
    ahora = time.time()
    tiempos = trabajo["uso"].cpu_times()
    recientes = [m for m in trabajo["historial"] if m[0] > ahora - 13]
    trabajo["historial"] = [*recientes, (ahora, tiempos.user + tiempos.system)]
    usado = trabajo["historial"][-1][1] - trabajo["historial"][0][1]
    arranco = ahora - trabajo["inicio"] > 26 and len(trabajo["historial"]) > 6
    return arranco and usado < 6


grupos = [list(MOMENTOS)[i::PROCESOS] for i in range(PROCESOS)]
trabajos = [lanza(grupo) for grupo in grupos]
while any(trabajos):
    time.sleep(1.5)
    for i, trabajo in enumerate(trabajos):
        if not trabajo:
            continue
        if trabajo["proceso"].poll() is not None:
            print(time.strftime("%H:%M:%S"), "grupo", grupos[i], "terminó")
            trabajos[i] = lanza(grupos[i])
            continue
        try:
            detenido = quieto(trabajo)
        except psutil.Error:
            continue
        if detenido:
            trabajo["proceso"].kill()
            trabajo["proceso"].wait()
            print(time.strftime("%H:%M:%S"), "grupo", grupos[i], "se relanza")
            trabajos[i] = lanza(grupos[i])
