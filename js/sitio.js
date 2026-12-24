/* Lo que usan todas las páginas: menú, WhatsApp y carrito. TIENDA y PRODUCTOS vienen de datos/. */
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
const raiz = document.body.dataset.raiz;
const seguro = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const pesos = (n) => "$\u00a0" + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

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
  let antes = scrollY;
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
  cambiar(i, n) { const l = this.leer(); if (!l[i]) return; if (n < 1) l.splice(i, 1); else l[i].n = Math.min(n, this.MAXIMO); this.guardar(l); },
  cuenta() { return this.leer().reduce((s, x) => s + x.n, 0); },
  subtotal() { return this.leer().reduce((s, x) => s + x.n * PRODUCTOS[x.id].precio, 0); },
  html() {
    return this.leer().map((x, i) => {
      const p = PRODUCTOS[x.id], n = seguro(p.nombre);
      return `<li class="linea" data-i="${i}"><img src="${raiz}${seguro(p.foto)}" alt="" width="88" height="88"><h3><a href="${raiz}producto/${p.pagina}.html">${n}</a>${p.version ? `<small>${seguro(p.version)}</small>` : ""}</h3><span class="linea__total">${pesos(p.precio * x.n)}</span>
        <div class="linea__acciones"><div class="cantidad"><button type="button" data-mas="-1" aria-label="Quitar un ${n}"${x.n === 1 ? " disabled" : ""}>−</button><input type="number" value="${x.n}" min="1" max="${this.MAXIMO}" inputmode="numeric" aria-label="Cantidad de ${n}"><button type="button" data-mas="1" aria-label="Agregar un ${n}"${x.n === this.MAXIMO ? " disabled" : ""}>+</button></div><button type="button" class="enlace" data-quitar aria-label="Quitar ${n} del carrito">Quitar</button></div></li>`;
    }).join("");
  },
  // Pinta la lista sin perder el botón que se estaba usando
  pintar(lista) {
    const f = document.activeElement, li = f?.closest(".linea"), donde = li && lista.contains(li) && [li.dataset.i, f.dataset.mas, "quitar" in f.dataset];
    lista.innerHTML = this.html();
    if (!donde) return;
    const nueva = $(`[data-i="${donde[0]}"]`, lista) || $(".linea:last-child", lista);
    const b = nueva && $(donde[2] ? "[data-quitar]" : donde[1] ? `[data-mas="${donde[1]}"]` : "input", nueva);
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
