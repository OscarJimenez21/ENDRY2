// =====================================================================
// DATOS DE LA TIENDA
// Lo que se deje vacío ("") no aparece en la página.
// =====================================================================
export const tienda = {
  nombre: "Tecnology Glass",
  url: "https://oscarjimenez21.github.io/ENDRY2/",

  whatsapp: "",           // Código de país + número, solo dígitos: "573001234567"
  correo: "",
  direccion: "Calle 13 # 14-61, local 13",          // "Calle 10 # 20-30, local 5"
  ciudad: "Bogotá",
  mapa: "https://www.google.com/maps/search/?api=1&query=Calle%2013%20%2314-61%2C%20Bogot%C3%A1%2C%20Colombia",               // Enlace de Google Maps
  instagram: "",          // Enlace completo del perfil
  facebook: "",           // Enlace completo de la página
  razonSocial: "Tecnology Glass",
  nit: "1126126463-7",

  // 0 = domingo ... 6 = sábado. [abre, cierra] en 24 horas, o null si no abre.
  horario: { 0: [10, 15], 1: [9, 19], 2: [9, 19], 3: [9, 19], 4: [9, 19], 5: [9, 19], 6: [9, 19] },
  horarioConfirmado: true,    // true cuando el horario sea el real
  // Días que no se abre, además de los de arriba
  cerrados: ["2026-12-25", "2027-01-01"],

  // true cuando los precios de productos.mjs sean los reales.
  // Mientras sea false, la tienda avisa que son de referencia y no se puede cobrar en línea.
  preciosConfirmados: true,

  envios: {
    activos: true,
    costo: null,          // Valor fijo del envío, 0 si es gratis, o null si se confirma con cada cliente
  },

  // true cuando la cuenta de Wompi esté lista y las llaves estén en Cloudflare (ver README).
  pagoEnLinea: false,
};
