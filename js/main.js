/* Tecnology Glass. Los datos de la tienda están en js/datos.js. */
{
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const seguro = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const pesos = (n) => new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(n);
  const enlace = (u) => (/^https:\/\//.test(u || "") ? seguro(u) : "");

  /* ---------- WhatsApp ---------- */
  let relojAviso;
  const avisar = (texto) => {
    const a = $("#aviso");
    a.textContent = texto;
    a.classList.add("visible");
    clearTimeout(relojAviso);
    relojAviso = setTimeout(() => a.classList.remove("visible"), 7000);
  };
  const enviar = async (mensaje) => {
    if (DATOS.whatsapp) return void window.open(`https://wa.me/${DATOS.whatsapp}?text=${encodeURIComponent(mensaje)}`, "_blank", "noopener");
    try {
      await navigator.clipboard.writeText(mensaje);
      avisar("Estamos activando nuestro WhatsApp. Copiamos tu mensaje para que lo envíes cuando esté listo.");
    } catch {
      avisar("Estamos activando nuestro WhatsApp. Vuelve pronto para enviar tu mensaje.");
    }
  };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-wa]");
    if (b) enviar(b.dataset.wa);
  });

  /* ---------- Menú ---------- */
  const menu = $("#menu"), menuBoton = $("#menuBoton");
  const abrirMenu = (si) => {
    menu.classList.toggle("abierto", si);
    menuBoton.setAttribute("aria-expanded", si);
    menuBoton.textContent = si ? "Cerrar" : "Menú";
  };
  if (menu) {
    menuBoton.addEventListener("click", () => abrirMenu(!menu.classList.contains("abierto")));
    menu.addEventListener("click", (e) => e.target.closest("a") && abrirMenu(false));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && menu.classList.contains("abierto")) { abrirMenu(false); menuBoton.focus(); }
    });
    const enlaces = $$("a", menu).filter((a) => a.getAttribute("href").startsWith("#"));
    const visor = new IntersectionObserver((es) => es.forEach((en) => {
      if (en.isIntersecting) enlaces.forEach((a) => a.hash === `#${en.target.id}` ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
    }), { rootMargin: "-45% 0px -50%" });
    enlaces.forEach((a) => { const s = $(a.hash); if (s) visor.observe(s); });
  }

  /* ---------- Celular desarmado ---------- */
  const PIEZAS = [
    { id: "pantalla", nombre: "Pantalla", falla: "Pantalla rota", texto: "Vidrio roto, manchas o táctil que no responde. Cambiamos solo lo que está dañado." },
    { id: "bateria", nombre: "Batería", falla: "Batería", texto: "Se descarga rápido, se apaga solo o está inflada. Si está inflada, no lo cargues." },
    { id: "camara", nombre: "Cámara", falla: "Cámara", texto: "Fotos borrosas, lente roto o cámara que no abre." },
    { id: "puerto", nombre: "Carga", cotiza: "puerto de carga", falla: "No carga", texto: "No carga, carga lento o hay que mover el cable. A veces basta con limpiarlo." },
    { id: "placa", nombre: "Placa", falla: "No enciende o va lento", texto: "No enciende, se reinicia o se mojó. Revisamos la placa antes de darte un precio." },
    { id: "tapa", nombre: "Tapa", cotiza: "tapa trasera", falla: "Tapa trasera", texto: "Vidrio trasero quebrado o tapa despegada." },
  ];
  const despiece = $("#despiece");
  if (despiece) {
    const cantos = (n) => Array.from({ length: n }, (_, i) => `<i style="--s:${i}"></i>`).join("");
    const grietas = ["M34 60 14 34 6 12", "M34 60 47 26 44 0", "M34 60 76 38 100 30", "M34 60 82 92 100 98", "M34 60 52 122 46 204", "M34 60 16 112 0 136", "M34 60 0 70", "M22 45 40 43 50 58 40 74 24 70Z", "M14 34 45 14M60 46 68 78 47 104M16 112 48 118"];
    const pistas = ["M8 14h22v34h18", "M12 70v40h30v26", "M56 60v64H40", "M10 170h34v40", "M56 190v70H22v40", "M14 330h40"];
    const chips = [[12, 30, 30, 26], [26, 84, 32, 36], [10, 142, 22, 20], [30, 214, 30, 40], [10, 268, 18, 26], [36, 300, 20, 22]];
    despiece.innerHTML = `
      <div class="equipo" id="equipo">
        <div class="capa c-tapa" style="--n:0" data-parte="tapa">${cantos(4)}<div class="cara" style="--s:4"><span class="bobina"></span><span class="hueco"></span></div></div>
        <div class="capa c-chasis" style="--n:1"><span class="base"></span>${cantos(11)}<div class="cara" style="--s:11"></div></div>
        <div class="capa" style="--n:2">
          <div class="pieza p-camara" data-parte="camara">${cantos(8)}<div class="cara" style="--s:8"><em></em><em></em><em></em><s></s></div></div>
          <div class="pieza p-bateria" data-parte="bateria">${cantos(7)}<div class="cara" style="--s:7"><b>Li-ion</b><span>3,87 V</span><u></u></div></div>
          <div class="pieza p-placa" data-parte="placa">${cantos(4)}<div class="cara" style="--s:4"><svg viewBox="0 0 68 390" preserveAspectRatio="none">${pistas.map((d) => `<path class="pista" d="${d}" fill="none" stroke="#e0b060" stroke-width="1.6"/>`).join("")}${chips.map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#0b1326"/><rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="2" fill="#3a4967"/>`).join("")}</svg></div></div>
          <div class="pieza p-puerto" data-parte="puerto">${cantos(4)}<div class="cara" style="--s:4"><span class="cable"></span><span class="usb"></span></div></div>
        </div>
        <div class="capa c-pantalla" style="--n:3" data-parte="pantalla">${cantos(3)}<div class="cara" style="--s:3" id="caraPantalla"></div></div>
        <div class="capa c-vidrio" style="--n:4" data-parte="pantalla">${cantos(3)}<div class="cara" style="--s:3"><svg viewBox="0 0 100 204" preserveAspectRatio="none">${grietas.map((d, k) => `<path pathLength="1" style="--k:${k}" d="${d}"/>`).join("")}</svg><span class="barrido"></span></div></div>
      </div>`;
    const equipo = $("#equipo");
    $("#caraPantalla").dataset.hora = new Intl.DateTimeFormat("es-CO", { timeZone: "America/Bogota", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date());

    const lista = $("#piezas"), detalle = $("#piezaDetalle");
    lista.innerHTML = PIEZAS.map((p) => `<button type="button" data-parte="${p.id}" aria-pressed="false">${p.nombre}</button>`).join("");
    const elegir = (id) => {
      const p = PIEZAS.find((x) => x.id === id);
      equipo.dataset.elige = id;
      $$(".elegida", equipo).forEach((x) => x.classList.remove("elegida"));
      void equipo.offsetWidth; // reinicia la animación si se toca otra vez la misma pieza
      $$(`[data-parte="${id}"]`, equipo).forEach((x) => !x.matches(".c-pantalla") && x.classList.add("elegida"));
      $$("button", lista).forEach((b) => b.setAttribute("aria-pressed", b.dataset.parte === id));
      detalle.innerHTML = `<p>${p.texto}</p><div class="pieza-detalle__acciones"><button type="button" class="boton boton--claro" data-falla="${p.falla}">Cotizar ${p.cotiza || p.nombre.toLowerCase()}</button><a href="#agendar" class="boton boton--linea">Agendar cita</a></div>`;
    };
    $(".inicio").addEventListener("click", (e) => {
      const f = e.target.closest("[data-falla]");
      if (f) { marcarFalla(f.dataset.falla); return abrirPestana("cotizador", true); }
      const parte = e.target.closest("[data-parte]");
      if (parte) elegir(parte.dataset.parte);
    });
    detalle.innerHTML = `<p>Si no sabes cuál es la falla, tráelo. El diagnóstico no tiene costo.</p><div class="pieza-detalle__acciones"><a href="#cotizador" class="boton boton--claro">Cotizar reparación</a><a href="#agendar" class="boton boton--linea">Agendar cita</a></div>`;

    // Entra armado y se abre una sola vez; al bajar la página se vuelve a armar.
    setTimeout(() => equipo.classList.add("abierto"), quieto ? 0 : 450);
    setTimeout(() => equipo.classList.add("listo"), quieto ? 0 : 2100);
    if (!quieto) {
      let pide = false, fin;
      addEventListener("scroll", () => {
        if (pide || !equipo.classList.contains("listo")) return;
        pide = true;
        requestAnimationFrame(() => {
          pide = false;
          const r = despiece.getBoundingClientRect();
          if (r.bottom < 0) return;
          const c = Math.min(1, Math.max(0, (72 - r.top) / (r.height * .75)));
          equipo.classList.add("moviendo");
          equipo.style.setProperty("--cierre", c.toFixed(3));
          clearTimeout(fin); fin = setTimeout(() => equipo.classList.remove("moviendo"), 160);
        });
      }, { passive: true });
      if (matchMedia("(hover: hover)").matches) $(".inicio").addEventListener("pointermove", (e) => equipo.style.setProperty("--giro", (e.clientX / innerWidth * 2 - 1).toFixed(2)));
    }
  }

  /* ---------- Equipos y ofertas ---------- */
  const catalogo = $("#catalogo");
  if (catalogo) {
    catalogo.innerHTML = EQUIPOS.map((q, i) => {
      const vb = $(`#b-${q.marca}`)?.viewBox.baseVal, ar = vb ? vb.width / vb.height : 1, alto = ar < 2 ? 36 : Math.min(24, 84 / ar);
      const logo = q.imagen ? `<img src="${seguro(q.imagen)}" alt="" loading="lazy">` : vb ? `<svg width="${alto * ar}" height="${alto}" aria-hidden="true"><use href="#b-${q.marca}"/></svg>` : "";
      return `<li data-tipo="${q.tipo}" style="view-transition-name:equipo-${i}"><div class="catalogo__marca">${logo}</div><div><h3>${seguro(q.nombre)}</h3><p>${seguro(q.detalle)}</p></div><div class="catalogo__accion">${q.precio ? `<strong>${pesos(q.precio)}</strong> ` : ""}<button type="button" class="boton boton--linea" aria-label="Consultar precio de ${seguro(q.nombre)}" data-wa="Hola Tecnology Glass, quiero saber modelos y precio de ${seguro(q.nombre)}.">${q.precio ? "Lo quiero" : "Consultar precio"}</button></div></li>`;
    }).join("");
    $(".filtro").addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      const aplicar = () => {
        $$(".filtro button").forEach((x) => x.setAttribute("aria-pressed", x === b));
        $$("li", catalogo).forEach((li) => (li.hidden = b.dataset.filtro !== "todos" && li.dataset.tipo !== b.dataset.filtro));
      };
      document.startViewTransition && !quieto ? document.startViewTransition(aplicar) : aplicar();
    });

    $("#ofertas").hidden = !OFERTAS.length;
    $("#ofertasLista").innerHTML = OFERTAS.map((o) => `<li class="oferta"><h3>${seguro(o.nombre)}</h3><p>${seguro(o.detalle)}</p>
      <p class="oferta__antes">${o.antes ? `Antes <s>${pesos(o.antes)}</s>${o.desde ? ", ahora desde" : ""}` : o.desde ? "Desde" : ""}</p>
      <p class="oferta__precio">${pesos(o.precio)}</p>
      <button type="button" class="boton boton--claro" aria-label="Pedir ${seguro(o.nombre)}" data-wa="Hola Tecnology Glass, me interesa la oferta: ${seguro(o.nombre)}.">Pedir</button></li>`).join("");
    $("#ofertasNota").textContent = ofertasConfirmadas ? "Precios en pesos colombianos, hasta agotar existencias." : "Precios de ejemplo mientras publicamos la lista del mes. Pregúntanos el precio vigente.";

    $("#opiniones").hidden = !OPINIONES.length;
    $("#opinionesLista").innerHTML = OPINIONES.map((o) => `<li><blockquote>${seguro(o.texto)}</blockquote><p><strong>${seguro(o.nombre)}</strong><br>${seguro(o.servicio)}</p></li>`).join("");
  }

  /* ---------- Cotizar y agendar ---------- */
  const cotizador = $("#cotizador"), agendar = $("#agendar");
  const elegidas = (n) => $$(`[data-name="${n}"] [aria-pressed="true"]`, cotizador).map((b) => b.dataset.value);
  const resumir = () => {
    const [marca] = elegidas("marca"), fallas = elegidas("falla"), modelo = $("#cotModelo").value.trim();
    const r = $("#cotResumen");
    r.classList.remove("falta");
    r.textContent = marca || fallas.length ? `${elegidas("tipo")[0]}${marca && marca !== "Otra" ? ` ${marca}` : ""}${modelo ? ` ${modelo}` : ""}${fallas.length ? `: ${fallas.join(", ").toLowerCase()}` : ""}.` : "";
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
  if (cotizador) {
    pestanas.forEach((t, i) => {
      t.addEventListener("click", () => abrirPestana(t.getAttribute("aria-controls")));
      t.addEventListener("keydown", (e) => {
        if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return;
        const o = pestanas[1 - i];
        abrirPestana(o.getAttribute("aria-controls")); o.focus();
      });
    });
    document.addEventListener("click", (e) => {
      const a = e.target.closest('a[href="#cotizador"], a[href="#agendar"]');
      if (a) { e.preventDefault(); abrirPestana(a.hash.slice(1), true); }
    });
    if (["#cotizador", "#agendar"].includes(location.hash)) requestAnimationFrame(() => abrirPestana(location.hash.slice(1), true));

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
    const hora12 = (h) => `${h % 12 || 12}:00 ${h < 12 ? "a. m." : "p. m."}`;
    const fmt = (d, o) => new Intl.DateTimeFormat("es-CO", { timeZone: "UTC", ...o }).format(d);
    const dias = [];
    for (let i = 0; dias.length < 7 && i < 40; i++) {
      const f = new Date(Date.UTC(p.year, p.month - 1, p.day + i, 12)), h = DATOS.horario[f.getUTCDay()];
      if (!h || DATOS.cerrados.includes(f.toISOString().slice(0, 10))) continue;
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

    /* ---------- Contacto ---------- */
    $("#contactoForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const nombre = $("#conNombre").value.trim(), mensaje = $("#conMensaje").value.trim(), r = $("#conResumen");
      r.classList.toggle("falta", !nombre || !mensaje);
      r.textContent = !nombre ? "Escribe tu nombre." : !mensaje ? "Escribe tu mensaje." : "";
      if (!nombre || !mensaje) return $(nombre ? "#conMensaje" : "#conNombre").focus();
      enviar(`Hola Tecnology Glass, soy ${nombre}.\nNecesito: ${$("#conMotivo").value}\n${mensaje}`);
    });
    const telefono = DATOS.whatsapp.replace(/^57(\d{3})(\d{3})(\d{4})$/, "+57 $1 $2 $3");
    const lugar = [DATOS.direccion, DATOS.ciudad].filter(Boolean).map(seguro).join(", ");
    const filas = [];
    if (telefono) filas.push(["WhatsApp", `<a href="https://wa.me/${seguro(DATOS.whatsapp)}">${seguro(telefono)}</a>`]);
    if (lugar) filas.push(["Dirección", enlace(DATOS.mapa) ? `<a href="${enlace(DATOS.mapa)}">${lugar}</a>` : lugar]);
    if (DATOS.horarioConfirmado) {
      const h = DATOS.horario[new Date(Date.UTC(p.year, p.month - 1, p.day)).getUTCDay()];
      const hoy = `${p.year}-${String(p.month).padStart(2, "0")}-${String(p.day).padStart(2, "0")}`;
      const abierto = h && !DATOS.cerrados.includes(hoy);
      filas.push(["Hoy", abierto ? `${ahora >= h[0] && ahora < h[1] ? "Abierto" : "Atendemos"} de ${hora12(h[0])} a ${hora12(h[1])}` : "Cerrado"]);
    }
    $("#contactoDatos").innerHTML = filas.length ? filas.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join("") : "<div><dt>Pronto publicaremos aquí la dirección, el teléfono y el horario.</dt></div>";
  }

  /* ---------- Pie ---------- */
  const pie = $("#pieDatos");
  if (pie) {
    pie.innerHTML = [["Instagram", DATOS.instagram], ["Facebook", DATOS.facebook]].filter(([, u]) => enlace(u)).map(([n, u]) => `<a href="${enlace(u)}" rel="noopener">${n}</a>`).join("");
    $("#anio").textContent = new Date().getFullYear();
    $("#legal").textContent = `${DATOS.razonSocial || "Tecnology Glass"}${DATOS.nit ? `, NIT ${DATOS.nit}` : ""}`;
  }
}
