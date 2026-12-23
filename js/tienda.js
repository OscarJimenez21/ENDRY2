/* Filtros de la tienda. Quedan en la dirección para poder compartirla. */
{
  const lista = $("#catalogo"), fichas = $$(".ficha", lista), marca = $("#filtroMarca"), orden = $("#orden"), tipos = $$("#filtroTipo button");
  const TITULOS = { "": "Todos los productos", celular: "Celulares", tablet: "Tablets", accesorio: "Accesorios" };
  let tipo = "";
  fichas.forEach((f, i) => (f.style.viewTransitionName = `ficha-${i}`));
  const aplicar = () => {
    const d = +orden.value;
    lista.append(...(d ? [...fichas].sort((a, b) => d * (a.dataset.precio - b.dataset.precio)) : fichas));
    fichas.forEach((f) => (f.hidden = (tipo && f.dataset.tipo !== tipo) || (marca.value && f.dataset.marca !== marca.value)));
    tipos.forEach((b) => b.setAttribute("aria-pressed", b.dataset.tipo === tipo));
    $("#tituloTienda").textContent = TITULOS[tipo];
    $("#sinResultados").hidden = fichas.some((f) => !f.hidden);
  };
  const cambiar = () => {
    const q = new URLSearchParams();
    if (tipo) q.set("tipo", tipo);
    if (marca.value) q.set("marca", marca.value);
    if (orden.value) q.set("orden", orden.value);
    history.replaceState(null, "", q.size ? `?${q}` : location.pathname);
    document.startViewTransition && !quieto ? document.startViewTransition(aplicar) : aplicar();
  };
  const q = new URLSearchParams(location.search);
  if (q.get("tipo") in TITULOS) tipo = q.get("tipo");
  marca.value = q.get("marca") || ""; if (marca.selectedIndex < 0) marca.value = "";
  orden.value = q.get("orden") || ""; if (orden.selectedIndex < 0) orden.value = "";
  tipos.forEach((b) => b.addEventListener("click", () => { tipo = b.dataset.tipo; cambiar(); }));
  marca.addEventListener("change", cambiar);
  orden.addEventListener("change", cambiar);
  $("#quitarFiltros").addEventListener("click", () => { tipo = ""; marca.value = ""; cambiar(); });
  aplicar();
}
