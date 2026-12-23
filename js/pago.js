/* Regreso de la pasarela: se le pregunta al servidor, no se confía en la dirección */
{
  const id = new URLSearchParams(location.search).get("id"), acciones = $("#estadoAcciones");
  const decir = (titulo, texto, botones = "") => { $("#estadoTitulo").textContent = titulo; $("#estadoTexto").textContent = texto; acciones.innerHTML = botones; };
  const volver = '<a href="carrito.html" class="boton">Volver al carrito</a>';
  const consultar = async (intento = 0) => {
    let r;
    try { r = await (await fetch(`api/estado?id=${encodeURIComponent(id)}`)).json(); } catch { r = {}; }
    if (r.estado === "APPROVED") {
      const pedido = sessionStorage.getItem("tg-pedido");
      if (pedido) Carrito.guardar([]);
      decir("Pago aprobado", `Recibimos ${pesos(r.total)}. Tu número de pedido es ${r.referencia}. Envíanos el detalle para prepararlo.`, '<button type="button" class="boton">Enviar detalle por WhatsApp</button>');
      $("button", acciones).addEventListener("click", () => enviar(`${pedido || `Hola Tecnology Glass, mi pedido es ${r.referencia}.`}\nPagado en línea.`));
    } else if (r.estado === "PENDING" && intento < 20) {
      decir("Tu pago está en proceso", "El banco todavía no responde. Esta página se actualiza sola.");
      setTimeout(consultar, 4000, intento + 1);
    } else if (r.estado === "PENDING") {
      decir("Tu pago sigue en proceso", "Puede tardar unos minutos. No pagues otra vez: escríbenos y lo revisamos.", '<a href="contacto.html" class="boton">Escribirnos</a>');
    } else if (["DECLINED", "VOIDED", "ERROR"].includes(r.estado)) {
      decir("El pago no se completó", "Tu carrito sigue guardado. Prueba con otro medio de pago o acuerda el pago por WhatsApp.", volver);
    } else decir("No pudimos consultar tu pago", "Si te descontaron el dinero, no pagues otra vez. Escríbenos y lo revisamos.", '<a href="contacto.html" class="boton">Escribirnos</a>');
  };
  id ? consultar() : decir("No hay un pago para consultar", "Llega aquí después de pagar un pedido.", volver);
}
