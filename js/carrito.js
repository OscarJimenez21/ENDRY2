/* Página del carrito: datos del cliente, entrega y envío del pedido */
{
  const form = $("#datosPedido"), c = form.elements, lista = $("#lineas"), error = $("#pedidoError"), terminar = $("#terminar");
  const { activos, costo } = TIENDA.envios;
  $("#opcionEnvio").hidden = !activos;
  $("#costoEnvio").textContent = costo === null ? "Te confirmamos el costo según la ciudad" : costo ? pesos(costo) : "Gratis";
  Carrito.escuchar(lista);

  const aDomicilio = () => c.entrega.value === "envio";
  // Con envío por confirmar todavía no se sabe el total, así que no se cobra en línea.
  const enLinea = () => TIENDA.pagoEnLinea && !(aDomicilio() && costo === null) && c.pago.value === "linea";
  const total = () => Carrito.subtotal() + (aDomicilio() ? costo || 0 : 0);
  const pintar = () => {
    const hay = Carrito.cuenta() > 0;
    $("#pedido").hidden = !hay; $("#carritoVacio").hidden = hay;
    Carrito.pintar(lista);
    $("#direccion").hidden = !aDomicilio();
    $("#pagos").hidden = !TIENDA.pagoEnLinea || (aDomicilio() && costo === null);
    const envio = !aDomicilio() ? "Sin costo" : costo === null ? "Por confirmar" : costo ? pesos(costo) : "Gratis";
    $("#totales").innerHTML = `<div><dt>Productos</dt><dd>${pesos(Carrito.subtotal())}</dd></div><div><dt>Entrega</dt><dd>${envio}</dd></div><div><dt>Total</dt><dd>${pesos(total())}</dd></div>`;
    terminar.textContent = enLinea() ? `Pagar ${pesos(total())}` : TIENDA.whatsapp ? "Enviar pedido por WhatsApp" : "Hacer pedido";
  };
  document.addEventListener("carrito", pintar);
  form.addEventListener("change", pintar);
  form.addEventListener("input", (e) => { e.target.removeAttribute("aria-invalid"); error.textContent = ""; });

  const revisar = () => {
    const cel = c.celular.value.replace(/\D/g, "").replace(/^57(?=3\d{9}$)/, "");
    const reglas = [
      [c.nombre, c.nombre.value.trim().length > 2, "Escribe tu nombre completo."],
      [c.celular, /^3\d{9}$/.test(cel), "Escribe un celular de 10 dígitos que empiece por 3."],
      [c.correo, c.correo.value.trim() ? c.correo.validity.valid : !enLinea(), enLinea() ? "Escribe tu correo para enviarte el comprobante." : "Revisa el correo: le falta algo."],
      [c.ciudad, !aDomicilio() || c.ciudad.value.trim(), "Escribe la ciudad de entrega."],
      [c.direccion, !aDomicilio() || c.direccion.value.trim(), "Escribe la dirección de entrega."],
      [c.acepta, c.acepta.checked, "Acepta los términos y el tratamiento de datos para continuar."],
    ];
    const mal = reglas.find(([, bien]) => !bien);
    if (!mal) return { nombre: c.nombre.value.trim(), celular: cel, correo: c.correo.value.trim(), entrega: c.entrega.value, ciudad: c.ciudad.value.trim(), direccion: c.direccion.value.trim() };
    error.textContent = mal[2];
    mal[0].setAttribute("aria-invalid", "true");
    mal[0].focus();
  };
  const texto = (d, referencia) => [
    `Hola Tecnology Glass, quiero hacer este pedido${referencia ? ` (${referencia})` : ""}:`,
    ...Carrito.leer().map((x) => `- ${x.n} x ${Carrito.nombre(x)}: ${pesos(PRODUCTOS[x.id].precio * x.n)}`),
    `Total: ${pesos(total())}${d.entrega === "envio" && costo === null ? " más envío" : ""}`,
    d.entrega === "envio" ? `Entrega: ${d.direccion}, ${d.ciudad}` : "Entrega: recojo en la tienda",
    `Nombre: ${d.nombre}`, `Celular: ${d.celular}`, ...(d.correo ? [`Correo: ${d.correo}`] : []),
  ].join("\n");

  // Número corto para reconocer el pedido: TG, día y mes, y cuatro letras o números fáciles de dictar
  const numero = () => { const f = new Date(), A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; return `TG-${String(f.getDate()).padStart(2, "0")}${String(f.getMonth() + 1).padStart(2, "0")}-${[...crypto.getRandomValues(new Uint8Array(4))].map((n) => A[n % 32]).join("")}`; };

  /* Pedido listo: qué sigue, y una hoja para guardar, imprimir o mostrar en la tienda */
  const hecho = $("#hecho"), todo = $("#carritoTodo"), principal = $("#hechoPrincipal");
  let actual, ref; // el número no cambia aunque el cliente corrija algo
  const mostrar = (d, ref) => {
    actual = texto(d, ref);
    const wa = !!TIENDA.whatsapp, lugar = [TIENDA.direccion, TIENDA.ciudad].filter(Boolean).join(", "), casa = d.entrega === "envio";
    $("#hechoTitulo").textContent = wa ? "Falta enviarlo" : "Tu pedido está listo";
    $("#hechoDice").textContent = wa ? "Abrimos WhatsApp con tu pedido escrito. Tócalo para enviarlo y te respondemos por ahí." : casa ? "Todavía estamos activando nuestro WhatsApp. Guarda esta hoja para enviárnosla apenas esté listo." : "Todavía estamos activando nuestro WhatsApp. Guarda esta hoja y muéstrala en la tienda: ahí está todo lo que escogiste.";
    $("#hechoPasos").innerHTML = (wa
      ? ["Envía el mensaje en WhatsApp", casa ? "Te confirmamos si hay existencias y cuánto vale el envío" : "Te confirmamos si hay existencias", casa ? "Acuerdas el pago y te lo mandamos" : `Lo recoges y lo pagas en ${lugar}`]
      : casa ? ["Guarda o copia tu pedido", "Vuelve en unos días: aquí mismo estará nuestro WhatsApp", "Te confirmamos el envío y acuerdas el pago"] : ["Guarda o imprime tu pedido", `Tráelo a ${lugar}`, "Lo revisamos contigo y lo pagas ahí"]).map((x) => `<li>${seguro(x)}</li>`).join("");
    principal.textContent = wa ? "Abrir WhatsApp" : "Guardar o imprimir";
    const fecha = new Intl.DateTimeFormat("es-CO", { dateStyle: "long", timeZone: "America/Bogota" }).format(new Date());
    $("#recibo").innerHTML = `<div class="recibo__cabeza"><strong>Pedido ${ref}</strong><span>${fecha}</span></div>
      <ul>${Carrito.leer().map((x) => { const p = PRODUCTOS[x.id]; return `<li><img src="${seguro(Carrito.foto(x))}" alt="" width="64" height="64"><div><strong>${seguro(p.nombre)}</strong><small>${seguro([p.version, x.detalle && `${p.version ? "c" : "C"}olor ${x.detalle.toLowerCase()}`].filter(Boolean).join(", "))}</small><small>${x.n} ${x.n === 1 ? "unidad" : "unidades"}</small></div><span>${pesos(p.precio * x.n)}</span></li>`; }).join("")}</ul>
      <dl><div><dt>Entrega</dt><dd>${casa ? (costo === null ? "Por confirmar" : costo ? pesos(costo) : "Gratis") : "Sin costo"}</dd></div><div><dt>${casa && costo === null ? "Total sin envío" : "Total"}</dt><dd>${pesos(total())}</dd></div></dl>
      <p>${seguro(d.nombre)}, ${seguro(d.celular)}<br>${casa ? `${seguro(d.direccion)}, ${seguro(d.ciudad)}` : `Recoge en ${seguro(lugar)}`}</p>
      <p class="recibo__nota">Es una solicitud, no una factura. Los precios son los de hoy y dependen de que haya existencias.</p>`;
    todo.hidden = true; hecho.hidden = false; $(".vistos")?.classList.add("oculta");
    scrollTo({ top: 0, behavior: "instant" }); hecho.focus({ preventScroll: true });
  };
  const volver = () => { hecho.hidden = true; todo.hidden = false; $(".vistos")?.classList.remove("oculta"); scrollTo({ top: 0, behavior: "instant" }); };
  principal.addEventListener("click", () => (TIENDA.whatsapp ? enviar(actual) : print()));
  $("#hechoCopiar").addEventListener("click", async () => { try { await navigator.clipboard.writeText(actual); avisar("Copiamos tu pedido."); } catch { avisar("Tu navegador no dejó copiar. Usa Guardar o imprimir."); } });
  $("#hechoVolver").addEventListener("click", volver);
  $("#hechoVaciar").addEventListener("click", () => { Carrito.guardar([]); location.href = "tienda.html"; });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const d = revisar();
    if (!d) return;
    if (!enLinea()) { ref ??= numero(); mostrar(d, ref); if (TIENDA.whatsapp) enviar(texto(d, ref)); return; }
    terminar.setAttribute("aria-busy", "true");
    try {
      const r = await fetch("api/pago", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...d, productos: Carrito.leer().map(({ id, n }) => ({ id, n })) }) });
      const pago = await r.json();
      if (!r.ok) throw new Error(pago.error);
      sessionStorage.setItem("tg-pedido", texto(d, pago.referencia));
      const f = document.createElement("form");
      f.action = pago.destino; f.method = "GET";
      for (const [k, x] of Object.entries(pago.campos)) f.append(Object.assign(document.createElement("input"), { type: "hidden", name: k, value: x }));
      document.body.append(f);
      f.submit();
    } catch (x) {
      error.textContent = x instanceof TypeError || x instanceof SyntaxError || !x.message ? "No pudimos abrir el pago. Revisa tu conexión e inténtalo otra vez, o acuerda el pago por WhatsApp." : x.message;
      terminar.removeAttribute("aria-busy");
    }
  });
  addEventListener("pageshow", () => terminar.removeAttribute("aria-busy"));
  pintar();
}
