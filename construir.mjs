// Arma el sitio en la carpeta _site a partir de datos/, paginas/, css/, js/ e img/.
// Uso: node construir.mjs
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { tienda } from "./datos/tienda.mjs";
import { productos, vendibles } from "./datos/catalogo.mjs";
import { reparaciones } from "./datos/reparaciones.mjs";
import { escala, frente, medidas as milimetros } from "./datos/escala.mjs";
import { dibujar } from "./datos/dibujos.mjs";
import { guias, presupuestos } from "./datos/guias.mjs";

const SALIDA = "_site";
const leer = (f) => readFileSync(new URL(f, import.meta.url), "utf8");
const e = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const slug = (t) => t.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "");
const pesos = (n) => "$\u00a0" + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const url = tienda.url.replace(/\/?$/, "/");
const hoy = new Date().toISOString().slice(0, 10);

/* ---------- Categorías de la barra: cada una con su nombre, su título y qué productos lleva ---------- */
const FORMAS = {
  celulares: ["Celulares", "Celulares", (p) => p.tipo === "celular"],
  plegables: ["Plegables", "Celulares plegables", (p) => ["plegable", "flip"].includes(p.forma)],
  resistentes: ["Resistentes", "Celulares resistentes", (p) => p.forma === "resistente"],
  teclas: ["De teclas", "Celulares de teclas", (p) => p.forma === "teclas"],
  tablets: ["Tablets", "Tablets", (p) => p.tipo === "tablet"],
  relojes: ["Relojes", "Relojes inteligentes", (p) => p.tipo === "reloj" && p.forma !== "banda"],
  bandas: ["Bandas", "Bandas deportivas", (p) => p.forma === "banda"],
  audifonos: ["Audífonos", "Audífonos inalámbricos", (p) => p.tipo === "audifono" && p.forma !== "diadema"],
  diademas: ["Diademas", "Audífonos de diadema", (p) => p.forma === "diadema"],
  "con-cable": ["Con cable", "Audífonos con cable", (p) => p.tipo === "audifono-cable"],
  cargadores: ["Cargadores", "Cargadores", (p) => p.tipo === "cargador" && ["cargador", "inalambrico"].includes(p.forma)],
  cables: ["Cables", "Cables de carga", (p) => p.forma === "cable"],
  baterias: ["Baterías", "Baterías portátiles", (p) => p.forma === "bateria"],
  rastreadores: ["Rastreadores", "Rastreadores", (p) => p.forma === "rastreador"],
  ipad: ["Para iPad", "Lápices, teclado y mouse", (p) => ["lapiz", "teclado", "mouse"].includes(p.forma)],
  patinetas: ["Patinetas", "Patinetas eléctricas y accesorios", (p) => p.tipo === "patineta"],
  otros: ["Otros", "Adaptadores y soportes", (p) => p.tipo === "forro"],
};
const formaDe = (p) => Object.keys(FORMAS).filter((k) => FORMAS[k][2](p));
const FICHAS = JSON.parse(leer("datos/fichas.json"));
// Las fotos de estos son del modelo del fabricante que mejor coincide con la lista: falta confirmar la referencia exacta
const DE_REFERENCIA = new Set(["ows-usams", "bateria-portatil-magnetica-10-000-mah-20w-usams", "bateria-portatil-10-000-mah-con-doble-cable-usams", "bateria-portatil-mini-10-000-mah-20w-usams", "cargador-inalambrico-magnetico-usams", "cable-usb-c-a-usb-c-2-m-60w-usams", "adaptador-usb-a-usb-c-y-hdmi-4k-usams", "cordon-de-cuello-para-celular-usams", "honor-headphone", "tecno-megapad", "cargador-45w-completo-xiaomi", "bateria-portatil-magnetica-10-000-mah-xiaomi", "cargador-65w-doble-puerto-adata"]);
// Colores de cada producto: [nombre, tono, número de la foto que lo muestra]
const COLORES = JSON.parse(leer("datos/colores.json"));
/* ---------- Lo que la gente busca: sale de la ficha técnica y de las versiones ---------- */
const cifra = (t) => { const m = String(t ?? "").match(/\d[\d.]*(?:,\d+)?/); return m ? +m[0].replace(/\.(?=\d{3})/g, "").replace(",", ".") : 0; };
const watts = (t) => Math.max(0, ...[...String(t ?? "").matchAll(/(\d+) W\b/g)].map((m) => +m[1]));
const RASGOS = {
  "5g": ["Con 5G", (p, f) => /5G/.test(f.Conectividad?.Red) || p.versiones.some((v) => /\b5G\b/.test(v.nombre))],
  camara: ["Cámara de 100 MP o más", (p, f) => Math.max(0, ...[...String(f.Cámaras?.Principal ?? "").matchAll(/(\d+) MP/g)].map((m) => +m[1])) >= 100],
  bateria: ["Batería de 6.000 mAh o más", (p, f) => ["celular", "tablet"].includes(p.tipo) && /mAh/.test(f.Batería?.Capacidad) && cifra(f.Batería.Capacidad) >= 6000],
  carga: ["Carga rápida de 45 W o más", (p, f) => ["celular", "tablet"].includes(p.tipo) && /^Hasta \d+ W/.test(f.Batería?.["Carga rápida"]) && watts(f.Batería["Carga rápida"]) >= 45],
  agua: ["Resiste el agua", (p, f) => ["celular", "reloj"].includes(p.tipo) && /IP[46][89]|ATM|\d metros/.test(f.Diseño?.Resistencia)],
  memoria: ["256 GB o más", (p) => ["celular", "tablet"].includes(p.tipo) && p.versiones.some((v) => v.disponible && (/\d TB/.test(v.nombre) || +v.nombre.match(/^(\d+) GB/)?.[1] >= 256))],
  nfc: ["Paga con NFC", (p, f) => ["celular", "reloj"].includes(p.tipo) && /^Sí/.test(f.Conectividad?.NFC)],
  inalambrica: ["Carga inalámbrica", (p, f) => p.tipo === "celular" && !!f.Batería?.["Carga inalámbrica"]],
  gps: ["GPS propio", (p, f) => p.tipo === "reloj" && /GPS/.test(JSON.stringify(f.Conectividad ?? {}))],
  silencio: ["Cancelación de ruido", (p, f) => p.tipo === "audifono" && (/^Sí|^Hasta/.test(f.Sonido?.["Cancelación de ruido"]) || p.versiones.some((v) => /Cancelación de ruido/.test(v.nombre)))],
};
const rasgosDe = (p) => Object.keys(RASGOS).filter((k) => RASGOS[k][1](p, FICHAS[p.id] || {}));

/* ---------- Revisión de los datos: mejor fallar aquí que publicar un error ---------- */
const TIPOS = { celular: "Celulares", tablet: "Tablets", reloj: "Relojes inteligentes", audifono: "Audífonos inalámbricos", "audifono-cable": "Audífonos con cable", cargador: "Cargadores, cables y baterías", apple: "Accesorios Apple y rastreadores", forro: "Adaptadores y soportes", patineta: "Patinetas eléctricas" };
const errores = [], vistos = new Set();
for (const p of productos) {
  const n = p.id || p.nombre;
  if (!/^[a-z0-9-]+$/.test(p.id || "")) errores.push(`${n}: el id solo puede tener minúsculas, números y guiones.`);
  if (vistos.has(p.id)) errores.push(`${n}: el id está repetido.`);
  vistos.add(p.id);
  if (!(p.tipo in TIPOS)) errores.push(`${n}: el tipo debe ser uno de estos: ${Object.keys(TIPOS).join(", ")}.`);
  if (!p.versiones.length) errores.push(`${n}: necesita al menos una versión con precio.`);
  if (p.versiones.length > 1 && p.versiones.some((v) => !v.nombre)) errores.push(`${n}: con varias versiones, cada una necesita descripción.`);
  for (const v of p.versiones) {
    if (!Number.isInteger(v.precio) || v.precio <= 0) errores.push(`${n}: el precio debe ser un número sin puntos ni comillas.`);
    if (vistos.has(v.id) && v.id !== p.id) errores.push(`${n}: hay dos versiones iguales (${v.nombre}).`);
    vistos.add(v.id);
  }
  // Sin foto todavía: sale una ficha con la marca
  if (!p.fotos?.length) p.fotos = [1, 2, 3, 4, 5, 6].flatMap((k) => ["webp", "jpg", "jpeg", "png"].map((x) => `img/productos/${p.id}-${k}.${x}`)).filter((f) => existsSync(f));
  for (const f of p.fotos) if (!existsSync(f)) errores.push(`${n}: no existe la foto ${f}.`);
  p.formas = formaDe(p);
  for (const [nombre, tono, k] of COLORES[p.id] || []) if (!nombre || !/^#[0-9a-f]{6}$/i.test(tono) || (k && !existsSync(`img/productos/${p.id}-${k}.webp`))) errores.push(`${n}: revisa el color ${nombre} en datos/colores.json.`);
  if (!p.formas.length) errores.push(`${n}: no entra en ninguna categoría de la barra (forma "${p.forma}").`);
  p.sinFoto = !p.fotos.length;
  if (p.sinFoto) p.fotos = [`img/sin-foto/${p.id}.svg`];
}
if (tienda.whatsapp && !/^\d{11,13}$/.test(tienda.whatsapp)) errores.push("whatsapp: escribe código de país y número, solo dígitos. Ejemplo: 573001234567.");
if (errores.length) { console.error("No se publicó. Corrige esto:\n- " + errores.join("\n- ")); process.exit(1); }

/* ---------- Marcas: logo oficial, o el nombre escrito si no hay ---------- */
const LOGOS = JSON.parse(leer("datos/marcas.json"));
const logo = (m, alto, extra = "") => { const { vb, svg } = LOGOS[m], a = alto * (vb[2] / vb[3] < 1.5 ? 1.45 : vb[2] / vb[3] < 2.4 ? 1.25 : 1); return `<svg viewBox="${vb.join(" ")}" width="${Math.round(a * vb[2] / vb[3])}" height="${Math.round(a)}" ${extra}>${svg}</svg>`; };
const medidas = (m, alto) => { const { vb } = LOGOS[m], f = vb[2] / vb[3], a = alto * (f < 1.5 ? 1.45 : f < 2.4 ? 1.25 : 1); return `width="${Math.round(a * f)}" height="${Math.round(a)}"`; };
const cintaMarcas = (r) => {
  const lista = [...new Set(productos.map((p) => p.marca))].map((m) => `<li><a href="${r}${MARCAS.includes(m) ? `marca/${slug(m)}.html` : `tienda.html?marca=${encodeURIComponent(m)}`}">${LOGOS[m] ? logo(m, 21, `role="img" aria-label="${e(m)}"`) : `<span class="marca-texto">${e(m)}</span>`}</a></li>`).join("");
  return `<div class="marcas__cinta"><ul>${lista}</ul></div>`;
};

/* ---------- Elígelo por color: los colores con foto, por familia ---------- */
const FAMILIAS = [["Rojos", "#8e1f2f"], ["Naranjas", "#e8772e"], ["Dorados", "#d2b48c"], ["Verdes", "#5f9e86"], ["Azules", "#3f78c4"], ["Morados", "#9a86c9"], ["Rosados", "#e7a9bb"], ["Blancos", "#eceff3"], ["Grises", "#9aa3af"], ["Negros", "#23262d"]];
const hsl = (x) => { const [r, g, b] = x.match(/\w\w/g).map((n) => parseInt(n, 16) / 255), a = Math.max(r, g, b), z = Math.min(r, g, b), d = a - z, l = (a + z) / 2; return [d ? ((a === r ? ((g - b) / d) % 6 : a === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 + 360) % 360 : 0, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l, d]; };
const familia = (x) => {
  const [h, s, l, d] = hsl(x);
  if (l < .2 && d < .12) return "Negros";
  if (d < .055 || (s < .13 && d < .1)) return l > .84 ? "Blancos" : l < .24 ? "Negros" : "Grises";
  if (h < 12 || h >= 345) return l > .68 ? "Rosados" : "Rojos";
  if (h < 34) return l > .7 || s < .4 ? "Dorados" : "Naranjas";
  if (h < 66) return "Dorados";
  if (h < 172) return "Verdes";
  if (h < 246) return "Azules";
  if (h < 300) return "Morados";
  return l < .4 ? "Rojos" : "Rosados";
};
const TONOS_FOTO = productos.filter((p) => p.disponible && !p.sinFoto && COLORES[p.id]).flatMap((p) => COLORES[p.id].filter(([, , k]) => k).map(([n, x, k], _, l) => ({ p, n, x, k, f: familia(x), h: hsl(x), sola: k > 1 && l.filter((c) => c[2] === k).length === 1 })));
const deFamilia = (f) => TONOS_FOTO.filter((t) => t.f === f);

/* ---------- Piezas que se repiten ---------- */
// Recorte sin fondo para el carrusel y el combo de la portada: <id>-t.webp
const suelta = (p) => existsSync(`img/productos/${p.id}-t.webp`) ? `img/productos/${p.id}-t.webp` : p.fotos[0];
const chica = (f) => { const s = f.replace(/\.webp$/, "-s.webp"); return existsSync(s) ? s : f; };
const foto = (p, r, i = 0, { grande = false, prioridad = false, medidas = "(max-width: 700px) 50vw, 290px" } = {}) => {
  const f = p.fotos[i], s = chica(f);
  return `<img src="${r}${grande ? f : s}"${s !== f ? ` srcset="${r}${s} 500w, ${r}${f} 1000w" sizes="${medidas}"` : ""} alt="${e(p.nombre)}${i ? ", otra vista" : ""}" width="1000" height="1000"${prioridad ? ' fetchpriority="high"' : ' loading="lazy"'}>`;
};
const precio = (p) => `<span class="precio">${p.versiones.length > 1 && p.versiones.some((v) => v.precio !== p.precio) ? "Desde " : ""}${pesos(p.precio)}</span>`;
// "128 GB, 256 GB y 512 GB", o la descripción de la única versión
const icono = (d) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const resumen = (p) => {
  if (p.versiones.length === 1) return p.versiones[0].nombre;
  const l = [...new Set(p.versiones.map((v) => v.nombre.split(",")[0]))].map((t, i) => (i && /^(Sin|En|Con) /.test(t) ? t.toLowerCase() : t));
  return l.length > 1 ? `${l.slice(0, -1).join(", ")} ${/^i/i.test(l.at(-1)) ? "e" : "y"} ${l.at(-1)}` : l[0];
};
const ficha = (p, r, medidas) => `<li class="ficha" data-tipo="${p.tipo} ${p.formas.join(" ")}" data-rasgos="${rasgosDe(p).join(" ")}" data-marca="${e(p.marca)}" data-precio="${p.precio}">
  <a href="${r}producto/${p.id}.html">
    <span class="ficha__foto"${p.fotos[1] ? ` data-otra="${r}${chica(p.fotos[1])}"` : ""}>${foto(p, r, 0, { medidas })}${p.disponible ? "" : "<em>Agotado</em>"}</span>
    <span class="ficha__nombre">${e(p.nombre)}</span>
    <span class="ficha__resumen">${e(resumen(p))}</span>
    ${precio(p)}${COLORES[p.id] ? `<span class="ficha__colores"><span class="oculto">${COLORES[p.id].length} colores</span>${COLORES[p.id].slice(0, 5).map(([, c]) => `<i style="background:${c}"></i>`).join("")}${COLORES[p.id].length > 5 ? `<b aria-hidden="true">+${COLORES[p.id].length - 5}</b>` : ""}</span>` : ""}
  </a>${p.disponible ? `
  <button type="button" class="ficha__mas" data-mas-de="${p.id}" aria-label="Agregar ${e(p.nombre)} al carrito">${icono('<path d="M12 5v14M5 12h14"/>')}</button>` : ""}
</li>`;
const de = (tipo) => productos.filter((p) => p.tipo === tipo).sort((a, b) => !!a.sinFoto - !!b.sinFoto || !!b.destacado - !!a.destacado); // sin foto, al final
const ordenados = Object.keys(TIPOS).flatMap(de);
const ACCESORIOS = ["cargador", "apple"];

const desde = (tipo) => { const l = de(tipo).map((p) => p.precio); return l.length ? `Desde ${pesos(Math.min(...l))}` : ""; };

// Color de cada celular del carrusel, sacado de su foto: [matiz, saturación]
const TONOS = JSON.parse(leer("datos/tonos.json"));
// Miniatura liviana sin fondo: <id>-tm.webp
const mini = (p) => existsSync(`img/productos/${p.id}-tm.webp`) ? `img/productos/${p.id}-tm.webp` : chica(p.fotos[0]);
/* ---------- Horario: sale de datos/tienda.mjs ---------- */
const DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"], SEMANA = [1, 2, 3, 4, 5, 6, 0];
const hora12 = (h) => `${h % 12 || 12}\u00a0${h < 12 ? "a" : "p"}.\u00a0m.`;
const tramos = SEMANA.reduce((l, d) => { const h = tienda.horario[d], u = l.at(-1); if (u && String(u.h) === String(h)) u.b = d; else l.push({ a: d, b: d, h }); return l; }, []).filter((t) => t.h);
const horarioLineas = tramos.map(({ a, b, h }) => `${DIAS[a]}${a === b ? "" : ` a ${DIAS[b].toLowerCase()}`}, de ${hora12(h[0])} a ${hora12(h[1])}`);
const EN_VITRINA = Object.keys(TONOS).map((id) => productos.find((p) => p.id === id)).filter((p) => p && p.disponible && !p.sinFoto);

// Barra de categorías: en la tienda filtra, en cada producto lleva a la tienda
const primero = (k) => ordenados.filter((p) => p.formas.includes(k)).sort((a, b) => a.sinFoto - b.sinFoto || existsSync(`img/productos/${b.id}-tm.webp`) - existsSync(`img/productos/${a.id}-tm.webp`))[0];
const FRASES = {
  "": "Celulares, tablets, relojes y accesorios, con el precio a la vista.", celulares: "De los más sencillos a los más nuevos. Filtra por lo que de verdad usas.", plegables: "Pantalla grande que cabe en el bolsillo.", resistentes: "Hechos para la obra, el campo y las caídas.",
  teclas: "Llaman, duran días cargados y no se complican.", tablets: "Para estudiar, dibujar o ver series con más pantalla.", relojes: "Notificaciones, salud y deporte en la muñeca.", bandas: "Pasos, sueño y pulso, sin peso en el brazo.", audifonos: "Sin cables y con estuche que los carga.",
  diademas: "Cómodos para horas de música o de reuniones.", "con-cable": "Se conectan y suenan. Nada que cargar.", cargadores: "Cubos rápidos y seguros para tu equipo.", cables: "El que le sirve a tu celular y no se daña al mes.", baterias: "Carga completa lejos del enchufe.",
  rastreadores: "Encuentra las llaves, la maleta o la mascota.", ipad: "Convierte tu iPad en cuaderno o en computador.", patinetas: "Llega sin trancón. Y con sus accesorios.", otros: "Lo que le faltaba a tu computador o a tu celular.",
};
const BARRA = [["", "Todo", "Todos los productos", null], ...Object.entries(FORMAS).map(([k, [c, t]]) => [k, c, t, primero(k)]).filter((x) => x[3])];
const dibujo = (p, r) => p && !p.sinFoto ? `<img src="${r}${mini(p)}" alt="" width="64" height="64">` : p ? icono('<path d="M8 3v5M16 3v5M6 8h12v4a6 6 0 0 1-12 0V8ZM12 18v3"/>') : icono('<rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/>');
const barraCategorias = (p, r) => `<nav class="rubros" aria-label="Categorías"><div class="ancho"><div class="recorre" data-recorre><ul>${BARRA.map(([k, c, , x]) => `<li><a href="${r}tienda.html${k ? `?tipo=${k}` : ""}"${p.formas.at(-1) === k ? ' aria-current="true"' : ""}>${dibujo(x, r)}${c}</a></li>`).join("")}</ul></div></div></nav>`;

// Duelo de celulares de la portada: dos equipos y cinco datos con barras
const DUELOS = [["iphone-18-pro-max", "galaxy-s26-ultra"], ["iphone-17", "galaxy-s26"], ["honor-x9d", "redmi-note-17-pro"], ["vivo-v60-lite", "infinix-gt-50-pro"]];
const duelos = (r) => {
  const listos = DUELOS.map((l) => l.map((id) => productos.find((p) => p.id === id && p.disponible && !p.sinFoto))).filter((l) => l.every(Boolean));
  if (!listos.length) return "";
  const DATOS = [["Precio", (p) => p.precio, -1, (n) => pesos(n)], ["Cámara principal", (p, f) => cifra(f.Cámaras?.Principal), 1, (n) => `${n} MP`], ["Batería", (p, f) => (/mAh/.test(f.Batería?.Capacidad) ? cifra(f.Batería.Capacidad) : 0), 1, (n) => `${String(n).replace(/\B(?=(\d{3})+$)/g, ".")} mAh`], ["Video sin parar", (p, f) => cifra(f.Batería?.["Reproducción de video"]), 1, (n) => `${n} horas`], ["Carga rápida", (p, f) => (/^Hasta \d+ W/.test(f.Batería?.["Carga rápida"]) ? watts(f.Batería["Carga rápida"]) : 0), 1, (n) => `${n} W`], ["Brillo", (p, f) => cifra(f.Pantalla?.Brillo), 1, (n) => `${String(n).replace(/\B(?=(\d{3})+$)/g, ".")} nits`], ["Peso", (p, f) => cifra(f.Diseño?.Peso), -1, (n) => `${String(n).replace(".", ",")} g`]];
  const lado = (p, clase) => `<a class="duelo__equipo ${clase}" href="${r}producto/${p.id}.html"><img src="${r}${suelta(p)}" alt="" width="800" height="800" loading="lazy"><strong>${e(p.nombre)}</strong></a>`;
  const ronda = ([a, b], i) => {
    const filas = DATOS.map(([t, saca, mejor, ver]) => { const x = saca(a, FICHAS[a.id]), y = saca(b, FICHAS[b.id]); return x && y ? { t, x, y, ver, gana: x === y ? 0 : (x > y) === (mejor > 0) ? 1 : 2 } : null; }).filter(Boolean).slice(0, 5);
    const barra = (n, max, gana, clase) => `<span class="duelo__barra ${clase}${gana ? " gana" : ""}" style="--v:${(n / max).toFixed(3)}"></span>`;
    return `<div class="duelo__ronda" data-ronda="${i}"${i ? " hidden" : ""}>${lado(a, "uno")}<dl>${filas.map(({ t, x, y, ver, gana }) => { const m = Math.max(x, y); return `<div><dt>${t}</dt><dd class="uno${gana === 1 ? " gana" : ""}">${ver(x)}${barra(x, m, gana === 1, "uno")}</dd><dd class="dos${gana === 2 ? " gana" : ""}">${ver(y)}${barra(y, m, gana === 2, "dos")}</dd></div>`; }).join("")}</dl>${lado(b, "dos")}<a class="boton" href="${r}comparar.html?equipos=${a.id},${b.id}">Ver comparación completa</a></div>`;
  };
  return `<section class="duelo" id="duelo" aria-labelledby="dueloTitulo"><div class="ancho"><h2 id="dueloTitulo">Duelo de celulares</h2><p>En azul, el que gana en cada dato. <a href="${r}comparar.html">Arma tu propio duelo</a></p><div class="duelo__elige" role="group" aria-label="Duelos">${listos.map(([a, b], i) => `<button type="button" aria-pressed="${!i}" data-duelo="${i}">${e(a.nombre)} y ${e(b.nombre)}</button>`).join("")}</div>${listos.map(ronda).join("")}</div></section>`;
};

const bloques = (r) => ({
  raiz: r,
  marcas: cintaMarcas(r),
  cotizar: leer("paginas/_cotizar.html"),
  preguntas: leer("paginas/_preguntas.html"),
  despiece: leer("paginas/_despiece.html"),
  consejos: leer("paginas/_consejos.html"),
  rotulo: leer("paginas/_rotulo.html").trim(),
  tablets: `<ul class="rejilla rejilla--mural">${de("tablet").filter((p) => !p.sinFoto).slice(0, 5).map((p, i) => ficha(p, r, i ? "(max-width: 700px) 78vw, 300px" : "(max-width: 700px) 78vw, 630px")).join("")}</ul>`,
  categorias: `<nav class="ancho categorias" aria-label="Categorías">
  <a class="categoria categoria--celulares" href="${r}tienda.html?tipo=celular"><strong>Celulares</strong><span>${desde("celular")}</span><img src="${r}img/categorias/celulares.webp" alt="" width="960" height="912" loading="lazy"></a>
  <a class="categoria categoria--tablets" href="${r}tienda.html?tipo=tablet"><strong>Tablets</strong><span>${desde("tablet")}</span><img src="${r}img/categorias/tablets.webp" alt="" width="800" height="540" loading="lazy"></a>
  <a class="categoria categoria--relojes" href="${r}tienda.html?tipo=reloj"><strong>Relojes</strong><span>${desde("reloj")}</span><img src="${r}img/categorias/relojes.webp" alt="" width="640" height="545" loading="lazy"></a>
  <a class="categoria categoria--audifonos" href="${r}tienda.html?tipo=audifono"><strong>Audífonos</strong><span>${desde("audifono")}</span><img src="${r}img/categorias/audifonos.webp" alt="" width="630" height="640" loading="lazy"></a>
  <a class="categoria categoria--reparar" href="${r}reparaciones.html"><strong>Reparaciones</strong><span>Cotiza o agenda tu cita</span><img src="${r}img/categorias/reparar.webp" alt="" width="1100" height="733" loading="lazy"></a>
</nav>`,
  vitrina: EN_VITRINA.map((p, i) => `<li class="lamina" style="--h:${TONOS[p.id][0]};--s:${TONOS[p.id][1]}%">
    <div class="lamina__texto"><h3>${e(p.nombre)}</h3><p>${e(resumen(p))}</p><p class="lamina__precio">${precio(p)}</p><a class="boton boton--claro" href="${r}producto/${p.id}.html" aria-label="Ver celular ${e(p.nombre)}">Ver celular</a></div>
    <div class="lamina__foto"><img src="${r}${suelta(p)}" srcset="${r}img/productos/${p.id}-tp.webp 480w, ${r}${suelta(p)} 900w" sizes="(max-width: 700px) 270px, 440px" alt="" width="800" height="800" loading="lazy"></div></li>`).join(""),
  relojero: (() => {
    const l = ["apple-watch-ultra-3", "galaxy-watch-ultra-2025", "xiaomi-watch-s5", "galaxy-watch-8-classic", "apple-watch-series-12", "redmi-watch-6-lite", "xiaomi-smart-band-11"].map((id) => productos.find((p) => p.id === id)).filter((p) => p && p.disponible);
    return `<div class="relojero__vista" aria-hidden="true">${l.map((p, i) => `<img${i ? "" : ' class="puesto"'} src="${r}${suelta(p)}" alt="" width="700" height="800" loading="lazy">`).join("")}</div><ul class="relojero__lista">${l.map((p, i) => `<li><a${i ? "" : ' class="puesto"'} href="${r}producto/${p.id}.html"><strong>${e(p.nombre)}</strong>${precio(p)}</a></li>`).join("")}</ul>`;
  })(),
  combo: (() => {
    const cels = de("celular").filter((p) => p.disponible).slice(0, 5), extras = ["redmi-watch-6-active", "xiaomi-buds-8", "xiaomi-smart-band-11", "cubo-20w-apple"].map((id) => productos.find((p) => p.id === id && p.disponible)).filter(Boolean);
    const una = (p) => p.versiones.find((v) => v.disponible);
    if (!cels.length || !extras.length) return "";
    return `<form class="ancho seccion combo" id="combo">
  <div class="combo__vista"><img id="comboFoto" src="${r}${suelta(cels[0])}" alt="" width="800" height="800" loading="lazy"><div class="combo__extras" id="comboExtras" aria-hidden="true"></div></div>
  <div class="combo__datos"><h2>Arma tu combo</h2>
    <fieldset><legend>Celular</legend><div class="opciones">${cels.map((p, i) => `<label class="opcion"><input type="radio" name="celular" value="${una(p).id}"${i ? "" : " checked"}><span>${e(p.nombre)}</span></label>`).join("")}</div><p class="ayuda" id="comboVersion"></p></fieldset>
    <fieldset><legend>Agrégale</legend>${extras.map((p, i) => `<label class="combo__extra"><img src="${r}${chica(p.fotos[0])}" alt="" width="60" height="60" loading="lazy"><strong>${e(p.nombre)}</strong><span class="precio">${pesos(una(p).precio)}</span><input type="checkbox" role="switch" name="extra" value="${una(p).id}"${i < 2 ? " checked" : ""}></label>`).join("")}</fieldset>
    <div class="combo__total"><output id="comboTotal" aria-live="polite"></output><button class="boton">Agregar combo al carrito</button></div>
  </div></form>`;
  })(),
  audifonos: desde("audifono"),
  horario: horarioLineas.map((t) => `<p>${t}</p>`).join(""),
  horarioFrase: horarioLineas.map((t, i) => (i ? t[0].toLowerCase() + t.slice(1) : t)).join("; ") + ".",
  visita: `<section class="ancho visita" aria-labelledby="visitaTitulo">
  <div class="visita__datos"><h2 id="visitaTitulo">Visítanos en la Calle 13</h2><p class="abierto" data-abierto></p><p class="visita__lugar">${e(tienda.direccion)}<br>${e(tienda.ciudad)}</p><div class="acciones"><a class="boton boton--claro" href="${e(tienda.mapa)}" rel="noopener">Cómo llegar</a><a class="boton boton--borde" href="${r}reparaciones.html#agendar">Agendar cita</a></div></div>
  <ul class="semana" data-semana aria-label="Horario de atención">${SEMANA.map((d) => { const h = tienda.horario[d]; return `<li data-dia="${d}"><span>${DIAS[d]}</span><i${h ? ` style="--a:${(h[0] - 8) / 12};--b:${(h[1] - 8) / 12}"` : ""}></i><span>${h ? `${hora12(h[0])} a ${hora12(h[1])}` : "Cerrado"}</span></li>`; }).join("")}</ul>
</section>`,
  accesorios: `<ul class="gira__pista" aria-label="Accesorios">${(() => { const [a, b] = ACCESORIOS.map((t) => de(t).filter((p) => !p.sinFoto && p.disponible)); return a.flatMap((p, i) => [p, b[i]]).filter(Boolean).slice(0, 16); })().map((p) => ficha(p, r)).join("")}</ul>`,
  patinetas: de("patineta").filter((p) => p.forma === "patineta").sort((a, b) => a.precio - b.precio).map((p) => `<li class="patin"><a href="${r}producto/${p.id}.html"><img src="${r}${suelta(p)}" alt="" width="850" height="900" loading="lazy"><h3>${e(p.nombre.replace(/^Xiaomi Electric /, ""))}</h3>${precio(p)}</a></li>`).join(""),
  fraseTodo: FRASES[""],
  fichasTipo: BARRA.map(([k, c, t, p]) => `<button type="button" aria-pressed="${!k}" data-tipo="${k}" data-titulo="${t}" data-frase="${e(FRASES[k])}">${dibujo(p, r)}<span>${c}</span></button>`).join(""),
  rasgos: Object.entries(RASGOS).map(([k, [t]]) => `<button type="button" aria-pressed="false" data-rasgo="${k}">${t}</button>`).join(""),
  duelo: duelos(r),
  buscados: `<ul class="rejilla rejilla--deslizar">${["celular", "audifono", "reloj", "cargador"].map((t) => de(t).find((p) => p.disponible && !p.sinFoto && p.precio < 1100000)).map((p) => ficha(p, r)).join("")}</ul>`,
  surtido: [["celular", "celulares"], ["tablet", "tablets"], ["reloj", "relojes"], ["audifono", "audífonos", "audifono-cable"], ["cargador", "cargadores, cables y baterías"], ["patineta", "patinetas y accesorios"]].map(([t, nombre, y]) => { const l = [...de(t), ...(y ? de(y) : [])].filter((p) => p.disponible); return `<li><a href="${r}tienda.html?tipo=${t}"><img src="${r}${chica(l.find((x) => !x.sinFoto).fotos[0])}" alt="" width="500" height="500" loading="lazy"><strong>${l.length}</strong><span>${nombre}</span></a></li>`; }).join(""),
  coloresBarra: FAMILIAS.map(([f, x], i) => [f, x, deFamilia(f), i]).filter(([, , l]) => l.length > 3).map(([f, x, l]) => `<button type="button" aria-pressed="${f === "Morados"}" data-familia="${f}" aria-label="${f}" data-tinte="${x}" style="--n:${Math.max(9, Math.round(Math.sqrt(l.length) * 5))}"><span aria-hidden="true">${[...l].sort((a, b) => b.h[2] - a.h[2]).slice(0, 26).map((t) => `<i style="background:${t.x}"></i>`).join("")}</span><b>${f}</b><small>${l.length}</small></button>`).join(""),
  // Primera pregunta de elegir.html ya escrita, para que salga sin esperar los datos. Los rangos son los de PRECIOS en js/elegir.js
  elegirInicio: (() => {
    const l = productos.filter((p) => p.tipo === "celular" && comparable(p) && !/^(nokia|alcatel)/i.test(p.nombre));
    return `<h2 tabindex="-1">¿Cuánto quieres gastar?</h2><p class="elegir__quedan">Empezamos con ${l.length} celulares</p><div class="elegir__opciones lista">${[["Hasta $ 500.000", 0, 5e5], ["De $ 500.000 a $ 1.000.000", 5e5, 1e6], ["De 1 a 2 millones", 1e6, 2e6], ["De 2 a 4 millones", 2e6, 4e6], ["Más de 4 millones", 4e6, 1e9]].map(([t, a, b], i) => `<button type="button" data-v="${i}"><b>${l.filter((p) => p.precio > a && p.precio <= b).length}</b><span>${t}</span></button>`).join("")}</div>`;
  })(),
  arreglos: arreglos(r),
  guias: tarjetasGuia(r),
  catalogo: `<ul class="rejilla" id="catalogo">${ordenados.map((p) => ficha(p, r)).join("")}</ul>`,
  fichasMarca: `<button type="button" aria-pressed="true" data-marca="">Todas</button>` + (() => { const n = {}; productos.forEach((p) => (n[p.marca] = (n[p.marca] || 0) + 1)); return Object.keys(n).sort((a, b) => n[b] - n[a]); })().map((m) => `<button type="button" aria-pressed="false" data-marca="${e(m)}"${LOGOS[m] ? ` aria-label="${e(m)}"` : ""}>${LOGOS[m] ? `<img src="${r}img/marcas/${slug(m)}.svg" alt="" ${medidas(m, 16)}>` : e(m)}</button>`).join(""),
  envio: !tienda.envios.activos ? "Por ahora entregamos solo en la tienda." : tienda.envios.costo === 0 ? "El envío es gratis." : tienda.envios.costo ? `El envío cuesta ${pesos(tienda.envios.costo)}.` : "El costo depende de la ciudad. Te lo confirmamos antes de que pagues.",
  empresa: [tienda.razonSocial && `Nombre: ${e(tienda.razonSocial)}`, tienda.nit && `NIT: ${e(tienda.nit)}`, tienda.direccion && `Dirección: ${e([tienda.direccion, tienda.ciudad].filter(Boolean).join(", "))}`, tienda.correo && `Correo: ${e(tienda.correo)}`].filter(Boolean).map((t) => `<li>${t}</li>`).join(""),
});
const guardadas = {};
const piezas = (r) => (guardadas[r] ??= bloques(r));
const rellenar = (t, datos) => {
  for (let i = 0; i < 3; i++) t = t.replace(/\{\{(\w+)\}\}/g, (_, k) => { if (!(k in datos)) throw new Error(`No existe el bloque {{${k}}}`); return datos[k]; });
  return t;
};

const PIEZAS = [["Pantalla", "Pantalla", "pantalla"], ["Batería", "Batería", "bateria"], ["Puerto de carga", "Puerto de carga", "puerto"], ["Cámara", "Cámara", "camara"], ["Tapa trasera", "Tapa trasera", "tapa"], ["No enciende o va lento", "Placa o software", "placa"]];
const flecha = '<svg class="menu__flecha" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
const menu = (r) => {
  const enlaces = (t, l) => `<div class="submenu__lista"><h3>${t}</h3><ul>${l.map(([x, h]) => `<li><a href="${r}${h}">${x}</a></li>`).join("")}</ul></div>`;
  const vitrina = (l) => `<ul class="submenu__vitrina">${l.map((p) => `<li><a href="${r}producto/${p.id}.html"><img src="${r}${chica(p.fotos[0])}" alt="" width="500" height="500" loading="lazy"><span><strong>${e(p.nombre)}</strong>${precio(p)}</span></a></li>`).join("")}</ul>`;
  const entrada = (titulo, texto, boton, h, otro) => `<div class="submenu__entrada"><p class="submenu__titulo">${titulo}</p><p>${texto}</p><a class="boton" href="${r}${h}">${boton}</a>${otro ? `<a class="enlace" href="${r}${otro[1]}">${otro[0]}</a>` : ""}</div>`;
  const marcas = (tipo) => {
    const cuenta = {};
    for (const p of de(tipo)) cuenta[p.marca] = (cuenta[p.marca] || 0) + 1;
    return `<div class="submenu__marcas"><h3>Marcas</h3><ul>${Object.keys(cuenta).sort((a, b) => cuenta[b] - cuenta[a]).slice(0, 12).map((m) => `<li><a href="${r}tienda.html?tipo=${tipo}&marca=${encodeURIComponent(m)}"${LOGOS[m] ? ` aria-label="${e(m)}"` : ""}>${LOGOS[m] ? `<img src="${r}img/marcas/${slug(m)}.svg" alt="" ${medidas(m, 17)} loading="lazy">` : e(m)}</a></li>`).join("")}</ul></div>`;
  };
  const seccion = (tipo, titulo, todos) => [titulo, desde(tipo), mini(de(tipo)[0]), entrada(titulo, `${de(tipo).length} modelos. ${desde(tipo)}.`, todos, `tienda.html?tipo=${tipo}`, tipo === "celular" ? ["Ayúdame a elegir", "elegir.html"] : null) + marcas(tipo) + vitrina(de(tipo).slice(0, 3))];
  const secciones = [
    seccion("celular", "Celulares", "Ver todos"),
    seccion("tablet", "Tablets", "Ver todas"),
    seccion("reloj", "Relojes", "Ver todos"),
    seccion("audifono", "Audífonos", "Ver todos"),
    ["Accesorios", desde("cargador"), chica(de("cargador")[0].fotos[0]), entrada("Accesorios", "Cargadores, cables, baterías portátiles y rastreadores.", "Ver cargadores", "tienda.html?tipo=cargador") + enlaces("Categorías", ["cargadores", "cables", "baterias", "rastreadores", "ipad", "con-cable", "otros"].map((k) => [FORMAS[k][1], `tienda.html?tipo=${k}`])) + vitrina([de("cargador")[0], de("apple")[0], de("cargador")[1]])],
    ["Patinetas", desde("patineta"), mini(de("patineta")[0]), entrada("Patinetas", `Eléctricas, de Xiaomi. Desde ${pesos(Math.min(...de("patineta").filter((p) => p.forma === "patineta").map((p) => p.precio)))}.`, "Ver patinetas", "tienda.html?tipo=patineta") + vitrina(de("patineta").filter((p) => p.forma === "patineta").slice(0, 4))],
    ["Reparaciones", "Cotiza o agenda", "img/piezas/pantalla-m.webp", entrada("Reparaciones", "Te decimos el precio y tú decides. El diagnóstico no tiene costo.", "Cotizar reparación", "reparaciones.html#cotizador") + `<div class="submenu__piezas"><h3>¿Qué le falla?</h3><ul>${PIEZAS.map(([x, f, i]) => `<li><a href="${r}reparar/${reparaciones.find((y) => y.falla === f).id}.html"><img src="${r}img/piezas/${i}-m.webp" alt="" width="64" height="64" loading="lazy">${x}</a></li>`).join("")}</ul></div>` + enlaces("Taller", [["Agendar una cita", "reparaciones.html#agendar"], ["Garantía", "garantia.html"]])],
    ["Ayuda", "", "", enlaces("Tu compra", [["Envíos y entregas", "envios.html"], ["Cambios y devoluciones", "devoluciones.html"], ["Garantía", "garantia.html"], ["Preguntas frecuentes", "preguntas.html"]]) + enlaces("La tienda", [["Quiénes somos", "nosotros.html"], ["Contacto", "contacto.html"], ["¿Cuál me conviene?", "elegir.html"], ["Comparar equipos", "comparar.html"], ["Equipos guardados", "guardados.html"]]) + enlaces("Guías", guias.map((g) => [g.corto, `guia/${g.id}.html`])) + enlaces("Políticas", [["Tratamiento de datos", "privacidad.html"], ["Términos y condiciones", "terminos.html"]]) + `<div class="submenu__lista submenu__horario"><h3>Horario</h3><p class="abierto" data-abierto></p>${horarioLineas.map((t) => `<p>${t}</p>`).join("")}</div>`],
  ];
  return `<ul class="ancho">${secciones.map(([t, d, f, c], i) => `<li><button type="button" class="menu__boton" aria-expanded="false" aria-controls="sub-${i}">${f ? `<img src="${r}${f}" alt="" width="56" height="56" loading="lazy">` : ""}<span>${t}</span>${flecha}</button><div class="submenu" id="sub-${i}"><div class="submenu__fila ancho">${c}</div></div></li>`).join("")}</ul><div class="menu__pie"><p class="abierto" data-abierto></p><a class="boton" href="${r}reparaciones.html#cotizador">Cotizar reparación</a><a class="boton boton--linea" href="${r}tienda.html">Ver toda la tienda</a></div>`;
};
const huella = (f) => createHash("sha1").update(leer(f)).digest("hex").slice(0, 8);
const v = { css: huella("css/estilos.css"), sitio: huella("js/sitio.js") };

// Al recargar, la página siempre empieza arriba. Al volver atrás sí se conserva el lugar.
const ARRIBA = `(function(){var f=function(){};["pageswap","pagereveal"].forEach(function(x){addEventListener(x,function(e){var v=e.viewTransition;if(v){v.ready.catch(f);v.finished.catch(f);v.updateCallbackDone.catch(f)}})});var n=performance.getEntriesByType("navigation")[0];if(!n||n.type!=="reload")return;history.scrollRestoration="manual";if(location.hash)history.replaceState(null,"",location.pathname+location.search);var t=0,q=function(){t=1},s=function(){if(!t)scrollTo(0,0)};["wheel","touchstart","keydown","pointerdown"].forEach(function(x){addEventListener(x,q,{once:true,passive:true})});document.addEventListener("DOMContentLoaded",s);addEventListener("load",function(){s();requestAnimationFrame(function(){s();setTimeout(function(){s();history.scrollRestoration="auto"},120)})})})()`;
const pagina = ({ ruta, titulo, descripcion, cuerpo, r = "", clase = "", indexar = true, extra = "", imagen = "img/og-image.jpg", guiones = [], id = "" }) => {
  const actual = ruta.replace(/^index\.html$/, "");
  return `<!DOCTYPE html>
<html lang="es-CO">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(titulo)}</title>
<script>${ARRIBA}</script>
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
<link rel="preload" as="font" type="font/woff2" href="${r}fuentes/saira.woff2" crossorigin>
<link rel="stylesheet" href="${r}css/estilos.css?v=${v.css}">
${extra}</head>
<body${clase ? ` class="${clase}"` : ""} data-raiz="${r}"${id ? ` data-producto="${id}"` : ""}>
${leer("paginas/_letras.svg")}
<a href="#contenido" class="saltar">Saltar al contenido</a>
<header class="cabecera" id="cabecera">
  <div class="ancho cabecera__fila">
    <a href="${r}index.html" class="nombre" aria-label="${e(tienda.nombre)}, inicio"><img src="${r}img/logo/emblema-s.webp" alt="" width="160" height="143"><svg class="nombre__letras" viewBox="0 0 1372 198" aria-hidden="true"><use href="#letras-1"/><use href="#letras-2" class="nombre__azul"/></svg></a>
    <button type="button" class="buscar" data-buscar>${icono('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>')}<span>Busca un celular, un cargador o una reparación</span></button>
    <div class="cabecera__acciones">
      <a href="${r}reparaciones.html#cotizador" class="cabecera__reparar">Reparar mi equipo</a>
      <button type="button" class="icono icono--buscar" data-buscar aria-label="Buscar">${icono('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>')}</button>
      <a href="${r}guardados.html" class="icono icono--guardados" id="guardadosBoton" aria-label="Equipos guardados" hidden>${icono('<path d="M12 20.2 4.6 12.9a4.7 4.7 0 0 1 6.6-6.7l.8.8.8-.8a4.7 4.7 0 0 1 6.6 6.7L12 20.2Z"/>')}</a>
      <a href="${r}carrito.html" class="icono" id="carritoBoton">${icono('<path d="M5 8h14l1 12.5H4L5 8Z"/><path d="M8.5 10.5V7a3.5 3.5 0 0 1 7 0v3.5"/>')}<span id="carritoCuenta"></span></a>
      <button type="button" class="icono icono--menu" id="menuBoton" aria-expanded="false" aria-controls="menu" aria-label="Menú"><i></i><i></i></button>
    </div>
  </div>
  <nav class="menu" id="menu" aria-label="Principal">${menu(r)}</nav>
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
      ${tienda.horarioConfirmado ? `<div class="pie__horario"><p class="abierto" data-abierto></p>${horarioLineas.map((t) => `<p>${t}</p>`).join("")}</div>` : ""}
      ${[["Instagram", tienda.instagram], ["Facebook", tienda.facebook]].filter(([, u]) => /^https:\/\//.test(u)).map(([n, u]) => `<a href="${e(u)}" rel="noopener">${n}</a>`).join("")}
    </div>
    <nav aria-label="Comprar"><h2>Comprar</h2><a href="${r}elegir.html">¿Qué celular me conviene?</a>${presupuestos.map((x) => `<a href="${r}celulares/${x.id}.html">${e(x.titulo.replace("Celulares por m", "Por m"))}</a>`).join("")}<a href="${r}tienda.html?tipo=celular">Celulares</a><a href="${r}tienda.html?tipo=tablet">Tablets</a><a href="${r}tienda.html?tipo=reloj">Relojes</a><a href="${r}tienda.html?tipo=audifono">Audífonos</a><a href="${r}tienda.html?tipo=cargador">Cargadores y cables</a><a href="${r}tienda.html?tipo=patineta">Patinetas</a></nav>
    <nav aria-label="Marcas"><h2>Marcas</h2>${MARCAS.slice(0, 8).map((m) => `<a href="${r}marca/${slug(m)}.html">${e(m)}</a>`).join("")}</nav>
    <nav aria-label="Reparar"><h2>Reparar</h2>${reparaciones.map((x) => `<a href="${r}reparar/${x.id}.html">${e(x.nombre)}</a>`).join("")}<a href="${r}reparaciones.html#cotizador">Cotizar</a><a href="${r}reparaciones.html#agendar">Agendar cita</a><a href="${r}garantia.html">Garantía</a></nav>
    <nav aria-label="Empresa"><h2>Empresa</h2><a href="${r}nosotros.html">Quiénes somos</a><a href="${r}guias.html">Guías para comprar</a><a href="${r}contacto.html">Contacto</a><a href="${r}preguntas.html">Preguntas frecuentes</a></nav>
    <nav aria-label="Políticas"><h2>Políticas</h2><a href="${r}envios.html">Envíos y entregas</a><a href="${r}devoluciones.html">Cambios y devoluciones</a><a href="${r}privacidad.html">Tratamiento de datos</a><a href="${r}terminos.html">Términos y condiciones</a></nav>
  </div>
  <div class="ancho pie__legal"><p>© ${new Date().getFullYear()} ${e(tienda.razonSocial || tienda.nombre)}${tienda.nit ? `, NIT ${e(tienda.nit)}` : ""}</p><a href="https://www.sic.gov.co" rel="noopener">Superintendencia de Industria y Comercio</a></div>
</footer>
<dialog class="buscador" id="buscador" aria-label="Buscar en la tienda"></dialog>
<dialog class="cajon" id="cajon" aria-labelledby="cajonTitulo"></dialog>
${tienda.whatsapp ? `<button type="button" class="flota" data-wa="${id ? `Hola Tecnology Glass, tengo una pregunta sobre ${e(titulo.split(" | ")[0])}.` : "Hola Tecnology Glass, tengo una pregunta."}" aria-label="Escribir por WhatsApp"><svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.47-2.4-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.53.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.91-2.21-.24-.58-.49-.5-.67-.51l-.57-.01c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.42.25-.7.25-1.29.18-1.41-.07-.13-.27-.2-.57-.35m-5.42 7.4h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88a9.82 9.82 0 0 1 6.99 2.9 9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.8 11.8 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.69 1.45h.01c6.55 0 11.89-5.34 11.89-11.89a11.8 11.8 0 0 0-3.48-8.41Z"/></svg></button>` : ""}
<div class="aviso" id="aviso" role="status" aria-live="polite"></div>
<script src="${r}js/datos.js?v=${v.datos}"></script>
<script src="${r}js/sitio.js?v=${v.sitio}"></script>
${[...new Set(["circuito.js", ...guiones])].map((g) => `<script src="${r}js/${g}?v=${huella(`js/${g}`)}"></script>`).join("\n")}
</body>
</html>
`;
};

/* ---------- Ficha técnica: datos/fichas.json ---------- */
const fichaTecnica = (p) => {
  const f = FICHAS[p.id] || {}, dicho = JSON.stringify(f).toLowerCase();
  const sueltos = (p.versiones.length === 1 ? p.versiones[0].nombre : "").split(", ").filter((x) => x && !/^\d+ [GT]B( de RAM)?$|^[45]G$|^Wi-Fi$/.test(x) && !dicho.includes(x.toLowerCase()));
  return { General: { Marca: p.marca, Modelo: p.nombre, Categoría: FORMAS[p.formas.at(-1)][1], ...(COLORES[p.id] && { Colores: COLORES[p.id].map(([n], i) => (i ? n[0].toLowerCase() + n.slice(1) : n)).join(", ") }), ...(sueltos.length && { Detalles: sueltos.join(", ") }), ...(p.origen && { Origen: p.origen }) }, ...f };
};
const TRAZO = {
  pantalla: '<rect x="6" y="2.5" width="12" height="19" rx="2.6"/><path d="M10.5 18.5h3"/>', camara: '<path d="M4 8h3.2l1.6-2.5h6.4L16.8 8H20a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 20 19H4a1.5 1.5 0 0 1-1.5-1.5v-8A1.5 1.5 0 0 1 4 8Z"/><circle cx="12" cy="13" r="3.4"/>',
  bateria: '<rect x="2.5" y="7" width="16.5" height="10" rx="2.4"/><path d="M21.7 10.5v3M6 10.2v3.6M9.5 10.2v3.6"/>', chip: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9.5 2.8V6M14.5 2.8V6M9.5 18v3.2M14.5 18v3.2M2.8 9.5H6M2.8 14.5H6M18 9.5h3.2M18 14.5h3.2"/>',
  red: '<path d="M4 20v-4M9.3 20v-7M14.6 20V9M20 20V4"/>', escudo: '<path d="M12 3 5 5.8v5.4c0 4.4 2.9 7.8 7 9.8 4.1-2 7-5.4 7-9.8V5.8L12 3Z"/><path d="m9 11.8 2.2 2.2 4-4.2"/>',
  rayo: '<path d="M13 2.8 5.5 13.5H11l-1 7.7 7.8-11H12l1-7.4Z"/>', onda: '<path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4"/>', regla: '<rect x="2.5" y="8" width="19" height="8" rx="1.6"/><path d="M7 8v3M11 8v4M15 8v3M19 8v2.5"/>', veloz: '<path d="M4.2 17.5a8.8 8.8 0 1 1 15.6 0M12 14l4-4.5"/>', pin: '<path d="M12 21.2s7-6.1 7-11.6a7 7 0 0 0-14 0c0 5.5 7 11.6 7 11.6Z"/><circle cx="12" cy="9.6" r="2.4"/>', cable: '<path d="M8 3v5M16 3v5M6 8h12v4a6 6 0 0 1-12 0V8ZM12 18v3"/>',
};
// Los datos que la gente pregunta primero, según lo que sea
const lasClaves = (p) => {
  const f = FICHAS[p.id] || {}, d = (g, ...k) => k.map((x) => f[g]?.[x]).find(Boolean), corto = (t, n = 34) => (t && t.length > n ? t.split(/[,;]| \+ | con | en | y /)[0] : t);
  const mp = d("Cámaras", "Principal")?.match(/[\d,]+ MP/)?.[0], hz = d("Pantalla", "Frecuencia")?.match(/\d+ Hz/)?.[0], t = d("Pantalla", "Tamaño");
  const l = {
    celular: [["Pantalla", t && t + (hz ? `, ${hz}` : ""), "pantalla"], ["Cámara principal", mp, "camara"], ["Batería", d("Batería", "Capacidad", "Reproducción de video"), "bateria"], ["Procesador", d("Rendimiento", "Procesador") || d("Funciones", "Procesador"), "chip"], ["Red", corto(d("Conectividad", "Red")), "red"], ["Resistencia", corto(d("Diseño", "Resistencia"), 22), "escudo"]],
    reloj: [["Pantalla", t || d("Pantalla", "Tipo"), "pantalla"], ["Batería", d("Batería", "Uso normal", "Uso", "Autonomía", "Duración", "Reloj", "Capacidad"), "bateria"], ["Resistencia al agua", d("Diseño", "Resistencia"), "escudo"], ["Ubicación", d("Conectividad", "Ubicación", "GPS") && "Con GPS", "pin"]],
    audifono: [["Cancelación de ruido", d("Sonido", "Cancelación de ruido"), "onda"], ["Con una carga", d("Batería", "Con una carga", "Música"), "bateria"], ["Con el estuche", d("Batería", "Con el estuche"), "rayo"], ["Bluetooth", d("Conectividad", "Bluetooth")?.replace("Bluetooth ", ""), "red"], ["Resistencia", d("Diseño", "Resistencia"), "escudo"]],
    patineta: [["Velocidad máxima", d("Rendimiento", "Velocidad máxima"), "veloz"], ["Autonomía", d("Rendimiento", "Autonomía"), "bateria"], ["Motor", d("Rendimiento", "Motor"), "rayo"], ["Carga máxima", d("Uso", "Carga máxima"), "regla"], ["Peso", d("Diseño", "Peso"), "regla"], ["Resistencia al agua", d("Seguridad", "Resistencia al agua"), "escudo"]],
    cargador: [["Potencia", d("Carga", "Potencia", "Potencia máxima") || d("Batería", "Potencia") || d("Cable", "Potencia"), "rayo"], ["Puertos", d("Carga", "Puertos", "Puerto"), "cable"], ["Capacidad", d("Batería", "Capacidad"), "bateria"], ["Conectores", d("Cable", "Conectores"), "cable"], ["Largo", d("Cable", "Largo"), "regla"]],
  };
  l.tablet = l.celular.map(([k, x, i]) => (k === "Red" ? ["Memoria", d("Rendimiento", "Almacenamiento"), "red"] : [k, x, i]));
  return (l[p.tipo] || []).map(([k, x, i]) => [k, corto(x), TRAZO[i]]).filter(([, x]) => x).slice(0, 6);
};

/* ---------- Complétalo: lo que de verdad le sirve a cada equipo ---------- */
const BATERIA = "bateria-portatil-33w-20-000-mah-xiaomi";
const JUNTO = {
  Apple: ["cubo-40w-apple", "airpods-4", "bateria-portatil-5-000-mah-xiaomi"], Samsung: ["cargador-45w-completo-samsung", "galaxy-buds-core", BATERIA],
  Xiaomi: ["cargador-100w-completo-xiaomi", "xiaomi-buds-8-lite", "redmi-watch-6-active"], POCO: ["cargador-100w-completo-xiaomi", "xiaomi-buds-8-lite", "redmi-watch-6-active"],
  Honor: ["cargador-45w-completo-xiaomi", "honor-earbuds-clip", BATERIA], otros: ["cargador-45w-completo-xiaomi", "xiaomi-buds-6-play", BATERIA],
};
const complementos = (p) => {
  const l = p.tipo === "patineta" ? (p.forma === "patineta" ? ["guantes-para-patineta-xiaomi", "bolso-impermeable-para-patineta-xiaomi", .../ultra|max/.test(p.id) ? ["cargador-rapido-para-scooter-6-ultra-y-6-max-xiaomi"] : []] : [])
    : p.tipo === "reloj" && p.marca === "Apple" ? ["cable-para-apple-watch", "airpods-4"]
      : ["celular", "tablet"].includes(p.tipo) && p.forma !== "teclas" ? JUNTO[p.marca] || JUNTO.otros : [];
  return l.map((id) => productos.find((x) => x.id === id && x.disponible && x.versiones.length === 1 && x !== p && !x.sinFoto)).filter(Boolean);
};

/* ---------- Página de cada producto ---------- */
const producto = (p) => {
  const r = "../", cerca = (l) => l.filter((x) => x !== p && !x.sinFoto && x.disponible).sort((a, b) => Math.abs(a.precio - p.precio) - Math.abs(b.precio - p.precio));
  const parecidos = [...cerca(de(p.tipo)), ...cerca(de("audifono"))].filter((x, i, l) => l.indexOf(x) === i).slice(0, 4), delTipo = cerca(de(p.tipo)).length >= 4;
  const primera = p.versiones.find((v) => v.disponible) || p.versiones[0];
  const opciones = p.versiones.length > 1 ? `<fieldset><legend>Versión</legend><div class="versiones">${p.versiones.map((v) => `<label class="version"><input type="radio" name="version" value="${v.id}" data-precio="${v.precio}"${v === primera ? " checked" : ""}${v.disponible ? "" : " disabled"}><span>${e(v.nombre)}</span><span>${v.disponible ? pesos(v.precio) : "Agotada"}</span></label>`).join("")}</div></fieldset>` : "";
  const tonos = COLORES[p.id], paleta = tonos ? `<fieldset class="colores"><legend>Color: <span id="colorNombre">${e(tonos[0][0])}</span></legend><div>${tonos.map(([n, c, k], i) => `<label class="color" title="${e(n)}"><input type="radio" name="color" data-tono="${c}" value="${e(n)}"${k ? ` data-foto="${k}"` : ""}${i ? "" : " checked"}><span style="background:${c}"></span><span class="oculto">${e(n)}</span></label>`).join("")}</div></fieldset>` : "";
  const tecnica = fichaTecnica(p), claves = lasClaves(p), rival = comparable(p) && cerca(de(p.tipo)).find(comparable);
  const cuerpo = `
${barraCategorias(p, r)}
<div class="ancho">
  <nav class="migas" aria-label="Ruta"><a href="${r}tienda.html">Tienda</a><a href="${r}tienda.html?tipo=${p.formas.at(-1)}">${FORMAS[p.formas.at(-1)][1]}</a>${MARCAS.includes(p.marca) ? `<a href="${r}marca/${slug(p.marca)}.html">${e(p.marca)}</a>` : ""}<span aria-current="page">${e(p.nombre)}</span></nav>
  <div class="producto">
    <div class="galeria" id="galeria"${tonos ? ` style="--tono:${tonos[0][1]}"` : ""}>
      <div class="galeria__marco">${p.sinFoto || DE_REFERENCIA.has(p.id) ? `<span class="galeria__nota">${p.sinFoto ? "Dibujo" : "Foto de referencia"}</span>` : ""}<div class="galeria__principal">${p.fotos.map((_, i) => foto(p, r, i, { grande: true, prioridad: !i, medidas: "(max-width: 900px) 100vw, 640px" }).replace("<img", `<img${i ? " hidden" : ""}`)).join("")}</div>${p.fotos.length > 1 ? `<button type="button" class="galeria__paso" data-foto="-1" aria-label="Foto anterior">${icono('<path d="m15 6-6 6 6 6"/>')}</button><button type="button" class="galeria__paso" data-foto="1" aria-label="Foto siguiente">${icono('<path d="m9 6 6 6-6 6"/>')}</button><span class="galeria__cuenta" aria-hidden="true">1 / ${p.fotos.length}</span>` : ""}</div>
      ${p.fotos.length > 1 ? `<div class="galeria__miniaturas">${p.fotos.map((f, i) => `<button type="button" aria-pressed="${!i}" aria-label="Ver foto ${i + 1}"><img src="${r}${chica(f)}" alt="" width="500" height="500" loading="lazy"></button>`).join("")}</div>` : ""}
    </div>
    <div class="producto__info">
      <h1>${e(p.nombre)}</h1>
      <p class="producto__resumen">${e(resumen(p))}</p>
      <p class="producto__precio" id="precio" aria-live="polite">${pesos(primera.precio)}</p>
      <div class="guardar"><button type="button" data-guardar="${p.id}" aria-pressed="false">${icono('<path d="M12 20.2 4.6 12.9a4.7 4.7 0 0 1 6.6-6.7l.8.8.8-.8a4.7 4.7 0 0 1 6.6 6.7L12 20.2Z"/>')}<span>Guardar</span></button><a href="${r}guardados.html" hidden>Ver guardados</a><button type="button" data-comparte>${icono('<path d="M12 15V3.5M8 7l4-4 4 4"/><path d="M6 11H5v9.5h14V11h-1"/>')}<span>Compartir</span></button></div>
      <form id="comprar" data-id="${primera.id}" novalidate>
        ${paleta}
        ${opciones}
        ${p.tipo === "celular" && p.versiones.some((v) => /eSIM/.test(v.nombre)) ? `<p class="nota-esim">${p.versiones.every((v) => /eSIM/.test(v.nombre)) ? "Solo funciona con eSIM." : "Las versiones que dicen eSIM no reciben tarjeta SIM."} <a href="${r}guia/esim-o-sim-fisica.html">Mira si tu línea sirve</a></p>` : ""}
        ${p.disponible ? `<div class="comprar__fila"><div class="cantidad"><button type="button" data-paso="-1" aria-label="Quitar uno">−</button><input type="number" name="cantidad" value="1" min="1" max="10" inputmode="numeric" aria-label="Cantidad"><button type="button" data-paso="1" aria-label="Agregar uno">+</button></div><button class="boton">Agregar al carrito</button></div>` : '<p class="agotado">Agotado por ahora.</p>'}
        <button type="button" class="enlace" data-wa="Hola Tecnology Glass, tengo una pregunta sobre ${e(p.nombre)}.">Preguntar por WhatsApp</button>
      </form>
      ${claves.length > 1 ? `<dl class="claves">${claves.map(([k, x, d]) => `<div>${icono(d)}<dt>${k}</dt><dd>${e(x)}</dd></div>`).join("")}</dl>
      <a class="enlace" href="#ficha">Ver la ficha técnica completa</a>` : ""}
      ${complementos(p).length > 1 ? `<div class="junto"><h2>Complétalo</h2><ul>${complementos(p).map((x) => `<li class="complemento"><a href="${x.id}.html"><img src="${r}${chica(x.fotos[0])}" alt="" width="64" height="64" loading="lazy"><span><strong>${e(x.nombre)}</strong>${precio(x)}</span></a><button type="button" data-mas-de="${x.id}" aria-label="Agregar ${e(x.nombre)} al carrito">${icono('<path d="M12 5v14M5 12h14"/>')}</button></li>`).join("")}</ul></div>` : ""}
      <details><summary>Entrega</summary><div><p>${tienda.envios.activos ? "Recógelo en la tienda o pídelo a domicilio." : "Recógelo en la tienda."} {{envio}} <a href="${r}envios.html">Envíos y entregas</a></p></div></details>
      <details><summary>Garantía y devoluciones</summary><div><p>Tiene garantía por defectos de fábrica. Si lo compras en línea, puedes devolverlo dentro de los 5 días hábiles siguientes a la entrega. <a href="${r}garantia.html">Garantía</a> y <a href="${r}devoluciones.html">devoluciones</a></p></div></details>
    </div>
  </div>
  ${p.disponible ? `<div class="barra-compra" id="barraCompra" aria-hidden="true"><div class="ancho"><img src="${r}${chica(p.fotos[0])}" alt="" width="52" height="52" loading="lazy"><p><strong>${e(p.nombre)}</strong><span class="precio" data-precio>${pesos(primera.precio)}</span></p><button type="button" class="boton" tabindex="-1">Agregar al carrito</button></div></div>` : ""}
  ${["celular", "tablet"].includes(p.tipo) && p.forma !== "teclas" ? escala(p, FICHAS[p.id], de(p.tipo).filter((x) => x.forma !== "teclas").map((x) => [x.id, FICHAS[x.id]]), COLORES[p.id]?.map((c) => c[1]), e) : frente(p, FICHAS[p.id], de(p.tipo).filter((x) => p.tipo === "reloj" || x.formas.at(-1) === p.formas.at(-1)).map((x) => [x.id, FICHAS[x.id]]), COLORES[p.id]?.map((c) => c[1]), r + p.fotos[0])}
  <section class="seccion tecnica" id="ficha"><div class="tecnica__titulo"><h2>Ficha técnica</h2>${rival ? `<a class="boton boton--linea" href="${r}comparar.html?equipos=${p.id},${rival.id}">Comparar con otro</a>` : ""}</div>
    <div class="tecnica__grupos">${Object.entries(tecnica).map(([g, l]) => `<div class="tecnica__grupo"><h3>${g}</h3><dl>${Object.entries(l).map(([k, x]) => `<div><dt>${e(k)}</dt><dd>${e(x)}</dd></div>`).join("")}</dl></div>`).join("")}</div>
    ${Object.values(FICHAS[p.id] || {}).reduce((n, l) => n + Object.keys(l).length, 0) > 4 ? `<p class="nota">Datos publicados por ${e(p.marca)}. Pueden cambiar según la versión.</p>` : ""}
  </section>
  <section class="seccion"><h2>${delTipo ? "Por un precio parecido" : "También te puede servir"}</h2><ul class="rejilla rejilla--deslizar">${parecidos.map((x) => ficha(x, r)).join("")}</ul></section>
  <section class="seccion seccion--pegada vistos" data-vistos hidden><h2>Lo que viste hace poco</h2><ul class="rejilla rejilla--deslizar"></ul></section>
</div>`;
  const descripcion = `${p.nombre}${resumen(p) ? `, ${resumen(p)}` : ""}. ${p.versiones.length > 1 ? "Desde" : "Precio:"} ${pesos(p.precio).replace("\u00a0", "")} en ${tienda.nombre}, ${tienda.ciudad || "Colombia"}.`;
  const ruta = [["Tienda", "tienda.html"], [FORMAS[p.formas.at(-1)][1], `tienda.html?tipo=${p.formas.at(-1)}`], ...(MARCAS.includes(p.marca) ? [[p.marca, `marca/${slug(p.marca)}.html`]] : []), [p.nombre, `producto/${p.id}.html`]];
  const ld = { "@context": "https://schema.org", "@type": "Product", name: p.nombre, description: descripcion, ...(!p.sinFoto && { image: p.fotos.map((f) => url + f) }), ...(p.marca && { brand: { "@type": "Brand", name: p.marca } }), ...(tonos && { color: tonos.map(([n]) => n).join(", ") }), ...(tienda.preciosConfirmados && { offers: { "@type": "AggregateOffer", lowPrice: p.precio, highPrice: Math.max(...p.versiones.map((v) => v.precio)), offerCount: p.versiones.length, priceCurrency: "COP", availability: `https://schema.org/${p.disponible ? "InStock" : "OutOfStock"}`, url: `${url}producto/${p.id}.html` } }) };
  return pagina({ id: p.id, ruta: `producto/${p.id}.html`, r, titulo: `${p.nombre} | ${tienda.nombre}`, descripcion, cuerpo: rellenar(cuerpo, piezas(r)), ...(!p.sinFoto && { imagen: p.fotos[0] }), guiones: ["producto.js"], extra: `<script type="application/ld+json">${JSON.stringify([ld, { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: ruta.map(([name, h], i) => ({ "@type": "ListItem", position: i + 1, name, item: url + h })) }]).replace(/</g, "\\u003c")}</script>\n` });
};

/* ---------- Una página por cada marca con al menos cuatro productos con foto ---------- */
const MARCAS = (() => { const n = {}; productos.forEach((p) => { if (!p.sinFoto && p.disponible) n[p.marca] = (n[p.marca] || 0) + 1; }); return Object.keys(n).filter((m) => n[m] >= 4).sort((a, b) => n[b] - n[a]); })();
const enMarca = (m) => ordenados.filter((p) => p.marca === m);
const paginaMarca = (m) => {
  const r = "../", todos = enMarca(m), grupos = Object.entries(TIPOS).map(([t, nombre]) => [t, nombre, todos.filter((p) => p.tipo === t)]).filter(([, , l]) => l.length), cel = todos.filter((p) => p.tipo === "celular" && !p.sinFoto);
  const elegidos = { Apple: ["iphone-17", "iphone-18-pro-max", "iphone-17-air"], Samsung: ["galaxy-a57", "galaxy-s26-ultra", "galaxy-z-flip-8"] }[m]?.map((id) => todos.find((p) => p.id === id && p.disponible)).filter(Boolean);
  const frente = elegidos?.length === 3 ? elegidos : (cel.length ? cel : todos.filter((p) => !p.sinFoto)).filter((p) => p.disponible).slice(0, 3), minimo = Math.min(...todos.filter((p) => p.disponible).map((p) => p.precio)), nombres = grupos.map(([t]) => CORTOS_MARCA[t]);
  const lista = nombres.length > 1 ? `${nombres.slice(0, -1).join(", ")} y ${nombres.at(-1)}` : nombres[0];
  const cuantos = (x) => (nombres.length > 1 ? `${todos.length} productos ${x}: ${lista}.` : `${todos.length} ${lista} ${x}.`);
  const cuerpo = `
<section class="portamarca"><div class="ancho">
  <div><nav class="migas" aria-label="Ruta"><a href="${r}tienda.html">Tienda</a><span aria-current="page">${e(m)}</span></nav>
    <h1>${LOGOS[m] ? `${logo(m, 62, 'aria-hidden="true"')}<span class="oculto">${e(m)}</span>` : e(m)}</h1>
    <p>${cuantos(e(m))} Desde ${pesos(minimo)}.</p>
    <div class="acciones"><a class="boton" href="${r}tienda.html?marca=${encodeURIComponent(m)}">Filtrar y ordenar</a>${cel.length ? `<a class="boton boton--linea" href="${r}reparaciones.html#cotizador">Reparar mi ${e(m === "Apple" ? "iPhone" : m)}</a>` : ""}</div></div>
  <div class="portamarca__fotos" aria-hidden="true">${frente.map((p) => `<img src="${r}${chica(p.fotos[0])}" srcset="${r}${chica(p.fotos[0])} 500w, ${r}${p.fotos[0]} 1000w" sizes="(max-width: 900px) 45vw, 340px" alt="" width="1000" height="1000">`).join("")}</div>
</div></section>
${grupos.map(([t, nombre, l]) => `<section class="ancho seccion"><div class="titulo"><h2>${nombre} ${e(m)}</h2>${l.length > 8 ? `<a href="${r}tienda.html?tipo=${t}&marca=${encodeURIComponent(m)}">Ver los ${l.length}</a>` : ""}</div><ul class="rejilla">${l.slice(0, 8).map((p) => ficha(p, r)).join("")}</ul></section>`).join("")}
<section class="ancho seccion"><div class="titulo"><h2>Otras marcas</h2></div><ul class="otras-marcas">${MARCAS.filter((x) => x !== m).map((x) => `<li><a href="${slug(x)}.html"${LOGOS[x] ? ` aria-label="${e(x)}"` : ""}>${LOGOS[x] ? logo(x, 22, 'aria-hidden="true"') : e(x)}</a></li>`).join("")}</ul></section>`;
  return pagina({ ruta: `marca/${slug(m)}.html`, r, titulo: `${m} en Bogotá: ${lista} | ${tienda.nombre}`, descripcion: `${cuantos(m)} Con precio, desde ${pesos(minimo).replace("\u00a0", "")}. Recógelo en la Calle 13, Bogotá.`, cuerpo: rellenar(cuerpo, piezas(r)), ...(frente[0] && { imagen: frente[0].fotos[0] }) });
};
const CORTOS_MARCA = { celular: "celulares", tablet: "tablets", reloj: "relojes", audifono: "audífonos", "audifono-cable": "audífonos con cable", cargador: "cargadores", apple: "accesorios", forro: "adaptadores", patineta: "patinetas" };

/* ---------- Una página por cada arreglo ---------- */
const arreglos = (r, menos) => `<ul class="arreglos">${reparaciones.filter((x) => x !== menos).map((x) => `<li><a href="${r}reparar/${x.id}.html"><img src="${r}img/piezas/${x.pieza}-m.webp" alt="" width="300" height="300" loading="lazy"><strong>${e(x.nombre)}</strong></a></li>`).join("")}</ul>`;
const reparacion = (x) => {
  const r = "../", otra = reparaciones.find((y) => y.id === x.mejor), cotizar = `${r}reparaciones.html?falla=${encodeURIComponent(x.falla)}#cotizador`;
  const cuerpo = `
<section class="arreglo"><div class="ancho">
  <div class="arreglo__texto">
    <nav class="migas" aria-label="Ruta"><a href="${r}reparaciones.html">Reparaciones</a><span aria-current="page">${e(x.nombre)}</span></nav>
    <h1>${e(x.nombre)}</h1><p>${e(x.frase)}</p>
    <div class="acciones"><a class="boton" href="${cotizar}">Pedir cotización</a><a class="boton boton--linea" href="${r}reparaciones.html#agendar">Agendar cita</a></div>
  </div>
  <img class="arreglo__pieza" src="${r}img/piezas/${x.pieza}.webp" srcset="${r}img/piezas/${x.pieza}-m.webp 500w, ${r}img/piezas/${x.pieza}.webp 1000w" sizes="(max-width: 900px) 160px, ${x.pieza === "bateria" ? 560 : 300}px" alt="" width="700" height="700" fetchpriority="high">
</div></section>
<section class="ancho seccion revision" data-revision data-si="${e(x.si)}" data-no="${e(x.no)}">
  <div><h2>¿Será eso? Revísalo aquí</h2><p>Marca lo que le pasa a tu celular.</p>
    <div class="revision__fallo" aria-live="polite"><p class="revision__texto">Marca al menos una señal.</p><a class="boton" href="${cotizar}" hidden>Pedir cotización</a><a class="enlace" href="${otra.id}.html" hidden>Ver ${e(otra.nombre.toLowerCase())}</a></div></div>
  <ul>${x.senales.map((t) => `<li><label><input type="checkbox"${t[0] === "!" ? " data-clara" : ""}><span>${e(t.replace(/^!/, ""))}</span></label></li>`).join("")}</ul>
</section>
<section class="mientras"><div class="ancho"><h2>Mientras lo traes</h2><ul>${x.mientras.map(([t, d]) => `<li><strong>${e(t)}</strong><p>${e(d)}</p></li>`).join("")}</ul></div></section>
<section class="ancho seccion dudas"><h2>Lo que nos preguntan</h2><div>${x.preguntas.map(([q, a]) => `<details name="faq"><summary>${e(q)}</summary><div><p>${e(a)}</p></div></details>`).join("")}</div></section>
<section class="ancho seccion"><h2>Otros arreglos</h2>${arreglos(r, x)}</section>
{{visita}}`;
  const ld = [{ "@context": "https://schema.org", "@type": "Service", name: `${x.nombre} de celular`, serviceType: x.nombre, description: x.frase, areaServed: tienda.ciudad, provider: { "@type": "MobilePhoneStore", name: tienda.nombre, url, address: { "@type": "PostalAddress", streetAddress: tienda.direccion, addressLocality: tienda.ciudad, addressCountry: "CO" } } }, { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: x.preguntas.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }];
  return pagina({ ruta: `reparar/${x.id}.html`, r, titulo: `${x.nombre} en Bogotá | ${tienda.nombre}`, descripcion: `${x.frase} Diagnóstico sin costo en la Calle 13, Bogotá.`, cuerpo: rellenar(cuerpo, piezas(r)), guiones: ["reparar.js"], extra: `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>\n` });
};

/* ---------- Guías de compra ---------- */
const celularesYa = () => de("celular").filter((p) => p.disponible && !p.sinFoto), numero = (t) => { const m = String(t ?? "").match(/\d[\d.]*(?:,\d+)?/); return m ? +m[0].replace(/\.(?=\d{3})/g, "").replace(",", ".") : 0; };
const gigas = (p) => { const m = p.versiones.find((v) => v.precio === p.precio)?.nombre.match(/(\d+) (GB|TB)/); return m ? +m[1] * (m[2] === "TB" ? 1024 : 1) : 0; };
const porPrecio = (a, b) => a.precio - b.precio;
const CUALES = {
  soloEsim: () => productos.filter((p) => p.tipo === "celular" && p.disponible && p.versiones.some((v) => /eSIM/.test(v.nombre))),
  baratos: () => celularesYa().filter((p) => p.precio < 500000 && p.forma !== "teclas" && !/antigua/.test(p.versiones[0].nombre) && COLORES[p.id]).slice(0, 4),
  agua: () => celularesYa().filter((p) => /IP6[89]/.test(FICHAS[p.id]?.Diseño?.Resistencia ?? "")).sort(porPrecio).slice(0, 4),
  memoria: () => celularesYa().filter((p) => gigas(p) === 256).sort(porPrecio).slice(0, 4),
  cargadores: () => ["cubo-20w-apple", "adaptador-25w-samsung", "cargador-45w-completo-xiaomi", "cargador-65w-completo-adata"].map((id) => productos.find((p) => p.id === id)).filter((p) => p?.disponible),
};
const tarjetasGuia = (r, menos) => `<ul class="guias">${guias.filter((g) => g !== menos).map((g) => `<li><a href="${r}guia/${g.id}.html" style="--tinte:${g.tinte}"><svg viewBox="0 0 320 240" aria-hidden="true">${g.dibujo}</svg><strong>${e(g.corto)}</strong></a></li>`).join("")}</ul>`;
const paginaGuia = (g) => {
  const r = "../", l = CUALES[g.cuales]();
  const cuerpo = `
<article class="guia" style="--tinte:${g.tinte}">
<header class="guia__alto"><div class="ancho"><div><nav class="migas" aria-label="Ruta"><a href="${r}guias.html">Guías</a><span aria-current="page">${e(g.corto)}</span></nav><h1>${e(g.titulo)}</h1><p>${e(g.frase)}</p></div><svg viewBox="0 0 320 240" aria-hidden="true">${g.dibujo}</svg></div></header>
<section class="ancho guia__prueba">${g.herramienta}</section>
<div class="ancho guia__texto documento__texto">${g.cuerpo}${g.fuentes.length ? `<p class="guia__fuentes">Fuentes: ${g.fuentes.map(([t, u]) => `<a href="${u}" rel="noopener">${e(t)}</a>`).join("; ")}. Consultadas en diciembre de 2026.</p>` : ""}</div>
</article>
${l.length ? `<section class="ancho seccion"><h2>${e(g.productos)}</h2><ul class="rejilla rejilla--deslizar">${l.map((p) => ficha(p, r)).join("")}</ul></section>` : ""}
<section class="ancho seccion seccion--pegada"><h2>Otras guías</h2>${tarjetasGuia(r, g)}</section>`;
  const ld = [{ "@context": "https://schema.org", "@type": "Article", headline: g.titulo, description: g.descripcion, inLanguage: "es-CO", image: `${url}img/og-image.jpg`, author: { "@type": "Organization", name: tienda.nombre, url }, publisher: { "@type": "Organization", name: tienda.nombre, url }, datePublished: "2026-12-31", dateModified: hoy, mainEntityOfPage: `${url}guia/${g.id}.html` }];
  return pagina({ ruta: `guia/${g.id}.html`, r, titulo: `${g.titulo} | ${tienda.nombre}`, descripcion: g.descripcion, cuerpo: rellenar(cuerpo, piezas(r)), guiones: ["guias.js"], extra: `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>\n` });
};
// Con qué carga cada celular: lo que dice su ficha, el cargador de la tienda que le queda y una nota
const cargas = () => {
  const hay = (id) => (productos.some((p) => p.id === id && p.disponible) ? id : ""), sale = {};
  for (const p of productos.filter((x) => x.tipo === "celular" && x.disponible && x.forma !== "teclas")) {
    const b = FICHAS[p.id]?.Batería, puerto = FICHAS[p.id]?.Conectividad?.Puerto ?? ""; if (!b || /Micro/i.test(puerto)) continue;
    const w = /^Hasta ([\d,]+) W/.exec(b["Carga rápida"] ?? b.Carga ?? "") ?? /^([\d,]+) W/.exec(b.Carga ?? ""), n = w ? numero(w[1]) : 0; let dice, id, nota = "";
    if (p.marca === "Apple") { dice = b["Carga rápida"] ? `Carga ${b["Carga rápida"][0].toLowerCase()}${b["Carga rápida"].slice(1)}` : "Carga rápido con 20 W o más"; id = hay(b["Carga rápida"] ? "cubo-40w-apple" : "cubo-20w-apple"); if (/60 W/.test(b["Carga rápida"] ?? "")) nota = "Con el de 40 W también carga rápido, un poco menos que con el de 60 W."; }
    else if (p.marca === "Samsung") { dice = n ? `Carga hasta ${w[1]} W` : "Carga rápido con un cargador de Samsung"; id = hay("adaptador-25w-samsung"); }
    else if (!n) continue;
    else {
      dice = `Carga hasta ${w[1]} W`;
      const suya = ["Xiaomi", "POCO"].includes(p.marca);
      id = hay(suya ? (n <= 20 ? "cubo-usb-c-20w-xiaomi" : n <= 45 ? "cargador-45w-completo-xiaomi" : "cargador-100w-completo-xiaomi") : n <= 20 ? "cargador-usb-c-20w-usams" : n <= 35 ? "cargador-35w-adata" : "cargador-65w-completo-adata");
      if (!suya) nota = `Este es USB-C y lo carga bien. A la velocidad máxima llega con el cargador de ${p.marca}.`;
    }
    sale[p.id] = [p.nombre, dice, id, nota];
  }
  return { equipos: sale };
};

/* ---------- Celulares por presupuesto ---------- */
const paginaPresupuesto = (x) => {
  const r = "../", l = celularesYa().filter((p) => p.precio < x.tope && !/antigua|Reacondicionado/i.test(p.versiones.find((v) => v.precio === p.precio)?.nombre ?? "")), normales = l.filter((p) => !["teclas", "resistente"].includes(p.forma) && COLORES[p.id]);
  const f = (p) => FICHAS[p.id] || {}, mah = (p) => (/mAh/.test(f(p).Batería?.Capacidad ?? "") ? numero(f(p).Batería.Capacidad) : 0), mp = (p) => numero(f(p).Cámaras?.Principal?.match(/([\d,]+) MP/)?.[1]);
  const cerca = (p) => p.precio >= x.tope * .45; // los premios salen de lo que cuesta cerca del tope
  const usados = new Set(), gana = (nota, l2) => { const p = [...l2].filter((y) => !usados.has(y) && nota(y) > 0).sort((a, b) => nota(b) - nota(a) || a.precio - b.precio)[0]; if (p) usados.add(p); return p; };
  const premios = [
    ["Más megapíxeles", (p) => (cerca(p) ? mp(p) + (/^Sí/.test(f(p).Cámaras?.["Estabilizador óptico"] ?? "") ? .5 : 0) : 0), (p) => `${String(mp(p)).replace(".", ",")} MP${/^Sí/.test(f(p).Cámaras?.["Estabilizador óptico"] ?? "") ? " con estabilizador" : ""}`],
    ["Más batería", (p) => (cerca(p) ? mah(p) : 0), (p) => f(p).Batería.Capacidad],
    x.tope > 1500000 ? ["El más liviano", (p) => (cerca(p) && numero(f(p).Diseño?.Peso) ? 1000 / numero(f(p).Diseño.Peso) : 0), (p) => f(p).Diseño.Peso] : ["El 5G más barato", (p) => (/5G/.test(f(p).Conectividad?.Red ?? "") || /5G/.test(p.versiones[0].nombre) ? 1e8 / p.precio : 0), () => "Red 5G"],
    ["Más memoria por tu plata", (p) => (cerca(p) ? gigas(p) / p.precio * 1e6 : 0), (p) => `${gigas(p)} GB`],
  ].map(([t, nota, dato]) => [t, gana(nota, normales), dato]).filter(([, p]) => p);
  const cuerpo = `
<section class="tope-alto"><div class="ancho"><nav class="migas" aria-label="Ruta"><a href="${r}tienda.html">Tienda</a><a href="${r}tienda.html?tipo=celulares">Celulares</a><span aria-current="page">${e(x.titulo.replace("Celulares por m", "M"))}</span></nav><h1>${e(x.titulo)}</h1><p>${e(x.frase)}</p>
  <ul class="premios">${premios.map(([t, p, dato]) => `<li><a href="${r}producto/${p.id}.html"><img src="${r}${chica(p.fotos[0])}" alt="" width="500" height="500"><b>${t}</b><strong>${e(p.nombre)}</strong><span>${e(dato(p))}</span>${precio(p)}</a></li>`).join("")}</ul></div></section>
<section class="ancho seccion"><div class="titulo"><h2>Los ${l.length} que te alcanzan</h2><a href="${r}elegir.html">Ayúdame a elegir</a></div><ul class="rejilla">${l.map((p) => ficha(p, r)).join("")}</ul></section>
<section class="ancho seccion seccion--pegada"><h2>Antes de decidir</h2>${tarjetasGuia(r)}</section>`;
  return pagina({ ruta: `celulares/${x.id}.html`, r, titulo: `${x.titulo} en Bogotá | ${tienda.nombre}`, descripcion: `${l.length} celulares con precio, desde ${pesos(l.reduce((a, b) => Math.min(a, b.precio), 1e9)).replace("\u00a0", "")}. El de más batería: ${premios[1]?.[1].nombre}. Recógelo en la Calle 13, Bogotá.`, cuerpo: rellenar(cuerpo, piezas(r)), ...(premios[0] && { imagen: premios[0][1].fotos[0] }) });
};

/* ---------- Escribir todo ---------- */
rmSync(SALIDA, { recursive: true, force: true });
mkdirSync(`${SALIDA}/producto`, { recursive: true });
for (const f of ["css", "js", "img", "fuentes", "manifest.webmanifest", ".nojekyll"]) cpSync(f, `${SALIDA}/${f}`, { recursive: true });
writeFileSync(`${SALIDA}/css/estilos.css`, leer("css/estilos.css").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s*\n\s*/g, "\n").replace(/ *([{};,]) */g, "$1").replace(/: +/g, ":").replace(/;}/g, "}"));
mkdirSync(`${SALIDA}/img/marcas`, { recursive: true });
for (const [m, { vb, svg }] of Object.entries(LOGOS)) writeFileSync(`${SALIDA}/img/marcas/${slug(m)}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(" ")}" fill="#0d1a33">${svg}</svg>`);
mkdirSync(`${SALIDA}/img/sin-foto`, { recursive: true });
for (const p of productos.filter((p) => p.sinFoto)) writeFileSync(`${SALIDA}/${p.fotos[0]}`, dibujar(p, LOGOS[p.marca]));
const { whatsapp, horario, horarioConfirmado, cerrados, preciosConfirmados, envios, pagoEnLinea, direccion, ciudad, mapa, correo } = tienda;
// Datos del local para los buscadores
const local = { "@context": "https://schema.org", "@type": "MobilePhoneStore", name: tienda.nombre, url, image: `${url}img/og-image.jpg`, address: { "@type": "PostalAddress", streetAddress: direccion, addressLocality: ciudad, addressCountry: "CO" }, ...(mapa && { hasMap: mapa }), ...(whatsapp && { telephone: `+${whatsapp}` }), ...(horarioConfirmado && { openingHoursSpecification: SEMANA.filter((d) => horario[d]).map((d) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][d], opens: `${String(horario[d][0]).padStart(2, "0")}:00`, closes: `${String(horario[d][1]).padStart(2, "0")}:00` })) }) };
const datosJs = `const TIENDA = ${JSON.stringify({ whatsapp, horario, horarioConfirmado, cerrados, envios, pagoEnLinea: pagoEnLinea && preciosConfirmados, direccion, ciudad, mapa, correo })};\nconst COLORES = ${JSON.stringify(Object.fromEntries(Object.entries(COLORES).map(([id, l]) => [id, l.map(([n, , k]) => (k ? [n, k] : [n]))])))};\nconst PRODUCTOS = ${JSON.stringify(Object.fromEntries(vendibles.filter((v) => v.disponible).map(({ id, nombre, precio, producto: p }) => [id, { nombre: p.nombre, version: nombre, precio, foto: chica(p.fotos[0]), pagina: p.id, tipo: TIPOS[p.tipo], marca: p.marca, ...(p.tipo === "celular" && { grande: suelta(p) }) }])))};\n`;
writeFileSync(`${SALIDA}/js/datos.js`, datosJs);
v.datos = createHash("sha1").update(datosJs).digest("hex").slice(0, 8);

// Datos del comparador: los equipos que tienen ficha
const COMPARABLES = ["celular", "tablet", "reloj", "audifono", "patineta"];
const comparable = (p) => p.disponible && !p.sinFoto && COMPARABLES.includes(p.tipo) && !["cargador", "guantes", "bolso"].includes(p.forma) && Object.values(FICHAS[p.id] || {}).flatMap(Object.keys).length > 4;
writeFileSync(`${SALIDA}/comparar.json`, JSON.stringify(Object.fromEntries(productos.filter(comparable).map((p) => [p.id, { n: p.nombre, m: p.marca, t: p.tipo, p: p.precio, f: chica(p.fotos[0]), g: FICHAS[p.id] }]))));

const mapaSitio = [];
for (const f of readdirSync("paginas").filter((f) => /^[^_].*\.html$/.test(f))) {
  const t = leer(`paginas/${f}`), cab = Object.fromEntries([...t.match(/^<!--([\s\S]*?)-->/)[1].matchAll(/^\s*(\w+):\s*(.+)$/gm)].map((m) => [m[1], m[2].trim()]));
  const r = f === "404.html" ? new URL(url).pathname : "";
  let cuerpo = rellenar(t.replace(/^<!--[\s\S]*?-->\s*/, ""), piezas(r));
  if (cab.documento) {
    // Índice al lado: los títulos de la página y los demás documentos
    const partes = [];
    cuerpo = cuerpo.replace(/<h2>([\s\S]*?)<\/h2>/g, (_, x) => { const id = slug(x.replace(/<[^>]+>/g, "")); partes.push([id, x]); return `<h2 id="${id}">${x}</h2>`; });
    const otros = [["envios.html", "Envíos y entregas"], ["devoluciones.html", "Cambios y devoluciones"], ["garantia.html", "Garantía"], ["preguntas.html", "Preguntas frecuentes"], ["privacidad.html", "Tratamiento de datos"], ["terminos.html", "Términos y condiciones"]].filter(([u]) => u !== f);
    cuerpo = `<div class="ancho documento"><div class="documento__lado"><h1>${cab.documento}</h1>${partes.length > 2 ? `<nav class="documento__indice" aria-label="En esta página"><ul>${partes.map(([id, x]) => `<li><a href="#${id}">${x}</a></li>`).join("")}</ul></nav>` : ""}</div>\n<div class="documento__texto">${cuerpo}</div></div>
<nav class="ancho documento__otros" aria-label="También te puede servir"><h2>También te puede servir</h2><ul>${otros.map(([u, x]) => `<li><a href="${u}">${x}</a></li>`).join("")}</ul></nav>`;
  }
  const indexar = cab.indexar !== "no";
  writeFileSync(`${SALIDA}/${f}`, pagina({ ruta: f, r, titulo: cab.titulo, descripcion: cab.descripcion, cuerpo, indexar, clase: cab.clase, guiones: (cab.guiones || "").split(/\s+/).filter(Boolean),
    extra: (f === "index.html" ? `<link rel="preload" as="image" href="img/logo/g.webp" imagesrcset="img/logo/g-m.webp 720w, img/logo/g.webp 1220w" imagesizes="(max-width: 640px) 70vw, 470px" fetchpriority="high">\n` : "") + (["index.html", "contacto.html"].includes(f) ? `<script type="application/ld+json">${JSON.stringify(local).replace(/</g, "\\u003c")}</script>\n` : "") }));
  if (indexar) mapaSitio.push(f === "index.html" ? "" : f);
}
mkdirSync(`${SALIDA}/marca`, { recursive: true });
for (const m of MARCAS) { writeFileSync(`${SALIDA}/marca/${slug(m)}.html`, paginaMarca(m)); mapaSitio.push(`marca/${slug(m)}.html`); }
for (const d of ["guia", "celulares"]) mkdirSync(`${SALIDA}/${d}`, { recursive: true });
for (const g of guias) { writeFileSync(`${SALIDA}/guia/${g.id}.html`, paginaGuia(g)); mapaSitio.push(`guia/${g.id}.html`); }
for (const x of presupuestos) { writeFileSync(`${SALIDA}/celulares/${x.id}.html`, paginaPresupuesto(x)); mapaSitio.push(`celulares/${x.id}.html`); }
writeFileSync(`${SALIDA}/cargas.json`, JSON.stringify(cargas()));
mkdirSync(`${SALIDA}/reparar`, { recursive: true });
for (const x of reparaciones) { writeFileSync(`${SALIDA}/reparar/${x.id}.html`, reparacion(x)); mapaSitio.push(`reparar/${x.id}.html`); }
for (const p of productos) { writeFileSync(`${SALIDA}/producto/${p.id}.html`, producto(p)); mapaSitio.push(`producto/${p.id}.html`); }
writeFileSync(`${SALIDA}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${mapaSitio.map((u) => `<url><loc>${url}${u}</loc><lastmod>${hoy}</lastmod></url>`).join("\n")}\n</urlset>\n`);
writeFileSync(`${SALIDA}/medidas.json`, JSON.stringify(Object.fromEntries(productos.map((p) => [p, milimetros(FICHAS[p.id])]).filter(([p, m]) => m && ["celular", "tablet"].includes(p.tipo)).map(([p, m]) => [p.id, [p.nombre, p.tipo, m.alto, m.ancho, m.grosor]]))));
// Primero los destacados y los más nuevos; un mismo equipo no sale dos veces en una familia
writeFileSync(`${SALIDA}/tonos.json`, JSON.stringify(Object.fromEntries(FAMILIAS.map(([f]) => [f, deFamilia(f).filter((t, i, l) => l.findIndex((x) => x.p === t.p) === i).sort((a, b) => b.sola - a.sola || !!b.p.destacado - !!a.p.destacado || (b.h[1] - a.h[1])).slice(0, 18).map((t) => [t.p.id, chica(t.p.fotos[t.k - 1]), t.n, t.x])]))));
writeFileSync(`${SALIDA}/robots.txt`, `User-agent: *\nAllow: /\nSitemap: ${url}sitemap.xml\n`);
console.log(`Listo: ${mapaSitio.length} páginas y ${productos.length} productos en ${SALIDA}/`);
