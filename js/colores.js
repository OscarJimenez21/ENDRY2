/* Elígelo por color: cada franja es el color real de un equipo de la tienda */
{
  const s = $("#colores"), riel = $("#coloresRiel"), botones = $$("#coloresBarra button");
  let D, pedido;
  const cargar = () => pedido ??= fetch("tonos.json").then((r) => r.json()).then((d) => (D = d)).catch(() => { pedido = null; riel.innerHTML = '<li class="arcoiris__falla">No se pudo cargar. Revisa tu conexión.</li>'; });
  const pintar = (b, anima = true) => {
    botones.forEach((x) => x.setAttribute("aria-pressed", x === b));
    s.style.setProperty("--tinte", b.dataset.tinte);
    if (!D) return;
    riel.innerHTML = D[b.dataset.familia].map(([x, img, color, hex]) => { const p = masBarato.get(x); return `<li><a href="producto/${x}.html?color=${encodeURIComponent(color)}"><span><img src="${seguro(img)}" alt="" width="500" height="500" loading="lazy"></span><strong>${seguro(p.nombre)}</strong><small><i style="background:${hex}"></i>${seguro(color)}</small><span class="precio">${pesos(p.precio)}</span></a></li>`; }).join("");
    riel.scrollLeft = 0;
    if (anima && !quieto) $$("li", riel).slice(0, 8).forEach((l, i) => l.animate([{ opacity: 0, transform: "translateY(26px)" }, { opacity: 1, transform: "none" }], { duration: 460, delay: i * 45, fill: "backwards", easing: "cubic-bezier(.22,.8,.24,1)" }));
  };
  const actual = () => botones.find((b) => b.getAttribute("aria-pressed") === "true");
  botones.forEach((b) => b.addEventListener("click", async () => { pintar(b); if (!D) { await cargar(); if (D) pintar(actual()); } }));
  new IntersectionObserver(([en], o) => { if (en.isIntersecting) { o.disconnect(); cargar().then(() => D && pintar(actual(), false)); } }, { rootMargin: "600px" }).observe(s);
}
