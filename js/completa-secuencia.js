//Juego 4: Completa la secuencia
var NOMBRES_FIGURAS = {
    "img/completa-secuencia/circulo.jpeg": "un círculo",
    "img/completa-secuencia/cuadrado.jpeg": "un cuadrado",
    "img/completa-secuencia/triangulo.jpeg": "un triángulo",
    "img/completa-secuencia/rombo.jpeg": "un rombo"
};

var CIR = "img/completa-secuencia/circulo.jpeg";
var CUA = "img/completa-secuencia/cuadrado.jpeg";
var TRI = "img/completa-secuencia/triangulo.jpeg";

var NIVELES_SECUENCIA = {
    1: {
        cantidad: 1,
        secuencias: [
            {
                fichas: [CIR, CUA, CIR, CUA],
                opciones: [CIR, TRI, CUA],
                correcta: CIR
            },
            {
                fichas: [TRI, CIR, TRI, CIR],
                opciones: [TRI, CIR, CUA],
                correcta: TRI
            },
            {
                fichas: [CUA, TRI, CUA, TRI],
                opciones: [CUA, CIR, TRI],
                correcta: CUA
            },
            {
                fichas: [
                    "img/completa-secuencia/rombo.jpeg",
                    CIR,
                    "img/completa-secuencia/rombo.jpeg",
                    CIR
                ],
                opciones: [
                    "img/completa-secuencia/rombo.jpeg",
                    CUA,
                    CIR
                ],
                correcta: "img/completa-secuencia/rombo.jpeg"
            },
            {
                fichas: [CUA, CUA, CIR, CUA, CUA],
                opciones: [CIR, TRI, CUA],
                correcta: CIR
            },
            {
                fichas: [TRI, TRI, CUA, TRI, TRI],
                opciones: [CUA, CIR, TRI],
                correcta: CUA
            },
            {
                fichas: [CIR, TRI, CUA, CIR, TRI],
                opciones: [CUA, CIR, TRI],
                correcta: CUA
            },
            {
                fichas: [CUA, CIR, TRI, CUA, CIR],
                opciones: [TRI, CUA, CIR],
                correcta: TRI
            }
        ]
    },
    2: {
        // Nivel 2 "Números y figuras"
        grupos: [
            [ // números
                { fichas: ["2", "4", "6"], opciones: ["7", "8", "10"], correcta: "8" },
                { fichas: ["1", "3", "5"], opciones: ["6", "7", "9"], correcta: "7" },
                { fichas: ["5", "10", "15"], opciones: ["18", "20", "25"], correcta: "20" },
                { fichas: ["10", "8", "6"], opciones: ["3", "4", "5"], correcta: "4" },
                { fichas: ["3", "6", "9"], opciones: ["10", "12", "15"], correcta: "12" },
                { fichas: ["1", "2", "3"], opciones: ["4", "5", "6"], correcta: "4" }
            ],
            [ // figuras
                { fichas: [TRI, CIR, TRI, CIR], opciones: [CIR, CUA, TRI], correcta: TRI },
                { fichas: [CUA, TRI, CUA, TRI], opciones: [TRI, CUA, CIR], correcta: CUA },
                { fichas: [CIR, CUA, CIR, CUA], opciones: [CUA, TRI, CIR], correcta: CIR },
                { fichas: [CIR, CIR, CUA, CIR, CIR], opciones: [CIR, TRI, CUA], correcta: CUA },
                { fichas: [TRI, TRI, CIR, TRI, TRI], opciones: [TRI, CUA, CIR], correcta: CIR },
                { fichas: [CIR, CUA, TRI, CIR, CUA], opciones: [CUA, CIR, TRI], correcta: TRI }
            ]
        ]
    }
};

(function () {
    var cfg = configDelNivel(NIVELES_SECUENCIA);
    var aciertos = 0;

    var clave = "ma-seq-ultima-n" + (juego.dataset.level || "1");

    // Elige una secuencia de la lista
    function sortear(lista, k) {
        var ultima = "";
        try { ultima = sessionStorage.getItem(k) || ""; } catch (e) { }
        var elegida;
        do {
            elegida = lista[Math.floor(Math.random() * lista.length)];
        } while (lista.length > 1 && elegida.fichas.join("") === ultima);
        try { sessionStorage.setItem(k, elegida.fichas.join("")); } catch (e) { }
        return elegida;
    }

    var elegidas;
    if (cfg.grupos) {
        elegidas = cfg.grupos.map(function (grupo, g) { return sortear(grupo, clave + "-g" + g); });
    } else {
        var ultimaPrimera = "";
        try { ultimaPrimera = sessionStorage.getItem(clave) || ""; } catch (e) { }
        var cantidad = Math.min(cfg.cantidad || 1, cfg.secuencias.length);
        do {
            elegidas = mezclarLista(cfg.secuencias).slice(0, cantidad);
        } while (cfg.secuencias.length > cantidad && elegidas[0].fichas.join("") === ultimaPrimera);
        try { sessionStorage.setItem(clave, elegidas[0].fichas.join("")); } catch (e) { }
    }
    var total = elegidas.length;
    var flecha = '<span class="arrow" aria-hidden="true">→</span>';

    ponerTotal(total);

    elegidas.forEach(function (s, n) {
        var fichas = s.fichas.map(function (f) {
            return '<span class="tile">' + contenido(f, "1.6em", undefined, NOMBRES_FIGURAS[f]) + "</span>";
        }).join(flecha);

        var opciones = mezclarLista(s.opciones).map(function (op, i) {
            return '<button class="opt tile" type="button"' + (op === s.correcta ? ' data-correct="true"' : "") + ">" +
                contenido(op, "1.6em", undefined, NOMBRES_FIGURAS[op]) + '<small class="abc">' + String.fromCharCode(65 + i) + "</small></button>";
        }).join("");

        var bloque = document.createElement("section");
        bloque.className = "card seq";
        bloque.setAttribute("data-seq", "");
        bloque.innerHTML =
            "<h3>Secuencia " + (n + 1) + "</h3>" +
            '<div class="tiles">' + fichas + flecha + '<span class="tile tile--q">?</span></div>' +
            '<p class="muted"><strong>Elija lo que falta:</strong></p>' +
            '<div class="optrow">' + opciones + "</div>";
        juego.appendChild(bloque);
    });

    juego.addEventListener("click", function (e) {
        var opcion = e.target.closest(".opt");
        if (!opcion) return;
        if (opcion.closest(".seq.is-done")) return; // esa secuencia ya está resuelta

        if (!opcion.dataset.correct) {
            opcion.classList.add("is-bad");
            sonidoError();
            mostrarMensaje("Casi. Mire con calma y pruebe de nuevo. Puede usar la pista.", "warn");
            setTimeout(function () { opcion.classList.remove("is-bad"); }, 1200);
            return;
        }

        opcion.classList.add("is-ok");
        opcion.closest("[data-seq]").classList.add("is-done");
        aciertos++;
        ponerContador(aciertos);

        if (aciertos >= total) {
            mostrarMensaje("¡Excelente! Completó todo el nivel.", "ok");
            nivelTerminado();
        } else {
            sonidoAcierto();
            mostrarMensaje("¡Muy bien! Respuesta correcta. Siga con la siguiente.", "ok");
        }
    });
})();