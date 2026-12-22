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

/* Año actual en el pie de página */
document.getElementById("year").textContent = new Date().getFullYear();
