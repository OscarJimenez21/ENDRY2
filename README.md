# Tecnology Glass — Sitio web

Sitio web de **Tecnology Glass**: venta de celulares y tablets, y servicio técnico de reparación de celulares.

Está hecho con HTML, CSS y JavaScript, sin programas ni instalaciones extra. Para verlo, abre `index.html` en el navegador.

## Estructura

```
index.html        Página principal (todas las secciones)
404.html          Página que sale cuando un link no existe
css/styles.css    Colores, tamaños y diseño
js/main.js        Menú, filtros, cotizador y envío a WhatsApp
img/              Logos e íconos
robots.txt        Permiso para que Google lea la página
```

## Lo primero que hay que cambiar

| Qué | Dónde |
| --- | --- |
| **Número de WhatsApp** (todos los botones lo usan) | `js/main.js`, línea `const WHATSAPP_NUMBER = "0000000000";`. Escríbelo con el código del país y sin `+` ni espacios. Ejemplo para Colombia: `"573001234567"` |
| Número visible, dirección y horario | `index.html`, sección **CONTACTO** |
| Dirección y horario para Google | `index.html`, bloque `application/ld+json` del `<head>` |
| Cifras (equipos reparados, clientes) | `index.html`, sección **POR QUÉ NOSOTROS**, atributos `data-count` |
| Opiniones de clientes | `index.html`, sección **OPINIONES** |
| Respuestas de preguntas frecuentes | `index.html`, sección **PREGUNTAS FRECUENTES** |

## Agregar un producto

En `index.html`, dentro de `<div class="products">`, copia un bloque `<article class="product">` y cambia:

- `data-category="celular"` o `data-category="tablet"` (define en qué filtro aparece)
- el nombre (`product__name`) y la descripción (`product__desc`)
- el texto de `data-whatsapp` (el mensaje que se envía al tocar **Consultar precio**)

## Colores

Están al inicio de `css/styles.css`, en `:root`. Por ejemplo, `--blue` es el azul principal y `--bg` el fondo.

## Publicarla gratis con GitHub Pages

1. Une esta rama con `main`.
2. En GitHub entra a **Settings → Pages**.
3. En **Source** elige **Deploy from a branch**, luego la rama `main` y la carpeta `/ (root)`.
4. En unos minutos la web queda en `https://<tu-usuario>.github.io/ENDRY2/`.
