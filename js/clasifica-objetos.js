//Juego 3: Clasifica los objetos

var NIVELES_CLASIFICAR = {
    1: {
        columnas: 4,
        destinos: [
            { nombre: "Armario", figura: "img/clasifica-objetos/armario.jpeg" },
            { nombre: "Cama", figura: "img/clasifica-objetos/cama.jpeg" },
            { nombre: "Mesa de noche", figura: "img/clasifica-objetos/mesa-noche.jpeg" },
            { nombre: "Zapatero", figura: "img/clasifica-objetos/zapatero.jpeg" }
        ],
        objetos: [
            { nombre: "Camisa", figura: "img/clasifica-objetos/camisa.jpeg", destino: 0 },
            { nombre: "Zapatos", figura: "img/clasifica-objetos/zapatos.jpeg", destino: 3 },
            { nombre: "Almohada", figura: "img/clasifica-objetos/almohada.jpeg", destino: 1 },
            { nombre: "Libro", figura: "img/clasifica-objetos/libro.jpeg", destino: 2 },
            { nombre: "Pantalón", figura: "img/clasifica-objetos/pantalon.jpeg", destino: 0 },
            { nombre: "Reloj", figura: "img/clasifica-objetos/reloj.jpeg", destino: 2 }
        ]
    },
    2: {
        // Nivel 2: productos del supermercado
        columnas: 3,
        destinos: [
            { nombre: "Lácteos", figura: "img/clasifica-objetos/lacteos.jpeg", alt: "lácteos" },
            { nombre: "Frutas", figura: "img/clasifica-objetos/frutas.jpeg", alt: "frutas" },
            { nombre: "Verduras", figura: "img/clasifica-objetos/verduras.jpeg", alt: "verduras" }
        ],
        objetos: [
            { nombre: "Leche", figura: "img/clasifica-objetos/leche.jpeg", alt: "leche", destino: 0 },
            { nombre: "Queso", figura: "img/clasifica-objetos/queso.jpeg", alt: "queso", destino: 0 },
            { nombre: "Yogur", figura: "img/clasifica-objetos/yogur.jpeg", alt: "yogur", destino: 0 },
            { nombre: "Manzana", figura: "img/encuentra-pareja/manzana.jpg", alt: "una manzana", destino: 1 },
            { nombre: "Naranja", figura: "img/encuentra-pareja/naranja.png", alt: "una naranja", destino: 1 },
            { nombre: "Pera", figura: "img/clasifica-objetos/pera.jpeg", alt: "una pera", destino: 1 },
            { nombre: "Zanahoria", figura: "img/clasifica-objetos/zanahoria.jpeg", alt: "una zanahoria", destino: 2 },
            { nombre: "Tomate", figura: "img/clasifica-objetos/tomate.jpeg", alt: "un tomate", destino: 2 },
            { nombre: "Lechuga", figura: "img/clasifica-objetos/lechuga.jpeg", alt: "una lechuga", destino: 2 }
        ]
    }
};

// Tamaño de las imágenes
// clamp(mínimo, según el ancho de la pantalla, máximo)
var TAM_LUGAR = "clamp(80px, 11vw, 140px)";
var TAM_OBJETO = "clamp(64px, 7vw, 100px)";

(function () {
    var cfg = configDelNivel(NIVELES_CLASIFICAR);
    var seleccionado = null;
    var colocados = 0;
    var total = cfg.objetos.length;
    var arrastre = null;      // datos del objeto que se está arrastrando
    var evitarClic = false;   // evita que al soltar se cuente también como "toque"

    var zonaDestinos = juego.querySelector(".dests");
    var zonaObjetos = juego.querySelector(".items");
    ponerTotal(total);
    zonaDestinos.className = "dests cols-" + cfg.columnas;

    // Los lugares quedan en el orden de la lista
    cfg.destinos.forEach(function (d, i) {
        var boton = document.createElement("button");
        boton.className = "dest";
        boton.type = "button";
        boton.dataset.dest = i;
        boton.innerHTML =
            '<span class="dest__e" aria-hidden="true">' + contenido(d.figura, TAM_LUGAR, TAM_LUGAR, d.alt) + "</span>" +
            "<strong>" + d.nombre + '</strong><span class="dest__in"></span>';
        zonaDestinos.appendChild(boton);
    });

    // Los objetos se muestran en orden aleatorio
    mezclarLista(cfg.objetos).forEach(function (o) {
        var boton = document.createElement("button");
        boton.className = "item";
        boton.type = "button";
        boton.style.touchAction = "none"; // permite arrastrar con el dedo sin que se mueva la página
        boton.dataset.target = o.destino;
        boton.dataset.nombre = o.nombre;
        boton.innerHTML = '<span aria-hidden="true">' + contenido(o.figura, TAM_OBJETO, TAM_OBJETO, o.alt) + "</span> " + o.nombre;
        zonaObjetos.appendChild(boton);
    });

    var destinos = juego.querySelectorAll(".dest");

    //Lógica del juego

    function seleccionar(objeto) {
        juego.querySelectorAll(".item").forEach(function (x) { x.classList.remove("is-sel"); });
        objeto.classList.add("is-sel");
        seleccionado = objeto;
        destinos.forEach(function (d) { d.classList.add("is-ready"); });
        mostrarMensaje("Seleccionado: " + objeto.dataset.nombre + ". Ahora toque el lugar donde va.");
    }

    // Comprueba si el objeto va en ese lugar
    function intentarColocar(objeto, destino) {
        if (destino.dataset.dest !== objeto.dataset.target) {
            sonidoError();
            mostrarMensaje("Casi. Piense para qué sirve y pruebe en otro lugar.", "warn");
            return;
        }

        var etiqueta = document.createElement("span");
        etiqueta.textContent = "✓ " + objeto.dataset.nombre;
        destino.querySelector(".dest__in").appendChild(etiqueta);
        objeto.classList.add("is-gone");
        seleccionado = null;
        colocados++;
        ponerContador(colocados);
        destinos.forEach(function (d) { d.classList.remove("is-ready"); });

        if (colocados === total) {
            mostrarMensaje("¡Todos los objetos están en su lugar!", "ok");
            nivelTerminado();
        } else {
            sonidoAcierto();
            mostrarMensaje("¡Muy bien! Está en el lugar correcto.", "ok");
        }
    }

    //Tocar (o Enter con el teclado)

    juego.addEventListener("click", function (e) {
        if (evitarClic) return;
        var objeto = e.target.closest(".item");
        var destino = e.target.closest(".dest");

        if (objeto) { seleccionar(objeto); return; }
        if (!destino) return;

        if (!seleccionado) {
            mostrarMensaje("Primero toque un objeto de la lista.", "warn");
            return;
        }
        intentarColocar(seleccionado, destino);
    });

    //Arrastrar (mouse, dedo o lápiz)

    function lugarBajo(x, y) {
        var elemento = document.elementFromPoint(x, y);
        return elemento ? elemento.closest(".dest") : null;
    }

    juego.addEventListener("pointerdown", function (e) {
        var objeto = e.target.closest(".item");
        if (!objeto || objeto.classList.contains("is-gone")) return;
        if (e.pointerType === "mouse" && e.button !== 0) return;
        arrastre = { objeto: objeto, x0: e.clientX, y0: e.clientY, activo: false, fantasma: null, sobre: null };
        try { objeto.setPointerCapture(e.pointerId); } catch (err) { }
    });

    juego.addEventListener("pointermove", function (e) {
        if (!arrastre) return;

        if (!arrastre.activo) {
            if (Math.abs(e.clientX - arrastre.x0) < 8 && Math.abs(e.clientY - arrastre.y0) < 8) return;
            arrastre.activo = true;
            seleccionar(arrastre.objeto);
            mostrarMensaje("Suelte el objeto sobre el lugar donde va.");

            var fantasma = arrastre.objeto.cloneNode(true);
            fantasma.style.cssText =
                "position:fixed;margin:0;pointer-events:none;z-index:1000;opacity:.92;" +
                "box-shadow:0 8px 18px rgba(0,0,0,.3);width:" + arrastre.objeto.offsetWidth + "px;" +
                "height:" + arrastre.objeto.offsetHeight + "px";
            document.body.appendChild(fantasma);
            arrastre.fantasma = fantasma;
            arrastre.objeto.style.opacity = "0.4";
        }

        var f = arrastre.fantasma;
        f.style.left = e.clientX - f.offsetWidth / 2 + "px";
        f.style.top = e.clientY - f.offsetHeight / 2 + "px";

        var sobre = lugarBajo(e.clientX, e.clientY);
        if (sobre !== arrastre.sobre) {
            if (arrastre.sobre) arrastre.sobre.style.transform = "";
            if (sobre) sobre.style.transform = "scale(1.04)";
            arrastre.sobre = sobre;
        }
    });

    function soltar(e) {
        if (!arrastre) return;
        var a = arrastre;
        arrastre = null;
        if (!a.activo) return;

        evitarClic = true;
        setTimeout(function () { evitarClic = false; }, 80);

        a.fantasma.remove();
        a.objeto.style.opacity = "";
        if (a.sobre) a.sobre.style.transform = "";

        if (e.type === "pointercancel") return;
        var destino = lugarBajo(e.clientX, e.clientY);
        if (destino) intentarColocar(a.objeto, destino);
        else mostrarMensaje("Suelte el objeto sobre uno de los lugares de arriba.", "warn");
    }
    juego.addEventListener("pointerup", soltar);
    juego.addEventListener("pointercancel", soltar);
    juego.addEventListener("dragstart", function (e) { e.preventDefault(); });
})();