/* Celular que se desarma al bajar la página y deja elegir la pieza dañada */
{
  const PIEZAS = [
    ["pantalla", "Pantalla", "Pantalla", "Vidrio roto, manchas o táctil que no responde. Cambiamos solo lo que está dañado.", "pantalla"],
    ["bateria", "Batería", "Batería", "Se descarga rápido, se apaga solo o está inflada. Si está inflada, no lo cargues.", "batería"],
    ["camara", "Cámara", "Cámara", "Fotos borrosas, lente roto o cámara que no abre.", "cámara"],
    ["puerto", "Carga", "Puerto de carga", "No carga, carga lento o hay que mover el cable. A veces basta con limpiarlo.", "puerto de carga"],
    ["placa", "Placa", "Placa o software", "No enciende, se reinicia o se mojó. Revisamos la placa antes de darte un precio.", "revisión de placa"],
    ["tapa", "Tapa", "Tapa trasera", "Vidrio trasero quebrado o tapa despegada.", "tapa trasera"],
  ];
  const CUADROS = 16, caja = $("#despiece"), lienzo = $("canvas", caja), g = lienzo.getContext("2d"), botones = $("#piezas"), texto = $("#pieza");
  const ruta = (n) => `${raiz}img/taller/${n}.webp`;
  const cargar = (n) => new Promise((si, no) => { const i = new Image(); i.onload = () => i.decode().then(() => si(i), () => si(i)); i.onerror = no; i.src = ruta(n); });
  botones.innerHTML = PIEZAS.map(([id, n]) => `<button type="button" aria-pressed="false" data-pieza="${id}">${n}</button>`).join("");

  let cuadros = [], actual = -1, elegida = "", turno = 0, visible;
  const dibujar = (img, a = 1) => { g.globalAlpha = a; g.drawImage(img, 0, 0, lienzo.width, lienzo.height); g.globalAlpha = 1; };
  const fundir = async (nombre) => {
    const t = ++turno, img = await cargar(nombre).catch(() => null);
    if (!img || t !== turno) return;
    const viejo = document.createElement("canvas"); viejo.width = lienzo.width; viejo.height = lienzo.height;
    viejo.getContext("2d").drawImage(visible || $("img", caja), 0, 0, lienzo.width, lienzo.height);
    lienzo.classList.add("listo");
    const inicio = performance.now();
    const paso = (ahora) => {
      if (t !== turno) return;
      const a = quieto ? 1 : Math.min(1, (ahora - inicio) / 380);
      dibujar(viejo); dibujar(img, a);
      if (a < 1) requestAnimationFrame(paso);
    };
    visible = img;
    paso(inicio);
  };
  botones.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const [id, , falla, dice, cotiza] = PIEZAS.find(([x]) => x === b.dataset.pieza);
    elegida = id;
    $$("button", botones).forEach((x) => x.setAttribute("aria-pressed", x === b));
    texto.innerHTML = `<p>${dice}</p><a href="${raiz}reparaciones.html?falla=${encodeURIComponent(falla)}#cotizador" class="boton">Cotizar ${cotiza}</a>`;
    fundir(id);
  });

  // La secuencia se descarga solo cuando la sección está cerca, y no en modo de ahorro de datos.
  if (!quieto && !navigator.connection?.saveData) {
    const mover = () => {
      if (elegida || !cuadros.length) return;
      const r = caja.getBoundingClientRect(), p = (innerHeight - r.top) / (Math.min(r.height, innerHeight) * 1.05) - .28;
      const n = Math.round(Math.min(1, Math.max(0, p / .62)) * (CUADROS - 1));
      if (n !== actual) { actual = n; visible = cuadros[n]; dibujar(visible); lienzo.classList.add("listo"); }
    };
    new IntersectionObserver(async ([en], o) => {
      if (!en.isIntersecting) return;
      o.disconnect();
      try { cuadros = await Promise.all(Array.from({ length: CUADROS }, (_, i) => cargar(`c${String(i).padStart(2, "0")}`))); } catch { return; }
      let pide = false;
      addEventListener("scroll", () => { if (!pide) { pide = true; requestAnimationFrame(() => { pide = false; mover(); }); } }, { passive: true });
      mover();
    }, { rootMargin: "700px 0px" }).observe(caja);
  }
}
