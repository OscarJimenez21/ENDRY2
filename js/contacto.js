/* Página de contacto: datos de la tienda y mensaje */
{
  const seguros = (u) => (/^https:\/\//.test(u || "") ? seguro(u) : "");
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: "America/Bogota", year: "numeric", month: "2-digit", day: "2-digit", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  const hora12 = (h) => `${h % 12 || 12}:00 ${h < 12 ? "a. m." : "p. m."}`;
  const filas = [], t = TIENDA, lugar = [t.direccion, t.ciudad].filter(Boolean).map(seguro).join(", ");
  if (t.whatsapp) filas.push(["WhatsApp", `<a href="https://wa.me/${seguro(t.whatsapp)}">${seguro(t.whatsapp.replace(/^57(\d{3})(\d{3})(\d{4})$/, "+57 $1 $2 $3"))}</a>`]);
  if (t.correo) filas.push(["Correo", `<a href="mailto:${seguro(t.correo)}">${seguro(t.correo)}</a>`]);
  if (lugar) filas.push(["Dirección", seguros(t.mapa) ? `<a href="${seguros(t.mapa)}">${lugar}</a>` : lugar]);
  if (t.horarioConfirmado) {
    const h = t.horario[new Date(`${p.year}-${p.month}-${p.day}T12:00:00Z`).getUTCDay()], ahora = +p.hour + p.minute / 60;
    const abre = h && !t.cerrados.includes(`${p.year}-${p.month}-${p.day}`);
    filas.push(["Hoy", abre ? `${ahora >= h[0] && ahora < h[1] ? "Abierto" : "Atendemos"} de ${hora12(h[0])} a ${hora12(h[1])}` : "Cerrado"]);
  }
  const datos = $("#contactoDatos");
  datos.innerHTML = filas.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("");
  datos.hidden = !filas.length;

  const form = $("#contactoForm"), { nombre, motivo, mensaje } = form.elements, error = $("#contactoError");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const falta = !nombre.value.trim() ? [nombre, "Escribe tu nombre."] : !mensaje.value.trim() ? [mensaje, "Escribe tu mensaje."] : null;
    error.textContent = falta ? falta[1] : "";
    if (falta) return falta[0].focus();
    enviar(`Hola Tecnology Glass, soy ${nombre.value.trim()}.\nNecesito: ${motivo.value}\n${mensaje.value.trim()}`);
  });
}
