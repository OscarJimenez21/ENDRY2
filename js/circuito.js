/* Los circuitos del logo, vivos: rutas a 45 grados por las que viaja la luz hasta el emblema.
   En la portada salen del logo; en el pie son solo fondo. */
{
  const azar = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;

  class Circuito {
    constructor(caja) {
      this.caja = caja;
      this.lienzo = $(".circuito", caja);
      this.g = this.lienzo.getContext("2d");
      this.fondo = document.createElement("canvas");
      this.portada = caja.dataset.circuito === "portada";
      this.pulsos = [];
      this.raton = null;
      this.medir();
      new ResizeObserver(() => this.medir()).observe(caja);
      if (quieto) return;
      new IntersectionObserver(([en]) => { this.visible = en.isIntersecting; if (this.visible) this.andar(); }).observe(caja);
      if (this.portada && matchMedia("(hover: hover)").matches) {
        caja.addEventListener("pointermove", (e) => { const r = caja.getBoundingClientRect(); this.raton = [e.clientX - r.left, e.clientY - r.top]; });
        caja.addEventListener("pointerleave", () => (this.raton = null));
      }
    }
    medir() {
      const w = this.caja.clientWidth, h = this.caja.clientHeight;
      if (w === this.w && Math.abs(h - this.h) < 90 && this.h) return; // la barra del navegador móvil cambia el alto
      this.w = w; this.h = h;
      this.d = Math.min(2, devicePixelRatio || 1);
      for (const c of [this.lienzo, this.fondo]) { c.width = w * this.d; c.height = h * this.d; }
      this.lienzo.style.height = `${h}px`;
      this.trazar();
      this.dibujarFondo();
      this.pintar(0);
    }
    trazar() {
      const { w, h } = this, r = azar(41), rutas = [], chico = w < 700;
      let cx = w / 2, cy = h * .4, medio = w * .16, alto = h * .3;
      const logo = this.portada && $("#emblema", this.caja);
      if (logo) {
        const a = this.caja.getBoundingClientRect(), b = logo.getBoundingClientRect();
        cx = b.left - a.left + b.width / 2; cy = b.top - a.top + b.height * .5; medio = b.width * .4; alto = b.height * .62;
      }
      const n = this.portada ? (chico ? 9 : 17) : (chico ? 5 : 9), paso = chico ? 9 : 13;
      for (const lado of [-1, 1]) for (let i = 0; i < n; i++) {
        const k = n > 1 ? i / (n - 1) * 2 - 1 : 0;               // -1 arriba, 1 abajo
        let x = this.portada ? cx + lado * medio * (1 - Math.abs(k) * .32) : (lado < 0 ? w * .3 * r() : w - w * .3 * r()), y = this.portada ? cy + k * alto * .72 : h * (i + .5) / n;
        const p = [[x, y]], borde = lado < 0 ? -20 : w + 20, tramos = 2 + Math.floor(r() * 3), ancho = Math.abs(borde - x);
        const sale = r() < .62;                                   // llega al borde o termina en un punto
        for (let t = 0; t < tramos; t++) {
          x += lado * (ancho / tramos) * (.3 + r() * .5); p.push([x, y]);
          const q = paso * (1 + Math.floor(r() * (chico ? 5 : 7))) * (Math.abs(k) < .12 ? (r() < .5 ? -1 : 1) : Math.sign(k));
          x += lado * Math.abs(q); y += q; p.push([x, y]);
        }
        if (sale) p.push([borde, y]); else p.push([x + lado * ancho * .06, y]);
        const largos = [0];
        for (let j = 1; j < p.length; j++) largos.push(largos[j - 1] + Math.hypot(p[j][0] - p[j - 1][0], p[j][1] - p[j - 1][1]));
        rutas.push({ p, largos, total: largos.at(-1), sale, a: .22 + r() * .34, g: r() < .25 ? 1.8 : 1.1 });
      }
      this.rutas = rutas; this.pulsos = []; this.azar = r; this.cx = cx; this.cy = cy; this.radio = medio;
    }
    dibujarFondo() {
      const g = this.fondo.getContext("2d");
      g.setTransform(this.d, 0, 0, this.d, 0, 0);
      g.clearRect(0, 0, this.w, this.h);
      g.lineJoin = "round";
      for (const { p, sale, a, g: grueso } of this.rutas) {
        g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        g.strokeStyle = `rgb(38 118 255 / ${a})`; g.lineWidth = grueso; g.stroke();
        if (!sale) { const [x, y] = p.at(-1); g.fillStyle = `rgb(110 175 255 / ${a + .35})`; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); g.strokeStyle = `rgb(70 145 255 / ${a * .8})`; g.lineWidth = 1; g.beginPath(); g.arc(x, y, 6.5, 0, 7); g.stroke(); }
      }
    }
    tramo(g, { p, largos }, a, b) { // la parte de la ruta entre las distancias a y b
      g.beginPath();
      let dentro = false;
      for (let i = 1; i < p.length; i++) {
        const l0 = largos[i - 1], l1 = largos[i];
        if (l1 < a || l0 > b) continue;
        const en = (l) => { const t = (l - l0) / (l1 - l0 || 1); return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t]; };
        if (!dentro) { g.moveTo(...en(Math.max(a, l0))); dentro = true; }
        g.lineTo(...en(Math.min(b, l1)));
      }
    }
    punto({ p, largos }, l) {
      for (let i = 1; i < p.length; i++) if (l <= largos[i]) { const t = (l - largos[i - 1]) / (largos[i] - largos[i - 1] || 1); return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t]; }
      return p.at(-1);
    }
    pintar(dt) {
      const g = this.g;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, this.lienzo.width, this.lienzo.height);
      g.drawImage(this.fondo, 0, 0);
      g.setTransform(this.d, 0, 0, this.d, 0, 0);
      g.lineCap = "round";
      // Cerca del mouse los caminos se encienden
      if (this.raton) for (const r of this.rutas) for (let l = 0; l < r.total; l += 26) {
        const [x, y] = this.punto(r, l), c = 1 - Math.hypot(x - this.raton[0], y - this.raton[1]) / 190;
        if (c > 0) { this.tramo(g, r, l - 13, l + 13); g.strokeStyle = `rgb(120 185 255 / ${c * .85})`; g.lineWidth = r.g + .4; g.stroke(); }
      }
      const max = this.portada ? (this.w < 700 ? 6 : 11) : 4;
      if (this.pulsos.length < max && this.azar() < dt * 5) { const r = this.rutas[Math.floor(this.azar() * this.rutas.length)]; if (!this.pulsos.some((q) => q.r === r)) this.pulsos.push({ r, l: r.total, v: 130 + this.azar() * 170, c: 50 + this.azar() * 80 }); }
      this.pulsos = this.pulsos.filter((q) => (q.l -= q.v * dt) > -q.c);
      for (const { r, l, c } of this.pulsos) {
        for (let k = 0; k < 6; k++) { this.tramo(g, r, Math.max(0, l + c * k / 6), Math.min(r.total, l + c * (k + 1) / 6)); g.strokeStyle = `rgb(150 205 255 / ${.95 * (1 - k / 6) ** 1.6})`; g.lineWidth = r.g + .9; g.stroke(); }
        if (l > 0) { const [x, y] = this.punto(r, l), h = g.createRadialGradient(x, y, 0, x, y, 13); h.addColorStop(0, "rgb(190 225 255 / .9)"); h.addColorStop(.25, "rgb(70 150 255 / .45)"); h.addColorStop(1, "rgb(30 110 255 / 0)"); g.fillStyle = h; g.fillRect(x - 13, y - 13, 26, 26); }
      }
    }
    andar() {
      if (this.andando) return;
      this.andando = true;
      let antes = performance.now();
      const paso = (ahora) => {
        if (!this.visible) { this.andando = false; return; }
        this.pintar(Math.min(.05, (ahora - antes) / 1000));
        antes = ahora;
        requestAnimationFrame(paso);
      };
      requestAnimationFrame(paso);
    }
  }
  $$("[data-circuito]").forEach((c) => new Circuito(c));

  /* ---------- Letras que se ensanchan al pasar por el centro de la pantalla ---------- */
  const letras = $$(".rotulos__texto");
  if (letras.length && !quieto) {
    let pide = false;
    const medir = () => {
      pide = false;
      for (const t of letras) {
        const r = t.parentElement.getBoundingClientRect();
        if (r.bottom < -100 || r.top > innerHeight + 100) continue;
        const c = Math.max(0, 1 - Math.abs(r.top + r.height / 2 - innerHeight * .52) / (innerHeight * .5));
        t.style.fontStretch = `${(62 + 63 * c * c * (3 - 2 * c)).toFixed(1)}%`;
      }
    };
    const pedir = () => { if (!pide) { pide = true; requestAnimationFrame(medir); } };
    addEventListener("scroll", pedir, { passive: true });
    addEventListener("resize", pedir);
    medir();
  }
}
