# Caja 3D de La Nieve

Fuentes de la historia del inicio de La Nieve: la caja de la foto que se abre y
muestra los productos de los aliados. Aquí se edita; el sitio carga lo que estos
guiones escriben en `apps/la-nieve/public/box-story/`.

Hay dos versiones. Comparten la caja y la foto; cada una tiene su luz y sus
encuadres:

| Versión            | Qué sale                         | Dónde se ve        | Archivos que genera    | Componente            |
| ------------------ | -------------------------------- | ------------------ | ---------------------- | --------------------- |
| Caja de cartones   | Nueve cartones con logotipos     | Respaldo: no se ve | `box-story/`           | `CartonBoxStory.tsx`  |
| Caja con productos | Nueve productos de cinco aliados | Inicio de La Nieve | `box-story/productos/` | `ProductBoxStory.tsx` |

Los guiones trabajan sobre la de cartones. Con `CAJA=productos` delante, el mismo
guion trabaja sobre la que se ve en el sitio; sus pasos están en
[La caja con productos](#la-caja-con-productos).

La de productos también usa `foto.webp`, `manos.webp`, `kraft.webp` e
`impresion.webp`, que están en `box-story/`: si algún día se borran los cartones,
esos cuatro se quedan.

## Preparación

Todo se corre desde esta carpeta.

```bash
npm --prefix web install
python -m venv .venv
.venv/Scripts/python -m pip install -r requirements.txt
```

Blender 5.2 solo hace falta para cambiar la forma de la caja o la luz.

## Qué correr según el cambio

| Quiero cambiar                                  | Edito                                  | Corro                                                                         |
| ----------------------------------------------- | -------------------------------------- | ----------------------------------------------------------------------------- |
| Desde dónde se ve la caja, su tamaño o su lugar | `web/encuadres.js`                     | `node web/empaqueta.mjs` y `node web/fija.mjs`                                |
| Los momentos de la historia                     | `TRAMOS` en `web/recorrido.js`         | `node web/empaqueta.mjs`, y los mismos momentos en `BEATS` (`boxGeometry.ts`) |
| Cómo se abre la caja y cómo salen los cartones  | `web/coreografia.js`                   | `node web/empaqueta.mjs`, `node web/fija.mjs` y, si cambia mucho, la luz      |
| El logotipo de un aliado                        | `LOGOS` en `tapas.py`                  | `python tapas.py` y `node web/fija.mjs`                                       |
| Qué aliado va en cada cartón, o su tamaño       | `PAQUETES` en `geometria.py`           | `python tapas.py`, la luz completa y `node web/fija.mjs`                      |
| El logotipo impreso en la caja                  | `impresion.py`                         | `python impresion.py`                                                         |
| La textura del cartón                           | `kraft.py`                             | `python kraft.py`                                                             |
| La fotografía de la portada                     | `camara.py`, `manos.py` y `calibra.py` | Todo, en ese orden: los puntos de esos tres guiones se midieron sobre la foto |

Después de cualquier cambio, revisa la historia en el celular y en el
computador, bajando y subiendo.

## La luz completa

Esto vale para la caja de cartones; la de productos tiene sus propios pasos más abajo.

La luz se calcula una vez en Blender y se guarda en una imagen, así el celular
no la calcula. En un computador de doce hilos tarda unos quince minutos.

```bash
node web/exportar.mjs
python kraft.py
python impresion.py
python tapas.py
blender -b --factory-startup -P caja.py -- glb
node web/glb.mjs
rm out/luz-*.npy
rm -r out/tandas
BLENDER=/ruta/a/blender python hornea.py
python luz_web.py
```

Para `calibra.py` hace falta antes una imagen con cada luz sola:

```bash
blender -b --factory-startup -P caja.py -- foto --solo cenital --salida solo-cenital.exr
```

y lo mismo con `frontal`, `lateral`, `trasera` y `mundo`.

## La caja con productos

| Quiero cambiar                                     | Edito                               | Corro                                       |
| -------------------------------------------------- | ----------------------------------- | ------------------------------------------- |
| La etiqueta de un producto                         | Su imagen en `productos/graficas/`  | Pasos 1 y 6                                 |
| Encuadres de la cámara                             | `web/productos/encuadres.js`        | Paso 6                                      |
| Cómo salen los productos                           | `web/productos/coreografia.js`      | Pasos 3 y 6; si cambia mucho, también 4 y 5 |
| El paso de la crema dental y el jabón a la vitrina | `web/productos/vuelo.js`            | Paso 6                                      |
| La forma o la medida de un producto                | `productos/bolsas.py` o `formas.py` | Todos                                       |

```bash
export CAJA=productos

# 1. Etiquetas: las junta en una sola imagen
python -m productos.atlas

# 2. Formas: infla las cinco bolsas y arma los nueve productos (un minuto)
python -m productos.bolsas
python -m productos.modelos

# 3. Movimiento: falla si algo se atraviesa en algún momento
node web/exportar.mjs
python -m productos.choques

# 4. Modelo
blender -b --factory-startup -P caja.py -- glb
node web/glb.mjs

# 5. Luz (trece minutos en un computador de doce hilos)
rm out/productos/luz-*.npy
rm -r out/productos/tandas
BLENDER=/ruta/a/blender python hornea.py
python luz_web.py

# 6. Lo que carga el sitio
node web/empaqueta.mjs
node web/fija.mjs
```

Con las imágenes de `fija.mjs` se dibuja la historia mientras llega el 3D:

- `caja-en-la-foto.webp`: la caja como está en la foto.
- `apertura/`: 24 momentos, desde que empieza a girar hasta que queda abierta. Son
  livianas porque solo se ven en movimiento.
- `caja-abierta.webp`: el final, nítido. También la ve quien navega sin animaciones.

El guion escribe además `productBoxFrames.json`, en `apps/la-nieve/src/components/`,
con el momento de cada imagen y el recorrido de la caja en la pantalla. Para los
cartones es `cartonBoxFrames.json`. **Hay que correrlo siempre que cambie algo de cómo
se ve la caja**: si no, se nota cuando el 3D la releva. Si cambian el recorrido de la
foto o la ola (`recorrido.js`, `escena.js`), hay que cambiarlos también en
`boxGeometry.ts`.

Si la imagen de una etiqueta cambia de tamaño, haz además el paso 4. El 5 solo hace
falta si cambian mucho sus colores: la luz lleva el reflejo de unos productos en
otros.

### De dónde sale cada etiqueta

Todas se enderezaron a partir de las piezas de `public/images/advertising/`. Lo
que la pieza no deja leer se borró y lo que no muestra va del color del borde: no
hay textos ni sellos inventados. Con el arte oficial de cada empaque basta
reemplazar la imagen.

| Producto   | Pieza                           | Qué se retocó                                                                                        | Qué falta                                                          |
| ---------- | ------------------------------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Leche      | `alpina.png`                    | Se completó lo que tapa el vaso: el costado de la vaca y la esquina azul. Se quitó un sello ilegible | La esquina inferior derecha, la espalda y los textos de los sellos |
| Bon Yurt   | `alpina.png`                    | Se desenrolló la etiqueta; la tapa muestra las hojuelas de la cúpula                                 | La cúpula desde arriba, la espalda, dos renglones y medio octágono |
| Electrolit | `electrolit.png`                | Se completó el pie, que tapan las fresas. Se quitaron dos renglones ilegibles                        | Costados, espalda, pie y los dos renglones                         |
| Colgate    | `colgate-palmolive.png`         | Se quitaron los renglones ilegibles                                                                  | Las otras cinco caras y esos renglones                             |
| Protex     | `colgate-palmolive.png`         | Se quitaron tres renglones ilegibles y la sombra del pie                                             | Las otras cinco caras y esos renglones                             |
| Milo       | `nestle-alimentos-20260914.jpg` | Se quitaron cuatro textos pequeños ilegibles                                                         | Espalda, fuelle y esos textos                                      |
| KLIM       | `nestle-alimentos-20260914.jpg` | Se quitaron la tabla y dos rótulos ilegibles                                                         | La tabla, los rótulos y la espalda                                 |
| Dog Chow   | `nestle-purina.png`             | Se quitaron los textos de los seis recuadros y un renglón del hexágono                               | Esos textos, los fuelles y la espalda                              |
| Felix      | `nestle-purina.png`             | Se quitaron tres textos pequeños ilegibles                                                           | El sello inferior y la espalda                                     |

La empresa decidió dejar las etiquetas así: la cámara no alcanza a ver la espalda.

Las medidas salen de las fichas públicas de cada producto. De KLIM 140 g y Dog
Chow 475 g no se encontraron: se tomaron de sus proporciones en la pieza.

La crema dental y el jabón terminan encima de la pieza de Colgate-Palmolive. Si
cambia esa imagen, hay que medir otra vez su lugar en `EMPAQUES` (`vuelo.js`) y el
recorte de `.delivered` en `AlliesShowcase.module.css`.

## Qué es cada archivo

- `web/historia.js`: traduce el avance del scroll en foto, ola, cámara y
  apertura. En celular acomoda la caja en el espacio que deja el texto.
- `web/escena.js`: dibuja con three.js el modelo, la luz horneada y la foto.
- `web/coreografia.js`: ángulos de las solapas y salida de los cartones. La usan
  la web y Blender.
- `web/encuadres.js`: la cámara y el lugar de la caja en cada momento.
- `web/recorrido.js`, `web/camara.js`, `web/mapa.js` y `web/paquetes.js`: el
  avance del scroll, la cámara, la carga de texturas y los cartones.
- `web/productos/`: movimiento, encuadres, brillos y vuelo de los productos.
- `productos/pelicula.py` y `bolsas.py`: inflan las bolsas como película plástica,
  con sus sellos y arrugas.
- `productos/formas.py`, `envases.py` y `modelos.py`: botella, vaso y cajas, y el
  armado de los nueve.
- `productos/choques.py`: comprueba que nada se atraviese.
- `geometria.py`: forma de la caja, medida en metros.
- `caja.py`: la misma caja en Blender, con sus materiales y luces.
- `camara.json`, `pesos.json` y `estudio.json`: cámara de la foto, luz de la
  tienda y luz del fondo azul.
- `out/` y `tex/`: archivos de trabajo. Se regeneran y git no los guarda.
