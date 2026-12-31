/* Herramientas de las guías de compra */
{
  const entra = (e) => { if (!quieto) e.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 280, easing: "ease-out" }); };

  /* eSIM o SIM física */
  const cernir = $("[data-cernir]");
  if (cernir) cernir.addEventListener("change", () => {
    const v = (n) => $(`input[name="${n}"]:checked`, cernir)?.value, op = v("op"), cambia = v("cambia"), p = $(".cernir__dice", cernir);
    if (!op || !cambia) return;
    p.textContent = op === "no" ? "Ve por SIM física, o pregúntale primero a tu operador si activa eSIM." : cambia === "si" ? "Te conviene SIM física, o uno que reciba las dos." : "Cualquiera te sirve. Eso sí: confirma con tu operador que tu plan permite eSIM.";
    p.classList.add("si"); entra(p);
  });

  /* IMEI: el último dígito comprueba a los demás (cuenta de Luhn) */
  const imei = $("[data-imei]");
  if (imei) {
    const campo = $("input", imei), p = $("p", imei), a = $("a", imei);
    campo.addEventListener("input", () => {
      const n = campo.value.replace(/\D/g, ""), suma = [...n].reduce((s, d, i) => { const x = i % 2 ? d * 2 : +d; return s + (x > 9 ? x - 9 : x); }, 0), bien = n.length === 15 && suma % 10 === 0 && !/^(\d)\1+$/.test(n);
      p.textContent = !n ? "Marca *#06# y aparece en la pantalla." : n.length < 15 ? `Van ${n.length} de 15 números.` : n.length > 15 ? "Son más de 15 números. Si tu celular muestra 17, escribe solo los primeros 15." : bien ? "Está bien escrito. Ahora mira si está reportado." : "No cuadra. Revisa que no falte ni sobre un número. Si lo copiaste bien, desconfía de ese equipo.";
      p.className = bien ? "si" : n.length >= 15 ? "falta" : ""; a.hidden = !bien;
    });
  }

  /* Qué aguanta cada IP */
  const ip = $("[data-ip]");
  if (ip) {
    // Desde qué segundo número se aguanta cada cosa; "solo": aparte, porque el 9 es otra prueba
    const COSAS = [["Polvo en el bolsillo", (a) => a >= 5], ["Arena y polvo fino", (a) => a >= 6], ["Lluvia y salpicaduras", (a, b) => b >= 4], ["Una caída al lavaplatos", (a, b) => b === 7 || b === 8], ["Más de 1 metro bajo el agua", (a, b) => b === 8], ["Chorro caliente a presión", (a, b) => b === 9], ["Mar, jabón o cloro", () => false]];
    const ver = (v) => {
      const [a, b] = [...v].map(Number);
      $$("button", ip).forEach((x) => x.setAttribute("aria-pressed", x.dataset.v === v));
      $("ul", ip).innerHTML = COSAS.map(([t, si]) => `<li class="${si(a, b) ? "si" : "no"}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${si(a, b) ? "m5 12.5 4.5 4.5L19 7" : "M7 7l10 10M17 7 7 17"}"/></svg><span>${t}<span class="oculto">: ${si(a, b) ? "sí" : "no"}</span></span></li>`).join("");
    };
    ip.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) ver(b.dataset.v); });
    ver("68");
  }

  /* Cuánta memoria */
  const memoria = $("[data-memoria]");
  if (memoria) {
    const barras = $$(".memoria__barra i", memoria), dice = $(".memoria__dice", memoria);
    const ver = () => {
      const v = {}; $$("input", memoria).forEach((x) => { v[x.dataset.k] = +x.value; $("output", x.parentElement).textContent = x.value; x.style.setProperty("--lleno", `${(x.value - x.min) / (x.max - x.min) * 100}%`); });
      const fotos = v.fotos * 365 * v.anios * 3 / 1000, video = v.video * 52 * v.anios * .1, fijo = 50, total = fijo + fotos + video;
      const cabe = [64, 128, 256, 512, 1024].find((g) => total <= g * .92);
      [fijo, fotos, video].forEach((x, i) => (barras[i].style.flexGrow = Math.max(x, .01)));
      dice.innerHTML = `<strong>${cabe ? (cabe === 1024 ? "1 TB" : `${cabe} GB`) : "1 TB y una copia"}</strong> Vas a usar cerca de ${Math.round(total)} GB: ${Math.round(fotos)} en fotos y ${Math.round(video)} en video.`;
    };
    memoria.addEventListener("input", ver); ver();
  }

  /* Qué cargador le sirve */
  const cargo = $("[data-cargo]");
  if (cargo) {
    const s = $("select", cargo), dice = $(".cargo__dice", cargo);
    fetch(`${raiz}cargas.json`).then((r) => r.json()).then((d) => {
      s.insertAdjacentHTML("beforeend", Object.entries(d.equipos).sort((a, b) => a[1][0].localeCompare(b[1][0], "es", { numeric: true })).map(([k, x]) => `<option value="${k}">${seguro(x[0])}</option>`).join(""));
      s.addEventListener("change", () => {
        const x = d.equipos[s.value]; if (!x) { dice.innerHTML = ""; return; }
        const c = masBarato.get(x[2]);
        dice.innerHTML = `<p><strong>${seguro(x[1])}</strong></p>${c ? `<a class="cargo__uno" href="${raiz}producto/${seguro(x[2])}.html"><img src="${raiz}${seguro(c.foto)}" alt="" width="84" height="84"><span><strong>${seguro(c.nombre)}</strong><span class="precio">${pesos(c.precio)}</span></span></a>` : ""}${x[3] ? `<p>${seguro(x[3])}</p>` : ""}`;
        entra(dice);
      });
    }).catch(() => { dice.textContent = "No se pudo cargar la lista. Revisa tu conexión."; });
  }
}
