# Tecnology Glass

Tienda y taller de celulares y tablets. Publicada en https://oscarjimenez21.github.io/ENDRY2/

## Qué editar

| Quiero cambiar | Archivo |
| --- | --- |
| WhatsApp, dirección, horario, NIT, redes, envíos | `datos/tienda.mjs` |
| Productos, precios, colores, agotados | `datos/productos.mjs` |
| Garantía, devoluciones, privacidad, quiénes somos | `paginas/` |
| Fotos de productos | `img/productos/` |
| Guías de compra y páginas por presupuesto | `datos/guias.mjs` |
| Días que no se abre (`cerrados`) | `datos/tienda.mjs` |

En GitHub: abre el archivo, toca el lápiz (**Edit this file**), haz el cambio y toca **Commit changes**. En uno o dos minutos la página se actualiza sola. Si un dato quedó mal escrito, no se publica y la página sigue como estaba; el motivo aparece en la pestaña **Actions**.

Cada producto es una línea de `datos/productos.mjs`. Crea su propia página y entra solo a la tienda, el menú, el buscador y la portada.

```js
{ id: "galaxy-a07", tipo: "celular", marca: "Samsung", nombre: "Galaxy A07", forma: "celular", versiones: [["64 GB, 4G", 479900], ["128 GB, 4 GB de RAM, 4G", 509900]] },
```

- **Cambiar un precio:** edita el número, sin puntos.
- **Marcar una versión agotada:** `["64 GB, 4G", 479900, "agotada"]`.
- **Poner fotos:** súbelas como `img/productos/galaxy-a07-1.jpg`, `galaxy-a07-2.jpg`, hasta 6 por producto. Reemplazan el aviso "Foto pendiente".
- **Cambiar una ficha técnica:** está en `datos/fichas.json`, con el mismo id del producto. De ahí salen también los datos clave, los filtros de la tienda, el duelo de la portada y el comparador.

No escribas aquí los costos de los proveedores: este repositorio es público.

## Cómo funciona el carrito

El cliente agrega productos, escribe sus datos y envía el pedido por WhatsApp. El carrito queda guardado en su navegador. Cada pedido recibe un número (TG-día-mes-código) y una hoja para guardar, imprimir o copiar. Mientras `whatsapp` esté vacío, el cliente lleva esa hoja a la tienda. Al poner el número, el pedido se abre escrito en WhatsApp y aparece el botón flotante en toda la página.

Con `preciosConfirmados: false` la página avisa que los precios son de referencia.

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
datos/tonos.json  Color de cada celular del carrusel "Encuentra el tuyo" (matiz, saturación)
datos/colores.json Colores de cada producto, su tono y la foto que lo muestra
datos/fichas.json Ficha técnica de cada producto, tomada de la página oficial de su marca
datos/marcas.json Logos de las marcas (carrusel y productos sin foto)
paginas/          Texto de cada página; las que empiezan por _ son piezas repetidas
css/ js/ img/     Diseño, funcionamiento e imágenes (img/logo tiene el logo por capas)
fuentes/          Letra de la página: Saira (licencia SIL Open Font)
functions/api/    Pago en línea, para Cloudflare Pages
pruebas/          node --test pruebas/*.test.mjs
marca/            Tarjetas y stickers para imprimir
```

## Guardar una copia

Descarga todo en un ZIP: https://github.com/OscarJimenez21/ENDRY2/archive/refs/heads/main.zip

Los logos vienen de [Simple Icons](https://simpleicons.org) y de los sitios de cada marca, y pertenecen a cada fabricante, igual que las fotos de los productos. Los productos sin foto muestran un dibujo con el logo de su marca (`datos/dibujos.mjs`): al agregar `img/productos/<id>-1.webp`, la foto lo reemplaza sola. Los que dicen "Foto de referencia" están en `DE_REFERENCIA`, en `construir.mjs`: se quitan de esa lista cuando se confirme el modelo.

La sección "Así de grande es" sale de las dimensiones de `datos/fichas.json` y se arma en `datos/escala.mjs`.

Fotos de reparación con licencia de Unsplash: el iPhone 11 desarmado es de Fotografia Lui Vlad ([pantalla y tapa](https://unsplash.com/photos/MuvOSjacXJI), [piezas](https://unsplash.com/photos/8MCqpmAtBs0)), la reparación con guantes azules de [Vitalijus](https://unsplash.com/photos/6E3oMj688Nk) y la de guantes negros de [max bushuev](https://unsplash.com/photos/U46ib4fUniY).
