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

// SONIDOS
const sonidoGolpe = new Audio('sonidos/bienMartillo.mp3');
const sonidoVictoria = new Audio('sonidos/victoria.mp3');
const sonidoFallo = new Audio('sonidos/falloMartillo.mp3');

function reproducirEfecto(audio) {
  audio.currentTime = 0;
  audio.play().catch(() => {}); // Evita errores en consola si el navegador bloquea el autoplay
}

// JUEGO
const META_PUNTOS = 100;
let puntajes = { 1: 0, 2: 0 };
let p = { 1: 1, 2: 1 };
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
const TECLAS_J2 = ['i', 'o', 'k', 'l', ',', '.'];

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

// 800ms en racha 1 -> 400ms en racha 5
function obtenerVelocidad(jugador) {
  return Math.max(400, 800 - (p[jugador] - 1) * 100);
}

// 1000ms en racha 1 -> 600ms en racha 5
function obtenerTiempoVisible(jugador) {
  return Math.max(600, 1000 - (p[jugador] - 1) * 100);
}

// Inicia o actualiza el intervalo de aparición de un jugador
function actualizarIntervaloJugador(jugador) {
  clearInterval(intervalos[jugador]);
  clearTimeout(intervalos[jugador]);

  if (!juegoActivo) return;

  const velocidad = obtenerVelocidad(jugador);
  intervalos[jugador] = setInterval(() => {
    mostrarPersonajeAleatorio(jugador);
  }, velocidad);
}

function iniciarJuego() {
  if (juegoActivo) return;
  juegoActivo = true;

  // Tiempo en el que aparece un personaje en ms
  actualizarIntervaloJugador(1);
  actualizarIntervaloJugador(2);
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
  p = { 1: 1, 2: 1 };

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

  // El personaje se esconde según la velocidad del nivel actual
  const tiempoVisible = obtenerTiempoVisible(jugador);

  clearTimeout(timeoutsOcultar[jugador][indiceAleatorio]);
  timeoutsOcultar[jugador][indiceAleatorio] = setTimeout(() => {
    hoyoSeleccionado.classList.remove('activo');
  }, tiempoVisible);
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

  mostrarMazo(jugador, indice);

  // Suma punto si el personaje estaba activo
  if (hoyo.classList.contains('activo')) {
    reproducirEfecto(sonidoGolpe);
    clearTimeout(timeoutsOcultar[jugador][indice]);
    hoyo.classList.remove('activo');

    const velocidadAnterior = obtenerVelocidad(jugador);

    puntajes[jugador] = puntajes[jugador] + p[jugador];
    p[jugador] = Math.min(p[jugador] + 1, 5);
    actualizarMarcador(jugador);
    verificarGanador(jugador);

    // Si cruzó un umbral (10, 20, 30...) y el juego sigue, acelera el intervalo
    if (juegoActivo && obtenerVelocidad(jugador) !== velocidadAnterior) {
      actualizarIntervaloJugador(jugador);
    }
  } 
  // Penalización de 1 segundo y menos 1 puntos si golpea un hoyo vacío
  else {
    reproducirEfecto(sonidoFallo);
    p[jugador] = 1;
    puntajes[jugador] = Math.max(0, puntajes[jugador] - 1);
    actualizarMarcador(jugador);
    clearInterval(intervalos[jugador]);
    clearTimeout(intervalos[jugador]);

    intervalos[jugador] = setTimeout(() => {
      actualizarIntervaloJugador(jugador); // Retoma con la velocidad de su puntaje actual
    }, 1000);
  }
}

function actualizarMarcador(jugador) {
  const textoFormateado = String(puntajes[jugador]).padStart(2, '0');
  document.getElementById(`score-j${jugador}`).textContent = `${textoFormateado}/${META_PUNTOS}`;
}

function verificarGanador(jugador) {
  if (puntajes[jugador] >= META_PUNTOS) {
    pausarJuego();
    reproducirEfecto(sonidoVictoria);

    const bannerGanador = document.getElementById(`ganador-j${jugador}`);
    if (bannerGanador) {
      bannerGanador.classList.add('visible');
    }

    const nombre = jugador === 1 ? "Jugador 1 (Conejo)" : "Jugador 2 (Topo)";
    
    setTimeout(() => {
      alert(`¡Victoria para el ${nombre}!`);
    }, 3000);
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

// CONTROL CON CLICK EN HUECOS
document.querySelectorAll('.hoyo').forEach(hoyo => {
  hoyo.addEventListener('click', () => {
    const gridPadre = hoyo.closest('#grid-j1, #grid-j2');
    if (!gridPadre) return;

    const jugador = gridPadre.id === 'grid-j1' ? 1 : 2;
    const indice = parseInt(hoyo.getAttribute('data-index'), 10);

    golpearHoyo(jugador, indice);
  });
});
