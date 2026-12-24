/* Página de contacto: datos de la tienda y mensaje */
{
  const seguros = (u) => (/^https:\/\//.test(u || "") ? seguro(u) : "");
  const filas = [], t = TIENDA, lugar = [t.direccion, t.ciudad].filter(Boolean).map(seguro).join(", ");
  if (t.whatsapp) filas.push(["WhatsApp", `<a href="https://wa.me/${seguro(t.whatsapp)}">${seguro(t.whatsapp.replace(/^57(\d{3})(\d{3})(\d{4})$/, "+57 $1 $2 $3"))}</a>`]);
  if (t.correo) filas.push(["Correo", `<a href="mailto:${seguro(t.correo)}">${seguro(t.correo)}</a>`]);
  if (lugar) filas.push(["Dirección", seguros(t.mapa) ? `<a href="${seguros(t.mapa)}">${lugar}</a>` : lugar]);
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
