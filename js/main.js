/* =========================================================
   Tecnology Glass — interacciones del sitio
   ========================================================= */

/* ⚠️ CAMBIA ESTE NÚMERO por el WhatsApp real de la tienda.
   Formato: código de país + número, solo dígitos, sin "+" ni espacios.
   Ejemplo Colombia: "573001234567" */
const WHATSAPP_NUMBER = "0000000000";

/* =========================================================
   📱 CATÁLOGO — edita aquí los productos
   ---------------------------------------------------------
   nombre:      lo que se ve en la tarjeta
   categoria:   "celular" o "tablet" (define el filtro)
   descripcion: texto corto
   precio:      número sin puntos (ej. 1299000) o null para "Consultar precio"
   imagen:      ruta de una foto (ej. "img/productos/iphone-15.jpg") o null para el dibujo
   etiqueta:    texto destacado opcional (ej. "Nuevo", "Más vendido") o null
   detalles:    lista de puntos que se ven en la ventana "Ver detalles"
   colores:     colores disponibles: [nombre, código de color]. ⚠️ De ejemplo: pon los reales.
   ========================================================= */
const PRODUCTOS = [
  {
    nombre: "iPhone", categoria: "celular", descripcion: "Varios modelos y capacidades disponibles.", precio: null, imagen: null, etiqueta: "Más vendido",
    detalles: ["Varias capacidades de almacenamiento", "Te ayudamos a pasar tus fotos y contactos", "Entregado probado y con garantía"],
    colores: [["Negro", "#1d2129"], ["Blanco", "#eef1f6"], ["Azul", "#3b6fe0"], ["Rosado", "#e8b4c3"]],
  },
  {
    nombre: "Samsung Galaxy", categoria: "celular", descripcion: "Gama alta, media y de entrada.", precio: null, imagen: null, etiqueta: null,
    detalles: ["Modelos de gama alta, media y de entrada", "Configuración inicial incluida", "Entregado probado y con garantía"],
    colores: [["Negro", "#1d2129"], ["Azul", "#3b6fe0"], ["Verde", "#7fa89a"], ["Morado", "#8b7bd8"]],
  },
  {
    nombre: "Xiaomi / Redmi", categoria: "celular", descripcion: "Excelente relación calidad-precio.", precio: null, imagen: null, etiqueta: null,
    detalles: ["Muy buena relación calidad-precio", "Carga rápida en la mayoría de modelos", "Entregado probado y con garantía"],
    colores: [["Negro", "#1d2129"], ["Azul", "#3b6fe0"], ["Verde", "#7fa89a"]],
  },
  {
    nombre: "Motorola", categoria: "celular", descripcion: "Resistentes, con gran batería.", precio: null, imagen: null, etiqueta: null,
    detalles: ["Batería de larga duración", "Android sencillo y fluido", "Entregado probado y con garantía"],
    colores: [["Negro", "#1d2129"], ["Azul", "#3b6fe0"], ["Gris", "#6b7280"]],
  },
  {
    nombre: "iPad", categoria: "tablet", descripcion: "Para estudiar, trabajar y crear.", precio: null, imagen: null, etiqueta: null,
    detalles: ["Ideal para estudiar, trabajar y dibujar", "Compatible con teclado y lápiz (según modelo)", "Entregado probado y con garantía"],
    colores: [["Gris", "#6b7280"], ["Plata", "#c3cad6"], ["Azul", "#3b6fe0"], ["Rosado", "#e8b4c3"]],
  },
  {
    nombre: "Samsung Galaxy Tab", categoria: "tablet", descripcion: "Pantallas grandes para todo el día.", precio: null, imagen: null, etiqueta: "Nuevo",
    detalles: ["Pantalla grande para series y clases", "Batería para todo el día", "Entregado probado y con garantía"],
    colores: [["Gris", "#6b7280"], ["Plata", "#c3cad6"], ["Morado", "#8b7bd8"]],
  },
  {
    nombre: "Lenovo / Xiaomi Pad", categoria: "tablet", descripcion: "Ideales para clases y entretenimiento.", precio: null, imagen: null, etiqueta: null,
    detalles: ["Perfecta para clases virtuales", "Gran pantalla a buen precio", "Entregado probado y con garantía"],
    colores: [["Gris", "#6b7280"], ["Azul", "#3b6fe0"]],
  },
];

/* =========================================================
   🔥 OFERTAS — edita aquí las promociones
   ---------------------------------------------------------
   icono: nombre del ícono (shield, battery, phone, tablet, tag…).
   precio y precioAntes: números sin puntos. El descuento (%) se calcula solo.
   desde: true muestra "Desde" antes del precio.
   ⚠️ Los precios de abajo son de EJEMPLO: cámbialos por los reales.
   ========================================================= */
const OFERTAS = [
  { nombre: "Combo protección", detalle: "Vidrio templado + forro antigolpes + instalación.", precio: 39900, precioAntes: 55000, icono: "shield", etiqueta: "Más pedido", desde: false },
  { nombre: "Cambio de batería", detalle: "Para iPhone y Android. Incluye revisión general.", precio: 89900, precioAntes: 120000, icono: "battery", etiqueta: null, desde: true },
  { nombre: "Celular gama media 128 GB", detalle: "Pantalla grande, buena cámara y batería para todo el día.", precio: 649900, precioAntes: 749900, icono: "phone", etiqueta: null, desde: false },
  { nombre: "Tablet 10\" para estudio", detalle: "Ideal para clases virtuales, lectura y series.", precio: 529900, precioAntes: 599900, icono: "tablet", etiqueta: "Últimas unidades", desde: false },
];

/* =========================================================
   ⭐ OPINIONES — edita aquí las opiniones de tus clientes
   ---------------------------------------------------------
   Pon solo opiniones reales (con permiso del cliente). Mientras la lista
   esté vacía, la sección muestra una invitación a dejar la primera opinión.
   ========================================================= */
const OPINIONES = [
  // Agrega aquí opiniones reales, por ejemplo:
  // { nombre: "Ana P.", servicio: "Cambio de pantalla", estrellas: 5, texto: "Me cambiaron la pantalla el mismo día y quedó como nuevo." },
];

/* =========================================================
   🖼️ GALERÍA — tipos de reparación (o fotos de tus trabajos)
   ---------------------------------------------------------
   titulo:   lo que se ve en la tarjeta
   detalle:  texto corto que aparece al verla en grande
   equipo:   "celular" o "tablet" (para el dibujo)
   icono:    nombre del ícono (screen, battery, plug, tablet, camera, sparkle, drop, chip…)
   imagen:   ruta de una foto real (ej. "img/trabajos/pantalla-a54.jpg") o null para el dibujo
   grande:   true para una tarjeta grande (2×2); ancho: true para una tarjeta ancha (2×1)
   ========================================================= */
const TRABAJOS = [
  { titulo: "Cambio de pantalla", detalle: "Pantallas rotas, manchas o táctil que no responde.", equipo: "celular", icono: "screen", imagen: null, grande: true },
  { titulo: "Cambio de batería", detalle: "Para equipos que se descargan rápido o se apagan solos.", equipo: "celular", icono: "battery", imagen: null, grande: false },
  { titulo: "Puerto de carga", detalle: "Cuando no carga, carga lento o hay que mover el cable.", equipo: "celular", icono: "plug", imagen: null, grande: false },
  { titulo: "Pantallas de tablet", detalle: "Vidrio y display para tablets de todas las marcas.", equipo: "tablet", icono: "tablet", imagen: null, grande: false },
  { titulo: "Cámaras", detalle: "Lentes rotos, cámaras borrosas o que no enfocan.", equipo: "celular", icono: "camera", imagen: null, grande: false },
  { titulo: "Tapa trasera", detalle: "Cambio de vidrio o tapa trasera quebrada.", equipo: "celular", icono: "sparkle", imagen: null, ancho: true },
  { titulo: "Daño por líquidos", detalle: "Limpieza interna y recuperación de equipos mojados.", equipo: "celular", icono: "drop", imagen: null },
  { titulo: "Software y respaldo", detalle: "Lentitud, fallas del sistema y copia de tu información.", equipo: "celular", icono: "chip", imagen: null },
];

/* Fecha de fin de las ofertas. null = último día del mes actual a las 11:59 p. m. */
const FIN_OFERTAS = null; // ejemplo: "2027-01-31T23:59:59-05:00"

/* =========================================================
   Utilidades
   ========================================================= */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

const waLink = (msg) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
const escapeHTML = (t) =>
  String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pesos = (n) =>
  new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(n);

const ico = (id, cls = "ico") => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;

const bindWhatsApp = (root = document) => {
  $$("[data-whatsapp]", root).forEach((el) => {
    el.href = waLink(el.dataset.whatsapp);
    el.target = "_blank";
    el.rel = "noopener";
  });
};

/* =========================================================
   Render del catálogo y las ofertas
   ========================================================= */
const productGrid = $("#productGrid");
if (productGrid) {
  const cards = PRODUCTOS.map((p, i) => {
    const tablet = p.categoria === "tablet";
    const media = p.imagen
      ? `<img src="${escapeHTML(p.imagen)}" alt="${escapeHTML(p.nombre)}" loading="lazy">`
      : `<div class="device device--${tablet ? "tablet" : "phone"}"></div>`;
    const precio = p.precio ? `<p class="product__price">${pesos(p.precio)}</p>` : "";
    const msg = `Hola, quiero información y precio de ${p.nombre}.`;
    return `
      <article class="product reveal" data-category="${tablet ? "tablet" : "celular"}">
        ${p.etiqueta ? `<span class="product__ribbon">${escapeHTML(p.etiqueta)}</span>` : ""}
        <button type="button" class="product__img" data-detail="${i}" aria-label="Ver detalles de ${escapeHTML(p.nombre)}">${media}</button>
        <span class="product__tag${tablet ? " product__tag--tablet" : ""}">${tablet ? "Tablet" : "Celular"}</span>
        <h3 class="product__name">${escapeHTML(p.nombre)}</h3>
        <p class="product__desc">${escapeHTML(p.descripcion)}</p>
        ${precio}
        <button type="button" class="product__more" data-detail="${i}">Ver detalles</button>
        <a href="#" class="btn btn--outline btn--full" data-whatsapp="${escapeHTML(msg)}">${p.precio ? "Lo quiero" : "Consultar precio"}</a>
      </article>`;
  });
  cards.push(`
      <article class="product product--cta reveal" data-category="todos">
        <div class="product__cta-icon">${ico("search")}</div>
        <h3 class="product__name">¿Buscas otro modelo?</h3>
        <p class="product__desc">Dinos cuál quieres y te lo conseguimos.</p>
        <a href="#" class="btn btn--primary btn--full" data-whatsapp="Hola, estoy buscando un modelo específico de celular/tablet.">Escríbenos</a>
      </article>`);
  productGrid.innerHTML = cards.join("");
}

const offerGrid = $("#offerGrid");
if (offerGrid) {
  offerGrid.innerHTML = OFERTAS.map((o) => {
    const dto = o.precioAntes ? Math.round((1 - o.precio / o.precioAntes) * 100) : 0;
    const msg = `Hola, me interesa la oferta: ${o.nombre}.`;
    return `
      <article class="offer reveal">
        ${dto > 0 ? `<span class="offer__badge">-${dto}%</span>` : ""}
        ${o.etiqueta ? `<span class="offer__tag">${escapeHTML(o.etiqueta)}</span>` : ""}
        <div class="offer__icon" aria-hidden="true">${ico(o.icono || "tag")}</div>
        <h3 class="offer__name">${escapeHTML(o.nombre)}</h3>
        <p class="offer__detail">${escapeHTML(o.detalle)}</p>
        <div class="offer__prices">
          ${o.precioAntes ? `<s class="offer__old">${pesos(o.precioAntes)}</s>` : ""}
          <p class="offer__price">${o.desde ? "<small>Desde</small> " : ""}<span class="offer__num" data-price="${o.precio}">${pesos(o.precio)}</span></p>
        </div>
        <a href="#" class="btn btn--primary btn--full" data-whatsapp="${escapeHTML(msg)}">¡La quiero!</a>
      </article>`;
  }).join("");
}

bindWhatsApp();

/* =========================================================
   Ventana de detalle de producto
   ========================================================= */
if (productGrid) {
  const modal = document.createElement("dialog");
  modal.className = "modal";
  modal.id = "productModal";
  modal.setAttribute("aria-labelledby", "modalTitle");
  document.body.appendChild(modal);
  let actual = null, colorSel = null;

  const waBtn = () => $(".modal__wa", modal);
  const actualizarWa = () => {
    const p = PRODUCTOS[actual];
    const color = colorSel !== null && p.colores ? p.colores[colorSel][0] : null;
    const msg = `Hola, quiero información y precio de ${p.nombre}${color ? ` en color ${color.toLowerCase()}` : ""}.`;
    waBtn().href = waLink(msg);
    waBtn().textContent = color ? `Lo quiero en ${color.toLowerCase()}` : (p.precio ? "Lo quiero" : "Consultar precio");
  };

  const abrir = (i) => {
    actual = i; colorSel = null;
    const p = PRODUCTOS[i];
    const tablet = p.categoria === "tablet";
    const colores = p.colores || [];
    modal.innerHTML = `
      <div class="modal__box">
        <button type="button" class="modal__close" aria-label="Cerrar">✕</button>
        <div class="modal__media">
          ${p.imagen
            ? `<img src="${escapeHTML(p.imagen)}" alt="${escapeHTML(p.nombre)}">`
            : `<div class="device device--${tablet ? "tablet" : "phone"} device--big"></div>`}
        </div>
        <div class="modal__info">
          <span class="product__tag${tablet ? " product__tag--tablet" : ""}">${tablet ? "Tablet" : "Celular"}</span>
          <h2 class="modal__title" id="modalTitle">${escapeHTML(p.nombre)}</h2>
          <p class="modal__desc">${escapeHTML(p.descripcion)}</p>
          ${p.detalles && p.detalles.length ? `<ul class="checklist modal__list">${p.detalles.map((d) => `<li>${escapeHTML(d)}</li>`).join("")}</ul>` : ""}
          ${colores.length ? `
            <p class="modal__label">Colores <span id="colorName"></span></p>
            <div class="swatches" role="radiogroup" aria-label="Colores">
              ${colores.map(([n, hex], k) => `<button type="button" class="swatch" role="radio" aria-checked="false" aria-label="${escapeHTML(n)}" title="${escapeHTML(n)}" data-k="${k}" style="--c:${escapeHTML(hex)}"></button>`).join("")}
            </div>` : ""}
          <p class="modal__price">${p.precio ? pesos(p.precio) : "Precio según modelo y capacidad"}</p>
          <a class="btn btn--primary btn--full modal__wa" target="_blank" rel="noopener" href="#"></a>
          <p class="modal__note">Te respondemos por WhatsApp con modelos, precios y disponibilidad.</p>
        </div>
      </div>`;
    actualizarWa();
    $(".modal__close", modal).addEventListener("click", cerrar);
    $$(".swatch", modal).forEach((b) => b.addEventListener("click", () => {
      colorSel = +b.dataset.k;
      $$(".swatch", modal).forEach((x) => { x.classList.toggle("is-selected", x === b); x.setAttribute("aria-checked", x === b); });
      const dev = $(".device--big", modal);
      if (dev) dev.style.setProperty("--device-color", colores[colorSel][1]);
      $("#colorName", modal).textContent = `(${colores[colorSel][0]})`;
      actualizarWa();
    }));
    document.body.classList.add("no-scroll");
    modal.showModal();
    $(".modal__close", modal).focus();
  };

  const cerrar = () => {
    if (!modal.open) return;
    if (reduceMotion) { modal.close(); return; }
    modal.classList.add("is-closing");
    setTimeout(() => { modal.classList.remove("is-closing"); modal.close(); }, 200);
  };
  modal.addEventListener("close", () => document.body.classList.remove("no-scroll"));
  modal.addEventListener("cancel", (e) => { e.preventDefault(); cerrar(); }); // tecla Escape
  modal.addEventListener("click", (e) => { if (e.target === modal) cerrar(); }); // clic fuera

  productGrid.addEventListener("click", (e) => {
    const t = e.target.closest("[data-detail]");
    if (t) abrir(+t.dataset.detail);
  });
}

/* =========================================================
   Carrusel de opiniones
   ========================================================= */
const reviews = $("#reviews");
if (reviews) {
  const track = $("#reviewTrack");
  const dotsBox = $("#reviewDots");
  if (!OPINIONES.length) {
    reviews.hidden = true;
    const vacio = $("#reviewsEmpty");
    if (vacio) vacio.hidden = false;
  } else {
    const estrellas = (n) =>
      Array.from({ length: 5 }, (_, k) => `<span class="star${k < n ? " is-on" : ""}" style="--i:${k}">★</span>`).join("");
    track.innerHTML = OPINIONES.map((o, i) => `
      <figure class="testimonial" role="group" aria-roledescription="opinión" aria-label="${i + 1} de ${OPINIONES.length}">
        <div class="stars" role="img" aria-label="${o.estrellas} de 5 estrellas">${estrellas(o.estrellas)}</div>
        <blockquote>“${escapeHTML(o.texto)}”</blockquote>
        <figcaption><span class="avatar">${escapeHTML((o.nombre || "?").trim()[0].toUpperCase())}</span><div><strong>${escapeHTML(o.nombre)}</strong><span>${escapeHTML(o.servicio || "")}</span></div></figcaption>
      </figure>`).join("");
    dotsBox.innerHTML = OPINIONES.map((_, i) =>
      `<button type="button" class="carousel__dot" aria-label="Ir a la opinión ${i + 1}" data-i="${i}"></button>`).join("");

    const cards = $$(".testimonial", track);
    const dots = $$(".carousel__dot", dotsBox);
    const paso = () => cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : track.clientWidth;
    const indice = () => Math.round(track.scrollLeft / paso());
    const ir = (i) => {
      const max = track.scrollWidth - track.clientWidth;
      const destino = Math.min(i * paso(), max);
      track.scrollTo({ left: destino, behavior: reduceMotion ? "auto" : "smooth" });
    };
    const marcar = () => {
      const max = track.scrollWidth - track.clientWidth;
      // Al llegar al final, marca el último punto
      const i = track.scrollLeft >= max - 4 ? cards.length - 1 : indice();
      dots.forEach((d, k) => d.setAttribute("aria-current", k === i ? "true" : "false"));
    };
    let scrollT;
    track.addEventListener("scroll", () => { clearTimeout(scrollT); scrollT = setTimeout(marcar, 60); }, { passive: true });
    marcar();

    const siguiente = () => {
      const max = track.scrollWidth - track.clientWidth;
      if (track.scrollLeft >= max - 4) ir(0); else ir(indice() + 1);
    };
    $("#reviewNext").addEventListener("click", () => { siguiente(); pausar(8000); });
    $("#reviewPrev").addEventListener("click", () => {
      const i = indice();
      ir(i <= 0 ? cards.length - 1 : i - 1); pausar(8000);
    });
    dots.forEach((d) => d.addEventListener("click", () => { ir(+d.dataset.i); pausar(8000); }));
    track.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); $("#reviewNext").click(); }
      if (e.key === "ArrowLeft") { e.preventDefault(); $("#reviewPrev").click(); }
    });

    // Avance automático: se detiene al pasar el mouse, tocar o enfocar, y cuando no está a la vista
    let timer = null, enVista = false, pausaHasta = 0, interaccion = false;
    const tick = () => {
      if (enVista && !interaccion && Date.now() > pausaHasta && !document.hidden) siguiente();
    };
    const pausar = (ms) => { pausaHasta = Date.now() + ms; };
    if (!reduceMotion) {
      timer = setInterval(tick, 5000);
      reviews.addEventListener("pointerenter", () => (interaccion = true));
      reviews.addEventListener("pointerleave", () => { interaccion = false; pausar(2500); });
      reviews.addEventListener("touchstart", () => pausar(9000), { passive: true });
      reviews.addEventListener("focusin", () => (interaccion = true));
      reviews.addEventListener("focusout", () => (interaccion = false));
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(([e]) => (enVista = e.isIntersecting), { threshold: 0.4 }).observe(reviews);
      } else enVista = true;
    }
  }
}

/* =========================================================
   Galería con vista ampliada (lightbox)
   ========================================================= */
const galleryGrid = $("#galleryGrid");
if (galleryGrid) {
  const arte = (t, big = false) => t.imagen
    ? `<img src="${escapeHTML(t.imagen)}" alt="${escapeHTML(t.titulo)}" loading="lazy">`
    : `<span class="art${big ? " art--big" : ""}" aria-hidden="true">
         <span class="device device--${t.equipo === "tablet" ? "tablet" : "phone"}"></span>
         <span class="art__icon">${ico(t.icono || "wrench")}</span>
         <span class="art__ring"></span>
       </span>`;
  if (!TRABAJOS.length) {
    $("#galeria").hidden = true;
  } else {
    galleryGrid.innerHTML = TRABAJOS.map((t, i) => `
      <button type="button" class="tile reveal${t.grande ? " tile--big" : t.ancho ? " tile--wide" : ""}" data-i="${i}" aria-label="Ver en grande: ${escapeHTML(t.titulo)}">
        <span class="tile__media">${arte(t)}</span>
        <span class="tile__caption"><strong>${escapeHTML(t.titulo)}</strong><span>Ver en grande ⤢</span></span>
      </button>`).join("");

    const box = document.createElement("dialog");
    box.className = "lightbox";
    box.setAttribute("aria-label", "Galería");
    box.innerHTML = `
      <div class="lightbox__inner">
        <button type="button" class="modal__close lightbox__close" aria-label="Cerrar">✕</button>
        <button type="button" class="lightbox__nav lightbox__nav--prev" aria-label="Anterior">‹</button>
        <figure class="lightbox__figure">
          <div class="lightbox__media"></div>
          <figcaption class="lightbox__caption">
            <span class="lightbox__count"></span>
            <strong class="lightbox__title"></strong>
            <span class="lightbox__detail"></span>
            <a class="btn btn--primary btn--sm lightbox__wa" target="_blank" rel="noopener" href="#">Cotizar este arreglo</a>
          </figcaption>
        </figure>
        <button type="button" class="lightbox__nav lightbox__nav--next" aria-label="Siguiente">›</button>
      </div>`;
    document.body.appendChild(box);
    let actual = 0;

    const mostrar = (i, dir = 0) => {
      actual = (i + TRABAJOS.length) % TRABAJOS.length;
      const t = TRABAJOS[actual];
      const media = $(".lightbox__media", box);
      media.innerHTML = arte(t, true);
      if (!reduceMotion && dir) { media.classList.remove("slide-l", "slide-r"); void media.offsetWidth; media.classList.add(dir > 0 ? "slide-l" : "slide-r"); }
      $(".lightbox__count", box).textContent = `${actual + 1} / ${TRABAJOS.length}`;
      $(".lightbox__title", box).textContent = t.titulo;
      $(".lightbox__detail", box).textContent = t.detalle || "";
      $(".lightbox__wa", box).href = waLink(`Hola Tecnology Glass, quiero cotizar: ${t.titulo}.`);
    };
    const cerrar = () => {
      if (!box.open) return;
      if (reduceMotion) { box.close(); return; }
      box.classList.add("is-closing");
      setTimeout(() => { box.classList.remove("is-closing"); box.close(); }, 200);
    };

    galleryGrid.addEventListener("click", (e) => {
      const tile = e.target.closest(".tile");
      if (!tile) return;
      mostrar(+tile.dataset.i);
      document.body.classList.add("no-scroll");
      box.showModal();
      $(".lightbox__close", box).focus();
    });
    $(".lightbox__close", box).addEventListener("click", cerrar);
    $(".lightbox__nav--prev", box).addEventListener("click", () => mostrar(actual - 1, -1));
    $(".lightbox__nav--next", box).addEventListener("click", () => mostrar(actual + 1, 1));
    box.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") mostrar(actual + 1, 1);
      if (e.key === "ArrowLeft") mostrar(actual - 1, -1);
    });
    box.addEventListener("cancel", (e) => { e.preventDefault(); cerrar(); });
    box.addEventListener("click", (e) => { if (e.target === box || e.target.classList.contains("lightbox__inner")) cerrar(); });
    box.addEventListener("close", () => document.body.classList.remove("no-scroll"));

    // Deslizar con el dedo para cambiar de imagen
    let x0 = null;
    box.addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true });
    box.addEventListener("touchend", (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) mostrar(actual + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
      x0 = null;
    });
  }
}

/* =========================================================
   Pestañas: cotizar reparación / agendar cita
   ========================================================= */
const panel = $("#cotizar");
if (panel) {
  const tabs = $$(".panel__tab", panel);
  const activar = (id, foco = false) => {
    tabs.forEach((t) => {
      const on = t.getAttribute("aria-controls") === id;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
      if (on && foco) t.focus();
    });
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => activar(t.getAttribute("aria-controls")));
    t.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const next = tabs[(i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
      activar(next.getAttribute("aria-controls"), true);
    });
  });
  // Enlaces a #cotizador o #agendar abren la pestaña correcta
  const irA = (id) => {
    activar(id);
    panel.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  };
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href="#cotizador"], a[href="#agendar"]');
    if (!a) return;
    e.preventDefault();
    irA(a.getAttribute("href").slice(1));
    history.replaceState(null, "", a.getAttribute("href"));
  });
  if (location.hash === "#agendar" || location.hash === "#cotizador") setTimeout(() => irA(location.hash.slice(1)), 50);
}

/* =========================================================
   Menú móvil y encabezado
   ========================================================= */
const header = $("#header");
const nav = $("#nav");
const toggle = $("#menuToggle");

const closeMenu = () => {
  if (!nav) return;
  nav.classList.remove("is-open");
  toggle.classList.remove("is-open");
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-label", "Abrir menú");
  document.body.classList.remove("no-scroll");
};

if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open);
    toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    document.body.classList.toggle("no-scroll", open);
  });
  $$("a", nav).forEach((a) => a.addEventListener("click", closeMenu));
  $$(".header .logo").forEach((a) => a.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (e) => e.key === "Escape" && closeMenu());
}

/* Encabezado, barra de progreso y botón "volver arriba" al hacer scroll */
const progress = $("#progress");
const toTop = $("#toTop");
let ticking = false;
const onScroll = () => {
  const y = window.scrollY;
  header && header.classList.toggle("is-scrolled", y > 20);
  if (progress) {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  }
  if (toTop) {
    const show = y > 700;
    if (show) toTop.hidden = false;
    toTop.classList.toggle("is-visible", show);
  }
  ticking = false;
};
window.addEventListener("scroll", () => {
  if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
}, { passive: true });
onScroll();
toTop && toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));

/* Resaltar en el menú la sección visible */
if (nav && "IntersectionObserver" in window) {
  const links = $$(".nav__link", nav);
  const map = new Map(links.map((l) => [l.getAttribute("href").slice(1), l]));
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((l) => l.classList.remove("is-current"));
      const link = map.get(e.target.id);
      link && link.classList.add("is-current");
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  map.forEach((_, id) => { const sec = document.getElementById(id); sec && spy.observe(sec); });
}

/* =========================================================
   Filtro de productos
   ========================================================= */
const filters = $$(".filter");
filters.forEach((btn) =>
  btn.addEventListener("click", () => {
    filters.forEach((b) => {
      b.classList.toggle("is-active", b === btn);
      b.setAttribute("aria-selected", b === btn);
    });
    const f = btn.dataset.filter;
    $$(".product").forEach((p) => {
      const show = f === "todos" || p.dataset.category === f || p.dataset.category === "todos";
      p.hidden = !show;
      if (show && !reduceMotion) {
        p.classList.remove("is-pop");
        void p.offsetWidth; // reinicia la animación
        p.classList.add("is-pop");
      }
    });
  })
);

/* =========================================================
   Aparición escalonada al hacer scroll + contadores
   ========================================================= */
const animateCount = (el) => {
  const target = +el.dataset.count;
  const prefix = el.dataset.prefix || "";
  const suffix = el.dataset.suffix || "";
  const duration = 1400;
  const start = performance.now();
  const tick = (now) => {
    const p = Math.min((now - start) / duration, 1);
    el.textContent = prefix + Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

// Retraso escalonado para los elementos de una misma cuadrícula
$$(".products, .services, .accessories__grid, .testimonials, .offers, .faq, .steps, .stats, .tips, .gallery").forEach((grid) => {
  $$(":scope > *", grid).forEach((child, i) => child.style.setProperty("--stagger", `${Math.min(i, 8) * 70}ms`));
});

if ("IntersectionObserver" in window && !reduceMotion) {
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-visible");
        $$("[data-count]", e.target).forEach(animateCount);
        io.unobserve(e.target);
      }),
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  $$(".reveal").forEach((el) => io.observe(el));
} else {
  $$(".reveal").forEach((el) => el.classList.add("is-visible"));
  $$("[data-count]").forEach((el) => {
    el.textContent = (el.dataset.prefix || "") + el.dataset.count + (el.dataset.suffix || "");
  });
}

/* =========================================================
   Animaciones del hero
   ========================================================= */
/* =========================================================
   Cuenta regresiva de las ofertas
   ========================================================= */
const countdown = $("#countdown");
if (countdown) {
  const end = FIN_OFERTAS
    ? new Date(FIN_OFERTAS)
    : (() => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth() + 1, 0, 23, 59, 59); })();
  const cells = Object.fromEntries($$("[data-cd]", countdown).map((el) => [el.dataset.cd, el]));
  const pad = (n) => String(n).padStart(2, "0");
  const set = (k, v) => {
    if (cells[k].textContent !== v) {
      cells[k].textContent = v;
      if (!reduceMotion) { cells[k].classList.remove("is-flip"); void cells[k].offsetWidth; cells[k].classList.add("is-flip"); }
    }
  };
  const tickCd = () => {
    let diff = Math.max(0, end - new Date());
    const d = Math.floor(diff / 864e5); diff -= d * 864e5;
    const h = Math.floor(diff / 36e5); diff -= h * 36e5;
    const m = Math.floor(diff / 6e4); diff -= m * 6e4;
    const s = Math.floor(diff / 1e3);
    set("d", pad(d)); set("h", pad(h)); set("m", pad(m)); set("s", pad(s));
  };
  tickCd();
  setInterval(tickCd, 1000);
}

/* =========================================================
   Formulario de contacto → WhatsApp
   ========================================================= */
const form = $("#contactForm");
const status = $("#formStatus");
if (form) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const nombre = data.get("nombre").trim();
    const mensaje = data.get("mensaje").trim();

    if (!nombre || !mensaje) {
      status.textContent = "Por favor escribe tu nombre y tu mensaje.";
      status.className = "form__status is-error";
      (!nombre ? form.nombre : form.mensaje).focus();
      return;
    }

    const equipo = data.get("equipo").trim();
    const texto =
      `Hola Tecnology Glass, soy ${nombre}.\n` +
      `Necesito: ${data.get("motivo")}\n` +
      (equipo ? `Equipo: ${equipo}\n` : "") +
      `Mensaje: ${mensaje}`;

    window.open(waLink(texto), "_blank", "noopener");
    status.textContent = "¡Listo! Te estamos llevando a WhatsApp para enviar tu mensaje.";
    status.className = "form__status is-ok";
    form.reset();
  });
}

/* =========================================================
   Cotizador de reparación
   ========================================================= */
const quoteForm = $("#quoteForm");
if (quoteForm) {
  const quoteSummary = $("#quoteSummary");
  const quoteSubmit = $("#quoteSubmit");
  const selected = (name) =>
    $$(`.chips[data-name="${name}"] .chip.is-selected`, quoteForm).map((c) => c.dataset.value);

  const updateQuote = () => {
    const tipo = selected("tipo")[0] || "Celular";
    const marca = selected("marca")[0];
    const fallas = selected("falla");
    const modelo = quoteForm.modelo.value.trim();
    const ready = marca && fallas.length;
    quoteSubmit.disabled = !ready;
    quoteSummary.innerHTML = ready
      ? `Tu cotización: <strong>${tipo} ${marca}${modelo ? " " + escapeHTML(modelo) : ""}</strong> — ${fallas.join(", ")}.`
      : "Elige la marca y la falla para armar tu cotización.";
  };

  $$(".chips", quoteForm).forEach((group) => {
    const single = group.hasAttribute("data-single");
    $$(".chip", group).forEach((chip) => {
      chip.setAttribute("aria-pressed", chip.classList.contains("is-selected"));
      chip.addEventListener("click", () => {
        if (single) {
          $$(".chip", group).forEach((c) => {
            c.classList.toggle("is-selected", c === chip);
            c.setAttribute("aria-pressed", c === chip);
          });
        } else {
          const on = chip.classList.toggle("is-selected");
          chip.setAttribute("aria-pressed", on);
        }
        updateQuote();
      });
    });
  });
  quoteForm.modelo.addEventListener("input", updateQuote);

  quoteForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (quoteSubmit.disabled) return;
    const modelo = quoteForm.modelo.value.trim();
    const texto =
      `Hola Tecnology Glass, quiero cotizar una reparación.\n` +
      `Equipo: ${selected("tipo")[0] || "Celular"} ${selected("marca")[0]}${modelo ? " " + modelo : ""}\n` +
      `Falla: ${selected("falla").join(", ")}`;
    window.open(waLink(texto), "_blank", "noopener");
  });
}

/* =========================================================
   Abierto / cerrado según la hora de Colombia
   ⚠️ Ajusta el horario real: 0 = domingo, 1 = lunes … 6 = sábado. null = cerrado.
   ========================================================= */
const HORARIO = {
  0: null,
  1: [9, 19], 2: [9, 19], 3: [9, 19], 4: [9, 19], 5: [9, 19], 6: [9, 19],
};
const ZONA = "America/Bogota";

/* Días en que la tienda NO abre (festivos, vacaciones). Formato "AAAA-MM-DD". */
const DIAS_CERRADOS = ["2026-12-25", "2027-01-01"];

const horaTexto = (h) => {
  const ampm = h >= 12 ? "p. m." : "a. m.";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:00 ${ampm}`;
};

const updateStatus = () => {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone: ZONA, weekday: "short", hour: "numeric", minute: "numeric", hour12: false })
      .formatToParts(new Date()).map((p) => [p.type, p.value])
  );
  const dia = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(parts.weekday);
  const ahora = (+parts.hour % 24) + (+parts.minute) / 60;
  const ymd = new Intl.DateTimeFormat("en-CA", { timeZone: ZONA }).format(new Date()); // AAAA-MM-DD
  const hoy = DIAS_CERRADOS.includes(ymd) ? null : HORARIO[dia];
  const abierto = hoy && ahora >= hoy[0] && ahora < hoy[1];

  let texto;
  if (abierto) {
    texto = `Abierto ahora. Cierra a las ${horaTexto(hoy[1])}`;
  } else if (hoy && ahora < hoy[0]) {
    texto = `Cerrado. Abre hoy a las ${horaTexto(hoy[0])}`;
  } else {
    let d = dia, extra = 0;
    do { d = (d + 1) % 7; extra++; } while (!HORARIO[d] && extra < 7);
    const nombres = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
    const cuando = extra === 1 ? "mañana" : `el ${nombres[d]}`;
    texto = HORARIO[d] ? `Cerrado. Abre ${cuando} a las ${horaTexto(HORARIO[d][0])}` : "Cerrado";
  }

  $$("[data-status]").forEach((el) => {
    el.textContent = texto;
    el.classList.toggle("is-closed", !abierto);
    el.hidden = false;
  });
};
updateStatus();
setInterval(updateStatus, 60 * 1000);

/* =========================================================
   Agendar cita (usa HORARIO y la hora de Colombia)
   ========================================================= */
const bookingForm = $("#bookingForm");
if (bookingForm) {
  const DIAS_A_MOSTRAR = 7;
  const daysBox = $("#bookingDays");
  const slotsBox = $("#bookingSlots");
  const summary = $("#bookingSummary");
  const nombresDia = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
  const nombresLargos = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  const meses = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  let diaSel = null, horaSel = null;

  // Fecha y hora actuales en Colombia
  const ahoraCO = () => {
    const parts = Object.fromEntries(
      new Intl.DateTimeFormat("en-US", { timeZone: ZONA, year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hour12: false })
        .formatToParts(new Date()).map((p) => [p.type, p.value])
    );
    return { y: +parts.year, m: +parts.month - 1, d: +parts.day, h: (+parts.hour % 24) + (+parts.minute) / 60 };
  };

  const horasDisponibles = (fecha, esHoy, horaActual) => {
    const h = HORARIO[fecha.getUTCDay()];
    if (!h || DIAS_CERRADOS.includes(fecha.toISOString().slice(0, 10))) return [];
    const out = [];
    for (let x = h[0]; x < h[1]; x++) if (!esHoy || x >= Math.ceil(horaActual + 0.5)) out.push(x);
    return out;
  };

  const now = ahoraCO();
  const dias = [];
  for (let i = 0; dias.length < DIAS_A_MOSTRAR && i < 21; i++) {
    const f = new Date(Date.UTC(now.y, now.m, now.d + i, 12));
    const horas = horasDisponibles(f, i === 0, now.h);
    if (horas.length) dias.push({ f, horas, hoy: i === 0, manana: i === 1 });
  }

  daysBox.innerHTML = dias.map((d, i) => `
    <button type="button" class="day" role="radio" aria-checked="false" data-i="${i}">
      <span class="day__name">${d.hoy ? "Hoy" : d.manana ? "Mañana" : nombresDia[d.f.getUTCDay()]}</span>
      <span class="day__num">${d.f.getUTCDate()}</span>
      <span class="day__month">${meses[d.f.getUTCMonth()]}</span>
    </button>`).join("") || `<p class="slots__empty">No hay días disponibles. Escríbenos por WhatsApp.</p>`;

  const fechaTexto = (d) =>
    `${d.hoy ? "hoy " : d.manana ? "mañana " : ""}${nombresLargos[d.f.getUTCDay()]} ${d.f.getUTCDate()} de ${meses[d.f.getUTCMonth()]}`;

  const actualizar = () => {
    const d = dias[diaSel];
    summary.innerHTML = d && horaSel !== null
      ? `Tu cita: <strong>${fechaTexto(d)}, ${horaTexto(horaSel)}</strong>`
      : d ? "Ahora elige una hora." : "Elige un día y una hora.";
  };

  const pintarHoras = () => {
    const d = dias[diaSel];
    slotsBox.innerHTML = d.horas.map((h) =>
      `<button type="button" class="chip slot" role="radio" aria-checked="false" data-h="${h}">${horaTexto(h)}</button>`).join("");
    $$(".slot", slotsBox).forEach((b, i) => {
      b.style.setProperty("--stagger", `${i * 35}ms`);
      b.addEventListener("click", () => {
        horaSel = +b.dataset.h;
        $$(".slot", slotsBox).forEach((x) => { x.classList.toggle("is-selected", x === b); x.setAttribute("aria-checked", x === b); });
        actualizar();
      });
    });
  };

  $$(".day", daysBox).forEach((b) =>
    b.addEventListener("click", () => {
      diaSel = +b.dataset.i;
      horaSel = null;
      $$(".day", daysBox).forEach((x) => { x.classList.toggle("is-selected", x === b); x.setAttribute("aria-checked", x === b); });
      pintarHoras();
      actualizar();
    })
  );

  bookingForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const nombre = bookingForm.nombre.value.trim();
    if (diaSel === null || horaSel === null) {
      summary.innerHTML = `<span class="is-error">Elige un día y una hora para tu cita.</span>`;
      return;
    }
    if (!nombre) {
      summary.innerHTML = `<span class="is-error">Escribe tu nombre para agendar.</span>`;
      bookingForm.nombre.focus();
      return;
    }
    const equipo = bookingForm.equipo.value.trim();
    const texto =
      `Hola Tecnology Glass, quiero agendar una cita.\n` +
      `Nombre: ${nombre}\n` +
      `Día: ${fechaTexto(dias[diaSel])}\n` +
      `Hora: ${horaTexto(horaSel)}` +
      (equipo ? `\nEquipo y falla: ${equipo}` : "");
    window.open(waLink(texto), "_blank", "noopener");
  });
}

/* =========================================================
   Comparador antes / después
   ========================================================= */
const ba = $("#beforeAfter");
const baRange = $("#baRange");
if (ba && baRange) {
  baRange.addEventListener("input", () => {
    ba.style.setProperty("--pos", baRange.value + "%");
    ba.classList.add("is-touched");
  });
  // Pequeña demostración automática la primera vez que aparece
  if (!reduceMotion && "IntersectionObserver" in window) {
    const demo = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      demo.disconnect();
      const frames = [50, 78, 22, 50];
      let k = 0;
      const next = () => {
        if (ba.classList.contains("is-touched") || k >= frames.length) return;
        ba.classList.add("is-demo");
        ba.style.setProperty("--pos", frames[k] + "%");
        baRange.value = frames[k++];
        setTimeout(next, 700);
      };
      setTimeout(next, 500);
      setTimeout(() => ba.classList.remove("is-demo"), 500 + frames.length * 700 + 100);
    }, { threshold: 0.6 });
    demo.observe(ba);
  }
}

/* Parallax suave en el hero al hacer scroll */
const hero = $(".hero");
if (hero && !reduceMotion) {
  const layers = [
    [$(".hero__visual", hero), 0.12],
    [$(".hero__circuits", hero), 0.08],
  ].filter(([el]) => el);
  let pending = false;
  const parallax = () => {
    const y = Math.min(window.scrollY, window.innerHeight);
    layers.forEach(([el, k]) => (el.style.translate = `0 ${(y * k).toFixed(1)}px`));
    pending = false;
  };
  window.addEventListener("scroll", () => {
    if (!pending) { requestAnimationFrame(parallax); pending = true; }
  }, { passive: true });
}

/* Tarjetas de consejos: girar al tocar (celular) o con teclado */
$$(".tip").forEach((tip) => {
  const btn = $(".tip__inner", tip);
  btn.addEventListener("click", (e) => {
    // Con mouse ya gira al pasar por encima; el clic solo cuenta en pantallas táctiles o con teclado (detail = 0)
    if (finePointer && e.detail > 0) return;
    const on = tip.classList.toggle("is-flipped");
    btn.setAttribute("aria-expanded", on);
  });
});

/* Rendimiento: pausar las animaciones de las secciones que no están en pantalla */
if ("IntersectionObserver" in window) {
  const pausador = new IntersectionObserver((entries) =>
    entries.forEach((e) => e.target.classList.toggle("is-offscreen", !e.isIntersecting)), { rootMargin: "120px 0px" });
  $$(".hero, .brands, .section, .footer").forEach((sec) => pausador.observe(sec));
}

/* =========================================================
   Animaciones elegantes
   ========================================================= */
// Títulos que aparecen palabra por palabra
const partirPalabras = (el) => {
  if (el.dataset.split) return;
  el.dataset.split = "1";
  el.setAttribute("aria-label", el.textContent.trim().replace(/\s+/g, " "));
  const palabras = el.textContent.trim().split(/\s+/);
  el.innerHTML = palabras
    .map((w, i) => `<span class="w" aria-hidden="true"><span style="--i:${i}">${escapeHTML(w)}</span></span>`)
    .join(" ");
};
if (!reduceMotion) {
  const h1 = $(".hero__title.split");
  if (h1) { partirPalabras(h1); requestAnimationFrame(() => requestAnimationFrame(() => h1.classList.add("is-in"))); }
  $$(".section__head .section__title, .offers__head .section__title").forEach(partirPalabras);
  document.documentElement.classList.add("anim-ready");
}

// Precios de las ofertas que suben contando al aparecer
if (!reduceMotion && "IntersectionObserver" in window) {
  const contar = (el) => {
    const fin = +el.dataset.price, t0 = performance.now(), dur = 1100;
    const paso = (t) => {
      const k = Math.min((t - t0) / dur, 1);
      el.textContent = pesos(Math.round(fin * (1 - Math.pow(1 - k, 3)) / 100) * 100);
      if (k < 1) requestAnimationFrame(paso); else el.textContent = pesos(fin);
    };
    requestAnimationFrame(paso);
  };
  const obsPrecios = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    contar(e.target); obsPrecios.unobserve(e.target);
  }), { threshold: 0.6 });
  $$(".offer__num").forEach((el) => obsPrecios.observe(el));
}

// Aviso amable junto al botón de WhatsApp (una vez por visita)
const waTip = $("#waTip");
if (waTip && !sessionStorage.getItem("tg-wa-tip")) {
  setTimeout(() => {
    if (document.hidden) return;
    sessionStorage.setItem("tg-wa-tip", "1");
    waTip.hidden = false;
    requestAnimationFrame(() => waTip.classList.add("is-on"));
    setTimeout(() => { waTip.classList.remove("is-on"); setTimeout(() => (waTip.hidden = true), 400); }, 7000);
  }, 6000);
  $(".wa-float")?.addEventListener("click", () => { waTip.classList.remove("is-on"); waTip.hidden = true; });
}

/* =========================================================
   Inicio: pantalla rota que queda como nueva y chat para cotizar
   ========================================================= */
const phone = $("#heroPhone");
if (phone) {
  const replay = $("#phoneReplay");
  // Hora real de Colombia en la pantalla de bloqueo
  const reloj = () => {
    const now = new Date();
    $("#lockTime").textContent = new Intl.DateTimeFormat("es-CO", { timeZone: ZONA, hour: "2-digit", minute: "2-digit", hour12: false }).format(now);
    const fecha = new Intl.DateTimeFormat("es-CO", { timeZone: ZONA, weekday: "long", day: "numeric", month: "long" }).format(now);
    $("#lockDate").textContent = fecha.charAt(0).toUpperCase() + fecha.slice(1);
  };
  reloj();
  const fases = ["is-lock", "is-cracked", "is-repairing", "is-chat"];
  let timers = [];
  const correr = () => {
    timers.forEach(clearTimeout); timers = [];
    phone.classList.remove(...fases, "is-done");
    void phone.offsetWidth;                       // reinicia las animaciones
    if (replay) replay.hidden = true;
    if (reduceMotion) { phone.classList.add("is-chat", "is-done"); return; }
    const plan = [[150, "is-lock"], [1100, "is-cracked"], [2500, "is-repairing"], [3700, "is-chat"]];
    plan.forEach(([t, c]) => timers.push(setTimeout(() => phone.classList.add(c), t)));
    timers.push(setTimeout(() => { phone.classList.add("is-done"); if (replay) replay.hidden = false; }, 3700 + 6200));
  };
  correr();
  replay && replay.addEventListener("click", correr);
}

/* Año actual en el pie de página */
const year = $("#year");
if (year) year.textContent = new Date().getFullYear();
