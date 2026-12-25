/* Página de un producto: fotos y agregar al carrito */
{
  const marco = $(".galeria__principal"), fotos = $$(".galeria__principal > *"), minis = $$(".galeria__miniaturas button");
  let cual = 0;
  // Las fotos vecinas se cargan antes, para que al pasar no se vea el cuadro vacío
  const vecinas = () => [1, -1, 2].forEach((d) => { const f = fotos[(cual + d + fotos.length) % fotos.length]; if (f?.loading === "lazy") f.loading = "eager"; });
  if (document.readyState === "complete") vecinas(); else addEventListener("load", () => setTimeout(vecinas, 300));
  const mostrar = (i, dir = Math.sign(i - cual)) => {
    if (i === cual || !fotos[i]) return;
    cual = i;
    fotos.forEach((f, k) => (f.hidden = k !== i));
    minis.forEach((m, k) => m.setAttribute("aria-pressed", k === i));
    fotos[i].loading = "eager"; vecinas();
    $(".galeria__cuenta").textContent = `${i + 1} / ${fotos.length}`;
    if (!quieto) fotos[i].animate([{ opacity: 0, transform: `translateX(${dir * 6}%)` }, { opacity: 1, transform: "none" }], { duration: 380, easing: "cubic-bezier(.22,.8,.24,1)" });
  };
  const pasar = (d) => fotos.length > 1 && mostrar((cual + d + fotos.length) % fotos.length, d);
  minis.forEach((b, i) => b.addEventListener("click", () => mostrar(i)));
  $$(".galeria__paso").forEach((b) => b.addEventListener("click", () => pasar(+b.dataset.foto)));
  $("#galeria").addEventListener("keydown", (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); pasar(d); } });
  // Con el dedo se pasa de foto; con el mouse se acerca lo que está debajo
  let x0 = null;
  marco.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  marco.addEventListener("touchend", (e) => { const d = e.changedTouches[0].clientX - x0; if (x0 !== null && Math.abs(d) > 45) pasar(-Math.sign(d)); x0 = null; }, { passive: true });
  if (!document.querySelector('.galeria__principal img[src$=".svg"]')) {
    marco.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const r = marco.getBoundingClientRect();
      marco.style.setProperty("--zx", `${((e.clientX - r.left) / r.width * 100).toFixed(1)}%`); marco.style.setProperty("--zy", `${((e.clientY - r.top) / r.height * 100).toFixed(1)}%`);
      marco.classList.add("cerca");
    });
    marco.addEventListener("pointerleave", () => marco.classList.remove("cerca"));
  }

  /* Foto a pantalla completa: se pasa con el dedo y se acerca con dos */
  if (!document.querySelector('.galeria__principal img[src$=".svg"]')) {
    let visor;
    marco.addEventListener("click", () => {
      if (!visor) {
        visor = document.createElement("dialog"); visor.className = "visor"; visor.setAttribute("aria-label", "Fotos del producto");
        visor.innerHTML = `<div class="visor__pista">${fotos.map((f) => `<img src="${f.getAttribute("src")}" alt="${seguro(f.alt)}" width="1000" height="1000" loading="lazy">`).join("")}</div><button type="button" class="visor__cerrar" aria-label="Cerrar">${'<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'}</button>`;
        document.body.append(visor);
        const pista = visor.firstElementChild;
        visor.addEventListener("click", (e) => { if (e.target.closest(".visor__cerrar") || e.target === pista) visor.close(); });
        visor.addEventListener("keydown", (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); pista.scrollBy({ left: d * pista.clientWidth, behavior: quieto ? "auto" : "smooth" }); } });
        visor.addEventListener("close", () => mostrar(Math.round(visor.dataset.x / (visor.dataset.w || 1))));
        pista.addEventListener("scroll", () => { visor.dataset.x = pista.scrollLeft; visor.dataset.w = pista.clientWidth; }, { passive: true });
      }
      visor.showModal(); const pista = visor.firstElementChild; pista.scrollTo({ left: cual * pista.clientWidth, behavior: "instant" }); visor.dataset.x = pista.scrollLeft; visor.dataset.w = pista.clientWidth;
    });
  }

  /* A escala: las rayas se dibujan al llegar y se puede poner otro equipo encima */
  const escala = $(".escala");
  if (escala) {
    new IntersectionObserver(([en], o) => { if (en.isIntersecting) { escala.classList.add("viva"); o.disconnect(); } }, { threshold: .2 }).observe(escala);
    const otro = $("#escalaOtro") || document.createElement("select"), plano = $(".plano", escala), g = $("#planoOtro"), dice = $("#escalaDice"), mm = (n) => n.toFixed(1).replace(".", ",");
    let M;
    const cargar = () => M ??= fetch(`${raiz}medidas.json`).then((r) => r.json()).then((d) => {
      otro.insertAdjacentHTML("beforeend", Object.entries(d).filter(([k, x]) => x[1] === escala.dataset.escala && k !== document.body.dataset.producto).sort((a, b) => a[1][0].localeCompare(b[1][0], "es", { numeric: true })).map(([k, x]) => `<option value="${k}">${seguro(x[0])}</option>`).join(""));
      return d;
    }).catch(() => { M = null; dice.textContent = "No se pudo cargar la lista. Revisa tu conexión."; return {}; });
    if (dice) new IntersectionObserver(([en], o) => { if (en.isIntersecting) { cargar(); o.disconnect(); } }, { rootMargin: "400px" }).observe(escala);
    otro.addEventListener("change", async () => {
      const d = await cargar(), x = d[otro.value], yo = d[document.body.dataset.producto];
      if (!x) { g.innerHTML = ""; dice.textContent = ""; return; }
      const { base, izq, rad } = plano.dataset;
      g.innerHTML = `<rect x="${izq}" y="${base - x[2]}" width="${x[3]}" height="${x[2]}" rx="${rad}"/>`;
      if (!quieto) g.animate([{ opacity: 0, transform: "translateX(-14px)" }, { opacity: 1, transform: "none" }], { duration: 420, easing: "cubic-bezier(.22,.8,.24,1)" });
      const a = yo[2] - x[2], b = yo[3] - x[3], di = (n, mas, menos) => (Math.abs(n) < .5 ? "" : `${mm(Math.abs(n))} mm ${n > 0 ? mas : menos}`), l = [di(a, "más alto", "más bajo"), di(b, "más ancho", "más angosto")].filter(Boolean);
      dice.textContent = l.length ? `Frente al ${x[0]}, este es ${l.join(" y ")}.` : `Mide casi lo mismo que el ${x[0]}.`;
    });
  }

  const form = $("#comprar"), cantidad = form.elements.cantidad, barra = $("#barraCompra");
  const leerCantidad = () => Math.min(Carrito.MAXIMO, Math.max(1, Math.floor(+cantidad.value) || 1));
  form.addEventListener("click", (e) => {
    const b = e.target.closest("[data-paso]");
    if (b) cantidad.value = Math.min(Carrito.MAXIMO, Math.max(1, leerCantidad() + +b.dataset.paso));
  });
  // Cada versión tiene su precio
  form.addEventListener("change", (e) => {
    if (e.target.name === "color") {
      $("#colorNombre").textContent = e.target.value;
      $("#galeria").style.setProperty("--tono", e.target.dataset.tono);
      if (e.target.dataset.foto) mostrar(+e.target.dataset.foto - 1);
      return;
    }
    if (e.target.name !== "version") return;
    form.dataset.id = e.target.value;
    const p = pesos(e.target.dataset.precio);
    $("#precio").textContent = p; if (barra) $("[data-precio]", barra).textContent = p;
    if (!quieto) $("#precio").animate([{ transform: "translateY(-.35em)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 260, easing: "ease-out" });
  });
  // Si llega con un color en la dirección, abre con ese
  const pide = new URLSearchParams(location.search).get("color"), tono = pide && $$('input[name="color"]', form).find((x) => x.value === pide);
  if (tono && !tono.checked) { tono.checked = true; tono.dispatchEvent(new Event("change", { bubbles: true })); }
  const agregar = (n, img) => { Carrito.agregar(form.dataset.id, form.elements.color?.value || "", n); volar(img).then(() => Carrito.abrir()); };
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!cantidad) return;
    agregar(leerCantidad(), fotos[cual]);
    cantidad.value = 1;
  });
  // La barra de compra sale cuando el botón ya no se ve
  if (barra) {
    const boton = $("button", barra);
    new IntersectionObserver(([en]) => {
      const fuera = !en.isIntersecting && en.boundingClientRect.top < 0;
      barra.classList.toggle("visible", fuera); barra.setAttribute("aria-hidden", !fuera); boton.tabIndex = fuera ? 0 : -1;
    }).observe($(".comprar__fila", form));
    boton.addEventListener("click", () => agregar(1, $("img", barra)));
  }
}
