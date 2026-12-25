// ===== 🏢 CORREDORA DE PROPIEDADES (calle) + 🏢 EDIFICIO LOS AROMOS (Villa Los Aromos) · cliente · servidor: corredora.js =====
// Se carga después de exterior.js.
//   🏢 Corredora (calle, x = 91..99, puerta en 95): 2 corredores en sus escritorios, panel de propiedades, maqueta del edificio,
//      archivadores y sala de espera. Los escritorios y el panel abren el CATÁLOGO (arriendo semanal, gastos comunes, garantía,
//      venta) y la guía para arrendar.
//   🏢 Edificio Los Aromos (en la Villa Los Aromos, abajo a la izquierda; puerta en x = 6..7, y = 37): lobby (piso 1) con
//      conserje, buzones, ASCENSOR (eliges el piso) y ESCALERAS; pisos 2, 3 y 4 con pasillo y PUERTAS NUMERADAS. Tres
//      DEPARTAMENTOS PILOTO decorados se pueden visitar: 202 (estudio), 303 (1 dormitorio) y 401 (2 dormitorios con vista).
//      (Los mapas internos se llaman torre_p1..p4 y depto_* por compatibilidad.)
//   Por ahora solo se ARRIENDA: la compra de departamentos y casas no está habilitada.
(function () {
  'use strict';
  if (!MAPS.calle || MAPS.corredora || !window.HOGAR_DEF) return;
  const HD = window.HOGAR_DEF;
  const CX1 = 91, CX2 = 99, CPX = 95, ED = 'Edificio Los Aromos';
  const escH = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const plata = cr => { cr = Math.max(0, Math.round(cr || 0)); const d = Math.floor(cr / 100), c = cr % 100; return d && c ? d + ' 💎 ' + c + ' 🔹' : d ? d + ' 💎' : c + ' 🔹'; };
  let CAT = null;
  const uid = () => localStorage.getItem('rpgUserId') || '';
  const esEst = () => sessionStorage.getItem('rol') === 'estudiante';
  const cargarCat = forzar => (CAT && !forzar) ? Promise.resolve(CAT) : fetch('/api/corredora/catalogo?userId=' + encodeURIComponent(uid()), { cache: 'no-store' }).then(r => r.json()).then(d => (CAT = d)).catch(() => CAT);
  setInterval(() => { if (!document.hidden && typeof cur === 'string' && /^(torre_p|depto_|poblacion)/.test(cur)) cargarCat(true); }, 20000);
  cargarCat();
  const unidad = num => CAT && CAT.unidades.find(u => u.num === num);
  function txt(t, x, y, col, font, fondo) {
    ctx.save(); ctx.font = font || 'bold 9px Courier New'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (fondo) { const w = ctx.measureText(t).width + 8; ctx.fillStyle = fondo; ctx.fillRect(x - w / 2, y - 7, w, 14); }
    ctx.fillStyle = col; ctx.fillText(t, x, y); ctx.restore();
  }

  // ---------------------------------------------------------------------------------------------
  //  1) MAPAS
  //  Corredora: W panel de propiedades · J escritorio · M maqueta · x archivador · k sillas · q planta
  //  Torre: P puerta de ascensor · S escalera (pisar = subir/bajar) · D puerta de departamento · m conserjería · b buzones · k sofá
  //  Departamentos: K cama · x clóset · U sofá · V tele · h mesa · H cocina · R refrigerador · w WC · z ducha · v lavamanos · q planta
  // ---------------------------------------------------------------------------------------------
  MAPS.corredora = {
    rows: ['######################', '#WWWWWW....q...xxxxxx#', '#....................#', '#....JJ.....JJ.......#', '#....................#', '#.........MM.........#', '#.........MM.........#', '#...kkk........kkk...#', '#..q..............q..#', '#....................#', '##########..##########'],
    fl: ['#eaf2f8', '#d6eaf8'], wall: '#1a5276', trim: '#0e2f44',
    hint: '🏢 Corredora de Propiedades Matherias · habla con un corredor en su escritorio o mira el panel para ver el 📋 catálogo de departamentos · salida abajo',
    warps: { '10,10': ['calle', CPX, 6, 'down'], '11,10': ['calle', CPX, 6, 'down'] },
    npcs: [
      { name: 'Corredora Valentina', body: '#1a5276', hair: '#5d4037', x: 5, y: 2, dir: 'down', lines: ['¡Hola! Bienvenido a Corredora Matherias. 🏢', 'Acércate a mi escritorio y te muestro el catálogo de departamentos del Edificio Los Aromos, en la villa.'] },
      { name: 'Corredor Andrés', body: '#1a5276', hair: '#212121', x: 12, y: 2, dir: 'down', lines: ['¿Buscas arrendar? 🔑 Por ahora solo arrendamos: la venta de departamentos todavía no está habilitada.', 'Tenemos departamentos piloto para visitar: ¡pídeme el catálogo!'] }
    ]
  };
  MAPS.calle.warps[CPX + ',5'] = ['corredora', 10, 9, 'up'];

  MAPS.torre_p1 = {
    rows: ['###########PP###########', '#.............bbb.SS...#', '#......................#', '#mmmmmm................#', '#......................#', '#.........kk...........#', '#..q................q..#', '#......................#', '#......................#', '#......................#', '###########..###########'],
    fl: ['#f2e6d9', '#e8d8c4'], wall: '#5d6d7e', trim: '#34495e',
    hint: '🏢 Edificio Los Aromos · Lobby (piso 1) · 🛗 ascensor al fondo · 🪜 escalera a la derecha · 🧑‍✈️ conserjería a la izquierda · salida abajo',
    warps: { '11,10': ['poblacion', 6, 38, 'down'], '12,10': ['poblacion', 7, 38, 'down'], '18,1': ['torre_p2', 18, 2, 'down'], '19,1': ['torre_p2', 19, 2, 'down'] },
    npcs: [{ name: 'Conserje Héctor', body: '#2c3e50', hair: '#9e9e9e', x: 4, y: 2, dir: 'down', lines: ['¡Buenas! Soy Héctor, el conserje del Edificio Los Aromos. 🧑‍✈️', 'El ascensor está al fondo y la escalera a la derecha. Los departamentos están en los pisos 2 al 7: 6 por piso.', '¿Arrendaste uno? Escribe tu llave digital (código de 4 números) en el teclado de la puerta. Lo encuentras en tu menú → 🏠 Arriendo. 🔑', 'Los pilotos para visitar son el 202, el 303 y el 401. ¡Pasa no más!'] }]
  };
  const PISO = ['#####D##D##PP##D########', '#.................SS...#', '#......................#', '#..q................q..#', '#......................#', '#......................#', '#......kk..............#', '#......................#', '#..q................q..#', '#......................#', '#####D#####D####D#######'];
  const PISO_MAX = 7;
  for (let n = 2; n <= PISO_MAX; n++) {
    const abajo = n === 2 ? 'torre_p1' : 'torre_p' + (n - 1), arriba = n === PISO_MAX ? abajo : 'torre_p' + (n + 1);
    MAPS['torre_p' + n] = {
      rows: PISO.slice(), fl: ['#ece6dd', '#e2d9cb'], wall: '#5d6d7e', trim: '#34495e',
      hint: '🏢 Edificio Los Aromos · Piso ' + n + ' · departamentos ' + n + '01 a ' + n + '06 (escribe tu código en el teclado de la puerta) · 🪜 escalera: izquierda baja' + (n < PISO_MAX ? ', derecha sube' : '') + ' · 🛗 ascensor al centro',
      warps: { '18,1': [abajo, 18, 2, 'down'], '19,1': [arriba, 19, 2, 'down'] }
    };
  }
  // puertas de cada piso: [x, y] → N° (N01, N02, N03 arriba; N04, N05, N06 abajo)
  const PUERTAS = [[5, 0, 1], [8, 0, 2], [15, 0, 3], [5, 10, 4], [11, 10, 5], [16, 10, 6]];   // (pisos de 24 de ancho)
  const numPuerta = (mapa, x, y) => { const m = /^torre_p(\d)$/.exec(mapa); if (!m) return 0; const p = PUERTAS.find(q => q[0] === x && q[1] === y); return p ? Number(m[1]) * 100 + p[2] : 0; };
  // 🏠 departamentos piloto (decorados: ver «DEPTOS PILOTO» en el dibujo)
  //  K cama (2×2) · n velador · x clóset · y librero · d escritorio · l lámpara de pie · B sofá (mira hacia la tele) · V tele (2)
  //  h mesa de comedor (2×2) · H mueble de cocina · R refrigerador · w WC · z ducha · v lavamanos · q planta
  MAPS.depto_estudio = {
    rows: HD.PLANTAS.estudio.rows.slice(),
    fl: ['#d9b382', '#d9b382'], wall: '#efe6d8', trim: '#bfae96',
    hint: '🏠 Depto 202 · PILOTO · Estudio (32 m²): un solo ambiente con dormitorio, living, cocina americana y baño · salida abajo',
    warps: { '6,10': ['torre_p2', 8, 1, 'down'], '7,10': ['torre_p2', 8, 1, 'down'] }
  };
  MAPS.depto_1d = {
    rows: HD.PLANTAS['1d'].rows.slice(),
    fl: ['#d9b382', '#d9b382'], wall: '#efe6d8', trim: '#bfae96',
    hint: '🏠 Depto 303 · PILOTO · 1 dormitorio (46 m²): dormitorio amplio con escritorio, living con ventanal, cocina, comedor y baño · salida abajo',
    warps: { '9,12': ['torre_p3', 15, 1, 'down'], '10,12': ['torre_p3', 15, 1, 'down'] }
  };
  MAPS.depto_2d = {
    rows: HD.PLANTAS['2d'].rows.slice(),
    fl: ['#d9b382', '#d9b382'], wall: '#efe6d8', trim: '#bfae96',
    hint: '🏠 Depto 401 · PILOTO · 2 dormitorios (64 m²): pieza principal, pieza de visitas, gran living con ventanal y vista a la ciudad, comedor, cocina, baño y recibidor · salida abajo',
    warps: { '12,13': ['torre_p4', 5, 1, 'down'], '13,13': ['torre_p4', 5, 1, 'down'] }
  };
  // decoración de cada piloto: zonas de piso/muro, alfombras, ventanas (en el muro de arriba), cuadros y colores de las camas
  //   zona: [tipo, x1, y1, x2, y2] (la primera que calce) · tipo: dorm, dorm2, bano, cocina (lo demás es living)
  const DECO = { depto_estudio: HD.PLANTAS.estudio.deco, depto_1d: HD.PLANTAS['1d'].deco, depto_2d: HD.PLANTAS['2d'].deco };
  const PILOTOS = { 202: ['depto_estudio', 6, 9], 303: ['depto_1d', 9, 11], 401: ['depto_2d', 12, 12] };
  // 🏠 un mapa propio para cada departamento arrendable («depto_305», …): misma planta que su piloto, pero es otra sala
  //    (así los vecinos no se ven entre sí en el multijugador). Se entra solo con la llave digital (código de 4 números).
  const TIPO_PUERTA = ['2d', 'estudio', '1d', 'estudio', '1d', '2d'];               // N01..N06 (igual que corredora.js del servidor)
  const PLANTA = { estudio: ['depto_estudio', 6, 9, 'Estudio'], '1d': ['depto_1d', 9, 11, '1 dormitorio'], '2d': ['depto_2d', 12, 12, '2 dormitorios'] };
  const BASE = {}, UNI = {};
  for (let piso = 2; piso <= PISO_MAX; piso++) PUERTAS.forEach(([dx, dy, n]) => {
    const num = piso * 100 + n, tipo = TIPO_PUERTA[n - 1], pl = PLANTA[tipo];
    UNI[num] = { tipo, piso, x: dx, y: dy, entrada: ['depto_' + num, pl[1], pl[2]] };
    if (PILOTOS[num]) return;
    const T0 = MAPS[pl[0]], id = 'depto_' + num, salida = ['torre_p' + piso, dx, dy === 0 ? 1 : 9, dy === 0 ? 'down' : 'up'], warps = {};
    Object.keys(T0.warps).forEach(k => { warps[k] = salida; });
    MAPS[id] = { rows: T0.rows.slice(), fl: T0.fl, wall: T0.wall, trim: T0.trim, warps, hint: '🏠 Depto ' + num + ' · ' + pl[3] + ' · piso ' + piso + ' del Edificio Los Aromos · salida abajo' };
    BASE[id] = pl[0];
  });
  if (MAPS.poblacion) { MAPS.poblacion.warps['6,37'] = ['torre_p1', 11, 9, 'up']; MAPS.poblacion.warps['7,37'] = ['torre_p1', 12, 9, 'up']; }

  // ---------------------------------------------------------------------------------------------
  //  2) DIBUJO
  // ---------------------------------------------------------------------------------------------
  function fachadas() {
    // 🏢 corredora: oficina con vitrina de propiedades
    let X = CX1 * T, W = (CX2 - CX1 + 1) * T, H = 6 * T;
    rect(X, 0, W, H - 4, '#d6eaf8'); rect(X, 0, W, 12, '#1a5276'); rect(X, 12, W, 3, '#f5b041');
    for (let i = 0; i < 3; i++) { const wx = X + 10 + i * ((W - 20) / 3); rect(wx, 22, (W - 20) / 3 - 8, 30, '#0e2f44'); rect(wx + 2, 24, (W - 20) / 3 - 12, 26, '#aed6f1'); }
    rect(X + 14, 3 * T - 6, W - 28, 28, '#1a5276'); rect(X + 16, 3 * T - 4, W - 32, 24, '#2471a3');
    txt('🏢 CORREDORA MATHERIAS', X + W / 2, 3 * T + 8, '#fff', 'bold 9px Courier New');
    rect(X + 8, 4 * T, 3 * T - 14, 2 * T - 6, '#0e2f44'); rect(X + 10, 4 * T + 2, 3 * T - 18, 2 * T - 10, '#fdfefe');   // vitrina con avisos
    for (let i = 0; i < 4; i++) { rect(X + 14 + (i % 2) * 36, 4 * T + 6 + (i >> 1) * 26, 30, 20, ['#f5b7b1', '#a9dfbf', '#f9e79f', '#aed6f1'][i]); txt(['ARRIENDO', 'VENTA', '1 DORM', '2 DORM'][i], X + 29 + (i % 2) * 36, 4 * T + 16 + (i >> 1) * 26, '#1c2833', 'bold 5px Courier New'); }
    const pX = CPX * T + 2; rect(pX - 4, 4 * T - 2, T + 4, 4, '#0e2f44'); rect(pX, 4 * T + 2, T - 4, 2 * T - 6, '#0e2f44'); rect(pX + 3, 4 * T + 5, T - 10, 2 * T - 12, '#d6eaf8');
  }
  const P = (X, Y, c) => rect(X, Y, T, T, c);
  function mueble(c, x, y, X, Y, piso) {
    if (piso) P(X, Y, piso);
    if (c === 'K') { const izq = MAP[y][x - 1] !== 'K', arriba = !MAP[y - 1] || MAP[y - 1][x] !== 'K';
      rect(X + (izq ? 3 : 0), Y + (arriba ? 2 : 0), T - (izq ? 3 : 0) - (MAP[y][x + 1] !== 'K' ? 3 : 0), T - (arriba ? 2 : 0), '#7d5a3c');
      rect(X + (izq ? 5 : 0), Y + (arriba ? 4 : 0), T - (izq ? 5 : 0) - (MAP[y][x + 1] !== 'K' ? 5 : 0), T - (arriba ? 4 : 0), arriba ? '#fdfefe' : '#5dade2');
      if (arriba) { rect(X + (izq ? 7 : 2), Y + 6, 20, 8, '#ebf5fb'); rect(X + (izq ? 5 : 0), Y + 18, T - (izq ? 5 : 0) - (MAP[y][x + 1] !== 'K' ? 5 : 0), T - 18, '#5dade2'); } }
    else if (c === 'x') { rect(X + 2, Y - 8, T - 4, T + 6, '#a04000'); rect(X + 4, Y - 6, T / 2 - 5, T + 2, '#ba6b2b'); rect(X + T / 2 + 1, Y - 6, T / 2 - 5, T + 2, '#ba6b2b'); rect(X + T / 2 - 3, Y + 8, 2, 4, '#f5cba7'); rect(X + T / 2 + 1, Y + 8, 2, 4, '#f5cba7'); }
    else if (c === 'U') { const izq = MAP[y][x - 1] !== 'U'; rect(X + (izq ? 2 : 0), Y + 4, T - (izq ? 2 : 0) - (MAP[y][x + 1] !== 'U' ? 2 : 0), 22, '#7b241c'); rect(X + (izq ? 4 : 0), Y + 10, T - (izq ? 4 : 0) - (MAP[y][x + 1] !== 'U' ? 4 : 0), 14, '#a93226'); }
    else if (c === 'V') { const izq = MAP[y][x - 1] !== 'V'; rect(X, Y + 14, T, 12, '#6e2c00'); if (izq) { rect(X + 8, Y - 4, 2 * T - 16, 18, '#17202a'); rect(X + 10, Y - 2, 2 * T - 20, 14, Math.floor(frame / 40) % 2 ? '#5dade2' : '#48c9b0'); } }
    else if (c === 'h') { rect(X + 2, Y + 4, T - 4, T - 8, '#a04000'); rect(X + 4, Y + 6, T - 8, T - 12, '#ca6f1e'); if (MAP[y][x - 1] !== 'h') rect(X - 4, Y + 10, 6, 10, '#6e2c00'); if (MAP[y][x + 1] !== 'h') rect(X + T - 2, Y + 10, 6, 10, '#6e2c00'); }
    else if (c === 'H') { rect(X, Y + 4, T, T - 4, '#bdc3c7'); rect(X, Y + 2, T, 4, '#7f8c8d'); rect(X + 6, Y + 8, 7, 7, '#2c3e50'); rect(X + 18, Y + 8, 7, 7, '#2c3e50'); rect(X + 4, Y + 20, T - 8, 8, '#95a5a6'); }
    else if (c === 'R') { rect(X + 4, Y - 10, T - 8, T + 8, '#ecf0f1'); rect(X + 4, Y - 10, T - 8, 1, '#95a5a6'); rect(X + 4, Y + 4, T - 8, 1, '#95a5a6'); rect(X + T - 9, Y - 6, 2, 6, '#7f8c8d'); rect(X + T - 9, Y + 8, 2, 8, '#7f8c8d'); }
    else if (c === 'w') { rect(X, Y, T, T, '#d6eaf8'); rect(X + 9, Y + 4, 14, 8, '#fdfefe'); rect(X + 8, Y + 12, 16, 14, '#fdfefe'); rect(X + 11, Y + 15, 10, 8, '#aed6f1'); }
    else if (c === 'z') { rect(X, Y, T, T, '#aed6f1'); rect(X + 3, Y + 3, T - 6, T - 6, '#d6eaf8'); rect(X + 14, Y + 2, 4, 4, '#95a5a6'); if (frame % 40 < 20) for (let i = 0; i < 4; i++) rect(X + 8 + i * 5, Y + 10 + (frame + i * 7) % 14, 1, 3, '#5dade2'); }
    else if (c === 'v') { rect(X, Y, T, T, '#d6eaf8'); rect(X + 6, Y + 8, T - 12, 12, '#fdfefe'); rect(X + 10, Y + 11, T - 20, 6, '#aed6f1'); rect(X + 14, Y + 2, 4, 7, '#95a5a6'); rect(X + 6, Y - 10, T - 12, 10, '#aed6f1'); }
    else if (c === 'q') { rect(X + 10, Y + 20, 12, 10, '#a04000'); rect(X + 6, Y + 6, 20, 15, '#27ae60'); rect(X + 11, Y + 2, 10, 8, '#2ecc71'); }
    else if (c === 'k') { rect(X + 3, Y + 8, 26, 16, '#2471a3'); rect(X + 3, Y + 4, 26, 6, '#1a5276'); }
    else if (c === 'J') { rect(X, Y + 6, T, 18, '#6e2c00'); rect(X, Y + 4, T, 4, '#a04000'); if (MAP[y][x - 1] !== 'J') { rect(X + 14, Y - 6, 18, 12, '#212f3d'); rect(X + 16, Y - 4, 14, 8, '#aed6f1'); } else { rect(X + 4, Y - 2, 12, 6, '#fdfefe'); } }
    else if (c === 'W') { rect(X, Y - 2, T, T - 4, '#1a5276'); rect(X + 2, Y, T - 4, T - 8, '#fdfefe'); rect(X + 5, Y + 3, T - 10, 8, ['#f5b7b1', '#a9dfbf', '#f9e79f', '#aed6f1'][x % 4]); rect(X + 5, Y + 13, T - 12, 2, '#7f8c8d'); rect(X + 5, Y + 17, T - 16, 2, '#7f8c8d'); }
    else if (c === 'M') { rect(X, Y, T, T, '#5d4037'); rect(X + 2, Y + 2, T - 4, T - 4, '#8d6e63'); }
    else if (c === 'm') { rect(X, Y + 6, T, 24, '#5d4037'); rect(X, Y + 4, T, 6, '#8d6e63'); if (x === 1) { rect(X + 8, Y - 2, 16, 9, '#212f3d'); rect(X + 10, Y - 1, 12, 6, '#58d68d'); } }
    else if (c === 'b') { rect(X, Y - 10, T, T + 6, '#7f8c8d'); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { rect(X + 2 + j * 15, Y - 8 + i * 10, 13, 8, '#bdc3c7'); rect(X + 6 + j * 15, Y - 5 + i * 10, 5, 1, '#2c3e50'); } }
  }
  function puertaDepto(X, Y, num, abajo) {
    const u = unidad(num), est = u ? u.estado : '', mia = CAT && CAT.mio === num;
    rect(X + 4, Y + (abajo ? 4 : 2), T - 8, T - 4, mia ? '#1e8449' : '#5d3a1a'); rect(X + 6, Y + (abajo ? 6 : 4), T - 12, T - 8, '#935116'); rect(X + T - 11, Y + 16, 3, 3, '#f5b041');
    for (let k = 0; k < 3; k++) rect(X + 8, Y + (abajo ? 9 : 7) + k * 7, T - 16, 1, '#7e4513');
    rect(X + T - 3, Y + 12, 5, 8, '#2c3e50'); rect(X + T - 2, Y + 13, 3, 2, est === 'bloqueado' ? '#e74c3c' : '#58d68d');   // teclado de la puerta
    txt(String(num), X + T / 2, Y + (abajo ? 2 : 12), '#fff', 'bold 7px Courier New', u && u.piloto ? '#d4ac0d' : mia ? '#1e8449' : '#1c2833');
    const ty = Y + (abajo ? -10 : 26);
    if (u && u.piloto) txt('PILOTO', X + T / 2, ty, '#1c2833', 'bold 5px Courier New', '#f9e79f');
    else if (mia) txt('🏠 TU DEPTO', X + T / 2, ty, '#fff', 'bold 5px Courier New', '#1e8449');
    else if (est === 'disponible') txt('SE ARRIENDA', X + T / 2, ty, '#fff', 'bold 5px Courier New', '#2471a3');
    else if (est === 'arrendado' && u.inquilino) txt(u.inquilino.split(' ')[0].slice(0, 10), X + T / 2, ty, '#3e2723', 'bold 5px Courier New', '#f5e6c8');
    if (est === 'bloqueado') { ctx.save(); ctx.strokeStyle = '#f1c40f'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X + 5, Y + 6); ctx.lineTo(X + T - 5, Y + T - 4); ctx.moveTo(X + T - 5, Y + 6); ctx.lineTo(X + 5, Y + T - 4); ctx.stroke(); ctx.restore(); }
  }
  // ---------------------------------------------------------------------------------------------
  //  🏠 DEPTOS PILOTO decorados: piso de madera/cerámica, muros con papel mural, ventanas con cortinas y luz,
  //     alfombras, cuadros, reloj, camas con plumón, cocina con encimera, baño con azulejos, plantas y lámparas
  // ---------------------------------------------------------------------------------------------
  const AGUA = {};                                                             // 🚿 ducha abierta: mapa → hasta cuándo (se cierra sola a los 20 s)
  const R = (x, y, w, h, c) => rect(Math.round(x), Math.round(y), Math.round(w), Math.round(h), c);
  const hsh = (x, y) => (((x + 7) * 73856093) ^ ((y + 3) * 19349663)) >>> 0;
  const mix = (a, b, t) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16), f = (s) => [(A >> s) & 255, (B >> s) & 255];
    return '#' + [16, 8, 0].map(s => { const [p, q] = f(s); return Math.round(p + (q - p) * t).toString(16).padStart(2, '0'); }).join(''); };
  const zona = (D, x, y) => { for (const z of D.zonas) if (x >= z[1] && x <= z[3] && y >= z[2] && y <= z[4]) return z[0]; return 'living'; };
  const PAPEL = { dorm: ['#dbe5f1', '#cdd9ea'], dorm2: ['#f7e4dc', '#eed3c8'], bano: ['#e2f3f3', '#cbe8e8'], cocina: ['#edf2e4', '#dfe8d1'], living: ['#f4ecdc', '#e9dcc3'] };
  const circ = (x, y, r, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
  const sombra = (x, y, w, h) => R(x, y, w, h, 'rgba(60,35,15,.16)');
  function pisoD(z, x, y, X, Y) {
    if (z === 'bano') { R(X, Y, T, T, '#f1f7f8'); for (let i = 0; i <= T; i += 16) { R(X + i, Y, 1, T, '#d3e5e8'); R(X, Y + i, T, 1, '#d3e5e8'); } return; }
    if (z === 'cocina') { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) R(X + i * 16, Y + j * 16, 16, 16, (i + j + x + y) % 2 ? '#e6dccb' : '#f8f4ec'); return; }
    const tono = z === 'dorm' || z === 'dorm2' ? ['#d6ad7c', '#cfa371', '#dcb689'] : ['#c99a63', '#bf8f58', '#d2a46e'];
    for (let k = 0; k < 4; k++) {
      const h = hsh(x, y * 4 + k); R(X, Y + k * 8, T, 8, tono[h % 3]); R(X, Y + k * 8 + 7, T, 1, 'rgba(110,70,35,.28)');
      R(X + (k % 2 ? 9 : 23) + (h >> 3) % 5, Y + k * 8, 1, 7, 'rgba(110,70,35,.28)'); if (h % 7 === 0) R(X + (h >> 5) % 24 + 4, Y + k * 8 + 3, 3, 1, 'rgba(110,70,35,.18)');
    }
  }
  function muroD(D, x, y, X, Y) {
    const ab = MAP[y + 1] && MAP[y + 1][x];
    if (ab && ab !== '#') {                                                       // cara visible del muro
      const z = zona(D, x, y + 1), pp = PAPEL[z];
      R(X, Y, T, T, pp[0]);
      if (z === 'bano' || z === 'cocina') { ctx.save(); ctx.beginPath(); ctx.rect(X, Y, T, T); ctx.clip(); for (let j = 0; j < 3; j++) for (let i = -1; i < 4; i++) R(X + i * 10 + (j % 2) * 5 + 1, Y + 7 + j * 7, 9, 6, j % 2 ? pp[1] : mix(pp[0], '#ffffff', .4)); ctx.restore(); }
      else for (let i = 0; i < T; i += 8) { R(X + i + 2, Y + 6, 3, 21, pp[1]); if ((i + y) % 16 === 0) R(X + i + 6, Y + 14, 1, 2, pp[1]); }
      R(X, Y, T, 6, '#ece2d2'); R(X, Y + 6, T, 1, '#c7b79e');                       // cornisa
      R(X, Y + 26, T, 6, '#fbf8f2'); R(X, Y + 26, T, 1, '#d4c6af'); R(X, Y + 31, T, 1, '#b8a68a');   // guardapolvo
    } else {                                                                      // muro visto desde arriba
      R(X, Y, T, T, '#ece2d2'); R(X + 3, Y + 3, T - 6, T - 6, '#e5d9c6');
      const l = MAP[y][x - 1], r = MAP[y][x + 1];
      if (l && l !== '#') R(X, Y, 2, T, '#bfae94'); if (r && r !== '#') R(X + T - 2, Y, 2, T, '#bfae94');
      if (!ab) R(X, Y + T - 3, T, 3, '#bfae94');
    }
  }
  function ventanaD(x, w, vista) {
    const X = x * T + 4, W = w * T - 8, Y = 3, H = 22;
    R(X - 3, Y - 2, W + 6, H + 4, '#fdfcf9'); R(X, Y, W, H, '#a9d8f2'); R(X, Y + H / 2, W, H / 2, '#cbe9f8');
    if (vista) {                                                                  // vista a la ciudad
      circ(X + W - 22, Y + 7, 4, '#ffe08a');
      for (let i = 0, bx = X; bx < X + W; i++) { const bw = 10 + (i * 7) % 9, bh = 7 + (i * 11) % 12; R(bx, Y + H - bh, bw, bh, '#93b4c9'); bx += bw + 1; }
      for (let i = 0, bx = X + 4; bx < X + W; i++) { const bw = 12 + (i * 5) % 8, bh = 4 + (i * 13) % 9; R(bx, Y + H - bh, bw, bh, '#5f7f96');
        for (let wy = Y + H - bh + 2; wy < Y + H - 1; wy += 3) for (let wx = bx + 2; wx < bx + bw - 1; wx += 3) if ((wx + wy + i) % 4) R(wx, wy, 1, 1, '#f9e79f'); bx += bw + 6; }
      for (let mx = X + 2 * T - 4; mx < X + W; mx += 2 * T) R(mx, Y, 2, H, '#fdfcf9');
    } else {
      R(X + 4, Y + 4, 8, 3, '#ffffff'); R(X + 7, Y + 2, 5, 2, '#ffffff'); R(X + W - 14, Y + 8, 7, 2, '#ffffff');
      R(X + W / 2 - 1, Y, 2, H, '#fdfcf9'); R(X, Y + H / 2 - 1, W, 2, '#fdfcf9');
    }
    R(X - 6, Y + H + 1, W + 12, 3, '#fbf8f2'); R(X - 6, Y + H + 4, W + 12, 1, '#c7b79e');   // alféizar
    const cort = vista ? '#c0773a' : '#e7c9a0';
    R(X - 11, Y - 5, W + 22, 2, '#6d4c33');                                          // barra
    for (const cx of [X - 9, X + W + 1]) { R(cx, Y - 3, 8, H + 10, cort); R(cx + 2, Y - 3, 1, H + 10, mix(cort, '#000000', .15)); R(cx + 5, Y - 3, 1, H + 10, mix(cort, '#000000', .15)); R(cx, Y + H / 2 + 2, 8, 2, mix(cort, '#000000', .25)); }
    ctx.save(); ctx.globalAlpha = .09; ctx.fillStyle = '#fff3c9'; ctx.beginPath();     // luz que entra
    ctx.moveTo(X, T); ctx.lineTo(X + W, T); ctx.lineTo(X + W + 26, T + 84); ctx.lineTo(X + 26, T + 84); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  function cuadroD(cx, y, tipo) {
    const X = Math.round(cx * T + T / 2 - 10), Y = y * T + 8;
    if (tipo === 'reloj') { circ(X + 10, Y + 8, 8, '#6d4c33'); circ(X + 10, Y + 8, 6.5, '#fffdf7');
      const d = new Date(), a1 = (d.getHours() % 12 + d.getMinutes() / 60) / 12 * Math.PI * 2, a2 = d.getMinutes() / 60 * Math.PI * 2;
      ctx.strokeStyle = '#2d3436'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X + 10, Y + 8); ctx.lineTo(X + 10 + Math.sin(a1) * 3.5, Y + 8 - Math.cos(a1) * 3.5);
      ctx.moveTo(X + 10, Y + 8); ctx.lineTo(X + 10 + Math.sin(a2) * 5, Y + 8 - Math.cos(a2) * 5); ctx.stroke(); return; }
    if (tipo !== 'espejo' && tipo !== 'repisa' && tipo !== 'guirnalda') { R(X - 1, Y - 1, 22, 17, '#8a6a45'); R(X + 1, Y + 1, 18, 13, '#fffdf7'); }
    if (tipo === 'mar') { R(X + 2, Y + 2, 16, 6, '#9fd3f0'); R(X + 2, Y + 8, 16, 3, '#3c8dbc'); R(X + 2, Y + 11, 16, 2, '#f3d9a4'); circ(X + 14, Y + 5, 2, '#ffd166'); }
    else if (tipo === 'abstracto') { R(X + 2, Y + 2, 16, 11, '#f6efe4'); circ(X + 7, Y + 7, 4, '#e07a5f'); R(X + 10, Y + 4, 6, 7, '#3d5a80'); R(X + 4, Y + 10, 10, 2, '#f2cc8f'); }
    else if (tipo === 'planta') { R(X + 2, Y + 2, 16, 11, '#f1ede3'); R(X + 9, Y + 4, 1, 9, '#40916c'); for (let i = 0; i < 3; i++) { R(X + 5, Y + 5 + i * 3, 4, 2, '#52b788'); R(X + 10, Y + 4 + i * 3, 4, 2, '#2d6a4f'); } }
    else if (tipo === 'montana') { R(X + 2, Y + 2, 16, 11, '#a9d6ef'); ctx.fillStyle = '#5d6d7e'; ctx.beginPath(); ctx.moveTo(X + 2, Y + 13); ctx.lineTo(X + 8, Y + 4); ctx.lineTo(X + 13, Y + 10); ctx.lineTo(X + 15, Y + 7); ctx.lineTo(X + 18, Y + 13); ctx.fill(); R(X + 7, Y + 5, 3, 2, '#fff'); R(X + 2, Y + 12, 16, 1, '#52b788'); }
    else if (tipo === 'espejo') { circ(X + 10, Y + 7, 9, '#c9a227'); circ(X + 10, Y + 7, 7.5, '#d6eaf8'); R(X + 6, Y + 3, 2, 6, '#fff'); }
    else if (tipo === 'repisa') { R(X - 3, Y + 11, 26, 3, '#8a6240'); R(X - 1, Y + 14, 2, 3, '#6d4c33'); R(X + 19, Y + 14, 2, 3, '#6d4c33'); R(X + 1, Y + 6, 6, 5, '#c8553d'); circ(X + 4, Y + 4, 4, '#52b788'); R(X + 10, Y + 5, 3, 6, '#457b9d'); R(X + 13, Y + 4, 3, 7, '#e63946'); R(X + 16, Y + 7, 4, 4, '#f1faee'); }
    else if (tipo === 'guirnalda') { ctx.strokeStyle = '#3e2723'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X - 6, Y); ctx.quadraticCurveTo(X + 10, Y + 12, X + 26, Y); ctx.stroke(); ['#ffd166', '#ef476f', '#06d6a0', '#118ab2', '#ffd166'].forEach((c, i) => { const t = i / 4, bx = X - 6 + t * 32, by = Y + 6 * Math.sin(Math.PI * t) + 2; circ(bx, by, 2, (frame >> 4) % 2 === i % 2 ? c : 'rgba(255,255,255,.6)'); }); }
    else if (tipo === 'estrellas') { R(X + 2, Y + 2, 16, 11, '#1d3557'); [[4, 4], [9, 3], [14, 6], [6, 9], [12, 10], [16, 3]].forEach(([a, b]) => R(X + a, Y + b, 1, 1, '#ffd166')); circ(X + 13, Y + 5, 2, '#f1faee'); }
  }
  function alfombraD(x, y, w, h, col, borde) {
    const X = x * T + 4, Y = y * T + 4, W = w * T - 8, H = h * T - 8;
    sombra(X + 2, Y + 2, W, H); R(X, Y, W, H, col); R(X + 3, Y + 3, W - 6, H - 6, borde); R(X + 5, Y + 5, W - 10, H - 10, col);
    for (let i = X + 9; i < X + W - 9; i += 10) for (let j = Y + 9; j < Y + H - 9; j += 10) R(i, j, 3, 3, borde);
    for (let i = X + 1; i < X + W; i += 3) { R(i, Y - 2, 1, 2, borde); R(i, Y + H, 1, 2, borde); }   // flecos
  }
  function muebleD(D, c, x, y, X, Y, VM) {
    const MM = VM || MAP, at = (dx, dy) => MM[y + dy] && MM[y + dy][x + dx];
    if (c === 'K' && at(-1, 0) !== 'K' && at(0, -1) !== 'K') {                       // 🛏️ cama 2×2
      const W = 2 * T, H = 2 * T, col = D.camas[D._cama++ % D.camas.length];
      sombra(X + 4, Y + H - 4, W - 4, 5);
      R(X + 3, Y - 9, W - 6, 15, '#6d4c33'); R(X + 5, Y - 7, W - 10, 11, '#8a6240'); for (let i = X + 10; i < X + W - 8; i += 9) R(i, Y - 6, 2, 9, '#6d4c33');
      R(X + 3, Y + 4, W - 6, H - 7, '#6d4c33'); R(X + 5, Y + 4, W - 10, H - 11, '#fbfaf6');
      for (const px of [X + 8, X + W - 30]) { R(px, Y + 7, 22, 11, '#ffffff'); R(px, Y + 17, 22, 1, '#d8d2c7'); R(px + 1, Y + 8, 20, 1, '#f1eee8'); }
      R(X + 5, Y + 22, W - 10, H - 30, col); R(X + 5, Y + 22, W - 10, 5, mix(col, '#ffffff', .45)); R(X + 5, Y + 27, W - 10, 1, mix(col, '#000000', .2));
      for (let i = X + 10; i < X + W - 10; i += 9) for (let j = Y + 31; j < Y + H - 12; j += 8) R(i, j, 2, 2, mix(col, '#ffffff', .3));
      R(X + 5, Y + H - 15, W - 10, 7, '#efe3cc'); for (let i = X + 7; i < X + W - 7; i += 4) R(i, Y + H - 15, 2, 7, '#e2d1b2');   // manta a los pies
    }
    else if (c === 'n') { sombra(X + 6, Y + 26, 22, 4); R(X + 5, Y + 8, 22, 20, '#8a6240'); R(X + 5, Y + 8, 22, 4, '#a67a50'); R(X + 7, Y + 15, 18, 1, '#6d4c33'); R(X + 15, Y + 19, 2, 2, '#e9c46a');
      circ(X + 16, Y + 1, 12, 'rgba(255,224,140,.18)'); R(X + 14, Y + 1, 4, 8, '#d8d2c7'); R(X + 10, Y - 6, 12, 8, '#f6e3b4'); R(X + 10, Y + 1, 12, 1, '#d9b86c'); }
    else if (c === 'x') { sombra(X + 3, Y + 27, T - 4, 4); R(X + 2, Y - 15, T - 4, T + 12, '#6d4c33'); R(X + 4, Y - 13, T / 2 - 5, T + 8, '#9a6b42'); R(X + T / 2 + 1, Y - 13, T / 2 - 5, T + 8, '#9a6b42');
      R(X + 6, Y - 11, T / 2 - 9, 10, '#a77a4f'); R(X + T / 2 + 3, Y - 11, T / 2 - 9, 10, '#a77a4f'); R(X + T / 2 - 4, Y + 2, 2, 6, '#e9c46a'); R(X + T / 2 + 2, Y + 2, 2, 6, '#e9c46a'); R(X + 1, Y - 17, T - 2, 3, '#5a3d27'); }
    else if (c === 'y') { sombra(X + 3, Y + 27, T - 4, 4); R(X + 2, Y - 15, T - 4, T + 12, '#6d4c33'); R(X + 4, Y - 13, T - 8, T + 8, '#4e3423');
      const LIB = ['#e63946', '#457b9d', '#f4a261', '#2a9d8f', '#e9c46a', '#8d99ae', '#b5838d'];
      for (let f = 0; f < 4; f++) { const sy = Y - 13 + f * 10; R(X + 4, sy + 9, T - 8, 2, '#6d4c33');
        for (let bx = X + 5, i = 0; bx < X + T - 6; i++) { const h = hsh(x * 9 + f, i), bw = 2 + h % 3, bh = 5 + h % 4; if (h % 9 === 0) { bx += 3; continue; } R(bx, sy + 9 - bh, bw, bh, LIB[h % LIB.length]); bx += bw + 1; } }
      if (at(-1, 0) !== 'y') { R(X + 8, Y - 22, 8, 7, '#c8553d'); R(X + 6, Y - 28, 12, 7, '#52b788'); } }
    else if (c === 'd') { sombra(X + 2, Y + 27, T - 2, 4); R(X + 1, Y + 6, T - 2, 5, '#a67a50'); R(X + 2, Y + 11, 3, 16, '#6d4c33'); R(X + T - 5, Y + 11, 3, 16, '#6d4c33');
      R(X + 6, Y - 4, 18, 11, '#2d3436'); R(X + 7, Y - 3, 16, 8, Math.floor(frame / 50) % 2 ? '#74b9ff' : '#81ecec'); R(X + 4, Y + 6, 22, 2, '#b2bec3'); R(X + 25, Y + 3, 4, 4, '#f1faee');
      R(X + 9, Y + 18, 14, 6, '#3d5a80'); R(X + 9, Y + 15, 14, 3, '#293241'); }                  // silla
    else if (c === 'l') { circ(X + 16, Y - 6, 15, 'rgba(255,224,140,.16)'); circ(X + 16, Y + 26, 5, '#6d6875'); R(X + 15, Y - 4, 2, 30, '#6d6875'); R(X + 8, Y - 14, 16, 11, '#f6e3b4'); R(X + 8, Y - 4, 16, 1, '#d9b86c'); }
    else if (c === 'B') {                                                              // 🛋️ sofá (mira hacia arriba, a la tele)
      const izq = at(-1, 0) !== 'B', der = at(1, 0) !== 'B', col = '#4f7cac', osc = '#3b5f86';
      sombra(X, Y + 28, T, 4); R(X, Y + 6, T, 16, mix(col, '#ffffff', .15)); R(X, Y + 20, T, 10, osc); R(X, Y + 19, T, 2, mix(osc, '#000000', .2));
      if (!der) R(X + T - 1, Y + 7, 1, 12, osc);
      if (izq) { R(X, Y + 4, 6, 26, osc); R(X + 7, Y + 9, 9, 9, '#e9c46a'); } if (der) { R(X + T - 6, Y + 4, 6, 26, osc); R(X + T - 16, Y + 9, 9, 9, '#e76f51'); } }
    else if (c === 'V' && at(-1, 0) !== 'V') {                                         // 📺 tele + mueble
      const W = 2 * T; sombra(X + 3, Y + 27, W - 4, 4);
      R(X + 2, Y + 12, W - 4, 15, '#8a6240'); R(X + 2, Y + 12, W - 4, 3, '#a67a50'); R(X + 5, Y + 16, W / 2 - 7, 9, '#9a6b42'); R(X + W / 2 + 2, Y + 16, W / 2 - 7, 9, '#9a6b42'); R(X + W / 2 - 5, Y + 19, 2, 3, '#e9c46a'); R(X + W / 2 + 3, Y + 19, 2, 3, '#e9c46a');
      R(X + 5, Y + 27, 2, 3, '#5a3d27'); R(X + W - 7, Y + 27, 2, 3, '#5a3d27');
      R(X + 9, Y - 9, W - 18, 20, '#1e272e'); const t = Math.floor(frame / 45) % 3;
      R(X + 11, Y - 7, W - 22, 16, ['#5dade2', '#48c9b0', '#f5b041'][t]); R(X + 11, Y + 1, W - 22, 8, ['#2e86c1', '#16a085', '#d35400'][t]); R(X + 14, Y - 5, 8, 3, 'rgba(255,255,255,.5)');
      R(X + T - 3, Y + 11, 6, 2, '#1e272e'); R(X + 4, Y + 6, 4, 6, '#2d3436'); R(X + W - 8, Y + 6, 4, 6, '#2d3436'); }
    else if (c === 'h' && at(-1, 0) !== 'h' && at(0, -1) !== 'h') {                    // 🍽️ mesa de comedor con 4 sillas
      const W = 2 * T, H = 2 * T;
      for (const [cx, cy] of [[X + 12, Y - 2], [X + W - 24, Y - 2], [X + 12, Y + H - 10], [X + W - 24, Y + H - 10]]) { R(cx, cy, 12, 10, '#6d4c33'); R(cx + 1, cy + 1, 10, 7, '#9a6b42'); }
      sombra(X + 6, Y + H - 9, W - 8, 5); R(X + 4, Y + 6, W - 8, H - 16, '#8a5a32'); R(X + 5, Y + 7, W - 10, H - 18, '#b07a46');
      for (let i = Y + 11; i < Y + H - 12; i += 6) R(X + 6, i, W - 12, 1, 'rgba(110,70,35,.25)');
      R(X + 10, Y + 10, 12, 8, '#f1ece2'); R(X + W - 22, Y + 10, 12, 8, '#f1ece2'); R(X + 10, Y + H - 23, 12, 8, '#f1ece2'); R(X + W - 22, Y + H - 23, 12, 8, '#f1ece2');
      R(X + W / 2 - 3, Y + H / 2 - 6, 6, 9, '#84a59d'); circ(X + W / 2 - 3, Y + H / 2 - 8, 3, '#f28482'); circ(X + W / 2 + 3, Y + H / 2 - 9, 3, '#f6bd60'); circ(X + W / 2, Y + H / 2 - 12, 3, '#f5cac3'); }
    else if (c === 'H') {                                                              // 🍳 cocina (lavaplatos, encimera, tabla)
      let i = 0; while (at(-1 - i, 0) === 'H') i++;
      sombra(X, Y + 28, T, 4); R(X, Y + 8, T, 21, '#f6f2ea'); R(X, Y + 8, T, 1, '#d6cdbd'); R(X + 15, Y + 10, 1, 17, '#d6cdbd'); R(X + 11, Y + 15, 2, 4, '#9a8c78'); R(X + 19, Y + 15, 2, 4, '#9a8c78');
      R(X, Y + 3, T, 7, '#e4e6e8'); R(X, Y + 9, T, 1, '#b2b7bb'); if ((x + y) % 2) R(X + 6, Y + 5, 2, 1, '#c8cdd1'); else R(X + 20, Y + 6, 3, 1, '#c8cdd1');
      if (i === 0) { R(X + 6, Y + 4, 20, 5, '#aab7b8'); R(X + 8, Y + 5, 16, 3, '#cfd8dc'); R(X + 15, Y - 3, 2, 7, '#7f8c8d'); R(X + 15, Y - 3, 6, 2, '#7f8c8d'); }
      else if (i === 1) { R(X + 3, Y + 3, 26, 7, '#2d3436'); for (const bx of [X + 8, X + 22]) { circ(bx, Y + 6, 2.5, '#636e72'); circ(bx, Y + 6, 1, frame % 60 < 30 && bx === X + 8 ? '#e17055' : '#2d3436'); } }
      else { R(X + 5, Y + 4, 12, 5, '#c69c6d'); circ(X + 23, Y + 5, 4, '#ffffff'); circ(X + 22, Y + 4, 2, '#e63946'); circ(X + 25, Y + 4, 2, '#f4a261'); } }
    else if (c === 'R') { sombra(X + 3, Y + 28, T - 4, 4); R(X + 3, Y - 17, T - 6, T + 15, '#dfe6e9'); R(X + T - 7, Y - 17, 4, T + 15, '#b2bec3'); R(X + 3, Y - 1, T - 6, 1, '#95a5a6');
      R(X + 6, Y - 12, 2, 8, '#7f8c8d'); R(X + 6, Y + 3, 2, 10, '#7f8c8d'); R(X + 12, Y - 13, 4, 4, '#e76f51'); R(X + 17, Y - 9, 4, 3, '#2a9d8f'); R(X + 12, Y + 6, 6, 7, '#fefae0'); }
    else if (c === 'w') { R(X + 9, Y + 1, 14, 8, '#ffffff'); R(X + 9, Y + 8, 14, 1, '#d5dbdb'); R(X + 8, Y + 10, 16, 15, '#ffffff'); R(X + 11, Y + 13, 10, 9, '#dfe6e9'); R(X + 8, Y + 24, 16, 1, '#d5dbdb');
      R(X + 26, Y + 6, 4, 12, '#ffffff'); R(X + 25, Y + 5, 6, 2, '#b2bec3'); }                                 // + papel higiénico
    else if (c === 'z') { R(X + 1, Y + 1, T - 2, T - 2, '#dbe9ec'); for (let i = 0; i < 4; i++) R(X + 1, Y + 1 + i * 8, T - 2, 1, '#c3d7db'); circ(X + 16, Y + 18, 2, '#95a5a6');
      R(X + 13, Y - 6, 6, 3, '#b2bec3'); R(X + 15, Y - 9, 2, 4, '#b2bec3'); R(X + T - 3, Y + 1, 2, T - 2, 'rgba(160,200,215,.8)');
      const ab = AGUA[cur] > Date.now(); R(X + 22, Y - 2, 6, 6, '#95a5a6'); R(X + 23, Y - 1, 4, 4, ab ? '#3498db' : '#e74c3c');   // llave (azul = abierta · roja = cerrada)
      if (ab) { for (let i = 0; i < 5; i++) R(X + 9 + i * 3, Y - 2 + (frame + i * 9) % 22, 1, 3, 'rgba(93,173,226,.8)'); R(X + 6, Y + 22, 20, 4, 'rgba(93,173,226,.35)'); }
      R(X + 4, Y + 24, 10, 5, '#e9c46a'); }
    else if (c === 'v') { R(X + 7, Y - 15, T - 14, 13, '#c9a978'); R(X + 9, Y - 13, T - 18, 9, '#d6eaf8'); R(X + 11, Y - 12, 3, 6, '#ffffff');
      sombra(X + 5, Y + 27, T - 8, 4); R(X + 4, Y + 10, T - 8, 17, '#8a6240'); R(X + 6, Y + 14, T - 12, 1, '#6d4c33'); R(X + 4, Y + 6, T - 8, 6, '#ffffff'); R(X + 8, Y + 7, T - 16, 4, '#dfe6e9'); R(X + 15, Y + 1, 2, 6, '#95a5a6');
      R(X + 6, Y + 3, 3, 4, '#a8dadc'); }
    else if (c === 'q') { sombra(X + 9, Y + 28, 16, 3); R(X + 10, Y + 17, 12, 12, '#e9e3d5'); R(X + 9, Y + 16, 14, 3, '#d6cdbd'); R(X + 12, Y + 21, 8, 2, '#c8553d');
      R(X + 15, Y + 4, 2, 13, '#2d6a4f'); for (const [lx, ly, r, cc] of [[10, 9, 6, '#2d6a4f'], [22, 7, 6, '#40916c'], [16, 2, 6, '#52b788'], [9, 0, 4, '#40916c'], [23, 15, 4, '#2d6a4f']]) { circ(X + lx, Y + ly, r, cc); R(X + lx - 1, Y + ly - r + 2, 1, r * 2 - 4, 'rgba(255,255,255,.18)'); } }
  }
  // muebles nuevos de la 🛋️ Mueblería (se dibujan desde su esquina superior izquierda)
  function muebleNuevo(c, X, Y) {
    if (c === 'sillon') { sombra(X + 2, Y + 27, T - 2, 4); R(X + 3, Y + 4, T - 6, 24, '#a0522d'); R(X + 6, Y + 10, T - 12, 14, '#cd853f'); R(X + 3, Y + 4, T - 6, 7, '#8b4513'); R(X + 1, Y + 8, 5, 18, '#8b4513'); R(X + T - 6, Y + 8, 5, 18, '#8b4513'); R(X + 11, Y + 13, 9, 8, '#f4d35e'); }
    else if (c === 'puff') { sombra(X + 6, Y + 25, 22, 4); circ(X + 16, Y + 17, 11, '#e76f51'); circ(X + 16, Y + 15, 9, '#f4a261'); R(X + 15, Y + 6, 2, 18, 'rgba(0,0,0,.12)'); R(X + 6, Y + 15, 20, 2, 'rgba(0,0,0,.12)'); }
    else if (c === 'cactus') { sombra(X + 10, Y + 28, 14, 3); R(X + 10, Y + 19, 12, 10, '#e9c46a'); R(X + 9, Y + 18, 14, 3, '#d4a373'); R(X + 13, Y + 2, 6, 17, '#2a9d8f'); R(X + 7, Y + 8, 4, 8, '#2a9d8f'); R(X + 7, Y + 8, 6, 3, '#2a9d8f'); R(X + 21, Y + 5, 4, 8, '#2a9d8f'); R(X + 19, Y + 10, 6, 3, '#2a9d8f'); circ(X + 16, Y + 2, 2, '#ff6fb5'); for (let i = 0; i < 4; i++) R(X + 14 + (i % 2) * 3, Y + 5 + i * 3, 1, 1, '#e9f5db'); }
    else if (c === 'acuario') { const W = 2 * T; sombra(X + 3, Y + 27, W - 4, 4); R(X + 2, Y + 16, W - 4, 13, '#5d4037'); R(X + 3, Y - 6, W - 6, 23, '#1d3557'); R(X + 5, Y - 4, W - 10, 19, '#48cae4'); R(X + 5, Y + 9, W - 10, 6, '#e9c46a');
      for (let i = 0; i < 3; i++) { const fx = X + 8 + ((frame * (0.4 + i * 0.2) + i * 17) % (W - 22)), fy = Y - 1 + i * 4; R(fx, fy, 6, 3, ['#ff7f50', '#ffd166', '#ef476f'][i]); R(fx + 6, fy, 2, 3, ['#ff7f50', '#ffd166', '#ef476f'][i]); }
      R(X + 12, Y + 3, 2, 7, '#2a9d8f'); R(X + W - 16, Y + 1, 2, 9, '#40916c'); if (frame % 40 < 20) circ(X + 20, Y + (frame % 20), 1, '#ffffff'); }
    else if (c === 'piano') { const W = 2 * T; sombra(X + 3, Y + 27, W - 4, 4); R(X + 3, Y - 10, W - 6, 36, '#2b2d42'); R(X + 5, Y - 8, W - 10, 10, '#3d405b'); R(X + 3, Y + 6, W - 6, 8, '#fdfcf7');
      for (let k = X + 5; k < X + W - 5; k += 4) { R(k, Y + 6, 1, 8, '#b0b0b0'); if ((k / 4) % 7 !== 2 && (k / 4) % 7 !== 6) R(k + 2, Y + 6, 2, 5, '#111'); } R(X + 20, Y + 18, 24, 8, '#2b2d42'); R(X + 26, Y - 6, 12, 7, '#f1faee'); }
    else if (c === 'guitarra') { R(X + 15, Y - 6, 2, 16, '#6d4c33'); R(X + 13, Y - 9, 6, 4, '#3e2723'); circ(X + 16, Y + 15, 7, '#d4a373'); circ(X + 16, Y + 22, 9, '#d4a373'); circ(X + 16, Y + 17, 2.5, '#3e2723'); R(X + 15, Y + 10, 2, 18, 'rgba(255,255,255,.4)'); R(X + 8, Y + 28, 16, 2, '#555'); }
    else if (c === 'arcade') { sombra(X + 3, Y + 27, T - 4, 4); R(X + 4, Y - 14, T - 8, 42, '#5a189a'); R(X + 6, Y - 12, T - 12, 6, '#ff006e'); R(X + 7, Y - 4, T - 14, 13, '#111'); R(X + 9, Y - 2, T - 18, 9, frame % 30 < 15 ? '#06d6a0' : '#118ab2'); R(X + 4, Y + 10, T - 8, 6, '#3c096c'); circ(X + 11, Y + 13, 2, '#ef476f'); circ(X + 20, Y + 13, 2, '#ffd166'); R(X + 9, Y + 18, T - 18, 8, '#7b2cbf'); }
    else if (c === 'cama_ind') { const H = 2 * T; sombra(X + 3, Y + H - 4, T - 2, 5); R(X + 2, Y - 9, T - 4, 15, '#6d4c33'); R(X + 4, Y - 7, T - 8, 11, '#8a6240'); R(X + 2, Y + 4, T - 4, H - 7, '#6d4c33'); R(X + 4, Y + 4, T - 8, H - 11, '#fbfaf6'); R(X + 6, Y + 7, T - 12, 10, '#ffffff'); R(X + 4, Y + 20, T - 8, H - 28, '#e76f51'); R(X + 4, Y + 20, T - 8, 4, '#f4a261'); for (let j = Y + 28; j < Y + H - 10; j += 7) R(X + 8, j, T - 16, 1, '#f4a261'); }
    else if (c === 'mesita') { const W = 2 * T; sombra(X + 4, Y + 24, W - 6, 4); R(X + 4, Y + 8, W - 8, 15, '#6d4c33'); R(X + 5, Y + 9, W - 10, 12, '#a67a50'); R(X + 12, Y + 11, 10, 6, '#f1faee'); circ(X + 40, Y + 14, 4, '#e9c46a'); R(X + 6, Y + 22, 3, 5, '#5a3d27'); R(X + W - 9, Y + 22, 3, 5, '#5a3d27'); }
    else if (c === 'estante') { const W = 2 * T; sombra(X + 3, Y + 27, W - 4, 4); R(X + 2, Y + 4, W - 4, 23, '#8a6240'); R(X + 2, Y + 4, W - 4, 3, '#a67a50'); for (let i = 0; i < 4; i++) { R(X + 5 + i * 14, Y + 10, 12, 14, '#9a6b42'); R(X + 10 + i * 14, Y + 16, 3, 2, '#e9c46a'); }
      R(X + 8, Y - 6, 6, 10, '#c8553d'); circ(X + 11, Y - 7, 5, '#52b788'); R(X + 24, Y - 2, 16, 6, '#e63946'); R(X + 24, Y - 5, 16, 3, '#457b9d'); circ(X + 50, Y - 1, 4, '#f1faee'); }
  }
  // mueble diseñado en el 🪚 taller de carpintería (imagen ya pintada en un canvas)
  // 🔄 mueble girado (r = 1, 2 o 3 cuartos de vuelta): se dibuja derecho en un canvas aparte y se pega girado sobre su lugar
  const ROT = {}, ANIMADOS = /^(acuario|arcade|V|d)$/;
  function muebleRotado(D, it) {
    const w0 = it.w0 || it.w, h0 = it.h0 || it.h, col = it.ch === 'K' ? D.camas[D._cama++ % D.camas.length] : '', key = it.k + '|' + col, PAD = 26;
    let c = ROT[key];
    if (!c || ANIMADOS.test(it.ch)) {
      c = c || document.createElement('canvas'); c.width = w0 * T + 2 * PAD; c.height = h0 * T + 2 * PAD;
      const old = ctx; ctx = c.getContext('2d'); ctx.clearRect(0, 0, c.width, c.height);
      try {
        if (it.img) muebleCustom({ img: it.img, w: w0, h: h0 }, PAD, PAD);
        else if (it.ch.length > 1) muebleNuevo(it.ch, PAD, PAD);
        else { const vm = {}; for (let j = 0; j < h0; j++) vm[j] = it.ch.repeat(w0); const Dd = { camas: [col || '#5b8fc9'], _cama: 0 };
          for (let dy = 0; dy < h0; dy++) for (let dx = 0; dx < w0; dx++) muebleD(Dd, it.ch, dx, dy, PAD + dx * T, PAD + dy * T, vm); }
      } catch (e) {} finally { ctx = old; }
      ROT[key] = c;
    }
    ctx.save(); ctx.translate(it.x * T + it.w * T / 2, it.y * T + it.h * T / 2); ctx.rotate(it.r * Math.PI / 2); ctx.drawImage(c, -c.width / 2, -c.height / 2); ctx.restore();
  }
  function muebleCustom(it, X, Y) { if (!it.img) return; sombra(X + 2, Y + it.h * T - 4, it.w * T - 2, 5); ctx.drawImage(it.img, X, Y, it.w * T, it.h * T); }
  function depto() {
    const D = DECO[BASE[cur] || cur]; if (!D) return; D._cama = 0;
    const H = MAP.length, W = MAP[0].length, L = MAPS[cur].hogar;               // L: distribución propia (public/hogar.js)
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {                    // 1) pisos y muros
      const c = MAP[y][x], X = x * T, Y = y * T;
      if (c === '#') muroD(D, x, y, X, Y); else pisoD(zona(D, x, y), x, y, X, Y);
      if (y === H - 1 && c !== '#') { R(X, Y, T, T, '#8d6e63'); R(X, Y, T, 3, '#6d4c33'); }
    }
    D.ventanas.forEach(v => ventanaD(v[0], v[1], v[2] === 'vista'));               // 2) ventanas, cuadros, alfombras
    if (L) { L.muro.forEach(q => cuadroD(q.x, q.y, HD.MUEBLES[q.k] ? HD.MUEBLES[q.k].ch : 'mar')); L.alf.forEach(a => { const c = HD.ALF[a.k] || HD.ALF.alf_terracota; alfombraD(a.x, a.y, a.w, a.h, c[0], c[1]); }); }
    else { D.cuadros.forEach(q => cuadroD(q[0], q[1], q[2])); D.alfombras.forEach(a => alfombraD.apply(null, a)); }
    for (let x = 0; x < W; x++) if (MAP[H - 1][x] !== '#' && MAP[H - 1][x - 1] === '#') { R(x * T + 6, (H - 2) * T + 16, 2 * T - 12, 14, '#7a5c3e'); R(x * T + 8, (H - 2) * T + 18, 2 * T - 16, 10, '#a1887f'); txt('HOLA', x * T + T, (H - 2) * T + 23, '#f5e6d3', 'bold 6px Courier New'); }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) muebleD(D, MAP[y][x], x, y, x * T, y * T);   // 3) muebles (en los arrendados: solo cocina y baño)
    if (L) L.piso.forEach(it => {                                                    // 4) muebles que se mueven
      const X = it.x * T, Y = it.y * T;
      if (it.r) { muebleRotado(D, it); return; }
      if (it.img) muebleCustom(it, X, Y); else if (it.ch.length > 1) muebleNuevo(it.ch, X, Y); else for (let dy = 0; dy < it.h; dy++) for (let dx = 0; dx < it.w; dx++) muebleD(D, it.ch, it.x + dx, it.y + dy, X + dx * T, Y + dy * T, it.vm);
    });
    if (window.HOGAR && HOGAR.encima) HOGAR.encima();
  }
  // ---------------------------------------------------------------------------------------------
  //  🏢 EDIFICIO LOS AROMOS: fachada (en la villa), lobby de mármol y pasillos alfombrados
  // ---------------------------------------------------------------------------------------------
  PAPEL.lobby = ['#ece1cf', '#dfcfb7']; PAPEL.pasillo = ['#e4e9ef', '#d6dee8'];
  function fachadaAromos(c) {
    const X = c.x * T, Y = c.y * T - 30, w = c.w * T, h = c.h * T + 30, cx = X + w / 2, LY = Y + 188;
    // azotea: estanque de agua y antena
    R(X + 22, Y - 18, 30, 18, '#a3b1b5'); R(X + 20, Y - 21, 34, 4, '#7f8c8d'); R(X + 26, Y - 14, 22, 1, '#8a979b'); R(X + 26, Y - 8, 22, 1, '#8a979b');
    R(X + w - 40, Y - 28, 2, 28, '#566573'); R(X + w - 47, Y - 22, 16, 2, '#566573'); R(X + w - 45, Y - 15, 12, 2, '#566573'); circ(X + w - 39, Y - 29, 2, frame % 60 < 30 ? '#ff5e57' : '#922b21');
    R(X + 6, Y + h - 2, w, 6, 'rgba(0,0,0,.14)');                                              // sombra
    R(X, Y, w, h, '#f1e4cf');                                                                    // muro crema
    for (const bx of [X, X + w - 14]) { R(bx, Y + 12, 14, LY - Y - 12, '#c0674a'); for (let yy = Y + 14; yy < LY; yy += 6) { R(bx, yy, 14, 1, '#a65439'); R(bx + ((yy / 6) % 2 ? 4 : 10), yy, 1, 6, '#a65439'); } }
    R(X - 4, Y, w + 8, 6, '#5d4037'); R(X - 4, Y, w + 8, 1, '#8d6e63'); R(X - 2, Y + 6, w + 4, 6, '#8d6e63'); R(X - 2, Y + 6, w + 4, 1, '#a1887f'); for (let i = X; i < X + w; i += 8) { R(i + 2, Y + 12, 4, 3, '#8d6e63'); R(i + 2, Y + 15, 4, 1, '#5d4037'); }   // cornisa con dentículos
    for (const px of [X + 14 + (w - 28) / 3, X + 14 + 2 * (w - 28) / 3]) { R(px - 2, Y + 16, 4, LY - Y - 16, '#e9dac2'); R(px - 2, Y + 16, 1, LY - Y - 16, '#fbf3e4'); R(px + 1, Y + 16, 1, LY - Y - 16, '#cdb99b'); }   // pilastras
    const TELA = ['#e76f51', '#2a9d8f', '#e9c46a', '#8e6bb3', '#5b8fc9', '#f4a261'];
    const NP = 6, FH = (LY - Y - 16) / NP, BW = (w - 28) / 6;
    for (let f = 0; f < NP; f++) {
      const fy = Y + 16 + f * FH, piso = 7 - f;
      R(X + 14, fy + FH - 3, w - 28, 3, '#e2cfb1'); R(X + 14, fy + FH - 1, w - 28, 1, '#c8b391');
      txt(String(piso), X + 7, fy + FH / 2, '#fff', 'bold 7px Courier New');
      for (let i = 0; i < 6; i++) {
        const bx = X + 14 + i * BW, num = piso * 100 + i + 1, u = unidad(num), est = u ? u.estado : '', piloto = est === 'piloto', luz = piloto || est === 'arrendado' && ((num * 7 + (frame >> 9)) % 3 !== 0);
        R(bx + 6, fy + 2, BW - 12, 15, '#fdfaf3'); R(bx + 7, fy + 3, BW - 14, 13, est === 'bloqueado' ? '#5d6d7e' : luz ? '#ffe7a3' : '#a9d6ef'); if (!luz && est !== 'bloqueado') R(bx + 7, fy + 10, BW - 14, 6, '#c6e5f6');
        R(bx + BW / 2, fy + 3, 1, 13, '#fdfaf3');
        if (est === 'arrendado' || piloto) { const tela = TELA[(num * 3) % TELA.length]; R(bx + 7, fy + 3, 4, 12, tela); R(bx + BW - 11, fy + 3, 4, 12, tela); }
        R(bx + 3, fy + 19, BW - 6, 2, '#d9cbbb'); R(bx + 3, fy + 14, BW - 6, 5, 'rgba(170,210,235,.55)'); R(bx + 3, fy + 13, BW - 6, 1, '#6d7b80');
        if (est === 'arrendado' && (num % 4 === 0)) { R(bx + BW - 12, fy + 15, 5, 4, '#c8553d'); circ(bx + BW - 10, fy + 13, 3, '#52b788'); }
        R(bx + 8, fy + 4, 2, 5, 'rgba(255,255,255,.7)'); R(bx + 11, fy + 4, 1, 3, 'rgba(255,255,255,.45)');      // reflejo en el vidrio
        R(bx + 5, fy + 1, BW - 10, 1, '#c8b391');                                                                // dintel
        for (let k = bx + 5; k < bx + BW - 4; k += 4) R(k, fy + 13, 1, 7, '#6d7b80');                            // barrotes de la baranda del balcón
        if (est !== 'arrendado' && est !== 'piloto' && (num % 5 === 2)) { R(bx + BW - 14, fy + 15, 9, 5, '#e5e8e8'); R(bx + BW - 13, fy + 16, 7, 1, '#aab7b8'); R(bx + BW - 13, fy + 18, 7, 1, '#aab7b8'); }   // aire acondicionado
        if (est === 'arrendado' && (num % 4 === 1)) { R(bx + 5, fy + 15, 7, 4, '#a0522d'); circ(bx + 7, fy + 13, 2, '#e63946'); circ(bx + 10, fy + 13, 2, '#ffd166'); }   // macetero con flores
        if (piloto) { R(bx + BW / 2 - 12, fy + 14, 24, 6, '#f5c542'); txt('PILOTO', bx + BW / 2, fy + 17, '#3e2723', 'bold 5px Courier New'); }
        else if (est === 'disponible' && (num % 3 === 0)) { R(bx + BW / 2 - 13, fy + 14, 26, 6, '#2471a3'); txt('ARRIENDO', bx + BW / 2, fy + 17, '#fff', 'bold 4px Courier New'); }
      }
    }
    // primer piso: zócalo de piedra, vitrinas del lobby, marquesina y puerta
    R(X, LY, w, h - (LY - Y), '#c7b8a6'); for (let yy = LY + 8; yy < Y + h; yy += 10) { R(X, yy, w, 1, '#b3a390'); for (let xx = X + ((yy / 10) % 2 ? 0 : 14); xx < X + w; xx += 28) R(xx, yy - 9, 1, 9, '#b3a390'); }
    R(X - 2, LY - 4, w + 4, 5, '#5d4037');
    R(cx - 72, LY + 3, 144, 15, '#3e2723'); R(cx - 70, LY + 5, 140, 11, '#4e342e'); txt('EDIFICIO LOS AROMOS', cx, LY + 11, '#f5d38b', 'bold 9px Courier New');
    for (const [gx, gw] of [[X + 16, cx - T - X - 34], [cx + T + 18, X + w - cx - T - 34]]) {      // vitrinas con el lobby iluminado
      R(gx - 3, LY + 22, gw + 6, 38, '#3e2723'); R(gx, LY + 25, gw, 32, '#fbe3b8'); R(gx, LY + 45, gw, 12, '#e9c891');
      R(gx + 6, LY + 40, 18, 10, '#8a5a32'); circ(gx + gw - 12, LY + 38, 6, '#52b788'); R(gx + gw - 15, LY + 44, 6, 8, '#c8553d');
      for (let k = gx + gw / 3; k < gx + gw - 2; k += gw / 3) R(k, LY + 25, 2, 32, '#3e2723');
      R(gx, LY + 27, gw, 3, 'rgba(255,255,255,.35)');
    }
    R(cx - T - 18, Y + h - T - 18, 2 * T + 36, 9, '#3e2723'); R(cx - T - 18, Y + h - T - 9, 2 * T + 36, 2, '#ffd97a');   // marquesina
    R(cx - T, Y + h - T - 7, 2 * T, T + 7, '#3e2723'); R(cx - T + 3, Y + h - T - 4, T - 4, T + 4, '#cfe8f5'); R(cx + 1, Y + h - T - 4, T - 4, T + 4, '#cfe8f5');
    R(cx - 5, Y + h - 20, 2, 9, '#d4ac0d'); R(cx + 3, Y + h - 20, 2, 9, '#d4ac0d'); R(cx - T + 6, Y + h - T, 8, 22, 'rgba(255,255,255,.35)');
    for (const lx of [cx - T - 10, cx + T + 6]) { circ(lx + 2, Y + h - T + 4, 9, 'rgba(255,217,122,.25)'); R(lx, Y + h - T, 5, 8, '#3e2723'); R(lx + 1, Y + h - T + 1, 3, 5, '#ffd97a'); }
    R(cx + T + 16, Y + h - 22, 22, 10, '#fdfaf3'); txt('1415', cx + T + 27, Y + h - 17, '#3e2723', 'bold 6px Courier New');
    for (const px of [X + 8, X + w - 52]) { R(px, Y + h - 13, 44, 12, '#6d4c41'); R(px + 2, Y + h - 13, 40, 3, '#8d6e63');      // jardineras
      for (let k = 0; k < 6; k++) circ(px + 5 + k * 7, Y + h - 15, 4, k % 2 ? '#2d6a4f' : '#40916c'); [['#ff6fb5', 6], ['#ffd166', 20], ['#e63946', 33]].forEach(([fc, fx]) => circ(px + fx, Y + h - 17, 2, fc)); }
    return true;
  }
  window.EDIFICIO_AROMOS = { fachada: c => { try { return fachadaAromos(c); } catch (e) { return false; } } };
  function baseTorre() {
    const D = { zonas: [[cur === 'torre_p1' ? 'lobby' : 'pasillo', 0, 0, 99, 99]] }, H = MAP.length, W = MAP[0].length, lobby = cur === 'torre_p1';
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = MAP[y][x], X = x * T, Y = y * T;
      if (c === '#' || c === 'D' || c === 'P') { muroD(D, x, y, X, Y); continue; }
      if (c === 'S') continue;
      if (lobby) { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) R(X + i * 16, Y + j * 16, 16, 16, (i + j + x + y) % 2 ? '#e7ddd0' : '#f6f1e8');
        if (hsh(x, y) % 4 === 0) R(X + 3 + hsh(y, x) % 20, Y + 6, 9, 1, 'rgba(160,140,120,.35)'); R(X, Y, T, 1, 'rgba(160,140,120,.25)'); R(X, Y, 1, T, 'rgba(160,140,120,.25)'); }
      else pisoD('living', x, y, X, Y);
    }
    ctx.save(); ctx.translate(2 * T, 0);   // pisos de 24 de ancho: alfombras, luces y cuadros en la medida antigua, al centro
    if (lobby) {
      alfombraD(7, 2, 6, 3, '#7b2d3a', '#d4a64a'); alfombraD(8, 8, 4, 1, '#5d4037', '#d7ccc8');
      circ(10 * T, 5 * T, 40, 'rgba(255,230,160,.12)');
      cuadroD(6, 0, 'abstracto'); cuadroD(15, 0, 'mar'); cuadroD(4.5, 0, 'planta');
    } else {
      const run = (x1, y1, x2, y2) => { R(x1 * T + 3, y1 * T + 3, (x2 - x1 + 1) * T - 6, (y2 - y1 + 1) * T - 6, '#7b2d3a'); R(x1 * T + 6, y1 * T + 6, (x2 - x1 + 1) * T - 12, (y2 - y1 + 1) * T - 12, '#d4a64a'); R(x1 * T + 8, y1 * T + 8, (x2 - x1 + 1) * T - 16, (y2 - y1 + 1) * T - 16, '#8e3443'); };
      run(1, 1, 15, 2); run(8, 3, 10, 7); run(2, 8, 17, 9);
      for (const sx of [1, 5, 8, 15]) { circ(sx * T + 16, 14, 10, 'rgba(255,220,140,.25)'); R(sx * T + 13, 9, 6, 9, '#c9a227'); R(sx * T + 14, 10, 4, 5, '#fff1c1'); }
      R(12 * T + 5, 7, 22, 15, '#3e2723'); txt(cur.slice(-1), 12 * T + 16, 14, '#f5d38b', 'bold 10px Courier New');
      cuadroD(18, 0, 'planta'); cuadroD(2, 0, 'mar');
    }
    ctx.restore();
  }
  function interior() {
    if (cur.indexOf('depto_') === 0) { depto(); return; }
    const M = MAPS[cur], fl = M.fl, torre = /^torre_p/.test(cur);
    if (torre) baseTorre();
    for (let y = 0; y < MAP.length; y++) for (let x = 0; x < MAP[0].length; x++) {
      const c = MAP[y][x], X = x * T, Y = y * T, piso = torre ? null : (x + y) % 2 ? fl[0] : fl[1];
      if (torre && c === 'q') muebleD({}, 'q', x, y, X, Y);
      else if (torre && c === 'k') { const iz = MAP[y][x - 1] !== 'k'; sombra(X + 2, Y + 26, T - 2, 4); R(X, Y + 8, T, 18, '#6d4c41'); R(X, Y + 6, T, 6, '#5d4037'); R(X + 2, Y + 12, T - 4, 10, '#a1887f'); R(X + (iz ? 0 : T - 4), Y + 6, 4, 20, '#4e342e'); if (iz) R(X + 6, Y + 13, 8, 7, '#e9c46a'); }
      else if ('KxUVhHRwzvqkJWMmb'.includes(c)) mueble(c, x, y, X, Y, piso);
      else if (c === 'P') { rect(X + 2, Y + 4, T - 4, T - 4, '#b0b8bd'); rect(X + 4, Y + 6, T - 8, T - 6, '#cfd6da'); rect(X + (MAP[y][x - 1] === 'P' ? 0 : T - 2), Y + 4, 2, T - 4, '#5d6d7e');
        if (MAP[y][x - 1] !== 'P') { rect(X + T - 6, Y - 0, 12, 6, '#17202a'); txt(cur === 'torre_p1' ? '1' : cur.slice(-1), X + T, Y + 3, '#f4d03f', 'bold 6px Courier New'); } }
      else if (c === 'S') { rect(X, Y, T, T, '#a6acaf'); for (let i = 0; i < 4; i++) rect(X, Y + i * 8, T, 3, '#7f8c8d'); rect(X + (x === 18 ? 2 : T - 4), Y, 2, T, '#5d6d7e'); }
      else if (c === 'D') { puertaDepto(X, Y, numPuerta(cur, x, y), y > 0); }
    }
    ctx.save(); ctx.translate(2 * T, 0);   // letreros en la medida antigua, corridos al centro
    try {
    if (cur === 'corredora') {
      txt('🏢 CORREDORA DE PROPIEDADES MATHERIAS', 9 * T, 12, '#fff', 'bold 8px Courier New', '#1a5276');
      rect(8 * T, 10 * T - 6, 2 * T, 6, '#1a5276');
      { const bx = 8 * T + 10, by = 5 * T - 22; rect(bx - 2, by - 2, 2 * T - 16, 2 * T + 2, '#bdc3c7'); rect(bx, by, 2 * T - 20, 2 * T - 2, '#d5d8dc');
        for (let f = 0; f < 4; f++) for (let i = 0; i < 3; i++) rect(bx + 4 + i * 13, by + 5 + f * 14, 9, 8, f === 3 ? '#5d6d7e' : '#aed6f1');
        txt('MAQUETA', 9 * T, 7 * T - 6, '#fff', 'bold 6px Courier New', '#1a5276'); }
    } else if (cur === 'torre_p1') {
      txt('🏢 EDIFICIO LOS AROMOS · LOBBY', 5 * T, 12, '#fff', 'bold 7px Courier New', '#34495e');
      txt('🛗 ASCENSOR', 10 * T, T + 22, '#fff', 'bold 6px Courier New', '#34495e'); txt('🪜 PISOS 2-4', 17 * T, T + 22, '#fff', 'bold 6px Courier New', '#34495e');
      txt('📬 BUZONES', 13.5 * T, T + 22, '#fff', 'bold 6px Courier New', '#7f8c8d'); txt('🧑‍✈️ CONSERJERÍA', 2.5 * T, 3 * T + 26, '#fff', 'bold 6px Courier New', '#5d4037');
    } else if (/^torre_p\d$/.test(cur)) {
      txt('⬇ BAJA', 16 * T + 16, T + 26, '#fff', 'bold 5px Courier New', '#34495e'); txt(cur === 'torre_p4' ? '⬇ BAJA' : '⬆ SUBE', 17 * T + 16, T + 26, '#fff', 'bold 5px Courier New', '#34495e');

    }
    } finally { ctx.restore(); }
  }
  const MIOS = /^(corredora|torre_p\d|depto_)/;
  const _ll = dibujarLlaves;
  dibujarLlaves = function () {
    _ll.apply(this, arguments);
    try { if (cur === 'calle') fachadas(); else if (MIOS.test(cur)) interior(); } catch (e) { console.error(e); }
  };

  // ---------------------------------------------------------------------------------------------
  //  3) INTERACCIONES
  // ---------------------------------------------------------------------------------------------
  const DICHOS = { n: '🛏️ Velador con lámpara: ideal para leer antes de dormir.', y: '📚 Librero lleno de libros. ¿Cuál leerías?', d: '💻 Escritorio para estudiar y hacer las tareas.', l: '💡 Lámpara de pie: luz cálida para el living.', B: '🛋️ Sofá de 3 cuerpos con cojines, mirando a la tele.', K: '😴 Cama de 2 plazas con plumón y cojines, recién hecha.', x: '👕 Clóset empotrado: ¡harto espacio para tu ropa (y tus diseños)!', U: '🛋️ Un sofá cómodo para ver tele.', V: '📺 Tele y mueble del living.', h: '🍽️ Mesa de comedor.',
    H: '🍳 Cocina con encimera y fogones.', R: '🧊 Refrigerador. (Vacío: ¡es un piloto!)', w: '🚽 Baño completo.', z: '🚿 Ducha.', v: '🪥 Lavamanos con espejo.', q: '🪴 Una planta de decoración.' };
  const _action = action;
  action = function () {
    try {
      if (!talking && !locked && !uiLock && !p.moving) {
        const [dx, dy] = V[p.dir], x = p.x + dx, y = p.y + dy, c = MAP[y] && MAP[y][x];
        if (cur === 'corredora') {
          if (c === 'J' || c === 'W') { abrirCat('catalogo', c === 'W' ? 'Panel de propiedades' : (x <= 7 ? 'Corredora Valentina' : 'Corredor Andrés')); return; }
          if (c === 'M') { toast('🏢 Maqueta del Edificio Los Aromos: 4 pisos y 12 departamentos (201 a 404). Está en la 🏘️ Villa Los Aromos: sube por la calle de la villa y baja a la izquierda.'); return; }
          if (c === 'x') { toast('🗂️ Archivadores con contratos de arriendo y escrituras de compraventa.'); return; }
        }
        if (/^torre_p/.test(cur)) {
          if (c === 'P') { abrirAscensor(); return; }
          if (c === 'b') { toast('📬 Buzones de los departamentos 201 a 404.'); return; }
          if (c === 'D') { tocarPuerta(numPuerta(cur, x, y)); return; }
        }
        if (cur.indexOf('depto_') === 0 && c === 'z') {
          if (AGUA[cur] > Date.now()) { AGUA[cur] = 0; toast('💧 Cerraste la llave de la ducha. ¡Bien! Cada minuto de ducha gasta unos 10 litros de agua.'); }
          else { AGUA[cur] = Date.now() + 20000; toast('🚿 Abriste la ducha. Se cerrará sola en 20 segundos… ¡duchas cortas para cuidar el agua! 💧'); }
          return;
        }
        if (cur.indexOf('depto_') === 0 && DICHOS[c]) { toast(DICHOS[c]); return; }
        if (cur === 'calle' && c === 'd' && x >= CX1 && x <= CX2) { toast('🏢 Corredora de Propiedades Matherias: arriendo y venta de departamentos. La entrada está al centro.'); return; }
      }
    } catch (e) {}
    return _action.apply(this, arguments);
  };
  function tocarPuerta(num) {
    if (PILOTOS[num]) { const [m, x, y] = PILOTOS[num]; const u = unidad(num); toast('🔑 Depto ' + num + ' · PILOTO: ¡adelante, puedes visitarlo!' + (u ? ' (' + u.nombre + ', ' + u.m2 + ' m² · arriendo ' + plata(u.arriendo) + '/semana)' : '')); warp(m, x, y, 'up'); return; }
    cargarCat(true).then(() => {
      const u = unidad(num);
      if (!u) { toast('🚪 Depto ' + num + '.'); return; }
      const mia = CAT.mio === num;
      if (u.estado === 'disponible') { toast('🚪 Depto ' + num + ' (' + u.nombre + ', ' + u.m2 + ' m²): DISPONIBLE. Arriendo ' + plata(u.arriendo) + ' + gastos comunes ' + plata(u.gastosComunes) + ' por semana. Arriéndalo en la 🏢 Corredora de la calle.'); return; }
      if (u.estado === 'bloqueado') { toast(mia ? '🔒 Tu puerta está BLOQUEADA: venció tu arriendo. Págalo en tu menú → 🏠 Arriendo.' : '🔒 Depto ' + num + ': bloqueado por la administración.'); return; }
      abrirTeclado(num, mia ? 'Tu departamento' : 'Depto de ' + (u.inquilino || 'un vecino'));
    });
  }
  // ---------------------------------------------------------------------------------------------
  //  4) 🛗 ASCENSOR
  // ---------------------------------------------------------------------------------------------
  const st = document.createElement('style');
  st.textContent = `
  #asc{position:fixed;inset:0;z-index:44;display:none;align-items:center;justify-content:center;background:rgba(10,15,25,.7)}
  #asc .bx{background:#2c3e50;border:4px solid #95a5a6;border-radius:10px;padding:14px 16px;color:#fff;font-family:"Courier New",monospace;text-align:center;min-width:200px}
  #asc .pan{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin:12px 0;justify-items:center}
  #asc .pan button{font:bold 20px "Courier New",monospace;width:64px;height:64px;border-radius:50%;border:4px solid #bdc3c7;background:#34495e;color:#f4d03f;cursor:pointer}
  #asc .pan button.ac{background:#f4d03f;color:#2c3e50}
  #asc .x{font:bold 13px "Courier New",monospace;padding:6px 14px;border:2px solid #fff;border-radius:6px;background:#c0392b;color:#fff;cursor:pointer}
  #crP{position:fixed;inset:0;z-index:44;display:none;align-items:center;justify-content:center;background:rgba(10,20,35,.78);padding:8px}
  #crP .bx{width:min(760px,100%);height:min(94vh,880px);display:flex;flex-direction:column;background:#f4f8fb;color:#1c2833;border-radius:8px;overflow:hidden;font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}
  #crP .hd{display:flex;align-items:center;gap:10px;padding:10px 14px;background:#1a5276;color:#fff;border-bottom:4px solid #f5b041}
  #crP .hd span{flex:1;font-weight:800;font-size:17px;line-height:1.1}#crP .hd small{display:block;font-weight:500;font-size:11px;opacity:.9}
  #crP .hd button{font:inherit;font-weight:bold;padding:6px 11px;border:2px solid #fff;border-radius:6px;background:#0e2f44;color:#fff;cursor:pointer}
  #crP .tabs{display:flex;background:#0e2f44;overflow-x:auto}
  #crP .tabs button{flex-shrink:0;font:600 13px system-ui,sans-serif;padding:9px 12px;border:0;background:#0e2f44;color:#aed6f1;cursor:pointer;white-space:nowrap}
  #crP .tabs button.sel{background:#f4f8fb;color:#1a5276}
  #crP .cu{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:12px;font-size:14px;line-height:1.5}
  #crP .cu > *{flex-shrink:0}
  #crP .card{background:#fff;border:1px solid #d4e6f1;border-radius:8px;padding:12px 14px}
  #crP h3{margin:0 0 6px;color:#1a5276;font-size:16px}
  #crP .fil{display:flex;gap:6px;flex-wrap:wrap}
  #crP .fil button{font:600 12px system-ui,sans-serif;padding:6px 10px;border:1px solid #aed6f1;border-radius:14px;background:#fff;color:#1a5276;cursor:pointer}
  #crP .fil button.sel{background:#1a5276;color:#fff}
  #crP .gr{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px}
  .crU{background:#fff;border:1px solid #d4e6f1;border-radius:10px;overflow:hidden;display:flex;flex-direction:column}
  .crU .ft{height:86px;position:relative;background:linear-gradient(#aed6f1,#d6eaf8)}
  .crU .ft i{position:absolute;bottom:0;background:#34495e}
  .crU .ft b{position:absolute;top:6px;left:6px;font:700 11px system-ui,sans-serif;padding:2px 8px;border-radius:9px;color:#fff}
  .crU .in{padding:8px 10px;font-size:13px;display:flex;flex-direction:column;gap:2px;flex:1}
  .crU .pr{font:800 17px system-ui,sans-serif;color:#1e8449}
  .crU .bt{margin-top:6px;font:700 13px system-ui,sans-serif;padding:7px 10px;border:0;border-radius:6px;background:#1a5276;color:#fff;cursor:pointer}
  .crU .bt:disabled{background:#aab7b8 !important;cursor:not-allowed}
  #crP table{border-collapse:collapse;width:100%;font-size:13px}#crP td{padding:4px 6px;border-bottom:1px solid #eaf2f8}
  @media (max-width:600px){ #crP .bx{height:100%} }`;
  document.head.appendChild(st);
  const asc = document.createElement('div'); asc.id = 'asc';
  document.body.appendChild(asc);
  let ascLock = false;
  const pisoActual = () => cur === 'torre_p1' ? 1 : Number(cur.slice(-1));
  function abrirAscensor() {
    ascLock = uiLock; uiLock = true; try { Object.keys(keys).forEach(k => keys[k] = false); } catch (e) {}
    const ac = pisoActual();
    asc.innerHTML = '<div class="bx">🛗 <b>ASCENSOR</b><br><small>Estás en el piso ' + ac + (ac === 1 ? ' (lobby)' : '') + '</small><div class="pan">' +
      [7, 6, 5, 4, 3, 2, 1].map(n => '<button type="button" data-p="' + n + '" class="' + (n === ac ? 'ac' : '') + '">' + n + '</button>').join('') + '</div><button type="button" class="x" id="ascX">✖ Salir</button></div>';
    asc.style.display = 'flex';
    asc.querySelectorAll('[data-p]').forEach(b => b.onclick = () => {
      const n = +b.dataset.p; cerrarAsc();
      if (n === ac) { toast('🛗 Ya estás en el piso ' + n + '.'); return; }
      toast('🛗 Subiendo… ¡Ding! Piso ' + n + (n === 1 ? ' · Lobby' : ''));
      warp(n === 1 ? 'torre_p1' : 'torre_p' + n, 11, 1, 'down');
    });
    document.getElementById('ascX').onclick = cerrarAsc;
  }
  function cerrarAsc() { asc.style.display = 'none'; uiLock = ascLock; }
  asc.addEventListener('click', e => { if (e.target === asc) cerrarAsc(); });

  // ---------------------------------------------------------------------------------------------
  //  5) 📋 CATÁLOGO DE LA CORREDORA
  // ---------------------------------------------------------------------------------------------
  const ov = document.createElement('div'); ov.id = 'crP';
  ov.innerHTML = '<div class="bx"><div class="hd"><span>🏢 Corredora de Propiedades Matherias<small id="crSub"></small></span><button type="button" id="crX">✖ Salir</button></div><div class="tabs" id="crTabs"></div><div class="cu" id="crC"></div></div>';
  document.body.appendChild(ov);
  let abierto = false, lockAntes = false, tab = 'catalogo', filtro = 'todos';
  const TABS = [['catalogo', '📋 Catálogo'], ['arrendar', '🔑 ¿Cómo se arrienda?'], ['comprar', '⚖️ ¿Arrendar o comprar?']];
  async function abrirCat(t, quien) {
    if (abierto) return;
    abierto = true; lockAntes = uiLock; uiLock = true; tab = t || 'catalogo';
    try { Object.keys(keys).forEach(k => keys[k] = false); } catch (e) {}
    document.getElementById('crSub').textContent = (quien ? 'Te atiende: ' + quien + ' · ' : '') + 'Edificio Los Aromos, en la Villa Los Aromos';
    ov.style.display = 'flex'; document.getElementById('crC').innerHTML = '<div class="card">Cargando catálogo…</div>';
    await cargarCat(true); if (!CAT) { document.getElementById('crC').innerHTML = '<div class="card">⚠️ Sin conexión.</div>'; return; }
    pintar();
  }
  function cerrarCat() { if (!abierto) return; abierto = false; ov.style.display = 'none'; uiLock = lockAntes; }
  document.getElementById('crX').onclick = cerrarCat;
  addEventListener('keydown', e => { if (e.key === 'Escape') { if (abierto) { e.stopPropagation(); cerrarCat(); } else if (asc.style.display === 'flex') { e.stopPropagation(); cerrarAsc(); } } }, true);
  function pintar() {
    document.getElementById('crTabs').innerHTML = TABS.map(([k, n]) => '<button type="button" data-t="' + k + '" class="' + (k === tab ? 'sel' : '') + '">' + n + '</button>').join('');
    document.querySelectorAll('#crTabs [data-t]').forEach(b => b.onclick = () => { tab = b.dataset.t; pintar(); });
    const C = document.getElementById('crC');
    C.innerHTML = tab === 'arrendar' ? pArrendar() : tab === 'comprar' ? pComprar() : pCatalogo();
    C.scrollTop = 0;
    C.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { filtro = b.dataset.f; pintar(); });
    C.querySelectorAll('[data-arr]').forEach(b => b.onclick = () => contrato(+b.dataset.arr));
    C.querySelectorAll('[data-vis]').forEach(b => b.onclick = () => { const [m, x, y] = PILOTOS[+b.dataset.vis]; cerrarCat(); toast('🔑 ¡Vamos a ver el piloto ' + b.dataset.vis + '! Valentina te abre la puerta.'); warp(m, x, y, 'up'); });
  }
  const COLOR = { estudio: '#16a085', '1d': '#2471a3', '2d': '#8e44ad' };
  function foto(u) {   // «foto» del depto: ventanas y skyline según el piso
    const h = 18 + u.piso * 8;
    return '<div class="ft">' + [0, 1, 2, 3, 4, 5].map(i => '<i style="left:' + (8 + i * 34) + 'px;width:26px;height:' + (h - (i * 13) % 20) + 'px;opacity:' + (0.5 + (i % 3) * 0.2) + '"></i>').join('') +
      '<b style="background:' + COLOR[u.tipo] + '">' + escH(u.nombre) + '</b>' + (u.piloto ? '<b style="left:auto;right:6px;background:#d4ac0d">PILOTO</b>' : '') + '</div>';
  }
  function pCatalogo() {
    const e = CAT.edificio;
    const lista = CAT.unidades.filter(u => filtro === 'todos' || (filtro === 'disponibles' ? u.estado === 'disponible' : u.tipo === filtro));
    return '<div class="card"><h3>🏙️ ' + escH(e.nombre) + '</h3>' + escH(e.direccion) + ' · ' + e.pisos + ' pisos · ' + e.amenidades.join(' · ') +
      '<br><small style="color:#7f8c8d">Los arriendos son <b>semanales</b>: se paga cada 7 días desde que firmas. Además se pagan <b>gastos comunes</b> (luz de los pasillos, conserje, ascensor, aseo) y, al firmar, una <b>garantía</b> que se devuelve al irse si no hay deudas. Al arrendar recibes una <b>llave digital</b> (código de 4 números) en el menú → 🏠 Arriendo.</small>' + resumenCat() + '</div>' +
      '<div class="fil">' + [['todos', 'Todos'], ['disponibles', '✅ Disponibles'], ['estudio', 'Estudios'], ['1d', '1 dormitorio'], ['2d', '2 dormitorios']].map(([k, n]) => '<button type="button" data-f="' + k + '" class="' + (k === filtro ? 'sel' : '') + '">' + n + '</button>').join('') + '</div>' +
      '<div class="gr">' + lista.map(u => '<div class="crU">' + foto(u) + '<div class="in"><b>Depto ' + u.num + ' · piso ' + u.piso + '</b><span>📐 ' + u.m2 + ' m² · 🛏️ ' + (u.dorm ? u.dorm + ' dorm.' : 'estudio') + ' · 🚿 ' + u.banos + ' baño</span><span>🧭 Orientación ' + escH(u.orientacion) + '</span>' +
        '<span class="pr">' + plata(u.arriendo) + ' <small style="font:500 12px system-ui;color:#555">/ semana</small></span><span>🏢 Gastos comunes: ' + plata(u.gastosComunes) + '/semana</span><span>🔐 Garantía: ' + plata(u.garantia) + '</span><span style="color:#7f8c8d">🏷️ Venta: no disponible (solo arriendo)</span>' +
        '<span style="font-weight:700;color:' + ({ disponible: '#1e8449', piloto: '#b7950b' }[u.estado] || '#c0392b') + '">' + ({ disponible: '✅ Disponible', piloto: '🏠 Piloto (solo visita)', bloqueado: '🔒 Arrendado', arrendado: '🔒 Arrendado' }[u.estado] || '') + (CAT.mio === u.num ? ' · 🏠 ¡ES EL TUYO!' : '') + '</span>' +
        (PILOTOS[u.piloto ? u.num : 0] ? '<button type="button" class="bt" data-vis="' + u.num + '">🔑 Visitar este piloto</button>' : '') +
        (u.estado === 'disponible' && esEst() ? '<button type="button" class="bt" style="background:#1e8449" data-arr="' + u.num + '"' + (CAT.mio || !CAT.activo ? ' disabled title="' + (CAT.mio ? 'Ya arriendas el ' + CAT.mio : 'Arriendos pausados') + '"' : '') + '>✍️ Arrendar · ' + plata(u.cuota + u.garantia) + ' hoy</button>' : '') + '</div></div>').join('') + '</div>';
  }
  function pArrendar() {
    return '<div class="card"><h3>🔑 ¿Cómo se arrienda un departamento en la vida real?</h3><table>' +
      [['1. Buscar', 'Se revisan avisos o se va a una corredora. Conviene visitar el departamento (o un piloto) antes de decidir.'],
       ['2. Requisitos', 'El dueño o la corredora piden demostrar ingresos: en Chile es común exigir que el sueldo sea unas 3 veces el arriendo, más liquidaciones de sueldo o boletas y no tener deudas morosas. A veces piden un aval (alguien que responde si no pagas).'],
       ['3. Contrato', 'Se firma un contrato de arriendo: dice el precio, el plazo, cuándo se paga, quién paga qué y cuánto se reajusta (muchos se reajustan según la inflación o la UF).'],
       ['4. Al firmar', 'Se paga el primer arriendo, la GARANTÍA (normalmente un mes, que se devuelve al final si dejas todo bien) y, si hay corredora, su COMISIÓN.'],
       ['5. Cada mes', 'Se paga el arriendo + los GASTOS COMUNES (si es edificio) + las cuentas de luz, agua, gas e internet.'],
       ['6. Al irse', 'Se avisa con anticipación (según el contrato), se revisa el departamento y se devuelve la garantía.']].map(([a, b]) => '<tr><td style="font-weight:700;white-space:nowrap;vertical-align:top">' + a + '</td><td>' + b + '</td></tr>').join('') + '</table></div>' +
      '<div class="card"><h3>💡 La regla del 30 %</h3>Se recomienda que el arriendo <b>no pase de un 25 % a 30 % de lo que ganas</b>. Así te queda plata para comida, transporte, ahorro e imprevistos. ' + (() => { const e = CAT && CAT.tipos.find(t => t.id === 'estudio'); if (!e) return ''; const c = e.arriendo + e.gc; return 'En el juego, el estudio más barato cuesta <b>' + plata(c) + '</b> por semana (con gastos comunes): para que calce con esa regla, deberías ganar unos <b>' + plata(Math.round(c / 0.3 / 10) * 10) + '</b> a la semana. Si ganas menos, conviene ahorrar antes de arrendar o elegir algo más barato.'; })() + '</div>';
  }
  function pComprar() {
    const t = CAT.tipos;
    return '<div class="card" style="border-color:#f5b041;background:#fef9e7">🔜 <b>Por ahora solo se puede ARRENDAR.</b> La compra de departamentos y casas todavía no está habilitada en el juego. Esto es para aprender la diferencia.</div>' +
      '<div class="card"><h3>⚖️ ¿Arrendar o comprar?</h3>' +
      '<b>🔑 Arrendar</b>: pagas por usar la vivienda; es más flexible (te puedes cambiar) y no necesitas ahorrar un pie, pero esa plata no te queda.<br>' +
      '<b>🏠 Comprar</b>: la vivienda pasa a ser tuya. Casi siempre se necesita un <b>pie</b> (ahorro de años) y un <b>crédito hipotecario</b> del banco, que se paga en dividendos durante 15 a 30 años.</div>' +
      '<div class="card"><h3>📊 Si algún día se pudiera comprar (precios de referencia)</h3><table><tr><td><b>Tipo</b></td><td><b>Arriendo/semana</b></td><td><b>Precio de venta (referencia)</b></td><td><b>Semanas de arriendo que equivale</b></td></tr>' +
      t.map(x => '<tr><td>' + escH(x.nombre) + '</td><td>' + plata(x.arriendo) + '</td><td>' + plata(x.venta) + '</td><td>' + Math.round(x.venta / x.arriendo) + '</td></tr>').join('') + '</table>' +
      '<small style="color:#7f8c8d">Pregunta para pensar: si arriendas un estudio, ¿cuántas semanas tendrías que pagar arriendo para juntar lo que cuesta comprarlo? ¿Y si además te cobraran intereses por un crédito? Puedes simularlo en el 🏦 Banco Matherias.</small></div>';
  }

  // ---------------------------------------------------------------------------------------------
  //  6) 🔑 ARRIENDOS: contrato, teclado de la puerta (llave digital), panel «🏠 Arriendo» del menú, avisos y sección del profe
  // ---------------------------------------------------------------------------------------------
  const st2 = document.createElement('style');
  st2.textContent = `
  .crOv{position:fixed;inset:0;z-index:60;display:none;align-items:center;justify-content:center;background:rgba(10,20,35,.78);padding:8px}
  .crOv .bx{width:min(640px,100%);max-height:94vh;display:flex;flex-direction:column;background:#f4f8fb;color:#1c2833;border-radius:10px;overflow:hidden;font:14px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}
  .crOv .hd{display:flex;align-items:center;gap:10px;padding:10px 14px;background:#1e8449;color:#fff;border-bottom:4px solid #f5b041}
  .crOv .hd span{flex:1;font-weight:800;font-size:17px;line-height:1.15}.crOv .hd small{display:block;font-weight:500;font-size:11px;opacity:.9}
  .crOv .hd button{font:inherit;font-weight:bold;padding:6px 11px;border:2px solid #fff;border-radius:6px;background:rgba(0,0,0,.2);color:#fff;cursor:pointer}
  .crOv .cu{flex:1;overflow-y:auto;padding:12px 14px;display:flex;flex-direction:column;gap:10px}
  .crOv .cu > *{flex-shrink:0}
  .crOv .card{background:#fff;border:1px solid #d4e6f1;border-radius:8px;padding:10px 12px}
  .crOv h3{margin:0 0 6px;color:#1a5276;font-size:15px}
  .crOv table{border-collapse:collapse;width:100%;font-size:13px}.crOv td{padding:4px 6px;border-bottom:1px solid #eaf2f8}.crOv td:last-child{text-align:right;font-weight:700}
  .crOv .tot td{font-size:15px;color:#1e8449;border-top:2px solid #1e8449}
  .crOv .btn{font:700 14px system-ui,sans-serif;padding:9px 14px;border:0;border-radius:7px;background:#1e8449;color:#fff;cursor:pointer}
  .crOv .btn.sec{background:#1a5276}.crOv .btn.mal{background:#c0392b}.crOv .btn:disabled{background:#aab7b8;cursor:not-allowed}
  .crOv .fila{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
  .crOv .msg{min-height:18px;font-weight:700;color:#c0392b}
  .crOv .chip{display:inline-block;padding:3px 10px;border-radius:12px;font-weight:800;font-size:13px;color:#fff}
  .crOv .llave{font:900 34px "Courier New",monospace;letter-spacing:10px;background:#1c2833;color:#f5d38b;border-radius:8px;padding:6px 14px;display:inline-block}
  .crOv ul{margin:4px 0 0;padding-left:20px}.crOv li{margin:2px 0}
  #crK .bx{width:auto;background:#2c3e50;color:#fff;padding:14px 16px;text-align:center;font-family:"Courier New",monospace;border:4px solid #95a5a6}
  #crK .pant{display:flex;gap:8px;justify-content:center;margin:10px 0}
  #crK .pant i{width:38px;height:46px;border-radius:6px;background:#17202a;border:2px solid #58d68d;font:900 26px/42px "Courier New",monospace;color:#58d68d;font-style:normal}
  #crK .tec{display:grid;grid-template-columns:repeat(3,58px);gap:8px;justify-content:center}
  #crK .tec button{height:50px;font:900 22px "Courier New",monospace;border-radius:8px;border:3px solid #bdc3c7;background:#34495e;color:#fff;cursor:pointer}
  #crK .tec button.ok{background:#1e8449}#crK .tec button.bo{background:#7b241c}
  #crK .km{min-height:20px;margin-top:8px;font:bold 13px system-ui,sans-serif}
  #crK.mal .pant i{border-color:#e74c3c;color:#e74c3c;animation:crSh .35s}
  #crK .bx{max-height:96vh;overflow-y:auto}
  @media (max-height:520px){
    #crK .bx{display:grid;grid-template-columns:auto auto;column-gap:16px;row-gap:4px;align-items:center;padding:8px 12px}
    #crKt,#crK .pant,#crKm,#crKx{grid-column:1}
    #crK .tec{grid-column:2;grid-row:1 / span 4;grid-template-columns:repeat(3,52px);gap:6px}
    #crK .tec button{height:min(40px,calc((100vh - 60px) / 4 - 6px));font-size:18px}
    #crK .pant{margin:4px 0}#crK .pant i{width:32px;height:38px;font-size:22px;line-height:34px}
    #crKx{margin-top:4px !important}
  }
    @keyframes crSh{0%,100%{transform:translateX(0)}25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
  #pmArr .arrB{width:100%;font:800 15px "Courier New",monospace;padding:10px;border-radius:8px;border:3px solid #f5b041;background:#1e8449;color:#fff;cursor:pointer;position:relative}
  #pmArr .arrB b{position:absolute;top:-9px;right:-6px;background:#e74c3c;color:#fff;font-size:11px;padding:2px 7px;border-radius:10px;animation:crPul 1s infinite}
  @keyframes crPul{50%{transform:scale(1.15)}}
  #pmArr .arrT{font-size:12px;margin-top:6px;line-height:1.4}`;
  document.head.appendChild(st2);
  const capa = (id, html) => { const d = document.createElement('div'); d.id = id; d.className = 'crOv'; d.innerHTML = html; document.body.appendChild(d); return d; };
  const plazo = ms => { ms = Math.max(0, ms); const d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5), m = Math.floor(ms % 36e5 / 6e4); return d ? d + ' d ' + h + ' h' : h ? h + ' h ' + m + ' min' : m + ' min'; };
  const fecha = ms => new Date(ms).toLocaleString('es-CL', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  async function api(url, cuerpo) {
    const r = await fetch(url, cuerpo ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ userId: uid() }, cuerpo)) } : { cache: 'no-store' });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || 'No se pudo conectar.');
    if (d.player) { me = d.player; try { drawHud(); } catch (e) {} }
    return d;
  }
  let MIO = null;
  const cargarMio = () => api('/api/corredora/mio?userId=' + encodeURIComponent(uid())).then(d => (MIO = d)).catch(() => MIO);
  function resumenCat() {
    const L = CAT.unidades.filter(u => !u.piloto), lib = L.filter(u => u.estado === 'disponible').length;
    return '<div style="margin-top:6px;font-weight:700">🔑 Disponibles: ' + lib + ' de ' + L.length + (CAT.mio ? ' · 🏠 Tú arriendas el depto ' + CAT.mio : '') + (CAT.activo ? '' : ' · ⏸️ Arriendos pausados por el profesor') + '</div>';
  }
  const bloquear = () => { const a = uiLock; uiLock = true; try { Object.keys(keys).forEach(k => keys[k] = false); } catch (e) {} return a; };

  // 🔢 teclado de la puerta
  const K = capa('crK', '<div class="bx"><div id="crKt"></div><div class="pant" id="crKp"></div><div class="tec" id="crKk"></div><div class="km" id="crKm"></div><button type="button" class="btn mal" style="margin-top:8px" id="crKx">✖ Cancelar</button></div>');
  let kNum = 0, kCod = '', kLock = false, kOcupado = false;
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '✔'].forEach(t => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; if (t === '✔') b.className = 'ok'; if (t === '⌫') b.className = 'bo'; b.onclick = () => tecla(t); document.getElementById('crKk').appendChild(b); });
  function pintarK() { document.getElementById('crKp').innerHTML = [0, 1, 2, 3].map(i => '<i>' + (kCod[i] ? '•' : '') + '</i>').join(''); }
  function abrirTeclado(num, titulo) {
    kNum = num; kCod = ''; kLock = bloquear(); K.classList.remove('mal');
    document.getElementById('crKt').innerHTML = '🔐 <b>DEPTO ' + num + '</b><br><small>' + escH(titulo) + ' · escribe la llave digital (4 números)</small>';
    document.getElementById('crKm').textContent = CAT && CAT.mio === num ? '🔑 Tu código está en el menú → 🏠 Arriendo' : '';
    pintarK(); K.style.display = 'flex';
  }
  function cerrarK() { if (K.style.display !== 'flex') return; K.style.display = 'none'; uiLock = kLock; }
  document.getElementById('crKx').onclick = cerrarK;
  async function tecla(t) {
    if (kOcupado) return;
    K.classList.remove('mal');
    if (t === '⌫') kCod = kCod.slice(0, -1); else if (t !== '✔' && kCod.length < 4) kCod += t;
    pintarK();
    if ((t === '✔' || kCod.length === 4) && kCod.length === 4) {
      kOcupado = true;
      try {
        const d = await api('/api/corredora/abrir', { num: kNum, codigo: kCod });
        const e = UNI[kNum].entrada; cerrarK();
        try { if (window.SND) SND.play('coin'); } catch (er) {}
        toast(d.mio ? '🔓 ¡Bienvenido a casa! Depto ' + kNum + ' 🏠' : '🔓 Entraste al depto de ' + d.inquilino + '. ¡Pórtate bien, estás de visita! 😉');
        warp(e[0], e[1], e[2], 'up');
      } catch (er) { kCod = ''; pintarK(); void K.offsetWidth; K.classList.add('mal'); document.getElementById('crKm').textContent = er.message; }
      kOcupado = false;
    }
  }
  addEventListener('keydown', e => {
    if (K.style.display !== 'flex') return;
    e.stopPropagation(); e.preventDefault();
    if (/^\d$/.test(e.key)) tecla(e.key); else if (e.key === 'Backspace') tecla('⌫'); else if (e.key === 'Enter') tecla('✔'); else if (e.key === 'Escape') cerrarK();
  }, true);

  // ✍️ contrato de arriendo
  const FC = capa('crF', '<div class="bx"><div class="hd"><span id="crFt">✍️ Contrato de arriendo</span><button type="button" id="crFx">✖</button></div><div class="cu" id="crFc"></div></div>');
  document.getElementById('crFx').onclick = () => { FC.style.display = 'none'; };
  async function contrato(num) {
    const u = unidad(num); if (!u) return;
    await cargarMio();
    const saldo = MIO ? MIO.saldo : 0, hoy = u.cuota + u.garantia, alcanza = saldo >= hoy;
    document.getElementById('crFt').innerHTML = '✍️ Contrato de arriendo · Depto ' + num + '<small>' + escH(u.nombre) + ' · piso ' + u.piso + ' · ' + u.m2 + ' m² · Edificio Los Aromos</small>';
    document.getElementById('crFc').innerHTML =
      '<div class="card"><h3>💰 Lo que pagas HOY al firmar</h3><table><tr><td>Primera semana de arriendo</td><td>' + plata(u.arriendo) + '</td></tr><tr><td>Gastos comunes de la semana</td><td>' + plata(u.gastosComunes) + '</td></tr>' +
      '<tr><td>🔐 Garantía (se devuelve al irte si estás al día)</td><td>' + plata(u.garantia) + '</td></tr><tr class="tot"><td>TOTAL HOY</td><td>' + plata(hoy) + '</td></tr></table>' +
      '<div style="margin-top:6px">👛 Tienes: <b>' + plata(saldo) + '</b> ' + (alcanza ? '✅ te alcanza' : '❌ te faltan ' + plata(hoy - saldo)) + '</div></div>' +
      '<div class="card"><h3>📅 Después, cada 7 días</h3>Pagas la cuota semanal: <b>' + plata(u.cuota) + '</b> (arriendo ' + plata(u.arriendo) + ' + gastos comunes ' + plata(u.gastosComunes) + ').</div>' +
      '<div class="card"><h3>📜 Cláusulas del contrato</h3><ul>' +
      '<li>🔑 Recibes una <b>llave digital</b>: un código de 4 números. Lo ves en tu menú → 🏠 Arriendo y lo escribes en el teclado de la puerta.</li>' +
      '<li>💳 La cuota vence cada 7 días. El botón <b>Pagar</b> se activa 1 día antes del vencimiento.</li>' +
      '<li>🔒 Si no pagas a tiempo, tu departamento queda <b>BLOQUEADO</b> (nadie puede entrar) y tienes <b>7 días más</b> para pagar.</li>' +
      '<li>🚪 Si pasan esos 7 días sin pagar, eres <b>DESALOJADO</b>: pierdes el departamento y la garantía se usa para cubrir la deuda.</li>' +
      '<li>📦 Puedes terminar el contrato cuando quieras. Si estás al día, te devuelven la garantía.</li>' +
      '<li>👤 Solo puedes arrendar un departamento a la vez.</li></ul></div>' +
      '<div class="card"><label style="display:flex;gap:8px;align-items:flex-start;cursor:pointer"><input type="checkbox" id="crFa" style="width:20px;height:20px;margin-top:2px"> <span>Leí el contrato y me comprometo a pagar <b>' + plata(u.cuota) + '</b> cada 7 días.</span></label>' +
      '<div class="fila" style="margin-top:8px"><button type="button" class="btn" id="crFok" disabled>✍️ Firmar y pagar ' + plata(hoy) + '</button></div><div class="msg" id="crFm"></div></div>';
    const chk = document.getElementById('crFa'), ok = document.getElementById('crFok');
    chk.onchange = () => { ok.disabled = !chk.checked || !alcanza; };
    if (!alcanza) document.getElementById('crFm').textContent = 'Aún no te alcanza. Junta ' + plata(hoy - saldo) + ' más respondiendo bien en los chatbots. 💪';
    ok.onclick = async () => {
      ok.disabled = true;
      try {
        const d = await api('/api/corredora/arrendar', { num, acepto: true });
        FC.style.display = 'none'; MIO = null; await cargarCat(true); await cargarMio(); if (abierto) pintar(); pintarMenu();
        try { if (window.SND) SND.play('coin'); } catch (e) {}
        mostrarExito(d);
      } catch (e) { document.getElementById('crFm').textContent = '⚠️ ' + e.message; ok.disabled = false; }
    };
    FC.style.display = 'flex'; document.getElementById('crFc').scrollTop = 0;
  }
  function mostrarExito(d) {
    const c = d.contrato;
    document.getElementById('crFt').innerHTML = '🎉 ¡Arrendaste el depto ' + c.num + '!<small>Edificio Los Aromos · piso ' + c.piso + '</small>';
    document.getElementById('crFc').innerHTML = '<div class="card" style="text-align:center"><h3>🔑 Tu llave digital</h3><div class="llave">' + c.codigo + '</div>' +
      '<p>Anótalo o búscalo cuando quieras en tu <b>menú → 🏠 Arriendo</b>.<br>Para entrar: ve a la 🏘️ Villa Los Aromos → Edificio Los Aromos → sube al <b>piso ' + c.piso + '</b> → toca la puerta <b>' + c.num + '</b> y escribe el código.</p>' +
      '<p>📅 Tu próxima cuota (' + plata(c.cuota) + ') vence el <b>' + fecha(c.vence) + '</b>.</p><button type="button" class="btn" id="crFfin">¡Entendido!</button></div>';
    document.getElementById('crFfin').onclick = () => { FC.style.display = 'none'; };
    FC.style.display = 'flex';
  }

  // 🏠 panel «Arriendo» (desde el menú del jugador)
  const AP = capa('arrP', '<div class="bx"><div class="hd"><span id="arrT">🏠 Mi arriendo</span><button type="button" id="arrX">✖ Cerrar</button></div><div class="cu" id="arrC"></div></div>');
  let apLock = false, verCod = false, apMsg = '';
  document.getElementById('arrX').onclick = cerrarAP;
  function cerrarAP() { if (AP.style.display !== 'flex') return; AP.style.display = 'none'; uiLock = apLock; pintarMenu(); }
  async function abrirArriendo() {
    apLock = bloquear(); AP.style.display = 'flex'; document.getElementById('arrC').innerHTML = '<div class="card">Cargando…</div>';
    await cargarMio(); pintarAP();
  }
  function pintarAP() {
    const C = document.getElementById('arrC'); if (!MIO) { C.innerHTML = '<div class="card">⚠️ Sin conexión.</div>'; return; }
    const c = MIO.contrato, av = MIO.aviso; let h = '';
    if (apMsg) h += '<div class="card" style="border-color:#1e8449;background:#eafaf1;font-weight:700">' + escH(apMsg) + '</div>';
    if (av) h += '<div class="card" style="border-color:#c0392b;background:#fdedec"><h3 style="color:#c0392b">📢 Aviso de la administración</h3>' + escH(av.texto) + '<div class="fila" style="margin-top:8px"><button type="button" class="btn sec" id="arrAv">Entendido</button></div></div>';
    if (!c) {
      document.getElementById('arrT').innerHTML = '🏠 Mi arriendo<small>No tienes departamento</small>';
      h += '<div class="card"><h3>🔑 Aún no arriendas un departamento</h3>Ve a la <b>🏢 Corredora de Propiedades</b> (en la calle, al final a la derecha), habla con Valentina o Andrés y elige un departamento <b>disponible</b> del Edificio Los Aromos.<br>' +
        'Al firmar pagas la primera semana + gastos comunes + una garantía, y recibes tu <b>llave digital</b> (código de 4 números). Aquí podrás ver tu llave y pagar tu arriendo cada semana.</div>';
      C.innerHTML = h; ligarAP(); return;
    }
    const est = c.moroso ? ['#c0392b', '🔒 BLOQUEADO · cuota vencida'] : c.puedePagar ? ['#d68910', '⚠️ Vence pronto · ya puedes pagar'] : ['#1e8449', '✅ Al día'];
    document.getElementById('arrT').innerHTML = '🏠 Depto ' + c.num + ' · ' + escH(c.nombre) + '<small>Edificio Los Aromos · piso ' + c.piso + ' · ' + c.m2 + ' m² · ' + escH(c.orientacion) + '</small>';
    h += '<div class="card"><span class="chip" style="background:' + est[0] + '">' + est[1] + '</span>' + (c.pausado ? ' <span class="chip" style="background:#7f8c8d">⏸️ Pausado por el profe</span>' : '') +
      '<div style="margin-top:6px">Arriendas desde el ' + fecha(c.desde) + ' · ' + c.semanas + ' semana' + (c.semanas === 1 ? '' : 's') + ' pagada' + (c.semanas === 1 ? '' : 's') + '.</div>' +
      (c.moroso ? '<div style="margin-top:6px;color:#c0392b;font-weight:700">Tu puerta está cerrada. Si no pagas en <span data-cd="' + (Date.now() + c.desalojoEn) + '">' + plazo(c.desalojoEn) + '</span> serás DESALOJADO y perderás la garantía (' + plata(c.garantia) + ').</div>' : '') + '</div>';
    h += '<div class="card"><h3>🔑 Tu llave digital (código de 4 números)</h3><div class="fila"><span class="llave">' + (verCod ? c.codigo : '••••') + '</span><button type="button" class="btn sec" id="arrVer">' + (verCod ? '🙈 Ocultar' : '👁️ Mostrar') + '</button></div>' +
      '<div style="margin-top:6px;font-size:13px">Escríbelo en el teclado de la puerta <b>' + c.num + '</b> (piso ' + c.piso + '). Si alguien más lo conoce, también podrá entrar: ¡cuídalo como una llave de verdad!</div>' +
      '<div class="fila" style="margin-top:8px"><input id="arrCod" maxlength="4" inputmode="numeric" placeholder="1234" style="width:80px;font:700 16px monospace;padding:6px;border:2px solid #aed6f1;border-radius:6px">' +
      '<button type="button" class="btn sec" id="arrCodB">✏️ Usar este código</button><button type="button" class="btn sec" id="arrCodR">🎲 Código nuevo al azar</button></div></div>';
    h += '<div class="card"><h3>💳 Pago del arriendo</h3><table><tr><td>Arriendo semanal</td><td>' + plata(c.arriendo) + '</td></tr><tr><td>Gastos comunes</td><td>' + plata(c.gastosComunes) + '</td></tr><tr class="tot"><td>Cuota de cada semana</td><td>' + plata(c.cuota) + '</td></tr></table>' +
      '<div style="margin-top:6px">📅 ' + (c.moroso ? 'Venció el ' : 'Vence el ') + '<b>' + fecha(c.vence) + '</b>' + (c.moroso ? '' : ' (en <span data-cd="' + (Date.now() + c.venceEn) + '">' + plazo(c.venceEn) + '</span>)') + '<br>👛 Tienes: <b>' + plata(MIO.saldo) + '</b></div>' +
      '<div class="fila" style="margin-top:8px"><button type="button" class="btn' + (c.moroso ? ' mal' : '') + '" id="arrPag"' + (c.puedePagar && !c.pausado ? '' : ' disabled') + '>💳 Pagar arriendo · ' + plata(c.cuota) + '</button></div>' +
      (c.puedePagar ? '' : '<div style="font-size:12px;color:#7f8c8d;margin-top:4px">El botón se activa 1 día antes del vencimiento: el ' + fecha(c.vence - 864e5) + '.</div>') + '<div class="msg" id="arrMsg"></div></div>';
    if (c.pagos && c.pagos.length) h += '<div class="card"><h3>🧾 Mis pagos</h3><table>' + c.pagos.map(x => '<tr><td>' + new Date(x.at).toLocaleDateString('es-CL') + ' · ' + escH(x.detalle) + '</td><td>' + plata(x.monto) + '</td></tr>').join('') + '</table></div>';
    h += '<div class="card"><h3>📦 Terminar el contrato</h3>Si te quieres ir, entregas el departamento. ' + (c.moroso ? '<b>Como tienes una cuota vencida, la garantía (' + plata(c.garantia) + ') NO se devuelve.</b>' : 'Como estás al día, te devuelven la garantía: <b>' + plata(c.garantia) + '</b>.') +
      '<div class="fila" style="margin-top:8px"><button type="button" class="btn mal" id="arrFin">📦 Entregar el departamento</button></div></div>';
    C.innerHTML = h; ligarAP();
  }
  function ligarAP() {
    const on = (id, fn) => { const b = document.getElementById(id); if (b) b.onclick = fn; };
    const hacer = async (url, cuerpo) => {
      try { const d = await api(url, cuerpo); apMsg = d.message || ''; try { if (window.SND) SND.play('coin'); } catch (e) {} } catch (e) { apMsg = '⚠️ ' + e.message; }
      await cargarMio(); await cargarCat(true); pintarAP(); pintarMenu();
    };
    on('arrAv', () => hacer('/api/corredora/aviso', {}));
    on('arrVer', () => { verCod = !verCod; apMsg = ''; pintarAP(); });
    on('arrCodR', () => hacer('/api/corredora/codigo', {}));
    on('arrCodB', () => { const v = document.getElementById('arrCod').value.trim(); if (!/^\d{4}$/.test(v)) { document.getElementById('arrMsg').textContent = 'El código debe tener 4 números.'; return; } verCod = true; hacer('/api/corredora/codigo', { codigo: v }); });
    on('arrPag', () => hacer('/api/corredora/pagar', {}));
    on('arrFin', () => { if (confirm('¿Seguro que quieres entregar el departamento? Perderás tu llave y el departamento quedará disponible para otro.')) hacer('/api/corredora/terminar', {}); });
    const i = document.getElementById('arrCod'); if (i) i.onkeydown = e => e.stopPropagation();
  }
  setInterval(() => { if (AP.style.display === 'flex') AP.querySelectorAll('[data-cd]').forEach(s => { s.textContent = plazo(+s.dataset.cd - Date.now()); }); }, 1000);
  addEventListener('keydown', e => { if (e.key === 'Escape') { if (AP.style.display === 'flex') { e.stopPropagation(); cerrarAP(); } else if (FC.style.display === 'flex') { e.stopPropagation(); FC.style.display = 'none'; } } }, true);

  // ☰ botón «🏠 Arriendo» en el menú del jugador
  function pintarMenu() {
    if (!esEst()) return;
    const body = document.getElementById('pmBody'); if (!body) return;
    let sec = document.getElementById('pmArr');
    if (!sec) {
      sec = document.createElement('div'); sec.className = 'pmSec'; sec.id = 'pmArr';
      const secs = [...body.querySelectorAll('.pmSec')], tras = secs.filter(x => /ESTAD[IÍ]STICAS DE APRENDIZAJE|MAPA DEL COLEGIO/i.test(x.querySelector('h4') ? x.querySelector('h4').textContent : '')).pop();
      if (tras) tras.after(sec); else if (secs[0]) secs[0].after(sec); else body.appendChild(sec);
    }
    const c = MIO && MIO.contrato, alerta = c && (c.puedePagar || c.moroso) || (MIO && MIO.aviso);
    sec.innerHTML = '<h4>🏠 MI ARRIENDO</h4><button type="button" class="arrB" id="pmArrB">🏠 Arriendo' + (alerta ? '<b>' + (c && c.moroso ? '¡BLOQUEADO!' : c && c.puedePagar ? '¡PAGAR!' : '¡AVISO!') + '</b>' : '') + '</button>' +
      '<div class="arrT">' + (!MIO ? 'Cargando…' : c ? '🏢 Depto <b>' + c.num + '</b> (piso ' + c.piso + ') · ' + plata(c.cuota) + '/semana · ' + (c.moroso ? '🔒 cuota vencida' : '📅 vence en ' + plazo(c.venceEn)) : 'No arriendas. Visita la 🏢 Corredora de la calle.') + '</div>';
    document.getElementById('pmArrB').onclick = abrirArriendo;
  }
  if (typeof renderMenu === 'function') {
    const _rm = renderMenu;
    renderMenu = function () { _rm.apply(this, arguments); try { pintarMenu(); if (!MIO) cargarMio().then(pintarMenu); } catch (e) {} };
  }
  if (typeof window.openMenu === 'function') { const _om = window.openMenu; window.openMenu = function () { const r = _om.apply(this, arguments); cargarMio().then(pintarMenu); return r; }; }

  // 🔔 avisos y control de acceso (cada minuto)
  const avisado = {};
  async function vigilar() {
    if (!esEst() || !uid() || typeof cur !== 'string' || document.hidden) return;
    await cargarMio(); if (!MIO) return;
    const c = MIO.contrato;
    if (MIO.aviso && !avisado['av' + MIO.aviso.at]) { avisado['av' + MIO.aviso.at] = 1; toast('📢 ' + MIO.aviso.texto.slice(0, 120) + ' (menú → 🏠 Arriendo)'); }
    if (c && c.moroso && !avisado['m' + c.vence]) { avisado['m' + c.vence] = 1; toast('🔒 Venció tu arriendo del depto ' + c.num + ': tu puerta está bloqueada. Paga en el menú → 🏠 Arriendo antes de ' + plazo(c.desalojoEn) + '.'); }
    else if (c && c.puedePagar && !c.moroso && !avisado['p' + c.vence]) { avisado['p' + c.vence] = 1; toast('📅 Tu arriendo vence en ' + plazo(c.venceEn) + '. Ya puedes pagarlo en el menú → 🏠 Arriendo. 💳'); }
    // dentro de un depto que ya no se puede usar (bloqueado o sin contrato): se sale al pasillo
    const m = /^depto_(\d{3})$/.exec(cur);
    if (m && UNI[+m[1]] && !locked && !talking) {
      await cargarCat(true); const u = unidad(+m[1]);
      if (u && (u.estado === 'bloqueado' || u.estado === 'disponible')) {
        const q = UNI[+m[1]]; toast(u.estado === 'bloqueado' ? '🔒 El departamento quedó bloqueado por no pago: tienes que salir.' : '🚪 Este departamento ya no está arrendado.');
        warp('torre_p' + q.piso, q.x, q.y === 0 ? 1 : 9, q.y === 0 ? 'down' : 'up');
      }
    }
    pintarMenu();
  }
  setTimeout(vigilar, 6000); setInterval(vigilar, 60000);

  // 👩‍🏫 sección del profesor (☰ Menú)
  async function seccionProfe(sec) {
    const tok = sessionStorage.getItem('teacherToken') || '';
    const pr = async (m, b) => { const r = await fetch('/api/corredora/profe', { method: m, headers: { 'Content-Type': 'application/json', 'x-teacher-token': tok }, body: b ? JSON.stringify(b) : undefined, cache: 'no-store' }); const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || 'Error'); return d; };
    sec.innerHTML = '<h4>🏢 Arriendos · Edificio Los Aromos</h4><div>Cargando…</div>';
    let d; try { d = await pr('GET'); } catch (e) { sec.innerHTML = '<h4>🏢 Arriendos</h4><div>⚠️ ' + escH(e.message) + '</div>'; return; }
    const acc = async (b, conf) => { if (conf && !confirm(conf)) return; try { const r = await pr('POST', b); toast(r.message); } catch (e) { toast('⚠️ ' + e.message); } seccionProfe(sec); };
    sec.innerHTML = '<h4>🏢 Arriendos · Edificio Los Aromos</h4>' +
      '<div style="margin:4px 0">' + (d.activo ? '▶️ Activos' : '⏸️ Pausados (el reloj está detenido)') + ' · ' + d.lista.length + ' de ' + d.total + ' departamentos arrendados</div>' +
      '<button type="button" id="crPA">' + (d.activo ? '⏸️ Pausar arriendos (vacaciones)' : '▶️ Reanudar arriendos') + '</button>' +
      (d.lista.length ? '<table style="width:100%;font-size:12px;margin-top:6px;border-collapse:collapse"><tr><th align="left">Depto</th><th align="left">Arrendatario</th><th align="left">Estado</th><th></th></tr>' +
        d.lista.map(c => '<tr style="border-top:1px solid rgba(255,255,255,.15)"><td>' + c.num + '</td><td>' + escH(c.inquilino) + '</td><td>' + (c.moroso ? '🔒 vencido · desalojo en ' + plazo(c.desalojoEn) : '✅ vence en ' + plazo(c.venceEn)) + '</td>' +
          '<td style="white-space:nowrap"><button type="button" data-v="' + c.num + '" title="Para enseñar: hace vencer la cuota ahora">⏩ Vencer</button> <button type="button" data-d="' + c.num + '">🚪 Desalojar</button></td></tr>').join('') + '</table>' : '<div style="margin-top:6px">Nadie arrienda todavía.</div>') +
      (d.historial.length ? '<details style="margin-top:6px"><summary>📜 Últimos movimientos</summary>' + d.historial.map(x => '<div style="font-size:12px">' + new Date(x.at).toLocaleString('es-CL') + ' · ' + escH(x.texto) + '</div>').join('') + '</details>' : '');
    // 💰 precios (en 💎; se guardan en 🔹)
    const P = d.precios, F0 = d.fabrica, dm = cr => String(Math.round(cr) / 100).replace('.', ','), inp = (id, v) => '<input id="' + id + '" type="text" inputmode="decimal" value="' + dm(v) + '" style="width:62px;padding:3px;font:13px monospace">';
    const pre = document.createElement('div'); pre.style.cssText = 'margin-top:8px;padding:8px;border:1px solid rgba(255,255,255,.25);border-radius:6px';
    pre.innerHTML = '<b>💰 Precios del arriendo (por semana, en 💎)</b>' + (d.propios ? ' <small>· precios propios</small>' : ' <small>· precios de fábrica</small>') +
      '<table style="font-size:12px;margin-top:4px;border-collapse:collapse"><tr><th align="left">Tipo</th><th>Arriendo</th><th>Gastos comunes</th><th align="left">Fábrica</th></tr>' +
      [['estudio', 'Estudio'], ['1d', '1 dormitorio'], ['2d', '2 dormitorios']].map(([k, n]) => '<tr><td>' + n + '</td><td>' + inp('crP_' + k + '_a', P[k].arriendo) + '</td><td>' + inp('crP_' + k + '_g', P[k].gc) + '</td><td><small>' + dm(F0[k].arriendo) + ' + ' + dm(F0[k].gc) + '</small></td></tr>').join('') +
      '<tr><td>Aumento por piso</td><td>' + inp('crP_extra', P.extra) + '</td><td colspan="2"><small>cada piso sobre el 2.º (fábrica ' + dm(F0.extra) + ')</small></td></tr></table>' +
      '<div style="font-size:11px;margin:4px 0">Ej: 3,5 = 3 💎 50 🔹. La garantía es igual a una semana de arriendo. Los precios nuevos valen para contratos nuevos: quien ya arrienda sigue con el precio que firmó.</div>' +
      '<button type="button" id="crPG">💾 Guardar precios</button> ' + (d.propios ? '<button type="button" id="crPF">↩️ Volver a los de fábrica</button>' : '');
    sec.insertBefore(pre, sec.querySelector('#crPA').nextSibling);
    pre.querySelectorAll('input').forEach(i => { i.onkeydown = e => e.stopPropagation(); });
    const leer = id => Math.round(parseFloat(String(sec.querySelector('#' + id).value).replace(',', '.')) * 100);
    pre.querySelector('#crPG').onclick = () => acc({ accion: 'precios', precios: { estudio: { arriendo: leer('crP_estudio_a'), gc: leer('crP_estudio_g') }, '1d': { arriendo: leer('crP_1d_a'), gc: leer('crP_1d_g') }, '2d': { arriendo: leer('crP_2d_a'), gc: leer('crP_2d_g') }, extra: leer('crP_extra') } });
    const pf = pre.querySelector('#crPF'); if (pf) pf.onclick = () => acc({ accion: 'precios_fabrica' }, '¿Volver a los precios de fábrica?');
    sec.querySelector('#crPA').onclick = () => acc({ accion: d.activo ? 'desactivar' : 'activar' });
    sec.querySelectorAll('[data-v]').forEach(b => b.onclick = () => acc({ accion: 'vencer', num: +b.dataset.v }, '¿Hacer vencer ahora la cuota del depto ' + b.dataset.v + '? Su puerta quedará bloqueada hasta que pague.'));
    sec.querySelectorAll('[data-d]').forEach(b => b.onclick = () => acc({ accion: 'desalojar', num: +b.dataset.d }, '¿Desalojar el depto ' + b.dataset.d + '? El estudiante pierde el departamento y la garantía.'));
  }

  window.CORREDORA = { abrir: abrirCat, ascensor: abrirAscensor, arriendo: abrirArriendo, seccionProfe, mio: () => MIO, cat: () => CAT, recargarCat: () => cargarCat(true),
    dib: { muebleD, muebleNuevo, cuadroD, alfombraD, DECO, BASE, UNI, PLANTA, txt, R, circ } };
})();
