# Tecnology Glass

Tienda y taller de celulares y tablets. Publicada en https://oscarjimenez21.github.io/ENDRY2/

## Qué editar

| Quiero cambiar | Archivo |
| --- | --- |
| WhatsApp, dirección, horario, NIT, redes, envíos | `datos/tienda.mjs` |
| Productos, precios, colores, agotados | `datos/productos.mjs` |
| Garantía, devoluciones, privacidad, quiénes somos | `paginas/` |
| Fotos de productos | `img/productos/` |
| Celulares que giran | `img/giro/` |

En GitHub: abre el archivo, toca el lápiz (**Edit this file**), haz el cambio y toca **Commit changes**. En uno o dos minutos la página se actualiza sola. Si un dato quedó mal escrito, no se publica y la página sigue como estaba; el motivo aparece en la pestaña **Actions**.

Cada producto de `datos/productos.mjs` crea su propia página y entra solo a los carruseles, las categorías, el buscador y el combo. Para agregar uno, copia un bloque completo, cambia el `id` y sube sus fotos como `img/productos/<id>-1.jpg`, `<id>-2.jpg`. Sin fotos sale con el logo. Si un celular tiene imágenes en `img/giro/` su página permite girarlo, y si las tiene en `img/vitrina/` gira en el carrusel; al poner fotos reales, borra las de ese celular en `img/giro/`, `img/giro/m/` y `img/vitrina/`.

## Cómo funciona el carrito

El cliente agrega productos, escribe sus datos y envía el pedido por WhatsApp. El carrito queda guardado en su navegador. Mientras `whatsapp` esté vacío, el pedido se copia y la página avisa que el número se activa pronto.

Cuando los precios sean los reales, pon `preciosConfirmados: true`. Así desaparece el aviso de precios de referencia.

## Activar el pago en línea

El código está listo para [Wompi](https://wompi.com) (tarjetas, PSE y Nequi), pero viene apagado. Falta probarlo con una cuenta real.

GitHub Pages no sirve para este paso: [sus reglas](https://docs.github.com/pages/getting-started-with-github-pages/github-pages-limits) no permiten tiendas en línea y no puede guardar llaves secretas. Hay que pasar la página a Cloudflare Pages:

1. Crea la cuenta de comercio en Wompi y copia la **llave pública** y el **secreto de integridad** de pruebas.
2. En Cloudflare, crea un proyecto de Pages conectado a este repositorio. Comando: `node construir.mjs`. Carpeta de salida: `_site`.
3. En las variables del proyecto agrega `WOMPI_PUBLICA` y, como secreto, `WOMPI_INTEGRIDAD`. Nunca las escribas en este repositorio.
4. En `datos/tienda.mjs` cambia `url` por la dirección nueva, y pon `preciosConfirmados: true` y `pagoEnLinea: true`.
5. Haz una compra de prueba. Si sale bien, cambia las llaves de prueba por las de producción.

El total se calcula en el servidor (`functions/api/pago.js`) con los precios de `datos/productos.mjs`, así que nadie puede cambiarlo desde el navegador.

## Para programar

```
construir.mjs     Arma el sitio en _site/ (node construir.mjs)
paginas/          Texto de cada página; las que empiezan por _ son piezas repetidas
css/ js/ img/     Diseño, funcionamiento e imágenes (img/logo tiene el logo por capas)
functions/api/    Pago en línea, para Cloudflare Pages
pruebas/          node --test pruebas/*.test.mjs
marca/            Tarjetas y stickers para imprimir
```

## Guardar una copia

Descarga todo en un ZIP: https://github.com/OscarJimenez21/ENDRY2/archive/refs/heads/main.zip

Los logos de las marcas vienen de [Simple Icons](https://simpleicons.org) y pertenecen a cada fabricante. Las fotos de productos son ilustraciones 3D de referencia.
