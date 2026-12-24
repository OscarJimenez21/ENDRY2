/* El celular real que se desarma al deslizar y el estuche que se abre cuando aparece en pantalla. */
{
  const ahorro = navigator.connection?.saveData;
  const suave = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };

  class Escena {
    constructor(el) {
      this.el = el;
      this.fija = $(".escena__fija", el);
      this.piezas = $$(".banco__mesa > img", el);
      this.actual = 0;
    }
    poner(p) {
      this.actual = p;
      this.el.classList.toggle("abierta", p > .86);
      // La pantalla sale primero y la tapa de último
      const n = this.piezas.length;
      this.piezas.forEach((x, i) => x.style.setProperty("--q", (1 - suave((p * 1.35 - (n - 1 - i) / n * .35))).toFixed(4)));
      if (!this.el.classList.contains("con-pieza")) $(".banco__mesa", this.el).style.setProperty("--zoom", (1.42 - .42 * suave(p)).toFixed(4));
    }
    medir() {
      const r = this.el.getBoundingClientRect(), recorrido = r.height - this.fija.offsetHeight;
      const arriba = parseFloat(getComputedStyle(this.fija).top) || 0;
      const antes = innerHeight * .1; // empieza un poco antes de quedar fija
      return Math.min(1, Math.max(0, (arriba - r.top + antes) / (recorrido * .8 + antes)));
    }
    // Sigue al dedo con un poco de inercia
    mover() {
      this.meta = this.medir();
      if (this.andando) return;
      this.andando = true;
      let antes = performance.now();
      const paso = (ahora) => {
        const k = 1 - Math.exp(-(ahora - antes) / 85);
        antes = ahora;
        const p = Math.abs(this.meta - this.actual) < .001 ? this.meta : this.actual + (this.meta - this.actual) * k;
        this.poner(p);
        if (p !== this.meta) requestAnimationFrame(paso); else this.andando = false;
      };
      requestAnimationFrame(paso);
    }
  }

  const escenas = $$("[data-escena]").map((el) => new Escena(el));
  if (quieto || ahorro) {
    document.documentElement.classList.add("sin-escenas");
    escenas.forEach((s) => s.poner(1));
  } else {
    const activas = new Set();
    const vista = new IntersectionObserver((es) => es.forEach((en) => {
      const s = escenas.find((x) => x.el === en.target);
      en.isIntersecting ? activas.add(s) : activas.delete(s);
      if (en.isIntersecting) s.mover();
    }));
    escenas.forEach((s) => { s.poner(s.medir()); vista.observe(s.el); });
    const alMover = () => activas.forEach((s) => s.mover());
    addEventListener("scroll", alMover, { passive: true });
    addEventListener("resize", alMover);
  }

  /* ---------- Elegir la pieza dañada ---------- */
  const taller = $("[data-escena=taller]");
  if (taller) {
    // id, botón, falla del cotizador, explicación, "Cotizar ...", punto sobre la foto, página del arreglo
    const PIEZAS = [
      ["pantalla", "Pantalla", "Pantalla", "Vidrio roto, manchas o táctil que no responde. Cambiamos solo lo que está dañado.", "pantalla", 13.2, 40, "cambio-de-pantalla"],
      ["bateria", "Batería", "Batería", "Se descarga rápido, se apaga solo o está inflada. Si está inflada, no lo cargues.", "batería", 17.8, 87.5, "cambio-de-bateria"],
      ["camara", "Cámara", "Cámara", "Fotos borrosas, lente roto o cámara que no abre.", "cámara", 77.5, 7, "arreglo-de-camara"],
      ["puerto", "Carga", "Puerto de carga", "No carga, carga lento o hay que mover el cable. A veces basta con limpiarlo.", "puerto de carga", 49.4, 69.5, "arreglo-de-puerto-de-carga"],
      ["placa", "Placa", "Placa o software", "No enciende, se reinicia o se mojó. Revisamos la placa antes de darte un precio.", "revisión de placa", 92.5, 20, "celular-que-no-enciende"],
      ["tapa", "Tapa", "Tapa trasera", "Vidrio trasero quebrado o tapa despegada.", "tapa trasera", 86.4, 60, "cambio-de-tapa"],
    ];
    const mesa = $(".banco__mesa", taller), texto = $("#pieza"), escena = escenas.find((s) => s.el === taller);
    const inicio = texto.innerHTML;
    $("#piezas").innerHTML = PIEZAS.map(([id, n]) => `<button type="button" aria-pressed="false" data-pieza="${id}">${n}</button>`).join("");
    $("#puntos").innerHTML = PIEZAS.map(([id, , , , , x, y]) => `<button type="button" tabindex="-1" data-pieza="${id}" style="left:${x}%;top:${y}%"></button>`).join("");
    const marcar = (id) => {
      taller.classList.toggle("con-pieza", !!id);
      $$("button[data-pieza]", taller).forEach((b) => b.setAttribute("aria-pressed", b.dataset.pieza === id));
      escena.piezas.forEach((x) => x.classList.toggle("elegida", x.dataset.pieza === id));
    };
    const soltar = () => {
      if (!taller.classList.contains("con-pieza")) return;
      marcar("");
      taller.classList.add("soltando"); setTimeout(() => taller.classList.remove("soltando"), 700);
      mesa.style.setProperty("--mx", "0px"); mesa.style.setProperty("--my", "0px");
      texto.innerHTML = inicio;
      escena.poner(escena.actual);
    };
    // Acerca la foto a la pieza elegida
    const elegir = (id) => {
      const [, , falla, dice, cotiza, , , pagina] = PIEZAS.find(([x]) => x === id), x = escena.piezas.find((i) => i.dataset.pieza === id);
      const W = mesa.offsetWidth, H = mesa.offsetHeight;
      const [fx, fy, fw, fh] = (x.dataset.foco || "0,0,1,1").split(",").map(Number); // parte de la foto que interesa
      const w = x.offsetWidth * fw, h = x.offsetHeight * fh, cx = x.offsetLeft + x.offsetWidth * fx + w / 2, cy = x.offsetTop + x.offsetHeight * fy + h / 2;
      const zoom = Math.min(3, W * .84 / w, H * .92 / h);
      marcar(id);
      mesa.style.setProperty("--zoom", zoom.toFixed(3));
      mesa.style.setProperty("--mx", `${((W / 2 - cx) * zoom).toFixed(1)}px`);
      mesa.style.setProperty("--my", `${((H / 2 - cy) * zoom).toFixed(1)}px`);
      texto.innerHTML = `<p>${dice}</p><a href="${raiz}reparaciones.html?falla=${encodeURIComponent(falla)}#cotizador" class="boton">Cotizar ${cotiza}</a><a href="${raiz}reparar/${pagina}.html" class="enlace">Saber si es eso</a>`;
    };
    taller.addEventListener("click", (e) => {
      const b = e.target.closest("[data-pieza]"), id = b?.dataset.pieza, puesta = taller.classList.contains("con-pieza");
      if (b?.matches("button")) return elegir(id);
      if (!e.target.closest(".banco")) return;
      if (puesta) return soltar();
      if (PIEZAS.some(([x]) => x === id) && taller.classList.contains("abierta")) elegir(id);
    });
    new IntersectionObserver(([en]) => { if (!en.isIntersecting) soltar(); }).observe(taller);
  }

  /* ---------- Estuche: se abre solo cada vez que aparece ---------- */
  const audifonos = $(".audifonos");
  if (audifonos && !quieto) {
    audifonos.classList.add("lista");
    new IntersectionObserver(([en]) => {
      if (en.intersectionRatio >= .5) audifonos.classList.add("viva");
      else if (!en.isIntersecting) audifonos.classList.remove("viva");
    }, { threshold: [0, .5] }).observe($(".estuche", audifonos));
  }
}
