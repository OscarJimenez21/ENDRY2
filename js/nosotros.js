/* El celular que se abre con el dedo: la línea separa la tapa de lo que hay adentro */
{
  const caja = $(".abre__equipo"), control = $("input", caja);
  const poner = (v) => caja.style.setProperty("--c", `${v}%`);
  let tocado = false;
  control.addEventListener("input", () => { tocado = true; poner(control.value); });
  // Al entrar se abre solo una vez, para que se entienda que se puede mover
  if (!quieto) {
    const inicio = performance.now(), D = 1900, curva = (t) => (t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
    poner(100); control.value = 100;
    const paso = (t) => {
      if (tocado) return;
      const x = Math.min(1, Math.max(0, (t - inicio - 450) / D)), v = 100 - curva(x) * 52;
      poner(v.toFixed(2)); control.value = v;
      if (x < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  }
}
