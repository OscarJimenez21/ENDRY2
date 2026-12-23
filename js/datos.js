/* =====================================================================
   DATOS DE TECNOLOGY GLASS
   Este es el único archivo que hay que editar para actualizar la tienda.
   Lo que se deje vacío ("") no se muestra en la página.
   ===================================================================== */

const DATOS = {
  // Código de país + número, solo dígitos. Ejemplo: "573001234567"
  whatsapp: "",
  direccion: "",          // Ejemplo: "Calle 10 # 20-30, local 5"
  ciudad: "",
  mapa: "",               // Enlace de Google Maps (Compartir > Copiar enlace)
  instagram: "",          // Enlace completo del perfil
  facebook: "",           // Enlace completo de la página
  razonSocial: "",
  nit: "",

  // Horario por día: 0 = domingo ... 6 = sábado. [abre, cierra] en 24 horas, o null si no abre.
  horario: { 0: null, 1: [9, 19], 2: [9, 19], 3: [9, 19], 4: [9, 19], 5: [9, 19], 6: [9, 19] },
  // Cambiar a true cuando el horario sea el real: así se muestra "Abierto ahora".
  horarioConfirmado: false,
  // Días sin atención, formato "AAAA-MM-DD"
  cerrados: ["2026-12-25", "2027-01-01"],
};

/* Equipos en venta.
   marca:  apple, samsung, xiaomi, motorola, huawei, oppo, honor, vivo o lenovo (pone el logo)
   tipo:   "celular" o "tablet"
   precio: número sin puntos, o null para "Consultar precio"
   imagen: ruta de una foto real (reemplaza el logo), o null */
const EQUIPOS = [
  { marca: "apple", nombre: "iPhone", tipo: "celular", detalle: "Varios modelos y capacidades.", precio: null, imagen: null },
  { marca: "samsung", nombre: "Galaxy", tipo: "celular", detalle: "Gama alta, media y de entrada.", precio: null, imagen: null },
  { marca: "xiaomi", nombre: "Xiaomi y Redmi", tipo: "celular", detalle: "Buen rendimiento por su precio.", precio: null, imagen: null },
  { marca: "motorola", nombre: "Moto", tipo: "celular", detalle: "Android sencillo y batería de larga duración.", precio: null, imagen: null },
  { marca: "apple", nombre: "iPad", tipo: "tablet", detalle: "Para estudiar, trabajar y dibujar.", precio: null, imagen: null },
  { marca: "samsung", nombre: "Galaxy Tab", tipo: "tablet", detalle: "Pantalla grande para clases y series.", precio: null, imagen: null },
  { marca: "lenovo", nombre: "Lenovo Tab", tipo: "tablet", detalle: "Una opción económica para el estudio.", precio: null, imagen: null },
];

/* Ofertas. Precios sin puntos. antes: null si no hay precio anterior.
   Los precios de abajo son de ejemplo: cambia ofertasConfirmadas a true cuando pongas los reales. */
const ofertasConfirmadas = false;
const OFERTAS = [
  { nombre: "Combo protección", detalle: "Vidrio templado, forro antigolpes e instalación.", precio: 39900, antes: 55000, desde: false },
  { nombre: "Cambio de batería", detalle: "Para iPhone y Android, con revisión general.", precio: 89900, antes: 120000, desde: true },
  { nombre: "Celular de 128 GB", detalle: "Gama media, pantalla grande y buena cámara.", precio: 649900, antes: 749900, desde: false },
  { nombre: "Tablet de 10 pulgadas", detalle: "Para clases virtuales, lectura y series.", precio: 529900, antes: 599900, desde: false },
];

/* Opiniones reales, con permiso del cliente. Mientras esté vacía, la sección no aparece.
   { nombre: "Ana P.", servicio: "Cambio de pantalla", texto: "..." } */
const OPINIONES = [];
