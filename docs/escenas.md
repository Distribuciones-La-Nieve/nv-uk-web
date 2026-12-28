# Escenas de La Nieve y Unimarka

Guía de las escenas con las que cada marca cuenta su inicio, su historia y sus consejos. Se aprobaron el 2026-12-23 y están en las páginas públicas; la caja con productos, el 2026-12-24.

## Qué reemplazaron

Después de la portada, los dos sitios eran la misma plantilla con otros colores. Se conservó lo que funcionaba y cada escena corrige un problema concreto.

| Sección            | Qué se conservó                             | Qué la volvía genérica                                                        | Componente anterior |
| ------------------ | ------------------------------------------- | ----------------------------------------------------------------------------- | ------------------- |
| Aliados            | Todos los logotipos y las piezas de campaña | Un carrusel que pasaba solo y no decía qué vende cada aliado                  | `Brands`            |
| Cobertura          | El mapa, las bodegas y sus fotos            | Repetía la cantidad de departamentos y los puntos vecinos se tapaban entre sí | `WarehouseMap`      |
| Clientes           | WhatsApp directo con el mensaje escrito     | Seis miniaturas iguales, sin decir qué gana cada negocio                      | `CustomerChannels`  |
| Tecnología         | Los tres temas y sus fotos                  | Tres columnas centradas con texto debajo                                      | `Innovation`        |
| Somos: historia    | Los dos momentos que la empresa aprobó      | Dos tarjetas unidas por una línea                                             | `CompanyTimeline`   |
| Cultura: tres tips | Don Tulio, Doña Ceci y sus videos           | Tres tarjetas que había que abrir una por una                                 | `CultureTopics`     |

Los componentes anteriores siguen en `packages/site-kit/src/components`, junto con los que usaban (`Stats` y `CultureFlipCard.module.css`), pero ninguna página los usa. Se pueden borrar cuando se decida; hay otra copia en `.tmp/respaldo-secciones-20261223`, una carpeta local que git ignora. Para volver a usar `Brands` hay que recuperar también su animación, `marquee`, que se retiró de `globals.css`. La composición de la portada (`Hero`) no cambió.

## Cómo se mueve cada marca

- **La Nieve** avanza con el scroll: olas y curvas en S tomadas del cuerno del logotipo, una sola cámara que no se corta y nada que rebote.
- **Unimarka** responde al toque: círculos que crecen, burbujas que se arrastran y un rebote corto. Con el scroll casi nada se mueve.

Las dos comparten datos, mapa y lógica; cambia el gesto. El scroll siempre es el del navegador: en La Nieve algunas escenas quedan fijas mientras avanza, pero nunca lo frenan, y la historia de la caja se puede saltar con el teclado.

## Dónde está cada una

| Sección             | La Nieve                                                                            | Unimarka                                                              |
| ------------------- | ----------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Inicio: entrega     | `ProductBoxStory`: la caja sale de la foto, gira y se abre con productos de aliados | —                                                                     |
| Inicio: aliados     | `AlliesShowcase`: todos los logos junto a una sola pieza grande\*\*                 | `AlliesCluster`: los logos flotan dentro de un gran círculo           |
| Inicio: cobertura   | `CoverageSection`\*: una ola enciende los departamentos                             | `CoverageSection`\*: crecen en círculo desde Bogotá                   |
| Inicio: clientes    | `CustomerDestinations`: una foto que cambia con una ola                             | `BusinessWorlds`: el isotipo es la escena; cada burbuja es un negocio |
| Inicio: tecnología  | `TechnologyScreens`: la cámara entra por la pantalla de cada foto                   | `TechnologyBubbles`: dentro de cada foto ya se ve la siguiente        |
| Somos: historia     | `CompanyHistory`\*: del oriente al país, con el scroll                              | `CompanyHistory`\*: el mismo recorrido, arrastrando una burbuja       |
| Cultura: un tip     | `ExpiryQueue`: Don Tulio pide ordenar la leche por vencimiento                      | —                                                                     |
| Cultura: otros tips | `CultureTips`\*: los videos empiezan solos al llegar a ellos                        | `CultureTips`\*: igual, con círculos en lugar de olas                 |

Las marcadas con \* viven en `packages/site-kit/src/components` y tienen una versión por marca. Las demás, en `apps/<marca>/src/components`.

\*\* Primero van los cinco aliados principales de La Nieve (Colgate-Palmolive, Alpina, Nestlé Alimentos, Electrolit y Purina) y después los demás. **Todos los logos se ven del mismo tamaño**, por decisión de la empresa: unos más grandes les restan importancia a los otros. El orden es el de `allies.logos` en `site.config.ts`; el catálogo de Aliados comerciales sigue el mismo, en una sola lista.

## Cómo se conectan

- `HomePage` y `CulturePage` son plantillas compartidas. Cada app les entrega sus escenas desde `page.tsx`, con el tipo `HomeScenes` o la propiedad `handsOn`, así ninguna marca descarga las de la otra.
- Las piezas comunes para armar una escena (logotipos, fotos de los negocios, cámara, WhatsApp) salen de `@corporativo/site-kit/scenes`. Es una entrada aparte para que una escena no arrastre las páginas completas.
- Los textos están en `site.config.ts` de cada marca (`channels.items`, `innovation`, `about`), los consejos en `cultureTips.ts` y los momentos de la historia en `timelineContent.ts`.

## Reglas para cambiarlas o crear otra

- La versión quieta es el CSS de base. La animada vive en `@media (scripting: enabled) and (prefers-reduced-motion: no-preference)` y en la misma consulta de `gsap.matchMedia`, así no hay saltos al cargar.
- Sin JavaScript o con movimiento reducido se leen los mismos textos y se ven las mismas fotos.
- Los efectos usan `useSafeEffect`, y una escena que puede arrancar tarde revisa antes que su versión animada siga puesta. Por qué, en la [guía del proyecto](../PROJECT_GUIDE.md#que-se-vea-en-cualquier-equipo).
- Todo se maneja también con teclado, y ningún contenido depende del cursor.
- El nombre accesible de un botón incluye el texto que se ve en él, para que también sirva a quien maneja la página con la voz.
- Un dedo que sube o baja siempre desplaza la página.
- Colores solo de los tokens de la marca. Sin tarjetas, líneas de ruta, collages ni partículas de fondo.
- Todas empiezan a la misma distancia del borde que el logotipo y el pie: `--margin: var(--gutter)`. En pantallas anchas el contenido no pasa de `max-w-page` (`--container-page`).
- Una escena mide lo mismo desde el primer pintado, haya cargado o no lo que la anima. Si creciera después, la página saltaría o habría que renunciar a la animación.
- El botón de WhatsApp se aparta solo cuando debajo hay texto, controles o logotipos. Un punto pequeño que no es ninguna de esas cosas, como las ciudades del mapa, se marca con `data-keep-clear` para que también lo respete.
- El mapa de fondo es siempre el país completo (`COUNTRY_OUTLINE`, en `colombiaMap.ts`) y la cobertura se pinta encima. No se arma con lo que «sobra»: un departamento con cobertura en una marca y sin ella en la otra se quedaría sin dibujar. San Andrés y Providencia no aparece, por decisión de la empresa.
- Líneas de un píxel. Si dos piezas se juntan en una fracción de píxel, el navegador deja ver lo que hay detrás. Pasa con Windows al 125 o 150 %, con el zoom y en casi todos los Android; con densidad 1 no se nota, así que hay que revisar también con 1,1, 1,25, 1,5, 2,625 y 2,75. Para evitarlas:
  - Detrás de la unión va el color de las piezas, nunca el de la página. Entre dos secciones, la de abajo sube un píxel sobre la de arriba.
  - Una foto termina un poco antes del borde, debajo de la ola que la cubre.
  - El fondo de un elemento fijo mientras la página avanza (`position: sticky`) es el color de lo que sigue debajo: a veces gana una fila y el navegador la llena con ese color.
- Lo que se mueve en cada cuadro se dibuja con lo mínimo: el mapa es un trazo por color y no uno por departamento, y la foto que otra tapó se oculta.
- Fuera de la pantalla no se trabaja: cuando la historia de la caja queda atrás, el 3D deja de dibujarse hasta que se vuelve a ella.
- En celulares de triple resolución, las fotos grandes se piden al doble (`(min-resolution: 2.5dppx)` en `sizes`): no se nota y la portada aparece medio segundo antes.
- En `sizes`, las alturas se escriben en `vh`. Con `svh`, Chrome pedía en celulares la versión de computador y después la correcta: el doble de peso para la misma foto.
- Se mantienen `#cobertura` y `#canales`: las rutas heredadas `/cobertura` y `/clientes` llegan ahí.
- Con el celular acostado (`(min-width: 40rem) and (orientation: landscape) and (max-height: 30rem)`) el mapa y los tipos de negocio usan la distribución de dos columnas del computador, más apretada: el país y las ciudades caben juntos en la pantalla. La historia de La Nieve le da más ancho al texto y achica el año, para que el párrafo termine antes de la curva.
- Cuando dos textos se turnan en el mismo sitio, el que se va termina de salir antes de que entre el otro. Si se cruzan, por un instante no se lee ninguno.
- Un título que crece con el ancho mira también el alto (`min(9vw, 9svh)`). Sin eso, con el celular acostado una sección tenía la letra casi al doble de la portada.
- Celulares y computadores se prueban con la altura que deja el navegador: 390 × 664 y no solo 390 × 844; 1366 × 625 y no solo 1366 × 768. En el celular apareció el único choque entre la caja y su texto; en el computador, la curva de los aliados cruzaba sobre las marcas en trece de diecinueve tamaños de ventana.
- Una curva que se estira con la sección no sabe dónde termina el texto. En `AlliesShowcase` lo resuelven las filas `4fr 1fr` de la vitrina: reservan debajo del texto el quinto del alto por donde pasa la curva, sin importar los renglones.
- El cuerno del menú de celular es una imagen suelta y tampoco sabe dónde están los enlaces: se revisa con el menú abierto, en pantallas bajas y acostadas. En siete de veinticuatro tamaños pasaba detrás de «PQRS».

## Dónde se aplica cada principio de interacción

| Principio                           | Dónde                                                                                                      |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Expandir el mismo elemento          | `AlliesCluster`, `BusinessWorlds` y `TechnologyBubbles`: la burbuja que se toca es la que crece            |
| Revelar con máscaras                | Olas en `AlliesShowcase`, `CustomerDestinations` y `CoverageSection`; círculos en Unimarka                 |
| Una sola cámara, sin cortes         | `ProductBoxStory`, `TechnologyScreens`, `CompanyHistory` y el acercamiento de `CoverageSection`            |
| Límite elástico                     | La burbuja de `CompanyHistory` en Unimarka: si se suelta antes de tiempo, vuelve                           |
| Pulso que indica qué se puede tocar | `TechnologyBubbles` hace dos ondas y se queda quieta; la burbuja de `CompanyHistory` se asoma una sola vez |
| Cambio de icono con desenfoque      | «Ver» y «Pausar» en `CultureTips`                                                                          |
| Respuesta inmediata                 | Un video se abre al tocarlo aunque tarde; las fotos tienen una miniatura borrosa (`photoPlaceholders.ts`)  |
| Zonas de toque amplias              | Botones de 44 px o más; en el mapa gana la ciudad más cercana al dedo                                      |
| Se puede interrumpir                | Todas: cada animación sigue desde donde va, y con el scroll funciona en los dos sentidos                   |

## Los videos de Cultura

- Cada video empieza solo cuando su bloque llega al centro de la pantalla y se queda ahí un cuarto de segundo. Quien pasa de largo no descarga nada.
- Se reproduce uno a la vez y en silencio: es la condición de los navegadores para que un video empiece solo. Los archivos publicados no llevan audio; los originales, en la misma carpeta, sí tienen voz.
- Se detiene al salir de la pantalla y vuelve a empezar en la siguiente visita. Si la persona lo pausa, no empieza solo de nuevo.
- Con movimiento reducido, ahorro de datos o conexión 2G queda la ilustración con el botón «Ver».

Para agregar un consejo:

1. Añadirlo en `packages/site-kit/src/config/cultureTips.ts`. `file` es el nombre común de la ilustración y del video.
2. Poner la ilustración en `apps/<marca>/public/images/tips/<file>.jpg`, con el mismo encuadre que el primer cuadro del video: se funde con él al empezar.
3. Generar el video en dos formatos, en `apps/<marca>/public/videos/tips/`:

```bash
ffmpeg -i original.mp4 -an -c:v libaom-av1 -cpu-used 5 -crf 46 -b:v 0 -g 96 -row-mt 1 -tiles 2x1 -pix_fmt yuv420p -movflags +faststart <file>-20261223.av1.mp4
ffmpeg -i original.mp4 -an -c:v libx264 -preset medium -crf 27 -profile:v high -pix_fmt yuv420p -g 48 -movflags +faststart <file>-20261223.mp4
```

La fecha es parte del nombre para que los navegadores no usen una copia guardada; está escrita en `CultureTips.tsx`.

## La caja en 3D

La caja de la foto se reconstruyó en Blender con sus medidas, su cartón y su logotipo. Se compararon cuatro técnicas con el mismo movimiento; el parecido se midió contra el render final de Blender, que es la referencia (SSIM: 1 es idéntico; ΔE: 0 es el mismo color).

| Técnica                                           | Parecido           | Descarga en computador | Memoria                  | Qué permite                                                   |
| ------------------------------------------------- | ------------------ | ---------------------- | ------------------------ | ------------------------------------------------------------- |
| **Three.js con la luz calculada antes** (elegida) | SSIM 0,94 · ΔE 2,0 | 795 KB en total        | Unos 36 MB de luz en GPU | Girar, abrir y seguir el cursor en cualquier tamaño y nitidez |
| Three.js con luces en vivo                        | SSIM 0,90 · ΔE 7,7 | Algo menor             | Menor                    | Lo mismo, pero el cartón se ve plano y sin sombra entre cajas |
| Secuencia de imágenes (120 cuadros)               | Idéntico al render | 1,4 a 5,6 MB           | De 590 a 2.370 MB        | Solo el recorrido grabado; hay que repetirla por cada formato |
| Foto con mapa de profundidad (2,5D)               | La foto misma      | La menor               | La menor                 | Un paralaje corto: no puede girar ni abrir la caja            |

Las cifras son de la primera versión, con cartones; las de los productos están más abajo. La luz se calculó en once momentos de la apertura y el navegador pasa de uno a otro, así que las sombras cambian mientras la caja se abre. `three` no es una dependencia del proyecto: es un archivo propio que se pide cuando la portada ya terminó de cargar, y arranca por partes para que la página siga respondiendo mientras tanto. Con ahorro de datos o con movimiento reducido no se descarga nada y queda una imagen fija.

### Si la persona baja antes de que el 3D esté listo

Ve la misma historia. La empieza un dibujo plano, sin 3D, que usa la foto que ya está en la portada: el azul se retira, la foto crece hacia las manos, pasa la ola y queda la caja, que se abre con el scroll. El 3D lo releva cuando llega. La página mide lo mismo desde el principio, así que nada salta. `data-mode`, en `BoxStory`, dice quién dibuja:

| Estado       | Cuándo                                                                                    | Qué se ve                                                                                         |
| ------------ | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Sin atributo | Antes de que la página responda                                                           | La portada, sin cambios                                                                           |
| `flat`       | Mientras llega el 3D; hasta el final si falla, si va a saltos o si no hay tarjeta gráfica | El recorrido completo en plano. La caja se abre en 24 imágenes, como en una película              |
| `relay`      | El 3D llegó y el dibujo plano muestra la imagen que toca                                  | Los dos, durante 0,2 segundos: uno aparece lo mismo que el otro se va                             |
| `live`       | El 3D ya relevó al dibujo plano                                                           | El recorrido completo en 3D, con los productos que van a la vitrina de aliados                    |
| `static`     | Ahorro de datos o 2G; si el navegador no deja dibujar, o si no llega nada con qué hacerlo | La versión quieta. Con movimiento reducido o sin JavaScript se ve igual, y el atributo no se pone |

El relevo no se nota porque los dos muestran lo mismo:

- Las imágenes se toman del mismo 3D, con la misma cámara y en el mismo lugar de la pantalla. `flatStory.ts` hace el dibujo plano y `boxGeometry.ts` tiene las cuentas, que son las de `recorrido.js` y la ola de `escena.js`: si cambian en un lado, cambian en el otro.
- El 3D entra con la caja tan abierta como estaba dibujada, aunque al scroll le falte o le sobre un poco. Esa diferencia se pierde al seguir bajando.
- Si al dibujo le falta la imagen que toca, el 3D espera a que llegue o falle. También espera si la vitrina de aliados ya está a la vista: ahí los productos no pueden salir de la caja.

La foto nítida y la apertura (unos 430 KB) se piden apenas carga la página. El 3D (1 MB) sale detrás, para no quitarles la red. Si un paso de su arranque tarda más de 30 ms, los demás esperan a que la persona haga una pausa, como mucho dos segundos.

Hasta el 26 de diciembre de 2026, quien bajaba antes de que llegara el 3D no veía el acercamiento a las manos. Hasta el 28, sí, pero la caja se quedaba casi cerrada y, al llegar el 3D, corría a alcanzar el scroll: parecía que se reiniciaba.

En celular la caja usa el espacio que deja el texto: primero baja y, si no alcanza, se encoge.

### Equipos sin tarjeta gráfica, o con una débil

Sin tarjeta gráfica, o con su controlador desactivado, el 3D lo dibuja el procesador, a 3 cuadros por segundo. `graphicsCard.ts` lo averigua antes de pedirlo: en esos equipos no se descarga y la historia sigue en plano, a 44.

Una tarjeta débil sí alcanza a mostrarlo. Mientras el 3D se mueve, `BoxStory` suma lo que cada cuadro pasa de 45 ms. Al juntar 600 ms vuelve el dibujo plano, por el resto de la visita. Un tropiezo suelto no alcanza.

Si en 20 segundos no llega ni una imagen de la caja ni el 3D, por ejemplo porque se cayó la red apenas abrió la página, queda la versión quieta. Antes se leían los textos sobre el azul, sin la caja.

Las fuentes, y cómo cambiar un producto o el movimiento, están en [assets/caja-3d](../assets/caja-3d/README.md).

## Los productos de la caja

Son nueve, de los cinco aliados principales: leche y Bon Yurt de Alpina, Electrolit, crema dental Colgate y jabón Protex, Milo y KLIM de Nestlé, Dog Chow y Felix de Purina. No hay licores ni cigarrillos.

Antes salían nueve cartones con logotipos. Esa versión se conserva de respaldo con todos sus archivos: para volver a ella basta usar `CartonBoxStory` como `Opening` en `apps/la-nieve/src/app/page.tsx`. La ruta de laboratorio donde se compararon las dos se retiró.

### Cómo se hicieron

Son formas sencillas con la etiqueta tomada de las piezas publicitarias y con la luz y las sombras calculadas antes en Blender, como la caja. Se compararon cuatro maneras con la misma cámara, la misma luz y el mismo movimiento. El parecido se midió contra los modelos completos (SSIM: 1 es idéntico) y el tiempo es el de un cuadro en un celular simulado con el procesador a un cuarto.

| Técnica                                                   | Parecido    | Triángulos | Modelo y etiquetas       | Un cuadro | Qué pasa                                                                                                     |
| --------------------------------------------------------- | ----------- | ---------- | ------------------------ | --------- | ------------------------------------------------------------------------------------------------------------ |
| **Modelos simplificados con etiquetas de foto** (elegida) | 0,98        | 59.000     | 448 KB                   | 8,8 ms    | Las bolsas conservan arrugas y sellos                                                                        |
| Modelos completos                                         | 1           | 366.000    | 935 KB                   | 12,3 ms   | A la vista no se distinguen de los anteriores                                                                |
| Tarjetas planas (2,5D)                                    | 0,71 a 0,82 | 29.000     | 278 KB, más la caja      | 8,4 ms    | La botella, el vaso y la crema dental pierden el volumen cuando la cámara los ve desde arriba                |
| Secuencia de 120 imágenes                                 | Idéntico    | Ninguno    | 1,3 a 4,6 MB por formato | —         | Ocupa de 474 a 593 MB de memoria, no sigue el cursor y no puede llevar los productos a la vitrina de aliados |

En total descarga unos 300 KB más que la caja de cartones, también después de cargar la página. La memoria de sus texturas es algo menor (60 MB contra 66).

### El paso a los aliados

Al terminar la historia, la crema dental y el jabón dejan la caja y se posan en su lugar dentro de la pieza de Colgate-Palmolive, la primera de la vitrina. `AlliesShowcase` los espera siempre; si la caja no se anima, la pieza se ve completa desde el principio. Los demás suben con la caja. Al devolverse, hacen el camino contrario. Se descartaron dos alternativas:

- **Cada producto hacia su logo.** En computador cruzan entre 300 y 1.000 px de lado, por encima del título. En celular los logos quedan más abajo que la pieza, así que los productos flotarían sobre ella y sobre el botón de WhatsApp durante más de una pantalla. Además, al llegar tapan justo lo que hay que tocar.
- **La botella hacia la pieza de Electrolit.** La vitrina abre con Colgate-Palmolive, el primero del orden acordado, y la de Electrolit no está a la vista en ese momento.

### Las etiquetas

Las piezas publicitarias no dejan leer los textos pequeños ni muestran todas las caras. Esos textos se borraron y las caras que no se conocen van de color liso: no se inventó nada. La empresa decidió dejarlas así, porque la cámara no llega a ver la espalda de los productos. Si algún día se quieren exactas, basta reemplazar las imágenes por los artes de impresión; el detalle de cada una está en [assets/caja-3d](../assets/caja-3d/README.md#de-dónde-sale-cada-etiqueta).

## Lo que falta: «Nuestra operación»

La escena de recepción, almacenamiento, preparación, despacho, transporte y entrega no se hizo. El repositorio no tiene fotos de esas etapas ni un texto validado que diga cómo se trabaja en cada una, y no se inventaron. Hoy la historia pasa del contenido de la caja a los aliados y a la cobertura sin que se note el hueco.

Para hacerla bastan cinco fotos de una misma mañana en la bodega; la entrega ya existe en la portada.

| Foto           | Qué debe verse                                                            |
| -------------- | ------------------------------------------------------------------------- |
| Recepción      | La caja recién bajada, sobre una estiba, con el muelle y el camión detrás |
| Almacenamiento | La misma caja en un estante a la altura de los ojos y el pasillo en fuga  |
| Preparación    | La caja abierta sobre la mesa, con productos de aliados adentro           |
| Despacho       | La caja cerrada en una carretilla, cruzando la puerta hacia el camión     |
| Transporte     | La caja dentro del furgón con las puertas abiertas                        |

Cómo tomarlas para que la cámara pase de una a otra sin corte:

- La misma caja en todas, con el logotipo de frente, en el centro y ocupando un tercio del ancho.
- Cámara a la altura de la caja, con el mismo lente (35 mm) y a la misma distancia. Mejor con trípode.
- Horizontales, de 4.000 px de ancho o más, con aire a la izquierda para el texto y arriba para el recorte de celular.
- Luz de día entrando por la izquierda, como en la foto de la portada.
- Personas de espaldas o solo sus manos. Si se ven rostros, con autorización firmada.

## Textos nuevos

Los títulos y descripciones que ya estaban en el sitio no cambiaron, salvo el título de clientes de Unimarka. Estos se aprobaron con las escenas; el segundo texto de la caja lo escribió la empresa:

| Dónde             | Texto                                                                                                                                                                                                                                                         |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| La caja, La Nieve | «La historia detrás de cada entrega» · «Antes de llegar a tus manos, cada caja pasa por el equipo que la recibe, la prepara y la lleva.» · «Mucho más que productos» · «Hay una red de aliados que comparte nuestro compromiso de llegar cada día más lejos.» |
| Clientes          | Una frase por negocio, en `channels.items` de cada marca. En Unimarka, además, «Cada negocio tiene su propio mundo»                                                                                                                                           |
| Aliados           | «Elige un aliado para ver sus productos.» · «Escríbenos» · WhatsApp: «Hola, me interesan los productos de … que distribuye …»                                                                                                                                 |
| Cobertura         | «15 departamentos y 10 ciudades con bodega.» (La Nieve) · «10 departamentos y 4 ciudades con bodega.» (Unimarka)                                                                                                                                              |
| Cultura           | «Un buen consejo hace crecer tu negocio. Deja que Don Tulio te acompañe con una idea para poner en práctica.» (o Doña Ceci)                                                                                                                                   |
| Don Tulio         | «¿Cuál va adelante? Toca la que vence primero.» · «Esa vence después. Busca la fecha más cercana.» · «Mira el mes: marzo llega antes que abril.» · «¡Eso es! ¿Y la que sigue?» · «Vas muy bien. Falta una.» · «¡Listo! Sale primero lo que vence primero.»    |

## Datos que conviene confirmar

- **Cobertura:** la configuración calcula 46,88 % y 31,25 % del país. Cuenta a Bogotá entre los departamentos, pero divide entre 32. El inicio ya no muestra esos porcentajes. Los textos de la historia sí los mencionan («47 % del país» y «31 % del país») y se dejaron como están.
- **Llanos Orientales:** la historia de cada marca empieza en Arauca, Casanare, Vichada y Meta. No hay un documento de la empresa que diga cuáles eran.
- **Videos de los consejos:** el letrero que aparece en `promociones` está en inglés. Además se ven marcas que no están entre los aliados: Kellogg's en el de rotación de La Nieve y Tide en el de precios de Unimarka.

## Lo que se descartó

El juego de Unimarka en Cultura, en el que Doña Ceci pedía pasar un paño por la tienda, no gustó. Ese consejo quedó como video.
