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

  /* ---------- Accesorios: el carrusel gira siempre. Se detiene con el mouse encima, al tocarlo o con el botón ---------- */
  const gira = $("[data-gira]");
  if (gira) {
    const pista = $(".gira__pista", gira), hojas = [...pista.children], boton = $("[data-pausa]", gira);
    let vuelta = 0, x = 0, antes = 0, parado = quieto, encima = false, visible = false, manual = 0;
    const armar = () => {
      const copias = () => pista.children.length / hojas.length;
      vuelta = (pista.children[hojas.length]?.offsetLeft ?? pista.scrollWidth) - hojas[0].offsetLeft;
      while (copias() < Math.ceil(innerWidth / vuelta) + 2) hojas.forEach((h) => {
        const c = h.cloneNode(true); c.setAttribute("aria-hidden", "true"); $("a", c).tabIndex = -1; pista.append(c);
      });
      vuelta = pista.children[hojas.length].offsetLeft - hojas[0].offsetLeft;
      x = vuelta + (x % vuelta); pista.scrollLeft = x;
    };
    // Siempre se mueve dentro de la segunda copia: por eso nunca llega a un borde
    const centrar = () => { x = vuelta + (((pista.scrollLeft % vuelta) + vuelta) % vuelta); pista.scrollLeft = x; };
    const mover = (ahora) => {
      const dt = Math.min(50, ahora - antes); antes = ahora;
      if (!parado && !encima && visible && ahora > manual) { x += dt * .045; if (x >= vuelta * 2) x -= vuelta; pista.scrollLeft = x; }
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
  }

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
