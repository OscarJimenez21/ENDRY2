/* Página de un producto: fotos y agregar al carrito */
{
  const fotos = $$(".galeria__principal > *"), minis = $$(".galeria__miniaturas button");
  minis.forEach((b, i) => b.addEventListener("click", () => {
    fotos.forEach((f, k) => (f.hidden = k !== i));
    minis.forEach((m, k) => m.setAttribute("aria-pressed", k === i));
  }));

  const form = $("#comprar"), cantidad = form.elements.cantidad, pregunta = form.elements.pregunta, error = $("#comprarError");
  const leerCantidad = () => Math.min(Carrito.MAXIMO, Math.max(1, Math.floor(+cantidad.value) || 1));
  form.addEventListener("click", (e) => {
    const b = e.target.closest("[data-paso]");
    if (b) cantidad.value = Math.min(Carrito.MAXIMO, Math.max(1, leerCantidad() + +b.dataset.paso));
  });
  pregunta?.addEventListener("input", () => { error.textContent = ""; pregunta.removeAttribute("aria-invalid"); });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!cantidad) return;
    if (pregunta && !pregunta.value.trim()) {
      error.textContent = "Escribe el modelo del celular para enviarte el correcto.";
      pregunta.setAttribute("aria-invalid", "true");
      return pregunta.focus();
    }
    const detalle = [...$$("input:checked", form).map((x) => x.value), pregunta && `para ${pregunta.value.trim()}`].filter(Boolean).join(", ");
    Carrito.agregar(form.dataset.id, detalle, leerCantidad());
    cantidad.value = 1;
    Carrito.abrir();
  });
}
