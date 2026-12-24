/* Carruseles, camino de los pasos y combo de la página de inicio */
{
  const pistas = $$("[data-carrusel]");
  pistas.forEach((caja) => {
    const pista = $(".carrusel__pista", caja), hojas = [...pista.children], [atras, adelante] = $$("[data-ir]", caja), puntos = $(".puntitos", caja);
    if (!hojas.length) return;
    const paso = () => (hojas[1] ? hojas[1].offsetLeft - hojas[0].offsetLeft : pista.clientWidth);
    const ir = (i) => pista.scrollTo({ left: hojas[i].offsetLeft - hojas[0].offsetLeft, behavior: quieto ? "auto" : "smooth" });
    if (puntos) {
      puntos.innerHTML = hojas.map((h) => `<button type="button" aria-label="${seguro($("h3", h).textContent)}"></button>`).join("");
      $$("button", puntos).forEach((b, i) => b.addEventListener("click", () => ir(i)));
    }
    const cuantas = () => Math.max(1, Math.floor(pista.clientWidth / paso() * .8));
    [atras, adelante].forEach((b) => b?.addEventListener("click", () => {
      const i = Math.round(pista.scrollLeft / paso()) + +b.dataset.ir * (puntos ? 1 : cuantas());
      ir(Math.max(0, Math.min(hojas.length - 1, i)));
    }));
    const medir = () => {
      const x = pista.scrollLeft, fin = pista.scrollWidth - pista.clientWidth;
      if (atras) { atras.disabled = x < 4; adelante.disabled = x > fin - 4; }
      if (puntos) { const i = x > fin - 4 ? hojas.length - 1 : Math.round(x / paso()); $$("button", puntos).forEach((b, k) => b.setAttribute("aria-current", k === i)); }
    };
    let pide = false;
    pista.addEventListener("scroll", () => { if (!pide) { pide = true; requestAnimationFrame(() => { pide = false; medir(); }); } }, { passive: true });
    addEventListener("resize", medir);
    medir();
  });

  /* ---------- Encuentra el tuyo: avanza solo y nunca llega al final ---------- */
  const ruleta = $("[data-ruleta]");
  if (ruleta) {
    const pista = $(".vitrina__pista", ruleta), hojas = [...pista.children], N = hojas.length, riel = $(".vitrina__riel", ruleta), boton = $("[data-pausa]", ruleta);
    const ESPERA = 4200;
    // Una copia antes y otra después: se vuelve al centro sin que se note
    const copia = (h) => { const c = h.cloneNode(true); c.setAttribute("aria-hidden", "true"); $("a", c).tabIndex = -1; return c; };
    pista.prepend(...hojas.map(copia)); pista.append(...hojas.map(copia));
    riel.innerHTML = hojas.map((h) => `<button type="button" aria-label="${seguro($("h3", h).textContent)}"><img src="${$("img", h).getAttribute("src").replace("-t.webp", "-tm.webp")}" alt="" width="60" height="60" loading="lazy"></button>`).join("");
    const minis = [...riel.children], todas = [...pista.children];
    const lugar = (k) => todas[k].offsetLeft - (pista.clientWidth - todas[k].offsetWidth) / 2;
    const cual = () => { let m = 0, d = 1e9; todas.forEach((h, k) => { const x = Math.abs(lugar(k) - pista.scrollLeft); if (x < d) { d = x; m = k; } }); return m; };
    let k = N, parado = quieto, encima = false, visible = false, reloj, quietud;
    const saltar = (i) => { k = i; pista.style.scrollBehavior = "auto"; pista.scrollLeft = lugar(k); };
    const marcar = () => {
      const i = k % N;
      minis.forEach((m, j) => m.setAttribute("aria-current", j === i));
      riel.scrollTo({ left: minis[i].offsetLeft - (riel.clientWidth - minis[i].offsetWidth) / 2, behavior: quieto ? "auto" : "smooth" });
    };
    let yendo = 0; // cuándo empezó el último movimiento pedido
    const ir = (i) => { k = i; yendo = performance.now(); pista.scrollTo({ left: lugar(k), behavior: quieto ? "auto" : "smooth" }); marcar(); contar(); };
    const contar = () => {
      clearTimeout(reloj);
      const anda = !parado && !encima && visible && !document.hidden;
      ruleta.classList.toggle("anda", anda);
      if (anda) reloj = setTimeout(() => ir(k + 1), ESPERA);
    };
    const reposo = () => { const m = cual(); if (m !== k) { if (performance.now() - yendo < 900) { clearTimeout(quietud); quietud = setTimeout(reposo, 950); return; } k = m; marcar(); contar(); } if (k < N || k >= N * 2) saltar(k < N ? k + N : k - N); };
    if ("onscrollend" in window) pista.addEventListener("scrollend", reposo);
    else pista.addEventListener("scroll", () => { clearTimeout(quietud); quietud = setTimeout(reposo, 160); }, { passive: true });
    $$("[data-ir]", ruleta).forEach((b) => b.addEventListener("click", () => ir(k + +b.dataset.ir)));
    minis.forEach((m, i) => m.addEventListener("click", () => { const b = N + i, a = [b - N, b, b + N].reduce((x, y) => (Math.abs(y - k) < Math.abs(x - k) ? y : x)); ir(Math.max(0, Math.min(todas.length - 1, a))); }));
    pista.addEventListener("click", (e) => { const h = e.target.closest(".lamina"), i = todas.indexOf(h); if (h && i !== k) { e.preventDefault(); ir(i); } });
    pista.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { encima = true; contar(); } });
    pista.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") { encima = false; contar(); } });
    pista.addEventListener("touchstart", () => { yendo = 0; clearTimeout(reloj); }, { passive: true }); pista.addEventListener("touchend", contar, { passive: true });
    pista.addEventListener("focusin", () => { encima = true; contar(); }); pista.addEventListener("focusout", () => { encima = false; contar(); });
    const pintar = () => { boton.setAttribute("aria-pressed", parado); boton.setAttribute("aria-label", parado ? "Mover el carrusel" : "Detener el carrusel"); };
    boton.addEventListener("click", () => { parado = !parado; pintar(); contar(); });
    document.addEventListener("visibilitychange", contar);
    addEventListener("resize", () => saltar(k));
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; contar(); }, { threshold: .35 }).observe(pista);
    pintar(); saltar(N); marcar();
  }

  /* ---------- Regla de precios: cada paso es un celular, del más barato al más caro ---------- */
  const regla = $("#regla");
  if (regla) {
    const porPagina = new Map();
    for (const p of Object.values(PRODUCTOS)) if (p.tipo === "Celulares" && !p.foto.endsWith(".svg") && !(porPagina.get(p.pagina)?.precio <= p.precio)) porPagina.set(p.pagina, p);
    const L = [...porPagina.values()].sort((a, b) => a.precio - b.precio), estante = $("#reglaEstante"), control = $("#reglaControl"), LADO = 5;
    control.max = L.length - 1;
    const [min, max] = $$(".regla__limites span", regla); min.textContent = pesos(L[0].precio); max.textContent = pesos(L.at(-1).precio);
    const nodos = Array.from({ length: LADO * 2 + 1 }, () => { const n = document.createElement("img"); n.alt = ""; n.width = n.height = 500; n.draggable = false; estante.append(n); return n; });
    let pos = 0, meta = 0, puesto = -1, andando = false, hueco = 0;
    const medir = () => { hueco = Math.min(210, Math.max(92, estante.clientWidth * .135)); };
    const pintar = () => {
      const c = Math.round(pos);
      for (let i = c - LADO; i <= c + LADO; i++) {
        const n = nodos[((i % nodos.length) + nodos.length) % nodos.length], p = L[i];
        n.hidden = !p; if (!p) continue;
        if (n.dataset.i !== String(i)) { n.dataset.i = i; n.src = raiz + p.foto; }
        const d = i - pos, a = Math.abs(d), s = 1 - Math.min(a, 1) * .46 - Math.max(0, Math.min(a, 5) - 1) * .035;
        n.style.transform = `translate(-50%, -50%) translateX(${(d * hueco + Math.sign(d) * Math.min(a, 1) * hueco * .55).toFixed(1)}px) scale(${s.toFixed(3)})`;
        n.style.opacity = Math.max(0, Math.min(1, LADO + .3 - a)).toFixed(2); n.style.zIndex = 20 - Math.round(a * 2);
      }
      if (c !== puesto && L[c]) {
        puesto = c; const p = L[c];
        $("#reglaPrecio").textContent = pesos(p.precio); $("#reglaNombre").textContent = p.nombre; $("#reglaVer").href = `${raiz}producto/${p.pagina}.html`;
        control.setAttribute("aria-valuetext", `${p.nombre}, ${pesos(p.precio)}`);
        if (!tocando) control.value = c;
      }
      control.style.setProperty("--lleno", `${pos / (L.length - 1) * 100}%`);
    };
    const andar = () => {
      if (andando) return; andando = true; let antes = performance.now();
      const paso = (t) => { const k = quieto ? 1 : 1 - Math.exp(-(t - antes) / 110); antes = t; pos += (meta - pos) * k; if (Math.abs(meta - pos) < .004) pos = meta; pintar(); if (pos !== meta) requestAnimationFrame(paso); else andando = false; };
      requestAnimationFrame(paso);
    };
    const hacia = (v) => { meta = Math.max(0, Math.min(L.length - 1, v)); andar(); };
    let tocando = false;
    control.addEventListener("input", () => { tocando = true; hacia(+control.value); });
    control.addEventListener("change", () => { tocando = false; });
    // También se arrastra con el dedo o el mouse sobre los celulares
    let desde = null, movio = 0;
    estante.addEventListener("pointerdown", (e) => { desde = { x: e.clientX, m: meta }; movio = 0; estante.setPointerCapture(e.pointerId); });
    estante.addEventListener("pointermove", (e) => { if (!desde) return; movio = Math.abs(e.clientX - desde.x); hacia(desde.m - (e.clientX - desde.x) / hueco * 1.6); });
    const soltar = (e) => { if (!desde) return; desde = null; if (movio < 6 && e.type === "pointerup") { const n = document.elementsFromPoint(e.clientX, e.clientY).find((x) => x.dataset?.i); if (n) { if (+n.dataset.i === puesto) location.href = $("#reglaVer").href; else hacia(+n.dataset.i); return; } } hacia(Math.round(meta)); };
    estante.addEventListener("pointerup", soltar); estante.addEventListener("pointercancel", soltar);
    medir(); addEventListener("resize", () => { medir(); pintar(); });
    const inicio = Math.round(L.length * .55);
    // La primera vez que aparece recorre la regla sola
    const mira = new IntersectionObserver(([en]) => { if (!en.isIntersecting) return; mira.disconnect(); pos = quieto ? inicio : Math.max(0, inicio - 14); pintar(); hacia(inicio); }, { threshold: .3 });
    mira.observe(regla);
  }

  /* ---------- Relojes: la foto cambia con el nombre ---------- */
  const relojero = $("#relojero");
  if (relojero) {
    const fotos = $$("img", relojero), nombres = $$("a", relojero);
    let i = 0, reloj, encima = false, visible = false;
    const poner = (n) => { i = n; [fotos, nombres].forEach((l) => l.forEach((x, k) => x.classList.toggle("puesto", k === n))); };
    const contar = () => { clearInterval(reloj); if (visible && !encima && !quieto) reloj = setInterval(() => poner((i + 1) % nombres.length), 2600); };
    nombres.forEach((a, n) => { a.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { encima = true; contar(); poner(n); } }); a.addEventListener("focus", () => { encima = true; contar(); poner(n); }); });
    relojero.addEventListener("pointerleave", () => { encima = false; contar(); }); relojero.addEventListener("focusout", () => { encima = false; contar(); });
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; contar(); }, { threshold: .4 }).observe(relojero);
  }

  /* ---------- Accesorios y consejos: giran siempre. Se detiene con el mouse encima, al tocarlo o con el botón ---------- */
  $$("[data-gira]").forEach((gira) => {
    const pista = $(".gira__pista", gira), hojas = [...pista.children], boton = $("[data-pausa]", gira);
    const paso_ = +gira.dataset.gira / 1000; // píxeles por milisegundo
    let vuelta = 0, x = 0, antes = 0, parado = quieto, encima = false, visible = false, manual = 0;
    const armar = () => {
      const copias = () => pista.children.length / hojas.length;
      vuelta = (pista.children[hojas.length]?.offsetLeft ?? pista.scrollWidth) - hojas[0].offsetLeft;
      while (copias() < Math.ceil(innerWidth / vuelta) + 2) hojas.forEach((h) => {
        const c = h.cloneNode(true); c.setAttribute("aria-hidden", "true"); $$("a, button", c).forEach((y) => (y.tabIndex = -1)); pista.append(c);
      });
      vuelta = pista.children[hojas.length].offsetLeft - hojas[0].offsetLeft;
      x = vuelta + (x % vuelta); pista.scrollLeft = x;
    };
    // Siempre se mueve dentro de la segunda copia: por eso nunca llega a un borde
    const centrar = () => { x = vuelta + (((pista.scrollLeft % vuelta) + vuelta) % vuelta); pista.scrollLeft = x; };
    const mover = (ahora) => {
      const dt = Math.min(50, ahora - antes); antes = ahora;
      if (!parado && !encima && visible && ahora > manual) { x += dt * paso_; if (x >= vuelta * 2) x -= vuelta; pista.scrollLeft = x; }
      requestAnimationFrame(mover);
    };
    const tocar = (ms) => { manual = performance.now() + ms; };
    let fin;
    pista.addEventListener("scroll", () => { if (performance.now() < manual) { tocar(1200); clearTimeout(fin); fin = setTimeout(centrar, 1150); } }, { passive: true });
    pista.addEventListener("touchstart", () => tocar(1e6), { passive: true });
    for (const t of ["touchend", "touchcancel"]) pista.addEventListener(t, () => { tocar(1200); clearTimeout(fin); fin = setTimeout(centrar, 1150); }, { passive: true });
    pista.addEventListener("wheel", (e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) tocar(1200); }, { passive: true });
    pista.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") encima = true; });
    pista.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") { encima = false; x = pista.scrollLeft; } });
    pista.addEventListener("focusin", () => { encima = true; }); pista.addEventListener("focusout", () => { encima = false; centrar(); });
    $$("[data-ir]", gira).forEach((b) => b.addEventListener("click", () => {
      tocar(1500); const paso = hojas[1].offsetLeft - hojas[0].offsetLeft;
      pista.scrollBy({ left: +b.dataset.ir * paso * Math.max(1, Math.floor(pista.clientWidth / paso / 2)), behavior: quieto ? "auto" : "smooth" });
    }));
    const pintar = () => { boton.setAttribute("aria-pressed", parado); boton.setAttribute("aria-label", parado ? "Mover el carrusel" : "Detener el carrusel"); };
    boton.addEventListener("click", () => { parado = !parado; pintar(); });
    pintar(); armar(); addEventListener("resize", armar);
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(pista);
    requestAnimationFrame((t) => { antes = t; mover(t); });
  });

  /* ---------- Pasos: el circuito se enciende al bajar ---------- */
  const proceso = $("#proceso");
  if (proceso) {
    const camino = $(".proceso__camino", proceso), pasos = $$("li", proceso);
    const medir = () => {
      const r = camino.getBoundingClientRect(), alto = getComputedStyle($(".proceso__ancho", proceso)).display === "none";
      const p = quieto ? 1 : Math.min(1, Math.max(0, alto ? (innerHeight * .62 - r.top) / (r.height * .86) : (innerHeight * .88 - r.top) / (innerHeight * .5)));
      camino.style.setProperty("--p", p.toFixed(3));
      pasos.forEach((li, i) => li.classList.toggle("encendido", p >= i / pasos.length + (i ? .01 : 0) && p > 0));
    };
    let pide = false;
    const pedir = () => { if (!pide) { pide = true; requestAnimationFrame(() => { pide = false; medir(); }); } };
    addEventListener("scroll", pedir, { passive: true }); addEventListener("resize", pedir); medir();
  }
  const consejos = $("#consejos");
  if (consejos) new IntersectionObserver(([en]) => consejos.classList.toggle("a-la-vista", en.isIntersecting)).observe(consejos);

  /* ---------- Combo ---------- */
  const combo = $("#combo");
  if (combo) {
    const foto = $("#comboFoto"), cajas = $("#comboExtras");
    const elegidos = () => $$("[name=extra]:checked", combo).map((x) => x.value);
    const pintar = () => {
      const cel = combo.elements.celular.value, ex = elegidos(), src = `${raiz}${PRODUCTOS[cel].grande}`;
      if (new URL(src, location.href).href !== foto.src) { foto.src = src; if (!quieto) foto.animate([{ opacity: 0, transform: "translateX(40px)" }, { opacity: 1, transform: "none" }], { duration: 420, easing: "cubic-bezier(.22,.8,.24,1)" }); }
      $$("img", cajas).forEach((i) => ex.includes(i.dataset.id) || i.remove());
      ex.forEach((id) => $(`[data-id="${id}"]`, cajas) || cajas.insertAdjacentHTML("beforeend", `<img data-id="${id}" src="${raiz}${seguro(PRODUCTOS[id].foto)}" alt="" width="84" height="84">`));
      $("#comboVersion").textContent = PRODUCTOS[cel].version;
      $("#comboTotal").textContent = pesos([cel, ...ex].reduce((s, id) => s + PRODUCTOS[id].precio, 0));
    };
    combo.addEventListener("change", pintar);
    combo.addEventListener("submit", (e) => {
      e.preventDefault();
      [combo.elements.celular.value, ...elegidos()].forEach((id) => Carrito.agregar(id, "", 1));
      Carrito.abrir();
    });
    pintar();
  }
}

/* Duelo de celulares: cada botón muestra otra pareja y las barras vuelven a crecer */
{
  const duelo = $("#duelo");
  if (duelo) {
    const botones = $$("[data-duelo]", duelo), rondas = $$("[data-ronda]", duelo);
    const correr = (r) => { if (quieto) return; r.classList.remove("corre"); void r.offsetWidth; r.classList.add("corre"); };
    botones.forEach((b, i) => b.addEventListener("click", () => { botones.forEach((x) => x.setAttribute("aria-pressed", x === b)); rondas.forEach((r, k) => (r.hidden = k !== i)); correr(rondas[i]); }));
    if (!quieto) { duelo.classList.add("espera"); const o = new IntersectionObserver(([en]) => { if (!en.isIntersecting) return; o.disconnect(); duelo.classList.remove("espera"); correr(rondas.find((r) => !r.hidden)); }, { threshold: .35 }); o.observe(duelo); }
  }
}
