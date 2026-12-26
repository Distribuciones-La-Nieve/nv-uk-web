"""Máscara de las manos que tapan la caja en la foto.

Un polígono trazado a mano, afinado con GrabCut en la franja dudosa. Los puntos
están en píxeles del recorte ampliado: solo sirven para la foto actual.
"""

import cv2
import numpy as np

from rutas import FOTO, TEX

X0, Y0, X1, Y1 = 380, 600, 1000, 1020  # recorte de la foto con la caja
AMPLIA = 3
BRAZO = [
    (0, 700),
    (60, 800),
    (130, 866),
    (215, 886),
    (330, 926),
    (430, 966),
    (520, 992),
    (600, 998),
    (690, 990),
    (748, 962),
    (762, 938),
    (800, 906),
    (870, 882),
    (960, 872),
    (1010, 868),
    (1060, 858),
    (1120, 851),
    (1160, 860),
    (1180, 890),
    (1174, 924),
    (1140, 948),
    (1070, 960),
    (1018, 966),
    (1004, 984),
    (1034, 1014),
    (1070, 1046),
    (1100, 1078),
    (1140, 1108),
    (1150, 1150),
    (1120, 1259),
    (0, 1259),
]
PULGAR = [
    (1564, 806),
    (1582, 792),
    (1640, 793),
    (1700, 800),
    (1760, 820),
    (1859, 900),
    (1859, 1259),
    (1500, 1259),
    (1300, 1150),
    (1215, 1095),
    (1222, 1076),
    (1290, 1070),
    (1400, 1066),
    (1500, 1062),
    (1570, 1052),
    (1615, 1024),
    (1640, 980),
    (1652, 935),
    (1664, 898),
    (1624, 886),
    (1582, 862),
    (1562, 830),
]

foto = cv2.imread(str(FOTO))
recorte = cv2.resize(
    foto[Y0:Y1, X0:X1], None, fx=AMPLIA, fy=AMPLIA, interpolation=cv2.INTER_CUBIC
)
alto, ancho = recorte.shape[:2]
trazo = np.zeros((alto, ancho), np.uint8)
cv2.fillPoly(trazo, [np.int32(BRAZO), np.int32(PULGAR)], 255)

# Dentro y fuera del trazo es seguro; la franja del borde la decide GrabCut
cuadro = np.ones((3, 3), np.uint8)
seguro = cv2.erode(trazo, cuadro, iterations=9)
posible = cv2.dilate(trazo, cuadro, iterations=9)
zonas = np.full((alto, ancho), cv2.GC_BGD, np.uint8)
zonas[posible > 0] = cv2.GC_PR_BGD
zonas[trazo > 0] = cv2.GC_PR_FGD
zonas[seguro > 0] = cv2.GC_FGD
colores = cv2.cvtColor(recorte, cv2.COLOR_BGR2LAB)
colores = cv2.bilateralFilter(colores, 7, 18, 7)
modelos = np.zeros((1, 65)), np.zeros((1, 65))
cv2.grabCut(colores, zonas, None, *modelos, 4, cv2.GC_INIT_WITH_MASK)

# Limpia manchas sueltas y suaviza el filo
mascara = ((zonas == 1) | (zonas == 3)).astype(np.uint8) * 255
mascara = cv2.morphologyEx(mascara, cv2.MORPH_OPEN, cuadro, iterations=3)
mascara = cv2.morphologyEx(mascara, cv2.MORPH_CLOSE, cuadro, iterations=5)
total, partes, datos, _ = cv2.connectedComponentsWithStats(mascara)
grandes = [i for i in range(1, total) if datos[i, 4] > 9000]
mascara = np.isin(partes, grandes).astype(np.uint8) * 255
mascara = cv2.GaussianBlur(mascara, (0, 0), 4.2)
mascara = np.clip((mascara.astype(np.float32) - 108) * 3.2, 0, 255).astype(np.uint8)
mascara = cv2.GaussianBlur(mascara, (0, 0), 1.6)

alfa = np.zeros(foto.shape[:2], np.uint8)
alfa[Y0:Y1, X0:X1] = cv2.resize(
    mascara, (X1 - X0, Y1 - Y0), interpolation=cv2.INTER_AREA
)
cv2.imwrite(str(TEX / "mano-alfa.png"), alfa)
print("mano-alfa.png lista")
