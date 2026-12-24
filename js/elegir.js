/* Asistente para elegir celular: cuatro preguntas sobre los datos de la ficha técnica */
{
  const paso = $("#elegirPaso"), muro = $("#elegirMuro"), avance = $$("#elegirAvance i");
  const num = (t) => { const m = String(t ?? "").match(/\d[\d.]*(?:,\d+)?/); return m ? +m[0].replace(/\.(?=\d{3})/g, "").replace(",", ".") : 0; };
  const todosMP = (t) => [...String(t ?? "").matchAll(/([\d,]+) MP/g)].map((m) => +m[1].replace(",", "."));
  const miles = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ".");
  // Qué tan rápido es el procesador, de 1 a 10, por familia
  const FUERZA = [[/A20|8 Elite/, 10], [/A19|Dimensity 9500/, 9.3], [/A18|Dimensity 8[45]00/, 8.3], [/A16/, 7.8], [/7s Gen [34]|Dimensity 7[34]\d\d|6 Gen 5/, 6], [/Dimensity 7[01]\d\d|7s Gen 2|6s? Gen 4|T9300/, 5], [/4 Gen 4|Dimensity 6\d\d\d/, 4.2], [/Helio G200|Helio G9\d|Helio G100|685|6s 4G|T7280/, 3.5], [/Helio G8\d|T7\d\d\d|T61\d/, 2.4]];
  const datos = (p) => {
    const g = p.g, c = g.Cámaras ?? {}, mp = todosMP(c.Principal), pr = g.Rendimiento?.Procesador ?? "", nucleos = num(g.Rendimiento?.Velocidad);
    return { mp: Math.max(0, ...mp), lentes: mp.filter((x) => x >= 5).length, ois: /^Sí/.test(c["Estabilizador óptico"]), k4: /[48]K/.test(c.Video), frontal: Math.max(0, ...todosMP(c.Frontal)), mah: /mAh/.test(g.Batería?.Capacidad) ? num(g.Batería.Capacidad) : 0, horas: num(g.Batería?.["Reproducción de video"]), carga: +(String(g.Batería?.["Carga rápida"] ?? "").match(/^Hasta (\d+) W/)?.[1] ?? 0), hz: num(g.Pantalla?.Frecuencia) || 60, fuerza: FUERZA.find(([r]) => r.test(pr))?.[1] ?? (nucleos >= 4 ? 9.3 : nucleos >= 3 ? 7.5 : nucleos >= 2.7 ? 5.5 : nucleos >= 2.3 ? 4 : 2.8), pulgadas: num(g.Pantalla?.Tamaño), ip: Math.max(0, ...[...String(g.Diseño?.Resistencia ?? "").matchAll(/IP(\d\d)/g)].map((m) => +m[1])), resistente: /MIL-STD/.test(g.Diseño?.Resistencia), ram: num(String(g.Rendimiento?.["Memoria RAM"] ?? "").split(" o ").at(-1)), gorilla: g.Pantalla?.Protección };
  };
  const topar = (x, m) => Math.min(1, x / m);
  // Puntaje de 0 a 1 en cada uso y la frase que lo explica
  const USOS = {
    fotos: ["Tomar fotos y videos", '<path d="M4 8h3.2l1.6-2.5h6.4L16.8 8H20a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 20 19H4a1.5 1.5 0 0 1-1.5-1.5v-8A1.5 1.5 0 0 1 4 8Z"/><circle cx="12" cy="13" r="3.4"/>',
      (d) => topar(d.mp, 200) * .25 + topar(d.lentes, 3) * .25 + d.ois * .2 + d.k4 * .1 + topar(d.frontal, 32) * .08 + topar(d.fuerza, 10) * .12,
      (d) => [d.mp && `Cámara principal de ${d.mp} MP${d.lentes > 1 ? ` y ${d.lentes} lentes útiles` : ""}`, d.ois && "Estabilizador óptico: fotos y videos menos movidos", d.k4 && "Graba en 4K o más"]],
    bateria: ["Que la batería dure", '<rect x="2.5" y="7" width="16.5" height="10" rx="2.4"/><path d="M21.7 10.5v3M6 10.2v3.6M9.5 10.2v3.6"/>',
      (d) => Math.max(topar(d.mah, 8300), topar(d.horas, 43)) * .75 + topar(d.carga, 90) * .25,
      (d) => [d.mah && `Batería de ${miles(d.mah)} mAh`, d.horas && `Hasta ${d.horas} horas de video`, d.carga >= 30 && `Carga rápida de ${d.carga} W`]],
    juegos: ["Jugar y que vuele", '<rect x="2.5" y="7" width="19" height="11" rx="5.5"/><path d="M7.5 10.5v4M5.5 12.5h4M15.5 11.4v.1M18 13.6v.1"/>',
      (d) => topar(d.fuerza, 10) * .62 + topar(d.hz, 144) * .18 + topar(d.ram, 12) * .12 + topar(d.mah, 7000) * .08,
      (d, p) => [p.g.Rendimiento?.Procesador && !/núcleos/.test(p.g.Rendimiento.Procesador) ? `Procesador ${p.g.Rendimiento.Procesador}` : d.fuerza >= 7 && "De los más rápidos de la tienda", d.hz > 60 && `Pantalla de ${d.hz} Hz, se mueve más suave`, d.ram >= 8 && `${d.ram} GB de RAM`]],
    aguante: ["Que aguante golpes y agua", '<path d="M12 3 5 5.8v5.4c0 4.4 2.9 7.8 7 9.8 4.1-2 7-5.4 7-9.8V5.8L12 3Z"/><path d="m9 11.8 2.2 2.2 4-4.2"/>',
      (d) => (d.resistente ? .55 : 0) + topar(Math.max(0, d.ip - 50), 19) * .35 + (/Gorilla|Ceramic/.test(d.gorilla) ? .1 : 0),
      (d) => [d.resistente && "Hecho para trabajo pesado, con certificación militar", d.ip >= 64 && `Protección IP${d.ip} contra polvo y agua`, /Gorilla|Ceramic/.test(d.gorilla) && `Vidrio ${d.gorilla}`]],
    basico: ["Chats, llamadas y redes", '<path d="M4 5.5h16a1.5 1.5 0 0 1 1.5 1.5v8.5A1.5 1.5 0 0 1 20 17h-7l-4.5 3.5V17H4a1.5 1.5 0 0 1-1.5-1.5V7A1.5 1.5 0 0 1 4 5.5Z"/><path d="M8 11.2h.1M12 11.2h.1M16 11.2h.1"/>',
      (d, p) => (1 - topar(p.p, 2500000)) * .5 + topar(d.mah, 6500) * .3 + topar(d.fuerza, 5) * .2,
      (d) => [d.mah && `Batería de ${miles(d.mah)} mAh`, d.pulgadas && `Pantalla de ${String(d.pulgadas).replace(".", ",")} pulgadas`, d.hz >= 90 && `Pantalla fluida, de ${d.hz} Hz`]],
  };
  const PRECIOS = [["Hasta $ 500.000", 0, 5e5], ["De $ 500.000 a $ 1.000.000", 5e5, 1e6], ["De 1 a 2 millones", 1e6, 2e6], ["De 2 a 4 millones", 2e6, 4e6], ["Más de 4 millones", 4e6, 1e9]];
  const icono = (d) => `<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  let L = [], n = 0, pronto = null; // pronto: lo que tocó antes de que llegaran los datos
  const R = { precio: null, uso: "", talla: null, marca: null };
  const pasa = (x, hasta = 4) => (hasta < 1 || !R.precio || (x.p.p > R.precio[0] && x.p.p <= R.precio[1])) && (hasta < 3 || !R.talla || (R.talla === "chico" ? x.d.pulgadas <= 6.6 : x.d.pulgadas > 6.6)) && (hasta < 4 || !R.marca || x.p.m === R.marca);

  const pintarMuro = (elegidos) => {
    const vivos = L.filter((x) => pasa(x, n));
    // Al elegir el uso, se apaga la mitad con menos puntaje
    const orden = R.uso && n >= 2 ? [...vivos].sort((a, b) => b.s - a.s) : vivos, quedan = new Set(elegidos ?? (R.uso && n >= 2 ? orden.slice(0, Math.max(8, Math.ceil(orden.length / 2))) : orden));
    L.forEach((x) => x.img.classList.toggle("fuera", !quedan.has(x)));
    return quedan.size;
  };
  const opciones = (l, clase = "") => `<div class="elegir__opciones ${clase}">${l.map(([t, v, extra]) => `<button type="button" data-v="${seguro(String(v))}">${extra ?? ""}<span>${t}</span></button>`).join("")}</div>`;
  const PASOS = [
    () => ["¿Cuánto quieres gastar?", opciones(PRECIOS.map(([t, a, b], i) => [t, i, `<b>${L.filter((x) => x.p.p > a && x.p.p <= b).length}</b>`]), "lista"), (v) => { R.precio = PRECIOS[v].slice(1); }],
    () => ["¿Para qué lo vas a usar más?", opciones(Object.entries(USOS).map(([k, [t, i]]) => [t, k, icono(i)])), (v) => { R.uso = v; L.forEach((x) => (x.s = USOS[v][2](x.d, x.p))); }],
    () => { const c = L.filter((x) => pasa(x, 2)), chicos = c.filter((x) => x.d.pulgadas <= 6.6).length; return ["¿De qué tamaño?", opciones([...(chicos ? [["Que quepa en el bolsillo", "chico", '<i class="talla talla--chica"></i>']] : []), ["Con pantalla grande", "grande", '<i class="talla"></i>'], ["Me da igual", "", '<i class="talla talla--igual"></i>']]), (v) => { R.talla = v || null; }]; },
    () => { const m = {}; L.filter((x) => pasa(x, 3)).forEach((x) => (m[x.p.m] = (m[x.p.m] || 0) + 1)); return ["¿Prefieres alguna marca?", opciones([["Me da igual", ""], ...Object.keys(m).sort((a, b) => m[b] - m[a]).map((k) => [seguro(k), k])], "chicas"), (v) => { R.marca = v || null; }]; },
  ];
  const mostrar = (foco = true) => {
    avance.forEach((a, i) => a.classList.toggle("lleno", i < n));
    if (n < PASOS.length) {
      const [t, html] = PASOS[n](); const quedan = pintarMuro();
      paso.innerHTML = `<h2 tabindex="-1">${t}</h2><p class="elegir__quedan">${n ? `Quedan ${quedan} ${quedan === 1 ? "celular" : "celulares"}` : `Empezamos con ${L.length} celulares`}</p>${html}${n ? '<button type="button" class="enlace" data-atras>Volver a la pregunta anterior</button>' : ""}`;
    } else {
      const top = L.filter((x) => pasa(x)).sort((a, b) => b.s - a.s).slice(0, 3); pintarMuro(top);
      paso.innerHTML = top.length ? `<h2 tabindex="-1">${top.length > 1 ? "Estos son los tuyos" : "Este es el tuyo"}</h2><ol class="elegir__top">${top.map((x, i) => `<li><a href="producto/${x.id}.html"><img src="${x.p.f}" alt="" width="500" height="500"><div><strong>${seguro(x.p.n)}</strong><span class="precio">Desde ${pesos(x.p.p)}</span><ul>${USOS[R.uso][3](x.d, x.p).filter(Boolean).slice(0, 3).map((r) => `<li>${seguro(r)}</li>`).join("")}</ul></div></a></li>`).join("")}</ol><div class="elegir__fin">${top.length > 1 ? `<a class="boton" href="comparar.html?equipos=${top.map((x) => x.id).join(",")}">Compararlos lado a lado</a>` : ""}<button type="button" class="boton boton--linea" data-reinicio>Empezar de nuevo</button></div>` : `<h2 tabindex="-1">Con todo eso no tenemos uno</h2><p class="elegir__quedan">Cambia la última respuesta y te mostramos lo más cercano.</p><button type="button" class="boton" data-atras>Cambiar la respuesta</button>`;
    }
    if (!quieto && (n || foco)) paso.animate([{ opacity: 0, transform: "translateY(18px)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: "cubic-bezier(.22,.8,.24,1)" });
    if (foco) $("h2", paso).focus({ preventScroll: true });
    if (foco && $("#elegir").getBoundingClientRect().top < 0) scrollTo({ top: 0, behavior: quieto ? "auto" : "smooth" });
  };
  paso.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (!L.length) { pronto = b.dataset.v ?? null; b.setAttribute("aria-busy", true); return; }
    if ("atras" in b.dataset) { n = Math.max(0, n - 1); if (n === 3) R.marca = null; if (n <= 2) R.talla = null; if (n <= 1) R.uso = ""; if (!n) R.precio = null; return mostrar(); }
    if ("reinicio" in b.dataset) { n = 0; Object.assign(R, { precio: null, uso: "", talla: null, marca: null }); return mostrar(); }
    if (b.dataset.v !== undefined) { PASOS[n]()[2](b.dataset.v); n++; mostrar(); }
  });
  fetch("comparar.json").then((r) => r.json()).then((d) => {
    L = Object.entries(d).filter(([, p]) => p.t === "celular" && !/^(nokia|alcatel)/i.test(p.n)).map(([id, p]) => ({ id, p, d: datos(p), s: 0 }));
    L.forEach((x) => { x.img = Object.assign(document.createElement("img"), { src: x.p.f, alt: "", width: 500, height: 500, loading: "lazy" }); });
    muro.append(...L.map((x) => x.img)); mostrar(false);
    if (pronto !== null) $(`[data-v="${pronto}"]`, paso)?.click();
  }).catch(() => { paso.innerHTML = '<p>No se pudo cargar. Revisa tu conexión o <a href="tienda.html?tipo=celulares">mira todos los celulares</a>.</p>'; });
}
