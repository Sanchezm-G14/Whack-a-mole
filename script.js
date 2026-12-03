// PAGINA DE INICIO EFECTO TYPEWRITER
const elementoAutoras = document.getElementById('autoras');
const typewriter = new Typewriter(elementoAutoras, {
    loop: true
});

typewriter
    .typeString('Desarrollado por...')
    .pauseFor(1000)
    .deleteAll()
    .typeString('Ximena León Gómez')
    .pauseFor(1800)
    .deleteAll()
    .typeString('Naomi Sánchez Melchor')
    .pauseFor(1800)
    .deleteAll()
    .start();

// JUEGO
const META_PUNTOS = 50;
let puntajes = { 1: 0, 2: 0 };
let juegoActivo = false;
let intervalos = { 1: null, 2: null };
    //Para que las imagenes no interfieran con las figuras activas en el juego
let timeoutsOcultar = {
  1: [null, null, null, null, null, null],
  2: [null, null, null, null, null, null]
};
let timeoutsMazo = {
  1: [null, null, null, null, null, null],
  2: [null, null, null, null, null, null]
};

// Teclas para jugar 
const TECLAS_J1 = ['q', 'w', 'a', 's', 'z', 'x'];
const TECLAS_J2 = ['o', 'p', 'k', 'l', 'n', 'm'];

// NAVEGACIÓN ENTRE PANTALLAS
function cambiarPantalla(idPantalla) {
  // Detener el juego si se sale de la pantalla
  if (idPantalla !== 'pantalla-juego') {
    pausarJuego();
  }

  document.querySelectorAll('.pantalla').forEach(seccion => {
    seccion.classList.remove('activa');
  });

  document.getElementById(idPantalla).classList.add('activa');
}

function salirAlInicio() {
  reiniciarJuego();
  cambiarPantalla('pantalla-inicio');
}

// CONTROLES DE PARTIDA
function iniciarJuego() {
  if (juegoActivo) return;
  juegoActivo = true;

  // Tiempo en el que aparece un personaje en ms
  intervalos[1] = setInterval(() => mostrarPersonajeAleatorio(1), 800);
  intervalos[2] = setInterval(() => mostrarPersonajeAleatorio(2), 800);
}

function pausarJuego() {
  juegoActivo = false;
  clearInterval(intervalos[1]);
  clearInterval(intervalos[2]);
  
  [1, 2].forEach(jugador => {
    timeoutsOcultar[jugador].forEach(t => clearTimeout(t));
  });
}

function reiniciarJuego() {
  pausarJuego();
  puntajes = { 1: 0, 2: 0 };
  actualizarMarcador(1);
  actualizarMarcador(2);

  // Esconder todos los personajes activos
  document.querySelectorAll('.hoyo').forEach(hoyo => {
    hoyo.classList.remove('activo');
    hoyo.classList.remove('golpeado');
  });  

  // Ocultar avisos de ganador al reiniciar
  document.querySelectorAll('.banner-ganador').forEach(banner => {
    banner.classList.remove('visible');
  });
}

// MECÁNICA DE APARICIÓN Y GOLPE
function mostrarPersonajeAleatorio(jugador) {
  if (!juegoActivo) return;

  const hoyos = document.querySelectorAll(`#grid-j${jugador} .hoyo`);
  const indiceAleatorio = Math.floor(Math.random() * hoyos.length);
  const hoyoSeleccionado = hoyos[indiceAleatorio];

  // Si ya está activo, no hacer nada
  if (hoyoSeleccionado.classList.contains('activo')) return;

  hoyoSeleccionado.classList.add('activo');

  // El personaje se esconde 
  clearTimeout(timeoutsOcultar[jugador][indiceAleatorio]);
  timeoutsOcultar[jugador][indiceAleatorio] = setTimeout(() => {
    hoyoSeleccionado.classList.remove('activo');
  }, 1000);
}

function mostrarMazo(jugador, indice) {
  const hoyo = document.querySelector(`#grid-j${jugador} .hoyo[data-index="${indice}"]`);
  if (!hoyo) return;

  hoyo.classList.add('golpeado');

  clearTimeout(timeoutsMazo[jugador][indice]);
  timeoutsMazo[jugador][indice] = setTimeout(() => {
    hoyo.classList.remove('golpeado');
  }, 180);
}

function golpearHoyo(jugador, indice) {
  if (!juegoActivo) return;

  const hoyo = document.querySelector(`#grid-j${jugador} .hoyo[data-index="${indice}"]`);
  if (!hoyo) return;

  // Siempre muestra el mazo al presionar la tecla del hoyo
  mostrarMazo(jugador, indice);

  // Suma punto solo si el personaje estaba activo en ese hoyo
  if (hoyo.classList.contains('activo')) {
    clearTimeout(timeoutsOcultar[jugador][indice]);
    hoyo.classList.remove('activo');
    puntajes[jugador]++;
    actualizarMarcador(jugador);
    verificarGanador(jugador);
  }
}

function actualizarMarcador(jugador) {
  const textoFormateado = String(puntajes[jugador]).padStart(2, '0');
  document.getElementById(`score-j${jugador}`).textContent = `${textoFormateado}/${META_PUNTOS}`;
}

function verificarGanador(jugador) {
  if (puntajes[jugador] >= META_PUNTOS) {
    pausarJuego();

    const bannerGanador = document.getElementById(`ganador-j${jugador}`);
    if (bannerGanador) {
      bannerGanador.classList.add('visible');
    }

    const nombre = jugador === 1 ? "Jugador 1 (Conejo)" : "Jugador 2 (Topo)";
    
    // CONECTAR AQUÍ CON BACKEND EN PYTHON (Ej. enviar resultados por fetch)
    // guardarPartidaEnPython(puntajes[1], puntajes[2]);

    setTimeout(() => {
      alert(`¡Victoria para el ${nombre}!`);
    }, 100);
    //Falta agregar imagen de festejo llamada ganador 
  }
}

// CONTROL CON TECLADO
document.addEventListener('keydown', (e) => {
  const tecla = e.key.toLowerCase();
  
  if (TECLAS_J1.includes(tecla)) {
    golpearHoyo(1, TECLAS_J1.indexOf(tecla));
  } else if (TECLAS_J2.includes(tecla)) {
    golpearHoyo(2, TECLAS_J2.indexOf(tecla));
  }
});