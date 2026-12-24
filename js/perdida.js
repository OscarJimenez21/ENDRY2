/* Página no encontrada: busca en la dirección a qué producto se parece */
{
  const palabras = (t) => t.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 1 && w !== "html");
  let ultima = "";
  try { ultima = decodeURIComponent(location.pathname.split("/").pop()); } catch {}
  const q = palabras(ultima);
  const l = [...masBarato.keys()].map((x) => { const k = palabras(x); return [x, q.reduce((s, w) => s + (k.includes(w) ? 2 : k.some((y) => y.startsWith(w) || w.startsWith(y)) ? 1 : 0), 0) - k.length * .1]; }).filter(([, s]) => s > 1.2).sort((a, b) => b[1] - a[1]).slice(0, 4);
  if (l.length) { $("#parecidos ul").innerHTML = l.map(([x]) => tarjeta(x)).join(""); $("#parecidos").hidden = false; }
}
