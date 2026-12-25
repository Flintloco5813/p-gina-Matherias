// ===== 🏫➡️🏘️ SALIDA DEL COLEGIO: recepción, antejardín, la calle y la Villa Los Aromos =====
// Se carga al final de index.html (después de taller_economia.js): <script src="exterior.js"></script>
// Usa del juego: MAPS, MAP, cur, p, T, V, ctx, rect, frame, talking, locked, uiLock, action, warp, dibujarLlaves, say, toast, nombreAlumno.
//
// Recorrido:
//  PATIO → puerta grande de dos hojas (abajo, al centro de la fachada, entre Psicología y Psicopedagogía)
//   → 🛎️ RECEPCIÓN: la señora Patricia saluda por su nombre a quien entra (estudiantes, profesores y apoderados)
//   → 🌳 ANTEJARDÍN: jardín delantero del colegio, con la bandera, el letrero del colegio y el portero; arriba, el PORTÓN
//   → 🚗 LA CALLE: veredas, paso de cebra, autos, almacén, panadería, farmacia y paradero; caminando a la derecha…
//   → 🏘️ VILLA LOS AROMOS: población con casas de distintos tamaños, un edificio de departamentos y una plaza.
//      Por ahora las casas solo se miran: pronto se podrán arrendar o comprar (con crédito hipotecario).
(function () {
  'use strict';
  if (!MAPS.patio || MAPS.recepcion) return;
  const REC = 'recepcion', ANT = 'antejardin', CALLE = 'calle', POB = 'poblacion';
  const mk = (W, H, f) => { const A = []; for (let y = 0; y < H; y++) { const r = []; for (let x = 0; x < W; x++) r.push(f(x, y)); A.push(r); } return A; };
  const put = (A, x, y, c) => { if (A[y] && A[y][x] !== undefined) A[y][x] = c; };
  const box = (A, x1, y1, x2, y2, c) => { for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) put(A, x, y, c); };
  const nombre = () => { try { const n = typeof nombreAlumno === 'function' ? nombreAlumno() : ''; if (n) return n; } catch (e) {} return sessionStorage.getItem('rol') === 'profesor' ? 'profe' : ''; };

  // ---------------------------------------------------------------------------------------------
  //  1) PUERTA GRANDE EN EL PATIO: abajo (fila 19, x = 14 y 15), al centro de una fachada con
  //     Psicología (x = 10) a la izquierda y Psicopedagogía (x = 19) a la derecha, cada una a 3 casillas de la entrada
  // ---------------------------------------------------------------------------------------------
  const PP = MAPS.patio, PY = PP.rows.length - 1, PX1 = 14, PX2 = 15, FAC1 = 7, FAC2 = 22;   // FAC: tramo de la fachada
  PP.rows[PY] = PP.rows[PY].slice(0, PX1) + 'EE' + PP.rows[PY].slice(PX2 + 1);
  for (let y = PY - 2; y < PY; y++) for (const x of [PX1, PX2]) {               // despeja el paso frente a la entrada (había una banca)
    if (PP.rows[y][x] !== '.') { const c = PP.rows[y][x], nx = x === PX1 ? PX1 - 2 : PX2 + 2; PP.rows[y] = PP.rows[y].slice(0, x) + '.' + PP.rows[y].slice(x + 1); if (PP.rows[y][nx] === '.') PP.rows[y] = PP.rows[y].slice(0, nx) + c + PP.rows[y].slice(nx + 1); }
  }
  PP.warps[PX1 + ',' + PY] = [REC, 11, 9, 'up'];
  PP.warps[PX2 + ',' + PY] = [REC, 12, 9, 'up'];
  PP.hint += ' · 🏫 la puerta grande de abajo (entre Psicología y Psicopedagogía) lleva a la RECEPCIÓN y a la salida del colegio';

  // ---------------------------------------------------------------------------------------------
  //  2) RECEPCIÓN (24 × 11: lo de adentro corrido 4 casillas al centro para que llene la pantalla)   # pared · m mesón · k sillas de espera · q plantas · : alfombra · t mesita
  // ---------------------------------------------------------------------------------------------
  const R = mk(24, 11, (x, y) => (y === 0 || y === 10 || x === 0 || x === 23) ? '#' : '.');
  put(R, 11, 0, '.'); put(R, 12, 0, '.'); put(R, 11, 10, '.'); put(R, 12, 10, '.');
  box(R, 6, 3, 10, 3, 'm');
  box(R, 14, 4, 17, 4, 'k'); box(R, 14, 6, 17, 6, 'k'); put(R, 16, 5, 't');
  [[1, 1], [22, 1], [1, 9], [22, 9], [5, 1], [18, 1]].forEach(([x, y]) => put(R, x, y, 'q'));
  box(R, 1, 4, 3, 4, 'k'); box(R, 1, 6, 3, 6, 'k'); put(R, 1, 5, 't');      // segunda sala de espera (izquierda)
  box(R, 20, 4, 22, 4, 'k'); box(R, 20, 6, 22, 6, 'k'); put(R, 22, 5, 't'); // y otra a la derecha
  [[5, 9], [18, 9]].forEach(([x, y]) => put(R, x, y, 'q'));
  box(R, 11, 8, 12, 9, ':'); box(R, 11, 1, 12, 2, ':');
  MAPS[REC] = {
    rows: R.map(r => r.join('')), fl: ['#efe6d6', '#e6dbc6'], wall: '#7b4a8c', trim: '#5b3468',
    hint: '🛎️ Recepción del colegio · habla con la señora Patricia (mesón) · arriba: salida al antejardín · abajo: vuelve al patio',
    warps: { '11,10': ['patio', PX1, PY - 1, 'up'], '12,10': ['patio', PX2, PY - 1, 'up'], '11,0': [ANT, 11, 12, 'up'], '12,0': [ANT, 12, 12, 'up'] },
    npcs: [{ name: 'Señora Patricia (Recepción)', body: '#c0392b', hair: '#5a3a22', x: 8, y: 2, dir: 'down',
      lines: ['¡Hola! Soy la señora Patricia, de recepción. 😊', 'Aquí recibimos a estudiantes, profesores y apoderados, y avisamos a quien venga a buscar a alguien.',
        'Por la puerta de arriba sales al antejardín. Cruzando el portón está la calle y, más allá, la Villa Los Aromos. 🏘️ ¡Cuídate al cruzar!'] }]
  };

  // ---------------------------------------------------------------------------------------------
  //  3) ANTEJARDÍN (24 × 14)   n reja · # fachada · 0 camino de adoquines · 9 flores · T árbol · b banca · x bandera · y letrero · w pileta · z bicicletero · l farol
  // ---------------------------------------------------------------------------------------------
  const A = mk(24, 14, (x, y) => y === 0 ? 'n' : y === 13 ? '#' : (x === 0 || x === 23) ? 'n' : '.');
  put(A, 11, 0, '.'); put(A, 12, 0, '.'); put(A, 11, 13, '.'); put(A, 12, 13, '.');
  box(A, 11, 1, 12, 12, '0'); box(A, 8, 10, 15, 12, '0');
  box(A, 3, 2, 7, 3, '9'); box(A, 16, 2, 20, 3, '9'); box(A, 2, 7, 5, 8, '9'); box(A, 18, 7, 21, 8, '9');
  [[1, 1], [22, 1], [1, 5], [22, 5], [8, 6], [15, 6], [1, 11], [22, 11]].forEach(([x, y]) => put(A, x, y, 'T'));
  box(A, 14, 4, 16, 4, 'y'); put(A, 7, 10, 'x'); box(A, 5, 4, 6, 5, 'w');
  put(A, 4, 10, 'b'); put(A, 19, 10, 'b'); box(A, 17, 12, 18, 12, 'z');
  [[10, 2], [13, 2], [10, 7], [13, 7]].forEach(([x, y]) => put(A, x, y, 'l'));
  MAPS[ANT] = {
    rows: A.map(r => r.join('')), fl: ['#86cf7c', '#7cc572'],
    hint: '🌳 Antejardín del colegio · arriba: el PORTÓN a la calle · abajo: vuelve a la recepción',
    warps: { '11,13': [REC, 11, 1, 'down'], '12,13': [REC, 12, 1, 'down'], '11,0': [CALLE, 19, 14, 'up'], '12,0': [CALLE, 20, 14, 'up'] },
    npcs: [{ name: 'Don Luis (Portero)', body: '#2c3e50', hair: '#cfcfcf', x: 14, y: 1, dir: 'down',
      lines: ['¡Hola! Soy don Luis, el portero. Yo abro y cierro el portón. 🔑', 'Al salir, camina siempre por la vereda y cruza la calle solo por el paso de cebra 🦓, mirando a ambos lados.',
        'Si sigues por la vereda hacia la derecha llegas a la Villa Los Aromos. Dicen que pronto venderán y arrendarán casas allá. 🏘️'] }]
  };

  // ---------------------------------------------------------------------------------------------
  //  4) LA CALLE (113 × 16)   = vereda · , calzada · + paso de cebra · n reja del colegio · d negocios · a paradero · T árbol · l farol · % cerco
  //     La calzada sigue por ambos lados (los autos entran y salen de la pantalla). A la derecha sube la calle hacia la villa.
  // ---------------------------------------------------------------------------------------------
  const CW = 113, VX = 39;                                                        // VX: vereda izquierda de la calle que sube a la villa · x = 48..61: 🏛️ IIM (public/iim.js) · x = 62..75: 🏦 Banco · x = 76..89: terreno en venta (public/banco_ciudad.js) · x = 90..99: 🏢 Corredora (public/corredora.js)
  const C = mk(CW, 16, (x, y) => y === 15 ? 'n' : y >= 13 ? '=' : y >= 8 ? ',' : y >= 6 ? '=' : 'd');
  put(C, 19, 15, '.'); put(C, 20, 15, '.');
  box(C, 19, 8, 20, 12, '+');
  box(C, 15, 0, 18, 4, '%'); box(C, 15, 5, 18, 5, '.'); box(C, 31, 0, 33, 4, '%'); box(C, 31, 5, 33, 5, '.');   // plazoletas entre negocios
  [[16, 5], [18, 5], [32, 5]].forEach(([x, y]) => put(C, x, y, 'T'));
  for (let y = 0; y <= 5; y++) { put(C, VX, y, '='); box(C, VX + 1, y, VX + 3, y, ','); put(C, VX + 4, y, '='); }
  box(C, VX + 1, 6, VX + 3, 7, '+');                                              // cruce peatonal en la esquina de la villa
  box(C, 21, 6, 23, 6, 'a');                                                       // paradero (3 casillas)
  // 🏛️ IIM · Impuestos Internos Matherias (x = 49..60, puerta en x = 54 y 55): el edificio lo dibuja public/iim.js
  box(C, 48, 0, 48, 4, '%'); put(C, 48, 5, 'T'); box(C, 61, 0, 61, 4, '%'); put(C, 61, 5, 'T'); put(C, 54, 5, '.'); put(C, 55, 5, '.');
  // 🏦 Banco Matherias (x = 63..74, puerta en x = 68 y 69) y, al lado, un terreno en venta (x = 76..89, «Z»): los dibuja public/banco_ciudad.js
  box(C, 62, 0, 62, 4, '%'); put(C, 62, 5, 'T'); box(C, 75, 0, 75, 4, '%'); put(C, 75, 5, 'T'); put(C, 68, 5, '.'); put(C, 69, 5, '.'); box(C, 76, 0, 89, 5, 'Z');
  // 🏢 Corredora de Propiedades (x = 91..99, puerta en x = 95): la dibuja public/corredora.js
  // 🛋️ Mueblería Hogar Matherias (x = 101..111, puerta en x = 106): la dibuja public/hogar.js
  box(C, 112, 0, 112, 4, '%'); put(C, 112, 5, 'T'); put(C, 106, 5, '.');
  box(C, 90, 0, 90, 4, '%'); put(C, 90, 5, 'T'); box(C, 100, 0, 100, 4, '%'); put(C, 100, 5, 'T'); put(C, 95, 5, '.');
  [[4, 13], [12, 13], [27, 13], [35, 13], [45, 13], [54, 13], [66, 13], [82, 13], [96, 13], [8, 6], [28, 6], [36, 6], [46, 6], [51, 6], [58, 6], [65, 6], [72, 6], [93, 6], [98, 6], [103, 6], [110, 6]].forEach(([x, y]) => put(C, x, y, 'l'));
  const NEGOCIOS = [
    { x1: 1, x2: 6, nombre: 'ALMACÉN DON PEPE', color: '#e67e22', techo: '#a04000', emoji: '🥖', texto: '🏪 Almacén Don Pepe: pan, leche y abarrotes. Por ahora está cerrado… ¡pronto abrirá!' },
    { x1: 8, x2: 13, nombre: 'PANADERÍA', color: '#f4d03f', techo: '#b7950b', emoji: '🥐', texto: '🥐 Panadería La Espiga: huele a marraqueta recién horneada. Pronto abrirá.' },
    { x1: 20, x2: 29, nombre: 'FARMACIA', color: '#48c9b0', techo: '#117a65', emoji: '💊', texto: '💊 Farmacia del barrio. Cerrada por ahora.' },
    { x1: 34, x2: 38, nombre: 'BAZAR', color: '#af7ac5', techo: '#6c3483', emoji: '🎁', texto: '🎁 Bazar Los Aromos: cuadernos, regalos y cosas para la casa. Pronto abrirá.' },
    { x1: 44, x2: 47, nombre: 'VERDULERÍA', color: '#82e0aa', techo: '#1e8449', emoji: '🥕', texto: '🥕 Verdulería La Huerta: frutas y verduras frescas. Pronto abrirá.' }
  ];
  const WARPS_CALLE = { '19,15': [ANT, 11, 1, 'down'], '20,15': [ANT, 12, 1, 'down'] };
  for (let x = VX; x <= VX + 4; x++) WARPS_CALLE[x + ',0'] = [POB, x - 16, 38, 'up'];
  MAPS[CALLE] = {
    rows: C.map(r => r.join('')), fl: ['#bfc4c9', '#b5bac0'],
    hint: '🚗 La calle · camina por la vereda y cruza por el paso de cebra 🦓 · a la derecha sube la calle a la Villa Los Aromos 🏘️ y, más allá, están el 🏛️ IIM, el 🏦 Banco, la 🏢 Corredora de Propiedades y la 🛋️ Mueblería · el portón de abajo vuelve al colegio',
    warps: WARPS_CALLE,
    npcs: [{ name: 'Señora Marta (vecina)', body: '#16a085', hair: '#7f8c8d', x: 25, y: 13, dir: 'left', roam: 1,
      lines: ['¡Hola! Vivo en la Villa Los Aromos: sube por la calle de la derecha. 👵', 'Es un barrio tranquilo, con plaza y juegos para los niños.', 'Me contaron que pronto se podrán arrendar o comprar casas. ¡Ojalá tengamos vecinos nuevos! 🏡'] }]
  };

  // ---------------------------------------------------------------------------------------------
  //  5) VILLA LOS AROMOS (52 × 40)   % cerco · , calle · = vereda · + cruce · h casa · ; arena · s juegos · w pileta · b banca · T árbol · l farol
  //     Avenida Los Aromos (de norte a sur) y dos pasajes (Los Olmos y Las Acacias). Las casas miran hacia la calle de abajo.
  // ---------------------------------------------------------------------------------------------
  const PW = 52, PH = 40, AV = 24;                                              // AV: primera pista de la avenida (24..26)
  const P = mk(PW, PH, (x, y) => (y === 0 || y === PH - 1 || x === 0 || x === PW - 1) ? '%' : '.');
  [12, 16, 26, 30, 38].forEach(y => box(P, 1, y, PW - 2, y, '='));              // veredas de los pasajes
  box(P, AV - 1, 1, AV - 1, PH - 1, '='); box(P, AV + 3, 1, AV + 3, PH - 1, '=');   // veredas de la avenida
  box(P, 1, 13, PW - 2, 15, ','); box(P, 1, 27, PW - 2, 29, ',');               // pasajes (3 de ancho)
  box(P, AV, 1, AV + 2, PH - 1, ',');                                           // avenida (3 de ancho, sale por abajo)
  [13, 27].forEach(y => { box(P, AV - 1, y, AV - 1, y + 2, '+'); box(P, AV + 3, y, AV + 3, y + 2, '+'); box(P, AV, y - 1, AV + 2, y - 1, '+'); box(P, AV, y + 3, AV + 2, y + 3, '+'); });
  const CASAS = [];
  const casa = (x, y, w, h, tipo, extra) => CASAS.push(Object.assign({ x, y, w, h, tipo, num: CASAS.length + 1 }, extra || {}));
  // fila 1 (frente al pasaje Los Olmos)
  casa(2, 6, 6, 6, 'mediana'); casa(9, 6, 5, 6, 'pequeña'); casa(15, 5, 7, 7, 'grande');
  casa(29, 6, 6, 6, 'mediana'); casa(36, 5, 7, 7, 'grande'); casa(44, 6, 5, 6, 'pequeña');
  // fila 2 (frente al pasaje Las Acacias)
  casa(2, 19, 7, 7, 'grande'); casa(10, 20, 6, 6, 'mediana'); casa(17, 20, 5, 6, 'pequeña');
  casa(29, 20, 5, 6, 'pequeña'); casa(35, 20, 6, 6, 'mediana'); casa(42, 19, 7, 7, 'grande');
  // fila 3 (frente a la vereda de abajo)
  casa(2, 31, 10, 7, 'edificio', { nombre: 'Edificio Los Aromos' }); casa(13, 32, 4, 6, 'pequeña'); casa(18, 32, 4, 6, 'pequeña');
  const PALETA = [['#f5cba7', '#c0392b'], ['#d6eaf8', '#2e4053'], ['#fcf3cf', '#935116'], ['#d5f5e3', '#7b241c'], ['#fadbd8', '#4a235a'], ['#e8daef', '#1b4f72'], ['#fdebd0', '#6e2c00'], ['#ebf5fb', '#922b21']];
  const AUTOS_CASA = ['#c0392b', '#2471a3', '#f1c40f', '#7d3c98', '#27ae60'];
  CASAS.forEach((c, i) => {
    box(P, c.x, c.y, c.x + c.w - 1, c.y + c.h - 1, 'h');
    c.color = PALETA[i % PALETA.length][0]; c.techo = PALETA[(i * 3 + 1) % PALETA.length][1];
    c.cartel = c.tipo === 'edificio' ? 'arriendo' : (i % 3 === 1 ? 'arriendo' : 'venta');
    c.garage = c.tipo === 'grande';
    c.puerta = c.tipo === 'edificio' ? c.x + Math.floor(c.w / 2) : c.x + Math.floor((c.garage ? c.w - 2 : c.w) / 2);
    c.auto = AUTOS_CASA[i % AUTOS_CASA.length];
  });
  put(P, 6, 37, '.'); put(P, 7, 37, '.');                                        // 🚪 entrada del Edificio Los Aromos (lobby: public/corredora.js)
  box(P, 29, 31, 49, 37, ';');                                                     // plaza
  [[31, 32], [32, 32]].forEach(([x, y]) => put(P, x, y, 's')); put(P, 36, 32, 's'); put(P, 45, 33, 's'); put(P, 46, 33, 's');
  box(P, 39, 34, 40, 35, 'w');
  [[34, 36], [44, 36], [37, 36]].forEach(([x, y]) => put(P, x, y, 'b'));
  [[29, 31], [49, 31], [29, 37], [49, 37], [42, 32]].forEach(([x, y]) => put(P, x, y, 'T'));
  [[3, 2], [11, 3], [19, 2], [31, 3], [40, 2], [47, 3], [5, 17], [13, 17], [20, 18], [31, 17], [38, 18], [46, 17], [12, 33]].forEach(([x, y]) => { if (P[y][x] === '.') put(P, x, y, 'T'); });
  [[8, 11], [14, 11], [35, 11], [43, 11], [9, 25], [16, 25], [34, 25], [41, 25], [11, 37], [28, 37]].forEach(([x, y]) => { if (P[y][x] === '.') put(P, x, y, 'l'); });
  const WARPS_POB = {};
  for (let x = AV - 1; x <= AV + 3; x++) WARPS_POB[x + ',' + (PH - 1)] = [CALLE, x + 16, 1, 'down'];
  MAPS[POB] = {
    rows: P.map(r => r.join('')), fl: ['#9fd88f', '#95ce85'],
    hint: '🏘️ Villa Los Aromos · casas grandes, medianas y pequeñas, un edificio y una plaza · pronto se podrán arrendar o comprar · la avenida de abajo vuelve a la calle',
    warps: WARPS_POB,
    npcs: [
      { name: 'Don Ramón (Corredor de propiedades)', body: '#1f3a93', hair: '#2c2c2c', x: 28, y: 36, dir: 'left',
        lines: ['¡Bienvenido a la Villa Los Aromos! Soy don Ramón, corredor de propiedades. 🏡', 'Aquí hay casas pequeñas, medianas y grandes (¡algunas con garaje!) y un edificio con departamentos.',
          'Muy pronto podrás ARRENDAR una (pagas un poco cada semana) o COMPRARLA. Como las casas cuestan caro, el banco te podrá dar un CRÉDITO HIPOTECARIO. ¡Ve juntando tus diamantes! 💎'] },
      { name: 'Tomás (vecino)', body: '#e67e22', hair: '#3b2412', x: 41, y: 33, dir: 'down', roam: 1,
        lines: ['¡Hola! Vivo aquí en la villa. Esta plaza es lo mejor: columpios, resbalín y la pileta. 🌳', '¿Vienes a ver casas? Las grandes tienen garaje y patio… ¡ojalá seamos vecinos!'] }
    ]
  };

  // ---------------------------------------------------------------------------------------------
  //  DIBUJO
  // ---------------------------------------------------------------------------------------------
  const r2 = (x, y, w, h, c) => rect(Math.round(x), Math.round(y), Math.round(w), Math.round(h), c);
  function texto(t, cx, cy, color, font, fondo) {
    ctx.save(); ctx.font = font || 'bold 9px Courier New'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (fondo) { const w = Math.ceil(ctx.measureText(t).width) + 10; ctx.fillStyle = fondo; ctx.fillRect(cx - w / 2, cy - 7, w, 14); }
    ctx.fillStyle = color || '#fff'; ctx.fillText(t, cx, cy + 0.5); ctx.restore();
  }
  function arbol(X, Y, base) {
    rect(X, Y, T, T, base); if (window.ESTETICA && ESTETICA.enMundo() && ESTETICA.arbol(X, Y, X / T, Y / T)) return;   // 🎨 árbol con forma orgánica (estetica.js)
    rect(X + 13, Y + 18, 6, 12, '#6b4423'); rect(X + 4, Y + 4, 24, 18, '#2e8b57'); rect(X + 8, Y - 2, 16, 10, '#3cb371'); rect(X + 9, Y + 6, 5, 4, '#58d68d');
  }
  // ----- 🛣️ calle: utilidades para asfalto, veredas, faroles y vehículos -----
  const azarC = (x, y, s) => { const r = Math.sin(x * 12.9898 + y * 78.233 + (s || 0) * 37.719) * 43758.5453; return r - Math.floor(r); };   // azar fijo por casilla
  const rgbC = c => [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16));
  const hexC = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const luzC = (c, t) => hexC(rgbC(c).map(v => v + (255 - v) * t));
  const oscC = (c, t) => hexC(rgbC(c).map(v => v * (1 - t)));
  // el SUELO claro (veredas) va al piso de estetica.js: sus detalles se pintan ahí, para que no les salga contorno
  const sueloC = () => (window.ESTETICA && ESTETICA.capa && ESTETICA.g) ? ESTETICA.g : ctx;
  const fS = (X, Y, w, h, c) => { const g = sueloC(); g.fillStyle = c; g.fillRect(Math.round(X), Math.round(Y), w, h); };
  const esCalz = (x, y) => { const r = MAP[y]; const ch = r && r[x]; return ch === ',' || ch === '+'; };
  const fuera = (x, y, w, h) => !!window.fueraVista && window.fueraVista(x, y, w, h);   // ⚡ fuera de la pantalla: no se dibuja
  function circ(cx, cy, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); }

  // 🏮 farol clásico: base, poste con anillos, farola de vidrio iluminada y una manchita de luz en el suelo
  function farol(X, Y) {
    if (fuera(X, Y - 26, T, T + 32)) return;
    const brillo = (frame >> 5) % 2 ? '#fff6c2' : '#ffeb8a';
    const g = sueloC(); g.fillStyle = 'rgba(255,226,120,.16)'; g.beginPath(); g.ellipse(X + 16, Y + 28, 15, 5, 0, 0, Math.PI * 2); g.fill();
    rect(X + 9, Y + 27, 14, 4, '#1b262f'); rect(X + 10, Y + 24, 12, 4, '#2a3a47'); rect(X + 10, Y + 24, 12, 1, '#4f6577');         // base
    rect(X + 14, Y - 4, 4, 29, '#2a3a47'); rect(X + 14, Y - 4, 1, 29, '#5d7790'); rect(X + 17, Y - 4, 1, 29, '#1b262f');           // poste
    rect(X + 13, Y + 10, 6, 2, '#3e566b'); rect(X + 13, Y + 2, 6, 2, '#3e566b');                                                       // anillos
    rect(X + 9, Y - 18, 14, 3, '#1b262f'); rect(X + 11, Y - 21, 10, 3, '#2a3a47'); rect(X + 15, Y - 24, 2, 3, '#1b262f');           // sombrero
    rect(X + 10, Y - 15, 12, 11, '#1b262f'); rect(X + 11, Y - 14, 10, 9, brillo); rect(X + 12, Y - 13, 2, 7, '#ffffff');            // farola
    rect(X + 15, Y - 14, 2, 9, 'rgba(27,38,47,.55)'); rect(X + 11, Y - 5, 10, 2, '#2a3a47');
  }
  // asfalto con árido, parches, grietas, alcantarillas y líneas blancas de borde (base: color de la calzada)
  function asfalto(X, Y, x, y, base) {
    if (fuera(X, Y, T, T)) return;
    rect(X, Y, T, T, base);
    for (let i = 0; i < 12; i++) rect(X + (azarC(x, y, i) * 30 | 0), Y + (azarC(y, x, i + 9) * 30 | 0), i % 3 ? 1 : 2, 1, i % 2 ? 'rgba(255,255,255,.11)' : 'rgba(0,0,0,.2)');
    const v = azarC(x, y, 77), arriba = !esCalz(x, y - 1), abajo = !esCalz(x, y + 1), izq = !esCalz(x - 1, y), der = !esCalz(x + 1, y);
    if (v < .05) { rect(X + 5, Y + 9, 17, 11, oscC(base, .08)); rect(X + 5, Y + 9, 17, 1, 'rgba(255,255,255,.06)'); }             // parche
    else if (v < .1) { rect(X + 7, Y + 12, 7, 1, 'rgba(0,0,0,.35)'); rect(X + 13, Y + 13, 6, 1, 'rgba(0,0,0,.35)'); rect(X + 18, Y + 14, 5, 1, 'rgba(0,0,0,.3)'); rect(X + 13, Y + 14, 1, 4, 'rgba(0,0,0,.25)'); }   // grieta
    else if (v < .13 && !arriba && !abajo && !izq && !der) { circ(X + 16, Y + 16, 8, '#3d4545'); circ(X + 16, Y + 16, 6, '#596363'); for (let k = -4; k <= 4; k += 2) rect(X + 11, Y + 16 + k, 10, 1, '#3d4545'); }   // tapa de cámara
    // línea blanca de borde (a 3 px de la solera) y alcantarilla de vez en cuando
    if (arriba) { rect(X, Y + 3, T, 2, '#e9eef0'); if (azarC(x, y, 5) < .12) { rect(X + 8, Y, 16, 6, '#2e3434'); for (let k = 0; k < 4; k++) rect(X + 10 + k * 4, Y + 1, 2, 4, '#7f8c8d'); } }
    if (abajo) { rect(X, Y + T - 5, T, 2, '#e9eef0'); if (azarC(x, y, 6) < .12) { rect(X + 8, Y + T - 6, 16, 6, '#2e3434'); for (let k = 0; k < 4; k++) rect(X + 10 + k * 4, Y + T - 5, 2, 4, '#7f8c8d'); } }
    if (izq) rect(X + 3, Y, 2, T, '#e9eef0');
    if (der) rect(X + T - 5, Y, 2, T, '#e9eef0');
  }
  // paso de cebra: franjas blancas con un poco de desgaste
  function pasoCebra(X, Y, x, y, base, vertical) {
    if (fuera(X, Y, T, T)) return;
    asfaltoBase(X, Y, x, y, base);
    for (let i = 0; i < 4; i++) {
      if (vertical) { rect(X + i * 8 + 1, Y + 2, 5, T - 4, '#f2f4f5'); rect(X + i * 8 + 1, Y + 2, 1, T - 4, '#ffffff'); rect(X + i * 8 + 5, Y + 2, 1, T - 4, '#c9cfd2'); }
      else { rect(X + 2, Y + i * 8 + 1, T - 4, 5, '#f2f4f5'); rect(X + 2, Y + i * 8 + 1, T - 4, 1, '#ffffff'); rect(X + 2, Y + i * 8 + 5, T - 4, 1, '#c9cfd2'); }
    }
    for (let k = 0; k < 3; k++) rect(X + (azarC(x, y, k + 30) * 28 | 0) + 2, Y + (azarC(y, x, k + 40) * 28 | 0) + 2, 1, 1, '#c3c9cd');   // desgaste
  }
  function asfaltoBase(X, Y, x, y, base) { rect(X, Y, T, T, base); for (let i = 0; i < 8; i++) rect(X + (azarC(x, y, i) * 30 | 0), Y + (azarC(y, x, i + 9) * 30 | 0), 1, 1, i % 2 ? 'rgba(255,255,255,.1)' : 'rgba(0,0,0,.2)'); }
  // vereda: baldosas de 16 px con junta y bisel, piedrecitas, solera con relieve donde toca la calzada y baldosa podotáctil junto al cruce
  function vereda(X, Y, x, y, c1, c2) {
    if (fuera(X, Y, T, T)) return;
    rect(X, Y, T, T, (x + y) % 2 ? c1 : c2);
    const J = 'rgba(80,88,96,.3)', B = 'rgba(255,255,255,.45)';
    fS(X, Y, T, 1, J); fS(X, Y, 1, T, J); fS(X, Y + 16, T, 1, J); fS(X + 16, Y, 1, T, J);
    fS(X + 1, Y + 1, 15, 1, B); fS(X + 17, Y + 1, 15, 1, B); fS(X + 1, Y + 17, 15, 1, B); fS(X + 17, Y + 17, 15, 1, B);
    for (let i = 0; i < 6; i++) fS(X + 2 + (azarC(x, y, i + 3) * 28 | 0), Y + 2 + (azarC(y, x, i + 7) * 28 | 0), 1, 1, i % 2 ? 'rgba(0,0,0,.14)' : 'rgba(255,255,255,.5)');
    if (azarC(x, y, 21) < .06) fS(X + 18, Y + 4, 9, 1, 'rgba(0,0,0,.18)');                                                           // trizadura
    const sol = (a, b, w, h, borde) => { fS(a, b, w, h, '#a3a9ae'); borde(); };
    const cerca = (dx, dy) => { const r = MAP[y + dy]; return r && r[x + dx] === '+'; };
    if (esCalz(x, y + 1)) { sol(X, Y + T - 6, T, 6, () => { fS(X, Y + T - 6, T, 2, '#d0d5d8'); fS(X, Y + T - 1, T, 1, '#5f666c'); }); if (cerca(0, 1)) for (let k = 3; k < T; k += 6) { fS(X + k, Y + T - 15, 4, 7, '#f1c40f'); fS(X + k + 1, Y + T - 13, 2, 1, '#c99a06'); fS(X + k + 1, Y + T - 10, 2, 1, '#c99a06'); } }
    if (esCalz(x, y - 1)) { sol(X, Y, T, 6, () => { fS(X, Y + 4, T, 2, '#d0d5d8'); fS(X, Y, T, 1, '#5f666c'); }); if (cerca(0, -1)) for (let k = 3; k < T; k += 6) { fS(X + k, Y + 8, 4, 7, '#f1c40f'); fS(X + k + 1, Y + 10, 2, 1, '#c99a06'); fS(X + k + 1, Y + 13, 2, 1, '#c99a06'); } }
    if (esCalz(x + 1, y)) sol(X + T - 6, Y, 6, T, () => { fS(X + T - 6, Y, 2, T, '#d0d5d8'); fS(X + T - 1, Y, 1, T, '#5f666c'); });
    if (esCalz(x - 1, y)) sol(X, Y, 6, T, () => { fS(X + 4, Y, 2, T, '#d0d5d8'); fS(X, Y, 1, T, '#5f666c'); });
  }
  function banca(X, Y, base) { rect(X, Y, T, T, base); rect(X + 3, Y + 12, 26, 5, '#a0522d'); rect(X + 3, Y + 7, 26, 3, '#8b4513'); rect(X + 5, Y + 17, 3, 8, '#5d3a1a'); rect(X + 24, Y + 17, 3, 8, '#5d3a1a'); }
  function flores(X, Y, x, y) {
    rect(X, Y, T, T, '#6b4226'); rect(X + 1, Y + 1, T - 2, T - 2, '#7d4f2c');
    const col = ['#e74c3c', '#f1c40f', '#ff6fb5', '#9b59b6', '#ffffff'];
    for (let i = 0; i < 5; i++) { const fx = X + 4 + ((i * 7 + x * 5) % 22), fy = Y + 5 + ((i * 11 + y * 3) % 20); rect(fx, fy + 3, 2, 4, '#27ae60'); rect(fx - 1, fy, 4, 4, col[(i + x + y) % 5]); }
  }
  function puertaDoble(X, Y, ancho, madera, vidrio) {           // puerta de dos hojas que ocupa «ancho» px
    r2(X, Y, ancho, T, '#3e2723'); r2(X + 2, Y + 2, ancho - 4, T - 2, madera);
    const h = (ancho - 6) / 2;
    [X + 3, X + 3 + h].forEach(hx => { r2(hx, Y + 4, h - 1, T - 4, madera); r2(hx + 3, Y + 7, h - 7, 10, vidrio); r2(hx + 3, Y + 20, h - 7, 8, 'rgba(0,0,0,.15)'); });
    r2(X + ancho / 2 - 4, Y + 15, 2, 6, '#f1c40f'); r2(X + ancho / 2 + 2, Y + 15, 2, 6, '#f1c40f');
  }

  // adoquines: piedras rectangulares trabadas, con junturas, tonos distintos y solera donde termina el camino
  const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
  function adoquines(X, Y, x, y) {
    rect(X, Y, T, T, '#9e958c');                                                  // junturas
    const TONOS = ['#d7cfc6', '#cfc5bb', '#dcd4cb', '#c8bdb1', '#d3c9bf'];
    for (let f = 0; f < 4; f++) {
      const off = ((y * 4 + f) % 2) ? 8 : 0;
      for (let k = -1; k < 2; k++) {
        const bx = X + k * 16 + off, by = Y + f * 8, w = 15, h = 7;
        const x1 = Math.max(bx, X), x2 = Math.min(bx + w, X + T); if (x2 <= x1) continue;
        const col = TONOS[Math.floor(hash(x * 3 + k + off, y * 4 + f) * TONOS.length)];
        rect(x1, by, x2 - x1, h, col); rect(x1, by, x2 - x1, 1, 'rgba(255,255,255,.35)'); rect(x1, by + h - 1, x2 - x1, 1, 'rgba(0,0,0,.08)');
      }
    }
    if (hash(x, y) > 0.82) { rect(X + 5 + hash(y, x) * 18, Y + 4 + hash(x + 1, y) * 20, 4, 3, '#a9cf6b'); }   // pastito entre las piedras
    if (hash(x + 7, y) > 0.9) { rect(X + 14, Y + 12, 5, 4, '#c0392b'); rect(X + 16, Y + 11, 2, 1, '#6e2c00'); }   // una hoja seca
    const M = MAP;
    const pasto = (xx, yy) => M[yy] && M[yy][xx] !== '0' && !((yy === 0 || yy === M.length - 1) && M[yy][xx] === '.');
    if (pasto(x - 1, y)) { rect(X, Y, 3, T, '#8d8d8d'); rect(X + 3, Y, 1, T, '#b3b3b3'); }      // solera
    if (pasto(x + 1, y)) { rect(X + T - 3, Y, 3, T, '#8d8d8d'); rect(X + T - 4, Y, 1, T, '#b3b3b3'); }
    if (pasto(x, y - 1)) { rect(X, Y, T, 3, '#8d8d8d'); rect(X, Y + 3, T, 1, '#b3b3b3'); }
    if (pasto(x, y + 1)) { rect(X, Y + T - 3, T, 3, '#8d8d8d'); rect(X, Y + T - 4, T, 1, '#b3b3b3'); }
  }
  // bicicletero con dos bicicletas (igual al del campo, antes del laberinto): ocupa 2 casillas
  function bicicletas(X, Y) {
    ctx.fillStyle = '#7f8c8d'; ctx.fillRect(X + 2, Y + 24, 60, 3);
    [[14, '#e74c3c'], [44, '#3498db']].forEach(([bx, c]) => {
      ctx.strokeStyle = '#2c3e50'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X + bx - 7, Y + 20, 6, 0, Math.PI * 2); ctx.arc(X + bx + 9, Y + 20, 6, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(X + bx - 7, Y + 20); ctx.lineTo(X + bx, Y + 12); ctx.lineTo(X + bx + 9, Y + 20); ctx.moveTo(X + bx, Y + 12); ctx.lineTo(X + bx + 6, Y + 11); ctx.stroke();
    });
  }
  // ⛲ pileta redonda de 2 × 2 (X, Y = esquina de arriba a la izquierda), con la estética del juego:
  //    borde de piedra con luz y sombra, agua con profundidad y espuma, columna central y chorro animado
  let PILETA = null;
  function hacerPileta() {
    const w = 64, h = 64, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const g = cv.getContext('2d'), img = g.createImageData(w, h), P = img.data, cx = 32, cy = 34;
    const put = (i, c) => { P[i] = c[0]; P[i + 1] = c[1]; P[i + 2] = c[2]; P[i + 3] = 255; };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4, e = Math.hypot((x + .5 - cx) / 29, (y + .5 - cy) / 25), a = Math.hypot((x + .5 - cx) / 23, (y + .5 - cy) / 19);
      if (e > 1) { if (Math.hypot((x + .5 - cx - 2) / 29, (y + .5 - cy - 3) / 25) <= 1.02) { P[i] = 26; P[i + 1] = 16; P[i + 2] = 48; P[i + 3] = 70; } continue; }   // sombra
      if (e > .955) { put(i, [58, 48, 66]); continue; }                                            // contorno
      if (a > 1) {                                                                                 // borde de piedra
        const arriba = y < cy - 6 * (1 - Math.abs(x - cx) / 30), piedra = Math.floor((Math.atan2(y - cy, x - cx) + Math.PI) / (Math.PI * 2) * 18);
        let c = piedra % 2 ? [200, 196, 206] : [184, 180, 192];
        if (a < 1.08) c = [130, 124, 140]; else if (arriba) c = c.map(v => Math.min(255, v + 24)); else if (e > .9) c = c.map(v => v * .78);
        if (Math.abs(((Math.atan2(y - cy, x - cx) + Math.PI) / (Math.PI * 2) * 18) % 1 - .5) > .46) c = c.map(v => v * .8);
        put(i, c); continue;
      }
      if (a > .9) { put(i, [216, 246, 255]); continue; }                                           // espuma
      const z = (1 - a) * 4.2; let b = Math.min(3, Math.floor(z)); if (b < 3 && z - b > .75 && ((x + y) & 1)) b++;
      put(i, [[143, 214, 240], [95, 186, 228], [62, 152, 214], [44, 124, 194]][b]);
    }
    g.putImageData(img, 0, 0);
    // columna central con tazón
    g.fillStyle = '#3a3042'; g.fillRect(28, 14, 8, 22); g.fillStyle = '#cfd3dc'; g.fillRect(29, 15, 6, 20); g.fillStyle = '#eef0f5'; g.fillRect(29, 15, 2, 20); g.fillStyle = '#9aa0ad'; g.fillRect(33, 15, 2, 20);
    g.fillStyle = '#3a3042'; g.fillRect(22, 12, 20, 6); g.fillStyle = '#d9dde5'; g.fillRect(23, 13, 18, 4); g.fillStyle = '#7fd0f0'; g.fillRect(25, 13, 14, 2);
    return cv;
  }
  function pileta(X, Y, base) {
    if (!PILETA) PILETA = hacerPileta();
    ctx.drawImage(PILETA, X, Y - 2);
    const f = frame, cx = X + T;
    // chorro que sube y cae en arco, con gotas y ondas
    const alto = 12 + ((f >> 3) % 3);
    rect(cx - 1, Y + 10 - alto, 2, alto, '#e6f8ff'); rect(cx, Y + 10 - alto, 1, alto, '#ffffff');
    for (let k = 0; k < 6; k++) {
      const u = ((f / 24) + k / 6) % 1, lado = k % 2 ? 1 : -1, gx = cx + lado * u * 12, gy = Y + 10 - alto + (u * u * 26) - u * 6;
      rect(Math.round(gx), Math.round(gy), 2, 2, 'rgba(225,248,255,' + (1 - u * .6).toFixed(2) + ')');
    }
    const o = (f % 60) / 60;
    ctx.strokeStyle = 'rgba(235,252,255,' + (0.6 * (1 - o)).toFixed(2) + ')'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(cx, Y + T + 4, 12 + o * 8, 5 + o * 4, 0, 0, Math.PI * 2); ctx.stroke();
    if ((f >> 4) % 3 === 0) rect(cx + 9, Y + T + 8, 4, 1, 'rgba(240,252,255,.9)');
  }
  // --- patio: fachada de abajo con Psicología, la entrada grande y Psicopedagogía ---
  function letreroSala(t, cx, y, fondo) { texto(t, cx, y, '#fff', 'bold 7px Courier New', fondo); }
  function patio() {
    const Y = PY * T, X1 = FAC1 * T, X2 = (FAC2 + 1) * T;
    rect(X1, Y, X2 - X1, T, '#d4b483');                                           // muro de la fachada
    for (let i = 0; i < 4; i++) for (let bx = X1 + (i % 2 ? 8 : 0); bx < X2; bx += 16) rect(bx, Y + i * 8, 15, 7, i % 2 ? '#dcc092' : '#cfae7b');
    rect(X1, Y, X2 - X1, 4, '#8e6b3e'); rect(X1 - 4, Y, 4, T, '#8e6b3e'); rect(X2, Y, 4, T, '#8e6b3e');
    for (let x = FAC1; x <= FAC2; x++) {                                          // ventanas entre las puertas
      if (x === 10 || x === 19 || x === PX1 || x === PX2 || x === 9 || x === 11 || x === 18 || x === 20 || x === 13 || x === 16) continue;
      rect(x * T + 7, Y + 8, 18, 15, '#f8f9f9'); rect(x * T + 9, Y + 10, 14, 11, '#aed6f1'); rect(x * T + 15, Y + 10, 2, 11, '#f8f9f9');
    }
    [[10, 'PSICOLOGÍA', '#2e86c1'], [19, 'PSICOPEDAGOGÍA', '#8e44ad']].forEach(([x, t, col]) => {   // puertas de las salas
      const X = x * T;
      rect(X - 3, Y + 2, T + 6, T - 2, '#6e4b2a'); rect(X + 2, Y + 6, T - 4, T - 6, '#a9743c'); rect(X + 5, Y + 9, T - 10, 9, '#d6eaf8'); rect(X + T - 9, Y + 20, 3, 4, '#ffd700');
      rect(X - 6, Y + 2, T + 12, 3, col);
      letreroSala(t, X + T / 2, Y - 7, col);
    });
    // entrada grande (2 hojas) con alero y letrero
    const X = PX1 * T;
    rect(X - 8, Y, 2 * T + 16, T, '#5b2c6f');
    puertaDoble(X - 2, Y + 3, 2 * T + 4, '#8d5524', '#bfe9ff');
    rect(X - 12, Y - 4, 2 * T + 24, 6, '#7b241c'); rect(X - 12, Y + 1, 2 * T + 24, 2, '#a93226');
    letreroSala('🏫 RECEPCIÓN · SALIDA', X + T, Y - 12, '#5b2c6f');
  }
  // --- recepción ---
  function recepcion() {
    const fl = MAPS[REC].fl;
    const rv = window.rangoVista ? window.rangoVista() : { x0: 0, x1: MAP[0].length, y0: 0, y1: MAP.length };   // ⚡ solo lo que se ve
    for (let y = rv.y0; y < rv.y1; y++) for (let x = rv.x0; x < rv.x1; x++) {
      const c = MAP[y][x], X = x * T, Y = y * T, piso = (x + y) % 2 ? fl[0] : fl[1];
      if (c === 'm') {                                         // mesón
        rect(X, Y, T, T, piso); rect(X, Y + 6, T, 22, '#6e2c00'); rect(X, Y + 4, T, 6, '#a04000'); rect(X + 2, Y + 12, T - 4, 14, '#873600');
        if (x === 8) { rect(X + 6, Y - 4, 20, 9, '#2c3e50'); rect(X + 8, Y - 3, 16, 6, '#5dade2'); }   // computador
        if (x === 6) { rect(X + 8, Y, 6, 6, '#f1c40f'); rect(X + 10, Y - 2, 2, 2, '#f1c40f'); }       // timbre
        if (x === 10) { rect(X + 6, Y - 1, 14, 6, '#ecf0f1'); rect(X + 8, Y, 10, 1, '#7f8c8d'); rect(X + 8, Y + 2, 10, 1, '#7f8c8d'); }   // libro de visitas
      } else if (c === 'k') {                                  // sillas de espera
        rect(X, Y, T, T, piso); rect(X + 3, Y + 8, 26, 16, '#2e86c1'); rect(X + 3, Y + 4, 26, 6, '#1b4f72'); rect(X + 5, Y + 24, 3, 6, '#555'); rect(X + 24, Y + 24, 3, 6, '#555');
      } else if (c === 't') {                                  // mesita con revistas
        rect(X, Y, T, T, piso); rect(X + 6, Y + 10, 20, 10, '#a04000'); rect(X + 8, Y + 8, 8, 3, '#e74c3c'); rect(X + 17, Y + 9, 7, 2, '#3498db'); rect(X + 9, Y + 20, 3, 8, '#6e2c00'); rect(X + 20, Y + 20, 3, 8, '#6e2c00');
      } else if (c === 'q') {                                  // planta
        rect(X, Y, T, T, piso); rect(X + 10, Y + 20, 12, 10, '#a04000'); rect(X + 6, Y + 6, 20, 15, '#27ae60'); rect(X + 11, Y + 2, 10, 8, '#2ecc71');
      } else if (c === ':') {                                  // alfombra de bienvenida
        rect(X, Y, T, T, '#922b21'); rect(X + 2, Y + 2, T - 4, T - 4, '#b03a2e');
      }
    }
    ctx.save(); ctx.translate(4 * T, 0);   // la sala se ensanchó 4 casillas por lado: letreros y muro al centro
    texto('BIENVENIDOS', 8 * T, 9 * T, '#fdebd0', 'bold 8px Courier New');
    // muro de arriba
    const W = 0;
    rect(2 * T, W + 4, 26, 22, '#fdfefe'); rect(2 * T + 4, W + 7, 18, 16, '#1f618d'); rect(2 * T + 10, W + 9, 6, 10, '#f5c542'); rect(2 * T + 8, W + 12, 10, 3, '#f5c542');   // escudo
    rect(10 * T + 6, W + 5, 20, 20, '#fdfefe'); ctx.strokeStyle = '#2c3e50'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(10 * T + 16, W + 15, 9, 0, Math.PI * 2); ctx.stroke();   // reloj
    const a = frame / 60; ctx.beginPath(); ctx.moveTo(10 * T + 16, W + 15); ctx.lineTo(10 * T + 16 + Math.sin(a) * 6, W + 15 - Math.cos(a) * 6); ctx.stroke();
    rect(12 * T, W + 4, 2 * T + 8, 22, '#d5a253'); rect(12 * T + 3, W + 7, 2 * T + 2, 16, '#f5e6c8');           // diario mural
    [[12 * T + 6, '#f1948a'], [12 * T + 22, '#85c1e9'], [12 * T + 40, '#f9e79f'], [12 * T + 54, '#abebc6']].forEach(([x, c], i) => rect(x, W + 9 + (i % 2) * 3, 10, 9, c));
    puertaDoble(7 * T, 0, 2 * T, '#5d6d7e', '#d6eaf8'); texto('↑ SALIDA', 8 * T, 4, '#fff', 'bold 7px Courier New', '#1e8449');
    puertaDoble(7 * T, 10 * T, 2 * T, '#8d5524', '#bfe9ff'); texto('↓ PATIO', 8 * T, 10 * T + 4, '#fff', 'bold 7px Courier New', '#7b4a8c');
    texto('🛎️ RECEPCIÓN', 4 * T + 16, 2 * T - 26, '#fff', 'bold 9px Courier New', '#7b4a8c');
    ctx.restore();
  }
  // --- antejardín ---
  function antejardin() {
    const fl = MAPS[ANT].fl;
    const rv = window.rangoVista ? window.rangoVista() : { x0: 0, x1: MAP[0].length, y0: 0, y1: MAP.length };   // ⚡ solo lo que se ve
    for (let y = rv.y0; y < rv.y1; y++) for (let x = rv.x0; x < rv.x1; x++) {
      const c = MAP[y][x], X = x * T, Y = y * T, pasto = (x + y) % 2 ? fl[0] : fl[1];
      if (c === '0') adoquines(X, Y, x, y);
      else if (c === 'n') { rect(X, Y, T, T, pasto); rect(X, Y + 8, T, 3, '#2c3e50'); rect(X, Y + 22, T, 3, '#2c3e50'); for (let i = 0; i < 4; i++) { rect(X + i * 8 + 3, Y + 2, 3, T - 4, '#34495e'); rect(X + i * 8 + 3, Y, 3, 3, '#f5c542'); } }
      else if (c === 'T') arbol(X, Y, pasto);
      else if (c === '9') flores(X, Y, x, y);
      else if (c === 'b') banca(X, Y, pasto);
      else if (c === 'l') { rect(X, Y, T, T, pasto); farol(X, Y); }
      else if (c === 'z') { rect(X, Y, T, T, pasto); if (x === 17) bicicletas(X, Y); }
      else if (c === 'x') {                                    // bandera de Chile que flamea
        rect(X, Y, T, T, '#d7ccc8'); rect(X + 6, Y - 22, 2, 52, '#bdc3c7'); rect(X + 3, Y + 27, 8, 4, '#7f8c8d');
        const o = Math.round(Math.sin(frame / 10) * 1.5);
        rect(X + 8, Y - 20 + o, 9, 6, '#0039a6'); rect(X + 17, Y - 20 + o, 15, 6, '#fff'); rect(X + 8, Y - 14 + o, 24, 6, '#d52b1e'); rect(X + 11, Y - 18 + o, 3, 3, '#fff');
      } else if (c === 'w') {                                  // pileta
        rect(X, Y, T, T, pasto);

      } else if (c === 'y' && x === 14) {                      // letrero de piedra del colegio
        rect(X, Y, 3 * T, T, pasto); rect(X + 2, Y + 6, 3 * T - 4, 22, '#7f8c8d'); rect(X + 4, Y + 8, 3 * T - 8, 18, '#5b2c6f');
        texto('COLEGIO ISABEL', X + 1.5 * T, Y + 13, '#f5c542', 'bold 8px Courier New'); texto('LA CATÓLICA', X + 1.5 * T, Y + 21, '#f5c542', 'bold 8px Courier New');
      } else if (c === '#') {                                  // fachada del colegio
        rect(X, Y, T, T, '#b9770e'); for (let i = 0; i < 4; i++) rect(X + (i % 2 ? 16 : 0), Y + i * 8, 15, 7, '#ca8a2a');
        if (x % 3 === 1) { rect(X + 6, Y + 6, 20, 16, '#f5f5f5'); rect(X + 8, Y + 8, 16, 12, '#85c1e9'); rect(X + 15, Y + 8, 2, 12, '#f5f5f5'); }
      }
    }
    pileta(5 * T, 4 * T);
    // portón (arriba)
    const G = 11 * T;
    rect(G - 8, 0, 8, T, '#7f8c8d'); rect(2 * T + G, 0, 8, T, '#7f8c8d'); rect(G - 9, 0, 10, 4, '#f5c542'); rect(2 * T + G - 1, 0, 10, 4, '#f5c542');
    rect(G, 4, 2 * T, 3, '#1c2833'); rect(G, 24, 2 * T, 3, '#1c2833');
    for (let i = 0; i < 8; i++) rect(G + 3 + i * 8, 2, 3, T - 2, i === 3 || i === 4 ? '#5b2c6f' : '#1c2833');
    texto('PORTÓN · CALLE ↑', G + T, 15, '#fff', 'bold 7px Courier New', 'rgba(28,40,51,.85)');
    // puerta de la fachada (abajo)
    puertaDoble(11 * T, 13 * T, 2 * T, '#5d6d7e', '#d6eaf8');
    texto('↓ RECEPCIÓN', 12 * T, 13 * T + 4, '#fff', 'bold 7px Courier New', '#5b2c6f');
  }
  // --- la calle ---
  const autos = [
    { carril: 11, dir: 1, vel: 1.3, x0: 200, color: '#2980b9' }, { carril: 11, dir: 1, vel: 1.3, x0: 860, color: '#f1c40f' }
  ];
  // 🚗 auto de costado (52 px): carrocería con brillo, cabina con vidrios y reflejo, puertas, manillas, parachoques, focos y llantas
  function auto(x, y, dir, color) {
    const L = 52, m = (o, w) => dir > 0 ? x + o : x + L - o - w;           // o: desde la parte de atrás (el frente mira hacia dir)
    const claro = luzC(color, .3), oscuro = oscC(color, .28), vidrio = '#9fc9e8';
    rect(x + 3, y + 26, L - 6, 3, 'rgba(0,0,0,.3)');                                                  // sombra
    rect(m(1, 50), y + 10, 50, 12, color); rect(m(0, 52), y + 12, 52, 8, color);                      // carrocería
    rect(m(1, 50), y + 19, 50, 3, oscuro); rect(m(2, 46), y + 10, 46, 1, claro); rect(m(3, 44), y + 14, 44, 1, 'rgba(255,255,255,.22)');
    rect(m(12, 27), y + 2, 27, 9, color); rect(m(14, 23), y + 1, 23, 2, color); rect(m(15, 20), y + 1, 20, 1, claro);   // cabina y techo
    rect(m(14, 11), y + 3, 11, 7, vidrio); rect(m(27, 11), y + 3, 11, 7, vidrio);                      // vidrios
    rect(m(25, 2), y + 3, 2, 8, oscuro); rect(m(15, 3), y + 4, 3, 2, '#e8f4fd'); rect(m(28, 3), y + 4, 3, 2, '#e8f4fd');   // pilar y reflejos
    rect(m(37, 2), y + 3, 2, 8, oscuro);                                                               // parabrisas inclinado
    rect(m(26, 1), y + 11, 1, 9, oscuro); rect(m(13, 1), y + 11, 1, 9, oscuro);                        // líneas de puertas
    rect(m(18, 4), y + 13, 4, 1, '#e5e8e8'); rect(m(30, 4), y + 13, 4, 1, '#e5e8e8');                 // manillas
    rect(m(38, 3), y + 8, 3, 2, oscuro);                                                               // espejo
    rect(m(49, 3), y + 15, 3, 5, '#cfd6db'); rect(m(0, 3), y + 15, 3, 5, '#cfd6db');                  // parachoques
    rect(m(48, 4), y + 12, 4, 3, '#fff7a8'); rect(m(50, 2), y + 12, 2, 3, '#ffffff');                 // foco delantero
    rect(m(0, 3), y + 12, 3, 3, '#e74c3c');                                                             // luz trasera
    [12, 40].forEach(o => {                                                                             // ruedas con tapabarro y llanta
      const cx = (dir > 0 ? x + o : x + L - o);
      rect(cx - 8, y + 16, 16, 3, '#1c2833');
      circ(cx, y + 22, 6.5, '#17202a'); circ(cx, y + 22, 3.5, '#bdc3c7'); circ(cx, y + 22, 1.5, '#5d6d7e');
    });
    if (color === '#f1c40f') { rect(m(21, 9), y - 2, 9, 3, '#2c3e50'); rect(m(22, 7), y - 1, 7, 1, '#f9e79f'); }   // taxi: letrero en el techo
  }
  // ----- 🦓 PASO DE CEBRA: los vehículos se detienen mientras cruzas -----
  // Cada vehículo tiene su propio avance (tr): si alguien está en el paso de cebra (x 19-20, filas 8 a 12) y el vehículo
  // viene llegando, se detiene antes de las franjas; los que vienen atrás hacen fila. Cuando sales del cruce, siguen.
  const tr = { d: autos.map(() => 0), d210: 0, f506: 0, ult: -1, avisado: 0 };
  const CEBRA_X1 = 19 * T, CEBRA_X2 = 21 * T;
  function peatonEnCebra() {
    const en = (x, y) => x >= 19 && x <= 20 && y >= 8 && y <= 12;
    return cur === CALLE && (en(p.x, p.y) || en(Math.round(p.px / T), Math.round(p.py / T)));
  }
  // ¿este vehículo tiene que frenar? (por el cruce o por el de adelante, en el mismo sentido)
  function debeFrenar(v, lista, cebra) {
    const frente = v.dir > 0 ? v.x + v.w : v.x;
    if (cebra && (v.dir > 0 ? frente >= CEBRA_X1 - 60 && frente <= CEBRA_X1 - 4 : frente <= CEBRA_X2 + 60 && frente >= CEBRA_X2 + 2)) return 'cebra';
    for (const o of lista) {
      if (o === v || o.dir !== v.dir || !o.parado) continue;
      const gap = v.dir > 0 ? o.x - (v.x + v.w) : v.x - (o.x + o.w);
      if (gap > -6 && gap < 16) return 'fila';
    }
    return '';
  }
  // ----- 🚗💥 ATROPELLOS: si un auto o bus te golpea, sales rebotando a la vereda y pierdes 5 💎 y 3 📝 -----
  // En el paso de cebra 🦓 los vehículos te respetan (no te golpean). Después de un golpe tienes unos segundos de respiro.
  let choque = null, respiro = 0;                             // choque: { t0, x0, y0, x1, y1, ix, iy } mientras rebotas
  const esProfeExt = () => sessionStorage.getItem('rol') === 'profesor';
  function libreVereda(x, y) { const r = MAP[y]; return r && (r[x] === '=' || r[x] === '.') && !solid(x, y); }
  function chequearChoque(veh) {
    if (choque || talking || uiLock || frame < respiro || cur !== CALLE) return;
    if (MAP[p.y] && MAP[p.y][p.x] === '+' && (!p.moving || (MAP[Math.round(p.py / T)] || '')[Math.round(p.px / T)] === '+')) return;   // 🦓 paso de cebra: a salvo
    const px1 = p.px + 9, px2 = p.px + 23, py1 = p.py + 14, py2 = p.py + 30;
    const v = veh.find(c => px2 > c.x && px1 < c.x + c.w && py2 > c.y && py1 < c.y + c.h);
    if (!v) return;
    // ¿hacia qué vereda sale volando? (la más cercana, lejos del vehículo) y un poco hacia donde iba el vehículo
    const arriba = p.py + 22 < v.y + v.h / 2, filaV = arriba ? 7 : 13;
    let tx = null, ty = null;
    for (let d = 0; d <= 8 && tx === null; d++) for (const dx of [2 * v.dir + d, 2 * v.dir - d, d, -d]) {
      const x = p.x + dx; if (x < 1 || x >= MAP[0].length - 1) continue;
      for (const y of [filaV, arriba ? filaV - 1 : filaV + 1]) if (libreVereda(x, y)) { tx = x; ty = y; break; }
      if (tx !== null) break;
    }
    if (tx === null) { tx = p.x; ty = filaV; }
    choque = { t0: frame, x0: p.px, y0: p.py, x1: tx * T, y1: ty * T, ix: p.px + 16, iy: p.py + 20, que: v.que };
    locked = true; p.moving = false; p.x = tx; p.y = ty; p.dir = arriba ? 'down' : 'up';
    try { Object.keys(keys).forEach(k => keys[k] = false); } catch (e) {}
    try { if (window.SND) { SND.play('wrong'); setTimeout(() => SND.play('door'), 60); } } catch (e) {}
    const cv = document.getElementById('c');                   // la pantalla se sacude
    if (cv && cv.animate) cv.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(-7px,4px)' }, { transform: 'translate(6px,-5px)' }, { transform: 'translate(-4px,3px)' }, { transform: 'translate(3px,-2px)' }, { transform: 'translate(0,0)' }], { duration: 380 });
    if (esProfeExt()) { setTimeout(() => toast('💥 ¡Te golpeó ' + v.que + '! Cruza por el paso de cebra 🦓 (a los estudiantes les cuesta 5 💎 y 3 📝)'), 200); return; }
    fetch('/api/game/atropello', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId: localStorage.getItem('rpgUserId') || '' }) })
      .then(r => r.json()).then(d => {
        if (!d || !d.ok) return;
        if (d.player && typeof me !== 'undefined') { me = d.player; if (typeof drawHud === 'function') drawHud(); }
        const perdio = [d.diamantes ? '−' + d.diamantes + ' 💎' : '', d.positivas ? '−' + d.positivas + ' 📝' : ''].filter(Boolean).join(' ');
        toast('💥 ¡Te atropelló ' + v.que + '! ' + (perdio || '(no tenías 💎 ni 📝 para perder)') + ' · Cruza siempre por el paso de cebra 🦓');
      }).catch(() => {});
  }
  function dibujarChoque() {
    if (!choque) return;
    const k = Math.min(1, (frame - choque.t0) / 34), e = 1 - Math.pow(1 - k, 2);
    if (k < 1) {                                               // vuela en arco hacia la vereda
      p.px = choque.x0 + (choque.x1 - choque.x0) * e;
      p.py = choque.y0 + (choque.y1 - choque.y0) * e - Math.sin(Math.PI * k) * 26;
    }
    const f = frame - choque.t0;
    if (f < 22) {                                              // 💥 donde fue el golpe
      const r = 6 + f * 1.6, a = 1 - f / 22;
      ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#ffd84a'; ctx.beginPath();
      for (let i = 0; i < 16; i++) { const ang = i / 16 * Math.PI * 2, rr = i % 2 ? r * 0.5 : r; ctx.lineTo(choque.ix + Math.cos(ang) * rr, choque.iy + Math.sin(ang) * rr); }
      ctx.closePath(); ctx.fill(); ctx.fillStyle = '#e74c3c'; ctx.beginPath(); ctx.arc(choque.ix, choque.iy, r * 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3;
      ctx.strokeText('¡PUM!', choque.ix, choque.iy - r - 4); ctx.fillText('¡PUM!', choque.ix, choque.iy - r - 4); ctx.restore();
    }
    if (f < 110) {                                             // 💫 estrellitas mareado
      const cx = p.px + 16, cy = p.py - 4;
      for (let i = 0; i < 3; i++) { const ang = f / 8 + i * 2.1; rect(cx + Math.cos(ang) * 11 - 1, cy + Math.sin(ang) * 3 - 1, 3, 3, i === 1 ? '#fff' : '#ffd84a'); }
    }
    if (k >= 1 && locked && f >= 34) {                         // aterrizó: vuelve a moverse
      p.px = choque.x1; p.py = choque.y1; locked = false; respiro = frame + 150;
    }
    if (f >= 110) choque = null;
  }
  setInterval(() => { if (choque && cur !== CALLE) { choque = null; locked = false; } }, 500);   // por si cambia de mapa a medio rebote
  // ----- 🚌 buses rojos y paradero -----
  // 🚌 bus de 112 px (dir -1: va a la izquierda, con el frente a la izquierda): techo con aire acondicionado, ventanas
  // polarizadas con pasajeros, letrero luminoso, puertas (abiertas en el paradero), franjas, focos y ruedas con llanta
  function bus(x, y, dir, abierta, ruta) {
    const L = 112, m = (o, w) => dir < 0 ? x + o : x + L - o - w;          // o: desde el frente
    const ROJO = '#d62828', ROJO2 = '#a4161a', ROJO3 = '#ef5350';
    rect(x + 4, y + 41, L - 8, 4, 'rgba(0,0,0,.28)');                                                 // sombra
    rect(x + 2, y + 4, L - 4, 35, ROJO); rect(x, y + 6, L, 31, ROJO);                                   // carrocería (esquinas redondeadas)
    rect(x + 3, y + 2, L - 6, 3, ROJO3); rect(x + 5, y + 1, L - 10, 1, '#f28b82');                    // techo
    rect(m(38, 30), y - 2, 30, 4, '#cfd6db'); rect(m(38, 30), y - 2, 30, 1, '#eef1f3');               // aire acondicionado
    rect(x, y + 33, L, 5, ROJO2);                                                                       // faldón
    rect(x, y + 28, L, 3, '#fdfefe'); rect(x, y + 31, L, 1, '#f1c40f');                                // franjas
    // parabrisas y letrero luminoso
    rect(m(1, 15), y + 9, 15, 18, '#1d3557'); rect(m(2, 13), y + 10, 13, 16, '#9fd3f2'); rect(m(3, 3), y + 11, 3, 9, '#e8f6ff');
    rect(m(1, 40), y + 3, 40, 6, '#111'); ctx.save(); ctx.font = 'bold 6px Courier New'; ctx.fillStyle = '#ffb000'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(ruta + (ruta === '506' ? ' VILLA' : ' CENTRO'), m(1, 40) + 20, y + 6.5); ctx.restore();
    // franja de ventanas polarizadas con pasajeros
    rect(m(34, 76), y + 10, 76, 15, '#1d3557');
    for (let i = 0; i < 6; i++) {
      const wx = m(36 + i * 12, 10);
      rect(wx, y + 11, 10, 13, '#5f8fb4'); rect(wx + (dir < 0 ? 1 : 7), y + 12, 2, 5, 'rgba(255,255,255,.55)');
      if (azarC(i, ruta.length, 3) < .6) { const pc = ['#f5cba7', '#e0ac69', '#c68642', '#8d5524'][i % 4]; rect(wx + 3, y + 15, 5, 5, pc); rect(wx + 3, y + 14, 5, 2, ['#2c1b0e', '#4a2c17', '#e4c59e', '#1c1c1c'][(i + 1) % 4]); rect(wx + 2, y + 20, 7, 4, ['#3498db', '#e67e22', '#27ae60', '#8e44ad'][i % 4]); }
    }
    [[20, 12], [72, 12]].forEach(([o, w]) => {                                                         // puertas
      const dx = m(o, w);
      rect(dx - 1, y + 13, w + 2, 25, '#7b1113');
      rect(dx, y + 14, w, 23, abierta ? '#17202a' : '#a9d6f5'); rect(dx + w / 2 - 0.5, y + 14, 1, 23, abierta ? '#17202a' : '#5d6d7e');
      if (!abierta) { rect(dx + 1, y + 15, 2, 8, 'rgba(255,255,255,.6)'); rect(dx + w / 2 + 1, y + 15, 2, 8, 'rgba(255,255,255,.6)'); }
      if (abierta) { rect(dx, y + 35, w, 2, '#f1c40f'); rect(dx + 2, y + 16, 1, 18, '#bdc3c7'); }
    });
    texto(ruta, m(92, 16) + 8, y + 22, '#fff', 'bold 8px Courier New', ROJO2);                          // número atrás
    rect(m(-4, 4), y + 10, 4, 9, '#17202a'); rect(m(-2, 2), y + 9, 2, 2, '#17202a');                    // espejo
    rect(m(0, 4), y + 28, 4, 5, '#fff7a8'); rect(m(0, 2), y + 29, 2, 3, '#ffffff');                    // focos
    rect(m(L - 3, 3), y + 26, 3, 7, '#e74c3c'); rect(m(L - 3, 3), y + 26, 3, 2, '#ff8a80');            // luces traseras
    [[22], [86]].forEach(([o]) => {                                                                     // ruedas
      const cx = m(o, 14) + 7;
      ctx.fillStyle = '#5c0b0d'; ctx.beginPath(); ctx.arc(cx, y + 38, 10, Math.PI, 0); ctx.fill();
      circ(cx, y + 40, 7.5, '#17202a'); circ(cx, y + 40, 4, '#c3c9cd'); circ(cx, y + 40, 1.8, '#5d6d7e');
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + frame / 8 * (dir > 0 ? 1 : -1); rect(cx + Math.cos(a) * 3 - 0.5, y + 40 + Math.sin(a) * 3 - 0.5, 1, 1, '#7f8c8d'); }
    });
  }
  const BUS = { v: 1.8, espera: 200, pausa: 260 };
  function busParadero(f0) {                                  // posición del bus 506 según SU reloj (tr.f506): llega, se detiene, sigue
    const inicio = CW * T + 40, parada = 21 * T + 4, fin = -170;
    const d1 = Math.round((inicio - parada) / BUS.v), d2 = Math.round((parada - fin) / BUS.v), per = d1 + BUS.espera + d2 + BUS.pausa;
    const f = (f0 === undefined ? tr.f506 : f0) % per;
    if (f < d1) return { x: inicio - BUS.v * f, estado: 'llegando', faltan: (d1 - f) / 60 };
    if (f < d1 + BUS.espera) return { x: parada, estado: 'detenido', faltan: 0 };
    if (f < d1 + BUS.espera + d2) return { x: parada - BUS.v * (f - d1 - BUS.espera), estado: 'saliendo', faltan: (per - f + d1) / 60 };
    return { x: null, estado: 'esperando', faltan: (per - f + d1) / 60 };
  }
  // 🚏 paradero moderno: techo con canaleta, estructura metálica, vidrios con reflejo, aviso iluminado, mapa de recorridos,
  // banca de listones, pantalla de llegada, señal de parada con los recorridos y basurero
  function paradero(X, Y, b) {
    const W = 3 * T;
    { const g = sueloC(); g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(X + 2, Y + 24, W - 2, 6); }
    // vidrio de atrás con reflejos y montantes
    rect(X + 4, Y - 8, W - 8, 28, 'rgba(174,214,241,.42)');
    for (let k = 0; k < 3; k++) { const rx = X + 12 + k * 30; rect(rx, Y - 6, 2, 24, 'rgba(255,255,255,.45)'); rect(rx + 4, Y - 6, 1, 24, 'rgba(255,255,255,.3)'); }
    for (let i = 1; i < 3; i++) rect(X + i * T, Y - 8, 2, 28, '#4a5a68');
    rect(X + 4, Y - 8, W - 8, 2, '#4a5a68'); rect(X + 4, Y + 18, W - 8, 2, '#4a5a68');
    // mapa de recorridos (izquierda) y aviso iluminado (derecha)
    rect(X + 7, Y - 5, 18, 16, '#fdfefe'); rect(X + 9, Y - 3, 14, 1, '#c0392b'); rect(X + 9, Y, 14, 1, '#2471a3'); rect(X + 9, Y + 3, 10, 1, '#27ae60'); rect(X + 15, Y - 4, 1, 12, '#c0392b'); circ(X + 15, Y + 1, 1.5, '#f1c40f');
    rect(W - 27 + X, Y - 6, 20, 24, '#e8f6f3'); rect(W - 25 + X, Y - 4, 16, 20, '#fff4d6');
    rect(W - 25 + X, Y - 4, 16, 10, '#7fd3f7'); rect(W - 25 + X, Y + 2, 16, 4, '#58d68d'); circ(W - 13 + X, Y - 1, 2, '#f9e79f');
    rect(W - 24 + X, Y + 8, 14, 2, '#5b2c6f'); rect(W - 24 + X, Y + 11, 9, 2, '#5b2c6f');
    // banca de listones de madera
    rect(X + 10, Y + 11, 2 * T + 4, 2, '#8d5a2b'); rect(X + 10, Y + 14, 2 * T + 4, 3, '#a9743c'); rect(X + 10, Y + 14, 2 * T + 4, 1, '#c99a5c');
    rect(X + 14, Y + 17, 3, 8, '#4a5a68'); rect(X + 2 * T + 8, Y + 17, 3, 8, '#4a5a68'); rect(X + 40, Y + 17, 3, 8, '#4a5a68');
    // pilares y techo
    rect(X + 2, Y - 14, 4, 42, '#34495e'); rect(X + 2, Y - 14, 1, 42, '#5d7790');
    rect(X + W - 6, Y - 14, 4, 42, '#34495e'); rect(X + W - 6, Y - 14, 1, 42, '#5d7790');
    rect(X - 3, Y - 20, W + 6, 8, '#c0392b'); rect(X - 3, Y - 20, W + 6, 2, '#e74c3c'); rect(X - 3, Y - 13, W + 6, 1, '#fdfefe');
    rect(X - 3, Y - 12, W + 6, 2, '#7b241c'); rect(X - 1, Y - 10, W + 2, 1, 'rgba(0,0,0,.25)');
    rect(X + 12, Y - 9, 48, 8, '#111'); rect(X + 12, Y - 9, 48, 1, '#3d3d46');                         // pantalla de llegada
    const msg = b.estado === 'detenido' ? '506 · AQUÍ' : b.faltan < 4 ? '506 · LLEGA' : '506 · ' + Math.ceil(b.faltan) + ' s';
    ctx.save(); ctx.font = 'bold 6px Courier New'; ctx.fillStyle = (frame >> 4) % 2 || b.estado !== 'detenido' ? '#ffb000' : '#ffd966'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(msg, X + 36, Y - 4.5); ctx.restore();
    // señal de parada con los recorridos
    rect(X - 11, Y - 24, 3, 52, '#566573'); rect(X - 11, Y - 24, 1, 52, '#85929e'); rect(X - 14, Y + 26, 9, 3, '#34495e');
    circ(X - 10, Y - 30, 9, '#a93226'); circ(X - 10, Y - 30, 7, '#ffffff');
    texto('🚌', X - 10, Y - 30, '#111', '8px sans-serif');
    rect(X - 22, Y - 19, 24, 11, '#fdfefe'); rect(X - 22, Y - 19, 24, 2, '#c0392b'); texto('506·210', X - 10, Y - 12, '#c0392b', 'bold 5px Courier New');
    // basurero
    rect(X + W + 3, Y + 10, 10, 15, '#1e8449'); rect(X + W + 2, Y + 8, 12, 3, '#145a32'); rect(X + W + 5, Y + 13, 6, 1, '#82e0aa'); rect(X + W + 4, Y + 25, 8, 2, 'rgba(0,0,0,.2)');
  }
  // los faroles de la calle se dibujan al final de todo (después del IIM, el Banco y los demás edificios de otros archivos),
  // para que la farola, que sube sobre la fachada, no quede tapada
  let farolesPend = [];
  addEventListener('load', () => {
    const prev = dibujarLlaves;
    dibujarLlaves = function () { prev.apply(this, arguments); if (cur === CALLE && farolesPend.length) { const l = farolesPend; farolesPend = []; l.forEach(([X, Y]) => farol(X, Y)); } };
  });
  function calle() {
    const faroles = farolesPend = [];
    const rv = window.rangoVista ? window.rangoVista() : { x0: 0, x1: MAP[0].length, y0: 0, y1: MAP.length };   // ⚡ solo lo que se ve
    for (let y = rv.y0; y < rv.y1; y++) for (let x = rv.x0; x < rv.x1; x++) {
      const c = MAP[y][x], X = x * T, Y = y * T;
      if (c === ',') {
        asfalto(X, Y, x, y, '#4d5656');
        if (y === 10 && x % 2 === 0) { rect(X + 4, Y + 14, 22, 3, '#f7dc6f'); rect(X + 4, Y + 14, 22, 1, '#fff3b0'); }   // línea central
        if (y <= 5 && x === VX + 2 && y % 2 === 0) { rect(X + 14, Y + 4, 3, 22, '#f7dc6f'); rect(X + 14, Y + 4, 1, 22, '#fff3b0'); }   // línea de la calle que sube
        if (y === 8 && x >= 21 && x <= 24) rect(X, Y + 7, T, 2, '#f1c40f');                                  // zona de parada del bus
      }
      else if (c === '+') pasoCebra(X, Y, x, y, '#4d5656', y > 7);
      else if (c === '=') vereda(X, Y, x, y, '#d5d8dc', '#cacfd2');
      else if (c === 'n') { rect(X, Y, T, T, '#d5d8dc'); rect(X, Y + 4, T, 3, '#4a235a'); for (let i = 0; i < 4; i++) rect(X + i * 8 + 3, Y, 3, T, '#5b2c6f'); rect(X, Y + T - 6, T, 6, '#7f8c8d'); }
      else if (c === '%') { rect(X, Y, T, T, '#239b56'); rect(X + 2, Y + 2, T - 4, T - 4, '#28b463'); rect(X + 6, Y + 6, 8, 6, '#58d68d'); }
      else if (c === 'T') arbol(X, Y, '#d5d8dc');
      else if (c === '.') vereda(X, Y, x, y, '#d5d8dc', '#cacfd2');
      else if (c === 'l') { vereda(X, Y, x, y, '#d5d8dc', '#cacfd2'); faroles.push([X, Y]); }   // el farol se dibuja después de los negocios (su farola sube sobre la fachada)
      else if (c === 'a') vereda(X, Y, x, y, '#d5d8dc', '#cacfd2');
      else if (c === 'd') { rect(X, Y, T, T, '#a6acaf'); rect(X, Y + T - 2, T, 2, '#909497'); }
    }
    NEGOCIOS.forEach(n => {                                    // negocios
      const X = n.x1 * T, w = (n.x2 - n.x1 + 1) * T;
      rect(X, 0, w, 6 * T - 4, n.color); rect(X, 0, w, T, n.techo);
      for (let i = 0; i < 6; i++) rect(X + i * (w / 6), T, w / 12, 10, i % 2 ? '#fff' : n.techo);   // toldo a rayas
      rect(X + 6, 2 * T + 8, w - 12, 2 * T - 4, '#d6eaf8'); rect(X + 8, 2 * T + 10, w - 16, 2 * T - 8, '#aed6f1');
      texto(n.emoji + ' ' + n.nombre, X + w / 2, T + 22, '#fff', 'bold 10px Courier New', n.techo);
      const pX = X + w / 2 - 12; rect(pX, 4 * T + 10, 24, 2 * T - 14, '#6e2c00'); rect(pX + 3, 4 * T + 14, 18, 14, '#d6eaf8');
      texto('CERRADO', X + w / 2, 4 * T + 2, '#fff', 'bold 7px Courier New', '#c0392b');
    });
    texto('BUS', 23 * T, 8 * T + 20, 'rgba(241,196,15,.8)', 'bold 10px Courier New');                    // zona de parada pintada en el asfalto
    // 🚗 posiciones según el avance propio de cada vehículo (tr); se deciden las frenadas y se dibujan
    const ancho = CW * T + 160, cebra = peatonEnCebra(), lista = [];
    autos.forEach((a, i) => {
      const x = ((a.x0 + tr.d[i]) % ancho + ancho) % ancho - 80, xx = a.dir > 0 ? x : CW * T - x;
      lista.push({ x: xx, y: a.carril * T + 4, w: 52, h: 24, dir: a.dir, vel: a.vel, que: 'un auto', auto: a, i });
    });
    { const x = ((530 + tr.d210) % ancho + ancho) % ancho - 80 - 30;   // bus 210 por la pista de abajo (va entre los autos)
      lista.push({ x, y: 11 * T - 4, w: 112, h: 34, dir: 1, vel: 1.3, que: 'el bus 210', bus210: true }); }
    const b = busParadero();                                   // bus 506: se detiene en el paradero
    const b506 = b.x != null ? { x: b.x, y: 8 * T + 2, w: 112, h: 28, dir: -1, vel: BUS.v, que: 'el bus 506', b506: true, detenido: b.estado === 'detenido' } : null;
    if (b506) lista.push(b506);
    if (window.EXTERIOR) EXTERIOR.vehiculos = lista;   // 🧊 el 3D (hall3d.js) dibuja estos mismos vehículos
    const horneando = window.EXTERIOR && EXTERIOR.horneando, paso = (window.HALL3D && HALL3D.activo && HALL3D.activo()) ? 4 : 1;   // en 3D el dibujo 2D va 4 veces más lento: se compensa
    for (let r = 0; r < 4; r++) lista.forEach(v => { if (!v.parado && !v.detenido) { const m = debeFrenar(v, lista, cebra); if (m) { v.parado = true; v.porCebra = m === 'cebra'; } } });
    if (tr.ult !== frame && !horneando) {                      // avanzan una vez por cuadro (los que no frenan)
      tr.ult = frame;
      lista.forEach(v => { if (v.parado) return; if (v.auto) tr.d[v.i] += v.vel * paso; else if (v.bus210) tr.d210 += v.vel * paso; });
      if (!b506 || !b506.parado) tr.f506 += paso;
    }
    if (!horneando) lista.forEach(v => {
      if (v.auto) auto(v.x, v.y - 2, v.dir, v.auto.color);
      else if (v.bus210) bus(v.x, 11 * T - 10, 1, false, '210');
      else if (v.b506) bus(v.x, 8 * T - 10, -1, b.estado === 'detenido', '506');
      if (v.parado) {                                          // luces de freno encendidas
        const lx = v.dir > 0 ? v.x - 2 : v.x + v.w - 3, ly = v.b506 || v.bus210 ? (v.b506 ? 8 : 11) * T + 18 : v.y + 4;
        rect(lx, ly, 5, 7, (frame >> 3) % 2 ? '#ff1e1e' : '#ff6b6b');
      }
    });
    const primero = lista.find(v => v.porCebra);              // 👍 el que frenó en el cruce te da el paso
    if (primero && !horneando) {
      const bx = primero.dir > 0 ? primero.x + primero.w - 20 : primero.x + 20, by = primero.y - (primero.auto ? 16 : 22);
      ctx.save(); ctx.font = 'bold 8px "Courier New", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const txt = '🛑 ¡Pasa! 👍', w = ctx.measureText(txt).width + 10;
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#333'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.rect(bx - w / 2, by - 7, w, 14); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#111'; ctx.fillText(txt, bx, by + 0.5); ctx.restore();
      if (frame - tr.avisado > 900) { tr.avisado = frame; try { toast('🦓 Los autos te dan el paso en el cruce: ¡cruza tranquilo/a! 🚶'); } catch (e) {} }
    }
    const veh = lista.filter(v => !v.parado && !v.detenido);  // 🚗💥 solo golpea lo que se está moviendo   // desde la calzada (no alcanza la vereda del paradero)
    if (!(window.EXTERIOR && EXTERIOR.horneando)) { chequearChoque(veh); dibujarChoque(); }
    if (!(window.EXTERIOR && EXTERIOR.horneando)) paradero(21 * T, 6 * T, b);
    if (!(window.EXTERIOR && EXTERIOR.horneando)) { const X1 = VX * T, X2 = (VX + 5) * T;                    // arco de entrada a la villa
      rect(X1 + 2, 6, 6, 5 * T - 6, '#6e2c00'); rect(X2 - 8, 6, 6, 5 * T - 6, '#6e2c00');
      rect(X1, 4, X2 - X1, 22, '#7b241c'); rect(X1 + 3, 7, X2 - X1 - 6, 16, '#a93226');
      texto('🏘️ VILLA LOS AROMOS ↑', (X1 + X2) / 2, 15, '#fdebd0', 'bold 9px Courier New');
      for (let i = 0; i < 6; i++) rect(X1 + 10 + i * 26, 26, 6, 6, i % 2 ? '#f1c40f' : '#e74c3c'); }
    texto('🦓 CRUCE', 20 * T, 7 * T + 26, '#fff', 'bold 7px Courier New', '#2c3e50');
    { const G = 19 * T, Y = 15 * T;                            // portón del colegio, abierto hacia adentro
      rect(G - 7, Y - 6, 7, T + 6, '#7f8c8d'); rect(G + 2 * T, Y - 6, 7, T + 6, '#7f8c8d'); rect(G - 8, Y - 8, 9, 4, '#f5c542'); rect(G + 2 * T - 1, Y - 8, 9, 4, '#f5c542');
      rect(G, Y, 2 * T, T, '#b39ddb');
      [G + 2, G + 2 * T - 12].forEach(hx => { rect(hx, Y + 2, 10, T - 4, '#4a235a'); for (let i = 0; i < 3; i++) rect(hx + 1, Y + 6 + i * 8, 8, 2, '#5b2c6f'); }); }
    texto('↓ COLEGIO', 20 * T, 15 * T + 16, '#fff', 'bold 7px Courier New', '#5b2c6f');
    // ¡cuidado al cruzar!
    if (MAP[p.y] && MAP[p.y][p.x] === ',' && Date.now() - avisoCalle > 8000) { avisoCalle = Date.now(); toast('🚗 ¡Cuidado! Cruza la calle por el paso de cebra 🦓 y mira a ambos lados.'); }
  }
  let avisoCalle = 0;
  // --- Villa Los Aromos ---
  function autoEstacionado(x, y, color) {                       // auto visto de frente, en la entrada del garaje
    rect(x + 3, y + 28, 42, 3, 'rgba(0,0,0,.25)');
    rect(x + 5, y + 25, 8, 5, '#17202a'); rect(x + 35, y + 25, 8, 5, '#17202a');                                    // ruedas
    rect(x + 4, y + 11, 40, 15, color); rect(x + 3, y + 14, 42, 9, color); rect(x + 4, y + 11, 40, 1, luzC(color, .35));
    rect(x + 9, y + 2, 30, 11, color); rect(x + 10, y + 1, 28, 2, luzC(color, .25));
    rect(x + 12, y + 4, 24, 8, '#9fc9e8'); rect(x + 14, y + 5, 6, 2, '#e8f4fd'); rect(x + 23, y + 4, 2, 8, oscC(color, .25));   // parabrisas
    rect(x + 6, y + 15, 8, 4, '#fff7a8'); rect(x + 34, y + 15, 8, 4, '#fff7a8'); rect(x + 7, y + 16, 3, 2, '#ffffff'); rect(x + 35, y + 16, 3, 2, '#ffffff');
    rect(x + 16, y + 17, 16, 5, '#2c3e50'); for (let k = 0; k < 4; k++) rect(x + 17 + k * 4, y + 18, 2, 3, '#566573');   // parrilla
    rect(x + 3, y + 22, 42, 3, '#bdc3c7'); rect(x + 18, y + 23, 12, 3, '#f4f6f7'); rect(x + 1, y + 9, 3, 3, oscC(color, .3)); rect(x + 44, y + 9, 3, 3, oscC(color, .3));   // parachoques, patente y espejos
  }
  function casaDibujo(c) {
    const X = c.x * T, Y = c.y * T, w = c.w * T, h = c.h * T;
    if (fuera(X - 10, Y - 60, w + 20, h + 70)) return;                                       // ⚡ casa fuera de la pantalla
    if (c.tipo === 'edificio') {
      if (window.EDIFICIO_AROMOS && window.EDIFICIO_AROMOS.fachada(c)) return;      // 🏢 fachada decorada (public/corredora.js)
      rect(X, Y, w, h, '#aab7b8'); rect(X + 4, Y + 4, w - 8, h - 4, '#ccd1d1'); rect(X, Y, w, 12, '#566573'); rect(X + 6, Y - 6, 26, 8, '#566573');
      const cols = Math.floor((w - 16) / 34), filas = Math.floor((h - T - 24) / 32);
      for (let fy = 0; fy < filas; fy++) for (let fx = 0; fx < cols; fx++) {
        const wx = X + 12 + fx * 34, wy = Y + 20 + fy * 32, on = ((fx + fy * 3 + (frame >> 7)) % 7) === 0;
        rect(wx - 2, wy + 18, 26, 4, '#909497'); rect(wx, wy, 22, 18, on ? '#fff3b0' : '#5dade2'); rect(wx + 10, wy, 2, 18, '#ccd1d1'); rect(wx, wy + 8, 22, 2, '#ccd1d1');
      }
      puertaDoble(X + w / 2 - T, Y + h - T, 2 * T, '#566573', '#d6eaf8');
      texto('🏢 ' + c.nombre.toUpperCase(), X + w / 2, Y + 7, '#fff', 'bold 9px Courier New');
      texto('DEPTOS EN ARRIENDO', X + w / 2, Y + h - T - 10, '#fff', 'bold 8px Courier New', '#2471a3');
      return;
    }
    // 🏡 CASA: techo de tejas con cumbrera y canaleta, muro de tablas con esquineros, zócalo de piedra, ventanas con
    // alféizar, cortinas y reflejo, porche con techito y farol, garaje de paneles, jardín con arbustos, caminito y cerca
    const jardinY = Y + h - T, techoH = c.h >= 7 ? Math.round(T * 1.9) : Math.round(T * 1.5), muroY = Y + techoH - 6;
    const pared = c.color, techo = c.techo, tejaOsc = oscC(techo, .25), tejaLuz = luzC(techo, .18), blanco = '#fdfefe';
    const pX = c.puerta * T, gX0 = c.garage ? X + w - 2 * T + 2 : X + w;
    // --- jardín delantero: pasto con matitas, caminito de piedras, flores y arbustos
    rect(X, jardinY, w, T, '#7dcea0');
    for (let k = 0; k < c.w * 5; k++) rect(X + (azarC(c.num, k, 1) * (w - 4) | 0) + 2, jardinY + (azarC(k, c.num, 2) * 22 | 0) + 2, 1, 2, k % 2 ? '#58b07a' : '#a3e4bc');
    for (let i = 0; i < 3; i++) { rect(pX + 9 + (i % 2) * 2, jardinY + 2 + i * 9, 12, 7, '#cfd4d7'); rect(pX + 9 + (i % 2) * 2, jardinY + 2 + i * 9, 12, 1, '#eef1f2'); rect(pX + 9 + (i % 2) * 2, jardinY + 8 + i * 9, 12, 1, '#a6acaf'); }
    if (c.garage) { rect(X + w - 2 * T + 4, jardinY, 2 * T - 8, T, '#b7bdc1'); for (let k = 0; k < 3; k++) rect(X + w - 2 * T + 4, jardinY + 6 + k * 9, 2 * T - 8, 1, '#a1a8ad'); }
    const arbusto = (bx, by, r) => { circ(bx, by + 2, r, '#2e7d4f'); circ(bx - r * .4, by, r * .75, '#3f9e63'); circ(bx + r * .35, by - 1, r * .7, '#4cb874'); circ(bx - 1, by - r * .45, 2, '#7ee2a3'); };
    arbusto(X + 12, jardinY + 9, 7); if (pX - X > 2 * T) arbusto(pX - 6, jardinY + 9, 6);
    if (!c.garage || gX0 - (pX + 32) > 20) arbusto(Math.min(gX0, X + w) - 14, jardinY + 9, 7);
    for (let tx = 0; tx < c.w; tx++) { const fx = X + tx * T; if (fx + 24 > pX + 4 && fx < pX + 28) continue; if (c.garage && fx + 24 > gX0) continue;
      [[6, '#e74c3c'], [14, '#f1c40f'], [21, '#ff6fb5']].forEach(([o, col], k) => { rect(fx + o, jardinY + 14 + k % 2, 1, 4, '#2e7d4f'); rect(fx + o - 1, jardinY + 12 + k % 2, 3, 3, col); rect(fx + o, jardinY + 13 + k % 2, 1, 1, '#fff3b0'); }); }
    // --- muros de tablas con esquineros y zócalo de piedra
    rect(X + 3, muroY, w - 6, jardinY - muroY, pared);
    for (let yy = muroY + 5; yy < jardinY - 8; yy += 6) { rect(X + 3, yy, w - 6, 1, 'rgba(0,0,0,.08)'); rect(X + 3, yy + 1, w - 6, 1, 'rgba(255,255,255,.18)'); }
    rect(X + 3, muroY, 4, jardinY - muroY, blanco); rect(X + w - 7, muroY, 4, jardinY - muroY, blanco); rect(X + 6, muroY, 1, jardinY - muroY, '#d5dbdb'); rect(X + w - 7, muroY, 1, jardinY - muroY, '#d5dbdb');
    rect(X + 3, jardinY - 8, w - 6, 8, '#b9a58c');
    for (let xx = X + 3, k = 0; xx < X + w - 3; xx += 10, k++) { rect(xx, jardinY - 8 + (k % 2) * 4, 9, 3, '#cdbca5'); rect(xx + 9, jardinY - 8, 1, 8, '#9c8a72'); }
    rect(X + 3, jardinY - 8, w - 6, 1, '#8c7a62');
    rect(X + 3, muroY, w - 6, 4, 'rgba(0,0,0,.18)');                                                       // sombra del alero
    // --- techo de tejas (trapecio) con filas festoneadas, cumbrera, frontis blanco y canaleta
    ctx.fillStyle = techo; ctx.beginPath(); ctx.moveTo(X - 6, Y + techoH); ctx.lineTo(X + 16, Y + 2); ctx.lineTo(X + w - 16, Y + 2); ctx.lineTo(X + w + 6, Y + techoH); ctx.closePath(); ctx.fill();
    const filas = Math.max(4, Math.round(techoH / 9));
    for (let r = 1; r <= filas; r++) {
      const ry = Y + 2 + r * (techoH - 2) / filas, u = (ry - Y - 2) / (techoH - 2), xl = X + 16 - u * 22, xr = X + w - 16 + u * 22;
      rect(xl, ry - 2, xr - xl, 2, tejaOsc);
      for (let xx = xl + ((r % 2) ? 0 : 5); xx < xr - 4; xx += 10) { rect(xx, ry - 6, 1, 4, tejaOsc); rect(xx + 2, ry - 5, 5, 1, tejaLuz); }
    }
    rect(X + 14, Y, w - 28, 4, tejaOsc); rect(X + 14, Y, w - 28, 1, tejaLuz);                             // cumbrera
    rect(X - 6, Y + techoH - 3, w + 12, 4, blanco); rect(X - 6, Y + techoH + 1, w + 12, 2, '#aab7b8');     // frontis y canaleta
    rect(X - 5, Y + techoH + 1, 3, 10, '#aab7b8'); rect(X + w + 2, Y + techoH + 1, 3, 10, '#aab7b8');      // bajadas de agua
    // chimenea de ladrillo con humo, o ventana del entretecho (buhardilla)
    if (c.num % 2) {
      const cX = X + w - 42, cY = Y - 10;
      rect(cX, cY, 14, 20, '#a04030'); for (let yy = cY + 3; yy < cY + 20; yy += 4) { rect(cX, yy, 14, 1, '#7b2d22'); rect(cX + ((yy / 4) % 2 ? 4 : 9), yy - 3, 1, 3, '#7b2d22'); }
      rect(cX - 2, cY - 3, 18, 4, '#5d4037'); rect(cX - 2, cY - 3, 18, 1, '#8d6e63');
      const f = (frame >> 3) % 6; ctx.fillStyle = 'rgba(225,225,225,' + (0.7 - f * 0.1).toFixed(2) + ')'; ctx.beginPath(); ctx.arc(cX + 7 + f, cY - 7 - f * 3, 3 + f * .6, 0, Math.PI * 2); ctx.fill();
    } else {
      const dX = X + w / 2 - 15, dY = Y + 6;
      ctx.fillStyle = techo; ctx.beginPath(); ctx.moveTo(dX - 3, dY + 10); ctx.lineTo(dX + 15, dY - 2); ctx.lineTo(dX + 33, dY + 10); ctx.closePath(); ctx.fill();
      rect(dX - 3, dY + 9, 36, 2, blanco); rect(dX + 2, dY + 11, 26, 16, pared); rect(dX + 5, dY + 12, 20, 14, blanco); rect(dX + 7, dY + 14, 16, 10, '#a9d6ef'); rect(dX + 14, dY + 14, 2, 10, blanco); rect(dX + 8, dY + 15, 3, 4, '#e8f6ff');
    }
    // --- ventanas (1 o 2 pisos)
    const muroH = jardinY - muroY, dosPisos = muroH >= 3 * T;
    const filasV = dosPisos ? [muroY + 10, muroY + muroH / 2 + 4] : [muroY + 10];
    if (dosPisos) { rect(X + 3, muroY + muroH / 2 - 3, w - 6, 4, blanco); rect(X + 3, muroY + muroH / 2 + 1, w - 6, 1, 'rgba(0,0,0,.15)'); }   // cornisa entre pisos
    const anchoCasa = c.garage ? c.w - 2 : c.w, CORT = ['#f9e79f', '#f5b7b1', '#aed6f1', '#d2b4de', '#abebc6'][c.num % 5];
    for (let tx = c.x; tx < c.x + anchoCasa; tx++) filasV.forEach((vy, fi) => {
      if (tx === c.puerta && fi === filasV.length - 1) return;
      const vx = tx * T + 6, enc = ((tx * 7 + fi * 3 + c.num + (frame >> 6)) % 11) === 0;
      rect(vx - 4, vy, 4, 20, techo); rect(vx + 20, vy, 4, 20, techo);                                     // postigos con listones
      for (let k = 2; k < 19; k += 3) { rect(vx - 4, vy + k, 4, 1, tejaOsc); rect(vx + 20, vy + k, 4, 1, tejaOsc); }
      rect(vx - 1, vy - 3, 22, 3, tejaOsc);                                                                  // dintel
      rect(vx, vy, 20, 20, blanco); rect(vx + 2, vy + 2, 16, 16, enc ? '#fff3b0' : '#8cc8ec'); rect(vx + 2, vy + 10, 16, 8, enc ? '#ffe9a0' : '#a9d6ef');
      rect(vx + 2, vy + 2, 3, 15, CORT); rect(vx + 15, vy + 2, 3, 15, CORT);                                // cortinas
      rect(vx + 9, vy + 2, 2, 16, blanco); rect(vx + 2, vy + 9, 16, 2, blanco);
      rect(vx + 5, vy + 3, 2, 4, 'rgba(255,255,255,.75)'); rect(vx + 12, vy + 12, 2, 3, 'rgba(255,255,255,.5)');   // reflejo
      rect(vx - 2, vy + 20, 24, 3, '#ecf0f1'); rect(vx - 2, vy + 22, 24, 1, '#aab7b8');                     // alféizar
      if (fi === filasV.length - 1) { rect(vx - 1, vy + 23, 22, 4, '#8d5a2b'); [['#e74c3c', 1], ['#f39c12', 8], ['#ff6fb5', 15]].forEach(([col, o]) => { rect(vx + o, vy + 19, 5, 4, '#2e7d4f'); rect(vx + o + 1, vy + 18, 3, 2, col); }); }   // jardinera
    });
    // --- porche: techito con pilares, puerta con paneles y vidrio, farol, número y peldaño
    const dY = jardinY - T + 2;
    rect(pX + 1, dY - 9, 30, 5, techo); rect(pX + 1, dY - 9, 30, 1, tejaLuz); rect(pX + 1, dY - 5, 30, 2, blanco);
    rect(pX + 3, dY - 3, 3, T, blanco); rect(pX + 26, dY - 3, 3, T, blanco);
    rect(pX + 7, dY - 1, 18, T - 1, '#5d3418'); rect(pX + 8, dY, 16, T - 3, '#8b4a22');
    rect(pX + 10, dY + 2, 12, 6, '#cfe8f5'); rect(pX + 11, dY + 3, 3, 2, '#ffffff');                         // vidrio
    rect(pX + 10, dY + 10, 5, 7, '#7a3e1a'); rect(pX + 17, dY + 10, 5, 7, '#7a3e1a'); rect(pX + 10, dY + 19, 12, 6, '#7a3e1a');   // paneles
    rect(pX + 20, dY + 14, 2, 3, '#f1c40f');                                                                 // manilla
    rect(pX + 5, dY + T - 3, 22, 3, '#bfc5c9'); rect(pX + 5, dY + T - 3, 22, 1, '#e5e8e8');                  // peldaño
    rect(pX - 2, dY + 4, 4, 6, '#2c3e50'); rect(pX - 1, dY + 5, 2, 4, (frame >> 5) % 2 ? '#fff6c2' : '#ffeb8a');   // farol del porche
    texto(String(c.num), pX + 16, dY - 15, '#1b2631', 'bold 9px Courier New', '#fdfefe');
    // --- garaje con portón de paneles, ventanitas y luz
    if (c.garage) {
      const gX = X + w - 2 * T + 4, gY = jardinY - T - 10;
      rect(gX - 3, gY - 6, 2 * T - 2, T + 16, blanco); rect(gX - 3, gY - 6, 2 * T - 2, 3, techo);
      rect(gX, gY, 2 * T - 8, T + 10, '#e5e8e8');
      for (let i = 0; i < 5; i++) { rect(gX, gY + i * 8 + 7, 2 * T - 8, 1, '#aab7b8'); rect(gX, gY + i * 8 + 8, 2 * T - 8, 1, '#ffffff'); }
      for (let k = 0; k < 4; k++) rect(gX + 4 + k * 13, gY + 2, 9, 4, '#a9d6ef');
      rect(gX + T - 8, gY + T, 8, 2, '#7f8c8d');
      rect(gX + T - 7, gY - 5, 6, 3, '#2c3e50'); rect(gX + T - 6, gY - 3, 4, 2, '#fff3b0');
      if (!(window.EXTERIOR && EXTERIOR.horneando)) autoEstacionado(gX + 4, jardinY + 1, c.auto);
    }
    // --- cerca blanca de puntas con postes, buzón y letrero de madera
    for (let px = X; px < X + w; px += 6) {
      const enPuerta = px >= pX + 6 && px < pX + 26, enGarage = c.garage && px >= X + w - 2 * T + 2;
      if (enPuerta || enGarage) continue;
      rect(px, jardinY + T - 12, 3, 11, blanco); rect(px + 1, jardinY + T - 14, 1, 2, blanco); rect(px + 2, jardinY + T - 12, 1, 11, '#d5dbdb');
    }
    rect(X, jardinY + T - 9, pX + 6 - X, 2, blanco); rect(X, jardinY + T - 5, pX + 6 - X, 2, blanco);
    const finR = c.garage ? X + w - 2 * T + 2 : X + w;
    rect(pX + 26, jardinY + T - 9, finR - pX - 26, 2, blanco); rect(pX + 26, jardinY + T - 5, finR - pX - 26, 2, blanco);
    [pX + 4, pX + 26].forEach(qx => { rect(qx, jardinY + T - 15, 4, 14, '#ecf0f1'); rect(qx - 1, jardinY + T - 16, 6, 2, '#bdc3c7'); });   // pilares del portón
    rect(pX + 31, jardinY + T - 20, 2, 12, '#5d6d7e'); rect(pX + 29, jardinY + T - 26, 8, 6, '#2471a3'); rect(pX + 29, jardinY + T - 26, 8, 1, '#5dade2'); rect(pX + 36, jardinY + T - 26, 1, 3, '#e74c3c');   // buzón
    const venta = c.cartel === 'venta', sX = X + 6, sY = jardinY + 4;
    rect(sX + 13, sY + 8, 3, 16, '#6d4c41'); rect(sX + 13, sY + 8, 1, 16, '#8d6e63');
    texto(venta ? 'SE VENDE' : 'ARRIENDO', sX + 15, sY + 6, '#fff', 'bold 7px Courier New', venta ? '#c0392b' : '#2471a3');
  }
  function poblacion() {
    const fl = MAPS[POB].fl;
    const rv = window.rangoVista ? window.rangoVista() : { x0: 0, x1: MAP[0].length, y0: 0, y1: MAP.length };   // ⚡ solo lo que se ve
    for (let y = rv.y0; y < rv.y1; y++) for (let x = rv.x0; x < rv.x1; x++) {
      const c = MAP[y][x], X = x * T, Y = y * T, pasto = (x + y) % 2 ? fl[0] : fl[1];
      if (c === ',') {
        asfalto(X, Y, x, y, '#5d6d7e');
        if (y === 14 && x % 2 === 0 && (x < AV || x > AV + 2)) rect(X + 4, Y + 14, 22, 3, '#f7dc6f');
        if (y === 28 && x % 2 === 0 && (x < AV || x > AV + 2)) rect(X + 4, Y + 14, 22, 3, '#f7dc6f');
        if (x === AV + 1 && y % 2 === 0 && ![13, 14, 15, 27, 28, 29].includes(y)) rect(X + 14, Y + 4, 3, 22, '#f7dc6f');
      }
      else if (c === '+') pasoCebra(X, Y, x, y, '#5d6d7e', x === AV - 1 || x === AV + 3);
      else if (c === '=') vereda(X, Y, x, y, '#e5e7e9', '#d7dbdd');
      else if (c === ';') { rect(X, Y, T, T, (x + y) % 2 ? '#f0d9a7' : '#e9cf98'); if ((x * 7 + y * 3) % 5 === 0) rect(X + 10, Y + 14, 3, 2, '#d4ac6e'); }
      else if (c === '%') { rect(X, Y, T, T, '#1e8449'); rect(X + 2, Y + 2, T - 4, T - 4, '#239b56'); rect(X + 6, Y + 6, 10, 6, '#2ecc71'); }
      else if (c === 'T') arbol(X, Y, MAP[y][x + 1] === ';' || MAP[y][x - 1] === ';' || MAP[y + 1] && MAP[y + 1][x] === ';' ? '#e9cf98' : pasto);
      else if (c === 'b') banca(X, Y, '#e9cf98');
      else if (c === 'w') rect(X, Y, T, T, '#e9cf98');
      else if (c === 'l') { rect(X, Y, T, T, pasto); farol(X, Y); }
      else if (c === 's') {
        rect(X, Y, T, T, '#e9cf98');
        if (x === 31 || x === 32) {                            // columpios que se mecen
          rect(X + 2, Y + 2, 4, 28, '#c0392b'); rect(X + 26, Y + 2, 4, 28, '#c0392b'); rect(X + 2, Y + 2, 28, 4, '#c0392b');
          const o = Math.round(Math.sin(frame / 12 + x) * 5); rect(X + 11 + o, Y + 6, 1, 16, '#555'); rect(X + 20 + o, Y + 6, 1, 16, '#555'); rect(X + 9 + o, Y + 22, 14, 3, '#2980b9');
        } else if (x === 36) {                                 // balancín
          const o = Math.round(Math.sin(frame / 15) * 4); rect(X + 14, Y + 18, 4, 10, '#7f8c8d');
          ctx.save(); ctx.translate(X + 16, Y + 18); ctx.rotate(o / 30); ctx.fillStyle = '#f39c12'; ctx.fillRect(-15, -2, 30, 4); ctx.restore();
        } else if (x === 45) { rect(X + 4, Y + 4, 4, 26, '#7f8c8d'); rect(X + 18, Y + 4, 4, 26, '#7f8c8d'); for (let i = 0; i < 4; i++) rect(X + 4, Y + 8 + i * 6, 18, 2, '#7f8c8d'); }
        else { ctx.fillStyle = '#e67e22'; ctx.beginPath(); ctx.moveTo(X - 10, Y + 6); ctx.lineTo(X - 2, Y + 4); ctx.lineTo(X + 30, Y + 28); ctx.lineTo(X + 22, Y + 30); ctx.closePath(); ctx.fill(); }
      } else if (c === 'h') rect(X, Y, T, T, pasto);
    }
    pileta(39 * T, 34 * T);
    CASAS.forEach(casaDibujo);
    // letreros de calles
    const calleTxt = (t, x, y) => { rect(x - 1, y + 6, 2, 16, '#2c3e50'); texto(t, x, y, '#fff', 'bold 8px Courier New', '#1e8449'); };
    calleTxt('AV. LOS AROMOS', 28 * T + 16, 11 * T + 6); calleTxt('PJE. LOS OLMOS', 6 * T, 16 * T + 10); calleTxt('PJE. LAS ACACIAS', 12 * T + 8, 30 * T + 10);
    texto('🌳 PLAZA LOS AROMOS', 39 * T + 16, 31 * T - 8, '#fff', 'bold 9px Courier New', '#1e8449');
    texto('↓ A LA CALLE', 25 * T + 16, 38 * T + 16, '#fff', 'bold 8px Courier New', '#2c3e50');
  }

  const _ll = dibujarLlaves;
  dibujarLlaves = function () {
    _ll.apply(this, arguments);
    try {
      if (cur === 'patio') patio();
      else if (cur === REC) recepcion();
      else if (cur === ANT) antejardin();
      else if (cur === CALLE) calle();
      else if (cur === POB) poblacion();
    } catch (e) { console.error(e); }
  };

  // ---------------------------------------------------------------------------------------------
  //  INTERACCIÓN
  // ---------------------------------------------------------------------------------------------
  function saludoRecepcion(volviendo) {
    const n = nombre(), quien = n ? ', ' + n : '';
    if (volviendo) say('Señora Patricia (Recepción)', ['¡Qué bueno verte de vuelta' + quien + '! 😊 ¿Cómo estuvo el paseo? Recuerda que en la villa pronto habrá casas para arrendar o comprar. 🏘️']);
    else say('Señora Patricia (Recepción)', [
      '¡Hola' + quien + '! Te doy la bienvenida al Colegio Isabel la Católica. 😊 Soy la señora Patricia, de recepción.',
      'Aquí recibo a los estudiantes, a los profesores y a los apoderados. Si alguien viene a buscarte, yo te aviso.',
      'Por la puerta de arriba sales al antejardín, y por el portón llegas a la calle. ¡Cuídate y vuelve pronto! 🏫'
    ]);
  }
  const _warp = warp;
  warp = function (to) {
    const desde = cur, r = _warp.apply(this, arguments);
    if (to === REC && (desde === 'patio' || desde === ANT)) setTimeout(() => { if (cur === REC && !talking) saludoRecepcion(desde === ANT); }, 650);
    return r;
  };
  const casaEn = (x, y) => CASAS.find(c => x >= c.x && x < c.x + c.w && y >= c.y && y < c.y + c.h);
  const _action = action;
  action = function () {
    if (!talking && !p.moving && !locked && !uiLock) {
      const [dx, dy] = V[p.dir], tx = p.x + dx, ty = p.y + dy, c = MAP[ty] && MAP[ty][tx];
      if (cur === REC && c === 'm') { saludoRecepcion(false); return; }
      if (cur === CALLE && c === 'd') { const n = NEGOCIOS.find(n => tx >= n.x1 && tx <= n.x2); if (n) { toast(n.texto); return; } }
      if (cur === CALLE && c === 'a') { const b = busParadero(); toast('🚌 Paradero · bus 506 (Villa) y 210 (Centro). ' + (b.estado === 'detenido' ? '¡El 506 está aquí!' : 'El 506 llega en ' + Math.ceil(b.faltan) + ' segundos.') + ' Espera arriba de la vereda, nunca en la calle.'); return; }
      if (cur === ANT && c === 'y') { toast('🏫 Colegio Isabel la Católica · Ñuñoa. ¡Bienvenidos!'); return; }
      if (cur === ANT && c === 'x') { toast('🇨🇱 La bandera de Chile: azul por el cielo, blanco por la nieve de la cordillera, rojo por la sangre de los héroes y la estrella como guía.'); return; }
      if (cur === POB && c === 'h') {
        const k = casaEn(tx, ty);
        if (k) {
          if (k.tipo === 'edificio') toast('🏢 ' + k.nombre + ': departamentos en arriendo y venta. ¡Entra por la puerta de abajo y visita los departamentos piloto! Catálogo en la 🏢 Corredora de la calle. 🔑');
          else toast('🏠 Casa N° ' + k.num + ' · ' + k.tipo + ' · ' + (k.cartel === 'venta' ? 'SE VENDE' : 'SE ARRIENDA') + '. Muy pronto podrás ' + (k.cartel === 'venta' ? 'comprarla (con crédito hipotecario 🏦)' : 'arrendarla') + '. ¡Ve juntando tus diamantes! 💎');
          return;
        }
      }
    }
    return _action.apply(this, arguments);
  };

  window.EXTERIOR = { CASAS, NEGOCIOS };
})();
