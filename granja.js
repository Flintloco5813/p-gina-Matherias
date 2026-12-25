// ===== 🏡 GRANJA DE MASCOTAS · lugar nuevo arriba del 🏕️ CAMPING =====
// Se carga en index.html DESPUÉS de naturaleza.js y mascotas.js (y antes de transportador.js y mapa.js):
//   <script src="granja.js"></script>
// En el camping, el sendero de las carpas sigue hacia la esquina de ARRIBA A LA IZQUIERDA, hasta un arco de madera:
// por ahí se entra a la 🏡 GRANJA (un lugar aparte; al salir por abajo vuelves al camping). Ahí hay:
//   · 🧑‍🌾 el GRANJERO (ESPACIO frente a él): arriendas la granja (10 💎 al mes) y dejas o sacas a tus mascotas.
//   · 🐾 el CORRAL DE MASCOTAS: tus mascotas que están en la granja pasean, comen y duermen ahí.
//   · 🏠 granero, 🌀 molino, 🐄🐑🐔🐷 corral con animales de granja, 🥕 huerto, fardos de heno, abrevadero y manzanos.
// Mientras una mascota está en la granja, el granjero la alimenta y no se muere. Si el mes vence sin renovar, sale
// de la granja y hay que volver a alimentarla (ver mascotas.js del servidor).
// Usa del juego: MAPS, cur, MAP, p, V, ctx, talking, locked, uiLock, action, dibujarLlaves, toast, drawPerson, me, keys.
(function () {
  'use strict';
  if (window.GRANJA || typeof MAPS === 'undefined' || !MAPS.camping || !window.NATURALEZA) return;

  const DECO = 'Ꞧ', T32 = 32, W = 21, H = 28;               // tamaño de la granja
  const k = (x, y) => x + ',' + y;
  const hashT = (x, y) => { let h = x * 374761393 + y * 668265263; h = (h ^ (h >> 13)) * 1274126177; return ((h ^ (h >> 16)) >>> 0) / 4294967295; };

  // ------------------------------------------------------------------------------------------------
  //  MAPA DE LA GRANJA (con borde de árboles) y PUERTA en la parte de arriba del camping
  // ------------------------------------------------------------------------------------------------
  const A = [];
  for (let y = 0; y < H; y++) { const r = []; for (let x = 0; x < W; x++) r.push(y === 0 || y === H - 1 || x === 0 || x === W - 1 ? 'T' : '.'); A.push(r); }
  const tipo = {};                                           // casillas sólidas de la granja, con su tipo
  const solido = (x, y, t, extra) => { A[y][x] = DECO; tipo[k(x, y)] = Object.assign({ t }, extra || {}); };
  const caja = (x1, y1, x2, y2, t, extra) => { for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) solido(x, y, t, Object.assign({ o: x === x1 && y === y1 }, extra || {})); };

  const X0 = 1, CALLE = X0 + 8;                              // CALLE: columna del camino principal (norte‒sur)
  const ENTRADA = [CALLE, H - 1];                            // abajo: vuelve al camping
  A[ENTRADA[1]][ENTRADA[0]] = '.';
  // 🏠 granero (5 × 4) y 🧑‍🌾 granjero junto a la puerta
  const GRANERO = [X0 + 1, 2, X0 + 5, 5];
  caja(...GRANERO, 'granero');
  const GRANJERO = [X0 + 7, 6];
  solido(...GRANJERO, 'granjero');
  // 🌀 molino (3 × 3)
  const MOLINO = [X0 + 14, 2, X0 + 16, 4];
  caja(...MOLINO, 'molino');
  // 🐾 corral de mascotas
  const CORRAL = [X0 + 11, 12, X0 + 17, 20];
  caja(...CORRAL, 'corral');
  // 🐄 corral de animales de granja
  const ANIMALES = [X0 + 1, 13, X0 + 6, 18];
  caja(...ANIMALES, 'animales');
  // 🥕 huerto (dos hileras) · fardos de heno · abrevadero · letrero
  for (let x = X0 + 1; x <= X0 + 6; x++) { solido(x, 22, 'huerto', { i: 0 }); solido(x, 24, 'huerto', { i: 1 }); }
  [[X0 + 12, 23], [X0 + 13, 23], [X0 + 15, 24]].forEach(([x, y], i) => solido(x, y, 'heno', { i }));
  solido(X0 + 9, 15, 'abrevadero');
  solido(CALLE + 3, H - 3, 'letrero');
  solido(X0 + 10, 11, 'cartel');                             // cartel del corral de mascotas
  // 🍎 manzanos y árboles
  [[X0 + 12, 7], [X0 + 18, 9], [X0, 25], [X0 + 4, 26], [X0 + 18, 24], [X0 + 10, 2], [X0 + 18, 1], [X0 + 13, 26]].forEach(([x, y]) => { if (A[y] && A[y][x] === '.') A[y][x] = 'T'; });

  // 🏕️ camping: el sendero de las carpas sigue hasta un arco en la esquina de arriba a la izquierda
  const cam = MAPS.camping, NA = window.NATURALEZA.camping;
  const PUERTA_CA = [2, 0];
  { const rows = cam.rows.slice(); rows[0] = rows[0].slice(0, PUERTA_CA[0]) + '.' + rows[0].slice(PUERTA_CA[0] + 1); cam.rows = rows; }
  if (NA && NA.A && NA.A[0]) NA.A[0][PUERTA_CA[0]] = '.';
  if (typeof cur !== 'undefined' && cur === 'camping') MAP = cam.rows;
  cam.warps[k(...PUERTA_CA)] = ['granja', ENTRADA[0], H - 2, 'up'];
  cam.hint = (cam.hint || '') + ' · arriba a la izquierda, el sendero de las carpas lleva a la 🏡 GRANJA DE MASCOTAS';
  window.GRANJA_CAMINO = [[7, 7], [PUERTA_CA[0], 7], PUERTA_CA];                // naturaleza.js lo pinta junto a los demás caminos del camping

  MAPS.granja = {
    rows: A.map(r => r.join('')), fl: ['#6fbf4f', '#68b748'],
    hint: '🏡 Granja de mascotas · habla con el 🧑‍🌾 GRANJERO (ESPACIO) para dejar a tus mascotas mientras no juegas · abajo vuelves al camping',
    warps: { [k(...ENTRADA)]: ['camping', PUERTA_CA[0], 1, 'down'] }
  };

  // caminos de la granja (se pintan con el mismo estilo que los del camping)
  const CAMINOS = [
    [[CALLE, 6], [CALLE, H - 1]],                            // calle principal (de la entrada al granjero)
    [[CALLE, 8], [X0 + 3, 8], [X0 + 3, 6]],                  // a la puerta del granero
    [[CALLE, 16], [X0 + 10, 16]]                             // a la puerta del corral de mascotas
  ];

  // ------------------------------------------------------------------------------------------------
  //  DIBUJO
  // ------------------------------------------------------------------------------------------------
  let g = null;
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  function etiqueta(txt, x, y, color, fondo, size) {
    g.font = 'bold ' + (size || 7) + 'px "Courier New", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const w = g.measureText(txt).width + 6, h = (size || 7) + 4;
    g.fillStyle = fondo || 'rgba(0,0,0,.6)'; rr(x - w / 2, y - h / 2, w, h, 3); g.fill();
    g.fillStyle = color || '#fff'; g.fillText(txt, x, y + 0.5);
  }
  function caminos(lineas, ancho) {
    if (window.CAMINO_NATURAL) { window.CAMINO_NATURAL(g, lineas, ancho); return; }
    g.lineCap = 'round'; g.lineJoin = 'round';
    [['#a9824f', ancho + 6], ['#c8a26b', ancho]].forEach(([c, w]) => lineas.forEach(pts => {
      g.beginPath(); pts.forEach(([x, y], i) => { const X = x * T32 + 16, Y = y * T32 + 16; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.strokeStyle = c; g.lineWidth = w; g.stroke();
    }));
  }
  function pastoGranja(t) {                                   // flores y matas solo en la parte nueva
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      if (A[y][x] !== '.') continue;
      const h = hashT(x, y), X = x * T32, Y = y * T32;
      if (h < 0.16) { const c = ['#ff6b9d', '#ffd84a', '#ffffff', '#b38cff', '#ff9f43'][Math.floor(hashT(x, y + 3) * 5)], fx = X + 4 + hashT(y, x) * 22, fy = Y + 6 + hashT(x + 7, y) * 18;
        R(fx + 1, fy + 3, 1, 4, '#3e8e2f'); R(fx, fy, 3, 3, c); R(fx + 1, fy + 1, 1, 1, '#f39c12'); }
      else if (h < 0.36) { const sx = X + 6 + hashT(y + 1, x) * 18, sy = Y + 12 + hashT(x, y + 9) * 12, s = Math.sin(t / 700 + x) * 1.2;
        g.strokeStyle = '#4f9c3a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(sx, sy + 6); g.lineTo(sx - 2 + s, sy); g.moveTo(sx + 3, sy + 6); g.lineTo(sx + 3 + s, sy - 2); g.moveTo(sx + 6, sy + 6); g.lineTo(sx + 8 + s, sy + 1); g.stroke(); }
    }
  }
  // el SUELO (tierra, barro, piedras…) se pinta en el piso del juego y no en la capa de objetos de estetica.js,
  // así no le sale contorno ni sombra (como si fuera un mueble)
  const suelo = () => (window.ESTETICA && ESTETICA.capa && ESTETICA.g) ? ESTETICA.g : ctx;
  function enSuelo(fn) { const ant = g; g = suelo(); try { fn(); } finally { g = ant; } }
  function mancha(cx, cy, rx, ry, base, semilla) {           // mancha orgánica (tierra, barro) con borde irregular y motas
    g.fillStyle = base; g.beginPath();
    for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2, f = 0.82 + hashT(semilla, i) * 0.3; const X = cx + Math.cos(a) * rx * f, Y = cy + Math.sin(a) * ry * f; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }
    g.closePath(); g.fill();
    for (let i = 0; i < rx * ry / 40; i++) { const a = hashT(i, semilla) * Math.PI * 2, d = Math.sqrt(hashT(semilla, i + 50)), X = cx + Math.cos(a) * rx * .8 * d, Y = cy + Math.sin(a) * ry * .8 * d;
      g.fillStyle = i % 3 ? 'rgba(80,50,25,.22)' : 'rgba(255,240,200,.22)'; g.fillRect(Math.round(X), Math.round(Y), 2, 1); }
  }
  // 🪵 cerca rústica de madera (como las del juego): postes con gorro, dos travesaños con luz y veta, y portón opcional
  function cerca(x1, y1, x2, y2, t, porton) {
    const poste = (x, y, grande) => { const w = grande ? 8 : 6, h = grande ? 22 : 18;
      R(x - w / 2 + 2, y + 2, w, 3, 'rgba(20,30,10,.22)');                                          // sombra al pie
      R(x - w / 2, y - h + 2, w, h, '#8b5a2b'); R(x - w / 2, y - h + 2, 2, h, '#b07a48'); R(x + w / 2 - 2, y - h + 2, 2, h, '#5a3519');
      R(x - w / 2 - 1, y - h, w + 2, 3, '#a9743c'); R(x - w / 2 - 1, y - h, w + 2, 1, '#d9a36b');      // gorro
      if (hashT(x, y) > .6) { R(x - w / 2, y - 4, 3, 2, '#5aa646'); }                                // musgo
    };
    const tablaH = (ax, bx, y) => { [[y - 13, 4], [y - 6, 4]].forEach(([yy, h]) => { R(ax, yy, bx - ax, h, '#a9743c'); R(ax, yy, bx - ax, 1, '#d9a36b'); R(ax, yy + h - 1, bx - ax, 1, '#6b4123');
      for (let k = ax + 5; k < bx - 4; k += 13) R(k, yy + 1 + (k >> 3 & 1), 4, 1, 'rgba(90,50,20,.45)'); }); };
    const tablaV = (x, ay, by) => { [x - 6, x + 2].forEach(xx => { R(xx, ay, 4, by - ay, '#9e6a35'); R(xx, ay, 1, by - ay, '#c48d55'); R(xx + 3, ay, 1, by - ay, '#6b4123'); }); };
    // lados (atrás primero, el frente al final para que tape lo de adentro)
    tablaH(x1, x2, y1); tablaV(x1, y1 - 8, y2 - 4); tablaV(x2, y1 - 8, y2 - 4);
    for (let x = x1 + 32; x < x2 - 8; x += 32) poste(x, y1, false);
    for (let y = y1 + 32; y < y2 - 8; y += 32) { if (!(porton && y > porton[0] && y < porton[1])) poste(x1, y, false); poste(x2, y, false); }
    poste(x1, y1, true); poste(x2, y1, true);
    tablaH(x1, x2, y2);
    for (let x = x1 + 32; x < x2 - 8; x += 32) poste(x, y2, false);
    poste(x1, y2, true); poste(x2, y2, true);
    if (porton) {                                                                                     // portón de tablas con cruz y bisagras
      const [py1, py2] = porton, X = x1 - 5;
      R(X - 1, py1, 12, py2 - py1, '#3b2a1a');
      R(X, py1 + 1, 10, py2 - py1 - 2, '#b98149');
      for (let yy = py1 + 4; yy < py2 - 3; yy += 7) R(X, yy, 10, 1, '#8b5a2b');
      g.strokeStyle = '#7a4a26'; g.lineWidth = 2; g.beginPath(); g.moveTo(X + 1, py1 + 2); g.lineTo(X + 9, py2 - 2); g.stroke();
      R(X + 8, py1 + 4, 3, 3, '#3d3d46'); R(X + 8, py2 - 7, 3, 3, '#3d3d46');
      poste(x1, py1, true); poste(x1, py2 + 4, true);
    }
  }
  // 🪧 letrero de madera colgado de dos postes
  function letreroMadera(txt, cx, y) {
    g.font = 'bold 8px "Courier New", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const w = Math.ceil(g.measureText(txt).width) + 16, x = Math.round(cx - w / 2);
    R(x + 4, y + 6, 3, 16, '#6b4123'); R(x + w - 7, y + 6, 3, 16, '#6b4123');
    R(x + 2, y + 20, w - 2, 3, 'rgba(20,30,10,.2)');
    R(x, y - 8, w, 16, '#a0703f'); R(x, y - 8, w, 2, '#c99560'); R(x, y + 6, w, 2, '#6b4123');
    R(x + 3, y - 2, w - 6, 1, 'rgba(90,50,20,.35)'); R(x + 2, y - 6, 2, 2, '#4a2c17'); R(x + w - 4, y - 6, 2, 2, '#4a2c17');
    g.fillStyle = '#fff3d6'; g.fillText(txt, cx, y + 1);
  }

  function granero(t) {
    const X = GRANERO[0] * T32, Y = GRANERO[1] * T32, Wd = (GRANERO[2] - GRANERO[0] + 1) * T32, Hd = (GRANERO[3] - GRANERO[1] + 1) * T32;
    R(X + 6, Y + Hd - 4, Wd - 4, 8, 'rgba(0,0,0,.2)');                                         // sombra
    // muros rojos con tablas verticales
    R(X + 4, Y + 34, Wd - 8, Hd - 34, '#b83a2e');
    for (let x = X + 4; x < X + Wd - 4; x += 8) { R(x, Y + 34, 1, Hd - 34, '#8f2a20'); R(x + 1, Y + 34, 1, Hd - 34, '#cc5244'); }
    R(X + 4, Y + Hd - 6, Wd - 8, 6, '#7b5a3a');                                                 // zócalo
    // techo a dos aguas con tejas
    g.fillStyle = '#5d4037'; g.beginPath(); g.moveTo(X - 2, Y + 38); g.lineTo(X + Wd / 2, Y + 2); g.lineTo(X + Wd + 2, Y + 38); g.closePath(); g.fill();
    g.fillStyle = '#795548'; g.beginPath(); g.moveTo(X + 4, Y + 36); g.lineTo(X + Wd / 2, Y + 8); g.lineTo(X + Wd - 4, Y + 36); g.closePath(); g.fill();
    for (let i = 0; i < 5; i++) { g.strokeStyle = 'rgba(60,35,25,.45)'; g.lineWidth = 1; g.beginPath(); g.moveTo(X + 10 + i * 6, Y + 33 - i * 5); g.lineTo(X + Wd - 10 - i * 6, Y + 33 - i * 5); g.stroke(); }
    // ventana del altillo con heno
    R(X + Wd / 2 - 9, Y + 22, 18, 12, '#f4ecd8'); R(X + Wd / 2 - 7, Y + 24, 14, 10, '#3e2723'); R(X + Wd / 2 - 7, Y + 30, 14, 4, '#e6c25a');
    // portón grande con la cruz blanca
    const PX = X + Wd / 2 - 20, PY = Y + Hd - 46;
    R(PX - 3, PY - 3, 46, 49, '#f4ecd8'); R(PX, PY, 40, 46, '#9c2f24');
    g.strokeStyle = '#f4ecd8'; g.lineWidth = 3; g.beginPath(); g.moveTo(PX, PY); g.lineTo(PX + 20, PY + 46); g.moveTo(PX + 20, PY); g.lineTo(PX, PY + 46); g.moveTo(PX + 20, PY); g.lineTo(PX + 40, PY + 46); g.moveTo(PX + 40, PY); g.lineTo(PX + 20, PY + 46); g.stroke();
    R(PX + 19, PY, 2, 46, '#f4ecd8');
    // ventanitas con flores
    [[X + 12, Y + 54], [X + Wd - 28, Y + 54]].forEach(([vx, vy]) => { R(vx - 2, vy - 2, 20, 16, '#f4ecd8'); R(vx, vy, 16, 12, '#8ecae6'); R(vx + 7, vy, 2, 12, '#f4ecd8'); R(vx, vy + 5, 16, 2, '#f4ecd8');
      R(vx - 2, vy + 14, 20, 4, '#6d4c2b'); ['#ff6b9d', '#ffd84a', '#ff9f43'].forEach((c, i) => { R(vx + i * 6, vy + 11, 4, 4, '#3e8e2f'); R(vx + 1 + i * 6, vy + 10, 3, 3, c); }); });
    // veleta con gallo
    R(X + Wd / 2 - 1, Y - 10, 2, 14, '#3d3d46');
    const giro = Math.sin(t / 1800) * 4;
    R(X + Wd / 2 - 7 + giro, Y - 12, 12, 2, '#3d3d46'); R(X + Wd / 2 + 2 + giro, Y - 17, 5, 5, '#3d3d46'); R(X + Wd / 2 + 6 + giro, Y - 16, 2, 2, '#e74c3c');
    etiqueta('🏡 GRANERO', X + Wd / 2, Y + Hd + 8, '#fff3d6', 'rgba(90,30,20,.85)', 7);
  }

  function molino(t) {
    const X = MOLINO[0] * T32, Y = MOLINO[1] * T32, cx = X + 48, cy = Y + 26;
    R(X + 14, Y + 90, 70, 6, 'rgba(0,0,0,.18)');
    // torre de piedra
    g.fillStyle = '#cfc6b5'; g.beginPath(); g.moveTo(X + 28, Y + 92); g.lineTo(X + 36, Y + 26); g.lineTo(X + 60, Y + 26); g.lineTo(X + 68, Y + 92); g.closePath(); g.fill();
    for (let j = 0; j < 9; j++) for (let i = 0; i < 4; i++) { const sx = X + 32 + i * 9 + (j % 2) * 4 - j * 0.4, sy = Y + 30 + j * 7; R(sx, sy, 7, 5, ['#d9d1c1', '#bfb5a3', '#e3dccf'][(i + j) % 3]); }
    R(X + 42, Y + 72, 12, 20, '#6d4c2b'); R(X + 42, Y + 72, 12, 2, '#8b6a43');                 // puerta
    g.fillStyle = '#8d3b2f'; g.beginPath(); g.moveTo(X + 32, Y + 28); g.lineTo(X + 48, Y + 8); g.lineTo(X + 64, Y + 28); g.closePath(); g.fill();   // techo
    // aspas que giran
    const a0 = t / 1400;
    for (let i = 0; i < 4; i++) {
      const a = a0 + i * Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a);
      g.strokeStyle = '#6d4c2b'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + ca * 40, cy + sa * 40); g.stroke();
      g.fillStyle = 'rgba(250,246,235,.95)'; g.beginPath();
      g.moveTo(cx + ca * 10 - sa * 2, cy + sa * 10 + ca * 2); g.lineTo(cx + ca * 40 - sa * 2, cy + sa * 40 + ca * 2); g.lineTo(cx + ca * 40 - sa * 12, cy + sa * 40 + ca * 12); g.lineTo(cx + ca * 12 - sa * 9, cy + sa * 12 + ca * 9); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(120,90,60,.5)'; g.lineWidth = 1; g.stroke();
    }
    g.fillStyle = '#3e2723'; g.beginPath(); g.arc(cx, cy, 4, 0, Math.PI * 2); g.fill();
  }

  // --- animales de granja (decoración, se mueven poquito dentro de su corral)
  function vaca(x, y, t, izq) {
    const P = (dx, dy, w, h, c) => R(izq ? x + 24 - dx - w : x + dx, y + dy, w, h, c), m = Math.sin(t / 600) > .6 ? 1 : 0;
    R(x + 2, y + 19, 22, 3, 'rgba(0,0,0,.18)');
    P(2, 5, 17, 10, '#fafafa'); P(5, 6, 5, 4, '#2d2d2d'); P(12, 9, 4, 5, '#2d2d2d'); P(3, 12, 3, 2, '#2d2d2d');
    P(3, 15, 3, 5, '#fafafa'); P(15, 15, 3, 5, '#fafafa'); P(3, 19, 3, 1, '#555'); P(15, 19, 3, 1, '#555'); P(9, 15, 4, 2, '#f7b2c4');
    P(17, 2 + m, 8, 8, '#fafafa'); P(19, 7 + m, 6, 4, '#f7b2c4'); P(21, 4 + m, 1, 1, '#111'); P(17, 1 + m, 2, 2, '#e6d6b8'); P(23, 1 + m, 2, 2, '#e6d6b8');
    P(0, 6 + (t >> 9 & 1), 2, 6, '#2d2d2d');                                                     // cola
  }
  function oveja(x, y, t, izq) {
    const P = (dx, dy, w, h, c) => R(izq ? x + 18 - dx - w : x + dx, y + dy, w, h, c), b = Math.sin(t / 400 + x) > .7 ? 1 : 0;
    R(x + 2, y + 15, 15, 3, 'rgba(0,0,0,.18)');
    [[2, 4], [6, 2], [10, 3], [4, 7], [9, 7], [13, 5]].forEach(([dx, dy]) => { P(dx, dy, 6, 6, '#f5f1e6'); P(dx + 1, dy, 3, 2, '#ffffff'); });
    P(4, 12, 2, 4, '#3d3d3d'); P(12, 12, 2, 4, '#3d3d3d');
    P(14, 3 + b, 5, 6, '#3d3d3d'); P(16, 5 + b, 1, 1, '#fff');
  }
  function gallina(x, y, t, i) {
    const pica = Math.sin(t / 250 + i * 2) > .75 ? 3 : 0, izq = Math.sin(t / 3000 + i) > 0;
    const P = (dx, dy, w, h, c) => R(izq ? x + 12 - dx - w : x + dx, y + dy, w, h, c);
    R(x + 1, y + 11, 10, 2, 'rgba(0,0,0,.15)');
    P(1, 4, 8, 6, i % 2 ? '#fff8e7' : '#c96f2e'); P(0, 3, 3, 3, i % 2 ? '#ffffff' : '#a3521c');
    P(7, 1 + pica, 4, 4, i % 2 ? '#fff8e7' : '#c96f2e'); P(8, 0 + pica, 2, 1, '#e53935'); P(11, 3 + pica, 2, 1, '#f39c12'); P(9, 2 + pica, 1, 1, '#111');
    P(3, 10, 1, 2, '#f39c12'); P(6, 10, 1, 2, '#f39c12');
  }
  function chanchito(x, y, t) {
    const P = (dx, dy, w, h, c) => R(x + dx, y + dy, w, h, c), c = '#f6a6b8', o = '#e07b93', cola = t >> 8 & 1;
    R(x + 1, y + 13, 18, 3, 'rgba(0,0,0,.18)');
    P(2, 4, 13, 9, c); P(0, 5 + cola, 2, 2, o); P(13, 3, 7, 7, c); P(18, 6, 3, 3, o); P(19, 7, 1, 1, '#8a3d4f'); P(15, 5, 1, 1, '#111'); P(14, 2, 2, 2, o);
    P(3, 12, 3, 3, o); P(11, 12, 3, 3, o);
    if (Math.sin(t / 900) > .8) { g.font = '7px sans-serif'; g.fillText('🎵', x + 22, y); }
  }
  function gallinero(X, Y, t) {                               // 🐔 gallinero de madera con rampa y techo de tejas
    R(X + 2, Y + 36, 40, 4, 'rgba(20,30,10,.22)');
    R(X + 4, Y + 14, 34, 22, '#c0763a'); for (let k = 0; k < 34; k += 6) R(X + 4 + k, Y + 14, 1, 22, '#9c5a26'); R(X + 4, Y + 14, 34, 2, '#d99a5c');
    g.fillStyle = '#8d3b2f'; g.beginPath(); g.moveTo(X, Y + 16); g.lineTo(X + 21, Y + 2); g.lineTo(X + 42, Y + 16); g.closePath(); g.fill();
    for (let k = 0; k < 3; k++) R(X + 6 + k * 4, Y + 12 - k * 3, 30 - k * 8, 1, 'rgba(255,200,170,.35)');
    R(X + 16, Y + 24, 10, 12, '#3e2723'); g.fillStyle = '#3e2723'; g.beginPath(); g.arc(X + 21, Y + 24, 5, Math.PI, 0); g.fill();
    g.strokeStyle = '#a9743c'; g.lineWidth = 3; g.beginPath(); g.moveTo(X + 21, Y + 36); g.lineTo(X + 30, Y + 46); g.stroke();   // rampa
    if (Math.sin(t / 1500) > .3) { R(X + 18, Y + 28, 6, 5, '#fff8e7'); R(X + 21, Y + 26, 2, 1, '#e53935'); }   // gallina asomada
  }
  function corralAnimales(t) {
    const X1 = ANIMALES[0] * T32, Y1 = ANIMALES[1] * T32, X2 = (ANIMALES[2] + 1) * T32, Y2 = (ANIMALES[3] + 1) * T32;
    enSuelo(() => {                                                   // tierra pisada, barro del chanchito y piedritas
      mancha(X1 + 98, Y1 + 104, 76, 58, '#b89363', 3);
      mancha(X1 + 150, Y1 + 156, 34, 18, '#7d5a3a', 7);
      g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.ellipse(X1 + 144, Y1 + 152, 12, 4, 0, 0, Math.PI * 2); g.fill();
      for (let i = 0; i < 10; i++) R(X1 + 20 + hashT(i, 21) * 150, Y1 + 30 + hashT(21, i) * 150, 3, 2, '#d6c7a8');
      for (let i = 0; i < 14; i++) { const fx = X1 + 14 + hashT(i, 9) * 166; R(fx, Y2 - 14 - (i % 2) * 2, 2, 2, '#e6c25a'); }   // pajitas sueltas
    });
    // comedero de madera con heno y bebedero
    R(X1 + 72, Y1 + 28, 46, 4, 'rgba(20,30,10,.22)');
    R(X1 + 70, Y1 + 14, 46, 14, '#8b5a2b'); R(X1 + 70, Y1 + 14, 46, 2, '#b07a48'); R(X1 + 72, Y1 + 10, 42, 6, '#e6c25a'); R(X1 + 75, Y1 + 9, 3, 2, '#f3da86'); R(X1 + 95, Y1 + 9, 4, 2, '#f3da86');
    R(X1 + 72, Y1 + 27, 4, 4, '#5a3519'); R(X1 + 110, Y1 + 27, 4, 4, '#5a3519');
    R(X1 + 128, Y1 + 18, 26, 10, '#7f8c8d'); R(X1 + 130, Y1 + 19, 22, 5, '#5dade2'); R(X1 + 133, Y1 + 20, 6 + Math.sin(t / 400) * 2, 1, '#d6f0ff');
    gallinero(X1 + 6, Y1 + 120, t);
    vaca(X1 + 22 + Math.sin(t / 5000) * 10, Y1 + 40, t, Math.sin(t / 5000) < 0);
    vaca(X1 + 110 + Math.cos(t / 6000) * 12, Y1 + 72, t + 900, Math.cos(t / 6000) > 0);
    oveja(X1 + 60 + Math.sin(t / 4000 + 1) * 14, Y1 + 116, t, Math.cos(t / 4000 + 1) < 0);
    oveja(X1 + 92 + Math.cos(t / 4600) * 12, Y1 + 136, t + 700, Math.sin(t / 4600) > 0);
    oveja(X1 + 128 + Math.sin(t / 5300 + 2) * 10, Y1 + 108, t + 300, Math.cos(t / 5300 + 2) < 0);
    chanchito(X1 + 140 + Math.sin(t / 3000) * 4, Y1 + 146, t);
    for (let i = 0; i < 4; i++) gallina(X1 + 56 + i * 24 + Math.sin(t / 2600 + i * 1.7) * 10, Y1 + 162 + (i % 2) * 6, t, i);
    cerca(X1 + 6, Y1 + 12, X2 - 6, Y2 - 6, t);
    letreroMadera('🐄 ANIMALES DE LA GRANJA', (X1 + X2) / 2, Y1 - 10);
  }

  // --- 🐾 corral de mascotas: aquí pasean las mascotas que están en la granja
  function misMascotasEnGranja() {
    try { const d = window.MASCOTAS && MASCOTAS.datos(); return d ? d.lista.filter(m => m.enGranja && !m.muertaAt) : []; } catch (e) { return []; }
  }
  function casitaMascotas(CX, CY) {                          // 🏠 casita de madera con techo de tejas y letrero
    R(CX + 4, CY + 38, 50, 4, 'rgba(20,30,10,.22)');
    R(CX + 4, CY + 16, 48, 22, '#d9894a'); for (let k = 0; k < 48; k += 6) R(CX + 4 + k, CY + 16, 1, 22, '#b06a32'); R(CX + 4, CY + 16, 48, 2, '#f0ad6e');
    g.fillStyle = '#b83a2e'; g.beginPath(); g.moveTo(CX - 2, CY + 18); g.lineTo(CX + 28, CY - 2); g.lineTo(CX + 58, CY + 18); g.closePath(); g.fill();
    for (let k = 0; k < 4; k++) { const yy = CY + 15 - k * 4; R(CX + 4 + k * 6, yy, 48 - k * 12, 1, 'rgba(90,20,15,.45)'); R(CX + 4 + k * 6, yy - 1, 48 - k * 12, 1, 'rgba(255,170,150,.35)'); }
    R(CX + 25, CY - 4, 6, 4, '#8d3b2f');
    g.fillStyle = '#3e2723'; g.beginPath(); g.arc(CX + 28, CY + 30, 9, Math.PI, 0); g.fill(); R(CX + 19, CY + 30, 18, 8, '#3e2723');
    R(CX + 20, CY + 20, 16, 6, '#fff6e6'); g.fillStyle = '#b83a2e'; g.font = 'bold 5px "Courier New", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('HOGAR', CX + 28, CY + 23);
    R(CX + 38, CY + 34, 10, 4, '#e74c3c'); R(CX + 39, CY + 33, 8, 2, '#b5793c');            // platito en la entrada
  }
  function corralMascotas(t) {
    const X1 = CORRAL[0] * T32, Y1 = CORRAL[1] * T32, X2 = (CORRAL[2] + 1) * T32, Y2 = (CORRAL[3] + 1) * T32;
    enSuelo(() => {
      // caminito de piedras desde el portón, laguna chica y cantero de flores junto a la cerca
      for (let i = 0; i < 6; i++) { const sx = X1 + 22 + i * 24, sy = Y1 + 142 + Math.sin(i) * 6; g.fillStyle = '#b9b2a2'; g.beginPath(); g.ellipse(sx, sy, 8, 5, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#d6d0c2'; g.beginPath(); g.ellipse(sx - 2, sy - 1, 4, 2, 0, 0, Math.PI * 2); g.fill(); }
      const LX = X2 - 58, LY = Y2 - 52;
      g.fillStyle = '#9c917c'; g.beginPath(); g.ellipse(LX, LY, 30, 17, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#4aa3d8'; g.beginPath(); g.ellipse(LX, LY, 26, 13, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#7cc8f5'; g.beginPath(); g.ellipse(LX - 5, LY - 3, 14, 5, 0, 0, Math.PI * 2); g.fill();
      R(LX - 10 + Math.sin(t / 500) * 4, LY - 2, 6, 1, '#e8f8ff'); R(LX + 8, LY + 3, 4, 1, '#e8f8ff');
      g.fillStyle = '#4caf50'; g.beginPath(); g.ellipse(LX + 12, LY + 2, 5, 3, 0, 0, Math.PI * 2); g.fill(); R(LX + 12, LY, 2, 2, '#ff8fb3');   // nenúfar
      for (let x = X1 + 70; x < X2 - 20; x += 6) { R(x, Y1 + 8, 6, 8, '#7a5536'); }                    // tierra del cantero
    });
    for (let x = X1 + 72, i = 0; x < X2 - 22; x += 9, i++) {                                       // flores del cantero
      R(x + 1, Y1 + 6, 1, 5, '#3e8e2f'); R(x, Y1 + 3, 3, 3, ['#ff6b9d', '#ffd84a', '#ffffff', '#b38cff', '#ff9f43'][i % 5]); R(x + 1, Y1 + 4, 1, 1, '#f39c12');
    }
    casitaMascotas(X1 + 16, Y1 + 22);
    // comedero y bebedero (siempre llenos: el granjero los rellena)
    const PX = X2 - 86, PY = Y1 + 40;
    R(PX - 4, PY + 8, 58, 6, 'rgba(20,30,10,.18)'); R(PX - 4, PY - 2, 58, 12, '#c9a46c'); R(PX - 4, PY - 2, 58, 2, '#e0c08e');   // tapete
    R(PX, PY + 2, 18, 6, '#e74c3c'); R(PX + 2, PY, 14, 4, '#b5793c'); R(PX + 4, PY - 1, 3, 2, '#d39a5c'); R(PX + 10, PY, 3, 2, '#d39a5c');
    R(PX + 28, PY + 2, 18, 6, '#3498db'); R(PX + 30, PY, 14, 4, '#8fd3ff'); R(PX + 33, PY + 1, 4, 1, '#fff');
    // pelotita, almohadón y hueso de juguete
    const bx = X1 + 120 + Math.sin(t / 900) * 30, by = Y2 - 70 - Math.abs(Math.sin(t / 300)) * 8;
    R(bx + 1, Y2 - 62, 6, 2, 'rgba(20,30,10,.18)'); R(bx, by, 7, 7, '#ff6b6b'); R(bx + 1, by + 1, 2, 2, '#ffd6d6');
    R(X1 + 24, Y2 - 44, 40, 16, '#8e44ad'); R(X1 + 26, Y2 - 43, 36, 5, '#b07cc6'); R(X1 + 24, Y2 - 30, 40, 2, '#6c3483');
    R(X1 + 80, Y2 - 34, 12, 3, '#f5f1e6'); R(X1 + 78, Y2 - 36, 3, 3, '#f5f1e6'); R(X1 + 78, Y2 - 32, 3, 3, '#f5f1e6'); R(X1 + 91, Y2 - 36, 3, 3, '#f5f1e6'); R(X1 + 91, Y2 - 32, 3, 3, '#f5f1e6');

    // mascotas paseando (cada una camina hacia un punto que cambia cada pocos segundos)
    const lista = misMascotasEnGranja();
    const minX = X1 + 26, maxX = X2 - 44, minY = Y1 + 76, maxY = Y2 - 84, n0 = Math.max(1, lista.length);
    lista.forEach((m, i) => {
      // cada mascota pasea en su propia franja del corral (así no se amontonan)
      const fx1 = minX + (maxX - minX) * i / n0, fx2 = minX + (maxX - minX) * (i + 1) / n0;
      const per = 5200 + i * 700, n = Math.floor(t / per), f = (t % per) / per;
      const pto = j => [fx1 + hashT(i * 31 + j, 7) * (fx2 - fx1), minY + hashT(7, i * 31 + j) * (maxY - minY)];
      const [ax, ay] = pto(n), [bx2, by2] = pto(n + 1), mov = f < 0.55, u = mov ? (0.5 - 0.5 * Math.cos(f / 0.55 * Math.PI)) : 1;
      const x = Math.round(ax + (bx2 - ax) * u), y0 = Math.round(ay + (by2 - ay) * u), izq = bx2 < ax;
      const vuela = MASCOTAS.vuela && MASCOTAS.vuela(m.id);
      const y = vuela ? y0 - 10 - Math.round(Math.sin(t / 150 + i) * 2) : y0 - (m.id === 'conejo' && mov ? Math.round(Math.abs(Math.sin(t / 120)) * 4) : 0);
      R(x + 3, y0 + 14, 10, 2, 'rgba(0,0,0,.22)');
      try { MASCOTAS.sprite(m.id, x, y, izq, mov, Math.floor(t / 16)); } catch (e) {}
      if (!mov && Math.sin(t / 700 + i) > .7) { g.font = '8px sans-serif'; g.textAlign = 'center'; g.fillText('💗', x + 8, y - 4 - (t % 600) / 120); }
      etiqueta(m.nombre, x + 8, y0 + 22, '#ffffff', 'rgba(40,30,60,.7)', 6);
    });
    cerca(X1 + 6, Y1 + 12, X2 - 6, Y2 - 6, t, [Y1 + 130, Y1 + 160]);
    letreroMadera('🐾 CORRAL DE MASCOTAS', (X1 + X2) / 2, Y1 - 10);
    if (!lista.length) etiqueta('Aquí pasean tus mascotas cuando están en la granja', (X1 + X2) / 2, Y2 - 16, '#ffffff', 'rgba(0,0,0,.45)', 6);
  }

  function granjero(t) {
    const X = GRANJERO[0] * T32, Y = GRANJERO[1] * T32;
    R(X + 6, Y + 28, 20, 4, 'rgba(0,0,0,.2)');
    try { drawPerson(X, Y, '#3b7dd8', '#7a5230', 'down', false, null); } catch (e) { R(X + 8, Y + 6, 16, 22, '#3b7dd8'); }
    // sombrero de paja y overol
    R(X + 3, Y + 3, 26, 3, '#e8c46a'); R(X + 8, Y - 3, 16, 7, '#e8c46a'); R(X + 8, Y + 2, 16, 2, '#c0392b'); R(X + 3, Y + 5, 26, 1, '#c9a24a');
    R(X + 10, Y + 15, 2, 8, '#2c5aa0'); R(X + 20, Y + 15, 2, 8, '#2c5aa0');
    // horquilla
    R(X + 29, Y + 2, 2, 28, '#8b5a2b'); R(X + 26, Y, 8, 2, '#9aa5b1'); R(X + 26, Y - 5, 1, 5, '#9aa5b1'); R(X + 29, Y - 5, 1, 5, '#9aa5b1'); R(X + 32, Y - 5, 1, 5, '#9aa5b1');
    if (!uiLock && Math.abs(p.x - GRANJERO[0]) + Math.abs(p.y - GRANJERO[1]) <= 3) {
      const b = Math.sin(t / 250) * 2;
      R(X + 6, Y - 26 + b, 20, 14, '#fff'); R(X + 13, Y - 13 + b, 5, 4, '#fff');
      g.fillStyle = '#c0392b'; g.font = 'bold 10px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🐾', X + 16, Y - 19 + b);
    }
    etiqueta('🧑‍🌾 GRANJERO', X + 16, Y + 38, '#fff3d6', 'rgba(60,35,10,.85)', 7);
  }

  function resto(t) {
    for (const key in tipo) {
      const o = tipo[key], [x, y] = key.split(',').map(Number), X = x * T32, Y = y * T32;
      if (o.t === 'huerto') {
        R(X, Y + 4, 32, 24, '#6d4c2b'); R(X, Y + 4, 32, 3, '#8b6a43'); R(X, Y + 25, 32, 3, '#8b6a43');
        for (let i = 0; i < 3; i++) {
          const px = X + 5 + i * 10, sway = Math.sin(t / 900 + x + i);
          if (o.i === 0) { R(px + sway, Y + 8, 2, 8, '#4caf50'); R(px + 3 + sway, Y + 9, 2, 7, '#4caf50'); R(px, Y + 16, 5, 4, '#e67e22'); }   // zanahorias
          else { g.fillStyle = '#58b046'; g.beginPath(); g.arc(px + 2, Y + 15, 5, 0, Math.PI * 2); g.fill(); g.fillStyle = '#e74c3c'; g.beginPath(); g.arc(px + 2, Y + 15, 2.5, 0, Math.PI * 2); g.fill(); }   // tomates
        }
      } else if (o.t === 'heno') {
        R(X + 2, Y + 26, 30, 4, 'rgba(0,0,0,.18)'); R(X + 2, Y + 8, 28, 20, '#e6c25a'); R(X + 2, Y + 8, 28, 3, '#f3da86');
        for (let i = 0; i < 6; i++) R(X + 4 + i * 4, Y + 12 + (i % 2) * 3, 1, 10, '#c9a24a');
        R(X + 9, Y + 8, 2, 20, '#a5652a'); R(X + 21, Y + 8, 2, 20, '#a5652a');
      } else if (o.t === 'abrevadero') {
        R(X + 2, Y + 26, 30, 4, 'rgba(0,0,0,.18)'); R(X + 2, Y + 12, 28, 14, '#7f8c8d'); R(X + 4, Y + 13, 24, 6, '#5dade2'); R(X + 6, Y + 14, 8 + Math.sin(t / 400) * 3, 1, '#d6f0ff');
      } else if (o.t === 'letrero') {
        R(X + 14, Y + 10, 4, 22, '#7a4f2a'); R(X - 14, Y - 4, 60, 18, '#a0703f'); R(X - 14, Y + 13, 60, 1, '#5c3b1e'); R(X - 14, Y - 4, 60, 2, '#c08a52');
        g.fillStyle = '#fff3d6'; g.font = 'bold 7px "Courier New", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🐾 GRANJA ILC', X + 16, Y + 1); g.fillText('10💎 / mes', X + 16, Y + 9);
      } else if (o.t === 'cartel') {
        R(X + 14, Y + 12, 3, 20, '#7a4f2a'); R(X + 2, Y + 2, 28, 14, '#fff3d6'); R(X + 2, Y + 15, 28, 1, '#5c3b1e');
        g.fillStyle = '#6d3b1e'; g.font = 'bold 9px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🐾➡', X + 16, Y + 9);
      }
    }
  }

  function arcoCamping() {                                   // en el camping: entrada a la granja (arriba a la izquierda)
    g = ctx;
    const X = PUERTA_CA[0] * T32, Y = T32;
    R(X, 0, 32, 32, '#c8a26b');                                                               // el sendero llega hasta el borde
    R(X - 2, Y - 34, 6, 50, '#5c3a1a'); R(X + 28, Y - 34, 6, 50, '#5c3a1a');
    R(X - 8, Y - 30, 48, 8, '#7a4f2a'); R(X - 6, Y - 29, 44, 2, '#a0703f');
    g.fillStyle = '#58b046'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(X - 6 + i * 5.5, Y - 31 + Math.sin(i * 1.7) * 2, 3.5, 0, Math.PI * 2); g.fill(); }
    ['#ff6b9d', '#ffd84a', '#ffffff'].forEach((c, i) => R(X + 2 + i * 12, Y - 33, 3, 3, c));
    etiqueta('⬆ 🏡 GRANJA', X + 16, Y + 26, '#fff3d6', 'rgba(110,60,20,.9)', 8);
  }
  function portonCamping(t) {                               // en la granja: arco de la salida hacia el camping (abajo)
    const X = ENTRADA[0] * T32, Y = ENTRADA[1] * T32;
    R(X, Y, 32, 32, '#c8a26b');
    R(X - 2, Y - 30, 6, 62, '#5c3a1a'); R(X + 28, Y - 30, 6, 62, '#5c3a1a'); R(X - 8, Y - 36, 48, 8, '#7a4f2a'); R(X - 6, Y - 35, 44, 2, '#a0703f');
    g.fillStyle = '#58b046'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(X - 6 + i * 5.5, Y - 37 + Math.sin(i * 1.7) * 2, 3.5, 0, Math.PI * 2); g.fill(); }
    ['#ff6b9d', '#ffd84a', '#ffffff'].forEach((c, i) => R(X + 2 + i * 12, Y - 39, 3, 3, c));
    etiqueta('⬇ CAMPING', X + 16, Y - 48, '#fff3d6', 'rgba(110,60,20,.9)', 8);
  }

  function dibujarGranja() {
    const t = performance.now();
    g = ctx;
    // la parte nueva no tiene los dibujos del camping: pasto, caminos y todo lo de la granja
    pastoGranja(t);
    caminos(CAMINOS, 20);
    corralAnimales(t);
    corralMascotas(t);
    resto(t);
    granero(t);
    molino(t);
    granjero(t);
    portonCamping(t);
    // mariposas
    for (let i = 0; i < 3; i++) {
      const bx = (X0 + 4 + i * 5) * T32 + Math.sin(t / 900 + i * 2) * 50, by = (8 + i * 6) * T32 + Math.cos(t / 1300 + i) * 30, ala = Math.abs(Math.sin(t / 90 + i)) * 4;
      R(bx - ala - 1, by - 2, ala, 4, ['#ffd84a', '#ff9ff3', '#74b9ff'][i]); R(bx + 1, by - 2, ala, 4, ['#ffd84a', '#ff9ff3', '#74b9ff'][i]); R(bx, by - 2, 1, 4, '#333');
    }
  }
  const _ll = dibujarLlaves;
  dibujarLlaves = function () {
    _ll.apply(this, arguments);
    try { if (cur === 'granja') dibujarGranja(); else if (cur === 'camping') arcoCamping(); } catch (e) { console.error(e); }
  };

  // ------------------------------------------------------------------------------------------------
  //  PANEL DEL GRANJERO
  // ------------------------------------------------------------------------------------------------
  const st = document.createElement('style');
  st.textContent = `
    #grjP{position:fixed;inset:0;z-index:60;display:none;align-items:center;justify-content:center;background:rgba(20,12,4,.55);font-family:"Courier New",monospace}
    #grjP .bx{width:min(94vw,520px);max-height:90vh;overflow:auto;background:linear-gradient(170deg,#fff7e3,#f6e3bf);color:#3b2508;border:4px solid #7a4f2a;border-radius:12px;box-shadow:0 8px 0 #5c3a1a,0 12px 30px #0008}
    #grjP .hd{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;background:linear-gradient(90deg,#b83a2e,#d4553f);color:#fff3d6;border-bottom:4px solid #7a4f2a}
    #grjP .hd b{font-size:16px}
    #grjP .hd button{font:inherit;font-weight:bold;background:#fff3d6;color:#7a2a1e;border:2px solid #7a4f2a;border-radius:8px;padding:4px 10px;cursor:pointer}
    #grjP .cu{padding:12px;display:grid;gap:10px;font-size:13px;line-height:1.4}
    #grjP .card{background:#ffffffb0;border:2px solid #d8b47f;border-radius:10px;padding:10px}
    #grjP .est{font-size:14px;font-weight:bold}
    #grjP .ok{color:#1e7e34}#grjP .no{color:#a5361f}
    #grjP button.pg{font:inherit;font-weight:bold;font-size:14px;width:100%;margin-top:8px;padding:9px;border:3px solid #7a4f2a;border-radius:10px;background:#f6c453;color:#3b2508;cursor:pointer;box-shadow:0 3px 0 #7a4f2a}
    #grjP button:disabled{opacity:.45;cursor:not-allowed}
    #grjP .ms{display:grid;gap:6px}
    #grjP .m{display:grid;grid-template-columns:44px 1fr auto;gap:8px;align-items:center;background:#fffdf6;border:2px solid #e2c695;border-radius:10px;padding:6px 8px}
    #grjP .m.in{border-color:#7fcc5e;background:#f1fbe9}
    #grjP .m button{font:inherit;font-size:12px;font-weight:bold;padding:6px 8px;border:2px solid #3b2508;border-radius:8px;background:#7fcc5e;color:#10300a;cursor:pointer}
    #grjP .m button.sale{background:#ffd27f;color:#3b2508}
    #grjP .msg{min-height:18px;font-weight:bold;color:#7a2a1e}
    #grjP small{opacity:.8}
  `;
  document.head.appendChild(st);
  const ov = document.createElement('div'); ov.id = 'grjP';
  ov.innerHTML = '<div class="bx"><div class="hd"><b>🧑‍🌾 Granja de Mascotas ILC</b><button type="button" id="grjX">✖ Salir</button></div><div class="cu" id="grjC"></div></div>';
  document.body.appendChild(ov);
  let abierto = false, lockAntes = false, ultimoMsg = '';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fecha = ts => new Date(ts).toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' });
  function abrir() {
    if (abierto || !window.MASCOTAS) return;
    abierto = true; lockAntes = uiLock; uiLock = true; ultimoMsg = '';
    try { Object.keys(keys).forEach(x => keys[x] = false); } catch (e) {}
    ov.style.display = 'flex'; pintar();
    try { if (window.SND) SND.play('blip'); } catch (e) {}
  }
  function cerrar() { if (!abierto) return; abierto = false; ov.style.display = 'none'; uiLock = lockAntes; }
  document.getElementById('grjX').onclick = cerrar;
  ov.addEventListener('click', e => { if (e.target === ov) cerrar(); });
  document.addEventListener('keydown', e => { if (abierto && e.key === 'Escape') cerrar(); });

  function pintar() {
    const C = document.getElementById('grjC'), d = MASCOTAS.datos(), G = d.granja || {}, now = Date.now();
    const precio = G.precio || 10, dias = G.dias || 30, pagada = G.hasta > now, diam = (typeof me !== 'undefined' && me && me.diamonds) || 0;
    const puedeRenovar = !pagada || G.hasta - now < dias * 864e5 + 864e5;
    let h = '<div class="card">¡Hola! 👋 Soy el granjero. Si vas a estar unos días sin jugar, deja a tus mascotas conmigo: <b>yo las alimento y no pasan hambre</b> 🥕🐾<br><small>Cuesta <b>' + precio + ' 💎 por ' + dias + ' días</b>. Si el mes se termina y no lo renuevas, tus mascotas salen de la granja y vuelves a tener que alimentarlas.</small></div>';
    h += '<div class="card"><div class="est ' + (pagada ? 'ok' : 'no') + '">' + (pagada ? '✅ Granja pagada hasta el ' + esc(fecha(G.hasta)) + '<br><small>(quedan ' + esc(MASCOTAS.tiempo(G.hasta - now)) + ')</small>' : '🔒 Aún no arriendas un espacio en la granja') + '</div>' +
      '<button type="button" class="pg" id="grjPagar"' + (diam < precio || !puedeRenovar ? ' disabled' : '') + '>' + (pagada ? '🔁 Renovar +' + dias + ' días · ' + precio + ' 💎' : '🏡 Arrendar ' + dias + ' días · ' + precio + ' 💎') + '</button>' +
      '<small>Tienes ' + diam + ' 💎' + (diam < precio ? ' · te faltan ' + (precio - diam) : '') + (pagada && !puedeRenovar ? ' · podrás renovar cuando falte menos de un mes' : '') + '</small></div>';
    const vivas = d.lista.filter(m => !m.muertaAt && (m.enGranja || m.estado !== 'muerta'));
    h += '<div class="card"><b>🐾 Tus mascotas</b><div class="ms" id="grjMs">' + (vivas.length ? '' : '<small>No tienes mascotas vivas. Adopta una en el kiosko del patio 🐶🐱</small>') + '</div></div>';
    h += '<div class="msg" id="grjMsg">' + esc(ultimoMsg) + '</div>';
    C.innerHTML = h;
    const box = document.getElementById('grjMs');
    vivas.forEach(m => {
      const info = MASCOTAS.def(m.id), fila = document.createElement('div');
      fila.className = 'm' + (m.enGranja ? ' in' : '');
      fila.innerHTML = '<div></div><div><b>' + esc(m.nombre) + ' ' + info.icon + '</b><br><small>' + (m.enGranja ? '🏡 En la granja · comida en pausa (' + esc(MASCOTAS.tiempo(m.restanteMs || 0)) + ')' : '🍖 Comida para ' + esc(MASCOTAS.tiempo(Math.max(0, m.hasta - now)))) + '</small></div>' +
        (m.enGranja ? '<button type="button" class="sale">🏃 Sacar</button>' : '<button type="button"' + (pagada ? '' : ' disabled title="Primero arrienda la granja"') + '>🏡 Dejar aquí</button>');
      try { fila.firstChild.appendChild(MASCOTAS.miniCanvas(m.id, 2)); } catch (e) {}
      fila.querySelector('button').onclick = async ev => {
        ev.target.disabled = true;
        const msg = document.getElementById('grjMsg');
        const r = await MASCOTAS.llamar(m.enGranja ? 'granja/retirar' : 'granja/dejar', { mascotaId: m.id }, msg);
        ultimoMsg = msg.textContent; pintar();
        if (r) try { toast(ultimoMsg); } catch (e) {}
      };
      box.appendChild(fila);
    });
    const bp = document.getElementById('grjPagar');
    bp.onclick = async () => {
      bp.disabled = true;
      const msg = document.getElementById('grjMsg');
      const r = await MASCOTAS.llamar('granja/pagar', {}, msg);
      ultimoMsg = msg.textContent; pintar();
      if (r) try { toast(ultimoMsg); if (window.SND) SND.play('pickup'); } catch (e) {}
    };
  }

  // ------------------------------------------------------------------------------------------------
  //  INTERACCIÓN (ESPACIO mirando algo de la granja)
  // ------------------------------------------------------------------------------------------------
  const MENSAJES = {
    granero: ['🏡 El granero huele a heno fresquito. Aquí el granjero guarda la comida de las mascotas 🥕'],
    molino: ['🌀 El molino gira con el viento y muele el grano para los animales'],
    animales: ['🐄 ¡Muuu! La vaca te mira mientras rumia', '🐑 Las ovejas se acercan a saludarte: ¡beee!', '🐔 Las gallinas picotean granitos de maíz', '🐷 El chanchito se revuelca feliz en el barro'],
    huerto: ['🥕 El huerto de la granja: zanahorias y tomates para los animales', '🍅 ¡Los tomates ya están rojitos!'],
    heno: ['🌾 Fardos de heno para el invierno'],
    abrevadero: ['💧 Agua fresca para todos los animales'],
    letrero: ['🪧 GRANJA ILC · Cuidamos a tu mascota mientras no juegas · 10 💎 al mes. Habla con el 🧑‍🌾 granjero.']
  };
  const _action = action;
  action = function () {
    if (cur === 'granja' && !talking && !p.moving && !locked && !uiLock) {
      const [dx, dy] = V[p.dir], o = tipo[k(p.x + dx, p.y + dy)];
      if (o) {
        if (o.t === 'granjero' || o.t === 'corral' || o.t === 'cartel') { abrir(); return; }
        const l = MENSAJES[o.t];
        if (l) { toast(l[Math.floor(Math.random() * l.length)]); try { if (window.SND) SND.play('blip'); } catch (e) {} return; }
      }
    }
    return _action.apply(this, arguments);
  };

  window.GRANJA = { abrir, granjero: GRANJERO, entrada: PUERTA_CA, tipo };   // tipo: lo usa el 3D (hall3d.js)
})();
