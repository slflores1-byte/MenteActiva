//Juego 2: Encuentra las parejas
var NIVELES_PAREJAS = {
	1: {
		columnas: 2,
		pares: [
			{ nombre: "manzana", figura: "img/encuentra-pareja/manzana.jpg", alt: "una manzana" },
			{ nombre: "naranja", figura: "img/encuentra-pareja/naranja.png", alt: "una naranja" }
		]
	},
	2: {
		// Nivel 2: 3 parejas
		columnas: 3,
		pares: [
			{ nombre: "manzana", figura: "img/encuentra-pareja/manzana.jpg", alt: "una manzana" },
			{ nombre: "perro", figura: "img/encuentra-pareja/perro.jpeg", alt: "un perro" },
			{ nombre: "naranja", figura: "img/encuentra-pareja/naranja.png", alt: "una naranja" }
		]
	}
};

(function () {
	var cfg = configDelNivel(NIVELES_PAREJAS);
	var tablero = juego.querySelector(".memgrid");
	var abiertas = [];
	var encontradas = 0;
	var totalParejas = cfg.pares.length;

	ponerTotal(totalParejas);
	tablero.className = "memgrid cols-" + cfg.columnas;

	// Cada pareja se duplica y se mezcla
	mezclarLista(cfg.pares.concat(cfg.pares)).forEach(function (par, i) {
		var tarjeta = document.createElement("button");
		tarjeta.className = "mem";
		tarjeta.type = "button";
		tarjeta.dataset.nombre = par.nombre;
		tarjeta.setAttribute("aria-label", "Tarjeta " + (i + 1) + ", boca abajo");
		tarjeta.innerHTML =
			'<span class="mem__back">?<small>Tarjeta ' + (i + 1) + "</small></span>" +
			'<span class="mem__front">' + contenido(par.figura, "2.2em", undefined, par.alt) + "</span>";
		tablero.appendChild(tarjeta);

		tarjeta.addEventListener("click", function () {
			var yaVisible = tarjeta.classList.contains("is-open") || tarjeta.classList.contains("is-found");
			if (abiertas.length >= 2 || yaVisible) return;

			tarjeta.classList.add("is-open");
			abiertas.push(tarjeta);
			if (abiertas.length < 2) return;

			if (abiertas[0].dataset.nombre === abiertas[1].dataset.nombre) {
				abiertas.forEach(function (t) { t.classList.remove("is-open"); t.classList.add("is-found"); });
				abiertas = [];
				encontradas++;
				ponerContador(encontradas);
				if (encontradas === totalParejas) {
					mostrarMensaje("¡Excelente! Encontró todas las parejas.", "ok");
					nivelTerminado();
				} else {
					sonidoAcierto();
					mostrarMensaje("¡Muy bien! Encontró una pareja.", "ok");
				}
			} else {
				sonidoError();
				mostrarMensaje("No son iguales. Recuerde dónde está cada imagen e intente otra vez.", "warn");
				setTimeout(function () {
					abiertas.forEach(function (t) { t.classList.remove("is-open"); });
					abiertas = [];
				}, 1200);
			}
		});
	});
})();