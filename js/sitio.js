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
{
  const menu = $("#menu"), boton = $("#menuBoton");
  const abrir = (si) => {
    menu.classList.toggle("abierto", si);
    boton.setAttribute("aria-expanded", si);
    boton.textContent = si ? "Cerrar" : "Menú";
  };
  boton.addEventListener("click", () => abrir(!menu.classList.contains("abierto")));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("abierto")) { abrir(false); boton.focus(); }
  });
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
      return `<li class="linea" data-i="${i}"><img src="${raiz}${seguro(p.foto)}" alt="" width="88" height="88"><h3><a href="${raiz}producto/${x.id}.html">${n}</a>${x.detalle ? `<small>${seguro(x.detalle)}</small>` : ""}</h3><span class="linea__total">${pesos(p.precio * x.n)}</span>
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

/* ---------- Carrusel de marcas ---------- */
{
  const cinta = $(".marcas__cinta");
  if (cinta) { const c = cinta.firstElementChild.cloneNode(true); c.setAttribute("aria-hidden", "true"); cinta.append(c); }
}
