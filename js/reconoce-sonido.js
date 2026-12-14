// Juego 1: Reconoce el sonido
var NIVELES_SONIDO = {
	1: {
		rondas: [
			{ audio: "audio/pasillo.mp3", correcta: "Pasillo", opciones: ["Pasillo", "Salsa", "Sanjuanito"] },
			{ audio: "audio/salsa.mp3", correcta: "Salsa", opciones: ["Pasillo", "Salsa", "Sanjuanito"] },
			{ audio: "audio/sanjuanito.mp3", correcta: "Sanjuanito", opciones: ["Pasillo", "Salsa", "Sanjuanito"] }
		]
	},
	2: {
		// Nivel 2 reconocer el nombre de la canción
		modo: "tocar",
		rondas: [
			{ audio: "audio/n2-cancion1.mp3", correcta: "El aguacate", opciones: ["El aguacate", "Nuestro juramento", "Sombras"] },
			{ audio: "audio/n2-cancion2.mp3", correcta: "Nuestro juramento", opciones: ["El aguacate", "Nuestro juramento", "Sombras"] },
			{ audio: "audio/n2-cancion3.mp3", correcta: "Sombras", opciones: ["El aguacate", "Nuestro juramento", "Sombras"] }
		]
	}
};

(function () {
	var cfg = configDelNivel(NIVELES_SONIDO);
	var modoTocar = cfg.modo === "tocar";
	// Sorteo de las rondas
	var clave = "ma-son-ultima-n" + (juego.dataset.level || "1");
	var ultimoAudio = "";
	try { ultimoAudio = sessionStorage.getItem(clave) || ""; } catch (e) { }
	var cantidad = Math.min(cfg.cantidad || cfg.rondas.length, cfg.rondas.length);
	var lista, intentos = 0;
	do {
		lista = mezclarLista(cfg.rondas).slice(0, cantidad);
		intentos++;
	} while (cfg.rondas.length > 1 && String(lista[0].audio) === ultimoAudio && intentos < 30);
	try { sessionStorage.setItem(clave, String(lista[0].audio)); } catch (e) { }
	var rondas = lista.length;

	var aciertos = 0;
	var bloqueado = false;
	var ultimaPosicion = -1

	var caja = juego.querySelector(".options");
	var reproductor = new Audio();
	var onda = juego.querySelector(".wave");
	var botonEscuchar = document.getElementById("play-frag");

	ponerTotal(rondas);

	function detenerAudio() {
		reproductor.pause();
		reproductor.currentTime = 0;
		onda.classList.remove("playing");
		botonEscuchar.textContent = "▶ Escuchar fragmento";
	}

	reproductor.addEventListener("ended", detenerAudio);
	reproductor.addEventListener("error", function () {
		detenerAudio();
		mostrarMensaje("No se encontró el archivo de audio: " + reproductor.getAttribute("src"), "warn");
	});

	// Prepara la ronda, carga su audio y arma las opciones en orden aleatorio.
	function prepararRonda(n) {
		var ronda = lista[n];
		detenerAudio();
		reproductor.src = Array.isArray(ronda.audio)
			? ronda.audio[Math.floor(Math.random() * ronda.audio.length)]
			: ronda.audio;

		var opciones, posicion;
		do {
			opciones = mezclarLista(ronda.opciones);
			posicion = opciones.indexOf(ronda.correcta);
		} while (posicion === ultimaPosicion && opciones.length > 1);
		ultimaPosicion = posicion;

		caja.innerHTML = "";
		opciones.forEach(function (nombre) {
			var boton = document.createElement("button");
			boton.className = modoTocar ? "opt" : "opt opt--drop";
			boton.type = "button";
			if (nombre === ronda.correcta) boton.dataset.correct = "true";
			boton.innerHTML = modoTocar
				? '<span class="ico">♫</span><strong>' + nombre + '</strong><span class="btn btn--primary btn--block">✓ Elegir</span>'
				: "<strong>" + nombre + "</strong><small>Suelte aquí el sonido</small>";
			caja.appendChild(boton);
		});
	}

	function responder(opcion) {
		if (bloqueado) return;

		if (!opcion.dataset.correct) {
			opcion.classList.add("is-bad");
			sonidoError();
			mostrarMensaje("Casi. Escuche con calma y pruebe de nuevo. Puede usar la pista.", "warn");
			setTimeout(function () { opcion.classList.remove("is-bad"); }, 1200);
			return;
		}

		opcion.classList.add("is-ok");
		aciertos++;
		bloqueado = true;

		if (aciertos >= rondas) {
			detenerAudio();
			ponerContador(rondas);
			mostrarMensaje("¡Excelente! Completó todo el nivel.", "ok");
			nivelTerminado();
			return;
		}

		sonidoAcierto();
		mostrarMensaje("¡Muy bien! Respuesta correcta. Siga con el siguiente.", "ok");
		ponerContador(aciertos + 1);
		setTimeout(function () {
			prepararRonda(aciertos);
			bloqueado = false;
			mostrarMensaje("Fragmento " + (aciertos + 1) + ". Pulse «Escuchar fragmento».");
		}, 1200);
	}

	caja.addEventListener("click", function (e) {
		var opcion = e.target.closest(".opt");
		if (opcion) responder(opcion);
	});

	// Arrastrar y soltar
	var ficha = document.getElementById("dragchip"); // solo existe en los niveles con arrastre
	if (ficha) {
		ficha.addEventListener("dragstart", function (e) {
			e.dataTransfer.setData("text", "s");
		});
	}
	caja.addEventListener("dragover", function (e) {
		var destino = e.target.closest(".opt--drop");
		if (destino) { e.preventDefault(); destino.classList.add("is-over"); }
	});
	caja.addEventListener("dragleave", function (e) {
		var destino = e.target.closest(".opt--drop");
		if (destino) destino.classList.remove("is-over");
	});
	caja.addEventListener("drop", function (e) {
		var destino = e.target.closest(".opt--drop");
		if (!destino) return;
		e.preventDefault();
		destino.classList.remove("is-over");
		responder(destino);
	});

	// Botón "Escuchar fragmento" si ya suena, lo detiene
	botonEscuchar.addEventListener("click", function () {
		if (!sonidoActivado()) {
			mostrarMensaje("El sonido está desactivado. Actívelo con el botón «Sonido» para escuchar el fragmento.", "warn");
			return;
		}
		if (!reproductor.paused) {
			detenerAudio();
			return;
		}
		reproductor.play().then(function () {
			onda.classList.add("playing");
			botonEscuchar.textContent = "⏸ Detener";
			mostrarMensaje("Escuchando el fragmento… puede repetirlo las veces que quiera.");
		}).catch(function () {
			mostrarMensaje("No se pudo reproducir el audio. Revise que el archivo exista en la carpeta audio/.", "warn");
		});
	});

	prepararRonda(0);
})();