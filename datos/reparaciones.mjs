// Una página por cada arreglo: reparar/<id>.html
// falla: cómo se llama en el cotizador. senales: lo que nota el cliente; con ! basta esa sola para saberlo. mejor: a dónde mandarlo si no coincide.
export const reparaciones = [
  {
    id: "cambio-de-pantalla", pieza: "pantalla", falla: "Pantalla", corto: "Pantalla", nombre: "Cambio de pantalla",
    frase: "Se rompió, no responde o se ve con rayas. Te decimos si hay que cambiarla completa y cuánto vale antes de abrir el equipo.",
    senales: ["!El vidrio está agrietado o le falta un pedazo", "Hay partes que no responden al dedo", "!Se ven rayas, manchas o puntos negros", "El celular suena y vibra, pero la pantalla sigue negra", "Escribe solo o abre aplicaciones sin que lo toques"],
    si: "Tiene pinta de ser la pantalla.", no: "Con esas señales también puede ser la placa.", mejor: "celular-que-no-enciende",
    mientras: [["Haz una copia de tus fotos", "Mientras todavía responda. Si se apaga del todo, es más difícil."], ["Cúbrela con cinta transparente", "Evita que te cortes y que entren polvo o agua por la grieta."], ["No la presiones ni la despegues", "Forzarla puede dañar los cables que pasan por debajo."]],
    preguntas: [["¿Se puede cambiar solo el vidrio?", "En la mayoría de los celulares de ahora el vidrio y la pantalla vienen pegados en una sola pieza. Lo revisamos y te decimos qué aplica en tu modelo."], ["¿Se borran mis fotos?", "El cambio de pantalla no toca la memoria. Aun así, trae una copia de seguridad."], ["¿Pierdo la resistencia al agua?", "Al abrir un celular se rompe el sello de fábrica. Después del cambio, trátalo como si ya no resistiera el agua."]],
  },
  {
    id: "cambio-de-bateria", pieza: "bateria", falla: "Batería", corto: "Batería", nombre: "Cambio de batería",
    frase: "Si vives pegado al cargador, el celular no tiene que ser nuevo: muchas veces solo necesita batería.",
    senales: ["Ya no llega al final del día", "Se apaga de repente con 20 % o más", "!La tapa o la pantalla se están levantando", "Se calienta mucho sin estar haciendo nada", "El porcentaje salta de un número a otro"],
    si: "Tiene pinta de ser la batería.", no: "Con esas señales también puede ser el puerto de carga.", mejor: "arreglo-de-puerto-de-carga",
    mientras: [["Si está inflada, apágalo", "No lo cargues, no lo presiones y no intentes sacarla. Tráelo cuanto antes."], ["No lo cargues en la cama", "Debajo de la almohada o al sol se calienta de más."], ["Mira la salud de la batería", "En iPhone está en Configuración, Batería. Si dice Servicio, ya toca cambiarla."]],
    preguntas: [["¿Cada cuánto se cambia?", "Depende del uso. Con dos o tres años de carga diaria es normal que dure bastante menos que al principio."], ["¿Se borra algo?", "No. El cambio de batería no toca tus fotos ni tus aplicaciones."], ["¿Una batería inflada es peligrosa?", "Sí. Puede quemarse si se perfora o se aplasta. Apaga el equipo y tráelo sin presionarlo."]],
  },
  {
    id: "arreglo-de-puerto-de-carga", pieza: "puerto", falla: "Puerto de carga", corto: "No carga", nombre: "Arreglo del puerto de carga",
    frase: "Carga solo si le mueves el cable, o ya no carga. A veces basta una limpieza. Primero revisamos y después hablamos de cambiar piezas.",
    senales: ["!Tienes que mover el cable para que cargue", "El cable entra flojo o se cae", "Con otro cable y otro cargador pasa lo mismo", "Carga muy lento, aunque antes cargaba rápido", "El computador no reconoce el celular"],
    si: "Tiene pinta de ser el puerto de carga.", no: "Con esas señales también puede ser la batería.", mejor: "cambio-de-bateria",
    mientras: [["Prueba con otro cable y otro cargador", "Es lo más barato de descartar."], ["Mira si hay pelusa", "Con una linterna. No metas agujas ni ganchos: doblan los contactos."], ["Si carga sin cable, úsalo así", "Sirve mientras lo traes y no maltrata más el puerto."]],
    preguntas: [["¿Siempre hay que cambiar el puerto?", "No. Muchas veces es pelusa o suciedad, y con una limpieza queda bien."], ["¿Y si es el cargador?", "Trae tu cable y tu cargador. Los probamos con el equipo para no cambiar lo que no es."], ["¿Puedo seguir usándolo así?", "Mejor no lo fuerces. Un puerto flojo puede calentar el conector y dañar la placa."]],
  },
  {
    id: "arreglo-de-camara", pieza: "camara", falla: "Cámara", corto: "Cámara", nombre: "Arreglo de la cámara",
    frase: "Fotos borrosas, manchas o una cámara que no abre. Puede ser el lente de afuera o el módulo de adentro, y la diferencia en el precio es grande.",
    senales: ["Las fotos salen borrosas, aunque limpies el lente", "!El vidrio de la cámara está roto o rayado", "La cámara abre en negro o se cierra sola", "Se ven manchas o puntos en todas las fotos", "La imagen tiembla o hace ruido al enfocar"],
    si: "Tiene pinta de ser la cámara.", no: "Con esas señales puede ser el programa y no la pieza.", mejor: "celular-que-no-enciende",
    mientras: [["Limpia el lente con un paño seco", "Una huella grasosa se parece mucho a una falla."], ["Reinicia y prueba otra aplicación", "Si en una abre bien, la cámara está buena y falla el programa."], ["Quítale el forro", "Algunos tapan una parte del lente o del flash."]],
    preguntas: [["¿Se cambia solo el vidrio?", "Si adentro está bien, sí. Por eso primero la probamos."], ["¿Quedan igual las fotos?", "La probamos antes de entregarte el equipo."], ["¿La del frente también se arregla?", "Sí. En algunos modelos viene unida a otras piezas; te lo decimos al revisarlo."]],
  },
  {
    id: "cambio-de-tapa", pieza: "tapa", falla: "Tapa trasera", corto: "Tapa trasera", nombre: "Cambio de tapa trasera",
    frase: "El vidrio de atrás se parte igual que el de adelante, y por ahí entran polvo y agua. Cambiarla le devuelve la cara al celular.",
    senales: ["!El vidrio de atrás está partido", "!Se siente la grieta o suelta astillas", "La tapa está despegada o levantada", "Entró polvo debajo del vidrio de la cámara", "La carga inalámbrica ya no funciona"],
    si: "Tiene pinta de ser la tapa.", no: "Si la tapa se levanta sin haberse golpeado, revisa la batería: puede estar inflada.", mejor: "cambio-de-bateria",
    mientras: [["Ponle un forro o cinta", "Para no cortarte y para que no se suelten más pedazos."], ["Aléjalo del agua", "Con la tapa abierta ya no resiste ni salpicaduras."], ["Si se levantó sola, apágalo", "Puede ser la batería inflada empujando desde adentro."]],
    preguntas: [["¿La consiguen del mismo color?", "Depende del modelo. Te decimos qué colores hay antes de hacer nada."], ["¿Sirve cambiarla si solo es estética?", "También protege: una grieta deja entrar polvo y humedad."], ["¿Afecta la carga inalámbrica?", "La probamos antes de entregarte el equipo."]],
  },
  {
    id: "celular-que-no-enciende", pieza: "placa", falla: "Placa o software", corto: "No enciende", nombre: "Celular que no enciende",
    frase: "Se quedó en el logo, se reinicia solo o no da señales. Antes de darlo por muerto, déjanos revisarlo: el diagnóstico no tiene costo.",
    senales: ["!No enciende ni conectado al cargador", "!Se queda pegado en el logo", "!Se reinicia solo varias veces al día", "!Se mojó y desde entonces falla", "Va muy lento o se calienta sin razón"],
    si: "Hay que revisar la placa o el sistema.", no: "Puede ser algo más sencillo, como la batería.", mejor: "cambio-de-bateria",
    mientras: [["Déjalo cargando 30 minutos", "Si la batería quedó en cero, tarda un rato en dar señales."], ["Fuerza el reinicio", "En muchos equipos es bajar volumen y encendido durante 10 segundos."], ["Si se mojó, no lo cargues", "Ni arroz ni secador. Apagado y al taller cuanto antes."]],
    preguntas: [["¿Se recuperan mis fotos?", "Depende de la falla. Dinos que son importantes antes de empezar, para cuidar la información primero."], ["¿Y si no vale la pena arreglarlo?", "Te lo decimos. Si el arreglo cuesta casi lo mismo que otro celular, prefieres saberlo."], ["¿Cuánto cuesta la revisión?", "El diagnóstico no tiene costo."]],
  },
];
