# Tecnology Glass — Sitio web

Sitio web de **Tecnology Glass**: venta de celulares y tablets, accesorios y servicio técnico de reparación de celulares.

Está hecho solo con HTML, CSS y JavaScript: no necesita programas, servidores ni bases de datos. Para verlo en tu computador, abre `index.html` en el navegador.

## Qué tiene

- Inicio con circuitos animados, texto que se escribe solo, logo con efecto 3D y aviso de **abierto/cerrado** en vivo (hora de Colombia).
- **Ofertas del mes** con cuenta regresiva y porcentaje de descuento calculado solo.
- **Catálogo** de celulares y tablets con filtro y ventana de **detalles** con colores.
- **Servicio técnico**, **cotizador** de reparaciones, **agenda de citas** (días y horas según el horario), comparador **antes/después** y **galería** con vista ampliada.
- Accesorios, **consejos de cuidado** (tarjetas que giran), opiniones en **carrusel automático**, preguntas frecuentes, contacto y mapa.
- Todos los botones abren **WhatsApp** con el mensaje ya escrito.
- Página de **garantía y políticas** (`garantia.html`) y página de error (`404.html`).
- Funciona en celular, tablet y computador. Puntajes de Lighthouse: velocidad 92 en celular (98 en computador), y 100 en accesibilidad, buenas prácticas y SEO.

## Estructura

```
index.html        Página principal
garantia.html     Garantía y políticas
404.html          Página que sale cuando un link no existe
css/styles.css    Colores, tamaños, diseño y animaciones
js/main.js        Productos, ofertas, WhatsApp, horario y animaciones
img/              Logos, íconos e imagen para redes sociales
robots.txt        Permiso para que Google lea la página
sitemap.xml       Lista de páginas para Google
manifest.webmanifest  Datos para instalar la web como app en el celular
.nojekyll         Le indica a GitHub Pages que publique los archivos tal cual
```

---

## ✏️ Lo que debes cambiar antes de publicar

Todo se edita con cualquier editor de texto. En GitHub puedes abrir el archivo, tocar el lápiz ✏️ (**Edit this file**), hacer el cambio y luego **Commit changes**.

| Qué | Archivo | Dónde |
| --- | --- | --- |
| **Número de WhatsApp** (lo usan todos los botones) | `js/main.js` | `const WHATSAPP_NUMBER = "0000000000";`. Escríbelo con el código del país, sin `+` ni espacios. Ejemplo Colombia: `"573001234567"` |
| **Productos** | `js/main.js` | Lista `PRODUCTOS` |
| **Ofertas y precios** (los actuales son de ejemplo) | `js/main.js` | Lista `OFERTAS` |
| Fecha de fin de las ofertas | `js/main.js` | `FIN_OFERTAS` (si es `null`, terminan el último día del mes) |
| **Horario** (aviso de abierto/cerrado y horas para agendar cita) | `js/main.js` | `HORARIO` |
| Festivos y días sin atención | `js/main.js` | `DIAS_CERRADOS` (formato `"AAAA-MM-DD"`) |
| Número visible, dirección y horario | `index.html` y `garantia.html` | Sección **CONTACTO** y pie de página |
| Datos del negocio para Google | `index.html` | Bloque `application/ld+json` al inicio |
| Redes sociales | `index.html` y `garantia.html` | Pie de página, enlaces de Instagram, Facebook y TikTok |
| **Galería** (agrega fotos reales de tus trabajos) | `js/main.js` | Lista `TRABAJOS`: pon la ruta de la foto en `imagen` (súbela a `img/trabajos/`) |
| **Opiniones de clientes** (solo reales) | `js/main.js` | Lista `OPINIONES`. Mientras esté vacía se muestra una invitación a dejar la primera opinión |
| Preguntas frecuentes | `index.html` | Sección **PREGUNTAS FRECUENTES** |
| Condiciones de garantía | `garantia.html` | Todo el contenido |
| Mapa real | `index.html` | Dentro de `<div class="map">`: en Google Maps busca la tienda → **Compartir** → **Insertar un mapa** y pega el `<iframe>` |

### Agregar un producto

En `js/main.js`, dentro de `PRODUCTOS`, copia una línea y cámbiala:

```js
{
  nombre: "Samsung Galaxy A55", categoria: "celular", descripcion: "128 GB, cámara de 50 MP.",
  precio: 1299000, imagen: "img/productos/a55.jpg", etiqueta: "Nuevo",
  detalles: ["128 GB de almacenamiento", "Cámara de 50 MP", "Garantía"],
  colores: [["Negro", "#1d2129"], ["Azul", "#3b6fe0"]],
},
```

- `categoria`: `"celular"` o `"tablet"`.
- `precio`: número sin puntos, o `null` para mostrar **Consultar precio**.
- `imagen`: sube la foto a la carpeta `img/productos/` y escribe su ruta, o usa `null` para el dibujo.
- `etiqueta`: texto destacado, o `null`.
- `detalles`: los puntos que se ven al tocar **Ver detalles**.
- `colores`: nombre y código de color de cada opción. Al elegir uno, el mensaje de WhatsApp incluye el color.

### Agregar una oferta

En `js/main.js`, dentro de `OFERTAS`:

```js
{ nombre: "Cambio de pantalla", detalle: "Para Samsung serie A.", precio: 180000, precioAntes: 220000, icono: "📱", etiqueta: null, desde: true },
```

### Colores

Están al inicio de `css/styles.css`, en `:root`. Por ejemplo, `--blue` es el azul principal y `--bg` el fondo.

---

## 📲 Instalar la web como app en el celular

La página se puede instalar en la pantalla de inicio, con el logo como ícono:

- **Android (Chrome):** abre la web, toca el menú ⋮ y elige **Instalar app** o **Agregar a la pantalla principal**. Si dejas presionado el ícono, aparecen accesos directos a Cotizar, Agendar y Ofertas.
- **iPhone (Safari):** abre la web, toca **Compartir** y elige **Agregar a inicio**.

Si conectas un dominio propio, cambia también la dirección en `sitemap.xml` y en la línea `Sitemap:` de `robots.txt`.

---

## 🚀 Publicar la página gratis con GitHub Pages

GitHub Pages publica la web gratis desde este repositorio. El repositorio debe ser **público**, y este ya lo es.

### 1. Pasar el diseño a la rama `main`

1. Entra a `https://github.com/OscarJimenez21/ENDRY2`.
2. Toca **Pull requests** → **New pull request**.
3. En **base** deja `main` y en **compare** elige `claude/gifted-turing-51d52d`.
4. Toca **Create pull request** y después **Merge pull request** → **Confirm merge**.

### 2. Activar GitHub Pages

1. En el repositorio entra a **Settings** → **Pages** (menú de la izquierda).
2. En **Build and deployment** → **Source**, elige **Deploy from a branch**.
3. En **Branch** elige `main` y la carpeta `/ (root)`, y toca **Save**.
4. Espera de 1 a 5 minutos y recarga la página: arriba aparece el link de tu web.

✅ **Ya está activo.** La web pública es **https://oscarjimenez21.github.io/ENDRY2/**

Cada vez que cambies algo en `main`, la web se actualiza sola en uno o dos minutos.

### 3. Conectar tu dominio propio (ej. `tecnologyglass.com`)

El dominio se compra en un proveedor de dominios (GoDaddy, Namecheap, Hostinger, Google/Squarespace Domains, etc.). GitHub Pages sigue siendo gratis: solo pagas el dominio.

**a) En tu proveedor de dominio**, entra a la configuración **DNS** y crea estos registros:

| Tipo | Nombre / Host | Valor |
| --- | --- | --- |
| `A` | `@` | `185.199.108.153` |
| `A` | `@` | `185.199.109.153` |
| `A` | `@` | `185.199.110.153` |
| `A` | `@` | `185.199.111.153` |
| `CNAME` | `www` | `oscarjimenez21.github.io` |

Borra cualquier otro registro `A` o `CNAME` de `@` o `www` que traiga el proveedor por defecto (por ejemplo, una página de "estacionamiento").

**b) En GitHub**, ve a **Settings** → **Pages** → **Custom domain**, escribe tu dominio (ej. `tecnologyglass.com`) y toca **Save**. GitHub crea solo un archivo `CNAME` en el repositorio.

**c) Activa HTTPS:** cuando GitHub confirme el dominio (puede tardar desde unos minutos hasta 24 horas), marca **Enforce HTTPS** para que la página tenga el candado de seguridad.

> Recomendado: en **Settings** de tu cuenta de GitHub → **Pages** → **Add a domain**, verifica tu dominio. Así nadie más puede usarlo en GitHub.

### 4. Después de publicar

- Abre la web en tu celular y prueba los botones de WhatsApp.
- Registra el negocio en **Google Business Profile** (gratis) con el link de la web, para aparecer en Google Maps.
- Si conectas un dominio propio, cambia en `index.html` las direcciones `https://oscarjimenez21.github.io/ENDRY2/` (en `canonical`, `og:url` y `og:image`) por la de tu dominio, por ejemplo `https://tecnologyglass.com/`.
