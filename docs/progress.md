# Estado del proyecto

## Objetivo general

El repositorio contiene dos sitios corporativos espejo dentro de un monorepo Next.js:

- La Nieve: `apps/la-nieve`, puerto 3000.
- Unimarka: `apps/unimarka`, puerto 3001.

La composición de páginas, componentes, hooks, tipos y estilos vive principalmente en `packages/site-kit`. Las diferencias de identidad, copy, logos, aliados, estadísticas, contacto y metadata se centralizan en `apps/la-nieve/src/site.config.ts` y `apps/unimarka/src/site.config.ts`. Los tokens de marca están en `packages/site-kit/src/styles/globals.css`: La Nieve conserva azul y Unimarka prioriza rojo.

## Cambios completados en esta sesión

### 1. Indicadores

- Estado: terminado.
- `packages/site-kit/src/components/Stats.tsx` conserva las cifras configuradas y la animación de conteo.
- Se retiraron introducción, imagen, figcaption, disclaimer visible, tarjetas, fondos individuales y sombras.
- Los números se presentan sobre el fondo con divisores, numeración limpia y jerarquía editorial en ambas marcas.

### 2. Carrusel de logos

- Estado: terminado.
- `Brands.tsx` y `AllyLogo.tsx` muestran logos directamente sobre el fondo en tema claro.
- En oscuro se utiliza una superficie uniforme y discreta para proteger el contraste.
- Cada logo tiene un `displayWidth` configurado según proporción; todos conservan `object-fit: contain`.

### 3. Retirar “Pausar aliados”

- Estado: terminado.
- Se eliminó el botón, icono, estado React y espacio reservado.
- La pausa por hover permanece en `globals.css` mediante `animation-play-state: paused`; al retirar el cursor continúa la animación existente.
- `prefers-reduced-motion` sigue desactivando el movimiento continuo.

### 4. Logos blancos en navbar y footer

- Estado: terminado.
- Se copiaron sin alterar los originales:
  - La Nieve: `assets/Lanievewhite.png` → `apps/la-nieve/public/brand/logo-white.png`.
  - Unimarka: `assets/logounimarkawhite.png` → `apps/unimarka/public/brand/logo-white.png`.
- Los hashes de cada copia coinciden con su fuente.
- `Navigation.tsx` superpone logo normal y blanco dentro de la misma caja y transiciona opacidad según `isSolid`, evitando saltos de tamaño.
- `Footer.tsx` usa directamente `site.chromeLogo`, sin recuadro blanco.

### 5. Flip cards de valores

- Estado: terminado.
- `ValuesSection.tsx` implementa perspectiva, `backface-visibility` y transición premium.
- Frente: superficie de color primario de la marca, título y llamada “Conocer este valor”.
- Reverso: imagen, título y descripción literal completa.
- Hover se limita a dispositivos con hover real. Toque, Enter y espacio usan el botón nativo y estado React.
- En reducción de movimiento se muestra una variante estática completa, sin giro agresivo.
- Escritorio usa tres columnas equilibradas; tableta dos; móvil una.

### 6. Valores y pilares

- Estado: terminado.
- El título visible ahora es `Nuestros valores y pilares corporativos` y conserva `id="valores"`.
- `AboutPage.tsx` ya no renderiza la sección independiente de pilares.
- Se eliminaron los pilares demostrativos y su disclaimer de ambos `site.config.ts` y del tipo `SiteConfig`.
- Solo permanecen Integridad, Compromiso Social, Lealtad, Respeto y Emprendimiento.

### 7. Aliados comerciales

- Estado: terminado.
- `AlliesPage.tsx` retiró cards blancas, bordes y sombras individuales en claro; usa una composición con divisores editoriales.
- La configuración individual de tamaño se comparte entre página y carrusel.
- Unimarka utiliza las 13 marcas suministradas, incluyendo los nuevos `Grupo Familia`, `Indulacteos` y el PQP actualizado. Essity no se presenta como sustituto.
- La Nieve conserva sus 16 logos de `MarcasNV`.

### 8. Contacto

- Estado: terminado.
- `ContactPage.tsx` usa dos columnas en escritorio y apilado en móvil.
- Incluye formulario con nombre, correo, número telefónico, asunto y mensaje. El submit está deshabilitado porque no existe endpoint.
- La columna derecha incluye canales directos, redes en rectángulos con colores reconocibles y mapa preparado.
- Solo La Nieve muestra datos verificados encontrados en `tratamientodata.txt`:
  - `servicioalcliente@lanieve.co`
  - `320 3414212`
  - `Carrera 22 No. 5 B 114 bodega L1 Villavicencio, Meta.`
- `mapEmbedUrl` queda centralizado en ambas marcas con valor `null`; no se inventó iframe, URL ni coordenadas.
- Ninguna red tiene URL oficial configurada; sus superficies aparecen deshabilitadas sin `href="#"`.

### 9. Trabaja con nosotros

- Estado: terminado.
- `CareersPage.tsx` conserva la imagen existente y elimina texto promocional y cards de beneficios.
- Formulario accesible con nombre, correo, teléfono, ciudad, cargo/área, perfil, archivo PDF/DOC/DOCX y aceptación de tratamiento de datos.
- La acción está deshabilitada y no afirma carga ni envío. Los detalles técnicos aparecen solo en desarrollo.
- No existe endpoint ni almacenamiento para hojas de vida.

### 10. Tecnología e innovación

- Estado: terminado.
- Fuente: `C:\Devs\web\la-nieve-web\tecnoinfo.txt`.
- Ideas identificadas: transformación digital orientada a procesos y valor; proyectos estratégicos; continuidad y protección de infraestructura/operaciones; ciencia de datos, IA y pensamiento disruptivo.
- Contenido centralizado en `packages/site-kit/src/config/technologyContent.ts` y consumido por ambos `site.config.ts` y `Innovation.tsx`.
- Texto final principal:

  > Orientamos la transformación digital a mejorar nuestros procesos internos y generar valor para clientes, proveedores y aliados estratégicos. Desarrollamos proyectos que optimizan inversiones, recursos y operación, respaldados por infraestructura enfocada en la continuidad y protección del negocio.

- El texto fue sintetizado y reescrito; no se añadieron capacidades ajenas a la fuente.

### 11. Tratamiento de datos

- Estado: terminado con limitación de fuente para Unimarka.
- Fuente exacta: `C:\Devs\web\la-nieve-web\tratamientodata.txt`.
- La fuente contiene 11 secciones y nombra exclusivamente a DISTRIBUCIONES LA NIEVE S.A.S.
- `packages/site-kit/src/config/dataPolicyContent.ts` conserva literalmente los 26.890 caracteres del documento, normalizando únicamente finales de línea y agrupando títulos/secciones.
- `DataPolicyPage.tsx` incorpora tabla de contenido, navegación por anclas, jerarquía editorial y ancho de lectura.
- La Nieve muestra el documento completo. Unimarka muestra un aviso explícito de no aplicabilidad; no se le atribuyó la política de otra empresa.

### 12. Línea de tiempo

- Estado: terminado.
- Fuente real encontrada: `C:\Devs\web\la-nieve-web\lineatiempo.txt` (el archivo se llama `lineatiempo`, no `lineadetiempo`).
- La Nieve: Fundación `90s`; texto conservado desde la fuente.
- Unimarka: Fundación `2014`; texto conservado desde la fuente.
- Actualidad usa el texto de cada marca incluido en el TXT.
- `CompanyTimeline.tsx` calcula el año corriente con `new Date().getFullYear()` y permite selección por clic, toque y teclado.
- `AboutPage.tsx` la renderiza entre `PageIntro` y misión/visión.

### 13. Imágenes para tipos de negocio

- Estado: terminado.
- El inventario local no contenía una serie adecuada; los personajes existentes tenían un estilo caricaturesco incompatible.
- Se generó una serie 3D editorial corporativa con la herramienta integrada de generación visual, sin texto intencional, logos ni marcas, y se optimizó a WebP 640 × 640.
- Recursos compartidos:
  - `packages/site-kit/src/assets/channels/tiendas.webp`: Tiendas.
  - `packages/site-kit/src/assets/channels/minimercados-supermercados.webp`: Minimercados y Supermercados.
  - `packages/site-kit/src/assets/channels/mayoristas.webp`: Mayoristas.
  - `packages/site-kit/src/assets/channels/institucional.webp`: Institucional.
  - `packages/site-kit/src/assets/channels/bares-licoreras.webp`: Bares y Licoreras.
  - `packages/site-kit/src/assets/channels/otros.webp`: Otros.
- `channelAssets.ts` relaciona cada categoría con su imagen y `CustomerChannels.tsx` las presenta como miniaturas editoriales, no banners.
- Dirección del prompt: escenas centradas, fondo editorial neutro, 3D semirrealista maduro, blanco/grafito con acentos azul marino y rojo, sin texto, logos, marcas de agua ni caricatura infantil.

## Fuentes de información

| Fuente                                                  | Contenido y uso                                                                                                                                                       |
| ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `C:\Devs\web\la-nieve-web\tecnoinfo.txt`                | Transformación digital, proyectos, infraestructura/operaciones, ciencia de datos e IA. Se sintetizó en `technologyContent.ts`; texto final registrado en el punto 10. |
| `C:\Devs\web\la-nieve-web\tratamientodata.txt`          | Política de La Nieve en 11 secciones. Se transcribió literalmente en `dataPolicyContent.ts`; solo se ajustó estructura visual.                                        |
| `C:\Devs\web\la-nieve-web\lineatiempo.txt`              | Fundación `90s` para La Nieve, `2014` para Unimarka y textos de actualidad. Se implementó en `timelineContent.ts`; el año actual se calcula en `CompanyTimeline.tsx`. |
| `C:\Devs\web\la-nieve-web\assets\Lanievewhite.png`      | Copiado sin modificación a `apps/la-nieve/public/brand/logo-white.png`; navbar con scroll y footer.                                                                   |
| `C:\Devs\web\la-nieve-web\assets\logounimarkawhite.png` | Copiado sin modificación a `apps/unimarka/public/brand/logo-white.png`; navbar con scroll y footer.                                                                   |

Imágenes de valores, creadas en la sesión anterior y reutilizadas:

- `packages/site-kit/src/assets/values/integridad.webp` — Integridad.
- `packages/site-kit/src/assets/values/compromiso-social.webp` — Compromiso Social.
- `packages/site-kit/src/assets/values/lealtad.webp` — Lealtad.
- `packages/site-kit/src/assets/values/respeto.webp` — Respeto.
- `packages/site-kit/src/assets/values/emprendimiento.webp` — Emprendimiento.

## Configuración por marca

- Configuración La Nieve: `apps/la-nieve/src/site.config.ts`.
- Configuración Unimarka: `apps/unimarka/src/site.config.ts`.
- Logos normales: `apps/*/public/brand/logo-horizontal.png`, propiedad `site.logo`.
- Logos blancos (propiedad `site.chromeLogo`): La Nieve `apps/la-nieve/public/brand/logo-white-v2.png` (nombre versionado por cache-busting); Unimarka `apps/unimarka/public/brand/logo-white.png`.
- Colores: `packages/site-kit/src/styles/globals.css`.
- Contacto, teléfonos, redes, dirección y `mapEmbedUrl`: bloque `contact` y `socialLinks` de cada `site.config.ts`.
- Aliados y tamaños individuales: arrays `laNieveBrandLogos` / `unimarkaBrandLogos` y bloque `allies`.
- Estadísticas: bloque `stats` de cada `site.config.ts` (copy e imagen futura por marca) + grupos de cifras compartidos en `packages/site-kit/src/config/statsContent.ts`.
- Misión, visión y valores literales: `packages/site-kit/src/config/corporateContent.ts`, referenciados por ambos configs.
- Línea de tiempo: `timelineContent.ts`, referenciada en `site.about.timeline`.
- Tecnología: `technologyContent.ts`, referenciada en `site.innovation`.
- Documento legal: `dataPolicyContent.ts`; asignación por marca mediante `site.dataPolicy.documentId`.

## Componentes principales

- Navbar: `packages/site-kit/src/components/Navigation.tsx` — scroll, menú responsive y transición de logos.
- Logo: `packages/site-kit/src/components/BrandLogo.tsx` — proporción y caja estable.
- Footer: `packages/site-kit/src/components/Footer.tsx` — logo blanco, navegación, contacto y redes.
- Indicadores: `packages/site-kit/src/components/Stats.tsx` — conteo editorial.
- Carrusel: `packages/site-kit/src/components/Brands.tsx` — marquee y pausa CSS por hover.
- Logo de aliado: `packages/site-kit/src/components/AllyLogo.tsx` — `contain` y tamaño individual.
- Aliados: `packages/site-kit/src/pages/AlliesPage.tsx` — galería editorial.
- Valores: `packages/site-kit/src/components/ValuesSection.tsx` — flip cards accesibles.
- Línea de tiempo: `packages/site-kit/src/components/CompanyTimeline.tsx` — dos hitos seleccionables.
- Contacto: `packages/site-kit/src/pages/ContactPage.tsx`.
- Trabaja con nosotros: `packages/site-kit/src/pages/CareersPage.tsx`.
- Tecnología: `packages/site-kit/src/components/Innovation.tsx`.
- Tratamiento de datos: `packages/site-kit/src/pages/DataPolicyPage.tsx`.
- Soluciones por negocio: `packages/site-kit/src/components/CustomerChannels.tsx` y `config/channelAssets.ts`.

## Pendientes de información

- Teléfono, correo y dirección oficiales de Unimarka.
- URL oficial de LinkedIn, Instagram y Facebook de ambas marcas.
- Coordenadas, URL de Google Maps o iframe oficial de ambas marcas.
- Endpoint del formulario de contacto.
- Endpoint del formulario laboral.
- Sistema de carga y almacenamiento de hojas de vida.
- Política de tratamiento de datos propia de Unimarka.

No se inventó ninguno de estos datos. La Nieve sí tiene teléfono, correo y dirección respaldados por `tratamientodata.txt`.

## Cómo continuar

1. Abrir primero `docs/progress.md` y después revisar `git status`.
2. No reconstruir el monorepo ni duplicar componentes por marca.
3. Ejecutar ambos sitios con `npm run dev`; el script usa 3000 para La Nieve y 3001 para Unimarka.
4. Ejecutar una marca individual con `npm run dev:la-nieve` o `npm run dev:unimarka`.
5. Los aliados de La Nieve están en `apps/la-nieve/public/brands`; los de Unimarka en `apps/unimarka/public/brands`.
6. Conservar azul de La Nieve, rojo de Unimarka, footers actuales y tokens centralizados.
7. No habilitar formularios hasta contar con endpoints reales.
8. No atribuir `tratamientodata.txt` a Unimarka; se necesita su documento propio.

## Validación de cierre

- `npm run build`: correcto en una única ejecución.
- La Nieve: compilación y TypeScript correctos; 16 páginas estáticas generadas.
- Unimarka: compilación y TypeScript correctos; 16 páginas estáticas generadas.
- `git diff --check`: sin errores de whitespace; solo avisos informativos LF/CRLF de Git en Windows.
- No se ejecutaron lint, typecheck ni batería responsive adicionales, siguiendo la restricción de validación mínima de esta sesión.

## Último punto exacto alcanzado

- Último requerimiento completamente terminado: punto 13, imágenes para tipos de negocio.
- Requerimiento en desarrollo: ninguno; los 13 puntos están implementados.
- Archivo abierto o modificado: `docs/progress.md`.
- Próximo paso recomendado: obtener los datos oficiales pendientes y conectar los formularios únicamente cuando existan endpoints reales.

## Sesión de corrección — 8 requerimientos puntuales

Fuente principal: instrucción del usuario del 2026-07-16. Todos los puntos parten del estado descrito arriba y no reconstruyen el monorepo ni los componentes compartidos.

### 1. Logo blanco del navbar de La Nieve

- Estado: terminado (ver también la sesión de simplificación al final de este documento).
- Archivos: `packages/site-kit/src/config/types.ts`, `packages/site-kit/src/components/BrandLogo.tsx`, `apps/la-nieve/src/site.config.ts`.
- Causa raíz original: el archivo blanco (`logo-white.png`, 1536×1024, proporción 1.5) se declaraba con `display: "cropped-square"`, que aplica `object-cover object-top`. Al no compartir proporción con el logo normal (438×214, proporción ≈2.05) dentro de la caja fija de navbar, el resultado se veía más grande, recortado y desalineado.
- Solución original (ya retirada): se había agregado un valor `"contain"` y un `scale?: number` a `SiteLogoConfig` para compensar la diferencia de proporción. En la sesión siguiente el usuario reemplazó el archivo fuente por una versión con las mismas dimensiones exactas del logo normal, por lo que esa compensación quedó obsoleta y se eliminó (ver sección final).
- Unimarka no se tocó en ningún momento: su `chromeLogo` sigue en `display: "wide"` porque su archivo blanco comparte exactamente la proporción del logo normal (543×209 en ambos).

### 2. “Trabaja con nosotros” sin desplazamiento

- Estado: terminado.
- Archivo: `packages/site-kit/src/pages/CareersPage.tsx`.
- Causa del movimiento: la columna izquierda (imagen + cuadro “Canal en preparación”) tenía las clases `lg:sticky lg:top-28`, que la fijaban durante el scroll en escritorio. Se eliminaron esas dos clases; la columna quedó en flujo normal (`space-y-6`), igual en escritorio, tableta y móvil.
- No se usó `position: fixed`, transform ligado a scroll, parallax ni observers; no existían en el componente.

### 3. Valores y pilares — responsive

- Estado: terminado.
- Archivo: `packages/site-kit/src/components/ValuesSection.tsx` (reescrito).
- Breakpoints utilizados: `sm` (640px) activa la fila de tarjetas flip y desactiva el acordeón; `md` (768px) pasa a 3 columnas por fila (`md:w-[calc(33.333%-0.667rem)]`); `xl` (1280px) pasa a 5 columnas en una sola fila (`xl:w-[calc(20%-1rem)]`). Entre `sm` y `xl` el layout usa `flex flex-wrap justify-center`, por lo que la fila incompleta (por ejemplo 3+2) queda centrada automáticamente sin ítems desalineados a la izquierda.
- Reducción aplicada: `rounded-2xl→rounded-xl`, paddings `p-6/p-7→p-4`, imagen `aspect-[3/2]→aspect-[4/3]`, títulos `text-3xl/4xl→text-xl/2xl`, cuerpo `→text-sm`.
- Versión móvil: por debajo de `sm` se reemplazan las flip cards por un acordeón nativo y accesible (`ValuesAccordion`), con los cinco valores, título + descripción **literal** (sin resumir), un solo ítem abierto a la vez, controlado por toque/clic y con `aria-expanded`/`aria-controls`/`role="region"`. No depende de hover ni usa animaciones 3D.
- La interacción de flip (clic, toque, teclado, `prefers-reduced-motion`) se conserva sin cambios para `sm` en adelante.

### 4 y 5. Línea de tiempo — interactividad y título

- Estado: terminado.
- Archivo: `packages/site-kit/src/components/CompanyTimeline.tsx` (reescrito).
- Hover: se agregó `onMouseEnter` (y `onFocus` para navegación por teclado) a cada botón de hito, además del `onClick` existente; en dispositivos táctiles el hito seleccionado se mantiene activo por `onClick` hasta tocar el otro. El punto activo escala (`h-4 w-4 → h-5 w-5`, `scale-110`), cambia de color/relleno, y la tarjeta activa cambia de fondo/borde. Se agregó una línea de progreso (`span` con `scaleX`/`scaleY` según el hito activo) que crece con transición suave y respeta `motion-reduce:transition-none`.
- Los hitos siguen siendo únicamente Fundación y Actualidad; su contenido proviene de `timelineContent.ts`, alimentado por `lineatiempo.txt`. No se inventó información.
- El año de Actualidad se genera dinámicamente en `CompanyTimeline.tsx:20` con `new Date().getFullYear()`; no se escribió manualmente en ningún archivo.
- Selección por teclado: los hitos son `<button>` nativos con `aria-pressed`, por lo que Tab + Enter/Espacio funcionan sin JS adicional; el foco visible usa el anillo compartido del proyecto.
- Título: se eliminó “Línea de tiempo de Distribuciones La Nieve” / “Línea de tiempo de {siteName}”. El componente compartido ahora renderiza únicamente `Nuestra Historia` para ambas marcas. Se retiró el eyebrow “Nuestra historia” porque repetía la misma idea que el nuevo título.

### 6. Correo y dirección en el footer

- Estado: terminado.
- Fuente: `C:\Devs\web\la-nieve-web\redesciales.txt`.
- Datos extraídos:
  - Unimarka: correo `servicioalcliente@unimarka.com`; teléfono `320-341-4212`; dirección `Cra 22 N 5B-114 BG A15 Parque Comercial La Primavera Villavicencio – Meta`; Instagram `https://www.instagram.com/unimarka_col/?igshid=YmMyMTA2M2Y=`; Facebook `https://www.facebook.com/unimarka.23/?ti=as`. El archivo no lista LinkedIn para Unimarka.
  - La Nieve: correo `servicioalcliente@lanieve.com`; teléfono `+57 320 3414212`; misma dirección que Unimarka; Instagram, Facebook y LinkedIn (`https://www.linkedin.com/company/distribuciones-la-nieve-ltda`).
- Archivos: `packages/site-kit/src/config/types.ts` (nuevos campos `footerContact` y `socialNetworks` en `SiteConfig`), `packages/site-kit/src/components/Footer.tsx`, `apps/la-nieve/src/site.config.ts`, `apps/unimarka/src/site.config.ts`.
- Decisión de diseño: se creó `site.footerContact.{email,location}` **separado** de `site.contact`, porque `site.contact` de La Nieve ya usa datos verificados de `tratamientodata.txt` para la página de Contacto (punto 8 de la sesión anterior) y no debían sobrescribirse. El footer ahora lee `footerContact` (correo y dirección de `mailto:`) y sigue leyendo `contact.phone` sin cambios.
- Dato ambiguo detectado: el correo de La Nieve difiere entre fuentes (`servicioalcliente@lanieve.com` en `redesciales.txt` vs `servicioalcliente@lanieve.co` en `tratamientodata.txt`, usado en la página de Contacto), y la dirección de `redesciales.txt` (bodega A15, Parque Comercial La Primavera) también difiere de la de `tratamientodata.txt` (Carrera 22 No. 5 B 114 bodega L1). Se siguió literalmente la instrucción de este punto (usar `redesciales.txt` para el footer); la página de Contacto no se modificó. Se recomienda que la empresa confirme cuál dato es el vigente.
- Red social eliminada de Unimarka: LinkedIn. Se controla con el nuevo arreglo `socialNetworks` por marca (`["instagram","facebook"]` en Unimarka, `["linkedin","instagram","facebook"]` en La Nieve); `Footer.tsx` filtra por esta lista, por lo que no queda botón deshabilitado ni hueco visual donde antes estaba LinkedIn.

### 7. Footer de Unimarka en gris

- Estado: terminado.
- Archivo TXT utilizado: `assets/colores.txt` (sección “PALETA DE COLORES UNIMARKA”).
- Valor gris encontrado: `HEX #535456` (RGB 84/84/86), ya definido como `--unimarka-gray` en `packages/site-kit/src/styles/globals.css`.
- Aplicado en: `packages/site-kit/src/styles/globals.css`, bloque `.brand-unimarka` — `--footer-background: var(--unimarka-gray)`, con `--footer-foreground`, `--footer-muted` y `--footer-accent` ajustados para mantener contraste (texto e iconos blancos, acento blanco en hover). El logo blanco de Unimarka (`site.chromeLogo`) ya se renderizaba sin recuadro; sobre el nuevo fondo gris continúa así. El footer de La Nieve no se tocó (sigue en `--la-nieve-type-gray` / `#3c3c3b`, ya funcional).
- El valor no se repitió en componentes: sigue centralizado en la variable `--footer-background` del token de marca.

### 8. Tecnología e innovación en horizontal

- Estado: terminado.
- Archivo: `packages/site-kit/src/components/Innovation.tsx` (reescrito).
- Distribución final: introducción centrada (eyebrow + título + descripción) seguida de una franja horizontal de tres bloques — Proyectos, Infraestructura y Operaciones, Soluciones y Transformación Digital — separados por `divide-x` (líneas verticales editoriales) en escritorio, **sin** fondo de tarjeta blanca individual. En tableta (`sm`, 640–1023px) pasan a 2 columnas con el tercer bloque centrado ocupando el ancho completo (`sm:col-span-2`). En móvil se apilan verticalmente sin scroll horizontal.
- Imágenes/SVG: no se reutilizó ninguna imagen existente adecuada para las tres áreas, así que se crearon tres ilustraciones SVG simples y corporativas **en línea** dentro de `Innovation.tsx` (componente `TechIllustration`), sin archivos adicionales. Usan `currentColor`, por lo que heredan automáticamente el azul de La Nieve o el rojo de Unimarka según el token `--primary` de cada marca. No contienen texto, logos ni marcas de agua.
  - Proyectos: ruta de hitos conectados (planificación/ejecución).
  - Infraestructura y Operaciones: plataformas apiladas con indicador de continuidad.
  - Soluciones y Transformación Digital: núcleo de datos con conexiones (integración/automatización).
- Contenido: se conservó el texto ya sintetizado de `tecnoinfo.txt` en `packages/site-kit/src/config/technologyContent.ts` (`CORPORATE_TECHNOLOGY.items`); no se copió el archivo literalmente ni se agregaron capacidades no mencionadas en la fuente.
- Colores: los acentos de marca (azul en La Nieve, rojo en Unimarka) se aplican solo en el ícono, la línea divisoria corta bajo cada ícono y los separadores verticales; ningún bloque queda con superficie saturada.
- El campo `site.innovation.image`/`imageCaption` de cada `site.config.ts` queda sin uso visual en esta sección (se conserva en la configuración por compatibilidad de tipo, sin necesidad de eliminarlo).

## Validación de esta sesión

- `npm run build` (ambas apps, workspaces): correcto en una única ejecución; TypeScript sin errores; 16 páginas estáticas generadas por marca.
- No se ejecutaron lint, typecheck aislado ni pruebas responsive adicionales, según la restricción de validación mínima solicitada para esta sesión.
- Pendiente real: ninguno de los 8 puntos quedó parcial. El dato ambigüo de correo/dirección de La Nieve (redesciales.txt vs tratamientodata.txt) queda documentado arriba para que la empresa lo resuelva; no se inventó ningún valor.

## Sesión de simplificación — 5 requerimientos puntuales (2026-07-16, effort alto)

Continuación directa de la sesión anterior. Todos los puntos parten del estado descrito arriba; no se revirtió ningún cambio de color, estructura o estilo ya aprobado, y no se hicieron refactors generales.

### 1. Simplificación del logo blanco de La Nieve

- Estado: terminado.
- Archivos: `packages/site-kit/src/config/types.ts`, `packages/site-kit/src/components/BrandLogo.tsx`, `apps/la-nieve/src/site.config.ts`, `apps/la-nieve/public/brand/logo-white.png` (reemplazado).
- Hallazgo: el usuario ya había reemplazado `assets/Lanievewhite.png` por una versión con las mismas dimensiones exactas del logo normal (438×214, antes 1536×1024), pero la copia desplegada en `apps/la-nieve/public/brand/logo-white.png` seguía siendo la versión antigua. Se volvió a copiar el archivo actualizado (`cp assets/Lanievewhite.png apps/la-nieve/public/brand/logo-white.png`) sin alterar el original.
- Correcciones específicas eliminadas: se quitó el valor `"contain"` de `SiteLogoConfig["display"]` (queda solo `"cropped-square" | "wide"`, igual que antes de la primera corrección) y se eliminó por completo el campo opcional `scale`. `BrandLogo.tsx` volvió a su ternario original de dos ramas, sin `style`/`transform` condicional. `apps/la-nieve/src/site.config.ts` ahora declara `chromeLogo` con `width: 438, height: 214, display: "wide"`, exactamente como `logo` (el mismo patrón que ya usaba Unimarka). No quedan clases, escalas ni condicionales exclusivos de La Nieve.
- `Navigation.tsx` no se modificó: la superposición de logo normal/blanco por opacidad dentro de la misma caja (`h-14 w-40 sm:w-44`) ya era idéntica para ambas marcas y sigue siéndolo.

### 2. Favicon de Unimarka

- Estado: terminado.
- Ruta exacta del archivo original: `C:\Devs\web\la-nieve-web\assets\isotipounimarka.png` (1536×1024).
- Copiado sin alterar a `apps/unimarka/public/brand/favicon.png` (único lugar donde se necesitaba; no se duplicó en más rutas).
- Configurado en `apps/unimarka/src/site.config.ts` → `favicon: "/brand/favicon.png"` (antes apuntaba a `/brand/logo-horizontal.png`, que ya no se referencia como favicon y sigue existiendo solo como logo del sitio). El valor se consume vía `createSiteMetadata` en `packages/site-kit/src/config/metadata.ts:28-33`, que ya generaba `icons.icon`/`icons.shortcut` a partir de `site.favicon`; no fue necesario tocar `layout.tsx` ni agregar un manifest.
- La Nieve no se tocó: sigue en `favicon: "/faviconnieve.png"`.

### 3. Contacto de Unimarka

- Estado: terminado.
- LinkedIn: `ContactPage.tsx` (`packages/site-kit/src/pages/ContactPage.tsx`) recorría siempre las tres redes (`linkedin`, `instagram`, `facebook`) y mostraba un rectángulo deshabilitado con ícono, texto "LinkedIn" y leyenda "Pendiente" cuando el enlace era `null`. Se agregó `.filter(({ key }) => site.socialNetworks.includes(key))` antes del `.map`, igual que ya hacía `Footer.tsx`. Como `apps/unimarka/src/site.config.ts` ya definía `socialNetworks: ["instagram", "facebook"]` (sesión anterior), el rectángulo de LinkedIn deja de renderizarse por completo (sin icono, texto, enlace, `href="#"` ni espacio reservado) sin necesidad de ningún `if (brand === "unimarka")` en el componente. La Nieve conserva LinkedIn porque su `socialNetworks` sigue incluyendo `"linkedin"`.
- Canales directos: `apps/unimarka/src/site.config.ts` → bloque `contact` ahora incluye `email: "servicioalcliente@unimarka.com"` y `phone: "320-341-4212"`.
  - Fuente y orden seguido: (1) configuración actual de Unimarka — no tenía estos campos; (2) `C:\Devs\web\la-nieve-web\redesciales.txt`, sección "Unimarka" — de ahí se tomaron ambos valores literalmente; (3) no fue necesario recurrir a otra fuente documentada en este archivo.
  - `ContactPage.tsx` ya construía `mailto:`/`tel:` automáticamente a partir de `site.contact.email`/`site.contact.phone` (líneas 142-147), por lo que no se escribieron los datos directamente en el componente; solo se centralizaron en `site.config.ts`.
  - Se actualizó `contact.pendingMessage` de Unimarka (antes decía que correo, teléfono, dirección y redes estaban todos pendientes) para reflejar que solo la dirección y el mapa siguen pendientes de confirmación oficial.
  - La Nieve no se tocó: su bloque `contact` sigue igual.
  - Dato pendiente real: la dirección física para la página de Contacto de Unimarka (`site.contact.location`) y el mapa (`mapEmbedUrl`) siguen sin definir; no se inventaron.

### 4. Crédito del equipo de desarrollo en los footers

- Estado: terminado.
- Archivos: `packages/site-kit/src/config/types.ts` (nuevo campo `developmentTeam: string` en `SiteConfig`), `apps/la-nieve/src/site.config.ts` (`developmentTeam: "Equipo TI & Desarrollo La Nieve"`), `apps/unimarka/src/site.config.ts` (`developmentTeam: "Equipo TI & Desarrollo Unimarka"`), `packages/site-kit/src/components/Footer.tsx`.
- Ubicación: fila inferior del footer compartido, mismo renglón que el copyright. En escritorio usa `sm:flex-row sm:items-center sm:justify-between` (copyright a la izquierda, crédito + `dev.png` a la derecha); en móvil (`flex-col items-center`) ambos elementos se apilan centrados. El texto del crédito usa `text-xs text-footer-muted/80`, más discreto que el copyright (`text-sm`), y reemplazó la leyenda genérica "Contenido corporativo sujeto a validación oficial." que ocupaba ese mismo espacio.
- El año del copyright sigue generándose dinámicamente con `new Date().getFullYear()` en `Footer.tsx`; no se reemplazó por un valor fijo.

### 5. `dev.png` en el footer

- Estado: terminado.
- Ruta exacta del archivo original: `C:\Devs\web\la-nieve-web\assets\dev.png` (295×295).
- Copiado sin alterar a `apps/la-nieve/public/dev.png` y `apps/unimarka/public/dev.png` (cada aplicación Next.js sirve su propia carpeta `public`, por lo que se requieren ambas copias, pero la lógica vive en un único lugar).
- Componente: `packages/site-kit/src/components/Footer.tsx`, junto al crédito del equipo (mismo bloque `flex items-center gap-2`), sin lógica condicional por marca.
- Enlace configurado: `https://github.com/starfront`, con `target="_blank"`, `rel="noopener noreferrer"` y `aria-label="Visitar perfil de desarrollo en GitHub"`. La imagen usa `h-4 w-4 object-contain` (muy pequeña, sin fondo ni borde), `alt="Firma del equipo de desarrollo"`, y una transición sutil en hover (`opacity-70 → opacity-100`, `hover:brightness-110`, `hover:-translate-y-px`), sin resplandores.

## Validación de la sesión de simplificación

- `npm run build` (ambas apps, workspaces): correcto en una única ejecución; TypeScript sin errores; 16 páginas estáticas generadas por marca.
- Verificado manualmente en el código (no en navegador, por restricción de validación mínima): `ContactPage.tsx` ya no itera sobre `linkedin` para Unimarka; `BrandLogo.tsx` no tiene ramas ni estilos exclusivos de marca; `site.favicon` de Unimarka apunta a `/brand/favicon.png` y el de La Nieve no cambió.
- Pendiente real: dirección física y mapa de Contacto de Unimarka (no confirmados en ninguna fuente disponible). Ningún otro punto de esta sesión quedó parcial.

## Sesión: estadísticas reales y retiro del mapa interactivo (2026-07-16)

### Decisión principal

- El **mapa interactivo de cobertura fue descartado para esta fase** y se reemplazó por una composición preparada para una **futura imagen estática** de cobertura nacional, integrada en la misma sección que las estadísticas.

### Estadísticas actualizadas

- Se retiraron las cuatro cifras demostrativas de cada marca (aliados, canales, departamentos, vocación de servicio / categorías) y sus disclaimers de "cifras de demostración".
- Nuevo contenido centralizado en `packages/site-kit/src/config/statsContent.ts` (`CORPORATE_STATS_GROUPS`), con estructura título / prefijo / cifra / unidad / descripción / notas:
  - **Cobertura nacional**: 24 departamentos de Colombia; 85% del territorio nacional; enfoque especial en Bogotá, Medellín, Cali, Cartagena y Apartadó.
  - **Capacidad operativa**: 47,300 m² en centros de fulfillment; más de 64,000 posiciones de almacenamiento.
  - **Volumen de operaciones**: más de 5,800 toneladas transportadas mensualmente; 159,000 clientes con pedidos entregados; 580-700 municipios con cobertura diaria.
  - **Equipo humano**: 460 colaboradores altamente capacitados; perfil profesional; enfocados en logística.
- Las cifras se conservaron literalmente ("580-700" como rango, "m²", "fulfillment"); "Más de" se muestra como prefijo discreto sobre la cifra.

### Atribución por empresa

- La instrucción no atribuyó las cifras a una marca concreta. Se aplicaron a **ambas marcas como contenido corporativo compartido** (misma decisión previa que misión/visión/tecnología), adaptándose solo el color de acento por tokens. **Duda documentada**: si las cifras pertenecen a una sola compañía o al grupo consolidado, debe confirmarse; el punto de cambio es único (`statsContent.ts` + campo `stats.groups` de cada `site.config.ts`).

### Contradicciones con la extracción de base de datos (no se reemplazó nada silenciosamente)

Las cifras del prompt se mantuvieron como fuente principal, según la instrucción. Diferencias frente a `data/database-snapshot/` (2026-07-16):

- "24 departamentos": la extracción muestra 29 departamentos con clientes en La Nieve y 24 en Unimarka (el 24 coincide exactamente con Unimarka).
- "159,000 clientes": la base registra 100.485 (La Nieve) + 51.867 (Unimarka) terceros históricos ≈ 152k combinados; 11.625 + 10.568 con compras en 90 días.
- "580-700 municipios diarios": la base muestra 370 (NV) y 250 (UK) municipios históricos con clientes.
- "Enfoque especial en Bogotá, Medellín, Cali, Cartagena y Apartadó": los departamentos top en la base son Meta, Boyacá, Bogotá y Casanare; Medellín/Cali/Cartagena/Apartadó no aparecen como zonas relevantes en `clientes`.
- 47,300 m², 64,000 posiciones, 5,800 toneladas y 460 colaboradores no tienen fuente en la base extraída (no verificables ahí).

### Mapa: componente y lógica retirada

- Componente modificado: la sección combinada vive en `packages/site-kit/src/components/Stats.tsx` (reescrito). `HomePage.tsx` ya **no** monta `CoverageMap`.
- `packages/site-kit/src/components/CoverageMap.tsx` **no se eliminó** (queda como referencia, sin consumo): con él quedan fuera del home los estados `selectedDepartment`/`hoveredDepartment`, los handlers de clic/hover/teclado por departamento, los tooltips SVG y el listado interactivo de departamentos. No se usaba GeoJSON.
- El bloque `coverage` de ambos `site.config.ts` y su tipo se conservan marcados como **legacy** (comentario en `types.ts`); ya no se consumen desde el home.
- El ancla `/#cobertura` (usada por el redirect de `/cobertura`) ahora apunta a la nueva sección combinada (`id="cobertura"` en `Stats.tsx`). El id `#stats` desapareció; nada lo referenciaba.

### Imagen de cobertura

- **No existe aún imagen definitiva**. Se revisó `assets/`, `packages/site-kit/src/assets/` y `apps/*/public/images`: no hay ninguna imagen de mapa/cobertura, así que no se usó ninguna.
- Espacio preparado: `CoverageImageSlot` dentro de `Stats.tsx` — figura `rounded-3xl` con relación 4:3 en móvil y altura completa de columna en escritorio, fondo `mesh-gradient` (tokens de marca) + retícula sutil + insignia con icono de mapa y las palabras "Cobertura nacional / Colombia". Sin mensajes técnicos visibles.
- **Cómo incorporar la imagen futura (para otro modelo)**: copiar el archivo a `apps/la-nieve/public/images/` y `apps/unimarka/public/images/` (o a `packages/site-kit/src/assets/` si será compartida) y configurar `stats.image` en cada `site.config.ts` con `src`, `alt`, `width`, `height`; el componente la mostrará automáticamente con `object-cover` sin tocar código.

### Composición y responsive

- Escritorio: imagen a la izquierda, encabezado + cuadrícula 2×2 de grupos a la derecha (una sola sección editorial, sin cards con fondo).
- Móvil: primero el contenido narrativo (encabezado y cifras), la imagen/espacio al final (`order-last lg:order-none`); sin scroll horizontal.
- Los números usan mayor jerarquía (3xl/4xl, `tabular-nums`) que las descripciones (`text-sm muted`); acentos con `--primary` de cada marca (azul La Nieve, rojo Unimarka).

### Cambios de tipos y limpieza

- `types.ts`: nuevos `SiteStatFigure` y `SiteStatGroup`; `stats` ahora es `SitePageCopy & { image: SiteImageConfig | null; groups }`. Se eliminó la interfaz `SiteStat` y los campos `items`/`disclaimer` (solo los usaba el Stats anterior). `useCounterAnimation.ts` queda sin consumidores pero se conserva.
- Barrels (`index.ts`, `config/index.ts`): exportan `CORPORATE_STATS_GROUPS`, `SiteStatFigure`, `SiteStatGroup`; retiran `SiteStat`.
- No se tocaron los scripts de `scripts/database-exploration/` ni los archivos de `data/database-snapshot/`; la web no los consume.

### Archivos consultados

`docs/current-database-extraction.md`, `data/database-snapshot/statistics-current.json`, `data/database-snapshot/department-coverage-current.json`, configuración actual de ambas marcas y `docs/progress.md`. Los archivos de extracción se usaron solo como referencia manual para documentar contradicciones; no alimentan la web.

### Validación

- `npm run build` (ambas apps): compilación y TypeScript correctos; 16 páginas estáticas por marca. Única validación ejecutada.

### Pendientes

- Confirmar con la empresa la atribución de las cifras (¿grupo consolidado o una sola marca?).
- Producir/entregar la imagen estática de cobertura nacional y configurarla en `stats.image` (instrucciones arriba).
- Resolver las contradicciones cifras-prompt vs base de datos cuando exista una instrucción oficial.

## Sesión de extracción puntual de base de datos (2026-07-16)

- Estado: terminada. Tarea **aislada y de solo lectura**; no toca el sitio web.
- Se creó `scripts/database-exploration/` (fuera de los workspaces, con `mssql` instalado de forma aislada) con `extract-current-statistics.mjs`, `db.mjs` (guardia de solo lectura) y `run-adhoc-query.mjs`.
- Se extrajo una fotografía puntual de `PORTAL_NIEVE` (SQL Server) hacia `data/database-snapshot/` (statistics, cobertura por departamento/municipio en JSON+CSV, y resultados de las 19 consultas).
- Hallazgos clave: `dbo.clientes.Cia` 1 = La Nieve / 2 = Unimarka; geografía por `f_desc_depto`/`f_desc_ciudad` (texto libre); ventas al día en `VentasMSV_NV/UK`; 29/24 departamentos con clientes.
- Documentación completa (conexión, consultas, cifras, limitaciones, cómo re-ejecutar): `docs/current-database-extraction.md`.
- Sin integración con el frontend, sin endpoints, sin procesos automáticos, sin credenciales guardadas, sin datos personales exportados.

## Sesión de diagnóstico — logo blanco del navbar de La Nieve (2026-07-16, effort xhigh)

- Estado: terminado.
- Reporte del usuario: tras el scroll, el logo blanco de La Nieve seguía cambiando de posición/tamaño respecto al logo inicial, a pesar de la simplificación anterior.
- Diagnóstico realizado (análisis de píxeles con un decodificador PNG en Node, sin dependencias):
  - `apps/la-nieve/public/brand/logo-horizontal.png` y el logo blanco (`assets/Lanievewhite.png`, ya desplegado) son **pixel-idénticos en geometría**: mismo lienzo 438×214 y misma caja de contenido no transparente `[2,9]–[431,206]` en ambos. El par de Unimarka (referencia que funciona) tiene la misma propiedad: 543×209 con caja `[8,3]–[534,205]` en ambos archivos.
  - Verificación visual: el archivo blanco contiene el mismo isotipo azul en idéntica posición y el texto "Lanieve" en blanco. Es la versión correcta.
  - El código ya era estructuralmente idéntico para ambas marcas: `Navigation.tsx` superpone ambos `BrandLogo` en la misma caja `h-14 w-40 sm:w-44` con cross-fade de opacidad, y ambos logos de La Nieve usan `display: "wide"` → `object-contain object-left`, sin escalas, offsets, transforms ni clases condicionales (retiradas en la sesión anterior).
- Causa raíz real: **caché por URL**. `/brand/logo-white.png` sirvió durante las primeras sesiones un archivo 1536×1024 con proporción 1.5; al reemplazarlo por la versión 438×214 la URL no cambió, y tanto la caché del navegador como la del optimizador de imágenes de Next (`.next/cache/images`, keyed por URL) podían seguir entregando la versión antigua, reproduciendo el desplazamiento reportado.
- Solución aplicada (sin tocar Unimarka ni añadir compensaciones):
  - `assets/Lanievewhite.png` copiado sin alterar a `apps/la-nieve/public/brand/logo-white-v2.png` (nombre nuevo → todas las cachés lo tratan como recurso nuevo).
  - Eliminado `apps/la-nieve/public/brand/logo-white.png` (URL obsoleta, sin referencias restantes; verificado con grep).
  - `apps/la-nieve/src/site.config.ts` → `chromeLogo.src: "/brand/logo-white-v2.png"` (único punto de cambio en código, dentro de la configuración de marca, con comentario explicativo).
  - Limpieza preventiva de `apps/la-nieve/.next/cache/images`.
- Archivos modificados: `apps/la-nieve/src/site.config.ts`, `apps/la-nieve/public/brand/logo-white-v2.png` (nuevo), `apps/la-nieve/public/brand/logo-white.png` (eliminado), `docs/progress.md`.
- Sin cambios en: `Navigation.tsx`, `BrandLogo.tsx`, `types.ts`, cualquier archivo de Unimarka, y los archivos originales de `assets/`.
- Validación: `npm run build -w @corporativo/la-nieve` correcto; TypeScript sin errores; 16 páginas estáticas.
- Nota para el usuario: si tras levantar el sitio el navegador aún mostrara el logo antiguo, un refresco normal basta — la URL nueva no existe en ninguna caché previa.

## Sesión: formulario formal de radicación de PQRS (2026-07-16, effort xhigh)

Aplicado a **ambas marcas** (La Nieve y Unimarka): el componente `PqrsPage.tsx` ya era 100% compartido y sin diferencias de contenido entre marcas, y la nueva página reutiliza exactamente el mismo patrón ya establecido en `CareersPage.tsx` (enlace compartido a `/legal/tratamiento-de-datos` sin condicionar por marca), así que no había motivo para restringir la función a una sola empresa.

### 1. Botón de redirección (página informativa)

- Estado: terminado.
- Archivo: `packages/site-kit/src/pages/PqrsPage.tsx`.
- El bloque "Canal de radicación en preparación" se reescribió como una introducción breve + botón principal **"Radicar una solicitud"** (`<Link href="/legal/pqrs/radicacion">`, sin `target="_blank"`, sin modal, sin lógica de formulario en esta página). El botón solo se renderiza si `site.pqrs.filing.enabled` es `true` (ambas marcas lo tienen en `true`).
- El texto ya no afirma que el canal está operativo: indica que "seguimos validando la integración técnica para su envío definitivo".

### 2. Nueva página de radicación

- Estado: terminado visualmente y en validaciones; **envío final deshabilitado** (no existe backend).
- Ruta: `/legal/pqrs/radicacion` en ambas apps — `apps/la-nieve/src/app/legal/pqrs/radicacion/page.tsx` y `apps/unimarka/src/app/legal/pqrs/radicacion/page.tsx`.
- Componente compartido: `packages/site-kit/src/pages/PqrsFilingPage.tsx` (un único componente para ambas marcas, sin duplicar).
- Config nueva y centralizada: `packages/site-kit/src/config/pqrsFilingContent.ts` (`PQRS_DOCUMENT_TYPES`, `PQRS_ATTACHMENT_RULES`, `PQRS_RESPONSE_TERMS_NOTE`), exportada desde ambos barrels (`config/index.ts`, `index.ts`). Nuevo campo `pqrs.filing: { enabled, backendAvailable }` en `SiteConfig` (`types.ts`) y en ambos `site.config.ts` (`enabled: true, backendAvailable: false`).

### 3. Visibilidad de la ruta

- **No** se agregó a `Navigation.tsx`, a `createCorporateNavigation` (menú Legal), ni a `Footer.tsx`. Verificado con `grep` sobre todo el código: la cadena `radicacion` solo aparece en `PqrsPage.tsx` (el botón) y en un comentario de `types.ts`; ningún archivo de navegación/footer la referencia.
- Metadata propia en cada `page.tsx` (no reutiliza `createPageMetadata`/`SitePageKey` para no tocar ese sistema compartido): `robots: { index: false, follow: false }`. Sigue siendo una URL **pública**, solo excluida de indexación; no se afirma que sea privada.
- No existe generador de sitemap en el proyecto (no se encontró `sitemap.ts`/`next-sitemap`), así que no había nada de qué excluirla.
- Único enlace visible hacia la página: el botón de `/legal/pqrs`.

### 4. Campos implementados

- **Destinatario:** `Dirigido a: {site.legalName}`, no editable, tomado de la configuración de marca (no escrito en el componente).
- **Tipo de solicitud:** select derivado de `site.pqrs.categories.map(c => c.title)` (Peticiones/Quejas/Reclamos/Sugerencias ya existentes; no se inventaron categorías). Soporta preselección por `?tipo=` en la URL (leído con `window.location.search` en un `useEffect`, sin `useSearchParams` de Next para evitar el requisito de `Suspense`); el usuario puede cambiarla. No se enlazó individualmente desde cada tarjeta de categoría en `PqrsPage.tsx` porque esas tarjetas usan el componente compartido `FeatureCard.tsx`, consumido por otras secciones del sitio (canales, cultura, inicio) — modificarlo para añadir navegación habría afectado partes fuera del alcance de esta tarea.
- **Tipo de solicitante:** persona natural / persona jurídica / apoderado o representante, con campos condicionales exactamente como se solicitó (para apoderado: selector de si la persona representada es natural o jurídica, datos del apoderado, y adjunto opcional del documento de representación).
- **Datos de contacto:** correo + confirmar correo (validados y comparados), teléfono opcional, línea fija "Medio de respuesta: correo electrónico". No existe ningún campo de dirección física ni opción de respuesta a domicilio (verificado: el componente no incluye ningún campo de dirección).
- **Contenido:** Asunto, Objeto de la solicitud y Hechos y razones como tres campos independientes (no se combinaron en un único "mensaje"), cada uno con contador de caracteres discreto (150/2000/4000) y recomendación de redacción.
- **Anexos:** zona de arrastrar/soltar + selector, listado con nombre/tamaño/eliminar, validación de formato y tamaño. Reglas centralizadas en `PQRS_ATTACHMENT_RULES` (PDF/DOC/DOCX/JPG/PNG, 10 MB por archivo, 25 MB total, máx. 5 archivos) — **valores de referencia de interfaz sin backend que los confirme**, documentados como tal en el propio archivo de configuración; no se implementó ninguna carga real (los archivos permanecen solo en el navegador).
- **Autorizaciones (3 casillas independientes, ninguna marcada por defecto):** tratamiento de datos personales (enlaza a `/legal/tratamiento-de-datos`, menciona a `site.legalName` como responsable, sin finalidades comerciales adicionales), aceptación de respuesta exclusivamente por correo, y declaración de veracidad de la información y los anexos.
- **Revisión antes de enviar:** botón "Revisar antes de enviar" valida el formulario (foco automático al primer error) y muestra un resumen (tipo, solicitante, documento parcialmente enmascarado, correo, asunto, objeto, hechos, anexos, autorizaciones) con botones "Corregir información" y "Radicar solicitud".
- **Envío:** el botón "Radicar solicitud" permanece deshabilitado (`disabled={!site.pqrs.filing.backendAvailable}`, actualmente `false` en ambas marcas) con un aviso explícito de que el canal de envío está en preparación. No se genera número de radicado, no se simula envío, no se usa `mailto:`, no se guarda en `localStorage`, no se envían datos en la URL.

### 5. Seguridad y accesibilidad

- No hay `console.log` de datos del formulario en ningún punto del componente.
- Los archivos adjuntos solo existen en memoria del navegador (objetos `File`); no se suben a ningún lado.
- Errores de validación: junto al campo, con `role="alert"`, `aria-invalid` y foco automático al primer campo con error.
- `fieldset`/`legend` para cada grupo, radios accesibles vía `sr-only` + estilo visual en el `label`, tamaño táctil ≥ 44px en controles principales, una sola columna en móvil, sin scroll horizontal.

### 6. Hallazgos y contradicciones documentadas (no resueltas en esta sesión)

- **`tratamientodata.txt` cambió desde la sesión anterior**: ahora contiene **dos políticas completas** (antes solo tenía la de La Nieve): una para `DISTRIBUCIONES LA NIEVE S.A.S` (líneas 1–197) y una nueva para `UNIMARKA S.A.S` (líneas 201–398), con sus propios canales, definiciones y trámites. Esto **contradice** lo implementado actualmente en `DataPolicyPage.tsx`/`dataPolicyContent.ts`, que muestra "Documento no disponible para Unimarka" y fija `dataPolicy.documentId: null` para esa marca. **No se modificó `DataPolicyPage.tsx` ni `dataPolicyContent.ts` en esta sesión** (fuera del alcance: "no rediseñes otras páginas"); se documenta aquí para que otro modelo transcriba el documento de Unimarka siguiendo el mismo criterio literal usado para La Nieve.
- **Correo de radicación de Unimarka**: `tratamientodata.txt` (sección Unimarka, "Radicación de consulta o solicitud de información") especifica `servicioalcliente@unimarka.co`, mientras que `site.contact.email` de Unimarka (agregado en una sesión anterior desde `redesciales.txt`) es `servicioalcliente@unimarka.com`. Mismo patrón de discrepancia `.co` vs `.com` ya documentado para La Nieve. El formulario de radicación no usa ninguno de estos correos directamente (el usuario escribe el suyo); la discrepancia afecta a qué correo de la empresa se muestra como "Canales directos" en `ContactPage.tsx`, no modificado aquí.
- **Términos de "Consultas"**: el prompt de esta sesión pidió usar como referencia general "Consultas: 30 días", pero `tratamientodata.txt` (ambas políticas) especifica textualmente "las consultas serán atendidas en un término máximo de diez (10) días hábiles". Seguí la instrucción explícita de conservar como principal la cifra suministrada en el prompt (30 días) y no reemplazarla por suposición; el texto de `PQRS_RESPONSE_TERMS_NOTE` dentro de `pqrsFilingContent.ts` la incluye igualmente marcada como referencia no vinculante. **Esta contradicción (10 vs. 30 días para consultas) queda pendiente de validación jurídica antes de publicar.**
- Los términos de "peticiones generales" (15 días) y "solicitudes de información o documentos" (10 días) del prompt sí coinciden con los plazos de trámite de peticiones/reclamos (15 días hábiles) y de recolección de datos de `tratamientodata.txt`.

### 7. Confirmaciones explícitas pedidas

- No existe ningún campo de dirección física para la respuesta (ni en el formulario ni como opción de canal).
- La respuesta se configura exclusivamente por correo electrónico: el fijo "Medio de respuesta: correo electrónico" y la casilla de aceptación correspondiente son los únicos mecanismos; no hay alternativa de domicilio.
- Ruta de la política de tratamiento de datos enlazada: `/legal/tratamiento-de-datos` (misma para ambas marcas; para Unimarka hoy muestra el aviso de documento no disponible — ver contradicción arriba).
- Estado del backend: **no existe**. No hay endpoint, API, servicio de correo, base de datos ni Power Automate conectado a este formulario ni a ningún otro del sitio (mismo patrón ya usado en `ContactPage.tsx`/`CareersPage.tsx`).
- Estado de la carga de archivos: interfaz completa (selección, arrastrar/soltar, validación, listado, eliminación); **sin almacenamiento real**.
- Método de generación del radicado: **ninguno**; no se genera número de radicado falso ni real, porque no hay backend que lo emita.

### 8. Elementos que requieren revisión jurídica antes de producción

Responsable interno del canal; correo oficial definitivo para PQRS (resolver discrepancia `.co`/`.com`); términos publicados (10 vs. 30 días para consultas); procedimiento de radicación; custodia de anexos; tratamiento de datos de Unimarka (documento ya existe en la fuente, falta transcribirlo); procedimiento para solicitudes incompletas; gestión de peticiones anónimas; confirmación y número de radicado; integración con correo, base de datos o sistema documental.

### 9. Próximo paso para que el canal sea funcional

1. Definir e implementar el backend real (correo, base de datos o sistema documental) que reciba los datos validados por este formulario.
2. Resolver la contradicción del correo de Unimarka y actualizar `site.contact.email` si corresponde.
3. Transcribir la política de tratamiento de datos de Unimarka desde `tratamientodata.txt` (líneas 201–398) a `dataPolicyContent.ts`, siguiendo el mismo criterio literal aplicado a La Nieve, y actualizar `dataPolicy.documentId` de Unimarka.
4. Validar jurídicamente los términos de atención (10 vs. 30 días) y los límites de anexos antes de retirar el aviso de "canal en preparación".
5. Una vez exista backend, cambiar `pqrs.filing.backendAvailable` a `true` por marca; el botón "Radicar solicitud" se habilitará automáticamente sin más cambios de UI.

### Validación

- `npm run build` (ambas apps): compilación y TypeScript correctos; se generaron 17 páginas estáticas por marca (antes 16), incluyendo `/legal/pqrs/radicacion`.
- Verificado por código (no en navegador): el botón de `/legal/pqrs` enlaza a la nueva ruta; la ruta no aparece en navbar/footer/menú Legal; no hay campo de dirección física; correo y confirmación son obligatorios y se comparan; las tres autorizaciones son independientes y no vienen premarcadas; no se imprime nada en consola; la ruta tiene `robots: noindex, nofollow`.

## Sesión: normalización visual de logos de aliados (2026-07-16)

- Estado: terminado.
- Causa raíz confirmada por análisis de píxeles (decodificador PNG en Node, sin dependencias, midiendo el bounding box de contenido no transparente de cada archivo): varios logos tienen mucho margen transparente interno dentro de su lienzo. Con `object-fit: contain`, ese margen se conserva proporcionalmente, así que el contenido visible termina ocupando solo una fracción pequeña de la caja aunque el archivo tenga una resolución alta. No era un problema de contenedor ni de `displayWidth` (que ya era compartido entre carrusel y sección).
- Componentes: `packages/site-kit/src/components/AllyLogo.tsx` (nuevo prop `visualScale`, aplicado como `transform: scale()` sobre la imagen, no sobre la caja; se retiró `overflow-hidden` del contenedor externo, que ya no era necesario y habría recortado la escala), `packages/site-kit/src/components/Brands.tsx` y `packages/site-kit/src/pages/AlliesPage.tsx` (ambos pasan `visualScale={logo.visualScale}` / `ally.visualScale`).
- Fuente única de la lista de aliados: ya estaba centralizada (`site.allies.logos` y `site.allies.items` apuntan al mismo array `laNieveBrandLogos`/`unimarkaBrandLogos` en cada `site.config.ts`); el carrusel y la sección completa la comparen sin duplicar configuración. Se añadió el campo opcional `visualScale` a `SiteAlly`/`SiteBrandLogo` en `types.ts` y un 6.º parámetro opcional al helper `brandLogo()` de cada `site.config.ts`.
- Propiedad añadida: `visualScale` (multiplicador uniforme, por defecto ausente = 1). Se probó que un tope de **1.4** es seguro sin recortes en ambas ubicaciones (cálculo geométrico: en el carrusel, caja `h-16`(64px) dentro de `div h-20`(80px) dentro de `li h-24`(96px); a escala 1.4 el desbordamiento máximo (12.8px por lado) cabe dentro del margen disponible sin tocar el `overflow-hidden` de la pista del marquee; en la sección completa no existe ningún ancestro con `overflow-hidden`, por lo que allí el margen es aún mayor).
- Logos que necesitaron ajuste especial (escala aplicada / % de altura visual estimado antes de escalar):
  - La Nieve: Electrolit (Pisa Farmacéutica) 1.4 (~30%→~41%), Incauca 1.4 (~31%→~43%), Nestlé Purina 1.4 (~30%→~42%), Levapan 1.4 (~47%→~66%), Nestlé Alimentos 1.4 (~52%→~73%), Alimentos Polar 1.25 (~68%→~85%).
  - Unimarka: Providencia 1.4 (~16%→~22%), La Soberana 1.4 (~49%→~69%), Quala 1.25 (~69%→~85%).
  - El resto de los 16 logos de La Nieve y 13 de Unimarka conservan el valor por defecto (sin `visualScale`), ya que su contenido ya ocupa ≥85% de la altura de la caja.
- Logos con márgenes transparentes internos grandes (documentados, no corregidos por edición de imagen): Electrolit, Incauca, Nestlé Purina y Providencia son los casos más severos (contenido real entre 16% y 31% de su lienzo). El resto de logos ajustados (Levapan, Nestlé Alimentos, La Soberana, Alimentos Polar, Quala) tiene un margen moderado, ya razonablemente compensado con la escala.
- Logos que **no** quedaron completamente corregidos solo con CSS: **Providencia** (Unimarka) es el caso más severo — incluso con el tope de escala de 1.4 su contenido visible sigue notablemente más pequeño que el resto (~22% de la altura de caja). Electrolit, Incauca y Nestlé Purina (La Nieve) mejoran de forma perceptible pero siguen algo por debajo del resto (~41–43%).
- **Recomendación**: recortar manualmente el espacio transparente sobrante de `providencia.png` (prioritario), `electrolit.png`, `incauca.png` y `nestle-purina.png` cuando sea posible, para no depender de una escala tan alta. No se modificó ningún archivo de imagen en esta sesión.
- Confirmado: el carrusel (`Brands.tsx`) y la sección completa (`AlliesPage.tsx`) leen exactamente el mismo array y el mismo campo `visualScale` por aliado — un ajuste se refleja automáticamente en ambos lugares. Las dos copias duplicadas del carrusel (bucle infinito) reciben la misma configuración porque ambas iteran sobre el mismo array `logos`.
- No se tocó: animación, pausa por hover, orden de aliados, modo oscuro (la superficie discreta `dark:bg-white/90` en ambos componentes sigue igual), ni la arquitectura general.
- Validación: `npm run build` (ambas apps) correcto, TypeScript sin errores; `curl` confirmó 200 en `/` y `/aliados-comerciales` con el dev server de La Nieve levantado brevemente.

## Sesión: panel corporativo de estadísticas y mapa (2026-07-17)

- Estado: terminado. Cambio exclusivamente visual en `packages/site-kit/src/components/Stats.tsx` (sección `id="cobertura"` del home). Sin cambios en datos, textos, cifras, imagen del mapa, configuraciones ni otras secciones.
- Composición nueva: toda la sección vive en **un único recuadro** `rounded-[2.5rem]` con fondo `bg-brand-primary` + degradado sutil hacia una variante oscura generada con `color-mix(in srgb, var(--brand-primary) 78%, black)`. Como `--brand-primary` ya resuelve por marca (La Nieve `#27348A` azul, Unimarka `#BD202D` rojo oscuro, definidos en `globals.css`), el componente sigue siendo compartido sin condicionales de marca y no existe color fijo común.
- Escritorio: grid `lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]` (~57% estadísticas izquierda / ~43% mapa derecha).
- Mapa: integrado directamente sobre el fondo corporativo — sin card, sin borde, sin sombra, sin fondo propio; `object-fit: contain` conserva la proporción (imagen configurada por marca en `site.stats.image`; Unimarka `public/images/mapa-cobertura-unimarka.png`, La Nieve sigue con `null` y muestra el espacio preparado re-estilizado en blanco sobre el fondo azul). En `lg` el `figure` se posiciona absoluto (`-top-16 / -bottom-10 / -right-4`) para sobresalir de forma moderada y controlada del panel; `html/body` usan `overflow-x: clip`, y el desborde derecho (1rem) queda dentro del margen de página, por lo que no hay scroll horizontal.
- Estadísticas: misma estructura y datos (`StatGroup` con títulos, divisores, cifras y notas); solo se recolorearon con capas blancas translúcidas (`text-white`, `text-white/75`, `bg-white/[0.07]` como superficie por grupo, divisores `bg-white/25`), que sobre cada fondo producen tonos derivados azules o rojos según la marca, con contraste suficiente en ambas.
- Móvil/tableta: apilado vertical — primero estadísticas, después el mapa centrado (`h-80/h-96`, `max-w-md`, flujo normal, sin desbordes laterales).
- Modo oscuro: `--brand-primary` no cambia en `.dark`, así que el panel se ve igual en ambos modos (mismo criterio que el navbar sólido).
- Nota: la imagen de referencia mencionada en la instrucción no llegó adjunta; la composición se implementó a partir de la descripción escrita (recuadro único, 55–60/40–45, mapa emergiendo del panel).
- Validación: `npm run build` correcto en ambas apps, TypeScript sin errores.

## Sesión: ampliación de la extracción de base de datos con unidades BAT, Alpina y Nestlé Ecom (2026-07-17)

- Estado: terminado. La extracción puntual de `PORTAL_NIEVE` (script aislado `scripts/database-exploration/extract-current-statistics.mjs`) no cubría las unidades de negocio de La Nieve; se añadieron 12 consultas de solo lectura (total 31, todas correctas) y se regeneraron los cuatro archivos de `data/database-snapshot/` (49 indicadores).
- BAT: ventas en `dbo.VentasBAT_NV` (vigente al 2026-07-17); clientes marcados vía `dbo.clientes.TipoNegocioBAT` (75.682 en Cia 1; anomalía: también hay marcados en Cia 2 y 6); cobertura en 27 departamentos; catálogo `BMSV*` (1.103 productos, 21 marcas).
- Alpina: esquemas `amovil` (Yopal) y `amovil1` (Villavicencio; opera desde 2026-01). Clientes al corte: 3.720 / 7.987; cobertura de últimos 12 meses desde las ventas (`txDepartamento/txCiudad`, filtro `boAfectaVenta='S'`): 6 deptos/41 municipios y 12/56. La maestra de clientes no trae departamento.
- Nestlé Ecom: limitación real — no existe tabla de ventas ni clientes propia; única fuente `dbo.ObjetivoEfectividad_EcNestle_nv` (al 2026-07-01: 17 rutas, maestra objetivo 6.093). `ECOM_NstlObjetivoMarcos` está vacía.
- Documentación completa actualizada en `docs/current-database-extraction.md` (fuentes, consultas, indicadores, cobertura, limitaciones y anomalías).
- Sin integración con el frontend, sin endpoints, sin procesos persistentes; credenciales solo por variables de entorno en la ejecución manual.

## Sesión: preparación para despliegue en Vercel (2026-07-17)

- Estado: terminado (configuración de repositorio). Plataforma elegida por el usuario: **Vercel**, con dos proyectos separados apuntando al mismo repo (`apps/la-nieve` y `apps/unimarka` como Root Directory de cada uno). Dominios: pendientes de definir.
- Archivos agregados/modificados:
  - `package.json` (raíz): se agregó `"engines": { "node": ">=20.9.0" }` para fijar la versión mínima de Node compatible con Next.js 16.
  - `apps/la-nieve/vercel.json` y `apps/unimarka/vercel.json` (nuevos): `ignoreCommand` para que cambios ajenos a una app (o a `packages/site-kit`) no disparen un build innecesario del otro proyecto.
  - `docs/deployment.md` (nuevo): guía paso a paso para crear los dos proyectos en Vercel, configuración de Root Directory/Build/Install Command, variables de entorno (ninguna requerida hoy) y asignación futura de dominios.
- No se tocó: `next.config.ts` de ninguna app (no se agregó `output: "standalone"`, propio de self-hosting/Docker, no de Vercel), arquitectura del monorepo, componentes ni páginas.
- No se crearon los proyectos de Vercel ni se asignó ningún dominio (requiere acceso al dashboard del usuario); queda documentado como paso manual siguiente en `docs/deployment.md`.
- Validación: `npm run build` (ambas apps) correcto tras los cambios, sin errores de TypeScript.

## Sesión: parallax del Hero, menú Legal y scroll interno en valores (2026-07-17)

- Estado: terminado. Tres correcciones puntuales, sin tocar textos, datos, colores corporativos, rutas ni otras secciones.

### 1. Parallax en el Hero

- Archivos: `packages/site-kit/src/hooks/useParallax.ts` (nuevo), `packages/site-kit/src/components/Hero.tsx`.
- Implementación: hook `useParallax` siguiendo el mismo patrón que `useGlowTracking`/`useTiltCard` (mutación directa de `style.transform` vía un único listener de scroll acotado por `requestAnimationFrame`, sin estado de React ni dependencias nuevas). Se envolvió únicamente la `Image` del hero en un `div` interno (`ref={parallaxRef}`) dentro del contenedor `overflow-hidden` existente; el contenedor exterior no cambió de tamaño ni posición.
- El offset vertical (máx. ±18px, factor 0.12 del scroll) se combina con `scale(1.08)` para que la imagen cubra siempre el marco sin dejar huecos al desplazarse (técnica estándar de parallax con imagen ligeramente sobredimensionada).
- Accesibilidad/rendimiento: se desactiva completamente (usando `matchMedia`) con `prefers-reduced-motion: reduce` y en viewports `< 1024px` (mismo breakpoint `lg` que ya usa el layout del hero), restaurando el `transform` inicial en ambos casos.
- No se tocó el layout, tamaño, imagen por marca ni el resto de las animaciones de entrada (`useRevealAnimation`, `useGlowTracking`).

### 2. Menú desplegable "Legal"

- Archivo: `packages/site-kit/src/components/Navigation.tsx` (solo el dropdown de escritorio, `xl:flex`).
- Causa del solapamiento: los dos enlaces (`Tratamiento de datos`, `PQRS`) estaban apilados sin espacio entre sí (`p-2` en el contenedor, sin `gap`), por lo que sus fondos de hover/focus (`rounded-xl`, sin margen) quedaban pegados borde con borde.
- Corrección: contenedor `flex flex-col gap-1.5` (antes solo `div` sin distribución), padding del contenedor `p-2 → p-3`, cada enlace `py-3 → py-3.5` y `min-h-11` para un área táctil cómoda, ancho del desplegable `w-64 → w-72` para que el texto no quede apretado. No se cambiaron nombres, rutas, ni se agregaron enlaces.
- Se mantiene: apertura/cierre por hover y `focus-within` sobre el mismo `.group` (sin gap entre disparador y contenido, por lo que no se cierra al pasar el cursor), foco visible (anillo global `:focus-visible`, no se removió), `z-index` heredado de `<nav className="z-50">`, y el menú móvil (que ya tenía espaciado propio con `space-y-1` y no presentaba el problema reportado, por lo que no se tocó).

### 3. Cards de valores con texto largo

- Archivo: `packages/site-kit/src/components/ValuesSection.tsx` (`ValueFlipCard`); `packages/site-kit/src/styles/globals.css` (nueva utilidad `.value-card-scroll`).
- Causa del recorte: el botón que envolvía toda la tarjeta tenía `aspect-[4/5]` (altura fija) y el reverso usaba `overflow-hidden` sin ninguna zona con `overflow-y: auto`; cuando la descripción superaba el alto disponible, el texto simplemente se cortaba sin forma de desplazarse.
- Corrección: se separó el botón único en dos capas dentro del mismo grid con la proporción fija (`aspect-[4/5]` ahora vive en el contenedor rotante, no en el botón): un `<button>` para el frente (dispara el giro) y un `<div>` para el reverso, con imagen fija arriba (`shrink-0`, `aspect-[3/2]` en vez de `aspect-[4/3]` para ganar algo de alto) y una zona de texto flexible (`min-h-0 flex-1 overflow-y-auto overscroll-contain`) que ahora sí permite scroll interno con la rueda del mouse sin desplazar la página (gracias a `overscroll-contain`) y sin que el contenido crezca más allá de la tarjeta gracias a `min-h-0` en toda la cadena flex (la causa técnica de que `overflow-y-auto` no funcionara antes habría sido precisamente la falta de `min-h-0`, que permite a un hijo flex encogerse por debajo de su contenido).
- Se agregó un botón de cierre (ícono `X` de lucide-react) en el reverso para volver al frente sin depender de clicar la tarjeta completa, ya que el frente y el reverso ahora son elementos independientes (necesario para que la zona de descripción sea un elemento tabulable propio y no quede anidado dentro de un `<button>`, que impedía el foco de teclado independiente).
- Teclado: la zona de descripción y el botón de cierre reciben `tabIndex={isFlipped ? 0 : -1}`; con foco, las flechas/Page Up/Page Down del navegador desplazan el contenido de forma nativa (es un `div` con `overflow-y-auto` y foco propio). El botón de frente pasa a `tabIndex={-1}`/`aria-hidden` mientras se muestra el reverso, y viceversa, evitando duplicar el contenido en el árbol de accesibilidad.
- Se conservó el hover-preview en dispositivos con cursor: la clase `.value-card-trigger` se movió al `<article>` exterior (antes vivía en el botón único) para que la regla ya existente en `globals.css` (`.value-card-trigger:hover .value-card-inner { transform: rotateY(180deg) }`, dentro de `@media (hover: hover) and (pointer: fine)`) siga funcionando sin cambios.
- Scrollbar: nueva utilidad `.value-card-scroll` en `globals.css`, delgada (`scrollbar-width: thin`, `0.375rem` en WebKit) y coloreada con `color-mix(in srgb, var(--primary) 55%, transparent)`, por lo que se ve azul en La Nieve y roja en Unimarka automáticamente (mismo token que el resto del sitio).
- `StaticValueCard` (usada cuando `prefers-reduced-motion: reduce`) no tenía el problema: su `<article>` no tiene altura fija, por lo que ya crecía con el contenido; no se modificó. Tampoco se tocó `ValuesAccordion` (versión móvil, `sm:hidden`), que ya mostraba el texto completo en flujo normal sin scroll interno.
- No se modificaron los textos de los valores, los colores de marca, ni la distribución responsive (5 columnas en escritorio ancho, 3+2 en tablet, acordeón en móvil) definida en la sesión anterior.

### Validación

- `npm run build` (ambas apps, workspaces): correcto, sin errores de TypeScript.
- No se ejecutó batería de pruebas manual en navegador en esta sesión (validación técnica representativa solicitada = build).
- Pendiente real: ninguno de los tres puntos quedó parcial.

## Sesión: scroll interno, datos de cobertura, parallax intensificado y mapa de La Nieve (2026-07-17)

- Estado: terminado. Cuatro correcciones puntuales sobre el estado ya aprobado, sin tocar textos, rutas, logos ni otras secciones.

### 1. Scroll natural dentro de las tarjetas de valores

- Causa real: Lenis (scroll suave global, `packages/site-kit/src/components/LenisProvider.tsx`, montado en `SiteChrome.tsx`) intercepta la rueda del mouse, el trackpad y el touch en toda la página con `event.preventDefault()` para animar el scroll del documento. Al no saber que la zona de descripción de la flip card tiene su propio `overflow-y-auto`, capturaba el evento antes de que el navegador pudiera desplazar ese contenedor interno; por eso solo funcionaba arrastrando la barra manualmente (una interacción de arrastre del thumb nativo, ajena al manejo de Lenis).
- Corrección: se agregó el atributo `data-lenis-prevent` a la zona `.value-card-scroll` en `ValuesSection.tsx`. Lenis ya soporta este atributo de forma nativa (verificado en `node_modules/lenis/dist/lenis.mjs`): cuando el `composedPath()` de un evento de wheel/touch contiene un nodo con `data-lenis-prevent`, Lenis hace `return` antes de llamar `preventDefault()`, dejando que el navegador maneje el scroll nativo de ese elemento normalmente. No se tocó `LenisProvider.tsx` ni `SiteChrome.tsx`.
- Comportamiento resultante: en escritorio, la rueda del mouse y el trackpad desplazan el texto interno mientras haya contenido restante; al llegar al principio o al final, el scroll continúa naturalmente en la página. El teclado (flechas, Page Up/Down) sigue funcionando igual que antes (foco nativo sobre el div con `tabIndex`). En tableta (donde también se muestran las flip cards) el mismo atributo habilita el desplazamiento táctil nativo. En móvil (menor a 640px) se usa el acordeón ya implementado, que no tiene contenedor con `overflow-y` propio, por lo que no se veía afectado y no requirió cambios.
- Archivo modificado: `packages/site-kit/src/components/ValuesSection.tsx` (una sola línea, atributo `data-lenis-prevent`). No se tocaron dimensiones, animación ni textos de las tarjetas.

### 2. Datos de cobertura y operación

- Archivo: `packages/site-kit/src/config/statsContent.ts` (contenido compartido; ambas marcas leen `groups: CORPORATE_STATS_GROUPS` desde su `site.config.ts`, sin cambios en esos archivos).
- Toneladas eliminadas: se retiró por completo la cifra "Más de 5,800 toneladas transportadas mensualmente" del grupo "Volumen de operaciones". El grupo conserva sus otras dos cifras (159,000 clientes con pedidos entregados; 580-700 municipios con cobertura diaria), que ya se veían en una pila vertical dentro de `StatGroup`, por lo que retirar un elemento no descompensa la composición ni deja huecos.
- Cobertura departamental: 24 a 18 departamentos. Constante `DEPARTMENTS_COVERED = 18` en `statsContent.ts`.
- Porcentaje: se agregaron las constantes `DEPARTMENTS_COVERED = 18` y `TOTAL_COLOMBIA_DEPARTMENTS = 32`; el valor mostrado se calcula como `((18 / 32) * 100).toFixed(2)`, resultando en "56.25", y la cifra en pantalla queda como 56.25% con la etiqueta "de los departamentos de Colombia" (antes 85% del territorio nacional). El cálculo vive en un único lugar; ningún componente ni `site.config.ts` repite el número.
- Enfoque especial por ciudades: se eliminó por completo la nota sobre Bogotá, Medellín, Cali, Cartagena y Apartadó (era la única nota del grupo "Cobertura nacional"); se quitó la propiedad `notes` de ese grupo en vez de dejarla como arreglo vacío, ya que `StatGroup` solo renderiza notas si tienen longitud mayor a cero (sin cambios necesarios en `Stats.tsx`).
- El resto de indicadores (capacidad operativa, equipo humano) no se tocó.

### 3. Parallax del Hero, intensificado

- Archivos: `packages/site-kit/src/hooks/useParallax.ts` (ampliado), `packages/site-kit/src/components/Hero.tsx`.
- El hook ganó dos opciones nuevas sin cambiar su arquitectura (sigue siendo un único listener de scroll por capa, acotado por requestAnimationFrame, mutando transform/opacity directamente, sin estado de React ni dependencias nuevas):
  - `maxScale`: la capa hace un zoom progresivo proporcional a qué tan lejos está desplazada en ese momento (antes el escalado era un valor fijo).
  - `fadeOnExit`: cuando el borde inferior del elemento cruza aproximadamente el 40% de la altura del viewport, la opacidad decrece hasta cero de forma proporcional, terminando el efecto de forma natural cuando el hero sale de pantalla.
- `Hero.tsx` ahora aplica cuatro capas independientes con profundidades distintas (todas ya existían visualmente; no se agregó ningún elemento nuevo ni se cambió el diseño):
  - Imagen del hero: fuerza 64px, factor 0.28, escala máxima 1.22 — la capa más visible.
  - Orbe decorativo derecho: fuerza 48px, factor 0.18, escala máxima 1.08.
  - Orbe decorativo izquierdo: fuerza 36px, factor -0.14 (signo invertido: se mueve en dirección opuesta a la imagen, reforzando la sensación de profundidad), escala máxima 1.05.
  - Fondo mesh-gradient: fuerza 12px, factor 0.05, escala máxima 1.03, la capa más lejana con el movimiento más leve.
  - Las cuatro capas usan desvanecimiento al salir de pantalla.
- El texto sigue usando únicamente la animación de entrada existente; no participa del parallax de scroll, por lo que permanece estable y legible en todo momento.
- Móvil: antes el parallax se desactivaba por completo bajo 1024px; ahora se reduce (50% de la fuerza, 60% del factor) en lugar de eliminarse, para que siga siendo perceptible en pantallas pequeñas sin la amplitud de escritorio.
- Accesibilidad y rendimiento sin cambios de fondo: `prefers-reduced-motion: reduce` sigue desactivando el efecto por completo; no se agregaron dependencias nuevas; cada capa usa una sola lectura de posición por frame.
- No se alteró el layout de dos columnas del hero, el tamaño de la caja de imagen, la imagen usada por marca, ni el navbar.

### 4. Mapa de La Nieve actualizado

- Ruta anterior: `stats.image: null` (espacio preparado, sin imagen configurada) en `apps/la-nieve/src/site.config.ts`.
- Ruta nueva: `assets/mapaNV.png` (2404x3684, añadido el 2026-07-17, más reciente que `assets/mapaUK.png`, el mapa de Unimarka usado en la sesión anterior) copiado sin alterar a `apps/la-nieve/public/images/mapa-cobertura-la-nieve.png`, referenciado en `apps/la-nieve/src/site.config.ts` (bloque `stats.image`) con tratamiento "illustration", igual convención que Unimarka.
- No hubo ambigüedad: `assets/mapaNV.png` es el único archivo nombrado explícitamente para La Nieve (sufijo NV, mismo patrón que mapaUK.png ya usado para Unimarka) y es más reciente que los archivos genéricos MapChart_Map.png y MapChart_Map (4).png.
- Unimarka no se tocó: `apps/unimarka/src/site.config.ts` sigue apuntando a `public/images/mapa-cobertura-unimarka.png` (`assets/mapaUK.png`), sin cambios. La estructura visual del panel de `Stats.tsx` (recuadro único, mapa integrado sin card propia, ajuste de contenido, posicionamiento a la derecha con desborde controlado) tampoco se modificó; solo cambió qué imagen consume el componente en el caso de La Nieve.

### Validación de esta sesión

- `npm run build` (ambas apps, workspaces): correcto, sin errores de TypeScript.
- Verificado por búsqueda de texto: ninguna referencia viva a toneladas, la cifra anterior de 5,800, el 85% ni la lista de ciudades en `apps/` o `packages/site-kit/src` (el único resultado fue en `CoverageMap.tsx`, componente legado ya documentado como retirado del home en 2026-07 y no importado por ningún index ni página, por lo que no se renderiza en ningún sitio).
- Pendiente real: ninguno de los cuatro puntos quedó parcial.

## Sesión: eliminar parallax, tema claro por defecto, contraste en tratamiento de datos y simplificar valores (2026-07-17)

- Estado: terminado. Cuatro correcciones puntuales; no se modificaron datos, textos corporativos, rutas, logos, estadísticas ni mapas.

### 1. Eliminación completa del parallax

- Archivos: `packages/site-kit/src/components/Hero.tsx` (revertido a su versión estática), `packages/site-kit/src/hooks/useParallax.ts` (eliminado por completo, ya no tenía consumidores).
- Se retiraron: los cuatro `ref` que aplicaban el efecto (imagen del hero, dos orbes decorativos, fondo `mesh-gradient`), el import de `useParallax`, y con el borrado del archivo del hook desaparecieron el listener de scroll, el uso de `requestAnimationFrame`, las mutaciones de `transform`/`opacity` ligadas al scroll y la lógica de `matchMedia` (reduced motion / viewport angosto) que solo existía para ese efecto.
- El hero quedó exactamente en su versión previa a cualquier parallax: misma imagen, mismo tamaño de caja (`aspect-square overflow-hidden rounded-3xl`), mismo overlay `mesh-gradient` y los mismos orbes decorativos, todos estáticos. Solo se conservan las animaciones que ya existían antes del parallax: la revelación de entrada al hacer scroll hasta el hero (`useRevealAnimation`, GSAP) y el resplandor que sigue al cursor (`useGlowTracking`, no ligado a scroll). No se agregó ninguna animación de scroll en su lugar.
- Verificado con búsqueda de texto: no queda ninguna referencia a "parallax" en `apps/` ni `packages/site-kit/src`.

### 2. Modo claro por defecto

- Archivo: `packages/site-kit/src/components/ThemeProvider.tsx` (único punto de configuración; ambas apps montan este mismo componente sin overrides adicionales, dentro de `SiteChrome.tsx`).
- Antes: `defaultTheme = "system"`, `enableSystem = true` — el sitio leía `prefers-color-scheme` del sistema operativo del visitante en la primera carga.
- Ahora: `defaultTheme = "light"`, `enableSystem = false`. Un visitante sin preferencia guardada siempre ve el sitio en modo claro, sin importar el tema de su sistema operativo, y no vuelve a sincronizarse automáticamente con él.
- No se usó `prefers-color-scheme` en ningún punto de la solución (se verificó que tampoco existía previamente ninguna media query de este tipo en `globals.css`; el modo oscuro siempre estuvo controlado exclusivamente por la clase `.dark` que aplica `next-themes`).
- Selección manual: se conserva. `next-themes` sigue persistiendo en `localStorage` la elección explícita del usuario a través de `ThemeToggle.tsx` (sin cambios), y la sigue aplicando en visitas posteriores; `enableSystem: false` solo elimina la sincronización automática con el sistema operativo, no el modo oscuro manual en sí.
- Sin parpadeo: `next-themes` inyecta un script de bloqueo antes de la hidratación (mecanismo propio de la librería, ya presente vía `suppressHydrationWarning` en `<html>` en ambos `layout.tsx`) que aplica la clase correspondiente de forma síncrona antes del primer pintado; con `defaultTheme: "light"` y sin lectura del sistema, ese script ahora siempre aplica claro para quien no tiene preferencia guardada, evitando el flash de oscuro seguido de claro.
- No se tocó `viewport.colorScheme: "light dark"` en los `layout.tsx`: es un hint para el navegador sobre qué modos soporta la página (afecta a controles nativos sin estilo), no determina el tema real de la página (gobernado por la clase `.dark`, ya corregida); cambiarlo a "light" fijo habría creado una inconsistencia si el usuario activa el oscuro manualmente después.

### 3. Título secundario en tratamiento de datos

- Archivo: `packages/site-kit/src/pages/DataPolicyPage.tsx`.
- Título corregido: el `<h2>` con el texto `{document.title}` ("Política de tratamiento de datos personales") dentro del recuadro `header` de color `bg-primary` que muestra la fuente local del documento (distinto del título principal de la página, que viene de `site.dataPolicy.title` vía `<PageIntro>` y no se tocó).
- Causa: ese `<h2>` no tenía ninguna clase de color propia, así que heredaba la regla global `:where(h1, h2, h3, h4, h5, h6) { color: var(--card-foreground); }` de `globals.css` (especificidad cero, pero sin ninguna clase de Tailwind compitiendo por la propiedad `color` en ese elemento). `--card-foreground` es un tono oscuro/navy en modo claro, mostrado sobre el fondo `bg-primary` (azul o rojo corporativo, también oscuro/vívido) — de ahí el contraste perdido. No era opacidad reducida ni una clase de modo oscuro: era la ausencia de una clase de color explícita que ganara sobre la regla global de encabezados.
- Corrección: se agregó la clase `text-primary-foreground` al `<h2>`, el mismo token que ya usan sus elementos hermanos en ese recuadro (`document.owner` y "Fuente local: …"). `--primary-foreground` está definido para contrastar siempre correctamente contra `--primary` tanto en modo claro como oscuro (en oscuro, La Nieve invierte `--primary`/`--primary-foreground`, por lo que la pareja de tokens sigue siendo válida sin ajustes adicionales). No se cambió el texto, la tipografía, el tamaño, el fondo del recuadro, el título principal ni ningún otro encabezado.

### 4. Simplificación de las tarjetas de valores

- Archivo: `packages/site-kit/src/components/ValuesSection.tsx` (reescrito por completo); `packages/site-kit/src/styles/globals.css` (limpieza de reglas que quedaron sin uso).
- Imágenes retiradas: las tarjetas de Integridad, Compromiso Social, Lealtad, Respeto y Emprendimiento ya no muestran ninguna imagen. No se reemplazaron por íconos, ilustraciones ni fondos decorativos; el campo `image` de `SiteValue` permanece en el tipo y en `corporateContent.ts` sin usarse en este componente (no se tocaron los datos, igual que ya ocurría con `site.innovation.image` en una sesión anterior).
- Interacción nueva: se eliminó por completo el flip 3D y su dependencia de hover en dispositivos con cursor. Cada tarjeta es ahora un único `<button>` (título + punto indicador + ícono de flecha que rota 180°) que al hacer clic expande un panel con la descripción completa **debajo**, dentro de la misma tarjeta. El panel permanece abierto hasta que el usuario vuelve a hacer clic en el mismo botón (cerrarlo) o abre otra tarjeta; no se cierra al retirar el cursor, hacer scroll o mover el mouse, porque el estado ya no depende de `:hover` en ningún punto — es estado de React (`openIndex`) actualizado solo por `onClick`.
- Solo una tarjeta abierta a la vez: el estado `openIndex` vive en `ValuesSection` (un único valor, no un arreglo), así que abrir una tarjeta cierra automáticamente la anterior. El estado activo se reconoce visualmente (encabezado con `bg-primary`/`text-primary-foreground`, borde de la tarjeta en `border-primary`, flecha rotada) y mediante `aria-expanded`, no solo por color.
- Texto largo: al no tener ya una altura fija ni un recorte 3D, la tarjeta simplemente **crece** para mostrar la descripción completa (transición de altura vía `grid-template-rows` `0fr → 1fr`, sin medir el contenido en JS y sin recortarlo nunca). No quedó ninguna zona con `overflow-y: auto` ni fue necesario el atributo `data-lenis-prevent` de la sesión anterior (se eliminó junto con el resto del código de la flip card, ya que no aplica a un panel que se expande en flujo normal); se retiró también la utilidad `.value-card-scroll` de `globals.css`, que había quedado sin uso. En escritorio y tableta el layout es la misma fila autoajustable de tarjetas (`flex flex-wrap justify-center`, mismos anchos por breakpoint que la sesión anterior); en móvil cada tarjeta ocupa el ancho completo, comportándose como un acordeón de una sola columna sin necesidad de un componente aparte.
- Accesibilidad: el botón (solo el encabezado, no toda la tarjeta) usa `aria-expanded` y `aria-controls`; Enter/Espacio lo activan de forma nativa por ser un `<button>`; el foco visible usa el anillo global del proyecto; la transición de rotación/expansión respeta `prefers-reduced-motion` (clases `motion-reduce:transition-none`, además de la regla global que ya neutraliza duraciones de transición).
- CSS retirado por quedar sin uso: la regla de hover-preview `.value-card-trigger:hover .value-card-inner { transform: rotateY(180deg); }` y el bloque completo de la utilidad `.value-card-scroll` en `globals.css`.

### Validación de esta sesión

- `npm run build` (ambas apps, workspaces): correcto, sin errores de TypeScript.
- Verificado por búsqueda de texto: sin referencias a "parallax" en `apps/` ni `packages/site-kit/src`; sin referencias a las clases/componentes retirados de la flip card (`ValueFlipCard`, `StaticValueCard`, `ValuesAccordion`, `usePrefersReducedMotion`).
- Pendiente real: ninguno de los cuatro puntos quedó parcial.

## Sesión: restaurar la lógica de flip card en valores (hover temporal + clic para fijar) (2026-07-17)

- Estado: terminado. Se limitó exclusivamente a la lógica de interacción de `ValuesSection.tsx`; no se tocó diseño, tamaño, textos, colores ni ninguna otra sección.
- Contexto: la sesión inmediatamente anterior había reemplazado el flip card por un acordeón de clic puro (sin giro 3D ni hover). Esta sesión revierte esa decisión: se exige conservar el efecto flip con giro por hover, y se reescribió el componente desde cero (no se apiló lógica nueva sobre la del acordeón).
- Archivos: `packages/site-kit/src/components/ValuesSection.tsx` (reescrito por completo), `packages/site-kit/src/styles/globals.css` (reglas de giro por hover/fijado y scrollbar del reverso, restauradas).

### Modelo de estado

- Un único estado en `ValuesSection`: `pinnedIndex: number | null` — el identificador de la tarjeta fijada (o ninguna). Cada `ValueCard` es un componente sin estado propio; recibe `isPinned` y `onTogglePin` por props.
- El giro visual se deriva de una regla puramente CSS equivalente a "girada si está en hover O si está fijada", con dos reglas independientes que apuntan a la misma propiedad `transform`, sin ningún estado de React que rastree el hover:
  - `@media (hover: hover) and (pointer: fine) { .value-card:hover .value-card-inner { transform: rotateY(180deg); } }` — giro temporal, solo en dispositivos con cursor real; se revierte automáticamente al retirar el cursor porque es CSS puro, no hay nada que "cerrar" en JS.
  - `.value-card.is-pinned .value-card-inner { transform: rotateY(180deg); }` — giro fijado, universal (mouse, teclado, táctil), controlado por la única clase `is-pinned` que refleja `isPinned`.
- No existen `isFlipped`, `isHovered`, `isClicked`, `isActive`, `isLocked`, `showBack` ni `wasManuallyOpened`: solo `pinnedIndex`.
- Alternar: `onTogglePin` hace `setPinnedIndex(current => current === index ? null : index)`. Fijar otra tarjeta libera automáticamente la anterior porque el estado es un único valor, no un arreglo ni una bandera por tarjeta.

### Por qué el clic vive tanto en el frente como en el reverso (y no está duplicado)

- El frente es un `<button>` con `onClick={onTogglePin}`, siempre presente en el orden de tabulación salvo cuando la tarjeta está fijada (`tabIndex={isPinned ? -1 : 0}`, `aria-hidden={isPinned}`).
- El reverso es un `<div onClick={onTogglePin}>` (no un botón, para no perjudicar la lectura del texto largo que contiene).
- Debido a `backface-visibility: hidden`, solo la cara visible en cada momento recibe eventos de puntero: mientras el cursor pasa por encima (hover, sin fijar) el reverso es la cara visible y por tanto la única que puede recibir el clic; el botón del frente, en ese instante, no es "clicable" porque está detrás. Por eso ambos elementos llaman a la misma función `onTogglePin` — no es lógica duplicada, es la misma acción expuesta en la única cara que puede recibir el clic según el estado visual del momento.
- La zona de descripción, dentro del reverso, detiene la propagación del clic y del `mousedown` (`event.stopPropagation()`), de modo que hacer scroll, arrastrar la barra de desplazamiento o seleccionar texto nunca fija ni libera la tarjeta accidentalmente.

### Comportamiento resultante

- Estado inicial: cara frontal, sin fijar.
- Hover sin fijar: gira al reverso mientras el cursor permanece encima; al retirarlo, vuelve al frente automáticamente (es CSS `:hover`, no hay nada que React deba "cerrar").
- Clic mientras muestra el reverso (fija): `pinnedIndex` pasa a ese índice; la tarjeta permanece girada aunque el cursor salga, haya scroll de página, se pierda el hover o el cursor pase por otra tarjeta, porque `.is-pinned` no depende de `:hover`.
- Segundo clic sobre una tarjeta fijada: la libera (`pinnedIndex` vuelve a `null`); si el cursor sigue encima, el hover-CSS puede continuar mostrando el reverso; al salir, regresa al frente.
- Solo una tarjeta fijada a la vez: fijar otra sustituye el valor único de `pinnedIndex`, liberando automáticamente la anterior; las demás siguen respondiendo al hover con normalidad.
- Táctil: un toque llama a `onTogglePin` (fija en el mismo gesto, ya que no existe hover previo en estos dispositivos); un segundo toque libera. El scroll táctil dentro de la descripción no cuenta como toque de cierre gracias al mismo `stopPropagation`.
- Teclado: el botón del frente recibe foco de forma nativa; Enter/Espacio activan `onClick` de forma estándar del elemento `<button>`, fijando o liberando. `aria-expanded={isPinned}` refleja el estado fijado (no el hover transitorio). El foco visible usa el anillo global del proyecto.
- `prefers-reduced-motion`: no se cambió la estructura ni la lógica; la duración de la transición de giro ya queda reducida a ~0 por la regla global existente en `globals.css` (`transition-duration: 0.01ms !important` bajo esa media query), sin necesidad de una rama de código aparte.

### Contenido del reverso

- Se conservan el nombre del valor y la descripción completa, literal, sin imágenes (no se reintrodujeron tras su eliminación en la sesión anterior).
- El reverso mantiene una altura fija (`aspect-[4/5]` en el contenedor que gira) con una zona de texto interna `overflow-y-auto` + `min-h-0` en toda la cadena flex (necesario para que el `overflow-y-auto` funcione en vez de desbordar) y `overscroll-contain` para no arrastrar el scroll de la página mientras aún hay contenido interno.
- Se restauró el atributo `data-lenis-prevent` en esa zona: Lenis (scroll suave global) intercepta la rueda/trackpad/touch de toda la página y, sin este atributo, capturaría el evento antes de que el navegador pudiera desplazar el contenedor interno (mismo diagnóstico de una sesión anterior). Con el atributo, la rueda del mouse y el trackpad desplazan el texto con normalidad.
- Scrollbar discreta y coloreada con el token `--primary` (azul en La Nieve, rojo en Unimarka), restaurada en `globals.css` (`.value-card-scroll`).

### Limpieza realizada

- Se eliminó por completo la implementación de acordeón de la sesión anterior: el estado `openIndex`, el ícono `ChevronDown`, la transición `grid-template-rows` y el `<p>` de descripción sin scroll interno.
- No quedaron handlers superpuestos: cada elemento (frente, reverso, zona de texto) tiene un único propósito claro sin condiciones duplicadas ni lógica distinta por nombre de valor.

### Validación de esta sesión

- `npm run build` (ambas apps, workspaces): correcto, sin errores de TypeScript.
- Verificado por búsqueda de texto: sin referencias a `isOpen`, `openIndex`, `ChevronDown` ni a la transición `grid-template-rows` en `ValuesSection.tsx`.
- Pendiente real: ninguno.

## Sesión: ícono de chincheta en valores y cierre del menú Legal al seleccionar (2026-07-17)

- Estado: terminado. Dos ajustes puntuales sobre el estado ya aprobado; sin cambios de diseño, textos ni otras secciones.

### 1. Ícono de chincheta en el reverso de las tarjetas de valores

- Archivo: `packages/site-kit/src/components/ValuesSection.tsx`.
- Se reemplazó el texto `"Fijado"` / `"Reverso"` del encabezado del reverso por los íconos `Pin` / `PinOff` de `lucide-react`: `Pin` (relleno, color `--primary`) cuando la tarjeta está fijada; `PinOff` (color `--muted-foreground`) cuando no lo está. Ambos son puramente decorativos (`aria-hidden="true"`); el estado accesible sigue comunicándose mediante `aria-expanded` en el botón del frente, sin cambios en esa parte.
- No se tocó la lógica de fijado/hover ni el resto de la tarjeta.

### 2. El menú "Legal" no se cerraba al seleccionar una opción

- Archivo: `packages/site-kit/src/components/Navigation.tsx` (solo el desplegable de escritorio, `xl:flex`).
- Causa: el desplegable se muestra/oculta con CSS puro (`group-hover` / `group-focus-within`). Como `Navigation` es parte del layout persistente y no se desmonta entre navegaciones, al hacer clic en "Tratamiento de datos" o "PQRS" el cursor queda físicamente sobre el mismo elemento que sigue existiendo tras la navegación, así que `:hover` continúa cumpliéndose (y el enlace clicado también conserva el foco, por lo que `:focus-within` tampoco se libera). El menú solo se ocultaba cuando el usuario movía el cursor fuera o hacía clic en otro punto — no había ningún mecanismo que reaccionara al clic de selección en sí.
- Corrección: se agregó un estado mínimo `dismissedHref: string | null` en `Navigation`. Cada enlace del submenú, al hacer clic (`onClick`), fija `dismissedHref` al `href` del ítem padre. El contenedor del desplegable agrega, solo cuando `dismissedHref === item.href`, las clases `invisible! pointer-events-none! opacity-0!` (sintaxis de modificador `!important` de Tailwind v4, verificada en el CSS compilado), que fuerzan el cierre visual **sin depender de que el cursor se mueva**, ganándole en especificidad a las clases `group-hover`/`group-focus-within` existentes. El estado se libera (`dismissedHref` vuelve a `null` para ese ítem) en el primer `onMouseEnter` o `onFocus` genuino sobre el grupo, es decir, la próxima vez que el cursor realmente entra de nuevo o el foco regresa por teclado — restaurando el comportamiento normal de hover/foco para la siguiente interacción.
- No se cambiaron las rutas, los nombres de las opciones, el menú móvil (que ya cierra correctamente vía `onClick={() => setMobileOpen(false)}`, sin este problema) ni el resto del navbar.

### Validación de esta sesión

- `npm run build` (ambas apps, workspaces): correcto, sin errores de TypeScript.
- Se verificó en el CSS compilado (`apps/la-nieve/.next/static/chunks/*.css`) que las tres utilidades con `!important` (`invisible!`, `pointer-events-none!`, `opacity-0!`) se generaron correctamente.
- Pendiente real: ninguno.

## Sesión: llevar siempre al inicio al cambiar de página (2026-07-17)

- Estado: terminado.
- Archivo: `packages/site-kit/src/components/LenisProvider.tsx`.
- Reporte del usuario: al navegar entre páginas del navbar (o cualquier enlace) estando desplazado hasta el footer, la nueva página se mostraba también desplazada hasta su footer, en vez de arrancar arriba.
- Causa: `LenisProvider` envuelve toda la app dentro del layout raíz y **nunca se desmonta** entre navegaciones (Next.js App Router no remonta el layout compartido). Lenis (scroll suave) mantiene su propia posición de scroll internamente; al cambiar de ruta, esa posición no se reinicia por sí sola, así que la página nueva aparecía en el mismo punto de desplazamiento que tenía la anterior.
- Corrección: se guardó la instancia de Lenis en un `useRef` (antes era una variable local del efecto, inalcanzable desde fuera) y se agregó un segundo `useEffect` con `usePathname()` como dependencia que, en cada cambio de ruta, ejecuta `lenisRef.current?.scrollTo(0, { immediate: true })` y `window.scrollTo(0, 0)` — reiniciando tanto la posición nativa como la de Lenis.
- Se verificó que esto no interfiere con ningún anclaje interno de la misma página: los únicos `href="#..."` del proyecto (la tabla de contenido de `DataPolicyPage.tsx` y el skip-link de `SiteChrome.tsx`) apuntan a anclas dentro de la **misma** ruta, por lo que `usePathname()` no cambia y el efecto no se dispara; el comportamiento de navegación por ancla dentro de una página sigue intacto.
- No se tocó ninguna otra sección, componente, dato ni estilo.

### Validación de esta sesión

- `npm run build` (ambas apps, workspaces): correcto, sin errores de TypeScript.
- Pendiente real: ninguno.

## Sesión: el footer no aparecía en la primera navegación a una página distinta (2026-07-17)

- Estado: terminado.
- Archivo: `packages/site-kit/src/components/LenisProvider.tsx`.
- Reporte del usuario: al entrar por primera vez y navegar a "Somos Nieve" (`/nosotros`), el footer no aparecía; solo se mostraba al recargar la página por completo.
- Causa: mismo patrón de fondo que el bug de scroll corregido antes en esta sesión — `Footer` (montado una sola vez dentro de `SiteChrome`, en el layout raíz) **nunca se desmonta** entre navegaciones de Next.js. Su animación de entrada usa `useRevealAnimation`, que registra un `ScrollTrigger` de GSAP una única vez, calculando la posición de disparo según el layout de la **primera** página cargada. Al navegar a otra página con distinta altura de contenido, esa posición guardada queda desactualizada: si cae más allá del rango de scroll real de la nueva página, la animación de entrada nunca se dispara y el footer permanece en su estado inicial (`opacity: 0`), es decir, invisible. Un recargo completo desmonta y remonta todo, recalculando la posición correctamente desde cero — de ahí que "solo aparece al recargar".
- Corrección: se amplió el mismo efecto que ya escuchaba `usePathname()` (agregado en la sesión anterior para el scroll-to-top) para que, tras reiniciar el scroll, también llame a `ScrollTrigger.refresh()` (de `gsap/ScrollTrigger`, ya usado en este archivo) en el siguiente frame. `refresh()` no recrea los triggers existentes: simplemente vuelve a medir su posición contra el DOM actual, lo que corrige el del footer (y el de cualquier otro elemento persistente) para la página recién cargada, sin afectar los triggers de componentes propios de cada página (esos ya se crean y destruyen correctamente al montar/desmontar, con medidas siempre actualizadas).
- No se tocó ningún otro componente, dato ni estilo.

### Validación de esta sesión

- `npm run build` (ambas apps, workspaces): correcto, sin errores de TypeScript.
- Pendiente real: ninguno.

## Sesión: política de tratamiento de datos de Unimarka (2026-07-17)

- Estado: terminado. El usuario agregó el texto oficial de Unimarka a `tratamientodata.txt`, a continuación del de La Nieve.
- Hallazgo en la fuente: el bloque de Unimarka (líneas 201–398, encabezado `TRATAMIENTO UNIMARKA:`) aparece **duplicado** en el archivo (se repite completo en las líneas 403–600, encabezado `UNIMARKA:`). Se comparó con `diff` y ambas copias son idénticas carácter por carácter (solo difiere un salto de línea final); no se detectó ninguna divergencia de contenido entre copias, así que se usó únicamente la primera para evitar procesar el texto dos veces. No se modificó `tratamientodata.txt`.
- Archivos modificados:
  - `packages/site-kit/src/config/dataPolicyContent.ts`: se agregó `UNIMARKA_DATA_POLICY_SOURCE` (transcripción literal de la sección de Unimarka) y `UNIMARKA_DATA_POLICY_DOCUMENT`, reutilizando exactamente el mismo `SECTION_TITLES` y las funciones `createSectionId`/`parsePolicySections` ya usadas para La Nieve (las 11 secciones tienen los mismos encabezados en ambos documentos, solo cambia el contenido).
  - `packages/site-kit/src/config/types.ts`: `SiteDataPolicyDocumentId` pasó de `"la-nieve"` a `"la-nieve" | "unimarka"`.
  - `packages/site-kit/src/pages/DataPolicyPage.tsx`: ahora resuelve `UNIMARKA_DATA_POLICY_DOCUMENT` cuando `site.dataPolicy.documentId === "unimarka"` (antes solo contemplaba `"la-nieve"`, cualquier otro valor mostraba el aviso de "documento no disponible").
  - `packages/site-kit/src/config/index.ts` y `packages/site-kit/src/index.ts`: se exportaron `UNIMARKA_DATA_POLICY_DOCUMENT`/`UNIMARKA_DATA_POLICY_SOURCE`, en espejo con los de La Nieve.
  - `apps/unimarka/src/site.config.ts`: el bloque `dataPolicy` se actualizó para reflejar exactamente la misma estructura que ya tiene La Nieve (antes explicaba que el archivo local no mencionaba a Unimarka): `title: "Política de tratamiento de datos personales"`, `applicability` identificando a UNIMARKA S.A.S como responsable, `disclaimer` sobre transcripción fiel, y `documentId: "unimarka"`.
  - `apps/la-nieve/src/site.config.ts`: sin cambios.
- Validación: `npm run build` (ambas apps) correcto, sin errores de TypeScript; se inspeccionó el HTML prerenderizado de `/legal/tratamiento-de-datos` de cada app — Unimarka muestra "UNIMARKA S.A.S" (63 veces) sin ninguna mención de "DISTRIBUCIONES LA NIEVE" ni el aviso de documento no disponible; La Nieve sigue mostrando únicamente su propio contenido, sin cambios.
- Pendiente real: ninguno para esta tarea. Queda como nota (no crítica) que `tratamientodata.txt` conserva la sección de Unimarka duplicada dos veces; no se tocó el archivo porque la instrucción fue únicamente actualizar la política en el sitio, pero puede limpiarse si se desea evitar confusión futura.

## Sesión: optimización SEO técnica sin cambios visuales ni funcionales (2026-07-21)

- Estado: implementación técnica terminada. No se modificaron estilos, contenido visible, componentes de interfaz, imágenes, animaciones, responsive, formularios, tema ni lógica de negocio.
- Arquitectura auditada: Next.js `16.2.10`, App Router, monorepo con dos apps estáticas (`apps/la-nieve` y `apps/unimarka`) y componentes compartidos en `packages/site-kit`.
- No existe dominio de producción confirmado, archivo `.env`, manifest, middleware, analítica, Search Console, `vercel.json`, redirects/rewrites en `next.config.ts` ni implementación previa de robots/sitemap. No se inventó ninguno de esos datos.

### Implementación

- Metadata global centralizada: `metadataBase`, aplicación, título predeterminado/template, descripción, categoría, keywords existentes, autor/creator/publisher, iconos existentes, Open Graph, Twitter y token opcional de Search Console.
- Metadata individual para las nueve rutas públicas indexables de cada marca: título y descripción únicos, canonical, OG y Twitter completos e imagen real del proyecto.
- `NEXT_PUBLIC_SITE_URL`: origen por proyecto, validado como HTTP(S) sin ruta/query/hash y normalizado para evitar dobles barras. El fallback `localhost` se limita a builds locales; producción debe configurar el dominio real.
- `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`: opcional y omitida por completo si no existe un token real.
- `/sitemap.xml`: nueve URLs públicas derivadas de la navegación real; excluye redirects, 404 y radicación; no inventa `lastModified`. Usa frecuencias/prioridades moderadas.
- `/robots.txt`: permite rastrear el sitio público y referencia el sitemap. La radicación queda rastreable para que el bot pueda leer su `noindex`.
- JSON-LD seguro: grafo `Organization` + `WebSite` con datos existentes y `BreadcrumbList` no visible para las dos rutas legales anidadas. La serialización escapa `<` como `\u003c`.
- Las rutas heredadas `/clientes`, `/cobertura`, `/marcas`, `/nosotros` y `/productos` conservan exactamente sus destinos y pasan de redirect temporal a `308` permanente.
- `/legal/pqrs/radicacion`: sigue pública pero fuera de índice (`noindex, nofollow`), excluida del sitemap y con metadata/canonical/OG propios.
- 404: conserva su interfaz y recibe título propio; Next.js genera un único `noindex` automático y no se emite canonical.

### Correcciones realizadas durante la validación

- Next.js no aplica el `title.template` del root layout al `page.tsx` del mismo segmento. Se usan títulos absolutos para que Inicio no pierda la marca.
- Se retiraron canonical y robots globales redundantes para impedir que 404/radicación heredaran el canonical de Inicio o generaran directivas duplicadas.
- Las imágenes importadas como `StaticImageData` ahora se resuelven correctamente para OG/Twitter; Inicio usa su imagen hero real en vez del fallback de Somos.
- La metadata de radicación ya no duplica el nombre de marca en `<title>` y deja de anunciar Inicio mediante `og:url`.
- `docs/deployment.md` ahora documenta las variables SEO requeridas, el ciclo de primer despliegue/redespliegue y la decisión externa pendiente entre dominio con/sin `www`.

### Evidencia de validación

- Build anterior desde `HEAD`, en copia temporal aislada: correcto, 17 rutas estáticas por marca.
- `npm run typecheck`: correcto en las dos apps y `site-kit`.
- `npm run build`: correcto, 19 rutas estáticas por marca (incluye `/robots.txt` y `/sitemap.xml`).
- `npm run lint`: conserva dos errores preexistentes `react-hooks/set-state-in-effect` en `packages/site-kit/src/pages/PqrsFilingPage.tsx:150` y `:158`. El archivo no forma parte del diff SEO; no se ocultaron ni se amplió el alcance para refactorizar el formulario.
- HTTP real con `next start`, por marca: 12 respuestas `200`, cinco redirects `308` y una ruta inexistente `404`, todas según lo esperado.
- Sitemap: nueve URLs exactas y sin duplicados por marca. Robots: `Allow: /` y referencia correcta al sitemap.
- HTML prerenderizado: un título, una descripción y un canonical por ruta indexable; títulos/descripciones únicos; OG/Twitter completos y absolutos; radicación con `noindex, nofollow`; 404 con un solo `noindex` y sin canonical.
- JSON-LD: todos los bloques parsean como JSON; grafo y breadcrumbs tienen los tipos, posiciones y URLs esperados.
- Semántica renderizada: un `h1`, un `main`, `lang="es"` y `alt` presente en todas las imágenes de las diez rutas HTML verificadas por marca. Las imágenes `fill` sin atributos numéricos conservan contenedores dimensionados existentes; no se alteró su layout.
- Comparación visual automatizada contra `HEAD`: 12/12 pares PNG idénticos byte a byte en Inicio y la sección de Valores de ambas marcas, a 1440×1000, 768×1024 y 390×844.
- Interacciones: 12/12 comprobaciones de flip cards correctas (fijar, cambiar la tarjeta fijada y cerrar) antes/después, en escritorio/tableta/móvil.
- Tema: claro por defecto en todas las comprobaciones antes/después. Consola/hidratación: cero errores o warnings capturados por Edge/CDP.
- `npm audit --omit=dev --audit-level=moderate`: cero vulnerabilidades de producción. `git diff --check` y Prettier sobre todos los archivos cambiados: correctos.

### Pendientes externos

- Confirmar un origen HTTPS canónico por marca y configurar `NEXT_PUBLIC_SITE_URL` por separado en cada proyecto de Vercel.
- Elegir y redirigir la variante secundaria `www`/sin `www` cuando existan los dominios reales.
- Crear/verificar una propiedad de Google Search Console por marca, configurar el token real y enviar `/sitemap.xml`.
- Solicitar indexación solo después de comprobar que el despliegue emite el dominio real, nunca `localhost`.
- No se agregaron Analytics, Tag Manager, manifest, nuevas imágenes OG ni datos empresariales inexistentes.

## Sesión: menú, modo oscuro y portada nuevos en las dos marcas (2026-12-22)

- Estado: terminado en código. Quedan decisiones del usuario, listadas en «Pendientes».
- Pedido: modernizar los dos sitios sin fotos nuevas, cambiar el menú y el botón de modo oscuro, y después elegir una portada distinta entre varias opciones.

### Decisiones del usuario

- El interruptor de tema debe ser discreto. La primera versión se descartó por invasiva.
- No se resalta la inicial de los enlaces en el menú de Unimarka.
- Portada: vio tres opciones con los mismos textos y una sola foto («Color de marca», «Titular grande» y «Foto de fondo») y eligió la primera para las dos marcas.
- Sin collages de fotos ni líneas de ruta. No hay más fotos disponibles que las del repositorio.

### Implementación

- Portada (`Hero`): el azul de la marca recorta la foto, con una curva del logotipo en La Nieve y con el círculo de la U y sus burbujas en Unimarka. La frase corta abre el párrafo. En celular los botones dejan libre el de WhatsApp y el globo de Don Tulio o Doña Ceci espera a que la persona empiece a bajar, para no taparlos. `home.image.objectPosition` se retiró de las dos configuraciones: el encuadre depende de la forma de la pantalla y está en `Hero.module.css`.
- Encabezado (`Navigation`, `NavigationLabel`, `NavigationMenu`, `useHeaderScroll`): librea propia de cada marca, cambio de color al bajar y menú a pantalla completa en celular y tableta.
- Modo oscuro (`ThemeToggle`, `lib/themeTransition.ts`): icono sin caja y fundido corto. «Nuestra operación», el mapa de cobertura y los dos footers ahora tienen versión nocturna.
- Tipografía del manual en cada app (`src/app/fonts.ts`): Roboto y Roboto Condensed en La Nieve; Signika Negative en Unimarka. Los rótulos en mayúsculas espaciadas pasaron a la clase `section-lead`.
- Contacto (`config/contactActions.ts`, `lib/whatsapp.ts`): «Quiero ser cliente» y cada canal de clientes abren WhatsApp con un mensaje ya escrito.
- Publicidad (`AdvertisingShowcase`): botón de pausa, contador y descarga solo de la pieza visible y la siguiente.
- Desplazamiento: se retiró Lenis (`LenisProvider`) y quedó el nativo. `RouteScroll` abre cada página en su inicio, recupera la posición al volver atrás y respeta los enlaces con `#seccion`.
- Correcciones: Proveedores se cortaba en celular, el enlace para volver de la postulación quedaba bajo la barra, contrastes insuficientes, `<main>` y `<dl>` mal anidados, y la U hueca del logotipo blanco de Unimarka.

### Evidencia de validación

- `npm run build` correcto en las dos apps; Inicio sigue siendo estática. Redirects heredados: `308` en las cinco rutas de cada marca.
- 81 comprobaciones de comportamiento por marca, sin fallos: teclado, Legal, cambio de color de la barra, mapa, tema, WhatsApp y retroceso.
- axe en 26 vistas por marca y ancho (1440 y 390 px, claro y oscuro): sin faltas de contraste, nombres ni roles. Quedan avisos de buenas prácticas por el orden de encabezados en Aliados comerciales y Trabaja con nosotros, anteriores a esta sesión.
- Portada revisada en 22 formas de pantalla, de 320 × 640 a 3440 × 1440, sin desbordes. Contraste mínimo del texto: 9,06 en La Nieve y 6,5 en Unimarka.
- Saltos de contenido entre 0,000 y 0,002 en ocho páginas por marca.
- Lighthouse móvil en Inicio, tres pasadas: La Nieve 99 (antes 100), LCP 1,96 s (antes 1,21 s, cuando la foto quedaba debajo del texto) y 786 KiB (antes 4.611). Unimarka 97 (antes 77), LCP 2,56 s (antes 6,39 s) y 718 KiB (antes 6.675). Accesibilidad, buenas prácticas y SEO en 100.

### Pendientes

- Vacantes de demostración visibles en Trabaja con nosotros (`packages/site-kit/src/config/careersContent.ts`): decidir si se retiran.
- Confirmar la tipografía de Unimarka: el manual pide HP Simplified, que es propietaria.
- Confirmar datos: correo de La Nieve (`@lanieve.com` en el footer y `@lanieve.co` en Proveedores y la política), WhatsApp compartido por las dos marcas y cifras de departamentos, que incluyen Bogotá pero se dividen entre 32.
- Next.js 16.3.6: si el primer visitante que pide una medida de imagen se desconecta al instante, esa imagen queda colgada hasta reiniciar el servidor. La versión 16.5.3 lo corrige, pero `scripts/prepare-hostinger-standalone.mjs` falla con ella porque ya no resuelve `react-dom/server`. No se actualizó.

## Sesión: logotipo nuevo de Unimarka y laboratorio de escenas (2026-12-22 y 2026-12-23)

- Estado: el logotipo está en uso. Las escenas se mostraron en rutas de prueba (`/laboratorio`) y se aprobaron en la sesión siguiente.
- Pedido: poner el logotipo nuevo de Unimarka sin tocar los demás colores y evolucionar diseño, experiencia y movimiento de las dos marcas, empezando por una prueba aislada con la caja de La Nieve en 3D.

### Cambios en las páginas públicas

- Logotipo de Unimarka, desde `assets/NewLogoUK.png`: `logo-horizontal-20261222.png`, `logo-white-20261222.png` (barra azul y footer), `logo-mono-20261222.png` (correos de los formularios) y `favicon-unimarka-20261223.png` (pestaña del navegador). Las versiones blanca y de un solo color son derivadas, no oficiales.
- El círculo que tiñe la barra de Unimarka al bajar nace ahora de la U del logotipo nuevo (`--u-x` y `--u-y` en `Navigation.module.css`).
- «Amerincandy» pasó a «Americandy», como dice su logotipo.
- Año en curso (`CurrentYear`): el footer y la línea de tiempo de Somos calculaban el año en el navegador, pero el HTML se genera al compilar. Desde el 1 de enero de 2027, y hasta el siguiente despliegue, React habría rehecho todas las páginas al abrirlas (error 418). Se comprobó adelantando el reloj, antes y después del cambio.

### Escenas propuestas

La guía completa está en [escenas.md](./escenas.md), que reemplazó a `laboratorio.md` al integrarlas.

### Decisiones

- Técnica de la caja: Three.js con la luz calculada antes en Blender, elegida entre cuatro después de comparar parecido, peso y memoria.
- El 3D se pide 200 ms después de terminar de cargar la página. No se descarga con ahorro de datos, sin WebGL 2 ni con movimiento reducido.
- No se hizo la escena «Nuestra operación»: faltan fotos y textos validados. La lista de fotos está en `escenas.md`.
- Las cajas del interior no muestran licores ni cigarrillos, y BAT no tiene botón de WhatsApp.
- `.prettierignore` nuevo para dos archivos generados de la caja: `historia.js` y `luz.json`.

### Evidencia de validación

- `npm run build` correcto en las dos apps, con las rutas de prueba activas. `npm run lint` solo marca los dos `require()` de `server.js` y `npm run format:check` once archivos con saltos CRLF; ambos avisos son anteriores.
- Cada escena revisada entre seis y siete formas de pantalla, de 360 × 640 a 1920 × 1080, en claro y oscuro, con teclado, sin JavaScript y con movimiento reducido. axe no encontró faltas en ellas; queda el aviso de que el botón de WhatsApp está fuera de las regiones de la página, anterior a esta sesión.
- Páginas públicas: 81 comprobaciones de comportamiento por marca (menú, tema, enlaces, WhatsApp y retroceso) y búsqueda de textos o botones cortados en siete páginas y cuatro anchos.
- Carga en celular con 4G lenta (1,6 Mbps, 150 ms), mediana de tres pasadas; el LCP es la aparición del elemento más grande:

| Página                  | La Nieve: LCP · peso con todo recorrido | Unimarka: LCP · peso con todo recorrido |
| ----------------------- | --------------------------------------- | --------------------------------------- |
| Inicio actual           | 1,06 s · 1.025 KB                       | 1,40 s · 892 KB                         |
| `/laboratorio/inicio`   | 1,09 s · 1.804 KB, con el 3D            | 1,33 s · 1.178 KB                       |
| `/laboratorio/historia` | 0,75 s · 581 KB                         | 0,70 s · 489 KB                         |
| `/laboratorio/cultura`  | 1,50 s · 698 KB                         | 2,85 s · 646 KB                         |

Corrección del 2026-12-23: el peso de `/laboratorio/inicio` de La Nieve estaba incompleto, porque la medición terminaba antes que las descargas. Eran 2.671 KB. Las cifras vigentes están en la sesión siguiente.

La de Cultura de Unimarka pasa de 2,5 s porque en la ruta de prueba la tienda es lo primero que se ve; en la página real va debajo de la portada.

- Cuadros por segundo con un celular simulado (390 × 844 a triple resolución, procesador a un cuarto y gestos de dedo): de 58 a 60 en las seis páginas. En computador (1440 × 900), de 57 a 60.
- Respuesta a los toques con el procesador a un cuarto: la peor, 88 ms.
- Lighthouse móvil, rendimiento: Inicio actual 99 y 97 (La Nieve y Unimarka); propuesto 96 a 98 y 97; Historia 100 y 100; Cultura 95 y 93.
- Saltos de contenido: 0,001 o menos en las ocho.
- Cuatro fallos de las propuestas que aparecieron al medir, ya corregidos:
  - La historia de la caja seguía dibujando el 3D durante el resto de la página. Ahora se detiene al quedar atrás.
  - Al activarse detrás de la portada, esa misma historia contaba como un salto de contenido de 1,0.
  - Los mapas repetían un trazo y un borde por departamento en cada cuadro. Con un trazo por color, `Historia` de La Nieve pasó de unos 45 a unos 58 cuadros por segundo en celular.
  - En `Limpia`, bajar la página con el dedo sobre la foto dejaba el paño debajo del dedo, y el siguiente intento no la movía.
- Sin medir: un celular real. Las cifras son de Edge en un portátil, con pantalla, red y procesador simulados.
- El portátil entra solo en modo de espera moderno al rato de estar inactivo y Windows baja entonces el procesador a un quinto: ninguna medida de tiempo tomada así vale. Se comprueba en el visor de eventos (Kernel-Power 506 y 507).

### Pendientes

- ~~Elegir qué escenas se integran y aprobar sus textos~~: resuelto en la sesión siguiente.
- Pedir a la empresa las versiones oficiales, blanca y de un solo color, del logotipo de Unimarka. La foto de su portada todavía muestra el anterior en la caja.
- Tomar las cinco fotos de la operación.
- Siguen abiertos los pendientes de la sesión anterior: vacantes de demostración, tipografía de Unimarka, correo de La Nieve, cifras de departamentos y actualización de Next.js. En las pruebas volvió a aparecer el fallo de las imágenes que quedan colgadas.

## Sesión: escenas en las páginas públicas y videos que empiezan solos (2026-12-23)

- Estado: integrado en Inicio, Somos y Cultura de las dos marcas. Sin commit.
- Pedido: pasar todas las escenas propuestas a las páginas públicas, menos el juego de Unimarka, y que en Cultura los videos empiecen solos a medida que se baja.

### Cambios

- `HomePage` y `CulturePage` reciben las escenas de cada marca desde el `page.tsx` de su app; `AboutPage` usa `CompanyHistory`. Las rutas `/laboratorio` se retiraron. La guía está en [escenas.md](./escenas.md).
- Cultura: los videos de los consejos empiezan al llegar a ellos, de a uno y en silencio. El juego de Don Tulio con la leche quedó en La Nieve; el de Unimarka se descartó y ese consejo es un video.
- Los dos encabezados seguidos de Cultura quedaron en uno.
- El inicio ya no muestra porcentajes de cobertura, solo departamentos y ciudades.
- Componentes que quedaron sin uso: `Brands`, `CompanyTimeline`, `CultureTopics` (con `CultureFlipCard.module.css`), `CustomerChannels`, `Innovation`, `Stats` y `WarehouseMap`. Siguen en `packages/site-kit/src/components` hasta que se decida borrarlos; hay copia en `.tmp/respaldo-secciones-20261223`.
- Las fuentes de la caja en 3D están en `assets/caja-3d`.

### Ajustes que no se habían pedido

- Fotos al tamaño que se ve: la cabecera de Cultura estaba borrosa en celulares, y en los de triple resolución la portada descargaba más de lo necesario.
- La caja en 3D se acomoda en celulares bajos, los textos de las escenas crecen en tabletas y los nombres de los negocios de Unimarka caben a 320 px.
- La sombra de Don Tulio es translúcida; en modo oscuro se veía una mancha blanca.
- Sin JavaScript, Unimarka lista los seis negocios; antes de corregirlo solo se leía el primero.
- Los botones de la leche incluyen en su nombre accesible lo que está impreso en la caja.

### Decisiones

- Un video no empieza solo con ahorro de datos, conexión 2G o movimiento reducido. La conexión «3G» que informa el navegador no lo impide, porque cambia con cualquier demora.
- Los videos publicados no tienen audio, condición para que empiecen solos. Los originales conservan la voz.
- `three` sigue fuera de las dependencias: el 3D es un archivo propio que se pide después de cargar la página.

### Evidencia de validación

- `npm run build` y `npm run typecheck` correctos. `npm run lint` y `npm run format:check` solo marcan lo anterior a la sesión: dos `require()` en `server.js` y trece archivos que no se tocaron, casi todos por saltos CRLF.
- 22 rutas sin errores de consola ni recursos caídos; 160 comprobaciones de comportamiento, 24 de los negocios de Unimarka y 13 casos de los videos, entre ellos pasar de largo, pausar, volver, usar el teclado, ahorro de datos y modo de bajo consumo.
- Sin JavaScript y con movimiento reducido se leen los mismos textos. axe solo marca el botón de WhatsApp y la barra de progreso fuera de las regiones de la página, anterior a la sesión.
- Carga en celular con 4G lenta (1,6 Mbps, 150 ms), comparando el mismo día la versión anterior y la nueva. El peso incluye bajar hasta el final, sin los videos:

| Página           | Celular de 412 px a 1,75: LCP y peso | Celular de 390 px a 3: LCP y peso     |
| ---------------- | ------------------------------------ | ------------------------------------- |
| La Nieve inicio  | 1,41 s y 961 KB → 1,35 s y 2.689 KB  | 2,05 s y 1.327 KB → 1,47 s y 2.884 KB |
| Unimarka inicio  | 1,90 s y 897 KB → 1,91 s y 1.245 KB  | 2,95 s y 1.248 KB → 2,15 s y 1.534 KB |
| La Nieve cultura | 1,77 s y 764 KB → 1,84 s y 861 KB    | 3,68 s y 1.045 KB → 2,42 s y 999 KB   |
| Unimarka cultura | 1,26 s y 640 KB → 1,44 s y 732 KB    | 2,46 s y 807 KB → 1,95 s y 796 KB     |

- El inicio de La Nieve pesa más por la caja en 3D (unos 830 KB) y por fotos más grandes. Cada video suma entre 290 y 723 KB, solo cuando se llega a él.
- Saltos de contenido: 0,000. Cuadros por segundo en un celular simulado: 60 en los inicios; con el procesador a un cuarto, 56 en La Nieve, 60 en Unimarka y entre 50 y 58 en Cultura mientras corren los videos. El toque más lento, también a un cuarto, tarda 104 ms.
- Lighthouse móvil (inicio, cultura y Somos): 98, 96 y 100 en La Nieve; 97, 99 y 100 en Unimarka. Accesibilidad, buenas prácticas y SEO en 100. Su LCP estimado pasa de 2,5 s en Cultura de La Nieve (2,72; antes 2,42) y en el inicio de Unimarka (2,56; antes 2,49).
- Sin medir: un celular real. En Windows, Next no precarga las tipografías al compilar; para medir como en producción se corrigió solo en la copia de prueba.

### Pendientes

- Decidir si se borran los componentes que quedaron sin uso.
- Confirmar los datos señalados en `escenas.md`: cuenta de departamentos, Llanos Orientales y las marcas ajenas que se ven en dos videos (Kellogg's y Tide).
- Las cinco fotos de «Nuestra operación».
- Siguen abiertos: vacantes de demostración, tipografía y logotipos oficiales de Unimarka, foto de su portada con el logotipo anterior, correo de La Nieve y actualización de Next.js.

## Sesión: mapa completo, orden de los aliados y caja con productos (2026-12-23)

- Estado: el mapa, el texto de los Llanos y el orden de los aliados están en las páginas públicas. La caja con productos se mostró en `/laboratorio/caja` y pasó al inicio en la sesión siguiente, donde también se igualó el tamaño de los logos. Sin commit.
- Pedido: recuperar el norte del país en el mapa de Unimarka, poner «Llanos Orientales» dentro del Meta en las dos marcas, dar protagonismo a los cinco aliados principales de La Nieve y explorar que de la caja salgan productos reconocibles, en una ruta donde se puedan comparar las dos.

### Cambios en las páginas públicas

- Mapa: Córdoba, Sucre, Magdalena, Cesar y La Guajira habían desaparecido en Unimarka. El fondo se armaba con los departamentos sin cobertura en ninguna marca, y esos cinco solo los tiene La Nieve: no quedaban ni en el fondo ni pintados. El error entró con las escenas de la sesión anterior. Ahora el fondo es siempre el país completo (`COUNTRY_OUTLINE`).
- «Llanos Orientales» va en el centro del Meta y su tamaño depende del ancho del mapa, así que viaja con él sin pasar a otro departamento. Cuando quedaría de menos de 10 px se desvanece. En celular, el encuadre inicial de La Nieve sube un poco para que el Meta no toque el texto.
- Orden de los aliados de La Nieve: Colgate-Palmolive, Alpina, Nestlé Alimentos, Electrolit y Purina, y después los demás. En la vitrina del inicio abren el muro y van más grandes; en Aliados comerciales tienen una fila propia (`allies.featuredCount`), y el catálogo y el texto de la caja siguen el mismo orden. No se quitó ningún aliado: son las mismas 37 marcas.

### La caja con productos

Nueve productos de los cinco aliados, modelados en Blender y Python a partir de las piezas publicitarias. Al final, la crema dental y el jabón pasan de la caja a la pieza de Colgate-Palmolive. La comparación de técnicas, la del paso a los aliados y cómo adoptarla están en [escenas.md](./escenas.md); cómo modificarla, en [assets/caja-3d](../assets/caja-3d/README.md).

### Ajustes que no se habían pedido

- La fila de los cinco principales en Aliados comerciales y el muro del inicio con tres tamaños de logo.
- En el inicio de La Nieve se veían a veces líneas de un píxel donde se juntan las secciones, según el ancho, el zoom y la densidad de la pantalla: entre la historia y los aliados, alrededor de la ola de la vitrina, entre los logos y el mapa, entre el mapa y los clientes y debajo de la foto de clientes. Corregidas.
- La foto de la vitrina se recorta un poco más arriba, para que se vean completos los productos que llegan.
- Sin movimiento y en celular, el círculo del mapa de Unimarka en Somos es más ancho: así cabe el país completo.
- En Aliados comerciales los nombres de las marcas pasaron de `h3` a `h2`. No cambia nada a la vista; corrige el orden de títulos para lectores de pantalla.

### Decisiones

- Las etiquetas salen de las piezas publicitarias. Lo que no se lee se borró y las caras que no se conocen van de color liso, sin inventar textos ni sellos.
- Se comparó con modelos completos, tarjetas planas y secuencia de imágenes. Se eligieron modelos simplificados con la luz calculada antes.
- Los cartones y sus archivos no se tocaron: son el respaldo. El código de la caja se dividió para que las dos versiones compartan cámara, luz y movimiento, y el archivo de la actual sale idéntico al publicado.
- `/laboratorio/caja` no existe en producción, salvo que se compile con `LABORATORIO=1`.

### Evidencia de validación

- `npm run build` y `npm run typecheck` correctos. `npm run lint` y `npm run format:check` solo marcan lo anterior a la sesión.
- Mapa: 96 vistas (dos marcas, Inicio y Somos, claro y oscuro, de 320 a 1920 px, con y sin movimiento) con los 32 departamentos completos.
- Historia, aliados, cobertura, videos, teclado y 22 rutas: sin fallos ni avisos de consola. axe solo marca lo que ya se conocía: el botón de WhatsApp y la barra de progreso fuera de las regiones de la página.
- Uniones entre secciones: Inicio, Somos, Cultura y Aliados comerciales de las dos marcas en 28 tamaños y densidades. En el inicio de La Nieve en celular había línea en 299 de 936 tomas; ahora en ninguna.
- Caja con productos: 202 momentos sin que nada se atraviese. El paso a la vitrina se probó en computador y celular devolviéndose, eligiendo otro aliado a mitad de camino, entrando desde abajo, con red lenta, con la foto caída, cambiando el tamaño, perdiendo los gráficos y con movimiento reducido: bien en todos y sin saltos de contenido.
- Sin 3D (movimiento reducido, ahorro de datos, 2G, sin WebGL 2 o sin JavaScript) queda la imagen fija.
- Las dos cajas, medidas el mismo día en el inicio de La Nieve:

| Medida                                            | Caja actual    | Caja con productos |
| ------------------------------------------------- | -------------- | ------------------ |
| Descarga del 3D, después de cargar                | 905 KB         | 1.208 KB           |
| Cuadros por segundo, celular simulado a un cuarto | 56             | 56                 |
| Cuadros por segundo, computador                   | 60             | 60                 |
| Respuesta al toque a un cuarto: mediana y peor    | 64 y 104 ms    | 64 y 120 ms        |
| Lighthouse móvil: rendimiento, LCP y saltos       | 98, 2,11 s y 0 | 98, 2,11 s y 0     |

- Sin medir: un celular real.

### Pendientes

- La aprobación de la caja, los artes de los empaques, KLIM de 140 g y San Andrés quedaron resueltos en la sesión siguiente.
- Siguen abiertos los de la sesión anterior.

## Sesión: caja con productos en el inicio y logos del mismo tamaño (2026-12-24)

- Estado: la caja con productos reemplazó a la de cartones en el inicio público de La Nieve. Sin commit ni despliegue. De Unimarka solo cambió el carrusel de Aliados comerciales.
- Pedido: aprobar la caja, cambiar el texto que la acompaña cuando se abre y quitar la diferencia de tamaño entre los aliados, porque a los demás les resta importancia.

### Cambios

- Inicio: `page.tsx` usa `ProductBoxStory` y se retiró la ruta `/laboratorio/caja`. La caja de cartones (`BoxStory` y sus archivos) queda de respaldo.
- Texto de la caja abierta: «Mucho más que productos» · «Hay una red de aliados que comparte nuestro compromiso de llegar cada día más lejos.» Reemplaza a «Lo que hay dentro» y a la lista de aliados.
- Vitrina del inicio: todos los logos ocupan la misma superficie, tres por fila (cinco en tabletas). Se conserva el orden acordado. Los muy alargados se achican un poco cuando la columna no alcanza.
- Aliados comerciales: se quitó la fila aparte de los cinco principales y volvió a ser una sola lista con el mismo orden. Electrolit no tenía logo en ella; ahora está en su puesto, del tamaño de los demás. Son 38.
- Carrusel de piezas de Aliados comerciales (`AdvertisingShowcase`, en las dos marcas): se quitaron «Pausar» y el contador «1 de …». En celulares las flechas quedan centradas debajo de la pieza.

### Decisiones de la empresa

- Ningún aliado se muestra más grande que otro.
- Las etiquetas de los productos se quedan como están; no se piden los artes de impresión porque la espalda no se ve.
- KLIM de 140 g se distribuye y se queda en la caja. Electrolit también se queda.
- San Andrés y Providencia no va en el mapa.

### Ajustes que no se habían pedido

- «Pausar» era la única manera de detener el carrusel de Aliados comerciales (WCAG 2.2.2). Ahora avanza solo cada 10 segundos hasta que alguien elige una pieza con las flechas o los puntos, y se queda en ella. Un texto oculto les dice a los lectores de pantalla cuál quedó.
- Las líneas de los dos textos de la caja se reparten parejo, para que no quede una o dos palabras sueltas al final.
- El resplandor del fondo de la historia se apaga antes de llegar a los aliados. Quedaba un escalón de tono muy leve entre los dos azules, justo donde pasan los productos.

### Evidencia de validación

- `npm run build` y `npm run typecheck` correctos. `npm run lint` y `npm run format:check` solo marcan lo anterior a la sesión.
- Tamaño de los logos en 1440 × 900: antes ocupaban entre 1.372 y 11.543 px²; ahora 4.294 px² todos, salvo los más alargados (el menor es Purina, con 3.013). Se revisó en nueve tamaños de pantalla, de 320 a 1920 px, en claro y en oscuro.
- Texto nuevo de la caja: cabe sin tocar los productos en diez tamaños, incluido el celular con la barra del navegador a la vista.
- Carrusel de Aliados comerciales: avance solo, flechas, puntos, teclado, toque y movimiento reducido, sin fallos en las dos marcas.
- Historia de la caja, paso de los productos a la vitrina, elección de aliados, teclado y 22 rutas: sin fallos ni avisos de consola. `/laboratorio/caja` responde 404. axe solo marca lo que ya se conocía.
- Sin 3D (movimiento reducido, ahorro de datos, 2G, sin WebGL 2 o sin JavaScript) quedan la imagen fija y los textos nuevos.
- El inicio de La Nieve, medido el mismo día antes y después:

| Medida                                              | Con cartones   | Con productos  |
| --------------------------------------------------- | -------------- | -------------- |
| Lighthouse móvil: rendimiento, LCP y saltos         | 99, 2,11 s y 0 | 99, 2,12 s y 0 |
| Celular simulado a un cuarto: el cuadro más costoso | 7,1 ms         | 6,7 ms         |
| Celular simulado a un cuarto: toque, mediana y peor | 128 y 160 ms   | 104 y 128 ms   |

- Sin medir: un celular real.

### Pendientes

- Decidir si se borran la caja de cartones y los componentes que quedaron sin uso.
- Siguen abiertos los de las sesiones anteriores.

## Sesión: refinamiento de la experiencia en todas las páginas (2026-12-25)

- Estado: las dos marcas revisadas y corregidas, con la identidad, los textos y las escenas aprobadas. Sin commit ni despliegue.
- Pedido: que el botón de WhatsApp no estorbe; que la historia de la caja no se pierda si alguien baja enseguida; aliados en dos columnas en celulares; revisar todas las páginas, y corregir directamente lo objetivo. Después, un texto de los aliados que se salía sobre la curva.

### Botón de WhatsApp

- Se aparta a una pestaña en el margen mientras taparía un texto, un control, un logotipo o una ciudad del mapa, y vuelve cuando la página se detiene en un sitio libre (`lib/contentUnder.ts`, `lib/stepAside.ts`). La pestaña también abre WhatsApp. En pantallas táctiles queda apartado mientras alguien escribe.
- El personaje sigue saludando, una vez por pausa y solo si su globo no tapa nada. Espera a que su dibujo haya cargado.
- El pie tiene un enlace propio a WhatsApp.

### Historia de la caja

- La página mide lo mismo desde el principio y la historia siempre se ve: con dos imágenes, la caja cerrada y la abierta, hasta que el 3D llega y toma su lugar en la misma toma. El detalle está en `docs/escenas.md`.
- La imagen cerrada se pide apenas carga la página y el 3D sale detrás. La abierta se volvió a tomar para que coincida con el último cuadro.

### Aliados

- Aliados comerciales: dos por fila en celulares, todos con la misma superficie. En oscuro, cada uno sobre una placa blanca.
- Carrusel de piezas: mide lo que pida la más alta, se pasa con el dedo, la primera pieza ya no aparece desvaneciéndose y solo avanza cuando la siguiente cargó.
- Vitrina del inicio de La Nieve: el texto de cada aliado termina siempre antes de la curva y empieza donde empieza su pieza.

### Demás páginas

- Un solo margen (`--gutter`), un solo ancho máximo y tres tamaños de título (`page-title`, `section-title`, `section-lead`).
- Somos: los valores miden lo que pide su texto, sin scroll interno; la historia de La Nieve cabe con el celular acostado.
- Cultura: título legible sobre las fotos; las franjas blancas no lo cruzan.
- Proveedores: el formulario va antes que los otros canales en celulares; en computador los canales acompañan la página si la ventana alcanza para mostrarlos enteros.
- Trabaja con nosotros: los filtros se abren al tocar en celulares; sin scroll dentro de la página.
- PQRS: los errores se leen en modo oscuro y el foco va al primero en el orden del formulario. La política de datos se lee en párrafos y su índice nunca es más alto que la ventana.
- Portada, mapa y tipos de negocio adaptados al celular acostado y a las tabletas.
- Menú de La Nieve: el cuerno ya no pasa detrás de «Tratamiento de datos» y «PQRS» en celulares bajos o acostados.
- Tecnología de La Nieve: al cambiar de tema, el texto que se va sale antes de que entre el otro. Antes se leían dos a la vez por un instante.

### Ajustes que no se habían pedido

- En pantallas anchas, las páginas interiores llevan el título a la izquierda y la descripción a su derecha, y el contenido usa más ancho.
- Misión y Visión llevan el icono junto al título; el índice de la política va plegado en celulares, y el título «Redes sociales» del pie queda solo para lectores de pantalla.
- Los campos pasan de 14 a 16 px y su borde tiene más contraste.
- Las listas desplegables llevan la misma flecha en todos los navegadores, a la distancia del borde que lleva el texto (`SELECT_CLASS`).
- La foto de portada, el cuerno de la barra y el fondo desenfocado del carrusel se piden del tamaño que ocupan en cada celular: en un iPhone, la portada de Unimarka pasa de 1080 a 828 px y el cuerno, de 1920 a 1200.
- Los logos de Aliados comerciales y de los círculos de Unimarka se piden del ancho que ocupan. Antes, un celular los recibía del tamaño del computador: en una pantalla de triple resolución, los de La Nieve bajan a la mitad.
- Las barras de lectura y los logos repetidos ya no se anuncian en lectores de pantalla.
- Los desplazamientos automáticos respetan «menos movimiento».
- `verify-la-nieve-allies-page.mjs` esperaba 37 logos; con Electrolit son 38.

### Respuestas de la empresa (2026-12-25)

- **Correo:** termina en `.co` en las dos marcas. Se corrigió en el pie de La Nieve y, en Unimarka, en el pie y en los canales de contacto. `redesciales.txt` todavía dice `.com`.
- **WhatsApp:** las dos marcas usan el mismo número a propósito.
- **Vacantes:** se retiraron las tres de ejemplo. `CAREER_JOBS` quedó vacía y la página solo invita a enviar el currículum; las direcciones de las vacantes viejas responden 404. La lista, los filtros y el detalle pasaron a `components/CareerJobBoard.tsx` y vuelven al agregar una vacante: se probaron con tres antes de vaciarla.
- **Portada de Cultura:** conserva sus tres fotos.

De ahí salieron dos ajustes que no se habían pedido:

- El pie va justo después del contenido. Antes cada página medía al menos una pantalla, y las cortas (Trabaja con nosotros sin vacantes, Legal y la de error) dejaban un hueco de hasta 790 px en monitores grandes.
- En el formulario del currículum, el enlace para volver dice «Volver a Trabaja con nosotros».

### Evidencia de validación

- Medidas en 13 rutas, 11 tamaños y las dos marcas (286): sin desbordes, textos cortados o encimados ni letra de menos de 12 px. 154 se repitieron en las compilaciones finales.
- Textos: las palabras de las 28 páginas, contando la 404, son las mismas. Solo entran el enlace a WhatsApp del pie y los botones que abren los filtros y el índice en celulares.
- Accesibilidad automática (axe) en claro y oscuro: 96 de 96 sin faltas, y 40 de 40 en las páginas que cambiaron después.
- Botón de WhatsApp: tapaba algo útil en 647 de 1.676 paradas; ahora, en 6 de 1.326, y solo el margen vacío de un logo o el borde de un cartón. En la compilación final, 0 en 320 × 568 y 390 × 664.
- Historia de la caja, bajando apenas carga la página: completa en celular y computador con 4G. Con red muy lenta o el celular acostado, con las dos imágenes. Comparada con la versión aprobada en ocho avances, a 390 × 664 y 1440 × 900, la escena es la misma.
- Lighthouse móvil, tres rondas alternadas con la versión anterior, antes de los últimos retoques (puntaje y LCP): inicio de La Nieve 99 → 99 y 2,11 → 2,04 s; aliados 89 → 97 y 3,70 → 2,64 s; Somos 100 → 100 y 1,21 → 1,36 s; inicio de Unimarka 97 → 97 y 2,56 → 2,56 s; aliados 92 → 99 y 3,32 → 1,96 s. CLS 0 en las cinco.
- Versión final, en las 28 páginas y en celular y portátil: el peor salto al cargar (CLS) es 0,024; antes era 0,069. Recorrer Aliados completa en un celular descarga 1.285 KB en La Nieve (antes 1.625) y 1.047 en Unimarka (antes 1.397). Con red lenta Chrome adelanta más logos, así que los pesos solo se comparan entre mediciones hechas a la vez.
- Las 28 páginas se recorrieron solo con el tabulador, a 1366 × 625: cada parada se ve, muestra su foco y no queda tapada. De ahí salieron dos arreglos: el índice de la política y los canales de Proveedores no cabían en la ventana de un portátil.
- Menú de celular en cinco tamaños bajos y las dos marcas: los doce enlaces se alcanzan, el foco no se sale y Esc lo cierra.
- Las escenas se ven igual al bajar y al subir. Teclado en la historia de la caja, «menos movimiento», ahorro de datos, y los motores de Safari y Firefox, revisados. Los formularios se probaron sin enviar ninguno.
- `typecheck`, las dos compilaciones y `verify-la-nieve-allies-page.mjs` pasan. `lint` conserva dos errores anteriores en `apps/*/server.js`, y `format:check`, once archivos que ya estaban así.
- Después de las respuestas de la empresa, con la compilación definitiva:
  - Lighthouse móvil repite lo anterior: aliados 89 → 96 y 3,71 → 2,64 s en La Nieve, 92 → 99 y 3,32 → 1,96 s en Unimarka; los inicios y Somos no cambian. Una pasada por página; se descartó la primera de los inicios de la versión anterior, con el servidor recién arrancado.
  - Pie: 26 páginas en ocho tamaños; solo cambian las cortas. Las escenas de inicio, Somos y Cultura quedan en el mismo sitio al bajar (1.107 posiciones). En Trabaja con nosotros y Legal el peor salto al cargar es 0,003.
  - axe en claro y oscuro: 32 de 32 sin faltas en las páginas que cambiaron. 22 rutas sin errores de consola.
- Sin medir en la versión final: cuadros por segundo e INP. El equipo de pruebas estuvo en reposo, más de diez veces más lento, y cualquier cifra saldría falsa. Tampoco se probó en un celular real.

### Pendientes

- Los datos por confirmar están en `docs/escenas.md`. Se suman unos detalles de redacción que solo se reportaron.
- Revisar en el hosting que los correos que reciben los formularios (`RESEND_*_TO_*`) también terminen en `.co`.
- `CAREER_JOBS` es una sola lista para las dos marcas. Para publicar una vacante en una sola hay que separarlas.
- Tres verificadores ya fallaban antes de esta sesión: `verify-pqrs` (falta `mysql2`), `verify-unimarka-assets` y `verify-shared-page-updates`.
- `images.minimumCacheTTL` está en su valor inicial, cuatro horas: después de ese tiempo, el primer visitante espera a que cada imagen se prepare otra vez.
- Propuesta sin respuesta, porque cambia el diseño: los valores de Somos con su texto siempre a la vista, sin el giro.

## Sesión: la historia de la caja desde el primer desplazamiento (2026-12-26)

- Estado: corregido y probado en las compilaciones de producción. Sin commit ni despliegue.
- Pedido: en `lanieve.co`, al bajar desde la portada no se veía el acercamiento a las manos. Cambiaba toda la escena; al subir sí aparecía.

### Causa

El acercamiento solo existía en 3D. Quien bajaba antes de que llegara veía subir la portada y, detrás, la caja ya cerrada. En el sitio publicado el 3D tardaba 2 segundos en un computador y 10,8 en un celular con mala señal. Las pruebas del 25 de diciembre revisaron que la historia siempre se viera, pero no que se vieran las manos.

### Qué cambió

- La historia empieza con un dibujo plano hecho con la foto de la portada (`flatStory.ts` y `boxGeometry.ts`, que reemplaza a `boxStills.ts`). El 3D lo releva cuando llega. El detalle está en `docs/escenas.md`.
- Imagen nueva: `box-story/caja-en-la-foto.webp`, la caja sola, vista como en la foto. Sale de `assets/caja-3d/web/fija.mjs`.
- El 3D espera a que la persona haga una pausa para sus pasos pesados (`pausa`, en `escena.js`).

### Ajustes que no se habían pedido

- **Fotos que no cargaban.** Era el pendiente de Next.js anotado el 22 de diciembre: si quien pide primero un tamaño de imagen cierra la página en ese instante, ese tamaño no le responde a nadie hasta reiniciar el servidor. El 26 estaba pasando en `lanieve.co` con la foto de portada de 1080 px, la que piden los computadores de 1440 a 1680 px de ancho y los celulares más grandes. `prepare-hostinger-standalone.mjs` aplica la misma corrección de Next 16.5 a la copia que va al servidor, en las dos marcas.
- **Girar el celular.** En el inicio de La Nieve llevaba al principio de la página. `CustomerDestinations` rehacía sus disparadores al girar y GSAP olvidaba la posición; ahora se crean una vez. Las otras 14 páginas ya la conservaban.
- Sin WebGL 2 la historia se ve completa, en plano. Antes quedaba una imagen fija.

### Evidencia de validación

- Dibujo plano contra 3D en diez tamaños y en oscuro: hasta que la caja empieza a girar, como mucho 0,04 % de píxeles distintos. En los motores de Safari y Firefox, la misma escena.
- 3D soltado en once puntos de la historia: antes del giro el cambio es de 0,00 %; después aparece en 0,28 s, y al final coincide con la llegada normal.
- Bajar apenas carga la página, bajar antes de que responda, recargar a mitad, teclado, «menos movimiento», sin JavaScript, ahorro de datos y pérdida del 3D, incluso mientras llega: revisados. El paso de los productos a los aliados sigue igual.
- 3D llegando en pleno gesto, en un celular simulado con el procesador a un cuarto: de 6 a 13 cuadros lentos pasan a entre 1 y 3.
- Imágenes: de 89 visitas cortadas a propósito, 23 dejaban la suya trabada. Con el arreglo, ninguna de 182.
- Tipos de negocio: mismo estado que el sitio publicado en 26 posiciones, bajando y subiendo, en celular, celular acostado, portátil y con «menos movimiento».
- Lighthouse móvil del inicio: 99 y 2,04 s, igual que antes. CLS 0. Respuesta más lenta a un toque: 88 ms en el celular simulado y 128 en el portátil, al cambiar el tema.
- Sin probar en un celular real.

### Pendientes

- Actualizar Next.js a 16.5. Exige cambiar la comprobación de `react-dom/server` en `prepare-hostinger-standalone.mjs`; después, el arreglo de imágenes se puede borrar.

## Sesión: el paso del dibujo al 3D en la historia de la caja (2026-12-28)

- Estado: corregido y probado en la compilación de producción. Sin commit ni despliegue.
- Pedido: al bajar rápido en el inicio de La Nieve, la caja parecía reiniciarse o cargar apenas cuando llegaba el 3D.

### Causa

El dibujo plano solo tenía tres imágenes de la caja: como en la foto, cerrada y abierta. Quien bajaba antes de que llegara el 3D la veía cerrada casi hasta el final. El 3D entraba también cerrado y corría a alcanzar el scroll: en un computador con 4G llevaba hasta un 78 % de la apertura de atraso, y lo recuperaba en un cuarto de segundo. Las pruebas del 26 de diciembre midieron que los dos coincidieran antes de que la caja girara, no después.

### Qué cambió

- El dibujo plano abre la caja con el scroll, en 24 imágenes tomadas del mismo 3D (286 KB en total). Las saca `fija.mjs`, junto con el recorrido de la caja (`productBoxFrames.json`).
- El 3D entra con la caja tan abierta como estaba dibujada y aparece en 0,2 segundos. Si falta la imagen que toca, espera a que llegue o falle. El detalle está en `docs/escenas.md`.
- Los encuadres pasan a `encuadres.js`, con una sola cámara para computador y celular. Antes se diferenciaban hasta en 2°, y unas mismas imágenes no podían coincidir con las dos.

### Ajustes que no se habían pedido

- **La cámara en computador.** Ahora es la de celular, así que la caja se ve hasta 2° más de frente o más desde arriba que antes. El tamaño y el lugar no cambian.
- **La versión de respaldo, con cartones.** Pasa a `CartonBoxStory.tsx`, con sus propias 24 imágenes. Ningún visitante las descarga.
- Se borró `box-story/caja-cerrada.webp`, que ya nada usa.
- Los pedidos de las imágenes salen en una tarea aparte. Junto con el arranque de la página sumaban 33 ms en un celular lento.

### Evidencia de validación

- Bajada rápida con 4G, cuadro por cuadro: el mayor desfase entre la caja y el scroll pasa de 67 a 6 % de la apertura en un portátil, y de 63 a entre 9 y 13 % en un celular. En un celular con el procesador a un cuarto, de 76 a entre 6 y 27 %, según la corrida.
- Dibujo contra 3D, en doce momentos y ocho tamaños: menos de 0,9 % de píxeles distintos. En tableta, hasta 2,7 %: el dibujo se amplía y se ve algo menos nítido.
- Cambio con la caja quieta: 0,2 segundos, sin destello.
- 3D de antes contra el de ahora: idéntico en celular. En computador, los bordes se corren 2 o 3 píxeles.
- Sin las 24 imágenes, sin poder abrirlas con `createImageBitmap`, sin WebGL 2 y perdiendo el 3D a mitad de camino: la historia sigue hasta el final.
- 3D que llega con la persona ya en la vitrina o más abajo, recargar, girar el celular, teclado, «menos movimiento», sin JavaScript y ahorro de datos: revisados. El paso de los productos a los aliados sigue igual en computador y en celular.
- Lighthouse móvil del inicio, cuatro corridas alternadas de cada versión: nota 98, 2,04 s y CLS 0 en las dos.
- El inicio pesa 245 KB más, que se piden después de que carga la página. Con 4G el 3D entra 0,4 segundos más tarde. Quien empieza a bajar enseguida y no para puede llegar a los aliados antes que él: ve la vitrina normal, sin el paso de los productos.
- Sin probar en un celular real. El motor de Safari que hay para Windows no abre AVIF: ahí solo se comprobó que el 3D entra bien sin esas imágenes.

## Sesión: que el sitio se vea en cualquier computador (2026-12-28)

- Estado: corregido y probado en las compilaciones de producción. Sin commit ni despliegue.
- Pedido: validar a fondo el rendimiento para que en ningún computador deje de verse algo. Primero las validaciones y después las correcciones.

### Qué se encontró

| Qué pasaba                                                                            | Dónde                                             | Qué se hizo                                                                                         |
| ------------------------------------------------------------------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Si fallaba una sola escena, toda la página se cambiaba por un aviso blanco en inglés  | Cualquiera                                        | La escena se queda quieta (`useSafeEffect`). Si falla la página, sale un aviso propio (`ErrorPage`) |
| Si el código no llegaba, la historia de la caja quedaba en pantallas azules vacías    | Red inestable, antivirus, publicación a medias    | Recarga una vez y, si no basta, queda la versión sin JavaScript (`LoadGuard`)                       |
| Si no llegaba ninguna imagen de la caja, los textos quedaban solos sobre el azul      | Red que se cae apenas abre la página              | Queda la versión quieta, con la caja abierta                                                        |
| La historia de la caja iba a 3 cuadros por segundo                                    | Sin tarjeta gráfica, o con una débil              | Sigue el dibujo plano, a 44 (`graphicsCard.ts`)                                                     |
| Mapa negro; formulario de proveedores, tarjetas e iconos ilegibles                    | Windows 7 y 8, que se quedaron en Chrome 109      | Colores ya mezclados y un bloque `@supports not` en `globals.css`                                   |
| Elegir un tipo de negocio en Unimarka daba error                                      | Windows 7 y 8                                     | Otra curva si el navegador no conoce `linear()`                                                     |
| El código no arrancaba                                                                | iPhone 6s y 7 y Mac viejos, con Safari 15         | `browserslist` en el `package.json` de la raíz                                                      |
| Al cambiar de página, hasta 8 segundos sin responder                                  | Safari 15 y 16; de 3 a 4 en Safari 17             | `releaseMotion`                                                                                     |
| Logotipos invisibles                                                                  | Alto contraste oscuro de Windows                  | Cada uno lleva su placa                                                                             |
| Un proxy podía guardar las páginas un año y, después de publicar, entregar las viejas | Cualquiera, si el hosting o Cloudflare las guarda | `Cache-Control` propio para las páginas                                                             |
| Textos sin pintar, y fechas de vencimiento borradas en las cajas de leche             | Safari 16 en Linux, y el traductor del navegador  | `position: relative` en `body` y `translate="no"` en la fila                                        |

Las reglas que salen de aquí están en `PROJECT_GUIDE.md`, en «Que se vea en cualquier equipo». Lo de la caja, en `docs/escenas.md`.

### Ajustes que no se habían pedido

- Textos nuevos, solo si algo falla: «Esta página no cargó bien», «Vuelve a cargarla. Si sigue igual, inténtalo más tarde.», «Volver a cargar» e «Ir al inicio».
- La página se recarga sola, una vez, cuando un archivo de su código no llega.
- Los formularios llevan `method="post"`: si alguien enviaba uno antes de que cargara el código, sus datos quedaban en la dirección de la página.
- `eslint` revisa las dependencias de `useSafeEffect` como las de `useEffect`.

### Evidencia de validación

- Las 26 páginas de las dos marcas, de arriba abajo, sin nada oculto ni caído: Edge actual en claro y en oscuro, sin tarjeta gráfica, Chrome 109 en claro y en oscuro, Safari 15 y 16, alto contraste oscuro y con el traductor. Las principales, además, en Firefox 115 y 162, Chrome 119, Safari 17 y 27, con WebGL apagado y en alto contraste claro. Los dos inicios, con el procesador a un sexto y con 3G.
- Once tamaños de pantalla acostada, de 683 × 312 a 3840 × 2010, y monitores verticales y cuadrados.
- Todos los controles de 24 páginas responden, también en Chrome 109 y Safari 15.
- Cada archivo de código bloqueado por separado en cuatro páginas: siempre se lee todo. Publicar con una página abierta no interrumpe a quien navega.
- Historia de la caja sin 3D, sin sus imágenes, sin poder dibujar, perdiendo la tarjeta gráfica a mitad de camino y con la red caída o colgada: la caja siempre se ve.
- Equipo normal, antes y después, comparado píxel a píxel con la página en reposo: se ve igual. La caja sigue a 60 cuadros por segundo, y a 55 con el procesador a un sexto.
- Lighthouse móvil, cuatro corridas alternadas: La Nieve 99 → 98 y 2,04 → 2,11 s; Unimarka 97 y 2,56 s en las dos. Frenando la red y el procesador en el navegador, la foto principal aparece antes: de 1,51 a 1,44 s en La Nieve y de 2,04 a 1,86 s en Unimarka. CLS 0.
- La portada descarga 4 KB más de código en La Nieve y 3 en Unimarka, sobre unos 300.
- Son equipos simulados en un solo computador, y Safari es su motor de pruebas para Windows. Sin probar en un computador viejo ni en un celular real.

### Pendientes

- Después de publicar, revisar que el código de producción no tenga `static{`. Si Hostinger reutiliza `.next/cache` entre compilaciones, Safari 15 seguiría con el anterior.
- Quien apagó los «Efectos de animación» de Windows ve la versión quieta, a propósito. Propuesta sin respuesta: un enlace discreto, «Ver con animación», solo para esas personas.
