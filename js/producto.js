/* Página de un producto: fotos y agregar al carrito */
{
  const marco = $(".galeria__principal"), fotos = $$(".galeria__principal > *"), minis = $$(".galeria__miniaturas button");
  let cual = 0;
  const mostrar = (i, dir = Math.sign(i - cual)) => {
    if (i === cual || !fotos[i]) return;
    cual = i;
    fotos.forEach((f, k) => (f.hidden = k !== i));
    minis.forEach((m, k) => m.setAttribute("aria-pressed", k === i));
    if (!quieto) fotos[i].animate([{ opacity: 0, transform: `translateX(${dir * 6}%)` }, { opacity: 1, transform: "none" }], { duration: 380, easing: "cubic-bezier(.22,.8,.24,1)" });
  };
  minis.forEach((b, i) => b.addEventListener("click", () => mostrar(i)));
  // Con el dedo se pasa de foto; con el mouse se acerca lo que está debajo
  let x0 = null;
  marco.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  marco.addEventListener("touchend", (e) => { const d = e.changedTouches[0].clientX - x0; if (x0 !== null && Math.abs(d) > 45 && fotos.length > 1) mostrar((cual - Math.sign(d) + fotos.length) % fotos.length, -Math.sign(d)); x0 = null; }, { passive: true });
  if (!document.querySelector('.galeria__principal img[src$=".svg"]')) {
    marco.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const r = marco.getBoundingClientRect();
      marco.style.setProperty("--zx", `${((e.clientX - r.left) / r.width * 100).toFixed(1)}%`); marco.style.setProperty("--zy", `${((e.clientY - r.top) / r.height * 100).toFixed(1)}%`);
      marco.classList.add("cerca");
    });
    marco.addEventListener("pointerleave", () => marco.classList.remove("cerca"));
  }

  const form = $("#comprar"), cantidad = form.elements.cantidad, barra = $("#barraCompra");
  const leerCantidad = () => Math.min(Carrito.MAXIMO, Math.max(1, Math.floor(+cantidad.value) || 1));
  form.addEventListener("click", (e) => {
    const b = e.target.closest("[data-paso]");
    if (b) cantidad.value = Math.min(Carrito.MAXIMO, Math.max(1, leerCantidad() + +b.dataset.paso));
  });
  // Cada versión tiene su precio
  form.addEventListener("change", (e) => {
    if (e.target.name !== "version") return;
    form.dataset.id = e.target.value;
    const p = pesos(e.target.dataset.precio);
    $("#precio").textContent = p; if (barra) $("[data-precio]", barra).textContent = p;
    if (!quieto) $("#precio").animate([{ transform: "translateY(-.35em)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 260, easing: "ease-out" });
  });
  const agregar = (n, img) => { Carrito.agregar(form.dataset.id, "", n); volar(img).then(() => Carrito.abrir()); };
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
