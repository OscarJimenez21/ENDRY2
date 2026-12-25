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

  const form = $("#contactoForm"), { nombre, mensaje } = form.elements, error = $("#contactoError");
  // Lo que se va a enviar, a medida que se escribe
  const texto = () => `Hola Tecnology Glass, soy ${nombre.value.trim() || "(tu nombre)"}.\nNecesito: ${form.elements.motivo.value}${mensaje.value.trim() ? `\n${mensaje.value.trim()}` : ""}`, burbuja = $("#burbuja");
  const EJEMPLOS = { "Reparar un equipo": "iPhone 11, se partió la pantalla", "Comprar un producto": "Busco un celular de hasta un millón", "Usar mi garantía": "Compré un cargador en noviembre y ya no carga", "Devolver una compra": "Compré unos audífonos hace dos días", "Mis datos personales": "Quiero que borren mis datos" };
  const ver = () => { burbuja.textContent = texto(); mensaje.placeholder = EJEMPLOS[form.elements.motivo.value]; };
  form.addEventListener("input", ver); ver();
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const falta = !nombre.value.trim() ? [nombre, "Escribe tu nombre."] : !mensaje.value.trim() ? [mensaje, "Escribe tu mensaje."] : null;
    error.textContent = falta ? falta[1] : "";
    if (falta) return falta[0].focus();
    enviar(`Hola Tecnology Glass, soy ${nombre.value.trim()}.\nNecesito: ${form.elements.motivo.value}\n${mensaje.value.trim()}`);
  });
}
