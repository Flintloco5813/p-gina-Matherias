// ===== 🏫 MUEBLES DEL COLEGIO: casilleros, puertas y mural con más detalle =====
// Se carga en index.html antes del dibujo del mapa:  <script src="muebles.js"></script>
// index.html llama a estas funciones al dibujar cada casilla (si este archivo no está, usa el dibujo simple de antes):
//   MUEBLES.casillero(X, Y, x, y)             → casilla 'L': casillero metálico con marco, rejillas, manilla, placa con
//                                               número, brillo y algún detalle distinto (calcomanías, candado…)
//   MUEBLES.puerta(X, Y, x, y, opciones)      → casilla 'E': puerta con marco, paneles, ventanita de vidrio, manilla y
//                                               protector; opciones = { color, claro, cerrada } (las salas del hall
//                                               mantienen su color; las cerradas se ven en madera oscura)
//   MUEBLES.mural(X, Y, x, y)                 → casilla 'M': corcho con marco de madera continuo, notas, fotos, chinches
// Todas devuelven true si dibujaron. Usan rect() y ctx del juego (así estetica.js les pone contorno y sombra).
(function () {
  'use strict';
  if (window.MUEBLES || typeof rect !== 'function') return;
  const T = 32;
  const h = (x, y, s) => { const r = Math.sin(x * 12.9898 + y * 78.233 + (s || 0) * 37.719) * 43758.5453; return r - Math.floor(r); };   // azar fijo por casilla (parejo en 0‒1)
  const rgb = c => [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16));
  const hex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const luz = (c, t) => hex(rgb(c).map(v => v + (255 - v) * t));
  const osc = (c, t) => hex(rgb(c).map(v => v * (1 - t)));
  const R = (x, y, w, hh, c) => rect(x, y, w, hh, c);

  // ---------------------------------------------------------------- 🔵 CASILLERO
  const COLORES_CASILLERO = ['#3b6ea5', '#3b6ea5', '#3b6ea5', '#3a7f8c', '#3b6ea5', '#5a62a8'];   // la mayoría azul, algunos turquesa o índigo
  function casillero(X, Y, x, y) {
    const base = COLORES_CASILLERO[Math.floor(h(x, y, 1) * COLORES_CASILLERO.length)];
    // cuerpo con marco metálico
    R(X, Y, T, T, osc(base, .35));                                           // separación entre casilleros
    R(X + 1, Y, T - 2, T - 1, base);
    R(X + 1, Y, 2, T - 1, luz(base, .22)); R(X + T - 3, Y, 2, T - 1, osc(base, .2));
    // puerta (un poco hundida) con brillo diagonal
    R(X + 4, Y + 2, T - 8, T - 6, luz(base, .1));
    R(X + 4, Y + 2, T - 8, 1, luz(base, .35)); R(X + 4, Y + T - 5, T - 8, 1, osc(base, .3));
    R(X + 6, Y + 3, 2, T - 9, 'rgba(255,255,255,.18)'); R(X + 9, Y + 3, 1, T - 9, 'rgba(255,255,255,.1)');
    // rejillas de ventilación
    for (let i = 0; i < 3; i++) { R(X + 9, Y + 5 + i * 3, 14, 1, osc(base, .45)); R(X + 9, Y + 6 + i * 3, 14, 1, luz(base, .3)); }
    // placa con número
    R(X + 12, Y + 16, 8, 5, '#e9ecef'); R(X + 12, Y + 20, 8, 1, '#adb5bd');
    const num = (x * 7 + y * 3) % 90 + 10; R(X + 13 + (num % 3), Y + 17, 1, 3, '#495057'); R(X + 16 + (num % 2), Y + 17, 1, 3, '#495057'); R(X + 18, Y + 17, 1, 3, '#495057');
    // manilla
    R(X + T - 10, Y + 17, 3, 7, '#ced4da'); R(X + T - 10, Y + 17, 1, 7, '#ffffff'); R(X + T - 8, Y + 18, 1, 6, '#868e96');
    // bisagras
    R(X + 4, Y + 5, 1, 3, '#adb5bd'); R(X + 4, Y + T - 10, 1, 3, '#adb5bd');
    // detalle distinto en algunos casilleros
    const d = h(x, y, 7);
    if (d < .07) { R(X + 6, Y + 22, 5, 5, '#ffd43b'); R(X + 7, Y + 23, 1, 1, '#495057'); R(X + 9, Y + 23, 1, 1, '#495057'); R(X + 7, Y + 25, 3, 1, '#495057'); }      // calcomanía carita
    else if (d < .13) { R(X + 6, Y + 22, 6, 4, '#ff6b9d'); R(X + 7, Y + 21, 1, 1, '#ff6b9d'); R(X + 10, Y + 21, 1, 1, '#ff6b9d'); }                                   // calcomanía corazón
    else if (d < .21) { R(X + T - 11, Y + 24, 5, 4, '#f1c40f'); R(X + T - 10, Y + 22, 3, 2, '#adb5bd'); }                                                           // candadito
    else if (d < .27) { R(X + 6, Y + 22, 7, 3, '#69db7c'); R(X + 7, Y + 23, 5, 1, '#2b8a3e'); }                                                                     // calcomanía estrella verde
    // sombra al pie
    R(X + 1, Y + T - 1, T - 2, 1, 'rgba(0,0,0,.25)');
    return true;
  }

  // ---------------------------------------------------------------- 🚪 PUERTA
  function puerta(X, Y, x, y, o) {
    o = o || {};
    const cerrada = !!o.cerrada, conColor = !!o.color && !cerrada;
    const hoja = conColor ? o.color : (cerrada ? '#6d4c2f' : '#9c6a3a');
    const panel = conColor ? (o.claro || luz(o.color, .2)) : luz(hoja, .14);
    // marco de madera
    R(X, Y, T, T, '#5c3a1a');
    R(X + 1, Y, T - 2, T, '#7a4f2a'); R(X + 1, Y, 1, T, '#9c6a3a'); R(X + T - 2, Y, 1, T, '#4a2c14');
    // hoja de la puerta
    R(X + 3, Y + 2, T - 6, T - 2, hoja);
    R(X + 3, Y + 2, 1, T - 2, luz(hoja, .2)); R(X + T - 4, Y + 2, 1, T - 2, osc(hoja, .25));
    // ventanita de vidrio con reflejo (arriba)
    R(X + 7, Y + 4, T - 14, 9, osc(hoja, .35));
    R(X + 8, Y + 5, T - 16, 7, cerrada ? '#7d8a96' : '#bfe3f2');
    R(X + 9, Y + 6, 2, 5, 'rgba(255,255,255,.75)'); R(X + 12, Y + 6, 1, 3, 'rgba(255,255,255,.5)');
    R(X + T / 2 - 1, Y + 5, 1, 7, osc(hoja, .35));
    // panel con relieve (abajo)
    R(X + 7, Y + 16, T - 14, 10, osc(panel, .12));
    R(X + 8, Y + 17, T - 16, 8, panel); R(X + 8, Y + 17, T - 16, 1, luz(panel, .3)); R(X + 8, Y + 24, T - 16, 1, osc(panel, .25));
    // manilla dorada y protector metálico
    R(X + T - 9, Y + 16, 3, 4, '#c9a227'); R(X + T - 9, Y + 16, 3, 1, '#ffe27a'); R(X + T - 10, Y + 18, 2, 1, '#c9a227');
    R(X + 4, Y + T - 3, T - 8, 3, '#adb5bd'); R(X + 4, Y + T - 3, T - 8, 1, '#dee2e6');
    // bisagras
    R(X + 3, Y + 6, 2, 3, '#c9a227'); R(X + 3, Y + T - 9, 2, 3, '#c9a227');
    return true;
  }

  // ---------------------------------------------------------------- 📌 MURAL
  const NOTAS = ['#ffeaa7', '#fab1a0', '#81ecec', '#a29bfe', '#ffd6e7', '#c3fae8', '#fff3bf'];
  const CHINCHES = ['#e03131', '#1971c2', '#2f9e44', '#f08c00', '#ae3ec9'];
  function mural(X, Y, x, y) {
    const M = (typeof MAP !== 'undefined' && MAP) || [];
    const esM = (dx) => M[y] && M[y][x + dx] === 'M';
    const izq = !esM(-1), der = !esM(1);
    // corcho con textura
    R(X, Y, T, T, '#c4925a');
    for (let i = 0; i < 26; i++) R(X + Math.floor(h(x, y, i) * T), Y + 3 + Math.floor(h(y, x, i) * (T - 6)), 1, 1, i % 2 ? '#a8763f' : '#dcae78');
    // marco de madera continuo (arriba y abajo siempre; a los lados solo en las puntas)
    R(X, Y, T, 3, '#7a4f2a'); R(X, Y, T, 1, '#a9743c');
    R(X, Y + T - 4, T, 4, '#7a4f2a'); R(X, Y + T - 4, T, 1, '#a9743c'); R(X, Y + T - 1, T, 1, '#4a2c14');
    if (izq) { R(X, Y, 3, T, '#7a4f2a'); R(X, Y, 1, T, '#a9743c'); }
    if (der) { R(X + T - 3, Y, 3, T, '#7a4f2a'); R(X + T - 1, Y, 1, T, '#4a2c14'); }
    // guirnalda de banderitas en la parte de arriba
    for (let k = 0; k < 4; k++) { const bx = X + 2 + k * 8; R(bx, Y + 3, 5, 1, '#5c3a1a'); R(bx + 1, Y + 4, 3, 2, ['#ff6b6b', '#ffd43b', '#69db7c', '#4dabf7'][(k + x) % 4]); R(bx + 2, Y + 6, 1, 1, ['#ff6b6b', '#ffd43b', '#69db7c', '#4dabf7'][(k + x) % 4]); }
    // notas, foto y tarjeta (cambian según la casilla)
    const v = h(x, y, 3);
    const nota = (nx, ny, w, hh, c, s) => {
      R(nx + 1, ny + 1, w, hh, 'rgba(60,35,10,.3)'); R(nx, ny, w, hh, c);
      for (let l = 0; l < Math.floor((hh - 4) / 3); l++) R(nx + 2, ny + 4 + l * 3, w - 4 - ((l + s) % 2) * 2, 1, 'rgba(60,60,80,.35)');
      R(nx + Math.floor(w / 2) - 1, ny - 1, 2, 2, CHINCHES[(s + x) % CHINCHES.length]); R(nx + Math.floor(w / 2) - 1, ny - 1, 1, 1, '#ffffff');
    };
    if (v < .34) {
      nota(X + 4, Y + 9, 11, 11, NOTAS[(x * 3) % NOTAS.length], 0);
      nota(X + 17, Y + 12, 11, 13, NOTAS[(x * 3 + 2) % NOTAS.length], 1);
    } else if (v < .67) {
      // foto con borde blanco (paisaje) + nota chica
      R(X + 6, Y + 11, 13, 11, 'rgba(60,35,10,.3)'); R(X + 5, Y + 10, 13, 11, '#ffffff'); R(X + 6, Y + 11, 11, 7, '#74c0fc'); R(X + 6, Y + 15, 11, 3, '#51cf66'); R(X + 13, Y + 12, 2, 2, '#ffd43b');
      R(X + 10, Y + 9, 2, 2, CHINCHES[(x + 1) % CHINCHES.length]);
      nota(X + 21, Y + 14, 8, 9, NOTAS[(x + 4) % NOTAS.length], 2);
    } else {
      // tarjeta grande con dibujo de estrella + nota
      nota(X + 3, Y + 10, 14, 15, '#ffffff', 3);
      R(X + 9, Y + 14, 2, 1, '#fab005'); R(X + 8, Y + 15, 4, 2, '#fab005'); R(X + 7, Y + 16, 6, 1, '#fab005'); R(X + 8, Y + 17, 1, 2, '#fab005'); R(X + 11, Y + 17, 1, 2, '#fab005');
      nota(X + 20, Y + 9, 9, 10, NOTAS[(x + 5) % NOTAS.length], 4);
    }
    return true;
  }

  window.MUEBLES = { casillero, puerta, mural };
})();
