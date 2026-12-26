"""Película plástica de las bolsas: una lámina que casi no se estira y encierra un volumen.

Se resuelve por posiciones (XPBD) y de gruesa a fina: primero la forma, con pocos
nudos, y después las arrugas. Nadie las dibuja: salen del equilibrio entre la
lámina, los sellos y el contenido. Todo en metros.
"""

import cv2
import numba as nb
import numpy as np

CUADRO = 1 / 60  # segundos por paso
VUELTAS = 14  # correcciones en cada paso
ROCE = 0.9  # velocidad que conserva la lámina de un paso al otro
AIRE = 4e-5  # separación mínima entre las dos láminas de una bolsa
# Cuánto cede la lámina: a lo largo, en diagonal y junto a un sello
ESTIRA, CORTE, SELLO = 1e-10, 4e-9, 1e-10


@nb.njit(cache=True, fastmath=True)
def _paso(x, v, w, pares, largo, cede, tris, peso, volumen, frente, atras):
    """Avanza un cuadro y devuelve lo que se movió el nudo más rápido.

    Un `cede` negativo marca un doblez: solo empuja si la lámina se pliega de más.
    """
    n = len(x)
    p = x.copy()
    fuerza = np.zeros(len(pares))
    g = np.zeros_like(x)
    for i in range(n):
        for k in range(3):
            v[i, k] *= ROCE
            p[i, k] += v[i, k] * CUADRO
    for vuelta in range(VUELTAS):
        # Cada par de nudos conserva su distancia
        for c in range(len(pares)):
            a, b = pares[c, 0], pares[c, 1]
            wa, wb = w[a], w[b]
            if wa + wb == 0:
                continue
            d0, d1, d2 = p[a, 0] - p[b, 0], p[a, 1] - p[b, 1], p[a, 2] - p[b, 2]
            lejos = (d0 * d0 + d1 * d1 + d2 * d2) ** 0.5
            if lejos < 1e-9:
                continue
            sobra = lejos - largo[c]
            h = cede[c]
            if h < 0:
                if sobra >= 0:
                    continue
                h = -h
            al = h / (CUADRO * CUADRO)
            dl = (-sobra - al * fuerza[c]) / (wa + wb + al)
            fuerza[c] += dl
            f = dl / lejos
            p[a, 0] += wa * f * d0
            p[a, 1] += wa * f * d1
            p[a, 2] += wa * f * d2
            p[b, 0] -= wb * f * d0
            p[b, 1] -= wb * f * d1
            p[b, 2] -= wb * f * d2
        # El contenido empuja hasta completar su volumen, más abajo que arriba
        if vuelta % 2 == 0:
            g[:] = 0
            hay = 0.0
            for t in range(len(tris)):
                a, b, c = tris[t]
                ax, ay, az = p[a]
                bx, by, bz = p[b]
                cx, cy, cz = p[c]
                nx = (by - ay) * (cz - az) - (bz - az) * (cy - ay)
                ny = (bz - az) * (cx - ax) - (bx - ax) * (cz - az)
                nz = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax)
                hay += (ax * nx + ay * ny + az * nz) / 6
                m = (peso[a] + peso[b] + peso[c]) / 18
                for q in (a, b, c):
                    g[q, 0] += nx * m
                    g[q, 1] += ny * m
                    g[q, 2] += nz * m
            s = 0.0
            for i in range(n):
                s += w[i] * (g[i, 0] ** 2 + g[i, 1] ** 2 + g[i, 2] ** 2)
            empuje = -(hay - volumen) / (s + 1e-12) * 0.6
            for i in range(n):
                for k in range(3):
                    p[i, k] += w[i] * empuje * g[i, k]
        # Una lámina no atraviesa a la otra
        for c in range(len(frente)):
            a, b = frente[c], atras[c]
            d = p[b, 1] - p[a, 1]
            if d < AIRE:
                d = (AIRE - d) / 2
                p[a, 1] -= d
                p[b, 1] += d
    m = 0.0
    for i in range(n):
        for k in range(3):
            v[i, k] = (p[i, k] - x[i, k]) / CUADRO
            m = max(m, abs(p[i, k] - x[i, k]))
            x[i, k] = p[i, k]
    return m


def mide_volumen(x, tris):
    a, b, c = (x[tris[:, i]] for i in range(3))
    return float((a * np.cross(b, c)).sum() / 6)


class _Enlaces:
    """Pares de nudos que conservan su distancia, con lo que cede cada uno."""

    def __init__(self):
        self.pares, self.largo, self.cede = [], [], []

    def une(self, a, b, largo, cede):
        self.pares.append(np.stack([a.ravel(), b.ravel()], -1))
        self.largo.append(np.broadcast_to(largo, a.shape).ravel().copy())
        self.cede.append(np.broadcast_to(cede, a.shape).ravel().copy())

    def junta(self, azar, sin_repetir):
        """En desorden: si se corrigen en fila, la lámina se tuerce hacia un lado."""
        todos = [np.concatenate(e) for e in (self.pares, self.largo, self.cede)]
        if sin_repetir:
            orden = np.sort(todos[0], 1)
            unicos, k = np.unique(orden, axis=0, return_index=True)
            todos = [unicos, todos[1][k], todos[2][k]]
        o = azar.permutation(len(todos[0]))
        return todos[0][o].astype(np.int64), todos[1][o], todos[2][o]


class Lamina:
    """Lo que tienen en común una bolsa de dos láminas y un tubo."""

    #: Parte de los pasos en que se va llenando, solo en el primer nivel
    LLENA = 0.5

    def __init__(self, volumen, caida, doblez, arruga, semilla):
        self.volumen, self.caida, self.doblez = volumen, caida, doblez
        self.arruga, self.azar = arruga, np.random.default_rng(semilla)
        self.nudos = None

    def resuelve(self, *niveles):
        """Cada nivel es (columnas, filas, pasos)."""
        for nivel in niveles:
            self.nivel(*nivel)
        return self

    def ruido(self, forma):
        """Manchas suaves que rompen la simetría: sin ellas no se forman arrugas."""
        r = cv2.GaussianBlur(self.azar.standard_normal(forma), (0, 0), 1.2)
        return r / r.std()

    def mueve(self, x, w, enlaces, tris, alto, pasos, pegadas=None):
        """`alto` va de 0 a 1 por nudo; `pegadas` son los nudos que se miran de lámina a lámina."""
        nada = np.zeros(0, np.int64)
        frente, atras = pegadas or (nada, nada)
        peso = 1 + self.caida * (1 - alto)
        v = np.zeros_like(x)
        vacio = mide_volumen(x, tris)
        for i in range(pasos):
            lleno = min(1, (i + 1) / (pasos * self.LLENA))
            if self.nudos is not None:
                lleno = 1
            volumen = vacio + (self.volumen - vacio) * lleno
            quieto = _paso(x, v, w, *enlaces, tris, peso, volumen, frente, atras)
        medidas = (np.ptp(x, 0) * 100).round(1)
        print(f"  {medidas} cm, último paso {quieto * 1e6:.0f} µm", flush=True)


def _cuadros(I, J=None):
    """Las cuatro esquinas de cada cuadro de una rejilla de nudos."""
    return np.stack([I[:-1, :-1], I[:-1, 1:], I[1:, 1:], I[1:, :-1]], -1).reshape(-1, 4)


def _triangulos(cuadros):
    return np.concatenate([cuadros[:, [0, 1, 2]], cuadros[:, [0, 2, 3]]])


class Bolsa(Lamina):
    """Dos láminas de `ancho` × `alto` selladas en los bordes: `sello` = (arriba, abajo, lados).

    Sin sello a los lados, la película da la vuelta de una lámina a la otra.
    """

    LLENA = 0.45

    def __init__(self, ancho, alto, sello, volumen, **op):
        super().__init__(volumen, **op)
        self.ancho, self.alto, self.sello = ancho, alto, sello

    def ejes(self, columnas, filas):
        """Rejilla que cae justo en las líneas de sello."""
        arriba, abajo, lados = self.sello

        def eje(n, largo, a, b):
            paso = largo / n
            ka = max(2, round(a / paso)) if a > 0 else 0
            kb = max(2, round(b / paso)) if b > 0 else 0
            return np.concatenate(
                [
                    np.linspace(0, a, ka + 1)[:-1] if ka else [],
                    np.linspace(a, largo - b, n - ka - kb + 1),
                    np.linspace(largo - b, largo, kb + 1)[1:] if kb else [],
                ]
            )

        return np.meshgrid(
            eje(columnas, self.ancho, lados, lados),
            eje(filas, self.alto, abajo, arriba),
        )

    def nivel(self, columnas, filas, pasos):
        U, T = self.ejes(columnas, filas)
        arriba, abajo, lados = self.sello
        e = 1e-9
        libre = (T > abajo + e) & (T < self.alto - arriba - e)
        libre &= (U > lados + e) & (U < self.ancho - lados - e)
        if self.nudos is None:
            borde = np.minimum(
                np.minimum(T - abajo, self.alto - arriba - T),
                np.minimum(U - lados, self.ancho - lados - U),
            ).clip(0)
            b = 0.012 * np.sqrt((borde / (0.5 * self.ancho)).clip(0, 1))
            A = np.stack([U - self.ancho / 2, -b, T], -1)
            B = np.stack([U - self.ancho / 2, b, T], -1)
        else:
            A, B = (_afina(lamina, U.shape) for lamina in self.nudos)
        A[..., 1] += self.arruga * self.ruido(U.shape) * libre
        B[..., 1] += self.arruga * self.ruido(U.shape) * libre

        # En los sellos las dos láminas comparten nudos
        ia = np.arange(U.size).reshape(U.shape)
        ib = ia.copy()
        ib[libre] = np.arange(libre.sum()) + U.size
        x = np.concatenate([A.reshape(-1, 3), B[libre]])

        enlaces = _Enlaces()
        du, dt = np.abs(np.diff(U, axis=1)), np.abs(np.diff(T, axis=0))
        diagonal = np.hypot(du[:-1], dt[:, :-1])
        cede = lambda zona: np.where(~libre[zona], -SELLO, -self.doblez)
        for I in (ia, ib):
            enlaces.une(I[:, :-1], I[:, 1:], du, ESTIRA)
            enlaces.une(I[:-1], I[1:], dt, ESTIRA)
            enlaces.une(I[:-1, :-1], I[1:, 1:], diagonal, CORTE)
            enlaces.une(I[:-1, 1:], I[1:, :-1], diagonal, CORTE)
            enlaces.une(I[:, :-2], I[:, 2:], U[:, 2:] - U[:, :-2], cede(np.s_[:, 1:-1]))
            enlaces.une(I[:-2], I[2:], T[2:] - T[:-2], cede(np.s_[1:-1]))
        if lados <= 0:  # la película da la vuelta sin quebrarse
            for c, vecina in ((0, 1), (-1, -2)):
                largo = 2 * np.abs(U[:, c] - U[:, vecina])
                enlaces.une(ia[:, vecina], ib[:, vecina], largo, -self.doblez * 0.5)

        QA, QB = _cuadros(ia), _cuadros(ib)[:, ::-1]
        sellado = (np.sort(QA, 1) == np.sort(QB, 1)).all(1)
        tris = _triangulos(np.concatenate([QA[~sellado], QB[~sellado]]))
        alto = np.concatenate([T.ravel(), T[libre]]) / self.alto
        pegadas = ia[libre].astype(np.int64), ib[libre].astype(np.int64)
        self.mueve(
            x,
            np.ones(len(x)),
            enlaces.junta(self.azar, sin_repetir=True),
            tris.astype(np.int64),
            alto,
            pasos,
            pegadas,
        )
        self.nudos = x[ia], x[ib]
        lugar = np.stack([U / self.ancho, T / self.alto], -1)
        self.malla = dict(
            v=x, ia=ia, ib=ib, uv=np.concatenate([lugar.reshape(-1, 2), lugar[libre]])
        )


class Tubo(Lamina):
    """Película que da la vuelta al empaque, con filas o columnas fijas.

    `forma(c, t)` da la posición inicial y `fija(c, t)`, los nudos que no se mueven:
    `c` va de 0 a 1 alrededor, con el frente en 0,5, y `t` son metros desde abajo.
    """

    def __init__(self, vuelta, alto, forma, fija, volumen, **op):
        super().__init__(volumen, **op)
        self.vuelta, self.alto, self.forma, self.fija = vuelta, alto, forma, fija

    def nivel(self, columnas, filas, pasos):
        C, T = np.meshgrid(
            np.arange(columnas) / columnas, np.linspace(0, self.alto, filas + 1)
        )
        arranque, fija = self.forma(C, T), self.fija(C, T)
        if self.nudos is None:
            P = arranque.copy()
        else:
            P = _afina_vuelta(self.nudos, C, T / self.alto)
            P[fija] = arranque[fija]
        ruido = cv2.GaussianBlur(
            np.tile(self.azar.standard_normal(C.shape), (1, 3)), (0, 0), 1.2
        )[:, columnas : 2 * columnas]
        afuera = np.linalg.norm(P[..., :2], axis=-1, keepdims=True) + 1e-6
        empuje = (self.arruga * ruido / ruido.std() * ~fija)[..., None]
        P[..., :2] += empuje * (P[..., :2] / afuera)

        I = np.arange(C.size).reshape(C.shape)
        sigue = lambda k: np.roll(I, -k, 1)
        dc, dt = self.vuelta / columnas, self.alto / filas
        enlaces = _Enlaces()
        enlaces.une(I, sigue(1), dc, ESTIRA)
        enlaces.une(I[:-1], I[1:], dt, ESTIRA)
        enlaces.une(I[:-1], sigue(1)[1:], np.hypot(dc, dt), CORTE)
        enlaces.une(sigue(1)[:-1], I[1:], np.hypot(dc, dt), CORTE)
        enlaces.une(I, sigue(2), 2 * dc, -self.doblez)
        enlaces.une(I[:-2], I[2:], 2 * dt, -self.doblez)

        # Dos tapas planas cierran el tubo, solo para medir su volumen
        n = C.size
        x = np.concatenate([P.reshape(-1, 3), P[:1].mean(1), P[-1:].mean(1)])
        cuadros = np.stack([I[:-1], sigue(1)[:-1], sigue(1)[1:], I[1:]], -1)
        piso = np.stack([sigue(1)[0], I[0], np.full(columnas, n)], -1)
        techo = np.stack([I[-1], sigue(1)[-1], np.full(columnas, n + 1)], -1)
        tris = np.concatenate([_triangulos(cuadros.reshape(-1, 4)), piso, techo])
        self.mueve(
            x,
            np.r_[(~fija).ravel().astype(float), 0, 0],
            enlaces.junta(self.azar, sin_repetir=False),
            tris.astype(np.int64),
            np.r_[T.ravel() / self.alto, 1, 1],
            pasos,
        )
        self.nudos = x[:n].reshape(*C.shape, 3)
        self.malla = dict(v=x[:n], ia=I)


def _afina(lamina, forma):
    """Pasa una rejilla de nudos a otra más fina sin aplanar sus bordes."""
    a = lamina.astype(np.float32)
    filas, columnas = a.shape[:2]
    X, Y = np.meshgrid(
        np.linspace(0, columnas - 1, forma[1], dtype=np.float32),
        np.linspace(0, filas - 1, forma[0], dtype=np.float32),
    )
    # El borde se extiende siguiendo su pendiente
    b = np.pad(a, ((2, 2), (2, 2), (0, 0)), mode="reflect", reflect_type="odd")
    return cv2.remap(b, X + 2, Y + 2, cv2.INTER_CUBIC).astype(np.float64)


def _afina_vuelta(P, C, T):
    """Lo mismo para un tubo: las columnas del final siguen en las del principio."""
    filas, columnas = P.shape[:2]
    q = np.concatenate([P[:, -2:], P, P[:, :3]], 1).astype(np.float32)
    q = np.pad(q, ((2, 2), (0, 0), (0, 0)), mode="reflect", reflect_type="odd")
    X = (C * columnas + 2).astype(np.float32)
    Y = (T * (filas - 1)).astype(np.float32)
    return cv2.remap(q, X, Y + 2, cv2.INTER_CUBIC).astype(float)
