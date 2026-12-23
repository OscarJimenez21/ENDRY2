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
    terminar.textContent = enLinea() ? `Pagar ${pesos(total())}` : "Enviar pedido por WhatsApp";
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
    ...Carrito.leer().map((x) => `- ${x.n} x ${PRODUCTOS[x.id].nombre}${PRODUCTOS[x.id].version ? ` (${PRODUCTOS[x.id].version})` : ""}: ${pesos(PRODUCTOS[x.id].precio * x.n)}`),
    `Total: ${pesos(total())}${d.entrega === "envio" && costo === null ? " más envío" : ""}`,
    d.entrega === "envio" ? `Entrega: ${d.direccion}, ${d.ciudad}` : "Entrega: recojo en la tienda",
    `Nombre: ${d.nombre}`, `Celular: ${d.celular}`, ...(d.correo ? [`Correo: ${d.correo}`] : []),
  ].join("\n");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const d = revisar();
    if (!d) return;
    if (!enLinea()) return enviar(texto(d));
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
