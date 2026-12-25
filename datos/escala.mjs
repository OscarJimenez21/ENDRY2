// Dibujos a escala con los datos de la ficha técnica: medidas en milímetros, lentes y el lugar que ocupa entre los de la tienda.
const num = (t) => { const m = String(t ?? "").match(/\d[\d.]*(?:,\d+)?/); return m ? +m[0].replace(/\.(?=\d{3})/g, "").replace(",", ".") : 0; };
const coma = (n) => String(Math.round(n * 10) / 10).replace(".", ",");
const miles = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ".");
const TARJETA = [53.98, 85.6]; // tarjeta de banco, norma ISO 7810

// Alto, ancho y grosor en milímetros. Los plegables traen más de una medida: vale la primera, abierto
export const medidas = (f) => {
  const m = String(f?.Diseño?.Dimensiones ?? "").match(/([\d,]+)\s*×\s*([\d,]+)\s*×\s*([\d,]+)/);
  if (!m) return null;
  const [a, b, c] = m.slice(1).map((x) => +x.replace(",", ".")), o = [a, b, c].sort((x, y) => y - x);
  return o[2] > 30 || o[0] < 80 || o[0] > 330 ? null : { alto: o[0], ancho: o[1], grosor: o[2] };
};
const datos = (f) => ({ bateria: /mAh/.test(f?.Batería?.Capacidad ?? "") ? num(f.Batería.Capacidad) : 0, peso: num(f?.Diseño?.Peso), pantalla: num(f?.Pantalla?.Tamaño), grosor: medidas(f)?.grosor ?? 0 });

const REGLAS = [["bateria", "Batería", (n) => `${miles(n)} mAh`, 1, "Más batería que"], ["pantalla", "Pantalla", (n) => `${String(n).replace(".", ",")} pulgadas`, 1, "Más grande que"], ["peso", "Peso", (n) => `${coma(n)} g`, -1, "Más liviano que"], ["grosor", "Grosor", (n) => `${coma(n)} mm`, -1, "Más delgado que"]];

// Tono oscuro de la sección, sacado del primer color del equipo
export const tono = (hex) => {
  if (!hex) return [218, 60];
  const [r, g, b] = hex.match(/\w\w/g).map((x) => parseInt(x, 16) / 255), a = Math.max(r, g, b), z = Math.min(r, g, b), d = a - z;
  if (d < .055) return [218, 60];
  const h = a === r ? ((g - b) / d) % 6 : a === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [Math.round((h * 60 + 360) % 360), Math.round(Math.min(58, Math.max(26, d / a * 100)))];
};

// Cada raya es un equipo de la tienda; la larga es el de esta página
const enReglas = (R, d, otros, nombre, minimo = 8) => R.map(([k, titulo, di, sentido, frase]) => {
  const l = otros.map((x) => x[k]).filter(Boolean); if (!d[k] || l.length < minimo) return "";
  const s = [...l].sort((a, b) => a - b), corte = l.length > 40 ? .94 : 1, lo = s[Math.floor(s.length * (1 - corte) / 3)], hi = s[Math.ceil(s.length * corte) - 1], x = (n) => Math.min(100, Math.max(0, (n - lo) / (hi - lo || 1) * 100));
  const gana = l.filter((n) => (d[k] - n) * sentido > 0).length, total = l.length - 1;
  return `<li><div class="marca-regla__datos"><h3>${titulo}</h3><strong>${di(d[k])}</strong></div>
      <svg class="marca-regla" viewBox="0 0 1000 44" preserveAspectRatio="none" aria-hidden="true"><path d="${[...new Set(l.map((n) => x(n).toFixed(1)))].map((n) => `M${(n * 9.96 + 2).toFixed(0)} 44v-16`).join("")}"/></svg><i style="--x:${x(d[k]).toFixed(1)}%"></i>
      ${gana >= total * .5 ? `<p>${gana === total ? `${sentido > 0 ? "Nadie le gana" : frase.replace(" que", "")} en la tienda` : `${frase} ${gana} de ${total} ${nombre}`}</p>` : `<p>Entre ${di(s[0]).replace(/^Hasta /, "")} y ${di(s.at(-1)).replace(/^Hasta /, "")} en la tienda</p>`}</li>`;
}).filter(Boolean);

// grupo: los demás equipos del mismo tipo, como [id, ficha]
export const escala = (p, f, grupo, colores, e) => {
  const m = medidas(f), d = datos(f), color = colores?.[0];
  if (!m || p.sinFoto) return "";
  const otros = grupo.map(([id, x]) => [id, datos(x)]), tablet = p.tipo === "tablet", nombre = tablet ? "tablets" : "celulares";
  const reglas = enReglas(REGLAS, d, otros.map(([, x]) => x), nombre);
  if (reglas.length < 2) return "";

  // Frente, canto y una tarjeta de banco, todo en milímetros
  const A = m.ancho, H = m.alto, G = m.grosor, pie = 14, izq = 22, hueco = tablet ? 16 : 13, xc = izq + A + hueco, xt = xc + G + hueco + 4, W = xt + TARJETA[0] + 4, base = H + 6, rad = Math.min(A, H) * (tablet ? .055 : .115), borde = tablet ? 7 : 2.6;
  const cota = (x1, y1, x2, y2, t, tx, ty, giro) => `<path class="cota" d="M${x1} ${y1}L${x2} ${y2}M${x1 === x2 ? `${x1 - 2} ${y1}h4M${x2 - 2} ${y2}h4` : `${x1} ${y1 - 2}v4M${x2} ${y2 - 2}v4`}"/><text x="${tx}" y="${ty}"${giro ? ` transform="rotate(-90 ${tx} ${ty})"` : ""}>${t}</text>`;
  const plano = `<svg class="plano" viewBox="0 0 ${W.toFixed(1)} ${(H + 6 + pie).toFixed(1)}" data-base="${base}" data-izq="${izq}" data-rad="${rad.toFixed(1)}" role="img" aria-label="${e(p.nombre)} mide ${coma(H)} por ${coma(A)} por ${coma(G)} milímetros, dibujado junto a una tarjeta de banco">
    <defs><linearGradient id="luz" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${color ?? "#0b4fd8"}"/><stop offset=".55" stop-color="hsl(${tono(color)[0]} ${tono(color)[1] + 20}% 30%)"/><stop offset="1" stop-color="${colores?.[1] ?? "#2f7bff"}"/></linearGradient></defs>
    <g class="plano__equipo"><rect x="${izq}" y="6" width="${A}" height="${H}" rx="${rad.toFixed(1)}"/><rect class="plano__pantalla" x="${izq + borde}" y="${6 + borde}" width="${A - borde * 2}" height="${H - borde * 2}" rx="${(rad - borde * .7).toFixed(1)}"/>${tablet ? "" : `<circle cx="${izq + A / 2}" cy="${6 + borde + 4}" r="1.6"/>`}</g>
    <g class="plano__otro" id="planoOtro"></g>
    <rect class="plano__canto" x="${xc}" y="6" width="${G}" height="${H}" rx="${(G * .34).toFixed(1)}"/>
    <g class="plano__tarjeta"><rect x="${xt}" y="${(base - TARJETA[1]).toFixed(1)}" width="${TARJETA[0]}" height="${TARJETA[1]}" rx="3.2"/><rect x="${xt + 20}" y="${(base - TARJETA[1] + 9).toFixed(1)}" width="12" height="9" rx="1.6"/><path d="M${xt + 8} ${(base - 14).toFixed(1)}h24M${xt + 8} ${(base - 8).toFixed(1)}h15"/></g>
    ${cota(izq - 8, 6, izq - 8, base, `${coma(H)} mm`, izq - 11, 6 + H / 2, true)}${cota(izq, base + 6, izq + A, base + 6, `${coma(A)} mm`, izq + A / 2, base + 12.5)}<text x="${xc + G / 2}" y="${base + 12.5}">${coma(G)} mm</text><text x="${xt + TARJETA[0] / 2}" y="${base + 12.5}">Tarjeta de banco</text>
  </svg>`;

  const mp = [...String(f.Cámaras?.Principal ?? "").matchAll(/([\d,]+) MP(?: ([a-záéíóú ]+))?/g)].map((x) => [+x[1].replace(",", "."), (x[2] ?? "").trim()]).slice(0, 4);
  const lentes = mp.length ? `<div class="lentes"><h3>${mp.length > 1 ? `${mp.length} cámaras atrás` : "Una cámara atrás"}</h3><ul>${mp.map(([n, t]) => `<li><i style="--r:${(34 + Math.sqrt(n) * 5.2).toFixed(0)}px" aria-hidden="true"></i><strong>${coma(n)} MP</strong>${t ? `<span>${e(t[0].toUpperCase() + t.slice(1))}</span>` : ""}</li>`).join("")}</ul></div>` : "";
  const [h, s] = tono(color);
  return `<section class="escala" style="--h:${h};--s:${s}%" data-escala="${p.tipo}"><div class="ancho">
  <div class="escala__plano"><h2>Así de grande es</h2>${plano}
    <label class="escala__otro">Ponle encima el tuyo<select id="escalaOtro"><option value="">Escoge ${tablet ? "una tablet" : "un celular"}</option></select></label><p id="escalaDice" aria-live="polite"></p></div>
  <div class="escala__datos"><h2>Frente a los demás</h2><p>Cada raya es ${tablet ? "una de las" : "uno de los"} ${nombre} de la tienda. La larga es ${tablet ? "esta" : "este"}.</p><ul class="reglas">${reglas.join("")}</ul>${lentes}</div>
</div></section>`;
};

const mayor = (t, unidad) => Math.max(0, ...[...String(t ?? "").matchAll(new RegExp(`([\\d,.]+)(?: ${unidad}|(?= sin| con| en|,| o | y ))`, "g"))].map((m) => +m[1].replace(/\\.(?=\\d{3})/g, "").replace(",", ".") || 0));
const horas = (n) => `Hasta ${coma(n)} horas`, km = (n) => `Hasta ${coma(n)} km`;
const OTROS = {
  audifono: ["audífonos", (f) => ({ uso: mayor(f?.Batería?.["Con una carga"] ?? f?.Batería?.Música, "horas"), total: mayor(f?.Batería?.["Con el estuche"], "horas") }), [["uso", "Con una carga", horas, 1, "Suenan más que"], ["total", "Con el estuche", horas, 1, "Duran más que"]]],
  reloj: ["relojes", (f) => ({ dias: /días/.test(f?.Batería?.Duración ?? "") ? mayor(f.Batería.Duración, "días") : 0, pantalla: num(f?.Pantalla?.Tamaño), peso: num(f?.Diseño?.Peso), brillo: num(f?.Pantalla?.Brillo) }), [["dias", "Batería", (n) => `Hasta ${n} días`, 1, "Dura más que"], ["pantalla", "Pantalla", (n) => `${String(n).replace(".", ",")} pulgadas`, 1, "Más grande que"], ["brillo", "Brillo al sol", (n) => `${miles(n)} nits`, 1, "Brilla más que"], ["peso", "Peso", (n) => `${coma(n)} g`, -1, "Más liviano que"]]],
  patineta: ["patinetas", (f) => ({ autonomia: num(f?.Rendimiento?.Autonomía), motor: num(f?.Rendimiento?.Motor?.split(",")[1] ?? f?.Rendimiento?.Motor), subida: num(f?.Rendimiento?.Subidas), aguanta: num(f?.Uso?.["Carga máxima"]), peso: num(f?.Diseño?.Peso) }), [["autonomia", "Con una carga", km, 1, "Llega más lejos que"], ["motor", "Motor, en su pico", (n) => `${miles(n)} W`, 1, "Más fuerza que"], ["subida", "Sube lomas de", (n) => `${n} %`, 1, "Sube más que"], ["aguanta", "Peso que carga", (n) => `${n} kg`, 1, "Aguanta más que"], ["peso", "Lo que pesa", (n) => `${coma(n)} kg`, -1, "Más liviana que"]]],
};
export const frente = (p, f, grupo, colores, foto) => {
  // Un color claro y vivo del equipo; si solo hay negros y grises, el azul de la tienda
  const color = colores?.find((x) => { const l = x.match(/\w\w/g).map((n) => parseInt(n, 16)), a = Math.max(...l), z = Math.min(...l); return a > 130 && a - z > 22; });
  const o = OTROS[p.tipo]; if (!o || p.sinFoto) return "";
  const reglas = enReglas(o[2], o[1](f), grupo.map(([, x]) => o[1](x)), o[0], 5);
  if (reglas.length < 2) return "";
  const f1 = p.tipo === "patineta" ? "una de las" : "uno de los", l = p.tipo === "patineta" ? "esta" : "este";
  return `<section class="escala escala--clara" style="--tono:${color ?? "#7f9cc9"}" data-escala="${p.tipo}"><div class="ancho"><img class="escala__foto" src="${foto}" alt="" width="1000" height="1000" loading="lazy">
  <div class="escala__datos"><h2>Frente a los demás</h2><p>Cada raya es ${f1} ${o[0]} de la tienda. La larga es ${l}.</p><ul class="reglas">${reglas.join("")}</ul></div></div></section>`;
};
