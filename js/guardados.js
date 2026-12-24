/* Página de equipos guardados */
{
  const lista = $("#listaGuardados"), comparar = $("#compararGuardados");
  const NOMBRES = { celular: "celulares", tablet: "tablets", reloj: "relojes", audifono: "audífonos", patineta: "patinetas" };
  let fichas = {}; // los que el comparador sabe comparar
  const ofrecer = (l) => {
    // Se comparan equipos del mismo tipo: gana el tipo del que más guardó
    const grupos = Object.keys(NOMBRES).map((t) => [t, l.filter((x) => fichas[x]?.t === t).slice(0, 3)]).sort((a, b) => b[1].length - a[1].length), [tipo, iguales] = grupos[0];
    comparar.hidden = iguales.length < 2;
    comparar.textContent = `Comparar ${iguales.length} ${NOMBRES[tipo]}`;
    comparar.href = `comparar.html?equipos=${iguales.join(",")}`;
  };
  const pintar = () => {
    const l = Guardados.leer();
    lista.innerHTML = l.map((x) => tarjeta(x, `<button type="button" class="ficha__guardar" data-guardar="${x}" aria-pressed="true" aria-label="Quitar ${seguro(masBarato.get(x).nombre)} de guardados">${CORAZON}</button>`)).join("");
    $("#sinGuardados").hidden = l.length > 0;
    ofrecer(l);
  };
  document.addEventListener("guardados", pintar);
  pintar();
  fetch("comparar.json").then((r) => r.json()).then((d) => { fichas = d; ofrecer(Guardados.leer()); }).catch(() => {});
}
