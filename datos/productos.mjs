// =====================================================================
// PRODUCTOS
// Cada producto tiene su propia página en producto/<id>.html
//
// id:        nombre corto en minúsculas, con guiones. No lo cambies después de publicarlo.
// tipo:      "celular", "tablet" o "accesorio"
// precio:    en pesos, sin puntos.  antes: precio anterior real, o null
// disponible: false para mostrarlo como agotado
// opciones:  colores o versiones para elegir (opcional)
// pregunta:  dato que el cliente debe escribir (opcional)
// colores:   fondo del carrusel de la portada, oscuro y claro (solo celulares con img/vitrina/)
// fotos:     sube img/productos/<id>-1.jpg, -2.jpg... (jpg, png o webp) y salen solas.
//            Mientras no haya fotos, el producto sale con el logo.
// =====================================================================
export const productos = [
  {
    id: "iphone-13", colores: ["#0c2f73", "#2f6fd6"], tipo: "celular", marca: "Apple", nombre: "iPhone 13", precio: 1899000, antes: null, disponible: true,
    resumen: "Pantalla OLED de 6,1 pulgadas y doble cámara de 12 MP.",
    texto: "Un tamaño cómodo, buena cámara de noche y años de actualizaciones por delante.",
    datos: { Pantalla: "6,1 pulgadas, OLED", Almacenamiento: "128 GB", Procesador: "Apple A15 Bionic", "Cámara principal": "Doble, 12 MP", Conector: "Lightning", Red: "5G" },
  },
  {
    id: "galaxy-a55", colores: ["#2c1f63", "#6b4fc4"], tipo: "celular", marca: "Samsung", nombre: "Galaxy A55 5G", precio: 1299000, antes: null, disponible: true,
    resumen: "Marco de metal, pantalla de 120 Hz y batería de 5.000 mAh.",
    texto: "La pantalla se mueve con fluidez y la batería aguanta el día. Resiste salpicaduras y polvo.",
    datos: { Pantalla: "6,6 pulgadas, 120 Hz", Almacenamiento: "256 GB", "Memoria RAM": "8 GB", "Cámara principal": "50 MP", Batería: "5.000 mAh", Red: "5G" },
  },
  {
    id: "redmi-note-13", colores: ["#07463a", "#17907a"], tipo: "celular", marca: "Xiaomi", nombre: "Redmi Note 13", precio: 699000, antes: null, disponible: true,
    resumen: "Cámara de 108 MP y pantalla AMOLED por menos.",
    texto: "Buena opción para fotos, redes y video sin gastar de más. Carga rápido con su cargador de 33 W.",
    datos: { Pantalla: "6,67 pulgadas, AMOLED, 120 Hz", Almacenamiento: "256 GB", "Memoria RAM": "8 GB", "Cámara principal": "108 MP", Batería: "5.000 mAh", Red: "4G" },
  },
  {
    id: "moto-g84", colores: ["#6d0b2b", "#c22b56"], tipo: "celular", marca: "Motorola", nombre: "Moto G84 5G", precio: 799000, antes: null, disponible: true,
    resumen: "Android sencillo, 12 GB de RAM y 256 GB para guardar.",
    texto: "Liviano, sin aplicaciones de sobra y con espacio para fotos, videos y juegos.",
    datos: { Pantalla: "6,5 pulgadas, pOLED, 120 Hz", Almacenamiento: "256 GB", "Memoria RAM": "12 GB", "Cámara principal": "50 MP", Batería: "5.000 mAh", Red: "5G" },
  },
  {
    id: "ipad-10", tipo: "tablet", marca: "Apple", nombre: "iPad de 10.ª generación", precio: 1649000, antes: null, disponible: true,
    resumen: "Pantalla de 10,9 pulgadas para estudiar, dibujar y trabajar.",
    texto: "Funciona con lápiz y teclado, y sirve igual para tomar apuntes que para editar un video.",
    datos: { Pantalla: "10,9 pulgadas", Almacenamiento: "64 GB", Procesador: "Apple A14 Bionic", "Cámara principal": "12 MP", Conector: "USB-C", Red: "Wi-Fi" },
  },
  {
    id: "galaxy-tab-a9-plus", tipo: "tablet", marca: "Samsung", nombre: "Galaxy Tab A9+", precio: 899000, antes: null, disponible: true,
    resumen: "11 pulgadas y cuatro parlantes para clases y series.",
    texto: "Pantalla amplia para tener la clase a un lado y los apuntes al otro.",
    datos: { Pantalla: "11 pulgadas, 90 Hz", Almacenamiento: "64 GB, ampliable", "Memoria RAM": "4 GB", Batería: "7.040 mAh", Conector: "USB-C", Red: "Wi-Fi" },
  },
  {
    id: "lenovo-tab-m11", tipo: "tablet", marca: "Lenovo", nombre: "Lenovo Tab M11", precio: 749000, antes: null, disponible: true,
    resumen: "Pantalla grande a buen precio para el colegio y la casa.",
    texto: "Para tareas, lectura y videollamadas. La batería dura la jornada de clases.",
    datos: { Pantalla: "11 pulgadas, 90 Hz", Almacenamiento: "128 GB, ampliable", "Memoria RAM": "4 GB", Batería: "7.040 mAh", Conector: "USB-C", Red: "Wi-Fi" },
  },
  {
    id: "vidrio-templado", tipo: "accesorio", marca: "", nombre: "Vidrio templado", precio: 25000, antes: null, disponible: true,
    resumen: "Protege la pantalla de golpes y rayones.",
    texto: "Conseguimos el de tu modelo y lo instalamos en la tienda, sin burbujas.",
    opciones: { Acabado: ["Transparente", "Privacidad"] }, pregunta: "¿Para qué celular es?",
    datos: { Material: "Vidrio templado", Instalación: "Incluida en la tienda" },
  },
  {
    id: "forro-antigolpes", tipo: "accesorio", marca: "", nombre: "Forro antigolpes", precio: 35000, antes: null, disponible: true,
    resumen: "Esquinas reforzadas y borde alto para la cámara.",
    texto: "Tacto suave que no resbala. Los botones y el puerto quedan libres.",
    opciones: { Color: ["Azul", "Gris"] }, pregunta: "¿Para qué celular es?",
    datos: { Material: "Silicona", Protección: "Esquinas y cámara" },
  },
  {
    id: "cargador-25w", tipo: "accesorio", marca: "", nombre: "Cargador USB-C de 25 W", precio: 69000, antes: null, disponible: true,
    resumen: "Carga rápida para iPhone, Samsung y más.",
    texto: "Pequeño, para llevarlo en el bolso. El cable se vende por separado.",
    datos: { Potencia: "25 W", Salida: "USB-C", Clavija: "Tipo A, la de Colombia" },
  },
  {
    id: "cable-usb-c", tipo: "accesorio", marca: "", nombre: "Cable USB-C trenzado", precio: 29000, antes: null, disponible: true,
    resumen: "Forro de nailon que no se pela en la punta.",
    texto: "Sirve para cargar y pasar archivos entre equipos con USB-C.",
    datos: { Conectores: "USB-C a USB-C", Forro: "Nailon trenzado" },
  },
  {
    id: "bateria-portatil", tipo: "accesorio", marca: "", nombre: "Batería portátil de 10.000 mAh", precio: 89000, antes: null, disponible: true,
    resumen: "Para terminar el día sin buscar enchufe.",
    texto: "Carga dos equipos a la vez y sus luces muestran cuánta energía le queda.",
    datos: { Capacidad: "10.000 mAh", Salidas: "2 USB-A y 1 USB-C" },
  },
  {
    id: "audifonos-inalambricos", tipo: "accesorio", marca: "", nombre: "Audífonos inalámbricos", precio: 99000, antes: null, disponible: true,
    resumen: "Bluetooth, con estuche que los carga.",
    texto: "Para llamadas, música y clases. Se conectan a cualquier celular con Bluetooth.",
    datos: { Conexión: "Bluetooth", Estuche: "Con carga, USB-C" },
  },
  {
    id: "memoria-micro-sd", tipo: "accesorio", marca: "", nombre: "Memoria microSD de 128 GB", precio: 59000, antes: null, disponible: true,
    resumen: "Más espacio para fotos y videos. Trae adaptador SD.",
    texto: "Para celulares y tablets con ranura de memoria. Si no sabes si el tuyo la tiene, pregúntanos.",
    datos: { Capacidad: "128 GB", Incluye: "Adaptador SD" },
  },
];
