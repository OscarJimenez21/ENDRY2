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
    $("#grupoRasgos").hidden = rasgos.every((b) => b.hidden);
    escala = [...new Set(hay.filter((f) => !e.marca || f.dataset.marca === e.marca).map(precio))].sort((a, b) => a - b);
    tope.max = escala.length - 1;
    const i = e.hasta ? escala.findLastIndex((x) => x <= e.hasta) : -1;
    tope.value = e.hasta && i >= 0 ? i : escala.length - 1;
    $("#grupoMarcas").hidden = nombres.size < 2; $(".cernidor__grupo").hidden = escala.length < 2;
    // Salen las diez marcas con más productos; las demás, al pedirlas
    const lasMarcas = marcas.filter((b) => b.dataset.marca && !b.hidden).map((b) => [b, hay.filter((f) => f.dataset.marca === b.dataset.marca).length]).sort((a, b) => b[1] - a[1]);
    lasMarcas.forEach(([b], i) => { b.style.order = i + 1; b.classList.toggle("sobra", i > 8 && b.dataset.marca !== e.marca); });
    masMarcas.hidden = lasMarcas.length < 10;
  };
  // Las fotos del rótulo son las de los tres primeros resultados
  const fotos = $("#fotosTienda");
  const rotular = (l) => {
    const van = l.map((f) => $(".ficha__foto img", f).getAttribute("src")).filter((x) => !x.endsWith(".svg")).slice(0, 3), clave = van.join();
    if (fotos.dataset.van === clave) return;
    fotos.dataset.van = clave;
    fotos.innerHTML = van.map((x) => `<img src="${seguro(x)}" alt="" width="500" height="500">`).join("");
    if (!quieto) $$("img", fotos).forEach((x, i) => x.animate([{ opacity: 0, transform: "translateY(28px)" }, { opacity: 1, transform: "none" }], { duration: 520, delay: i * 70, fill: "backwards", easing: "cubic-bezier(.22,.8,.24,1)" }));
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
    const frase = (t || tipos.find((b) => b.dataset.tipo === AMPLIAS[e.tipo][1][0])).dataset.frase; if ($("#fraseTienda").textContent !== frase) $("#fraseTienda").textContent = frase;
    rotular(pasan);
    const filtros = [e.marca && ["marca", e.marca], max < Infinity && ["hasta", `Hasta ${pesos(max)}`], ...e.con.map((r) => [r, rasgos.find((b) => b.dataset.rasgo === r).textContent])].filter(Boolean), caja = $("#puestos");
    caja.hidden = !filtros.length;
    caja.innerHTML = filtros.map(([k, x]) => `<button type="button" data-quita="${seguro(k)}" aria-label="Quitar filtro ${seguro(x)}">${seguro(x)}<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg></button>`).join("") + (filtros.length > 1 ? '<button type="button" class="enlace" data-quita="todo">Quitar todos</button>' : "");
    $("#cuantosFiltros").textContent = filtros.length || "";
    $("#verResultados").textContent = pasan.length === 1 ? "Ver 1 producto" : `Ver ${pasan.length} productos`;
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
  $("#puestos").addEventListener("click", (ev) => {
    const k = ev.target.closest("[data-quita]")?.dataset.quita; if (!k) return;
    if (k === "todo") { e.marca = ""; e.hasta = 0; e.con = []; } else if (k === "marca") e.marca = ""; else if (k === "hasta") e.hasta = 0; else e.con = e.con.filter((r) => r !== k);
    cambiar(); ($("#puestos button") || orden).focus({ preventScroll: true });
  });
  const masMarcas = $("#masMarcas");
  masMarcas.addEventListener("click", () => { const si = $("#marcasFiltro").classList.toggle("todas"); masMarcas.setAttribute("aria-expanded", si); masMarcas.textContent = si ? "Ver menos marcas" : "Ver todas las marcas"; });

  /* En celular los filtros salen de abajo, sobre la página */
  const cernidor = $("#cernidor"), abrir = $("#abrirFiltros"), angosto = matchMedia("(max-width: 1100px)");
  const panel = (si) => {
    const sale = angosto.matches && si;
    cernidor.classList.toggle("sube-panel", sale); cernidor.inert = angosto.matches && !sale; document.documentElement.classList.toggle("con-filtros", sale); abrir.setAttribute("aria-expanded", sale);
    if (sale) { cernidor.setAttribute("role", "dialog"); cernidor.setAttribute("aria-modal", "true"); $("#cerrarFiltros").focus({ preventScroll: true }); } else { cernidor.removeAttribute("role"); cernidor.removeAttribute("aria-modal"); }
  };
  const cerrar = () => { if (!cernidor.classList.contains("sube-panel")) return; panel(false); abrir.focus({ preventScroll: true }); };
  abrir.addEventListener("click", () => panel(true));
  $("#cerrarFiltros").addEventListener("click", cerrar);
  $("#verResultados").addEventListener("click", () => { cerrar(); $(".resultados").scrollIntoView({ behavior: quieto ? "auto" : "smooth", block: "start" }); });
  document.addEventListener("click", (ev) => { if (cernidor.classList.contains("sube-panel") && ev.target === cernidor.parentElement) cerrar(); });
  document.addEventListener("keydown", (ev) => { if (ev.key === "Escape") cerrar(); });
  angosto.addEventListener("change", () => panel(false)); panel(false);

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
