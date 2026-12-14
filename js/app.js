/*Funciones comunes a todas las pantallas:
  ventanas, botón Sonido, Repetir instrucciones, Pista y video tutorial. */

// Atajo para buscar un elemento
function buscar(selector, dentro) {
  return (dentro || document).querySelector(selector);
}

// ¿Está activado el sonido? (se recuerda mientras la pestaña esté abierta)
function sonidoActivado() {
  return sessionStorage.getItem("ma-sound") === "1";
}

// Muestra un mensaje en la caja de estado. tipo: "ok", "warn" o nada
function mostrarMensaje(texto, tipo) {
  var caja = buscar("#status");
  if (!caja) return;
  caja.textContent = texto;
  caja.className = tipo ? "status " + tipo : "status";
}

// Lee un texto en voz alta. Devuelve false si el sonido está apagado
function hablar(texto) {
  if (!sonidoActivado() || !("speechSynthesis" in window)) return false;
  speechSynthesis.cancel();
  var voz = new SpeechSynthesisUtterance(texto);
  voz.lang = "es-EC";
  speechSynthesis.speak(voz);
  return true;
}

// Actualiza el botón Sonido según esté activado o no
function pintarBotonSonido() {
  var activo = sonidoActivado();
  var boton = buscar("#sound-btn");
  if (boton) {
    boton.setAttribute("aria-pressed", activo);
    buscar("[data-sound-icon]", boton).textContent = activo ? "🔊" : "🔇";
    buscar("[data-sound-label]", boton).textContent = "Sonido: " + (activo ? "Activado" : "Desactivado");
  }
  var etiqueta = buscar("[data-intro-label]");
  if (etiqueta) {
    etiqueta.textContent = activo
      ? "Voz guía: leyendo la presentación"
      : "Presentación · Sonido desactivado: léala aquí";
  }
}

// Un solo "escuchador" para todos los clics de la página
document.addEventListener("click", function (e) {
  var el = e.target;

  // Abrir una ventana
  var abrir = el.closest("[data-open]");
  if (abrir) {
    var ventana = document.getElementById(abrir.dataset.open);
    if (ventana) ventana.showModal();
    return;
  }

  // Cerrar una ventana
  var cerrar = el.closest("[data-close]");
  if (cerrar) {
    cerrar.closest("dialog").close();
    return;
  }

  // Clic fuera de la ventana: también la cierra
  if (el.tagName === "DIALOG") el.close();

  // Leer la ventana en voz alta
  var leer = el.closest("[data-speak-dlg]");
  if (leer) {
    var texto = leer.closest("dialog").querySelector(".dlg__body").textContent;
    if (!hablar(texto)) alert("El sonido está desactivado. Actívelo con el botón «Sonido».");
  }

  // Encender / apagar el sonido
  if (el.closest("#sound-btn")) {
    sessionStorage.setItem("ma-sound", sonidoActivado() ? "0" : "1");
    if (!sonidoActivado() && window.speechSynthesis) speechSynthesis.cancel();
    pintarBotonSonido();
  }

  // Repetir instrucciones
  if (el.closest("#repeat")) {
    if (hablar(buscar("#instr-text").textContent)) mostrarMensaje("Leyendo las instrucciones…");
    else mostrarMensaje("Sonido desactivado: puede leer las instrucciones en la pantalla.", "warn");
  }

  // Pista
  if (el.closest("#hint")) {
    var main = buscar("main");
    mostrarMensaje("Pista: " + ((main && main.dataset.hint) || "tómese su tiempo."), "warn");
  }
});

// Video tutorial
var botonVideo = buscar("#video-btn");
var botonPlay = buscar("#video-play");
var botonSubtitulos = buscar("#cc-btn");

function reproducirVideo() {
  var reproductor = buscar(".player");
  var reproduciendo = reproductor.classList.toggle("is-playing");
  botonVideo.textContent = reproduciendo ? "⏸ Pausar" : "▶ Reproducir";
  hablar("Hola, bienvenido a MenteActiva.");
}

if (botonVideo) botonVideo.addEventListener("click", reproducirVideo);
if (botonPlay) botonPlay.addEventListener("click", reproducirVideo);
if (botonSubtitulos) {
  botonSubtitulos.addEventListener("click", function () {
    var ocultos = buscar(".player").classList.toggle("hide-sub");
    botonSubtitulos.setAttribute("aria-pressed", !ocultos);
    botonSubtitulos.textContent = "CC Subtítulos: " + (ocultos ? "No" : "Sí");
  });
}

pintarBotonSonido();
