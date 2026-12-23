/* Celulares que giran: con el dedo en la página del producto, y con el mouse o al deslizar en las fichas */
{
  const dos = (n) => String(n).padStart(2, "0");
  const cargar = (src) => new Promise((si, no) => { const i = new Image(); i.onload = () => i.decode().then(() => si(i), () => si(i)); i.onerror = no; i.src = src; });

  /* ---------- Visor de la página del producto ---------- */
  const visor = $("#giro");
  if (visor) {
    const n = +visor.dataset.n, lienzo = $("canvas", visor), g = lienzo.getContext("2d"), cuadros = [];
    let pos = 0, visto = -1, vel = 0, anda = false, tocado = false;
    const pintar = () => {
      const i = ((Math.round(pos) % n) + n) % n;
      visor.setAttribute("aria-valuenow", Math.round(i * 360 / n));
      if (!cuadros[i] || i === visto) return;
      visto = i;
      g.drawImage(cuadros[i], 0, 0, 720, 720);
      lienzo.classList.add("listo");
    };
    const inercia = () => {
      if (anda) return;
      anda = true;
      const paso = () => {
        pos += vel; vel *= .94; pintar();
        if (Math.abs(vel) > .02) requestAnimationFrame(paso); else anda = false;
      };
      requestAnimationFrame(paso);
    };
    let x0 = 0, ultimo = 0;
    visor.addEventListener("pointerdown", (e) => { tocado = true; visor.classList.add("tocado"); visor.setPointerCapture(e.pointerId); x0 = e.clientX; vel = 0; });
    visor.addEventListener("pointermove", (e) => {
      if (!visor.hasPointerCapture(e.pointerId)) return;
      const d = (e.clientX - x0) / visor.clientWidth * n * .9;
      x0 = e.clientX; ultimo = performance.now(); vel = d; pos += d; pintar();
    });
    visor.addEventListener("pointerup", () => { if (!quieto && performance.now() - ultimo < 60) inercia(); });
    visor.addEventListener("keydown", (e) => {
      const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
      if (d) { e.preventDefault(); tocado = true; pos += d; pintar(); }
    });
    visor.addEventListener("dragstart", (e) => e.preventDefault());
    Promise.all(Array.from({ length: n }, (_, i) => cargar(`${raiz}img/giro/${visor.dataset.id}-${dos(i)}.webp`).then((x) => { cuadros[i] = x; if (i === 0) pintar(); }, () => {}))).then(() => {
      if (tocado || quieto) return;
      // Da una vuelta para mostrar que se puede girar
      const inicio = performance.now();
      const paso = (ahora) => {
        if (tocado) return;
        const x = Math.min(1, (ahora - inicio) / 2400);
        pos = (n + 3) * (x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2); pintar();
        if (x < 1) requestAnimationFrame(paso);
      };
      requestAnimationFrame(paso);
    });
  }

  /* ---------- Fichas ---------- */
  const fichas = $$("[data-giro]").map((img) => {
    const n = +img.dataset.n, abre = Math.round(n * .16), rutas = new Map();
    const ruta = (k) => `${raiz}img/giro/m/${img.dataset.giro}-${dos((k + n) % n)}.webp`;
    let lista;
    return {
      img, caja: img.closest(".ficha"),
      bajar: () => (lista ??= Promise.all(Array.from({ length: abre * 2 + 1 }, (_, i) => cargar(ruta(i - abre)).then((x) => rutas.set(i - abre, x.src), () => {})))),
      // x va de -1 a 1
      girar(x) { const s = rutas.get(Math.round(Math.max(-1, Math.min(1, x)) * abre)); if (s && img.src !== s) img.src = s; },
    };
  });
  if (fichas.length && !quieto) {
    if (matchMedia("(hover: hover)").matches) {
      fichas.forEach((f) => {
        f.caja.addEventListener("pointerenter", f.bajar);
        f.caja.addEventListener("pointermove", (e) => { const r = f.caja.getBoundingClientRect(); f.girar((e.clientX - r.left) / r.width * 2 - 1); });
        f.caja.addEventListener("pointerleave", () => f.girar(.6));
      });
    } else {
      // En el celular giran según su lugar en la pantalla
      const riel = $(".rejilla--deslizar");
      if (riel) {
        let pide = false;
        const mover = () => { pide = false; fichas.forEach((f) => { const r = f.caja.getBoundingClientRect(); f.girar((innerWidth / 2 - r.left - r.width / 2) / innerWidth * 1.7 + .35); }); };
        new IntersectionObserver(([en], o) => { if (en.isIntersecting) { o.disconnect(); fichas.forEach((f) => f.bajar().then(mover)); } }, { rootMargin: "400px" }).observe(riel);
        riel.addEventListener("scroll", () => { if (!pide) { pide = true; requestAnimationFrame(mover); } }, { passive: true });
      }
    }
  }
}
