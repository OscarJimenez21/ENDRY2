/* Lo que usan todas las páginas: menú, WhatsApp y carrito. TIENDA y PRODUCTOS vienen de datos/. */
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
const raiz = document.body.dataset.raiz;
const seguro = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const pesos = (n) => "$\u00a0" + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

const hora12 = (h) => `${h % 12 || 12}\u00a0${h < 12 ? "a" : "p"}.\u00a0m.`;

/* ---------- ¿Está abierto? Siempre con la hora de Colombia ---------- */
{
  const avisos = $$("[data-abierto]"), semana = $("[data-semana]"), DIA = ["el domingo", "el lunes", "el martes", "el miércoles", "el jueves", "el viernes", "el sábado"];
  const revisar = () => {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: "America/Bogota", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date()).map((x) => [x.type, +x.value]));
    const ahora = p.hour + p.minute / 60;
    const dia = (i) => { const f = new Date(Date.UTC(p.year, p.month - 1, p.day + i, 12)), d = f.getUTCDay(); return { d, h: TIENDA.cerrados.includes(f.toISOString().slice(0, 10)) ? null : TIENDA.horario[d] }; };
    const hoy = dia(0), abierto = !!hoy.h && ahora >= hoy.h[0] && ahora < hoy.h[1];
    let texto = abierto ? `Abierto ahora, hasta las ${hora12(hoy.h[1])}` : "Cerrado";
    if (!abierto) for (let i = 0; i < 8; i++) { const x = dia(i); if (x.h && (i || ahora < x.h[0])) { texto = `Cerrado. Abrimos ${i === 0 ? "hoy" : i === 1 ? "mañana" : DIA[x.d]} a las ${hora12(x.h[0])}`; break; } }
    avisos.forEach((a) => { if (a.textContent !== texto) a.textContent = texto; a.classList.toggle("si", abierto); });
    if (semana) {
      $$("li", semana).forEach((l) => l.classList.toggle("hoy", +l.dataset.dia === hoy.d));
      semana.style.setProperty("--ahora", Math.min(1, Math.max(0, (ahora - 8) / 12)));
      if (!hoy.h) $(".hoy span:last-child", semana).textContent = "Hoy no abrimos";
    }
  };
  if (TIENDA.horarioConfirmado) { revisar(); setInterval(revisar, 30000); } else avisos.forEach((a) => a.remove());
}

/* ---------- WhatsApp ---------- */
let relojAviso;
const avisar = (texto) => {
  const a = $("#aviso");
  a.textContent = texto;
  a.classList.add("visible");
  clearTimeout(relojAviso);
  relojAviso = setTimeout(() => a.classList.remove("visible"), 7000);
};
const enviar = async (mensaje) => {
  if (TIENDA.whatsapp) return void window.open(`https://wa.me/${TIENDA.whatsapp}?text=${encodeURIComponent(mensaje)}`, "_blank", "noopener");
  try {
    await navigator.clipboard.writeText(mensaje);
    avisar("Estamos activando nuestro WhatsApp. Copiamos tu mensaje para que lo envíes cuando esté listo.");
  } catch {
    avisar("Estamos activando nuestro WhatsApp. Vuelve pronto para enviar tu mensaje.");
  }
};
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-wa]");
  if (b) enviar(b.dataset.wa);
});

/* ---------- Menú ---------- */
const sinTildes = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
{
  const cab = $("#cabecera"), menu = $("#menu"), boton = $("#menuBoton"), secciones = $$(".menu__boton");
  const grande = matchMedia("(min-width: 1101px)");
  let reloj, abiertoA = 0;
  const seccion = (b) => {
    clearTimeout(reloj);
    secciones.forEach((x) => x.setAttribute("aria-expanded", x === b));
    cab.classList.toggle("abierta", !!b || boton.getAttribute("aria-expanded") === "true");
    abiertoA = performance.now();
  };
  const abrir = (si) => {
    boton.setAttribute("aria-expanded", si);
    boton.setAttribute("aria-label", si ? "Cerrar menú" : "Menú");
    document.documentElement.classList.toggle("menu-abierto", si);
    seccion(null);
  };
  boton.addEventListener("click", () => abrir(boton.getAttribute("aria-expanded") !== "true"));
  secciones.forEach((b) => {
    b.addEventListener("click", () => {
      const si = b.getAttribute("aria-expanded") === "true";
      if (si && grande.matches && performance.now() - abiertoA < 500) return; // se acaba de abrir al pasar el mouse
      seccion(si ? null : b);
    });
    b.parentElement.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse" && grande.matches) { clearTimeout(reloj); reloj = setTimeout(seccion, cab.classList.contains("abierta") ? 60 : 130, b); } });
  });
  cab.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse" && grande.matches) { clearTimeout(reloj); reloj = setTimeout(seccion, 220, null); } });
  menu.addEventListener("focusout", (e) => { if (grande.matches && e.relatedTarget && !menu.contains(e.relatedTarget)) seccion(null); });
  document.addEventListener("click", (e) => { if (!cab.contains(e.target)) seccion(null); });
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) abrir(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !cab.classList.contains("abierta")) return;
    const b = secciones.find((x) => x.getAttribute("aria-expanded") === "true");
    if (b) { seccion(null); b.focus(); } else { abrir(false); boton.focus(); }
  });
  grande.addEventListener("change", () => abrir(false));

  // Al bajar se esconde la fila de categorías; al subir vuelve
  let antes = 0;
  addEventListener("scroll", () => {
    const y = Math.max(0, scrollY);
    if (Math.abs(y - antes) < 6) return;
    cab.classList.toggle("recogida", y > antes && y > 160 && !cab.classList.contains("abierta"));
    antes = y;
  }, { passive: true });
  menu.addEventListener("focusin", () => cab.classList.remove("recogida"));

  // Sobre la portada oscura la barra también es oscura
  const portada = $("#portada");
  if (portada) {
    new IntersectionObserver(([en]) => cab.classList.toggle("oscura", en.isIntersecting), { rootMargin: "0px 0px -92% 0px" }).observe(portada);
  }
}

/* ---------- Buscador ---------- */
{
  const caja = $("#buscador");
  caja.innerHTML = `<form class="ancho" role="search"><label for="buscarTexto" class="oculto">Buscar</label><input id="buscarTexto" type="text" role="searchbox" placeholder="Busca un celular, un cargador, una reparación" autocomplete="off" enterkeyhint="search"><button type="button" class="enlace" data-cerrar>Cerrar</button></form><div class="ancho"><ul id="buscarLista"></ul><p id="buscarNada" role="status"></p></div>`;
  const texto = $("#buscarTexto"), lista = $("#buscarLista"), nada = $("#buscarNada");
  const PAGINAS = [["Reparar pantalla", "reparaciones.html?falla=Pantalla#cotizador", "vidrio roto display tactil arreglar"], ["Cambiar batería", "reparaciones.html?falla=Bater%C3%ADa#cotizador", "bateria descarga inflada arreglar reparar"], ["Reparar puerto de carga", "reparaciones.html?falla=Puerto%20de%20carga#cotizador", "no carga pin arreglar"], ["Reparar cámara", "reparaciones.html?falla=C%C3%A1mara#cotizador", "lente arreglar"], ["Agendar una cita", "reparaciones.html#agendar", "taller reparar turno"], ["Garantía", "garantia.html", "reclamo"], ["Envíos y entregas", "envios.html", "domicilio"], ["Cambios y devoluciones", "devoluciones.html", "retracto dinero"], ["Contacto", "contacto.html", "direccion telefono whatsapp horario"]];
  const todo = [...Object.values(PRODUCTOS).filter((p, i, l) => l.findIndex((x) => x.pagina === p.pagina) === i).map((p) => ({ t: p.nombre, h: `producto/${p.pagina}.html`, k: `${p.marca} ${p.tipo}`, d: pesos(p.precio), f: p.foto })), ...PAGINAS.map(([t, h, k]) => ({ t, h, k }))].map((x) => ({ ...x, k: sinTildes(`${x.t} ${x.k}`) }));
  const pintar = () => {
    const q = sinTildes(texto.value).split(/\s+/).filter(Boolean).map((w) => (w.length > 4 ? w.replace(/(es|s)$/, "") : w));
    const r = (q.length ? todo.filter((x) => q.every((w) => x.k.includes(w))) : todo.filter((x) => x.f).slice(0, 4)).slice(0, 7);
    lista.innerHTML = r.map((x) => `<li><a href="${raiz}${x.h}">${x.f ? `<img src="${raiz}${seguro(x.f)}" alt="" width="64" height="64">` : "<i></i>"}<span>${seguro(x.t)}</span>${x.d ? `<span>${x.d}</span>` : ""}</a></li>`).join("");
    nada.textContent = r.length ? "" : "No encontramos eso. Prueba con la marca o escríbenos y lo buscamos.";
  };
  texto.addEventListener("input", pintar);
  $("form", caja).addEventListener("submit", (e) => { e.preventDefault(); const a = $("a", lista); if (a && texto.value.trim()) location.href = a.href; });
  $$("[data-buscar]").forEach((b) => b.addEventListener("click", () => { texto.value = ""; pintar(); caja.showModal(); texto.focus(); }));
  caja.addEventListener("click", (e) => { if (e.target === caja || e.target.closest("[data-cerrar], a")) caja.close(); });
}

/* ---------- Carrito ----------
   En el navegador solo se guarda qué se eligió y cuánto. El precio siempre sale del catálogo. */
const Carrito = {
  clave: "tg-carrito",
  MAXIMO: 10,
  leer() {
    try {
      const l = JSON.parse(localStorage.getItem(this.clave));
      return Array.isArray(l) ? l.filter((x) => x && Object.hasOwn(PRODUCTOS, x.id) && Number.isInteger(x.n) && x.n > 0).map((x) => ({ id: x.id, detalle: String(x.detalle || ""), n: Math.min(x.n, this.MAXIMO) })) : [];
    } catch { return []; }
  },
  guardar(l) {
    try { localStorage.setItem(this.clave, JSON.stringify(l)); } catch { avisar("Tu navegador no permite guardar el carrito. Revisa si estás en modo privado."); }
    this.avisar();
  },
  avisar() { document.dispatchEvent(new Event("carrito")); },
  agregar(id, detalle, n) {
    const l = this.leer(), x = l.find((y) => y.id === id && y.detalle === detalle);
    if (x) x.n = Math.min(x.n + n, this.MAXIMO); else l.push({ id, detalle, n: Math.min(n, this.MAXIMO) });
    this.guardar(l);
  },
  // Cambia el color de una línea; si ya había otra igual, las junta
  pintarDe(i, detalle) { const l = this.leer(), x = l[i]; if (!x) return; const y = l.find((z) => z !== x && z.id === x.id && z.detalle === detalle); if (y) { y.n = Math.min(y.n + x.n, this.MAXIMO); l.splice(i, 1); } else x.detalle = detalle; this.guardar(l); },
  colores(id) { return COLORES[PRODUCTOS[id].pagina] || []; },
  // Foto del color elegido, o la principal
  foto(x) { const p = PRODUCTOS[x.id], k = this.colores(x.id).find(([n]) => n === x.detalle)?.[1]; return k > 1 ? `img/productos/${p.pagina}-${k}-s.webp` : p.foto; },
  nombre(x) { const p = PRODUCTOS[x.id], d = [p.version, x.detalle ? `color ${x.detalle.toLowerCase()}` : this.colores(x.id).length ? "color por definir" : ""].filter(Boolean).join(", "); return p.nombre + (d ? ` (${d})` : ""); },
  cambiar(i, n) { const l = this.leer(); if (!l[i]) return; if (n < 1) l.splice(i, 1); else l[i].n = Math.min(n, this.MAXIMO); this.guardar(l); },
  cuenta() { return this.leer().reduce((s, x) => s + x.n, 0); },
  subtotal() { return this.leer().reduce((s, x) => s + x.n * PRODUCTOS[x.id].precio, 0); },
  html() {
    return this.leer().map((x, i) => {
      const p = PRODUCTOS[x.id], n = seguro(p.nombre), t = this.colores(x.id);
      return `<li class="linea" data-i="${i}"><img src="${raiz}${seguro(this.foto(x))}" alt="" width="88" height="88"><h3><a href="${raiz}producto/${p.pagina}.html">${n}</a>${p.version ? `<small>${seguro(p.version)}</small>` : ""}${t.length ? `<label class="linea__color"><span class="oculto">Color de ${n}</span><select data-color${x.detalle ? "" : ' class="falta"'}>${x.detalle && t.some(([c]) => c === x.detalle) ? "" : '<option value="">Elige el color</option>'}${t.map(([c]) => `<option${c === x.detalle ? " selected" : ""}>${seguro(c)}</option>`).join("")}</select></label>` : ""}</h3><span class="linea__total">${pesos(p.precio * x.n)}</span>
        <div class="linea__acciones"><div class="cantidad"><button type="button" data-mas="-1" aria-label="Quitar un ${n}"${x.n === 1 ? " disabled" : ""}>−</button><input type="number" value="${x.n}" min="1" max="${this.MAXIMO}" inputmode="numeric" aria-label="Cantidad de ${n}"><button type="button" data-mas="1" aria-label="Agregar un ${n}"${x.n === this.MAXIMO ? " disabled" : ""}>+</button></div><button type="button" class="enlace" data-quitar aria-label="Quitar ${n} del carrito">Quitar</button></div></li>`;
    }).join("");
  },
  // Pinta la lista sin perder el botón que se estaba usando
  pintar(lista) {
    const f = document.activeElement, li = f?.closest(".linea"), donde = li && lista.contains(li) && [li.dataset.i, f.dataset.mas, "quitar" in f.dataset, "color" in f.dataset];
    lista.innerHTML = this.html();
    if (!donde) return;
    const nueva = $(`[data-i="${donde[0]}"]`, lista) || $(".linea:last-child", lista);
    const b = nueva && $(donde[3] ? "[data-color]" : donde[2] ? "[data-quitar]" : donde[1] ? `[data-mas="${donde[1]}"]` : "input", nueva);
    (b?.disabled ? $("input", nueva) : b)?.focus();
  },
  escuchar(lista) {
    lista.addEventListener("click", (e) => {
      const li = e.target.closest(".linea"), b = e.target.closest("button");
      if (!li || !b) return;
      const i = +li.dataset.i;
      this.cambiar(i, "quitar" in b.dataset ? 0 : this.leer()[i].n + +b.dataset.mas);
    });
    lista.addEventListener("change", (e) => {
      const li = e.target.closest(".linea");
      if (li && "color" in e.target.dataset) return this.pintarDe(+li.dataset.i, e.target.value);
      if (li) this.cambiar(+li.dataset.i, Math.max(1, Math.floor(+e.target.value) || 1));
    });
  },
};
{
  const cajon = $("#cajon"), boton = $("#carritoBoton"), cuenta = $("#carritoCuenta");
  cajon.innerHTML = `<div class="cajon__cabeza"><h2 id="cajonTitulo">Tu carrito</h2><button type="button" class="enlace" data-cerrar>Cerrar</button></div><ul class="cajon__lista"></ul><div class="cajon__pie"></div>`;
  const lista = $(".cajon__lista", cajon), pie = $(".cajon__pie", cajon);
  Carrito.escuchar(lista);
  const pintar = () => {
    const n = Carrito.cuenta();
    cuenta.textContent = n || "";
    boton.setAttribute("aria-label", n ? `Carrito, ${n} ${n === 1 ? "producto" : "productos"}` : "Carrito vacío");
    Carrito.pintar(lista);
    if (!n) lista.innerHTML = '<li class="vacio">Todavía no has agregado productos.</li>';
    pie.innerHTML = n ? `<p><span>Subtotal</span><span>${pesos(Carrito.subtotal())}</span></p><a href="${raiz}carrito.html" class="boton">Terminar pedido</a><button type="button" class="enlace" data-cerrar>Seguir comprando</button>` : `<a href="${raiz}tienda.html" class="boton">Ver la tienda</a>`;
  };
  Carrito.abrir = () => {
    cajon.showModal();
    boton.classList.remove("sube"); void boton.offsetWidth; boton.classList.add("sube");
  };
  cajon.addEventListener("click", (e) => (e.target === cajon || e.target.closest("[data-cerrar]")) && cajon.close());
  boton.addEventListener("click", (e) => { if (!$("#pedido")) { e.preventDefault(); Carrito.abrir(); } });
  document.addEventListener("carrito", pintar);
  addEventListener("storage", (e) => e.key === Carrito.clave && Carrito.avisar());
  addEventListener("pageshow", (e) => { if (e.persisted) { cajon.close(); Carrito.avisar(); } });
  pintar();
}

/* ---------- Carrusel de marcas: siempre hay listas de sobra para llenar la pantalla ---------- */
{
  const cinta = $(".marcas__cinta");
  if (cinta && !quieto) {
    const lista = cinta.firstElementChild;
    const llenar = () => {
      const ancho = lista.offsetWidth;
      if (!ancho) return;
      const copias = Math.max(2, Math.ceil(innerWidth / ancho) + 1);
      while (cinta.children.length < copias) { const c = lista.cloneNode(true); c.setAttribute("aria-hidden", "true"); cinta.append(c); }
      cinta.style.setProperty("--copias", cinta.children.length);
      cinta.style.setProperty("--dura", `${Math.round(ancho / 45)}s`);
    };
    llenar();
    cinta.classList.add("corre");
    document.fonts?.ready.then(llenar);
    addEventListener("resize", llenar);
  }
}

/* ---------- Compra rápida desde cualquier tarjeta ---------- */
// La foto vuela hasta el carrito
const volar = (img) => {
  const boton = $("#carritoBoton");
  if (!img || quieto) return Promise.resolve();
  const a = img.getBoundingClientRect(), b = boton.getBoundingClientRect(), c = document.createElement("div");
  c.className = "vuelo"; c.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px;background-image:url("${img.currentSrc || img.src}")`;
  document.body.append(c);
  const x = b.left + b.width / 2 - a.left - a.width / 2, y = b.top + b.height / 2 - a.top - a.height / 2;
  return c.animate([{ transform: "none", borderRadius: "18px" }, { transform: `translate(${x * .35}px, ${y * .55 - 40}px) scale(.55)`, borderRadius: "50%", offset: .45 }, { transform: `translate(${x}px, ${y}px) scale(.06)`, borderRadius: "50%", opacity: .7 }], { duration: 720, easing: "cubic-bezier(.5,0,.3,1)" }).finished.finally(() => { c.remove(); boton.classList.remove("sube"); void boton.offsetWidth; boton.classList.add("sube"); });
};
const agregarDesde = (id, ficha) => {
  Carrito.agregar(id, "", 1);
  volar($("img", ficha));
  avisar(`${PRODUCTOS[id].nombre} quedó en tu carrito.`);
};
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-mas-de], [data-lleva]"), abierta = $(".ficha__versiones");
  if (abierta && !e.target.closest(".ficha__versiones")) { abierta.previousElementSibling?.setAttribute("aria-expanded", false); abierta.remove(); }
  if (!b) return;
  const ficha = b.closest(".ficha, .complemento");
  if (b.dataset.lleva) { agregarDesde(b.dataset.lleva, ficha); b.closest(".ficha__versiones").remove(); return; }
  if (abierta && ficha.contains(abierta)) return;
  const l = Object.entries(PRODUCTOS).filter(([, p]) => p.pagina === b.dataset.masDe);
  if (l.length === 1) return agregarDesde(l[0][0], ficha);
  b.setAttribute("aria-expanded", true);
  b.insertAdjacentHTML("afterend", `<div class="ficha__versiones" role="group" aria-label="Elige la versión">${l.map(([id, p]) => `<button type="button" data-lleva="${id}"><span>${seguro(p.version)}</span><span>${pesos(p.precio)}</span></button>`).join("")}</div>`);
  $(".ficha__versiones button", ficha).focus({ preventScroll: true });
});
document.addEventListener("keydown", (e) => { const v = $(".ficha__versiones"); if (e.key === "Escape" && v) { const b = v.previousElementSibling; b.setAttribute("aria-expanded", false); v.remove(); b.focus(); } });

/* ---------- Al pasar el mouse sale la otra foto ---------- */
document.addEventListener("pointerover", (e) => {
  const f = e.pointerType === "mouse" && e.target.closest?.("[data-otra]");
  if (!f) return;
  const i = new Image(1000, 1000); i.src = f.dataset.otra; i.alt = ""; i.className = "ficha__otra";
  delete f.dataset.otra;
  i.decode().then(() => f.append(i)).catch(() => {});
});

/* ---------- Lo que viste hace poco ---------- */
{
  const clave = "tg-vistos", leer = () => { try { const l = JSON.parse(localStorage.getItem(clave)); return Array.isArray(l) ? l.filter((x) => typeof x === "string") : []; } catch { return []; } };
  const actual = document.body.dataset.producto;
  const porPagina = new Map(); for (const p of Object.values(PRODUCTOS)) if (!(porPagina.get(p.pagina)?.precio <= p.precio)) porPagina.set(p.pagina, p);
  const l = leer().filter((x) => x !== actual && porPagina.has(x)), caja = $("[data-vistos]");
  if (caja && l.length >= 2) {
    $("ul", caja).innerHTML = l.slice(0, 4).map((x) => { const p = porPagina.get(x); return `<li class="ficha"><a href="${raiz}producto/${x}.html"><span class="ficha__foto"><img src="${raiz}${seguro(p.foto)}" alt="" width="500" height="500" loading="lazy"></span><span class="ficha__nombre">${seguro(p.nombre)}</span><span class="precio">${pesos(p.precio)}</span></a></li>`; }).join("");
    caja.hidden = false;
  }
  if (actual) try { localStorage.setItem(clave, JSON.stringify([actual, ...l].slice(0, 8))); } catch {}
}

/* ---------- La foto de la tarjeta se convierte en la foto del producto al entrar ---------- */
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href*="producto/"]'), i = a && $("img:not(.ficha__otra)", a);
  if (!i || e.ctrlKey || e.metaKey || e.shiftKey) return;
  $$("[style*=view-transition-name]").forEach((x) => (x.style.viewTransitionName = ""));
  const g = $("[data-producto] .galeria__principal"); if (g) g.style.viewTransitionName = "none"; // solo una foto puede llevar el nombre
  i.style.viewTransitionName = "foto-producto";
});
addEventListener("pageshow", () => $$("[style*=view-transition-name]").forEach((x) => (x.style.viewTransitionName = "")));

/* Barras de categorías: flechas para el mouse y la categoría actual siempre a la vista */
for (const caja of $$("[data-recorre]")) {
  const l = caja.firstElementChild, act = $("[aria-current]", l);
  const flecha = (texto, trazo, lado) => {
    const x = document.createElement("button");
    x.type = "button"; x.tabIndex = -1; x.setAttribute("aria-label", texto);
    x.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${trazo}"/></svg>`;
    x.addEventListener("click", () => l.scrollBy({ left: lado * l.clientWidth * 0.7, behavior: quieto ? "auto" : "smooth" }));
    caja.append(x);
    return x;
  };
  const a = flecha("Categorías anteriores", "m15 6-6 6 6 6", -1), b = flecha("Más categorías", "m9 6 6 6-6 6", 1);
  const ver = () => { a.disabled = l.scrollLeft < 8; b.disabled = l.scrollLeft + l.clientWidth > l.scrollWidth - 8; };
  if (act) l.scrollLeft = act.getBoundingClientRect().left - l.getBoundingClientRect().left - (l.clientWidth - act.offsetWidth) / 2;
  l.addEventListener("scroll", ver, { passive: true }); addEventListener("resize", ver); ver();
}
