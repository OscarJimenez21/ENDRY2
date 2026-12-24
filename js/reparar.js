/* Revisión rápida de cada arreglo: según las señales marcadas, dice si parece esa falla */
for (const s of $$("[data-revision]")) {
  const texto = $(".revision__texto", s), [boton, otra] = $$(".revision__fallo a", s);
  s.addEventListener("change", () => {
    const n = $$("input:checked", s).length, claro = n > 1 || !!$("[data-clara]:checked", s);
    texto.textContent = !n ? "Marca al menos una señal." : claro ? s.dataset.si : s.dataset.no;
    boton.hidden = !n; otra.hidden = !n || claro;
    if (n && !quieto) texto.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 260, easing: "ease-out" });
  });
}
