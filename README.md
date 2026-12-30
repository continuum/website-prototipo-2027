# Sitio web de Continuum · Prototipo 2027

Prototipo navegable del nuevo sitio de Continuum. Está hecho en HTML, CSS y JavaScript, sin framework ni compilación, y servirá de base para construir el sitio en Webflow.

> **Es un prototipo.** Tiene textos provisorios y los formularios no envían datos. Revisa [Pendientes](#pendientes) antes de publicarlo.

## Verlo en tu computador

Necesitas Python 3. Desde la carpeta del proyecto:

```bash
python3 -m http.server 4321
```

Luego abre <http://localhost:4321>. Hace falta conexión a internet para cargar las tipografías y el scroll suave.

## Publicación

El prototipo está en <https://continuum-prototipo-2027.pages.dev>, protegido con usuario (`continuum`) y clave. Pídele la clave a quien administra el proyecto; no la guardes en el repositorio.

Cada push a `main` publica el sitio en Cloudflare Pages, con el flujo [`publicar.yml`](.github/workflows/publicar.yml). El avance se ve en la pestaña **Actions**. Ahí también se puede publicar a mano, con **Run workflow**.

- **Token:** el flujo usa el secreto `CLOUDFLARE_API_TOKEN` del repositorio, con permiso *Cloudflare Pages: Edit*.
- **Clave de acceso:** es el secreto `CLAVE` del proyecto en Cloudflare. Si la cambias, publica otra vez para que empiece a valer. Las publicaciones anteriores conservan la clave antigua en su propia dirección: bórralas en Cloudflare.
- **Bloqueo:** está en `functions/_middleware.js`. Sin ese archivo el flujo se detiene, para no dejar el sitio abierto.

## Páginas

Son 40, todas en la raíz del proyecto.

| Sección | Archivos |
|---|---|
| Home | `index.html` |
| Servicios (5) | `productos-y-servicios-digitales`, `ia-y-automatizacion`, `pagos-y-open-finance`, `arquitectura-integraciones-y-seguridad`, `equipos-de-producto` |
| Industrias (6) | `banca-y-pagos`, `seguros`, `salud-e-isapres`, `afp-y-cajas-de-compensacion`, `transporte-y-energia`, `otras-industrias` |
| Casos (11) | `casos` y 10 páginas `caso-*` |
| Productos (2) | `10pay`, `10open` |
| Conocimiento (9) | `conocimiento`, `blog`, `articulo-billeteras-digitales-y-agentes`, `estudios`, `estudio-de-billeteras-digitales`, `eventos`, `webinars`, `podcast-d-coding`, `glosario-de-medios-de-pago` |
| Empresa (6) | `sobre-continuum`, `ecosistema-y-alianzas`, `partners`, `trabaja-con-nosotros`, `contacto`, `privacidad` |

El menú y el pie están repetidos en cada página: si cambias uno, cámbialo en todas.

## Estructura

```text
css/
  continuum.css   Estilos base, que se pueden rehacer con clases en Webflow
  efectos.css     Máscaras, animaciones y 3D, que van como código propio
js/               Comportamiento (ver la tabla)
functions/        Clave de acceso del prototipo en Cloudflare
.github/          Publicación automática
assets/           Imágenes, logos y video, en carpetas por tema
```

| Script | Qué hace | Dónde se usa |
|---|---|---|
| `home.js` | Funciones comunes, menú, métricas, casos y recorridos con scroll | Todas |
| `efectos.js` | Scroll suave y textos que se rellenan | Todas |
| `figuras.js` | Figuras hechas de cubos | Todas |
| `servicio.js` | Portada con fotos en cuadros, figuras y metodología | Todas menos la Home |
| `hero.js` | Retícula y cubos de la portada | Home |
| `proceso.js` | Tablero de "Cómo trabajamos" | Home |
| `partners.js` | Anillo de partners | Home |
| `sobre.js` | Historia por momentos | Sobre Continuum |
| `paginas.js` | Filtros, buscador del glosario y formularios | Páginas que los necesitan |

`home.js` va siempre primero, porque los demás dependen de él. Conserva el orden de los scripts que trae cada página.

## Diseño

- **Tipografías:** Plus Jakarta Sans para los textos e IBM Plex Mono solo para los números.
- **Colores:** están como variables al inicio de `continuum.css`. Los principales son verde `#00CA54`, azul `#1C46D2`, noche `#0B0F1C` y niebla `#F4F6F5`.
- **Retícula:** todo se apoya en una grilla de cuadros. No hay cajas redondeadas, salvo los botones.
- **Medidas:** en `rem`. Los quiebres principales son 1100 px (tablet) y 760 px (teléfono).
- **Clases:** en español, con la forma `bloque_elemento`. Las variantes empiezan con `is-` y los estados que agrega JavaScript, con `es-`.
- **Movimiento reducido:** las animaciones respetan `prefers-reduced-motion`.

## El recorrido de la Home

En la primera visita, casos, servicios y "Cómo trabajamos" avanzan paso a paso con el scroll. Cuando alguien completa una sección, el navegador lo recuerda y desde ahí un gesto hacia abajo pasa a la siguiente. Hacia arriba, cada gesto vuelve al comienzo de la sección o a la anterior. Los casos ya vistos se cambian con gestos hacia los lados o con las flechas.

Para ver el recorrido otra vez, abre <http://localhost:4321/index.html?recorrido=1>.

## Cambios frecuentes

**Poner la foto de quien da un testimonio.** Quienes aún no tienen foto muestran sus iniciales. Reemplaza:

```html
<span class="retrato" aria-hidden="true">AV</span>
```

por:

```html
<img class="retrato" src="assets/clientes/nombre.jpg" alt="">
```

**No se ve un cambio en CSS o JavaScript.** Recarga sin caché con `Cmd + Shift + R` en Mac o `Ctrl + Shift + R` en Windows.

## Paso a Webflow

1. Crea las variables de color y las tipografías.
2. Rehaz los estilos de `continuum.css` con los mismos nombres de clase.
3. Convierte el menú, el pie y el cierre en componentes.
4. Pega `efectos.css` como código propio, dentro de `<style>`.
5. Carga los scripts antes de `</body>`, en el mismo orden. Los archivos deben estar alojados aparte o pegarse como código, según su tamaño.
6. Evalúa usar el CMS para casos, artículos, eventos y glosario.

## Servicios externos

- [Google Fonts](https://fonts.google.com), para las tipografías.
- [Lenis 1.1.20](https://github.com/darkroomengineering/lenis), para el scroll suave. Si no carga, el scroll es el normal.
- YouTube, para el video de Sobre Continuum.

## Pendientes

- Revisar los textos provisorios, incluido el texto legal de `privacidad.html`.
- Conectar los formularios: por ahora no envían nada.
- Agregar las fotos de quienes dan testimonios.
- Agregar los logos de Coaniquem, Mynu y Previred, que hoy aparecen como texto.
- Traer los artículos del blog: hay uno en el prototipo y los otros siete enlazan a `blog.continuumhq.com`.
- Probar en Safari y en teléfonos reales.
