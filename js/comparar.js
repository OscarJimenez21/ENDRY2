/* Comparador: dos o tres equipos lado a lado. Los elegidos quedan en la dirección para compartirla. */
{
  const caja = $("#comparador"), TOPE = matchMedia("(max-width: 700px)").matches ? 2 : 3;
  const TIPO = { celular: "Celulares", tablet: "Tablets", reloj: "Relojes", audifono: "Audífonos", patineta: "Patinetas" };
  const numero = (t) => { const m = String(t).match(/\d[\d.]*(?:,\d+)?/); return m ? +m[0].replace(/\.(?=\d{3})/g, "").replace(",", ".") : NaN; };
  // Datos donde se puede decir quién gana: 1 si es mejor más, -1 si es mejor menos
  const GANA = { "Batería/Capacidad": 1, "Batería/Carga rápida": 1, "Batería/Carga inalámbrica": 1, "Batería/Reproducción de video": 1, "Batería/Con una carga": 1, "Batería/Con el estuche": 1, "Batería/Uso normal": 1, "Pantalla/Frecuencia": 1, "Pantalla/Brillo": 1, "Diseño/Peso": -1, "Rendimiento/Velocidad máxima": 1, "Rendimiento/Autonomía": 1, "Rendimiento/Motor": 1, "Uso/Carga máxima": 1 };
  const CIFRA = /^(?:Hasta )?[\d.,]+ (?:mAh|W|horas|Hz|nits|g|kg|km|km\/h)\b/;
  let D, elegidos = [];

  const guardar = () => history.replaceState(null, "", elegidos.length ? `?equipos=${elegidos.join(",")}` : location.pathname);
  const lista = (i) => {
    const tipo = elegidos.length && D[elegidos[0]].t, porMarca = {};
    for (const [id, p] of Object.entries(D)) if ((!tipo || !i || p.t === tipo) && (id === elegidos[i] || !elegidos.includes(id))) (porMarca[tipo && i ? p.m : `${TIPO[p.t]}: ${p.m}`] ??= []).push([id, p.n]);
    return `<select data-lugar="${i}" aria-label="Equipo ${i + 1}"><option value="">${i < 2 ? "Escoge uno" : "Agrega otro"}</option>${Object.entries(porMarca).map(([m, l]) => `<optgroup label="${seguro(m)}">${l.map(([id, n]) => `<option value="${id}"${id === elegidos[i] ? " selected" : ""}>${seguro(n)}</option>`).join("")}</optgroup>`).join("")}</select>`;
  };
  const pintar = () => {
    const P = elegidos.map((id) => D[id]), n = Math.min(TOPE, Math.max(2, elegidos.length + 1));
    const columna = (i) => {
      const p = P[i];
      return `<div class="comparar__equipo">${lista(i)}${p ? `<a href="producto/${elegidos[i]}.html"><img src="${p.f}" alt="" width="500" height="500"><strong>${seguro(p.n)}</strong></a><span class="precio">Desde ${pesos(p.p)}</span><button type="button" class="enlace" data-quitar="${i}" aria-label="Quitar ${seguro(p.n)}">Quitar</button>` : ""}</div>`;
    };
    let tabla = "";
    if (P.length > 1) {
      const grupos = {};
      for (const p of P) for (const [g, l] of Object.entries(p.g)) for (const k of Object.keys(l)) (grupos[g] ??= new Set()).add(k);
      const minimo = Math.min(...P.map((p) => p.p)), iguales = P.every((p) => p.p === minimo);
      const fila = (k, celdas) => `<div class="comparar__fila" role="row"><span role="rowheader">${k}</span>${celdas}</div>`;
      const cabeza = `<div class="oculto" role="row"><span role="columnheader">Dato</span>${P.map((p) => `<span role="columnheader">${seguro(p.n)}</span>`).join("")}</div>`;
      tabla = `<div class="comparar__tabla" style="--n:${n}"><h2>Precio</h2><div role="table" aria-label="Precio">${cabeza}${fila("Desde", P.map((p) => `<span role="cell"${!iguales && p.p === minimo ? ' class="gana"' : ""}>${pesos(p.p)}</span>`).join(""))}</div>${Object.entries(grupos).map(([g, ks]) => `<h2>${g}</h2><div role="table" aria-label="${g}">${cabeza}${[...ks].map((k) => {
        const v = P.map((p) => p.g[g]?.[k] ?? ""), s = GANA[`${g}/${k}`], c = v.map((x) => (s && CIFRA.test(x) ? numero(x) : NaN)), claro = s && c.every((x) => x > 0) && new Set(c).size > 1, mejor = claro && (s > 0 ? Math.max(...c) : Math.min(...c));
        return fila(k, v.map((x, i) => `<span role="cell"${claro && c[i] === mejor ? ' class="gana"' : x ? "" : ' class="vacia"'}>${seguro(x || "Sin dato")}</span>`).join(""));
      }).join("")}</div>`).join("")}</div>`;
    }
    caja.innerHTML = `<div class="comparar__equipos" style="--n:${n}">${Array.from({ length: n }, (_, i) => columna(i)).join("")}</div>${tabla}`;
  };
  caja.addEventListener("change", (e) => {
    const i = +e.target.dataset.lugar, id = e.target.value;
    if (id) elegidos[i] = id; else elegidos.splice(i, 1);
    // Solo se comparan equipos del mismo tipo
    elegidos = elegidos.filter((x) => x && D[x].t === D[elegidos[0]].t);
    guardar(); pintar(); $(`[data-lugar="${Math.min(i, elegidos.length)}"]`, caja)?.focus({ preventScroll: true });
  });
  caja.addEventListener("click", (e) => {
    const b = e.target.closest("[data-quitar]");
    if (b) { elegidos.splice(+b.dataset.quitar, 1); guardar(); pintar(); }
  });
  fetch("comparar.json").then((r) => r.json()).then((d) => {
    D = d;
    elegidos = [...new Set((new URLSearchParams(location.search).get("equipos") || "").split(","))].filter((x) => D[x]).slice(0, TOPE);
    elegidos = elegidos.filter((x) => D[x].t === D[elegidos[0]].t);
    if (!elegidos.length) elegidos = ["iphone-17", "galaxy-s26"].filter((x) => D[x]); // un ejemplo para empezar
    pintar();
  }).catch(() => { caja.innerHTML = '<p>No se pudo cargar el comparador. Revisa tu conexión y vuelve a abrir la página.</p>'; });
}
