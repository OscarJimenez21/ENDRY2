// Arma el sitio en la carpeta _site a partir de datos/, paginas/, css/, js/ e img/.
// Uso: node construir.mjs
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { tienda } from "./datos/tienda.mjs";
import { productos } from "./datos/productos.mjs";

const SALIDA = "_site";
const leer = (f) => readFileSync(new URL(f, import.meta.url), "utf8");
const e = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const pesos = (n) => "$\u00a0" + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const url = tienda.url.replace(/\/?$/, "/");
const hoy = new Date().toISOString().slice(0, 10);

/* ---------- Revisión de los datos: mejor fallar aquí que publicar un error ---------- */
const errores = [], vistos = new Set();
for (const p of productos) {
  const n = p.id || p.nombre;
  if (!/^[a-z0-9-]+$/.test(p.id || "")) errores.push(`${n}: el id solo puede tener minúsculas, números y guiones.`);
  if (vistos.has(p.id)) errores.push(`${n}: el id está repetido.`);
  vistos.add(p.id);
  if (!["celular", "tablet", "accesorio"].includes(p.tipo)) errores.push(`${n}: el tipo debe ser celular, tablet o accesorio.`);
  if (!Number.isInteger(p.precio) || p.precio <= 0) errores.push(`${n}: el precio debe ser un número sin puntos ni comillas.`);
  if (p.antes && p.antes <= p.precio) errores.push(`${n}: el precio anterior debe ser mayor que el actual.`);
  // Sin fotos propias todavía: sale con el logo
  if (!p.fotos?.length) p.fotos = [1, 2, 3, 4].flatMap((k) => ["webp", "jpg", "jpeg", "png"].map((x) => `img/productos/${p.id}-${k}.${x}`)).filter((f) => existsSync(f));
  if (!p.fotos.length) p.fotos = ["img/productos/sin-foto.webp"];
  for (const f of p.fotos) if (!existsSync(f)) errores.push(`${n}: no existe la foto ${f}.`);
}
if (tienda.whatsapp && !/^\d{11,13}$/.test(tienda.whatsapp)) errores.push("whatsapp: escribe código de país y número, solo dígitos. Ejemplo: 573001234567.");
if (errores.length) { console.error("No se publicó. Corrige esto:\n- " + errores.join("\n- ")); process.exit(1); }

/* ---------- Piezas que se repiten ---------- */
const chica = (f) => { const s = f.replace(/\.webp$/, "-s.webp"); return existsSync(s) ? s : f; };
const foto = (p, r, i = 0, { grande = false, prioridad = false, medidas = "(max-width: 700px) 50vw, 290px" } = {}) => {
  const f = p.fotos[i], s = chica(f);
  return `<img src="${r}${grande ? f : s}"${s !== f ? ` srcset="${r}${s} 500w, ${r}${f} 1000w" sizes="${medidas}"` : ""} alt="${e(p.nombre)}${i ? ", otra vista" : ""}" width="1000" height="1000"${prioridad ? ' fetchpriority="high"' : ' loading="lazy"'}>`;
};
// Celulares que se pueden girar: img/giro/<id>-00.webp, -01.webp...
const cuadrosGiro = (p) => existsSync("img/giro") ? readdirSync("img/giro").filter((f) => f.startsWith(`${p.id}-`) && f.endsWith(".webp")).length : 0;
const dos = (n) => String(n).padStart(2, "0");
const precio = (p) => `<span class="precio">${p.antes ? `<s>${pesos(p.antes)}</s> ` : ""}${pesos(p.precio)}</span>`;
const ficha = (p, r, medidas) => {
  const n = cuadrosGiro(p);
  const imagen = n ? `<img src="${r}img/giro/m/${p.id}-03.webp" alt="${e(p.nombre)}" width="720" height="720" loading="lazy" data-giro="${p.id}" data-n="${n}">` : foto(p, r, 0, { medidas });
  return `<li class="ficha" data-tipo="${p.tipo}" data-marca="${e(p.marca)}" data-precio="${p.precio}">
  <a href="${r}producto/${p.id}.html">
    <span class="ficha__foto">${imagen}${p.disponible ? "" : "<em>Agotado</em>"}</span>
    <span class="ficha__nombre">${e(p.nombre)}</span>
    <span class="ficha__resumen">${e(p.resumen)}</span>
    ${precio(p)}
  </a>
</li>`;
};
const de = (tipo) => productos.filter((p) => p.tipo === tipo);
const notaPrecios = tienda.preciosConfirmados ? "" : '<p class="nota">Los precios son de referencia. Te confirmamos precio y disponibilidad antes de que pagues.</p>';

const desde = (tipo) => { const l = de(tipo).map((p) => p.precio); return l.length ? `Desde ${pesos(Math.min(...l))}` : ""; };

// Los celulares con imágenes en img/vitrina/ giran en el carrusel; los demás usan su foto normal.
const gira = (p) => existsSync(`img/vitrina/${p.id}-0.webp`);
const grande = (p) => (gira(p) ? `img/vitrina/${p.id}-2.webp` : p.fotos[0]);
const TONOS = [["#0c2f73", "#2f6fd6"], ["#101b34", "#3b5488"], ["#063d74", "#1f8fe0"]];

const bloques = (r) => ({
  raiz: r,
  marcas: leer("paginas/_marcas-lista.html"),
  cotizar: leer("paginas/_cotizar.html"),
  preguntas: leer("paginas/_preguntas.html"),
  despiece: leer("paginas/_despiece.html"),
  consejos: leer("paginas/_consejos.html"),
  rotulo: leer("paginas/_rotulo.html").trim(),
  celulares: `<ul class="rejilla rejilla--deslizar">${de("celular").slice(0, 4).map((p) => ficha(p, r)).join("")}</ul>`,
  tablets: `<ul class="rejilla rejilla--tablets">${de("tablet").slice(0, 3).map((p) => ficha(p, r, "(max-width: 700px) 100vw, 400px")).join("")}</ul>`,
  categorias: `<nav class="ancho categorias" aria-label="Categorías">
  <a class="categoria categoria--celulares" href="${r}tienda.html?tipo=celular"><strong>Celulares</strong><span>${desde("celular")}</span><img src="${r}img/categorias/celulares.webp" alt="" width="1000" height="760" loading="lazy"></a>
  <a class="categoria categoria--tablets" href="${r}tienda.html?tipo=tablet"><strong>Tablets</strong><span>${desde("tablet")}</span><img src="${r}img/categorias/tablets.webp" alt="" width="900" height="720" loading="lazy"></a>
  <a class="categoria categoria--accesorios" href="${r}tienda.html?tipo=accesorio"><strong>Accesorios</strong><span>${desde("accesorio")}</span><img src="${r}img/categorias/accesorios.webp" alt="" width="800" height="752" loading="lazy"></a>
  <a class="categoria categoria--reparar" href="${r}reparaciones.html" data-circuito="tarjeta"><canvas class="circuito" aria-hidden="true"></canvas><strong>Reparaciones</strong><span>Cotiza o agenda tu cita</span><img src="${r}img/categorias/reparar.webp" alt="" width="1000" height="800" loading="lazy"></a>
</nav>`,
  vitrina: de("celular").filter((p) => p.disponible).slice(0, 6).map((p, i) => `<li class="lamina${gira(p) ? "" : " lamina--foto"}" style="--color:${(p.colores || TONOS[i % TONOS.length])[0]};--claro:${(p.colores || TONOS[i % TONOS.length])[1]}"${gira(p) ? ` data-vitrina="${p.id}"` : ""}>
    <div class="lamina__texto"><h3>${e(p.nombre)}</h3><p>${e(p.resumen)}</p><p class="lamina__precio">${precio(p)}</p><a class="boton boton--claro" href="${r}producto/${p.id}.html" aria-label="Ver celular ${e(p.nombre)}">Ver celular</a></div>
    <div class="lamina__foto"><img src="${r}${gira(p) ? `img/vitrina/${p.id}-6.webp` : p.fotos[0]}" alt="${e(p.nombre)}" loading="lazy"></div></li>`).join(""),
  combo: (() => {
    const cels = de("celular").filter((p) => p.disponible).slice(0, 6), extras = ["vidrio-templado", "forro-antigolpes", "cargador-25w", "audifonos-inalambricos"].map((id) => productos.find((p) => p.id === id && p.disponible)).filter(Boolean);
    if (!cels.length || !extras.length) return "";
    return `<form class="ancho seccion combo" id="combo">
  <div class="combo__vista"><img id="comboFoto" src="${r}${grande(cels[0])}" alt="" loading="lazy"><div class="combo__extras" id="comboExtras" aria-hidden="true"></div></div>
  <div class="combo__datos"><h2>Arma tu combo</h2>
    <fieldset><legend>Celular</legend><div class="opciones">${cels.map((p, i) => `<label class="opcion"><input type="radio" name="celular" value="${p.id}"${i ? "" : " checked"}><span>${e(p.nombre)}</span></label>`).join("")}</div></fieldset>
    <fieldset><legend>Agrégale</legend>${extras.map((p, i) => `<label class="combo__extra"><img src="${r}${chica(p.fotos[0])}" alt="" width="60" height="60" loading="lazy"><strong>${e(p.nombre)}</strong>${precio(p)}<input type="checkbox" role="switch" name="extra" value="${p.id}"${i < 2 ? " checked" : ""}></label>`).join("")}</fieldset>
    <div class="combo__total"><output id="comboTotal" aria-live="polite"></output><button class="boton">Agregar combo al carrito</button></div>
  </div></form>`;
  })(),
  audifonos: (() => { const p = productos.find((x) => x.id === "audifonos-inalambricos"); return p ? precio(p) : ""; })(),
  accesorios: `<ul class="riel carrusel__pista" tabindex="0" aria-label="Accesorios">${de("accesorio").map((p) => ficha(p, r)).join("")}</ul>`,
  catalogo: `<ul class="rejilla" id="catalogo">${productos.map((p) => ficha(p, r)).join("")}</ul>`,
  filtroMarcas: [...new Set(productos.map((p) => p.marca).filter(Boolean))].sort().map((m) => `<option>${e(m)}</option>`).join(""),
  notaPrecios,
  envio: !tienda.envios.activos ? "Por ahora entregamos solo en la tienda." : tienda.envios.costo === 0 ? "El envío es gratis." : tienda.envios.costo ? `El envío cuesta ${pesos(tienda.envios.costo)}.` : "El costo depende de la ciudad. Te lo confirmamos antes de que pagues.",
  empresa: [tienda.razonSocial && `Nombre: ${e(tienda.razonSocial)}`, tienda.nit && `NIT: ${e(tienda.nit)}`, tienda.direccion && `Dirección: ${e([tienda.direccion, tienda.ciudad].filter(Boolean).join(", "))}`, tienda.correo && `Correo: ${e(tienda.correo)}`].filter(Boolean).map((t) => `<li>${t}</li>`).join(""),
});
const rellenar = (t, datos) => {
  for (let i = 0; i < 3; i++) t = t.replace(/\{\{(\w+)\}\}/g, (_, k) => { if (!(k in datos)) throw new Error(`No existe el bloque {{${k}}}`); return datos[k]; });
  return t;
};

const PIEZAS = [["Pantalla", "Pantalla"], ["Batería", "Batería"], ["Puerto de carga", "Puerto de carga"], ["Cámara", "Cámara"], ["Tapa trasera", "Tapa trasera"], ["No enciende o va lento", "Placa o software"]];
const icono = (d) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const menu = (r, ruta) => {
  const enlaces = (t, l) => `<div class="submenu__lista"><h3>${t}</h3><ul>${l.map(([x, h]) => `<li><a href="${r}${h}">${x}</a></li>`).join("")}</ul></div>`;
  const vitrina = (l) => `<ul class="submenu__vitrina">${l.map((p) => `<li><a href="${r}producto/${p.id}.html"><img src="${r}${chica(p.fotos[0])}" alt="" width="500" height="500" loading="lazy"><span><strong>${e(p.nombre)}</strong>${precio(p)}</span></a></li>`).join("")}</ul>`;
  const marcas = (tipo) => [...new Set(de(tipo).map((p) => p.marca).filter(Boolean))].map((m) => [e(m), `tienda.html?tipo=${tipo}&marca=${encodeURIComponent(m)}`]);
  const secciones = [
    ["Celulares", vitrina(de("celular").slice(0, 4)) + enlaces("Comprar por marca", [["Todos los celulares", "tienda.html?tipo=celular"], ...marcas("celular")])],
    ["Tablets", vitrina(de("tablet").slice(0, 4)) + enlaces("Comprar por marca", [["Todas las tablets", "tienda.html?tipo=tablet"], ...marcas("tablet")])],
    ["Accesorios", vitrina(de("accesorio").slice(0, 4)) + enlaces("Más accesorios", [["Todos los accesorios", "tienda.html?tipo=accesorio"], ...de("accesorio").slice(4).map((p) => [e(p.nombre), `producto/${p.id}.html`])])],
    ["Reparaciones", `<a class="submenu__foto" href="${r}reparaciones.html"><img src="${r}img/taller/abierto-m.webp" alt="" width="660" height="528" loading="lazy"><span>Mira tu celular por dentro</span></a>` + enlaces("¿Qué le pasa?", PIEZAS.map(([x, f]) => [x, `reparaciones.html?falla=${encodeURIComponent(f)}#cotizador`])) + enlaces("Taller", [["Cotizar una reparación", "reparaciones.html#cotizador"], ["Agendar una cita", "reparaciones.html#agendar"], ["Garantía", "garantia.html"]])],
    ["Ayuda", enlaces("Tu compra", [["Envíos y entregas", "envios.html"], ["Cambios y devoluciones", "devoluciones.html"], ["Garantía", "garantia.html"], ["Preguntas frecuentes", "preguntas.html"]]) + enlaces("La tienda", [["Quiénes somos", "nosotros.html"], ["Contacto", "contacto.html"]]) + enlaces("Políticas", [["Tratamiento de datos", "privacidad.html"], ["Términos y condiciones", "terminos.html"]])],
  ];
  return `<ul>${secciones.map(([t, c], i) => `<li><button type="button" class="menu__boton" aria-expanded="false" aria-controls="sub-${i}">${t}</button><div class="submenu" id="sub-${i}"><div class="submenu__fila ancho">${c}</div></div></li>`).join("")}</ul>`;
};
const FUENTE = "https://fonts.googleapis.com/css2?family=Archivo:ital,wdth,wght@0,62..125,400..800;1,125,800&display=swap";
const huella = (f) => createHash("sha1").update(leer(f)).digest("hex").slice(0, 8);
const v = { css: huella("css/estilos.css"), sitio: huella("js/sitio.js") };

const pagina = ({ ruta, titulo, descripcion, cuerpo, r = "", clase = "", indexar = true, extra = "", imagen = "img/og-image.jpg", guiones = [], simbolos = false }) => {
  const actual = ruta.replace(/^index\.html$/, "");
  return `<!DOCTYPE html>
<html lang="es-CO">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(titulo)}</title>
<meta name="description" content="${e(descripcion)}">
${indexar ? `<link rel="canonical" href="${url}${actual}">` : '<meta name="robots" content="noindex">'}
<meta name="theme-color" content="#ffffff">
<link rel="manifest" href="${r}manifest.webmanifest">
<link rel="icon" href="${r}img/favicon.png" type="image/png">
<link rel="apple-touch-icon" href="${r}img/apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${e(tienda.nombre)}">
<meta property="og:title" content="${e(titulo)}">
<meta property="og:description" content="${e(descripcion)}">
<meta property="og:url" content="${url}${actual}">
<meta property="og:image" content="${url}${imagen}">
<meta property="og:locale" content="es_CO">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preload" as="style" href="${FUENTE}" onload="this.onload=null;this.rel='stylesheet'">
<noscript><link rel="stylesheet" href="${FUENTE}"></noscript>
<link rel="stylesheet" href="${r}css/estilos.css?v=${v.css}">
${extra}</head>
<body${clase ? ` class="${clase}"` : ""} data-raiz="${r}">
${leer("paginas/_letras.svg")}${simbolos ? leer("paginas/_marcas.svg") : ""}
<a href="#contenido" class="saltar">Saltar al contenido</a>
<header class="cabecera" id="cabecera">
  <div class="ancho cabecera__fila">
    <a href="${r}index.html" class="nombre" aria-label="${e(tienda.nombre)}, inicio"><img src="${r}img/logo/emblema-s.webp" alt="" width="160" height="143"><svg class="nombre__letras" viewBox="0 0 1372 198" aria-hidden="true"><use href="#letras-1"/><use href="#letras-2" class="nombre__azul"/></svg></a>
    <nav class="menu" id="menu" aria-label="Principal">${menu(r, ruta)}</nav>
    <div class="cabecera__acciones">
      <button type="button" class="icono" id="buscarBoton" aria-label="Buscar">${icono('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>')}</button>
      <a href="${r}carrito.html" class="icono" id="carritoBoton">${icono('<path d="M5 8h14l1 12.5H4L5 8Z"/><path d="M8.5 10.5V7a3.5 3.5 0 0 1 7 0v3.5"/>')}<span id="carritoCuenta"></span></a>
      <button type="button" class="icono icono--menu" id="menuBoton" aria-expanded="false" aria-controls="menu" aria-label="Menú"><i></i><i></i></button>
    </div>
  </div>
</header>
<main id="contenido">
${cuerpo}
</main>
<footer class="pie" data-circuito="pie">
  <canvas class="circuito" aria-hidden="true"></canvas>
  <div class="ancho pie__fila">
    <div class="pie__marca">
      <p class="nombre" role="img" aria-label="${e(tienda.nombre)}"><img src="${r}img/logo/emblema-s.webp" alt="" width="160" height="143" loading="lazy"><svg class="nombre__letras" viewBox="0 0 1372 198" aria-hidden="true"><use href="#letras-1"/><use href="#letras-2" class="nombre__azul"/></svg></p>
      <p>Venta y reparación de celulares y tablets.</p>
      ${tienda.direccion ? `<p>${tienda.mapa ? `<a href="${e(tienda.mapa)}" rel="noopener">` : ""}${e(tienda.direccion)}<br>${e(tienda.ciudad)}${tienda.mapa ? "</a>" : ""}</p>` : ""}
      ${[["Instagram", tienda.instagram], ["Facebook", tienda.facebook]].filter(([, u]) => /^https:\/\//.test(u)).map(([n, u]) => `<a href="${e(u)}" rel="noopener">${n}</a>`).join("")}
    </div>
    <nav aria-label="Comprar"><h2>Comprar</h2><a href="${r}tienda.html?tipo=celular">Celulares</a><a href="${r}tienda.html?tipo=tablet">Tablets</a><a href="${r}tienda.html?tipo=accesorio">Accesorios</a><a href="${r}carrito.html">Carrito</a></nav>
    <nav aria-label="Reparar"><h2>Reparar</h2><a href="${r}reparaciones.html#cotizador">Cotizar</a><a href="${r}reparaciones.html#agendar">Agendar cita</a><a href="${r}garantia.html">Garantía</a></nav>
    <nav aria-label="Empresa"><h2>Empresa</h2><a href="${r}nosotros.html">Quiénes somos</a><a href="${r}contacto.html">Contacto</a><a href="${r}preguntas.html">Preguntas frecuentes</a></nav>
    <nav aria-label="Políticas"><h2>Políticas</h2><a href="${r}envios.html">Envíos y entregas</a><a href="${r}devoluciones.html">Cambios y devoluciones</a><a href="${r}privacidad.html">Tratamiento de datos</a><a href="${r}terminos.html">Términos y condiciones</a></nav>
  </div>
  <div class="ancho pie__legal"><p>© ${new Date().getFullYear()} ${e(tienda.razonSocial || tienda.nombre)}${tienda.nit ? `, NIT ${e(tienda.nit)}` : ""}</p><a href="https://www.sic.gov.co" rel="noopener">Superintendencia de Industria y Comercio</a></div>
</footer>
<dialog class="buscador" id="buscador" aria-label="Buscar en la tienda"></dialog>
<dialog class="cajon" id="cajon" aria-labelledby="cajonTitulo"></dialog>
<div class="aviso" id="aviso" role="status" aria-live="polite"></div>
<script src="${r}js/datos.js?v=${v.datos}"></script>
<script src="${r}js/sitio.js?v=${v.sitio}"></script>
${[...new Set(["circuito.js", ...guiones])].map((g) => `<script src="${r}js/${g}?v=${huella(`js/${g}`)}"></script>`).join("\n")}
</body>
</html>
`;
};

/* ---------- Página de cada producto ---------- */
const TIPOS = { celular: "Celulares", tablet: "Tablets", accesorio: "Accesorios" };
const producto = (p) => {
  const r = "../", parecidos = [...productos.filter((x) => x.tipo === p.tipo && x !== p), ...(p.tipo === "accesorio" ? [] : de("accesorio"))].slice(0, 4);
  const opciones = Object.entries(p.opciones || {}).map(([n, vs]) => `<fieldset><legend>${e(n)}</legend><div class="opciones">${vs.map((x, i) => `<label class="opcion"><input type="radio" name="${e(n)}" value="${e(x)}"${i ? "" : " checked"}><span>${e(x)}</span></label>`).join("")}</div></fieldset>`).join("");
  const cuerpo = `
<div class="ancho">
  <nav class="migas" aria-label="Ruta"><a href="${r}tienda.html">Tienda</a><a href="${r}tienda.html?tipo=${p.tipo}">${TIPOS[p.tipo]}</a><span aria-current="page">${e(p.nombre)}</span></nav>
  <div class="producto">
    <div class="galeria" id="galeria">
      <div class="galeria__principal">${cuadrosGiro(p) ? `<div class="giro" id="giro" data-id="${p.id}" data-n="${cuadrosGiro(p)}" role="slider" tabindex="0" aria-label="Girar ${e(p.nombre)}" aria-valuemin="0" aria-valuemax="360" aria-valuenow="0"><img src="${r}img/giro/${p.id}-00.webp" alt="" width="720" height="720" fetchpriority="high"><canvas width="720" height="720" aria-hidden="true"></canvas><span>Arrastra para girar</span></div>` : ""}${p.fotos.map((_, i) => foto(p, r, i, { grande: true, prioridad: !i && !cuadrosGiro(p), medidas: "(max-width: 900px) 100vw, 640px" }).replace("<img", `<img${i || cuadrosGiro(p) ? " hidden" : ""}`)).join("")}</div>
      ${p.fotos.length > 1 ? `<div class="galeria__miniaturas">${cuadrosGiro(p) ? `<button type="button" aria-pressed="true" aria-label="Girar el equipo"><img src="${r}img/giro/m/${p.id}-04.webp" alt="" width="500" height="500"></button>` : ""}${p.fotos.map((f, i) => `<button type="button" aria-pressed="${!i && !cuadrosGiro(p)}" aria-label="Ver foto ${i + 1}"><img src="${r}${chica(f)}" alt="" width="500" height="500"></button>`).join("")}</div>` : ""}
    </div>
    <div class="producto__info">
      <h1>${e(p.nombre)}</h1>
      <p class="producto__resumen">${e(p.resumen)}</p>
      <p class="producto__precio">${precio(p)}</p>
      ${notaPrecios}
      <form id="comprar" data-id="${p.id}" novalidate>
        ${opciones}
        ${p.pregunta ? `<label class="campo">${e(p.pregunta)}<input type="text" name="pregunta" maxlength="60" placeholder="Galaxy A55" autocomplete="off" required aria-describedby="comprarError"></label>` : ""}
        <p class="falta" id="comprarError" role="alert"></p>
        ${p.disponible ? `<div class="comprar__fila"><div class="cantidad"><button type="button" data-paso="-1" aria-label="Quitar uno">−</button><input type="number" name="cantidad" value="1" min="1" max="10" inputmode="numeric" aria-label="Cantidad"><button type="button" data-paso="1" aria-label="Agregar uno">+</button></div><button class="boton">Agregar al carrito</button></div>` : '<p class="agotado">Agotado por ahora.</p>'}
        <button type="button" class="enlace" data-wa="Hola Tecnology Glass, tengo una pregunta sobre ${e(p.nombre)}.">Preguntar por WhatsApp</button>
      </form>
      <p class="producto__texto">${e(p.texto)}</p>
      <dl class="tabla">${Object.entries(p.datos || {}).map(([k, x]) => `<div><dt>${e(k)}</dt><dd>${e(x)}</dd></div>`).join("")}</dl>
      <details><summary>Entrega</summary><div><p>${tienda.envios.activos ? "Recógelo en la tienda o pídelo a domicilio." : "Recógelo en la tienda."} {{envio}} <a href="${r}envios.html">Envíos y entregas</a></p></div></details>
      <details><summary>Garantía y devoluciones</summary><div><p>Tiene garantía por defectos de fábrica. Si lo compras en línea, puedes devolverlo dentro de los 5 días hábiles siguientes a la entrega. <a href="${r}garantia.html">Garantía</a> y <a href="${r}devoluciones.html">devoluciones</a></p></div></details>
      <p class="nota">Imagen de referencia. El color y el acabado pueden variar.</p>
    </div>
  </div>
  <section class="seccion"><h2>También te puede servir</h2><ul class="rejilla">${parecidos.map((x) => ficha(x, r)).join("")}</ul></section>
</div>`;
  const ld = { "@context": "https://schema.org", "@type": "Product", name: p.nombre, description: p.resumen, image: p.fotos.map((f) => url + f), ...(p.marca && { brand: { "@type": "Brand", name: p.marca } }), ...(tienda.preciosConfirmados && { offers: { "@type": "Offer", price: p.precio, priceCurrency: "COP", availability: `https://schema.org/${p.disponible ? "InStock" : "OutOfStock"}`, url: `${url}producto/${p.id}.html` } }) };
  return pagina({ ruta: `producto/${p.id}.html`, r, titulo: `${p.nombre} | ${tienda.nombre}`, descripcion: p.resumen, cuerpo: rellenar(cuerpo, bloques(r)), imagen: p.fotos[0], guiones: [...(cuadrosGiro(p) ? ["giro.js"] : []), "producto.js"], extra: `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>\n` });
};

/* ---------- Escribir todo ---------- */
rmSync(SALIDA, { recursive: true, force: true });
mkdirSync(`${SALIDA}/producto`, { recursive: true });
for (const f of ["css", "js", "img", "manifest.webmanifest", ".nojekyll"]) cpSync(f, `${SALIDA}/${f}`, { recursive: true });
const { whatsapp, horario, horarioConfirmado, cerrados, preciosConfirmados, envios, pagoEnLinea, direccion, ciudad, mapa, correo } = tienda;
const datosJs = `const TIENDA = ${JSON.stringify({ whatsapp, horario, horarioConfirmado, cerrados, envios, pagoEnLinea: pagoEnLinea && preciosConfirmados, direccion, ciudad, mapa, correo })};\nconst PRODUCTOS = ${JSON.stringify(Object.fromEntries(productos.filter((p) => p.disponible).map((p) => [p.id, { nombre: p.nombre, precio: p.precio, foto: chica(p.fotos[0]), tipo: TIPOS[p.tipo], marca: p.marca, base: [...Object.values(p.opciones || {}).map((x) => x[0])].join(", "), pide: !!p.pregunta, ...(p.tipo === "celular" && { grande: grande(p) }) }])))};\n`;
writeFileSync(`${SALIDA}/js/datos.js`, datosJs);
v.datos = createHash("sha1").update(datosJs).digest("hex").slice(0, 8);

const mapaSitio = [];
for (const f of readdirSync("paginas").filter((f) => /^[^_].*\.html$/.test(f))) {
  const t = leer(`paginas/${f}`), cab = Object.fromEntries([...t.match(/^<!--([\s\S]*?)-->/)[1].matchAll(/^\s*(\w+):\s*(.+)$/gm)].map((m) => [m[1], m[2].trim()]));
  const r = f === "404.html" ? new URL(url).pathname : "";
  let cuerpo = rellenar(t.replace(/^<!--[\s\S]*?-->\s*/, ""), bloques(r));
  if (cab.documento) cuerpo = `<div class="ancho documento"><h1>${cab.documento}</h1>\n<div class="documento__texto">${cuerpo}</div></div>`;
  const indexar = cab.indexar !== "no";
  writeFileSync(`${SALIDA}/${f}`, pagina({ ruta: f, r, titulo: cab.titulo, descripcion: cab.descripcion, cuerpo, indexar, clase: cab.clase, simbolos: /#b-/.test(cuerpo), guiones: (cab.guiones || "").split(/\s+/).filter(Boolean),
    extra: f === "index.html" ? `<link rel="preload" as="image" href="img/logo/g.webp" imagesrcset="img/logo/g-m.webp 720w, img/logo/g.webp 1220w" imagesizes="(max-width: 640px) 70vw, 470px" fetchpriority="high">\n<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "MobilePhoneStore", name: tienda.nombre, url, image: `${url}img/og-image.jpg`, ...(tienda.whatsapp && { telephone: `+${tienda.whatsapp}` }), ...(tienda.direccion && { address: { "@type": "PostalAddress", streetAddress: tienda.direccion, addressLocality: tienda.ciudad, addressCountry: "CO" } }) })}</script>\n` : "" }));
  if (indexar) mapaSitio.push(f === "index.html" ? "" : f);
}
for (const p of productos) { writeFileSync(`${SALIDA}/producto/${p.id}.html`, producto(p)); mapaSitio.push(`producto/${p.id}.html`); }
writeFileSync(`${SALIDA}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${mapaSitio.map((u) => `<url><loc>${url}${u}</loc><lastmod>${hoy}</lastmod></url>`).join("\n")}\n</urlset>\n`);
writeFileSync(`${SALIDA}/robots.txt`, `User-agent: *\nAllow: /\nSitemap: ${url}sitemap.xml\n`);
console.log(`Listo: ${mapaSitio.length} páginas y ${productos.length} productos en ${SALIDA}/`);
