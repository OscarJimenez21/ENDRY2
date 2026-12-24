/* Cotizar una reparación y agendar una cita */
{
  const cotizador = $("#cotizador"), agendar = $("#agendar");
  const elegidas = (n) => $$(`[data-name="${n}"] [aria-pressed="true"]`, cotizador).map((b) => b.dataset.value);
  const resumir = () => {
    const [marca] = elegidas("marca"), fallas = elegidas("falla"), modelo = $("#cotModelo").value.trim();
    llenarOrden();
    const r = $("#cotResumen");
    r.classList.remove("falta");
    r.textContent = marca || fallas.length ? `${elegidas("tipo")[0]}${marca && marca !== "Otra" ? ` ${marca}` : ""}${modelo ? ` ${modelo}` : ""}${fallas.length ? `: ${fallas.join(", ").toLowerCase()}` : ""}.` : "";
  };
  // La orden de la izquierda se llena con lo que se va eligiendo
  const FOTOS = { Pantalla: "pantalla", "Batería": "bateria", "Puerto de carga": "puerto", "Cámara": "camara", "Tapa trasera": "tapa", "Placa o software": "placa", "Audio o botones": "auricular" };
  const CON_LOGO = ["Apple", "Samsung", "Xiaomi", "Motorola"];
  const GOTA = '<svg viewBox="0 0 24 24" width="64" height="64" aria-hidden="true"><path d="M12 3c3.5 4.3 5.5 7 5.5 10a5.5 5.5 0 0 1-11 0c0-3 2-5.7 5.5-10Z"/></svg>';
  let antes = [];
  const llenarOrden = () => {
    const [elegida] = elegidas("marca"), marca = elegida === "Otra" ? "" : elegida || "", fallas = elegidas("falla"), modelo = $("#cotModelo").value.trim();
    $("#ordenMarca").innerHTML = CON_LOGO.includes(marca) ? `<img src="${raiz}img/marcas/${marca.toLowerCase()}.svg" alt="" height="18">` : seguro(marca);
    $("#ordenEquipo").textContent = modelo || `${elegidas("tipo")[0]} ${marca}`.trim();
    $("#ordenFallas").innerHTML = fallas.map((f) => `<li${antes.includes(f) ? "" : ' class="nueva"'}>${FOTOS[f] ? `<img src="${raiz}img/piezas/${FOTOS[f]}-m.webp" alt="" width="64" height="64">` : GOTA}<span>${seguro(f)}</span></li>`).join("");
    antes = fallas;
  };
  const marcarFalla = (f) => {
    $$('[data-name="falla"] .opcion').forEach((b) => b.setAttribute("aria-pressed", b.dataset.value === f));
    resumir();
  };
  const pestanas = $$('[role="tab"]');
  const abrirPestana = (id, ir) => {
    pestanas.forEach((t) => {
      const si = t.getAttribute("aria-controls") === id;
      t.setAttribute("aria-selected", si);
      t.tabIndex = si ? 0 : -1;
      $(`#${t.getAttribute("aria-controls")}`).hidden = !si;
    });
    if (ir) $("#cotizar .panel").scrollIntoView({ behavior: quieto ? "auto" : "smooth", block: "start" });
  };
  pestanas.forEach((t, i) => {
    t.addEventListener("click", () => abrirPestana(t.getAttribute("aria-controls")));
    t.addEventListener("keydown", (e) => {
      if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return;
      const o = pestanas[1 - i];
      abrirPestana(o.getAttribute("aria-controls")); o.focus();
    });
  });
  // Desde "Cotizar batería" en esta misma página: marca la falla sin recargar
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href*="#cotizador"], a[href*="#agendar"]');
    if (!a || a.pathname !== location.pathname) return;
    e.preventDefault();
    const f = new URL(a.href).searchParams.get("falla");
    if (f) marcarFalla(f);
    abrirPestana(a.hash.slice(1), true);
  });
  resumir();
  const falla = new URLSearchParams(location.search).get("falla");
  if (falla) marcarFalla(falla);
  const segunDireccion = () => ["#cotizador", "#agendar"].includes(location.hash) && abrirPestana(location.hash.slice(1), true);
  addEventListener("hashchange", segunDireccion);
  addEventListener("load", segunDireccion);

  cotizador.addEventListener("click", (e) => {
    const b = e.target.closest(".opcion");
    if (!b) return;
    const g = b.parentElement;
    if ("single" in g.dataset) $$(".opcion", g).forEach((x) => x.setAttribute("aria-pressed", x === b));
    else b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true");
    resumir();
  });
  $("#cotModelo").addEventListener("input", resumir);
  cotizador.addEventListener("submit", (e) => {
    e.preventDefault();
    const [marca] = elegidas("marca"), fallas = elegidas("falla"), modelo = $("#cotModelo").value.trim(), r = $("#cotResumen");
    if (!marca || !fallas.length) {
      r.textContent = !marca ? "Elige la marca del equipo." : "Elige al menos una falla.";
      return r.classList.add("falta");
    }
    enviar(`Hola Tecnology Glass, quiero cotizar una reparación.\nEquipo: ${elegidas("tipo")[0]} ${marca}${modelo ? ` ${modelo}` : ""}\nFalla: ${fallas.join(", ")}`);
  });

  // Días y horas disponibles, con la hora de Colombia
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: "America/Bogota", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date()).map((x) => [x.type, +x.value]));
  const ahora = p.hour + p.minute / 60;
  const fmt = (d, o) => new Intl.DateTimeFormat("es-CO", { timeZone: "UTC", ...o }).format(d);
  const dias = [];
  for (let i = 0; dias.length < 7 && i < 40; i++) {
    const f = new Date(Date.UTC(p.year, p.month - 1, p.day + i, 12)), h = TIENDA.horario[f.getUTCDay()];
    if (!h || TIENDA.cerrados.includes(f.toISOString().slice(0, 10))) continue;
    const horas = [];
    for (let x = h[0]; x < h[1]; x++) if (i || x >= ahora + .5) horas.push(x);
    if (horas.length) dias.push({ f, horas });
  }
  let dia, hora;
  const citaTexto = () => `${fmt(dia.f, { weekday: "long", day: "numeric", month: "long" })}, ${hora12(hora)}`;
  $("#dias").innerHTML = dias.map((d, i) => `<button type="button" class="opcion" aria-pressed="false" data-i="${i}">${fmt(d.f, { weekday: "short" })}<strong>${d.f.getUTCDate()}</strong>${fmt(d.f, { month: "short" })}</button>`).join("");
  $("#dias").addEventListener("click", (e) => {
    const b = e.target.closest(".opcion");
    if (!b) return;
    dia = dias[b.dataset.i]; hora = undefined;
    $$("#dias .opcion").forEach((x) => x.setAttribute("aria-pressed", x === b));
    $("#horas").innerHTML = dia.horas.map((h) => `<button type="button" class="opcion" aria-pressed="false" data-h="${h}">${hora12(h)}</button>`).join("");
    $("#citaResumen").textContent = "";
  });
  $("#horas").addEventListener("click", (e) => {
    const b = e.target.closest(".opcion");
    if (!b) return;
    hora = +b.dataset.h;
    $$("#horas .opcion").forEach((x) => x.setAttribute("aria-pressed", x === b));
    $("#citaResumen").classList.remove("falta");
    $("#citaResumen").textContent = `Cita para el ${citaTexto()}. Te confirmamos por WhatsApp.`;
  });
  agendar.addEventListener("submit", (e) => {
    e.preventDefault();
    const nombre = $("#citaNombre").value.trim(), eq = $("#citaEquipo").value.trim(), r = $("#citaResumen");
    const falta = !dia ? "Elige un día." : hora === undefined ? "Elige una hora." : !nombre ? "Escribe tu nombre." : "";
    if (falta) { r.textContent = falta; r.classList.add("falta"); if (dia && hora !== undefined) $("#citaNombre").focus(); return; }
    enviar(`Hola Tecnology Glass, quiero agendar una cita.\nNombre: ${nombre}\nDía: ${citaTexto()}${eq ? `\nEquipo y falla: ${eq}` : ""}`);
  });
}
