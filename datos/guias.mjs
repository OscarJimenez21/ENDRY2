// Guías para comprar bien: guia/<id>.html. Los datos de operadores, IMEI y eSIM salen de las páginas que están en fuentes.
// {{...}} se llena en construir.mjs con productos reales de la tienda.
export const guias = [
  {
    id: "esim-o-sim-fisica", tinte: "#0b4fd8", corto: "eSIM o SIM física", titulo: "¿eSIM o SIM física? Mira cuál te sirve",
    descripcion: "Qué es la eSIM, qué operadores la activan en Colombia y qué revisar antes de comprar un iPhone que solo trae eSIM.",
    frase: "Algunos iPhone ya no tienen ranura para la SIM. Antes de comprar uno, confirma que tu línea se puede pasar.",
    dibujo: `<rect x="96" y="34" width="112" height="172" rx="20"/><path d="M136 88h20l16 16v48a6 6 0 0 1-6 6h-30a6 6 0 0 1-6-6V94a6 6 0 0 1 6-6Z"/><g class="luz"><rect x="140" y="118" width="22" height="26" rx="3"/><path d="M151 118v26M140 131h22"/></g><path class="luz" d="M228 92a34 34 0 0 1 0 56M244 76a56 56 0 0 1 0 88"/>`,
    herramienta: `<h2>¿Cuál te conviene?</h2><div class="cernir" data-cernir>
      <fieldset><legend>¿Cuál es tu operador?</legend><div class="opciones"><label><input type="radio" name="op" value="si"><span>Claro</span></label><label><input type="radio" name="op" value="si"><span>Movistar</span></label><label><input type="radio" name="op" value="si"><span>Tigo</span></label><label><input type="radio" name="op" value="no"><span>Otro</span></label></div></fieldset>
      <fieldset><legend>¿Cambias la SIM de un celular a otro seguido?</legend><div class="opciones"><label><input type="radio" name="cambia" value="si"><span>Sí</span></label><label><input type="radio" name="cambia" value="no"><span>No</span></label></div></fieldset>
      <p class="cernir__dice" aria-live="polite">Responde las dos y te decimos.</p></div>`,
    cuerpo: `<h2>Qué es la eSIM</h2><p>Es una SIM que viene dentro del celular. En vez de meter una tarjeta, activas la línea con un código QR o con la aplicación de tu operador.</p>
      <h2>Quién la activa en Colombia</h2><p>Apple tiene en su lista a Claro, Movistar y Tigo. Si estás en otro operador, pregúntale antes de comprar. Pregunta también si tu plan, pospago o prepago, la permite y si el cambio cuesta algo.</p>
      <h2>Qué mirar en la descripción</h2><ul><li><strong>"eSIM"</strong>: el equipo no tiene ranura. Solo sirve con eSIM.</li><li><strong>"SIM física"</strong>: tiene ranura para la tarjeta de siempre.</li><li><strong>"Doble SIM, admite eSIM"</strong>: puedes usar la tarjeta, la eSIM o las dos.</li></ul>
      <h2>Lo que nadie te cuenta</h2><p>Si el celular se daña, con la tarjeta la pasas a otro en un minuto. Con eSIM tienes que pedirle a tu operador que la active en el otro equipo. A cambio, si te lo roban no pueden sacarle la SIM.</p>`,
    productos: "Celulares que solo traen eSIM", cuales: "soloEsim", fuentes: [["Apple, operadores con eSIM", "https://support.apple.com/es-co/101569"], ["Apple, cómo configurar una eSIM", "https://support.apple.com/es-co/118669"]],
  },
  {
    id: "revisa-el-imei", tinte: "#c2410c", corto: "Revisa el IMEI", titulo: "Revisa el IMEI antes de comprar un usado",
    descripcion: "Cómo ver el IMEI de un celular, comprobar que está bien escrito y consultar si está reportado como robado en Colombia.",
    frase: "Un celular reportado prende y se ve perfecto, pero no hace llamadas ni usa datos en ninguna red del país.",
    dibujo: `<rect x="104" y="30" width="112" height="180" rx="20"/><path d="M130 78h.1M160 78h.1M190 78h.1M130 104h.1M160 104h.1M190 104h.1M130 130h.1M160 130h.1M190 130h.1" stroke-width="9"/><path class="luz" d="M122 164h76M122 180h50"/><circle class="luz" cx="232" cy="160" r="30"/><path class="luz" d="m254 182 24 24"/>`,
    herramienta: `<h2>¿Está bien escrito?</h2><p>El último número del IMEI comprueba a los otros 14. Escríbelo y te decimos si cuadra. No sale de tu celular.</p><div class="imei" data-imei><label>IMEI<input type="text" inputmode="numeric" autocomplete="off" maxlength="20" placeholder="15 números"></label><p aria-live="polite">Marca *#06# y aparece en la pantalla.</p><a class="boton" href="https://www.imeicolombia.com.co/" rel="noopener" target="_blank" hidden>Consultar si está reportado</a></div>`,
    cuerpo: `<h2>Cómo verlo</h2><ol><li>Abre el teclado de llamadas y marca <strong>*#06#</strong>.</li><li>Anota los 15 números. Si el equipo es de dos SIM, tiene dos IMEI: revisa los dos.</li><li>Compáralo con el de la caja y con el de la factura. Tienen que ser iguales.</li></ol>
      <h2>Cómo saber si está reportado</h2><p>Consúltalo en <a href="https://www.imeicolombia.com.co/" rel="noopener">imeicolombia.com.co</a>, la página que indica la CRC. Es gratis. Hazlo con el vendedor al frente, antes de pagar.</p>
      <h2>Si te roban el celular</h2><p>Repórtalo de inmediato a tu operador. Según la CRC, el equipo queda bloqueado en todas las redes del país en máximo 25 minutos.</p>
      <h2>Señales para no comprar</h2><ul><li>El vendedor no te deja marcar *#06#.</li><li>El IMEI no coincide con la caja, o la caja no aparece.</li><li>El celular está bloqueado con la cuenta de otra persona.</li><li>El precio es demasiado bueno y hay afán.</li></ul>`,
    productos: "Celulares nuevos por menos de $ 500.000", cuales: "baratos", fuentes: [["CRC, No te quedes sin móvil", "https://www.crcom.gov.co/es/micrositios/no-te-quedes-sin-movil"], ["CRC, qué hacer si robaron tu celular", "https://www.crcom.gov.co/es/micrositios/no-te-quedes-sin-movil/hacer-si-robaron-tu-celular"]],
  },
  {
    id: "que-significa-ip68", tinte: "#0e7490", corto: "Qué aguanta un IP68", titulo: "IP64, IP68, IP69: qué aguanta cada uno",
    descripcion: "Qué quieren decir los números de resistencia al agua y al polvo de un celular, y qué no cubren.",
    frase: "El primer número habla del polvo y el segundo del agua. Con un 4 aguanta la lluvia; con un 8, una caída al agua.",
    dibujo: `<rect x="112" y="26" width="96" height="156" rx="18"/><path class="luz" d="M40 146c20-16 40-16 60 0s40 16 60 0 40-16 60 0 40 16 60 0M40 176c20-16 40-16 60 0s40 16 60 0 40-16 60 0 40 16 60 0"/><path d="M148 44h24"/>`,
    herramienta: `<h2>Mira qué aguanta</h2><div class="ip" data-ip><div class="opciones" role="group" aria-label="Protección"><button type="button" data-v="54" aria-pressed="false">IP54</button><button type="button" data-v="64" aria-pressed="false">IP64</button><button type="button" data-v="67" aria-pressed="false">IP67</button><button type="button" data-v="68" aria-pressed="true">IP68</button><button type="button" data-v="69" aria-pressed="false">IP69</button></div><ul></ul></div>`,
    cuerpo: `<h2>El polvo</h2><p>Un <strong>5</strong> deja entrar un poco, sin dañar el equipo. Un <strong>6</strong> no deja entrar nada.</p>
      <h2>El agua</h2><ul><li><strong>4</strong>: salpicaduras desde cualquier lado. Lluvia, sí. Sumergirlo, no.</li><li><strong>7</strong>: hasta 1 metro por 30 minutos.</li><li><strong>8</strong>: más de 1 metro. Cada marca dice cuánto y por cuánto tiempo.</li><li><strong>9</strong>: chorros a presión y con agua caliente. No reemplaza al 8: por eso muchos traen los dos.</li></ul>
      <h2>Lo que no cubre</h2><p>Las pruebas se hacen con agua dulce y equipos nuevos. El mar, el jabón y el cloro son otra cosa. Con los golpes y los años el sello se gasta, y si el celular se abre para repararlo deja de ser el de fábrica.</p>
      <h2>Se me mojó, ¿y ahora?</h2><p>Apágalo y no lo cargues. Ni arroz ni secador. <a href="../reparar/celular-que-no-enciende.html">Mira qué hacer</a> y tráelo cuanto antes.</p>`,
    productos: "Celulares que aguantan agua", cuales: "agua", fuentes: [["Samsung, guía de clasificaciones IP", "https://ushl.samsung.com/latin/support/mobile-devices/ip-ratings-guide-for-samsung"]],
  },
  {
    id: "cuanta-memoria-necesitas", tinte: "#6d28d9", corto: "Cuánta memoria necesitas", titulo: "¿128 o 256 GB? Saca la cuenta",
    descripcion: "Calcula cuánta memoria necesita tu próximo celular según las fotos y los videos que haces.",
    frase: "La memoria llena vuelve lento cualquier celular. Es más barato escogerla bien al comprar que pelear con ella dos años.",
    dibujo: `<rect x="60" y="52" width="200" height="38" rx="10"/><rect x="60" y="102" width="200" height="38" rx="10"/><rect x="60" y="152" width="200" height="38" rx="10"/><path class="luz" d="M78 71h150M78 121h96M78 171h40" stroke-width="12"/>`,
    herramienta: `<h2>Tu cuenta</h2><div class="memoria" data-memoria>
      <label>Fotos al día <output>15</output><input type="range" min="0" max="80" value="15" data-k="fotos"></label>
      <label>Minutos de video a la semana <output>4</output><input type="range" min="0" max="60" value="4" data-k="video"></label>
      <label>Años que lo vas a usar <output>3</output><input type="range" min="1" max="5" value="3" data-k="anios"></label>
      <div class="memoria__barra" aria-hidden="true"><i></i><i></i><i></i></div><p class="memoria__dice" aria-live="polite"></p>
      <small>Contamos 25 GB del sistema, 25 GB de aplicaciones y chats, 3 MB por foto y 100 MB por minuto de video.</small></div>`,
    cuerpo: `<h2>Para tener una idea</h2><ul><li><strong>64 GB</strong>: llamadas, chats y poco más.</li><li><strong>128 GB</strong>: el uso normal, si guardas copia de las fotos.</li><li><strong>256 GB</strong>: muchas fotos, videos y juegos, sin pensar en borrar.</li><li><strong>512 GB o más</strong>: grabas en 4K o trabajas con el celular.</li></ul>
      <h2>¿Y la memoria RAM?</h2><p>Es otra cosa: la que usa el celular para tener varias aplicaciones abiertas. Con 4 GB se mueve lo básico. Con 8 GB saltas de una aplicación a otra sin que se cierren.</p>
      <h2>¿Se puede agregar después?</h2><p>Solo si el celular recibe tarjeta microSD. Los iPhone no la reciben. En la ficha técnica de cada equipo dice "Memoria expandible" cuando se puede.</p>`,
    productos: "Con 256 GB, desde lo más barato", cuales: "memoria", fuentes: [],
  },
  {
    id: "que-cargador-le-sirve", tinte: "#15803d", corto: "Qué cargador le sirve", titulo: "Qué cargador le sirve a tu celular",
    descripcion: "Escoge tu celular y mira con cuántos vatios carga y qué cargador de la tienda le queda bien.",
    frase: "Un cargador de más vatios no daña el celular: él toma solo lo que puede. Uno muy débil sí te hace esperar.",
    dibujo: `<path d="M120 40v34M168 40v34"/><rect x="92" y="74" width="104" height="96" rx="20"/><path d="M144 170v16c0 22 60 22 60 0v-52"/><rect x="190" y="104" width="28" height="30" rx="5"/><path class="luz" d="m150 96-18 28h24l-16 26"/>`,
    herramienta: `<h2>Busca el tuyo</h2><div class="cargo" data-cargo><label>Tu celular<select><option value="">Escoge un modelo</option></select></label><div class="cargo__dice" aria-live="polite"></div></div>`,
    cuerpo: `<h2>Mira los vatios</h2><p>La W es la velocidad máxima. Si tu celular carga hasta 25 W, uno de 45 W lo carga igual de rápido que uno de 25 W. No pierde nada y te sirve para el siguiente.</p>
      <h2>La marca sí importa</h2><p>Varias marcas llegan a su velocidad máxima solo con su propio cargador y su propio cable. Con otro que tenga USB-C también carga, pero más despacio.</p>
      <h2>El cable cuenta</h2><p>Un cable viejo o muy delgado frena la carga. Si con otro cable carga más rápido, el problema no era el cargador ni el celular.</p>
      <h2>Cuándo cambiarlo</h2><p>Si se calienta demasiado, suena, huele raro o tiene el cable pelado, no lo uses más.</p>`,
    productos: "Cargadores de la tienda", cuales: "cargadores", fuentes: [],
  },
];

// Páginas por presupuesto: celulares/<id>.html
export const presupuestos = [
  { id: "menos-de-500-mil", tope: 500000, titulo: "Celulares por menos de $ 500.000", frase: "Para llamar, chatear y ver videos sin gastar de más. Estos son los que más dan por ese precio." },
  { id: "menos-de-1-millon", tope: 1000000, titulo: "Celulares por menos de 1 millón", frase: "Aquí ya hay 5G, cámaras de hasta 200 MP y baterías de hasta 8.000 mAh." },
  { id: "menos-de-2-millones", tope: 2000000, titulo: "Celulares por menos de 2 millones", frase: "Gama media de verdad: pantallas fluidas, carga rápida y resistencia al agua." },
];
