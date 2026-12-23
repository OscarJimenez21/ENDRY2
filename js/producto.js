/* Página de un producto: fotos y agregar al carrito */
{
  const fotos = $$(".galeria__principal > *"), minis = $$(".galeria__miniaturas button");
  minis.forEach((b, i) => b.addEventListener("click", () => {
    fotos.forEach((f, k) => (f.hidden = k !== i));
    minis.forEach((m, k) => m.setAttribute("aria-pressed", k === i));
  }));

  const form = $("#comprar"), cantidad = form.elements.cantidad;
  const leerCantidad = () => Math.min(Carrito.MAXIMO, Math.max(1, Math.floor(+cantidad.value) || 1));
  form.addEventListener("click", (e) => {
    const b = e.target.closest("[data-paso]");
    if (b) cantidad.value = Math.min(Carrito.MAXIMO, Math.max(1, leerCantidad() + +b.dataset.paso));
  });
  // Cada versión tiene su precio
  form.addEventListener("change", (e) => {
    if (e.target.name !== "version") return;
    form.dataset.id = e.target.value;
    $("#precio").textContent = pesos(e.target.dataset.precio);
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!cantidad) return;
    Carrito.agregar(form.dataset.id, "", leerCantidad());
    cantidad.value = 1;
    Carrito.abrir();
  });
}
