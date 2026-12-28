# Guía del monorepo corporativo

## Objetivo

Mantener dos sitios corporativos espejo —Distribuciones La Nieve y Unimarka— como aplicaciones separadas, con identidad y contenido propios, sobre una única implementación compartida.

## Principios de arquitectura

1. Las aplicaciones viven en `apps/la-nieve` y `apps/unimarka`.
2. Los componentes, hooks, estilos y plantillas reutilizables viven en `packages/site-kit`.
3. Cada app conserva sus propios assets, metadata y `site.config.ts`; los recursos realmente comunes pueden vivir una sola vez en `packages/site-kit/src/assets`.
4. Las rutas pueden duplicar solo el archivo de entrada; la interfaz de página no se duplica.
5. Una nueva ruta corporativa debe crearse en las dos apps y su plantilla debe añadirse una sola vez al paquete compartido.
6. Ningún componente compartido puede importar directamente la configuración de una marca.

## Reglas de contenido

1. Los archivos locales del proyecto son la fuente principal.
2. El sitio público anterior de La Nieve no se usa como fuente visual ni textual.
3. No se publican años de experiencia, cifras, cobertura, clientes, aliados, marcas, sedes o canales no verificados.
4. Las cifras, la cobertura y los pilares demo solicitados para construir esta fase deben identificarse explícitamente como ejemplos pendientes de validación.
5. La misión, la visión y los cinco valores suministrados se conservan literalmente en `packages/site-kit/src/config/corporateContent.ts`; no deben duplicarse ni presentarse como contenido demo.
6. Los logotipos suministrados se configuran por marca: `MarcasNV` solo alimenta La Nieve y `MarcasUK` solo alimenta Unimarka. Su publicación definitiva requiere autorización.
7. Los cambios de contenido propio se realizan en el `site.config.ts` de la marca correspondiente; los contenidos verdaderamente compartidos se centralizan en `packages/site-kit/src/config`.
8. El contenido legal provisional no sustituye una revisión jurídica ni debe presentarse como política definitiva.

## Reglas de desarrollo

1. Leer `AGENTS.md` y la documentación local de la versión instalada de Next antes de modificar convenciones del framework.
2. Mantener TypeScript estricto, App Router y Server Components como opción predeterminada.
3. Aislar en Client Components solo navegación interactiva, tema y animaciones. El desplazamiento es el nativo del navegador: no usar librerías que intercepten la rueda o el dedo.
4. Mantener accesibilidad, responsive, dark mode, performance y `prefers-reduced-motion`.
5. Usar `next/image` y `next/link` para imágenes y navegación internas.
6. Todas las animaciones deben usar GSAP o CSS; cada efecto debe limpiar sus listeners y recursos al desmontarse. Lo que mueve o mide la página usa `useSafeEffect` en lugar de `useEffect`.
7. Evitar estilos inline de presentación. Se permiten valores dinámicos imprescindibles para transformaciones o progreso interactivo.
8. Documentar componentes y hooks exportados con JSDoc.
9. No eliminar ni alterar assets fuente dentro de `assets/`; las apps usan copias web en su propio `public/`. Los recursos compartidos generados o migrados se gestionan dentro de `packages/site-kit/src/assets/`.

## Identidad visual

Los tokens semánticos (`primary`, `accent`, `background`, etc.) se definen por clase de marca:

- `.brand-la-nieve`
- `.brand-unimarka`

Los HEX canónicos provienen de `assets/colores.txt` y se contrastaron con los PDF. Las inconsistencias encontradas en los manuales están comentadas en `packages/site-kit/src/styles/globals.css` y documentadas en el registro de fase.

Los componentes compartidos deben consumir tokens semánticos, no colores fijos de una marca. La Nieve conserva su paleta y usa un footer grafito. Unimarka conserva la paleta oficial como referencia, usa el azul principal en acciones y enlaces, reserva los rojos para acentos e indicadores y lleva el footer en el gris oficial. En modo oscuro los dos footers pasan a azul noche.

### Tipografía

Cada aplicación sirve sus propias fuentes desde `apps/<marca>/src/app/fonts/`, con su licencia `OFL.txt`, y las expone como `--font-brand-text` y `--font-brand-display`:

- La Nieve: Roboto para textos y Roboto Condensed para titulares y navegación, las dos del manual de marca.
- Unimarka: Signika Negative en ambos papeles. Es la opción libre más cercana a la del manual (HP Simplified, de licencia propietaria) y está pendiente de confirmación por la marca.

Los tamaños que se repiten son clases de `globals.css`. Una página nueva las usa y no define los suyos:

- `page-title`: el título de cada página interior, un paso por debajo del de la portada.
- `section-title`: el de cada parte de la página.
- `section-lead`: la frase corta que presenta una sección.

En secciones nuevas no se usan rótulos en mayúsculas espaciadas ni numeración decorativa. Ningún texto mide menos de 12 px.

### Márgenes

El logotipo, los títulos, las escenas, los formularios y el pie empiezan en la misma línea. Esa distancia es `--gutter` (`px-gutter`), y el contenido no pasa de 120 rem (`max-w-page`). Los márgenes propios de una página rompen esa línea; lo que cambia de un texto a otro es su ancho máximo.

Un bloque que acompaña al bajar (`sticky`) debe caber entero en la ventana de un portátil: lo que sobre queda fuera de la vista hasta el final de la página. Si puede ser más alto, se limita con `max-height` y su propio desplazamiento, como el índice de la política de datos, o solo acompaña desde cierta altura, como los canales de Proveedores.

### Encabezado

`Navigation` comparte estructura, pero cada marca lleva su propia librea. Los colores, alturas y formas salen de los tokens `--header-*` y `--shape-*` de `globals.css`.

- La Nieve: barra blanca con el cuerno de la abundancia recortado a la derecha, como en sus vehículos. Al bajar, una ola con el perfil del cuerno la tiñe de azul. La opción activa lleva el trazo del cuerno.
- Unimarka: barra blanca. La opción activa lleva debajo un punto rojo, el que el logotipo anterior tenía sobre la «i», y las burbujas del isotipo coronan el botón principal. Al bajar, el círculo de la U crece hasta volver la barra azul marino (`--header-scrolled-surface`); con el azul principal, el disco del logotipo se perdía. Entre 1280 y 1360 px el botón dice «Ser cliente».
- En las dos, la barra se aparta al leer hacia abajo y vuelve al subir o al recibir foco de teclado. El botón «Quiero ser cliente» abre WhatsApp.
- Cada pieza cambia de color cuando el borde la cruza. Los tiempos están en el bloque «Sincronía» de `Navigation.module.css` y hay que volver a medirlos si cambian los rótulos, el ancho del logotipo o los espacios.
- Los enlaces se muestran desde 1280 px. Por debajo aparece el botón «Menú», que abre un `<dialog>` nativo a pantalla completa y funciona incluso antes de que cargue JavaScript.

Los logotipos se muestran directamente, sin cápsula ni fondo y con proporción contenida. El de Unimarka cambió el 2026-12-22 (`logo-horizontal-20261222.png` y sus versiones blanca y de un solo color); por decisión del usuario, los colores del sitio siguen siendo los de antes.

### Modo oscuro

`ThemeToggle` es un interruptor (`role="switch"`) discreto a propósito: un icono de 20 px sin caja, del color de los enlaces, que pasa de luna a sol. Está siempre en la barra, en todos los tamaños. El cambio de tema es un fundido corto de la página con View Transitions; sin soporte, es inmediato.

Toda superficie nueva debe funcionar en los dos temas. El mapa de cobertura se dibuja con los colores de la marca, así que tiene versión nocturna sin otra imagen.

### Botón flotante de WhatsApp

`WhatsAppButton` está en todas las páginas menos en las legales y nunca tapa algo útil. Cuando su esquina está libre se ve entero; si debajo hay un texto, un control, un logotipo o una ciudad del mapa, se aparta y deja una pestaña en el margen, que también abre WhatsApp. Se aparta apenas estorba y solo vuelve cuando la página se detiene. En pantallas táctiles también se queda apartado mientras alguien escribe.

- Qué cuenta como útil está en `lib/contentUnder.ts`, y cuándo se mira, en `lib/stepAside.ts`. Una sección nueva no tiene que hacer nada.
- Un punto pequeño que no es texto, control ni imagen se marca con `data-keep-clear` para que también lo respete.
- El pie tiene su propio enlace a WhatsApp, para no depender del botón.

### Formularios

Todos los campos usan `FIELD_CLASS` (`lib/fieldClass.ts`): texto de 16 px, porque con menos un iPhone acerca la página al tocarlos, y un borde con contraste de 3:1. Las listas desplegables usan `SELECT_CLASS`, que agrega la misma flecha en todos los navegadores. Los desplazamientos que hace la página, como el que lleva al primer error de una PQRS, usan `lib/scrollToElement.ts`, que respeta el movimiento reducido.

Todos llevan `method="post"`. Sin él, enviar uno antes de que cargue el código dejaría los datos de la persona en la dirección de la página.

## Que se vea en cualquier equipo

Las escenas esconden contenido para mostrarlo en movimiento. Si el movimiento no llega, el contenido se tiene que ver igual.

### Si algo falla

- **Un efecto.** Con `useSafeEffect`, si algo falla en un navegador se anota en la consola y el contenido se queda como llegó. Con `useEffect`, React quitaría la página entera.
- **Una página.** `error.tsx` y `global-error.tsx`, en cada app, muestran `ErrorPage`: un aviso en español que invita a volver a cargar.
- **El código.** `LoadGuard` va escrito en el `<head>` y vigila que llegue. Si un archivo falla, recarga una vez. Si vuelve a fallar o tarda más de 15 segundos, voltea las reglas `@media (scripting: …)` y queda la versión sin JavaScript. Por eso esas reglas van siempre en el primer nivel de la hoja de estilos, y una escena que puede arrancar tarde revisa antes que su versión animada siga puesta. Solo actúa en producción.
- **Al cambiar de página.** Las animaciones de `gsap.matchMedia` terminan con `releaseMotion`, y solo con `media.revert()` si su función devuelve una limpieza propia. Deshacerlas cuando el elemento ya no está dejaba a Safari 15 y 16 hasta 8 segundos sin responder.

### Navegadores

La lista está en `browserslist`, en el `package.json` de la raíz: Chrome y Edge 109, los últimos de Windows 7 y 8; Firefox 115, y Safari 15.4. Si la lista cambia, hay que borrar `apps/*/.next/cache` antes de compilar: webpack no se entera y reutiliza el código anterior.

- **Colores mezclados.** Chrome 109 y Safari 15 no conocen `color-mix`, y Tailwind lo usa en todos sus tintes (`bg-primary/10`): ahí el fondo sale con el color entero y tapa el texto. Un tinte nuevo debajo de un texto se agrega al bloque `@supports not` de `globals.css`. En los estilos de una escena, el color se escribe ya mezclado.
- **Degradados.** `bg-linear-to-*`, no `bg-gradient-to-*`: el segundo no aparece en esos navegadores.
- **Curvas con `linear()`.** `element.animate` falla si el navegador no las conoce: se pregunta antes con `CSS.supports`.
- **Alto contraste de Windows.** Cambia los fondos por los suyos y un logotipo oscuro se pierde. Cada uno lleva su placa en `@media (forced-colors: active)`.
- **Nombres.** Ningún identificador se llama `publicidad`: los bloqueadores de anuncios lo esconden.

### Lo que se guarda

Las páginas se piden siempre al servidor (`Cache-Control`, en `next.config.ts`). Su código sí se guarda un año, porque cambia de nombre en cada compilación. Si un proxy guardara las páginas, después de publicar entregaría unas que piden código borrado.

## Navegación y páginas

La navegación compartida usa rutas reales, no anclas, salvo los redirects heredados que apuntan a secciones concretas del Inicio. El estado activo se deriva de `usePathname` y cada página interna genera metadata propia.

```text
/                            Inicio
/somos                       Misión, visión, valores y pilares
/aliados-comerciales         Aliados con logotipos configurados por marca
/cultura                     Tips, buenas prácticas y contenido de apoyo
/contacto                    Contacto
/trabaja-con-nosotros        Página independiente de oportunidades
/legal                       Entrada al área legal
/legal/tratamiento-de-datos  Tratamiento de datos
/legal/pqrs                  Peticiones, quejas, reclamos y sugerencias
```

`Legal` tiene un submenú unido visualmente a la barra. En escritorio debe abrir con hover y con foco de teclado, sin exigir un dispositivo apuntador; en móvil sus dos opciones deben aparecer dentro del menú a pantalla completa. Escape lo cierra y devuelve el foco, y elegir una opción también lo cierra.

Cada página nueva abre en su inicio. Al volver atrás se recupera la posición de lectura, y los enlaces con `#seccion` llevan a su sección (`RouteScroll`).

### Compatibilidad con rutas anteriores

```text
/nosotros  → /somos
/marcas    → /aliados-comerciales
/productos → /
/cobertura → /#cobertura
/clientes  → /#canales
```

Las redirecciones se mantienen como entradas delgadas en ambas aplicaciones. No deben volver a convertirse en páginas con contenido duplicado.

## Inicio compartido

La portada usa una única plantilla con configuración por marca y conserva este orden:

1. `Hero`: evolución interna del bloque `Together`. Su composición se eligió entre tres opciones el 2026-12-22: el azul de la marca recorta una sola foto, con una curva del logotipo en La Nieve y con el círculo de la U y sus burbujas en Unimarka. No lleva collages ni líneas decorativas. La frase corta (`home.eyebrow`) abre el párrafo en negrita, el título se parte en las líneas de `home.titleLines` y lo siguen dos acciones: «Quiero ser cliente» (WhatsApp) y «Quiero ser proveedor». En pantallas acostadas la foto va al lado del texto y en las verticales, arriba; el encuadre de cada foto está en `Hero.module.css`.
2. Entrega, solo en La Nieve (`ProductBoxStory`): la caja de la foto sale de la portada, gira y se abre con nueve productos de los cinco aliados principales. Al final, dos de ellos pasan a la sección siguiente. Envuelve al `Hero` y se ve desde el primer desplazamiento: la empieza un dibujo plano (`flatStory.ts`) y el 3D lo releva cuando llega. La versión anterior, con cartones, queda de respaldo en `CartonBoxStory`.
3. Aliados (`AlliesShowcase` en La Nieve y `AlliesCluster` en Unimarka): todos los logotipos a la vez. Al elegir uno se ven su pieza, sus marcas y un botón de WhatsApp. El orden de `allies.logos` es el de importancia; el tamaño es igual para todos.
4. Cobertura (`CoverageSection`, compartida): departamentos, ciudades con bodega y sus fotos, sobre un mapa dibujado en código (`config/colombiaMap.ts`) que siempre muestra el país completo. No muestra porcentajes.
5. Clientes (`CustomerDestinations` y `BusinessWorlds`): Tiendas; Minimercados y Supermercados; Mayoristas; Institucional; Bares y Licoreras; Otros. Cada negocio tiene su foto, una frase y un botón que abre WhatsApp con un mensaje que ya lo menciona. La Nieve no muestra Institucional.
6. Tecnología (`TechnologyScreens` y `TechnologyBubbles`): los tres temas, con las fotos de cada marca.

`HomePage` pone el orden y cada app le entrega sus escenas desde `page.tsx`. Cómo funcionan, sus reglas y qué falta está en [docs/escenas.md](./docs/escenas.md).

El mapa y los canales forman parte de Inicio mediante los identificadores `#cobertura` y `#canales` para recibir enlaces heredados.

## Páginas compartidas

- `Somos`: la historia de la empresa sobre el mapa (`CompanyHistory`), misión, visión y cinco valores literales compartidos, seguidos de pilares configurables por marca. `Nuestros valores` usa un componente editorial compartido, sin recortes de texto.
- `Aliados comerciales`: nombres y logotipos configurables por marca, dos por fila en celulares y hasta seis en las pantallas más anchas. Todos cubren la misma superficie, sea cual sea su forma. Para eso hace falta saber qué parte del archivo ocupa el dibujo: si se agrega o se cambia un logo, hay que añadir su medida en `config/allyLogoBounds.ts`. El carrusel de piezas mide lo que pida la más alta, sin pasar de la pantalla, y solo avanza cuando la siguiente ya cargó; en celulares también se pasa deslizando el dedo.
- `Cultura`: consejos de Don Tulio o Doña Ceci (`CultureTips`). Sus videos empiezan solos, de a uno y en silencio, al llegar a cada uno. En La Nieve, las fechas de vencimiento se practican en la página (`ExpiryQueue`).
- `Contacto`: canales corporativos, separados de cualquier proceso laboral.
- `Trabaja con nosotros`: invita a enviar el currículum. Cuando `CAREER_JOBS` (`config/careersContent.ts`) tiene alguna vacante, aparecen además la lista, sus filtros, el detalle y el formulario de esa vacante. Solo se publican vacantes reales.
- `Legal`, `Tratamiento de datos` y `PQRS`: rutas independientes, con contenido de muestra sujeto a revisión jurídica y operativa.

## Assets compartidos

El hero de las dos aplicaciones importa una única imagen física:

```text
packages/site-kit/src/assets/hero/together-store.png
```

Las cinco fotografías conceptuales de los valores están optimizadas como WebP y comparten una dirección visual corporativa:

```text
packages/site-kit/src/assets/values/integridad.webp
packages/site-kit/src/assets/values/compromiso-social.webp
packages/site-kit/src/assets/values/lealtad.webp
packages/site-kit/src/assets/values/respeto.webp
packages/site-kit/src/assets/values/emprendimiento.webp
```

No contienen texto incrustado, logotipos inventados ni marcas de agua, y sirven a las dos identidades mediante el mismo componente.

## Assets propios de cada aplicación

Las fotografías propias de cada marca se almacenan dentro de su app:

```text
apps/<marca>/public/images/
```

Las de personas, sedes y procesos son recursos provisionales: no deben confundirse con fotografías documentales de la empresa. Al reemplazar una imagen o un video, cambiar también su nombre (la costumbre es agregar la fecha) para que los navegadores no usen la copia guardada.

La historia de la caja carga sus archivos de `apps/la-nieve/public/box-story/`. Los generan los guiones de [assets/caja-3d](./assets/caja-3d/README.md) y no se editan a mano.

Los logos normalizados de aliados se sirven desde `apps/<marca>/public/brands/`. No se deben derivar etiquetas visibles desde nombres de archivo: el nombre accesible y comercial procede de la configuración de marca. Cada imagen debe usar ajuste contenido para conservar su proporción.

La Nieve configura `apps/la-nieve/public/faviconnieve.png` únicamente en su metadata; Unimarka no debe heredar ese favicon.

## Redes sociales

`socialLinks` centraliza LinkedIn, Instagram y Facebook en cada `site.config.ts`. Solo se admite una URL oficial y verificable. Cuando el valor es `null`, como ocurre actualmente en las dos marcas, el footer conserva el botón accesible en estado deshabilitado y no crea un enlace falso.

## Verificación obligatoria

Antes de entregar un cambio se deben ejecutar, sin asumir resultados:

```bash
npm run format:check
npm run lint
npm run typecheck
npm run build
```

Además se debe revisar manualmente la navegación por teclado, el submenú Legal, el cambio cromático de la barra, el mapa, los redirects y ambas aplicaciones en `3000` y `3001`.

La matriz responsive mínima es `320`, `375`, `768`, `1024` y `1440` px, siempre con la altura que deja el navegador: 390 × 664 en un celular y 1366 × 625 en un portátil. Además se deben verificar el desbordamiento horizontal, el menú móvil, la proporción de logos, el favicon específico, las escenas al bajar y al subir, y los videos de Cultura. Una escena nueva se prueba además en Chrome 109, sin tarjeta gráfica (`--disable-gpu`), sin sus imágenes y con el código bloqueado. El estado comprobado de la fase se registra en [PROCESO_FASE_1.md](./PROCESO_FASE_1.md); una advertencia de consola o cualquier otra limitación debe documentarse y no darse por superada.
