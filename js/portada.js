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

  /* ---------- Vitrina: el celular gira mientras se pasa de uno a otro ---------- */
  const vitrina = $("#vitrina"), N = 9;
  if (vitrina && !quieto) {
    const hojas = $$("[data-vitrina]", vitrina).map((el) => ({ el, img: $("img", el), rutas: [] }));
    const girar = (h, x) => { const s = h.rutas[Math.max(0, Math.min(N - 1, Math.round(x)))]; if (s && h.img.src !== s) h.img.src = s; };
    const mover = () => { const v = vitrina.getBoundingClientRect(); hojas.forEach((h) => { if (h.raton) return; const r = h.el.getBoundingClientRect(); girar(h, 6 - (r.left - v.left - parseFloat(getComputedStyle(vitrina).paddingLeft)) / r.width * 6); }); };
    new IntersectionObserver(([en], o) => {
      if (!en.isIntersecting) return;
      o.disconnect();
      hojas.forEach((h) => { for (let i = 0; i < N; i++) { const m = new Image(); m.onload = () => { h.rutas[i] = m.src; }; m.src = `${raiz}img/vitrina/${h.el.dataset.vitrina}-${i}.webp`; } });
    }, { rootMargin: "600px" }).observe(vitrina);
    let pide = false;
    vitrina.addEventListener("scroll", () => { if (!pide) { pide = true; requestAnimationFrame(() => { pide = false; mover(); }); } }, { passive: true });
    if (matchMedia("(hover: hover)").matches) hojas.forEach((h) => {
      h.el.addEventListener("pointermove", (e) => { const r = h.el.getBoundingClientRect(); h.raton = true; girar(h, (e.clientX - r.left) / r.width * (N - 1)); });
      h.el.addEventListener("pointerleave", () => { h.raton = false; mover(); });
    });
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
      $("#comboTotal").textContent = pesos([cel, ...ex].reduce((s, id) => s + PRODUCTOS[id].precio, 0));
    };
    combo.addEventListener("change", pintar);
    combo.addEventListener("submit", (e) => {
      e.preventDefault();
      const cel = combo.elements.celular.value;
      [cel, ...elegidos()].forEach((id) => { const p = PRODUCTOS[id]; Carrito.agregar(id, [p.base, p.pide && `para ${PRODUCTOS[cel].nombre}`].filter(Boolean).join(", "), 1); });
      Carrito.abrir();
    });
    pintar();
  }
}
