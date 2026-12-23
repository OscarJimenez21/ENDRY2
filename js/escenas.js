/* Escenas que avanzan al deslizar, y el celular al que se le sacan las piezas.
   Cada escena es una serie de imágenes en img/sec/. Se descarga cuando está cerca. */
{
  const chico = innerWidth <= 700, ahorro = navigator.connection?.saveData;
  const cargar = (nombre) => new Promise((si, no) => {
    const i = new Image();
    i.onload = () => i.decode().then(() => si(i), () => si(i));
    i.onerror = no;
    i.src = `${raiz}img/sec/${chico ? "m/" : ""}${nombre}.webp`;
  });
  const dos = (n) => String(n).padStart(2, "0");

  class Escena {
    constructor(el) {
      this.el = el;
      this.fija = $(".escena__fija", el);
      this.lienzo = $("canvas", el);
      this.g = this.lienzo.getContext("2d");
      this.nombre = el.dataset.escena;
      this.n = +el.dataset.n;
      this.cuadros = [];
      this.actual = this.meta = 0;
      this.dibujado = -1;
      this.libre = true; // false mientras se ve una pieza
    }
    // Primero los extremos, luego la mitad de cada tramo: siempre hay un cuadro cercano que mostrar
    orden() {
      const o = [0, this.n - 1];
      for (let paso = 16; paso >= 1; paso /= 2) for (let i = 0; i < this.n; i += paso) o.push(i);
      return [...new Set(o)];
    }
    async bajar() {
      if (this.pedida) return;
      this.pedida = true;
      const cola = this.orden(), trabajar = async () => {
        while (cola.length) {
          const i = cola.shift();
          try { this.cuadros[i] = await cargar(`${this.nombre}-${dos(i)}`); } catch { continue; }
          if (Math.abs(i - this.actual) < 9) this.pintar();
        }
      };
      await Promise.all([1, 2, 3, 4, 5, 6].map(trabajar));
      this.lista?.();
    }
    cercano(x) {
      const i = Math.round(x);
      for (let d = 0; d < this.n; d++) { if (this.cuadros[i - d]) return i - d; if (this.cuadros[i + d]) return i + d; }
      return -1;
    }
    poner(img) {
      this.g.drawImage(img, 0, 0, this.lienzo.width, this.lienzo.height);
      this.lienzo.classList.add("listo");
    }
    pintar() {
      if (!this.libre) return;
      const i = this.cercano(this.actual);
      if (i < 0 || i === this.dibujado) return;
      this.dibujado = i;
      this.poner(this.cuadros[i]);
    }
    medir() {
      const r = this.el.getBoundingClientRect(), recorrido = r.height - this.fija.offsetHeight;
      const arriba = parseFloat(getComputedStyle(this.fija).top) || 0;
      const antes = innerHeight * .45; // empieza un poco antes de quedar fija
      const p = Math.min(1, Math.max(0, (arriba - r.top + antes) / (recorrido * .82 + antes)));
      this.el.style.setProperty("--p", p.toFixed(3));
      this.el.classList.toggle("abierta", p > .8);
      this.meta = (this.n - 1) * p;
    }
    // Sigue al dedo con un poco de inercia en vez de saltar de cuadro en cuadro
    mover() {
      this.medir();
      if (this.andando) return;
      this.andando = true;
      let antes = performance.now();
      const paso = (ahora) => {
        const k = 1 - Math.exp(-(ahora - antes) / 85);
        antes = ahora;
        this.actual += (this.meta - this.actual) * k;
        if (Math.abs(this.meta - this.actual) < .02) this.actual = this.meta;
        this.pintar();
        if (this.actual !== this.meta) requestAnimationFrame(paso); else this.andando = false;
      };
      requestAnimationFrame(paso);
    }
  }

  const escenas = $$("[data-escena]").map((el) => new Escena(el));
  if (quieto || ahorro) {
    document.documentElement.classList.add("sin-escenas");
    escenas.forEach((s) => { cargar(`${s.nombre}-${dos(s.n - 1)}`).then((i) => { s.actual = s.n - 1; s.cuadros[s.n - 1] = i; s.pintar(); }, () => {}); s.el.classList.add("abierta"); });
  } else {
    const activas = new Set();
    const vista = new IntersectionObserver((es) => es.forEach((en) => {
      const s = escenas.find((x) => x.el === en.target);
      en.isIntersecting ? activas.add(s) : activas.delete(s);
      if (en.isIntersecting) s.mover();
    }));
    const cerca = new IntersectionObserver((es) => es.forEach((en) => {
      if (!en.isIntersecting) return;
      cerca.unobserve(en.target);
      const s = escenas.find((x) => x.el === en.target);
      s.bajar().then(() => s.mover());
    }), { rootMargin: "900px 0px" });
    const empezar = () => escenas.forEach((s) => { vista.observe(s.el); cerca.observe(s.el); });
    document.readyState === "complete" ? empezar() : addEventListener("load", empezar);
    const alMover = () => activas.forEach((s) => s.mover());
    addEventListener("scroll", alMover, { passive: true });
    addEventListener("resize", alMover);
  }

  /* ---------- Elegir la pieza dañada ---------- */
  const taller = escenas.find((s) => s.nombre === "cierre");
  if (taller) {
    // id, botón, falla del cotizador, explicación, "Cotizar ...", punto sobre la imagen
    const PIEZAS = [
      ["pantalla", "Pantalla", "Pantalla", "Vidrio roto, manchas o táctil que no responde. Cambiamos solo lo que está dañado.", "pantalla", 27, 62],
      ["bateria", "Batería", "Batería", "Se descarga rápido, se apaga solo o está inflada. Si está inflada, no lo cargues.", "batería", 48, 56],
      ["camara", "Cámara", "Cámara", "Fotos borrosas, lente roto o cámara que no abre.", "cámara", 49.5, 21],
      ["puerto", "Carga", "Puerto de carga", "No carga, carga lento o hay que mover el cable. A veces basta con limpiarlo.", "puerto de carga", 49, 87],
      ["placa", "Placa", "Placa o software", "No enciende, se reinicia o se mojó. Revisamos la placa antes de darte un precio.", "revisión de placa", 58, 40],
      ["tapa", "Tapa", "Tapa trasera", "Vidrio trasero quebrado o tapa despegada.", "tapa trasera", 84, 30],
    ];
    const PASOS = 5, botones = $("#piezas"), puntos = $("#puntos"), texto = $("#pieza"), guardadas = {};
    let elegida = "", turno = 0;
    botones.innerHTML = PIEZAS.map(([id, n]) => `<button type="button" aria-pressed="false" data-pieza="${id}">${n}</button>`).join("");
    puntos.innerHTML = PIEZAS.map(([id, , , , , x, y]) => `<button type="button" tabindex="-1" data-pieza="${id}" style="left:${x}%;top:${y}%"></button>`).join("");
    const pieza = (id) => (guardadas[id] ??= Promise.all(Array.from({ length: PASOS }, (_, i) => cargar(`${id}-${i}`).catch(() => null))));
    const pausa = (ms) => new Promise((si) => setTimeout(si, ms));
    const elegir = async (id) => {
      const [, , falla, dice, cotiza] = PIEZAS.find(([x]) => x === id), t = ++turno, antes = elegida;
      elegida = id;
      taller.el.classList.add("con-pieza");
      $$("[data-pieza]", taller.el).forEach((b) => b.setAttribute("aria-pressed", b.dataset.pieza === id));
      texto.innerHTML = `<p>${dice}</p><a href="${raiz}reparaciones.html?falla=${encodeURIComponent(falla)}#cotizador" class="boton">Cotizar ${cotiza}</a>`;
      const [nueva, vieja] = await Promise.all([pieza(id), antes && antes !== id ? pieza(antes) : [], taller.cuadros[taller.n - 1] || cargar(`cierre-${dos(taller.n - 1)}`).then((i) => (taller.cuadros[taller.n - 1] = i), () => {})]);
      if (t !== turno) return;
      taller.libre = false;
      // Guarda la pieza anterior, y luego saca la nueva
      for (const c of quieto ? nueva.slice(-1) : [...vieja.slice(0, -1).reverse(), taller.cuadros[taller.n - 1], ...nueva]) {
        if (!c) continue;
        taller.poner(c);
        await pausa(quieto ? 0 : 48);
        if (t !== turno) return;
      }
    };
    taller.el.addEventListener("click", (e) => { const b = e.target.closest("button[data-pieza]"); if (b) elegir(b.dataset.pieza); });
    taller.el.addEventListener("pointerover", (e) => { const b = e.target.closest("button[data-pieza]"); if (b) pieza(b.dataset.pieza); });
    // Si se sale de la escena, al volver el celular se desarma otra vez
    new IntersectionObserver(([en]) => {
      if (en.isIntersecting || !elegida || quieto) return;
      turno++; elegida = ""; taller.libre = true; taller.dibujado = -1;
      taller.el.classList.remove("con-pieza");
      $$("[data-pieza]", taller.el).forEach((b) => b.setAttribute("aria-pressed", "false"));
    }).observe(taller.el);
  }
}
