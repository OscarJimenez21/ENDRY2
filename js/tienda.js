/* Filtros de la tienda. Quedan en la dirección para poder compartirla. */
{
  const lista = $("#catalogo"), fichas = $$(".ficha", lista), tipo = $("#filtroTipo"), marca = $("#filtroMarca"), orden = $("#orden"), mas = $("#verMas"), cuenta = $("#cuantos");
  const POR_PAGINA = 24, marcas = [...marca.options].slice(1).map((o) => o.value);
  let visibles = POR_PAGINA;
  const poner = (s, v) => { s.value = v || ""; if (s.selectedIndex < 0) s.value = ""; };
  // Solo se ofrecen las marcas que hay en la categoría elegida
  const ajustarMarcas = () => {
    const hay = new Set(fichas.filter((f) => !tipo.value || f.dataset.tipo === tipo.value).map((f) => f.dataset.marca)), antes = marca.value;
    marca.replaceChildren(marca.options[0], ...marcas.filter((m) => hay.has(m)).map((m) => new Option(m)));
    poner(marca, antes);
  };
  const aplicar = () => {
    const d = +orden.value, orden_ = d ? [...fichas].sort((a, b) => d * (a.dataset.precio - b.dataset.precio)) : fichas;
    const pasan = orden_.filter((f) => (!tipo.value || f.dataset.tipo === tipo.value) && (!marca.value || f.dataset.marca === marca.value));
    fichas.forEach((f) => (f.hidden = true));
    lista.append(...orden_);
    pasan.slice(0, visibles).forEach((f) => (f.hidden = false));
    $("#tituloTienda").textContent = tipo.value ? tipo.selectedOptions[0].text : "Todos los productos";
    cuenta.textContent = `${pasan.length} ${pasan.length === 1 ? "producto" : "productos"}`;
    $("#sinResultados").hidden = pasan.length > 0;
    mas.hidden = pasan.length <= visibles;
    return pasan;
  };
  const cambiar = () => {
    visibles = POR_PAGINA;
    ajustarMarcas();
    const q = new URLSearchParams();
    if (tipo.value) q.set("tipo", tipo.value);
    if (marca.value) q.set("marca", marca.value);
    if (orden.value) q.set("orden", orden.value);
    history.replaceState(null, "", q.size ? `?${q}` : location.pathname);
    document.startViewTransition && !quieto ? document.startViewTransition(aplicar) : aplicar();
  };
  const q = new URLSearchParams(location.search);
  poner(tipo, q.get("tipo")); ajustarMarcas(); poner(marca, q.get("marca")); poner(orden, q.get("orden"));
  [tipo, marca, orden].forEach((s) => s.addEventListener("change", cambiar));
  mas.addEventListener("click", () => { const antes = visibles; visibles += POR_PAGINA; $("a", aplicar()[antes])?.focus({ preventScroll: true }); });
  $("#quitarFiltros").addEventListener("click", () => { tipo.value = marca.value = ""; cambiar(); });
  aplicar();
}
