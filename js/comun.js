/* Funciones compartidas por los 4 juegos.
   Va DESPUÉS de app.js y ANTES del archivo del juego. */

var juego = document.querySelector("[data-game]");
var contador = document.getElementById("progress-n");

function ponerContador(valor) {
	if (contador) contador.textContent = valor;
}

// Escribe el total en <span id="total-n"></span> (ej.: "de 3")
function ponerTotal(valor) {
	var total = document.getElementById("total-n");
	if (total) total.textContent = valor;
}

// Devuelve una copia de la lista en orden aleatorio
function mezclarLista(lista) {
	var copia = lista.slice();
	for (var i = copia.length - 1; i > 0; i--) {
		var j = Math.floor(Math.random() * (i + 1));
		var temporal = copia[i];
		copia[i] = copia[j];
		copia[j] = temporal;
	}
	return copia;
}

// Devuelve la configuración del nivel de esta página (data-level="1" en el HTML)
function configDelNivel(niveles) {
	var n = juego.dataset.level || "1";
	if (!niveles[n]) {
		mostrarMensaje("Falta la configuración del nivel " + n + " en el archivo JS del juego.", "warn");
		throw new Error("Sin configuración para el nivel " + n);
	}
	return niveles[n];
}

// Una "figura" puede ser un emoji/texto ("🍎") o la ruta de una imagen ("img/manzana.png").
// Si es una imagen:
//   alto / ancho: tamaño (px, em o clamp). Con "ancho" entra completa en un cuadro sin deformarse.
//   alt: cómo se llama lo que muestra, por ejemplo "un armario". Si la imagen no carga,
//        en su lugar se ve un recuadro con el texto "Imagen de un armario".
function contenido(figura, alto, ancho, alt) {
	if (/\.(png|jpe?g|svg|webp|gif)$/i.test(figura)) {
		if (!alt) { // sin alt: se usa el nombre del archivo ("mesa-noche.png" → "mesa noche")
			alt = figura.split("/").pop().replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
		}
		var texto = ("Imagen de " + alt).replace(/"/g, "&quot;");
		return '<img src="' + figura + '" alt="' + texto + '" draggable="false" onerror="imagenFalta(this)" ' +
			'style="height:' + (alto || "1.2em") + ";width:" + (ancho || "auto") +
			';max-width:100%;object-fit:contain;vertical-align:middle">';
	}
	return figura;
}

// Plan B: si una imagen no carga, se cambia por un recuadro con su descripción
function imagenFalta(img) {
	var caja = document.createElement("span");
	caja.textContent = img.alt;
	var alto = img.style.height || "auto";
	var ancho = img.style.width && img.style.width !== "auto" ? img.style.width : alto;
	caja.style.cssText =
		"display:inline-flex;align-items:center;justify-content:center;text-align:center;" +
		"box-sizing:border-box;padding:4px;overflow:hidden;vertical-align:middle;max-width:100%;" +
		"border:2px dashed #8c8672;border-radius:12px;background:#fff;color:#343b38;" +
		"font:700 0.8rem/1.15 inherit;font-family:inherit;text-shadow:none;" +
		"height:" + alto + ";width:" + ancho;
	img.replaceWith(caja);
}

/* ---------- Sonidos de acierto / error (sin descargar nada) ----------
   Se generan con el navegador (Web Audio API).
   Solo suenan si el botón "Sonido" está activado. */
var audioCtx = null;

function tocarNotas(notas) {
	if (!sonidoActivado()) return;
	var Ctx = window.AudioContext || window.webkitAudioContext;
	if (!Ctx) return;
	audioCtx = audioCtx || new Ctx();
	var inicio = audioCtx.currentTime;
	notas.forEach(function (frecuencia, i) {
		var osc = audioCtx.createOscillator();
		var vol = audioCtx.createGain();
		osc.type = "sine";
		osc.frequency.value = frecuencia;
		vol.gain.setValueAtTime(0.0001, inicio + i * 0.15);
		vol.gain.exponentialRampToValueAtTime(0.25, inicio + i * 0.15 + 0.03);
		vol.gain.exponentialRampToValueAtTime(0.0001, inicio + i * 0.15 + 0.3);
		osc.connect(vol);
		vol.connect(audioCtx.destination);
		osc.start(inicio + i * 0.15);
		osc.stop(inicio + i * 0.15 + 0.32);
	});
}
function sonidoAcierto() { tocarNotas([523, 659, 784]); }
function sonidoError() { tocarNotas([260, 220]); }
function sonidoFinal() { tocarNotas([523, 659, 784, 1047]); }

// Abre la ventana "Nivel completado"
function nivelTerminado() {
	sonidoFinal();
	setTimeout(function () {
		document.getElementById("dlg-done").showModal();
	}, 700);
}