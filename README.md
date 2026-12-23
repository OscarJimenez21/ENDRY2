# Tecnology Glass

Sitio web de Tecnology Glass: reparación y venta de celulares y tablets.
Publicado en https://oscarjimenez21.github.io/ENDRY2/

Es HTML, CSS y JavaScript, sin instalaciones. Para verlo en tu computador, abre `index.html`.

## Cambiar los datos de la tienda

Todo está en **`js/datos.js`**: WhatsApp, dirección, horario, redes sociales, NIT, equipos, ofertas y opiniones. Lo que se deje vacío no aparece en la página.

En GitHub: abre el archivo, toca el lápiz (**Edit this file**), haz el cambio y toca **Commit changes**. La página se actualiza sola en uno o dos minutos.

- Mientras `whatsapp` esté vacío, los botones copian el mensaje y avisan que el número se activa pronto.
- Pon `horarioConfirmado: true` cuando el horario sea el real.
- Pon `ofertasConfirmadas = true` cuando los precios sean los reales.
- `OPINIONES` es solo para opiniones reales. Mientras esté vacía, la sección no aparece.
- Para usar la foto de un equipo, súbela a `img/equipos/` y escribe su ruta en `imagen`.

Las condiciones de garantía están en `garantia.html`.

## Archivos

```
index.html            Página principal
garantia.html         Garantía y políticas
404.html              Página para enlaces que no existen
js/datos.js           Datos de la tienda (el único que hay que editar)
js/main.js            Funcionamiento de la página
css/styles.css        Diseño
img/                  Logos e íconos
marca/                Tarjetas de presentación y stickers para imprimir
manifest.webmanifest  Permite instalar la página como app en el celular
```

## Guardar una copia

- Descarga todo en un ZIP: https://github.com/OscarJimenez21/ENDRY2/archive/refs/heads/main.zip
- O instala [GitHub Desktop](https://desktop.github.com), entra con tu cuenta y clona `ENDRY2`. Con **Fetch** y **Pull** se actualiza la copia de tu computador.

## Conectar un dominio propio

1. En el DNS del proveedor, crea cuatro registros `A` para `@` con `185.199.108.153`, `185.199.109.153`, `185.199.110.153` y `185.199.111.153`, y un `CNAME` para `www` con `oscarjimenez21.github.io`.
2. En GitHub, ve a **Settings > Pages > Custom domain**, escribe el dominio y guarda. Cuando lo verifique, activa **Enforce HTTPS**.
3. Cambia `https://oscarjimenez21.github.io/ENDRY2/` por el dominio en `index.html`, `sitemap.xml` y `robots.txt`, y `/ENDRY2/` por `/` en `404.html`.

Los logos de las marcas vienen de [Simple Icons](https://simpleicons.org) y pertenecen a cada fabricante.
