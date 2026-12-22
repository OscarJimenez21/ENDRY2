/* =========================================================
   Tecnology Glass — interacciones del sitio
   ========================================================= */

/* ⚠️ CAMBIA ESTE NÚMERO por el WhatsApp real de la tienda.
   Formato: código de país + número, solo dígitos, sin "+" ni espacios.
   Ejemplo Colombia: "573001234567" */
const WHATSAPP_NUMBER = "0000000000";

const waLink = (msg) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;

/* Todos los botones con data-whatsapp abren el chat con un mensaje listo */
document.querySelectorAll("[data-whatsapp]").forEach((el) => {
  el.href = waLink(el.dataset.whatsapp);
  el.target = "_blank";
  el.rel = "noopener";
});

/* Menú móvil */
const header = document.getElementById("header");
const nav = document.getElementById("nav");
const toggle = document.getElementById("menuToggle");

toggle.addEventListener("click", () => {
  const open = nav.classList.toggle("is-open");
  toggle.classList.toggle("is-open", open);
  toggle.setAttribute("aria-expanded", open);
  toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  document.body.classList.toggle("no-scroll", open);
});

nav.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    nav.classList.remove("is-open");
    toggle.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("no-scroll");
  })
);

/* Encabezado con fondo al hacer scroll */
const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 20);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* Filtro de productos */
const filters = document.querySelectorAll(".filter");
const products = document.querySelectorAll(".product");

filters.forEach((btn) =>
  btn.addEventListener("click", () => {
    filters.forEach((b) => {
      b.classList.toggle("is-active", b === btn);
      b.setAttribute("aria-selected", b === btn);
    });
    const f = btn.dataset.filter;
    products.forEach((p) => {
      const show = f === "todos" || p.dataset.category === f || p.dataset.category === "todos";
      p.hidden = !show;
    });
  })
);

/* Contadores animados */
const animateCount = (el) => {
  const target = +el.dataset.count;
  const prefix = el.dataset.prefix || "";
  const suffix = el.dataset.suffix || "";
  const duration = 1400;
  const start = performance.now();
  const tick = (now) => {
    const p = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = prefix + Math.round(target * eased) + suffix;
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

/* Aparición de elementos al hacer scroll */
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if ("IntersectionObserver" in window && !reduceMotion) {
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-visible");
        e.target.querySelectorAll("[data-count]").forEach(animateCount);
        io.unobserve(e.target);
      }),
    { threshold: 0.15 }
  );
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
} else {
  document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-visible"));
  document.querySelectorAll("[data-count]").forEach((el) => {
    el.textContent = (el.dataset.prefix || "") + el.dataset.count + (el.dataset.suffix || "");
  });
}

/* Formulario → mensaje de WhatsApp */
const form = document.getElementById("contactForm");
const status = document.getElementById("formStatus");

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const data = new FormData(form);
  const nombre = data.get("nombre").trim();
  const mensaje = data.get("mensaje").trim();

  if (!nombre || !mensaje) {
    status.textContent = "Por favor escribe tu nombre y tu mensaje.";
    status.className = "form__status is-error";
    return;
  }

  const equipo = data.get("equipo").trim();
  const texto =
    `Hola Tecnology Glass, soy ${nombre}.\n` +
    `Necesito: ${data.get("motivo")}\n` +
    (equipo ? `Equipo: ${equipo}\n` : "") +
    `Mensaje: ${mensaje}`;

  window.open(waLink(texto), "_blank", "noopener");
  status.textContent = "¡Listo! Te estamos llevando a WhatsApp para enviar tu mensaje.";
  status.className = "form__status is-ok";
  form.reset();
});

/* Cotizador de reparación */
const quoteForm = document.getElementById("quoteForm");
const quoteSummary = document.getElementById("quoteSummary");
const quoteSubmit = document.getElementById("quoteSubmit");

const selected = (name) =>
  [...quoteForm.querySelectorAll(`.chips[data-name="${name}"] .chip.is-selected`)].map((c) => c.dataset.value);

const updateQuote = () => {
  const tipo = selected("tipo")[0] || "Celular";
  const marca = selected("marca")[0];
  const fallas = selected("falla");
  const modelo = quoteForm.modelo.value.trim();
  const ready = marca && fallas.length;
  quoteSubmit.disabled = !ready;
  quoteSummary.innerHTML = ready
    ? `Tu cotización: <strong>${tipo} ${marca}${modelo ? " " + escapeHTML(modelo) : ""}</strong> — ${fallas.join(", ")}.`
    : "Elige la marca y la falla para armar tu cotización.";
};

const escapeHTML = (t) => t.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

quoteForm.querySelectorAll(".chips").forEach((group) => {
  const single = group.hasAttribute("data-single");
  group.querySelectorAll(".chip").forEach((chip) => {
    chip.setAttribute("aria-pressed", chip.classList.contains("is-selected"));
    chip.addEventListener("click", () => {
      if (single) {
        group.querySelectorAll(".chip").forEach((c) => {
          c.classList.toggle("is-selected", c === chip);
          c.setAttribute("aria-pressed", c === chip);
        });
      } else {
        const on = chip.classList.toggle("is-selected");
        chip.setAttribute("aria-pressed", on);
      }
      updateQuote();
    });
  });
});
quoteForm.modelo.addEventListener("input", updateQuote);

quoteForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (quoteSubmit.disabled) return;
  const modelo = quoteForm.modelo.value.trim();
  const texto =
    `Hola Tecnology Glass, quiero cotizar una reparación.\n` +
    `Equipo: ${selected("tipo")[0] || "Celular"} ${selected("marca")[0]}${modelo ? " " + modelo : ""}\n` +
    `Falla: ${selected("falla").join(", ")}`;
  window.open(waLink(texto), "_blank", "noopener");
});

/* Abierto / cerrado según la hora de Colombia.
   ⚠️ Ajusta el horario real: 0 = domingo, 1 = lunes … 6 = sábado. null = cerrado. */
const HORARIO = {
  0: null,
  1: [9, 19], 2: [9, 19], 3: [9, 19], 4: [9, 19], 5: [9, 19], 6: [9, 19],
};
const ZONA = "America/Bogota";

const horaTexto = (h) => {
  const ampm = h >= 12 ? "p. m." : "a. m.";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:00 ${ampm}`;
};

const updateStatus = () => {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone: ZONA, weekday: "short", hour: "numeric", minute: "numeric", hour12: false })
      .formatToParts(new Date()).map((p) => [p.type, p.value])
  );
  const dia = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(parts.weekday);
  const ahora = (+parts.hour % 24) + (+parts.minute) / 60;
  const hoy = HORARIO[dia];
  const abierto = hoy && ahora >= hoy[0] && ahora < hoy[1];

  let texto;
  if (abierto) {
    texto = `Abierto ahora · cierra a las ${horaTexto(hoy[1])}`;
  } else {
    // Busca el próximo día con horario
    let d = dia, extra = 0;
    if (hoy && ahora < hoy[0]) {
      texto = `Cerrado · abre hoy a las ${horaTexto(hoy[0])}`;
    } else {
      do { d = (d + 1) % 7; extra++; } while (!HORARIO[d] && extra < 7);
      const nombres = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
      const cuando = extra === 1 ? "mañana" : `el ${nombres[d]}`;
      texto = HORARIO[d] ? `Cerrado · abre ${cuando} a las ${horaTexto(HORARIO[d][0])}` : "Cerrado";
    }
  }

  document.querySelectorAll("[data-status]").forEach((el) => {
    el.textContent = texto;
    el.classList.toggle("is-closed", !abierto);
    el.hidden = false;
  });
};
updateStatus();
setInterval(updateStatus, 60 * 1000);

/* Comparador antes / después */
const ba = document.getElementById("beforeAfter");
const baRange = document.getElementById("baRange");
if (ba && baRange) {
  baRange.addEventListener("input", () => ba.style.setProperty("--pos", baRange.value + "%"));
}

/* Año actual en el pie de página */
document.getElementById("year").textContent = new Date().getFullYear();
