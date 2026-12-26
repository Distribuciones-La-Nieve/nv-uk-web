"""Escena de la caja en Blender: modelo, materiales, luces y cámara de la foto.

Uso: blender -b --factory-startup -P caja.py -- <modo> [opciones]

  glb      modelo para la web, con UV0 (material) y UV1 (luz)
  hornea   luz difusa de cada momento, sin el color propio: --muestras 96 --k 0,1,2
  foto     cámara de la fotografía: --t 0 --px 627 --solo cenital --salida x.exr
  vista    cámara libre: --t 1 --giro 10 --alto 60 --dist 2.2 --mira 0,0,0.05
           --focal 50 --res 1200x800 --suelo
"""

import json
import math
import os
import sys
import time

import bpy
import numpy as np
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import geometria as G
from rutas import AQUI, CON_PRODUCTOS, SALIDA, TEX

args = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else ["foto"]
modo = args[0]
op = {}
i = 1
while i < len(args):
    k = args[i].lstrip("-")
    if i + 1 < len(args) and not (args[i + 1].startswith("--")):
        op[k] = args[i + 1]
        i += 2
    else:
        op[k] = "1"
        i += 1

AZUL = (39 / 255, 52 / 255, 138 / 255)
lin = lambda c: tuple(
    x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c
)

for _o in list(bpy.data.objects):
    bpy.data.objects.remove(
        _o, do_unlink=True
    )  # con --factory-startup basta con vaciar la escena
esc = bpy.context.scene
esc.render.engine = "CYCLES"
esc.cycles.device = "CPU"
esc.render.threads_mode = "AUTO" if op.get("hilos") == "0" else "FIXED"
esc.render.threads = max(1, int(op.get("hilos", 7)))
esc.view_settings.view_transform = "Standard"
esc.view_settings.look = "None"
esc.cycles.use_denoising = True
esc.cycles.denoiser = "OPENIMAGEDENOISE"
esc.cycles.max_bounces = 6
esc.cycles.diffuse_bounces = 5
esc.cycles.sample_clamp_indirect = 4
esc.render.use_persistent_data = (
    modo != "hornea"
)  # con datos persistentes, el segundo horneado se bloquea


# ---------- materiales ----------
def imagen(nombre, color=True):
    im = bpy.data.images.load(os.path.join(TEX, nombre), check_existing=True)
    im.colorspace_settings.name = "sRGB" if color else "Non-Color"
    return im


class Nodos:
    def __init__(self, nombre):
        self.mat = bpy.data.materials.new(nombre)
        self.mat.use_nodes = True
        self.t = self.mat.node_tree
        self.t.nodes.clear()
        self.sal = self.n("ShaderNodeOutputMaterial")

    def n(self, tipo, **kw):
        x = self.t.nodes.new(tipo)
        for k, v in kw.items():
            setattr(x, k, v)
        return x

    def une(self, a, b):
        self.t.links.new(a, b)

    def math(self, opn, a, b=None):
        x = self.n("ShaderNodeMath", operation=opn)
        for j, v in enumerate((a, b)):
            if v is None:
                continue
            if hasattr(v, "links"):
                self.une(v, x.inputs[j])
            else:
                x.inputs[j].default_value = v
        return x.outputs[0]

    def mezcla(self, tipo, f, a, b):
        x = self.n("ShaderNodeMix", data_type="RGBA", blend_type=tipo)
        for s, v in ((x.inputs[0], f), (x.inputs[6], a), (x.inputs[7], b)):
            if hasattr(v, "links"):
                self.une(v, s)
            else:
                s.default_value = (
                    v if not isinstance(v, tuple) or len(v) == 4 else (*v, 1)
                )
        return x.outputs[2]

    def uv(self, capa="UV0"):
        return self.n("ShaderNodeUVMap", uv_map=capa).outputs[0]

    def mapa(self, vec, esc_=(1, 1, 1), loc=(0, 0, 0)):
        m = self.n("ShaderNodeMapping")
        m.inputs["Scale"].default_value = esc_
        m.inputs["Location"].default_value = loc
        self.une(vec, m.inputs[0])
        return m.outputs[0]

    def tex(self, im, vec, ext="REPEAT"):
        x = self.n(
            "ShaderNodeTexImage",
            image=im,
            extension=ext,
            interpolation="Cubic" if ext == "REPEAT" else "Linear",
        )
        self.une(vec, x.inputs[0])
        return x


# Lugar del logo en el frente, en cm desde la esquina inferior izquierda (medido en la foto planchada): x0, y0, ancho, alto
ALTO = G.H * 100
LOGO_FOTO = {
    "cuerno": (7.40, ALTO - 16.43, 10.60, 10.10),
    "nombre": (19.57, ALTO - 15.83 - 0.0, 14.46, 5.63),
}
LOGO_REAL = {
    "cuerno": (7.75, ALTO - 17.0, 9.92, 11.0),
    "nombre": (19.60, ALTO - 16.65, 13.60, 13.60 * 1067 / 2162),
}


LIMPIO = (
    modo == "hornea"
)  # la luz se hornea sin tinta ni relieve: eso lo pone el material en la web


def kraft(nombre, interior=False, logo=None, canto=False):
    if LIMPIO:
        logo = None
    m = Nodos(nombre)
    uv = m.uv()
    base = m.tex(imagen("kraft-color.png"), m.mapa(uv, (1 / 30, 1 / 30, 1))).outputs[0]
    if interior:
        base = m.mezcla("MULTIPLY", 1.0, base, lin((0.985, 0.975, 0.965)))
    if logo:
        for k, (x, y, w, h) in logo.items():
            t = m.tex(
                imagen(k + ".png"),
                m.mapa(uv, (1 / w, 1 / h, 1), (-x / w, -y / h, 0)),
                "CLIP",
            )
            tinta = m.mezcla(
                "MULTIPLY", 1.0, base, m.mezcla("MIX", 0.16, t.outputs[0], (1, 1, 1))
            )
            tinta = m.mezcla("MIX", 0.72, tinta, t.outputs[0])
            base = m.mezcla("MIX", m.math("MULTIPLY", t.outputs[1], 0.95), base, tinta)
    if canto:
        a = m.n("ShaderNodeAttribute", attribute_name="ao")
        base = m.mezcla("MULTIPLY", 1.0, base, a.outputs[0])
    p = m.n("ShaderNodeBsdfPrincipled")
    m.une(base, p.inputs["Base Color"])
    p.inputs["Roughness"].default_value = 0.86
    p.inputs["Specular IOR Level"].default_value = 0.22
    if not canto and not LIMPIO:
        rel = m.tex(
            imagen("kraft-relieve.png", False), m.mapa(uv, (1 / 30, 1 / 30, 1))
        ).outputs[0]
        sep = m.n("ShaderNodeSeparateXYZ")
        m.une(uv, sep.inputs[0])
        onda = m.math("SINE", m.math("MULTIPLY", sep.outputs[0], 2 * math.pi / 0.79))
        b = m.n("ShaderNodeBump")
        b.inputs["Strength"].default_value = 1
        b.inputs["Distance"].default_value = 0.00011
        m.une(m.math("ADD", rel, m.math("MULTIPLY", onda, 0.24)), b.inputs["Height"])
        m.une(b.outputs[0], p.inputs["Normal"])
    m.une(p.outputs[0], m.sal.inputs[0])
    return m.mat


def cinta():
    m = Nodos("cinta")
    base = m.tex(
        imagen("kraft-color.png"), m.mapa(m.uv(), (1 / 30, 1 / 30, 1))
    ).outputs[0]
    p = m.n("ShaderNodeBsdfPrincipled")
    m.une(
        m.mezcla("MULTIPLY", 1.0, base, lin((0.955, 0.915, 0.86))),
        p.inputs["Base Color"],
    )
    p.inputs["Roughness"].default_value = 0.17
    p.inputs["Specular IOR Level"].default_value = 0.55
    ru = m.n("ShaderNodeTexNoise")
    ru.inputs["Scale"].default_value = 1.0
    ru.inputs["Detail"].default_value = 1.5
    m.une(m.mapa(m.uv(), (0.16, 0.5, 1)), ru.inputs["Vector"])
    b = m.n("ShaderNodeBump")
    b.inputs["Strength"].default_value = 0.5
    b.inputs["Distance"].default_value = 0.0009
    m.une(ru.outputs[0], b.inputs["Height"])
    m.une(b.outputs[0], p.inputs["Normal"])
    m.une(p.outputs[0], m.sal.inputs[0])
    return m.mat


def cartoncillo(nombre, claro):
    m = Nodos(nombre)
    uv = m.uv()
    if claro:
        base = (*lin((0.925, 0.915, 0.895)), 1)
    else:
        base = m.tex(
            imagen("kraft-color.png"), m.mapa(uv, (1 / 30, 1 / 30, 1))
        ).outputs[0]
    ruta = os.path.join(TEX, "tapas.png")
    if (
        os.path.exists(ruta) and not LIMPIO
    ):  # tapa: UV0 = celda + 100*(índice+1); en los lados es negativa o pequeña
        sep = m.n("ShaderNodeSeparateXYZ")
        m.une(uv, sep.inputs[0])
        cel = m.math("FLOOR", m.math("DIVIDE", sep.outputs[0], 100))
        u = m.math("SUBTRACT", sep.outputs[0], m.math("MULTIPLY", cel, 100))
        idx = m.math("SUBTRACT", cel, 1)
        col = m.math("MODULO", idx, 3)
        fil = m.math("FLOOR", m.math("DIVIDE", idx, 3))
        cb = m.n("ShaderNodeCombineXYZ")
        m.une(m.math("DIVIDE", m.math("ADD", u, col), 3), cb.inputs[0])
        m.une(m.math("DIVIDE", m.math("ADD", sep.outputs[1], fil), 3), cb.inputs[1])
        t = m.tex(imagen("tapas.png"), cb.outputs[0], "EXTEND")
        tinta = m.mezcla(
            "MIX",
            0.10 if claro else 0.16,
            t.outputs[0],
            m.mezcla("MULTIPLY", 1.0, base, t.outputs[0]),
        )
        base = m.mezcla(
            "MIX",
            m.math("MULTIPLY", t.outputs[1], m.math("GREATER_THAN", cel, 0.5)),
            base,
            tinta,
        )
    p = m.n("ShaderNodeBsdfPrincipled")
    if hasattr(base, "links"):
        m.une(base, p.inputs["Base Color"])
    else:
        p.inputs["Base Color"].default_value = base
    p.inputs["Roughness"].default_value = 0.58 if claro else 0.85
    p.inputs["Specular IOR Level"].default_value = 0.3
    m.une(p.outputs[0], m.sal.inputs[0])
    return m.mat


def plano(nombre, c, r=0.95):
    m = Nodos(nombre)
    p = m.n("ShaderNodeBsdfPrincipled")
    p.inputs["Base Color"].default_value = (*lin(c), 1)
    p.inputs["Roughness"].default_value = r
    p.inputs["Specular IOR Level"].default_value = 0.1
    m.une(p.outputs[0], m.sal.inputs[0])
    return m.mat


def etiqueta(nombre, rugoso):
    """Envase impreso: la gráfica del atlas con brillo de plástico."""
    m = Nodos(nombre)
    im = bpy.data.images.load(str(TEX / "etiquetas.png"))
    p = m.n("ShaderNodeBsdfPrincipled")
    m.une(m.tex(im, m.uv(), "EXTEND").outputs[0], p.inputs["Base Color"])
    p.inputs["Roughness"].default_value = rugoso
    m.une(p.outputs[0], m.sal.inputs[0])
    return m.mat


MAT = {
    "kraft": kraft("kraft"),
    "kraft_frente": kraft(
        "kraft_frente", logo=LOGO_REAL if op.get("logo") != "foto" else LOGO_FOTO
    ),
    "kraft_int": kraft("kraft_int", True),
    "canto": kraft("canto", canto=True),
    "cinta": cinta(),
    "paquete_blanco": cartoncillo("paquete_blanco", True),
    "paquete_kraft": cartoncillo("paquete_kraft", False),
    "suelo": plano("suelo", AZUL),
}
if CON_PRODUCTOS:
    from productos.envases import RUGOSO

    for n, rugoso in RUGOSO.items():
        MAT[f"etiqueta_{n}"] = etiqueta(f"etiqueta_{n}", rugoso)

# ---------- modelo ----------
piezas, nodos, atlas = G.construye()
OBJ = {}
padres = {}
for n in nodos:
    e = bpy.data.objects.new(n, None)
    esc.collection.objects.link(e)
    padres[n] = e
for p in piezas:
    me = bpy.data.meshes.new(p["nombre"])
    me.from_pydata(p["v"].tolist(), [], p["f"].tolist())
    for capa, d in (("UV0", p["uv"]), ("UV1", p["lm"])):
        l = me.uv_layers.new(name=capa)
        idx = np.empty(len(me.loops), np.int32)
        me.loops.foreach_get("vertex_index", idx)
        l.data.foreach_set("uv", d[idx].astype(np.float32).ravel())
    a = me.attributes.new("ao", "FLOAT", "POINT")
    a.data.foreach_set("value", p["ao"].astype(np.float32))
    me.polygons.foreach_set("use_smooth", np.ones(len(me.polygons), bool))
    if p["material"] == "kraft" and p["nombre"] == "cuerpo_ext":
        me.materials.append(MAT["kraft"])
        me.materials.append(MAT["kraft_frente"])
        uvp = p["uv"][p["f"]].mean(1)
        cen = p["v"][p["f"]].mean(1)
        me.polygons.foreach_set(
            "material_index",
            (
                (cen[:, 1] < -G.D / 2 + 0.0021)
                & (abs(cen[:, 0]) < G.W / 2 - 0.004)
                & (cen[:, 2] > -G.H / 2 + 0.0025)
            ).astype(np.int32),
        )
    else:
        me.materials.append(MAT[p["material"]])
    me.validate()
    # Solo los envases traen normales: así no se marca el corte entre sus rejillas
    if "n" in p:
        me.normals_split_custom_set_from_vertices(p["n"].tolist())
    me.update()
    o = bpy.data.objects.new(p["nombre"], me)
    esc.collection.objects.link(o)
    o.parent = padres[p["nodo"]]
    OBJ[p["nombre"]] = o

COR = json.loads((SALIDA / "coreografia.json").read_text(encoding="utf-8"))


def coloca(t):
    ps = COR["poses"].get(f"{t:.3f}")
    if ps is None:
        c = sorted(COR["poses"], key=lambda k: abs(float(k) - t))[0]
        ps = COR["poses"][c]
    grados = math.radians
    for n, (o, B) in nodos.items():
        if n in ps.get("productos", {}):
            q = ps["productos"][n]
            padres[n].matrix_world = (
                Matrix.Translation((q["x"] / 100, q["y"] / 100, q["z"] / 100))
                @ Matrix.Rotation(-grados(q["reclina"]), 4, "X")
                @ Matrix.Rotation(grados(q["gira"]), 4, "Z")
                @ Matrix.Rotation(grados(q["ladea"]), 4, "Y")
            )
            continue
        R = Matrix([[*B[0], o[0]], [*B[1], o[1]], [*B[2], o[2]], [0, 0, 0, 1]])
        if n in ps["angulos"]:
            R = R @ Matrix.Rotation(math.radians(ps["angulos"][n]), 4, "X")
        if n.startswith("paquete"):
            q = ps["paquetes"][int(n[-2:]) - 1]
            R = (
                Matrix.Translation(
                    (o[0] * 0.2 * q["abre"], o[1] * 0.24 * q["abre"], q["sube"])
                )
                @ R
                @ Matrix.Rotation(math.radians(q["giro"]), 4, "Z")
            )
        padres[n].matrix_world = R
    bpy.context.view_layer.update()


# ---------- luces ----------
PESOS = {
    "cenital": (1, 1, 1),
    "frontal": (1, 1, 1),
    "lateral": (1, 1, 1),
    "trasera": (1, 1, 1),
    "mundo": (1, 1, 1),
}
PESOS.update(json.loads((AQUI / "pesos.json").read_text(encoding="utf-8")))
LUZ = {
    "cenital": ((-0.30, -0.25, 1.45), (0, 0, 0), 1.5, 1.2, 26),
    "frontal": ((0.55, -2.1, 0.75), (0, 0, -0.02), 2.1, 1.7, 34),
    "lateral": ((-1.9, -0.15, 0.75), (0, 0, 0), 1.3, 1.3, 26),
    "trasera": ((0.5, 1.8, 1.15), (0, 0, 0.1), 1.8, 0.8, 22),
}
solo = op.get("solo")
for n, (pos, a, sx, sy, en) in LUZ.items():
    d = bpy.data.lights.new(n, "AREA")
    d.shape = "RECTANGLE"
    d.size, d.size_y = sx, sy
    p = np.array(PESOS[n], float) if solo is None else np.ones(3) * (solo == n)
    d.energy = en * max(p.max(), 1e-6)
    d.color = tuple(p / max(p.max(), 1e-6))
    o = bpy.data.objects.new(n, d)
    esc.collection.objects.link(o)
    v = Vector(a) - Vector(pos)
    o.matrix_world = (
        Matrix.Translation(pos) @ v.to_track_quat("-Z", "Y").to_matrix().to_4x4()
    )
mu = bpy.data.worlds.new("mundo")
esc.world = mu
mu.use_nodes = True
fondo = mu.node_tree.nodes.get("Background") or mu.node_tree.nodes.new(
    "ShaderNodeBackground"
)
if not mu.node_tree.nodes.get("World Output"):
    s = mu.node_tree.nodes.new("ShaderNodeOutputWorld")
    mu.node_tree.links.new(fondo.outputs[0], s.inputs[0])
p = np.array(PESOS["mundo"], float) if solo is None else np.ones(3) * (solo == "mundo")
fondo.inputs[0].default_value = (*(p / max(p.max(), 1e-6)), 1)
fondo.inputs[1].default_value = 0.30 * float(p.max())

# ---------- cámara ----------
cd = bpy.data.cameras.new("cam")
cam = bpy.data.objects.new("cam", cd)
esc.collection.objects.link(cam)
esc.camera = cam
cd.clip_start, cd.clip_end = 0.05, 50


def camara_foto():
    s = json.loads((AQUI / "camara.json").read_text(encoding="utf-8"))
    y, pi, r = s["giro"], s["inclina"], s["alabeo"]
    tx, tz, dist = s["tx"], s["tz"], s["distancia"]
    Rz = Matrix.Rotation(y, 3, "Z")
    Rx = Matrix.Rotation(pi, 3, "X")
    Rr = Matrix(
        ((math.cos(r), 0, math.sin(r)), (0, 1, 0), (-math.sin(r), 0, math.cos(r)))
    )
    R = Rr @ Rx @ Rz
    A = Matrix(((1, 0, 0), (0, 0, 1), (0, -1, 0)))
    V = (A @ R).to_4x4()
    V.translation = A @ Vector((tx, dist, tz))
    cam.matrix_world = V.inverted()
    cd.sensor_fit = "HORIZONTAL"
    cd.sensor_width = 36
    cd.lens = s["focal"] / 1254 * 36
    return V


def camara_libre(giro, alto, dist, mira, focal):
    g, a = math.radians(giro), math.radians(alto)
    c = Vector(mira) + dist * Vector(
        (-math.sin(g) * math.cos(a), -math.cos(g) * math.cos(a), math.sin(a))
    )
    v = Vector(mira) - c
    f = v.normalized()
    der = Vector((math.cos(g), -math.sin(g), 0))
    arr = der.cross(f)
    cam.matrix_world = Matrix(
        (
            (der.x, arr.x, -f.x, c.x),
            (der.y, arr.y, -f.y, c.y),
            (der.z, arr.z, -f.z, c.z),
            (0, 0, 0, 1),
        )
    )
    cd.sensor_fit = "HORIZONTAL"
    cd.sensor_width = 36
    cd.lens = focal


def guarda(ruta, exr=False):
    s = esc.render.image_settings
    s.file_format = "OPEN_EXR" if exr else "PNG"
    s.color_mode = "RGBA"
    s.color_depth = "32" if exr else "8"
    esc.render.filepath = ruta
    bpy.ops.render.render(write_still=True)


t0 = time.time()
esc.cycles.use_adaptive_sampling = True
esc.cycles.adaptive_threshold = 0.02
esc.render.film_transparent = True


ESTUDIO = {
    "cenital": (0.80, 0.80, 0.84),
    "frontal": (0.62, 0.60, 0.60),
    "lateral": (0.70, 0.80, 1.02),
    "trasera": (1.05, 1.0, 1.0),
    "mundo": (0.34, 0.40, 0.62),
}
ESTUDIO.update(json.loads((AQUI / "estudio.json").read_text(encoding="utf-8")))


def pesos_en(t):
    """La luz pasa de la de la tienda (foto) a la del estudio azul mientras se abre la primera solapa."""
    x = min(1, max(0, t / 0.15))
    x = x * x * (3 - 2 * x)
    return {
        n: tuple(np.array(PESOS[n], float) * (1 - x) + np.array(ESTUDIO[n], float) * x)
        for n in PESOS
    }


def luces_web():
    """Las luces del estudio con los ejes de la web (Y arriba), para sus reflejos en los envases."""
    gira = lambda v: [round(float(q), 5) for q in (v[0], v[2], -v[1])]
    focos = []
    for n, (_, _, sx, sy, en) in LUZ.items():
        M = bpy.data.objects[n].matrix_world
        ejes = [gira([M[j][i] for j in range(3)]) for i in (3, 0, 1)]
        luz = np.array(ESTUDIO[n], float) * en / (math.pi * sx * sy)
        foco = dict(zip(("centro", "x", "y"), ejes))
        focos.append(foco | {"medio": [sx / 2, sy / 2], "luz": luz.round(4).tolist()})
    mundo = (np.array(ESTUDIO["mundo"], float) * 0.30).round(4).tolist()
    return {"focos": focos, "mundo": mundo}


def pesa(solo=None, pesos=None):
    """Intensidad y color de cada luz; `solo` deja encendida una para medir su aporte."""
    ps = pesos or PESOS
    for n in LUZ:
        q = np.array(ps[n], float) if solo is None else np.ones(3) * (solo == n)
        d = bpy.data.lights[n]
        d.energy = LUZ[n][4] * max(float(q.max()), 1e-6)
        d.color = tuple(q / max(q.max(), 1e-6))
    q = np.array(ps["mundo"], float) if solo is None else np.ones(3) * (solo == "mundo")
    fondo.inputs[0].default_value = (*(q / max(q.max(), 1e-6)), 1)
    fondo.inputs[1].default_value = 0.30 * float(q.max())


def haz(o):
    """Una imagen: tipo foto (cámara resuelta) o vista (cámara libre)."""
    t1 = time.time()
    esc.cycles.samples = int(o.get("muestras", 48))
    coloca(float(o.get("t", 0)))
    pesa(o.get("solo"), pesos_en(float(o.get("t", 0))))
    OBJ["suelo"].hide_render = "suelo" not in o
    for n, ob in OBJ.items():
        if n.startswith("paquete"):
            ob.hide_render = float(o.get("t", 0)) < 0.04
    esc.render.resolution_percentage = 100
    if o.get("tipo", "foto") == "foto":
        camara_foto()
        esc.render.resolution_x = esc.render.resolution_y = int(o.get("px", 627))
    else:
        esc.render.resolution_x, esc.render.resolution_y = map(
            int, o.get("res", "1200x800").split("x")
        )
        camara_libre(
            float(o.get("giro", 20)),
            float(o.get("alto", 35)),
            float(o.get("dist", 1.9)),
            tuple(map(float, str(o.get("mira", "0,0,0")).split(","))),
            float(o.get("focal", 55)),
        )
    r = o.get("salida", "imagen.png")
    guarda(os.path.join(SALIDA, r), r.endswith(".exr"))
    print(f"@@ {r} {time.time() - t1:.1f}s", flush=True)


if modo in ("foto", "vista"):
    haz({**op, "tipo": modo})
elif modo == "hornea":
    # Una sola malla por fotograma clave: Cycles sincroniza la escena una vez y no una por pieza
    im = bpy.data.images.new("luz", G.LADO, G.LADO, alpha=True, float_buffer=True)
    im.colorspace_settings.name = "Non-Color"
    esc.cycles.use_adaptive_sampling = False
    esc.cycles.use_denoising = False
    bk = esc.render.bake
    bk.use_pass_direct = bk.use_pass_indirect = True
    bk.use_pass_color = False
    bk.margin = 3
    bk.margin_type = "EXTEND"
    bk.use_clear = True
    bk.target = "IMAGE_TEXTURES"
    for m in MAT.values():
        x = m.node_tree.nodes.new("ShaderNodeTexImage")
        x.image = im
        m.node_tree.nodes.active = x
        for nd in m.node_tree.nodes:
            nd.select = nd == x
    for o in OBJ.values():
        o.hide_render = True
    orden = list(MAT)

    def une(nombre, sel):
        vs, fs, u0, u1, ao, mi, n = [], [], [], [], [], [], 0
        for p in sel:
            m4 = np.array(padres[p["nodo"]].matrix_world)
            vs.append(p["v"] @ m4[:3, :3].T + m4[:3, 3])
            fs.append(p["f"] + n)
            n += len(p["v"])
            u0.append(p["uv"])
            u1.append(p["lm"])
            ao.append(p["ao"])
            o = OBJ[p["nombre"]]
            q = np.empty(len(o.data.polygons), np.int32)
            o.data.polygons.foreach_get("material_index", q)
            mi.append(
                np.array([orden.index(ms.name) for ms in o.data.materials], np.int32)[q]
            )
        me = bpy.data.meshes.new(nombre)
        me.from_pydata(np.concatenate(vs).tolist(), [], np.concatenate(fs).tolist())
        idx = np.empty(len(me.loops), np.int32)
        me.loops.foreach_get("vertex_index", idx)
        for capa, d in (("UV0", u0), ("UV1", u1)):
            l = me.uv_layers.new(name=capa)
            l.data.foreach_set("uv", np.concatenate(d)[idx].astype(np.float32).ravel())
        me.attributes.new("ao", "FLOAT", "POINT").data.foreach_set(
            "value", np.concatenate(ao).astype(np.float32)
        )
        for m in orden:
            me.materials.append(MAT[m])
        me.polygons.foreach_set("material_index", np.concatenate(mi))
        me.polygons.foreach_set("use_smooth", np.ones(len(me.polygons), bool))
        if any("n" in p for p in sel):
            propias = np.empty((len(me.vertices), 3), np.float32)
            me.vertex_normals.foreach_get("vector", propias.ravel())
            propias = propias.copy()
            j = 0
            for p in sel:
                if "n" in p:
                    giro = np.array(padres[p["nodo"]].matrix_world)[:3, :3]
                    propias[j : j + len(p["v"])] = p["n"] @ giro.T
                j += len(p["v"])
            me.normals_split_custom_set_from_vertices(propias.tolist())
        me.update()
        me.uv_layers["UV1"].active = True
        me.uv_layers["UV1"].active_render = True
        o = bpy.data.objects.new(nombre, me)
        esc.collection.objects.link(o)
        return o

    # Tandas cortas con semilla distinta que se promedian: con muchas muestras seguidas Cycles se bloquea en este equipo
    TANDA = 16
    tandas = max(1, round(int(op.get("muestras", 128)) / TANDA))
    esc.cycles.samples = TANDA
    for k in (
        [int(k) for k in op["k"].split(",")] if "k" in op else range(len(COR["luces"]))
    ):
        t1 = time.time()
        coloca(COR["luces"][k])
        pesa(None, pesos_en(COR["luces"][k]))
        todo, resto = une("todo", [p for p in piezas if p["hornea"]]), une(
            "resto", [p for p in piezas if not p["hornea"] and p["material"] != "cinta"]
        )
        bpy.ops.object.select_all(action="DESELECT")
        todo.select_set(True)
        bpy.context.view_layer.objects.active = todo
        suma = np.zeros(G.LADO * G.LADO * 4, np.float32)
        px = np.empty_like(suma)
        os.makedirs(os.path.join(SALIDA, "tandas"), exist_ok=True)
        for s in range(tandas):
            parte = os.path.join(SALIDA, "tandas", f"{k:02d}-{s:02d}.npy")
            if os.path.exists(parte):
                suma += np.load(parte).astype(np.float32)
                continue
            esc.cycles.seed = 100 * k + s
            bpy.ops.object.bake(
                type="DIFFUSE",
                pass_filter={"DIRECT", "INDIRECT"},
                use_clear=True,
                margin=3,
                uv_layer="UV1",
            )
            im.pixels.foreach_get(px)
            suma += px
            np.save(parte + ".tmp.npy", px.astype(np.float16))
            os.replace(parte + ".tmp.npy", parte)
            print(f"@@   tanda {s} {time.time() - t1:.0f}s", flush=True)
        px = suma / tandas
        np.save(
            os.path.join(SALIDA, f"luz-{k:02d}.npy"),
            px.reshape(G.LADO, G.LADO, 4)[:, :, :3].astype(np.float16),
        )
        print(f"@@ luz {k} t={COR['luces'][k]} {time.time() - t1:.0f}s", flush=True)
        for o in (todo, resto):
            bpy.data.objects.remove(o, do_unlink=True)
elif modo == "glb":
    # Blender exporta sin materiales: aparte se anota qué cartones son blancos
    # y las mallas finas de los envases, que glb.mjs aligera sin pasar por Blender
    blancos = [f"{i + 1:02d}" for i, q in enumerate(G.PAQUETES) if q[-1] == "blanco"]
    datos = {"blancos": blancos}
    if CON_PRODUCTOS:
        from productos.envases import RUGOSO, exporta

        datos |= luces_web() | {"rugoso": RUGOSO}
        envases = [p for p in piezas if p["nombre"] in RUGOSO]
        exporta(envases)
        for p in envases:
            bpy.data.objects.remove(OBJ.pop(p["nombre"]), do_unlink=True)
    (SALIDA / "caja.json").write_text(json.dumps(datos))
    coloca(0)
    OBJ["suelo"].hide_render = False
    for o in OBJ.values():
        if o.type == "MESH":
            a = o.data.attributes["ao"]
            v = np.empty(len(o.data.vertices), np.float32)
            a.data.foreach_get("value", v)
            c = o.data.color_attributes.new("Sombra", "FLOAT_COLOR", "POINT")
            c.data.foreach_set(
                "color", np.repeat(v[:, None], 4, 1).astype(np.float32).ravel()
            )
            o.data.attributes.remove(o.data.attributes["ao"])
    bpy.ops.export_scene.gltf(
        filepath=os.path.join(SALIDA, "caja.glb"),
        export_format="GLB",
        export_materials="PLACEHOLDER",
        export_vertex_color="ACTIVE",
        export_all_vertex_colors=True,
        export_yup=True,
        export_apply=False,
        export_cameras=False,
        export_lights=False,
        export_animations=False,
    )
print(f"@@ {modo} listo {time.time() - t0:.1f}s", flush=True)
