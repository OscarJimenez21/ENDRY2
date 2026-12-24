/* Filtros de la tienda. Quedan en la dirección para poder compartirla. */
{
  const lista = $("#catalogo"), fichas = $$(".ficha", lista), tipos = $$("#tipos button"), marcas = $$("#marcasFiltro button"), tope = $("#tope"), orden = $("#orden"), mas = $("#verMas");
  const POR_PAGINA = 24, precio = (f) => +f.dataset.precio;
  const e = { tipo: "", marca: "", hasta: 0, con: [] }, rasgos = $$("#rasgos button"), tiene = (f, r) => f.dataset.rasgos.split(" ").includes(r);
  // Enlaces que juntan varias categorías de la barra
  const AMPLIAS = { celular: ["Celulares", ["celulares"]], tablet: ["Tablets", ["tablets"]], reloj: ["Relojes y bandas", ["relojes", "bandas"]], audifono: ["Audífonos inalámbricos", ["audifonos", "diademas"]], "audifono-cable": ["Audífonos con cable", ["con-cable"]], cargador: ["Cargadores, cables y baterías", ["cargadores", "cables", "baterias"]], apple: ["Accesorios Apple y rastreadores", ["rastreadores", "ipad"]], forro: ["Adaptadores y soportes", ["otros"]], patineta: ["Patinetas eléctricas y accesorios", ["patinetas"]] };
  let visibles = POR_PAGINA, escala = [];
  fichas.forEach((f, i) => (f.dataset.n = i));

  const deTipo = () => fichas.filter((f) => !e.tipo || f.dataset.tipo.split(" ").includes(e.tipo));
  // Solo se ofrecen las marcas y los precios que hay en la categoría elegida
  const ajustar = () => {
    const hay = deTipo(), nombres = new Set(hay.map((f) => f.dataset.marca));
    marcas.forEach((b) => (b.hidden = !!b.dataset.marca && !nombres.has(b.dataset.marca)));
    if (!nombres.has(e.marca)) e.marca = "";
    const deMarca = hay.filter((f) => !e.marca || f.dataset.marca === e.marca);
    e.con = e.con.filter((r) => hay.some((f) => tiene(f, r)));
    // Un filtro sale si cambia algo: que lo tengan algunos, no todos ni ninguno
    rasgos.forEach((b) => { const n = deMarca.filter((f) => tiene(f, b.dataset.rasgo)).length; b.hidden = !e.con.includes(b.dataset.rasgo) && (!e.tipo && !e.marca ? ["gps", "silencio", "inalambrica"].includes(b.dataset.rasgo) : n < 1 || n === deMarca.length); });
    $("#rasgos").hidden = rasgos.every((b) => b.hidden);
    escala = [...new Set(hay.filter((f) => !e.marca || f.dataset.marca === e.marca).map(precio))].sort((a, b) => a - b);
    tope.max = escala.length - 1;
    const i = e.hasta ? escala.findLastIndex((x) => x <= e.hasta) : -1;
    tope.value = e.hasta && i >= 0 ? i : escala.length - 1;
    $("#marcasFiltro").hidden = nombres.size < 2; $(".tope").hidden = escala.length < 2;
  };
  const aplicar = () => {
    const d = +orden.value, max = +tope.value >= escala.length - 1 ? Infinity : escala[tope.value];
    const pasan = deTipo().filter((f) => (!e.marca || f.dataset.marca === e.marca) && precio(f) <= max && e.con.every((r) => tiene(f, r)));
    if (d) pasan.sort((a, b) => d * (precio(a) - precio(b)));
    const muestra = new Set(pasan.slice(0, visibles));
    fichas.forEach((f) => (f.hidden = !muestra.has(f)));
    lista.append(...pasan, ...fichas.filter((f) => !pasan.includes(f)));
    const t = tipos.find((b) => b.dataset.tipo === e.tipo);
    tipos.forEach((b) => b.setAttribute("aria-pressed", b === t || (!t && AMPLIAS[e.tipo]?.[1].includes(b.dataset.tipo)) || false)); marcas.forEach((b) => b.setAttribute("aria-pressed", b.dataset.marca === e.marca)); rasgos.forEach((b) => b.setAttribute("aria-pressed", e.con.includes(b.dataset.rasgo)));
    $("#tituloTienda").textContent = [t ? t.dataset.titulo : AMPLIAS[e.tipo][0], e.marca].filter(Boolean).join(" ");
    $("#ayudaElegir").hidden = !["", "celular", "celulares"].includes(e.tipo);
    $("#cuantos").textContent = `${pasan.length} ${pasan.length === 1 ? "producto" : "productos"}`;
    $("#topeTexto").textContent = pesos(escala[tope.value] ?? 0);
    tope.style.setProperty("--lleno", `${escala.length > 1 ? tope.value / (escala.length - 1) * 100 : 100}%`);
    $("#sinResultados").hidden = pasan.length > 0;
    mas.hidden = pasan.length <= visibles;
    return pasan;
  };
  const guardar = () => {
    const q = new URLSearchParams();
    if (e.tipo) q.set("tipo", e.tipo);
    if (e.marca) q.set("marca", e.marca);
    if (e.hasta) q.set("hasta", e.hasta);
    if (e.con.length) q.set("con", e.con.join(","));
    if (orden.value) q.set("orden", orden.value);
    history.replaceState(null, "", q.size ? `?${q}` : location.pathname);
  };
  // Cada tarjeta que se queda viaja a su nuevo lugar
  const cambiar = () => {
    visibles = POR_PAGINA; ajustar(); guardar();
    if (!document.startViewTransition || quieto) return aplicar();
    const nombrar = (si) => fichas.forEach((f) => { const r = si && !f.hidden && f.getBoundingClientRect(); f.style.viewTransitionName = r && r.top < innerHeight && r.bottom > 0 ? `f${f.dataset.n}` : ""; });
    nombrar(true);
    const v = document.startViewTransition(() => { aplicar(); nombrar(true); });
    v.ready.catch(() => {}); v.finished.catch(() => {}).finally(() => nombrar(false));
  };
  tipos.forEach((b) => b.addEventListener("click", () => { e.tipo = b.dataset.tipo; e.marca = ""; e.hasta = 0; cambiar(); }));
  marcas.forEach((b) => b.addEventListener("click", () => { e.marca = e.marca === b.dataset.marca ? "" : b.dataset.marca; e.hasta = 0; cambiar(); }));
  rasgos.forEach((b) => b.addEventListener("click", () => { const r = b.dataset.rasgo; e.con = e.con.includes(r) ? e.con.filter((x) => x !== r) : [...e.con, r]; cambiar(); }));
  tope.addEventListener("input", () => { visibles = POR_PAGINA; aplicar(); });
  tope.addEventListener("change", () => { e.hasta = +tope.value >= escala.length - 1 ? 0 : escala[tope.value]; guardar(); });
  orden.addEventListener("change", cambiar);
  mas.addEventListener("click", () => { const antes = visibles; visibles += POR_PAGINA; $("a", aplicar()[antes])?.focus({ preventScroll: true }); });
  $("#quitarFiltros").addEventListener("click", () => { e.tipo = e.marca = ""; e.hasta = 0; e.con = []; cambiar(); });

  const q = new URLSearchParams(location.search);
  e.tipo = q.get("tipo") || ""; if (!tipos.some((b) => b.dataset.tipo === e.tipo) && !AMPLIAS[e.tipo]) e.tipo = "";
  e.marca = marcas.some((b) => b.dataset.marca === q.get("marca")) ? q.get("marca") : "";
  e.hasta = +q.get("hasta") || 0;
  e.con = (q.get("con") || "").split(",").filter((r) => rasgos.some((b) => b.dataset.rasgo === r));
  orden.value = q.get("orden") || ""; if (orden.selectedIndex < 0) orden.value = "";
  ajustar(); aplicar();
  for (const c of ["#tipos", "#marcasFiltro"]) { const b = $(`${c} [aria-pressed="true"]`), l = $(c); if (b) l.scrollLeft = b.offsetLeft - l.clientWidth / 2 + b.offsetWidth / 2; }
}
