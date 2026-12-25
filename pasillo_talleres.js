// ===== PASILLO DE TALLERES (sale del hall del 2.º piso) =====
// Se carga al final de index.html (<script src="pasillo_talleres.js"></script>), antes de convivencia_mundo.js.
// Usa del juego: MAPS, MAP, cur, p, T, V, ctx, rect, frame, say, action, onArrive, dibujarLlaves, glowDoor.
//
// Qué hay:
//  · En el HALL del 2.º piso: una puerta nueva arriba, entre la sala de Física y la escalera que baja al 1.er piso.
//  · El PASILLO DE TALLERES (62 × 11, se alargó para que quepan todos los talleres):
//      arriba → Sala 1°M (abierta) · Robótica 🔒 · Baile 🔒 · Esgrima 🔒 · Música 🔒 · Teatro 🔒 · Skate 🔒 · Patinaje 🔒 · Vóleibol 🔒
//      abajo  → puerta de vuelta al hall · Sala de estudio (abierta) · 👗 Tienda de Diseño (abierta · ver tienda_disenos.js)
//  · Antes había salas de 2°M y 3°M: ahora hay una sola sala, la del 1°M (los mapas viejos 'sala_2m' y 'sala_3m'
//    quedan como alias de 'sala_1m', para que los personajes de IA guardados en esas salas sigan apareciendo).
//  · Las salas abiertas tienen estudiantes con quienes conversar.
//  · Las situaciones sorpresa de convivencia (convivencia_mundo.js) también aparecen en este pasillo.
(function () {
  'use strict';
  if (!MAPS.pasillo || MAPS.pasillo_talleres) return;
  const HALLT = 'pasillo_talleres';
  const HX = 36;   // puerta nueva en la fila de arriba del hall (Física está en x=33 y la escalera en x=38)

  // ---------------------------------------------------------------------------------------------
  //  MAPA DEL PASILLO
  // ---------------------------------------------------------------------------------------------
  const W = 62, H = 11;
  const PUERTAS = [   // abierta: lleva a una sala · las demás están cerradas con llave por ahora
    { x: 8,  y: 1, id: 'sala_1m',      tag: '1°M',      emoji: '🏫', color: '#2e86de', claro: '#8ec5f5', abierta: true },
    { x: 14, y: 1, id: 'robotica',     tag: 'ROBÓTICA', emoji: '🤖', color: '#16a085', claro: '#76d7c4', nombre: 'la sala de Robótica',
      msg: ['La sala de Robótica está cerrada con llave. 🔒🤖', 'Por la ventana se ven brazos robóticos, motores y cables ordenados en cajas.', 'Todavía no está disponible: se abrirá más adelante. ¡Vuelve a pasar pronto! ✨'] },
    { x: 20, y: 1, id: 'baile',        tag: 'BAILE',    emoji: '💃', color: '#c2185b', claro: '#f48fb1', nombre: 'la sala de Baile',
      msg: ['La sala de Baile está cerrada con llave. 🔒💃', 'Adentro hay espejos de pared a pared y una barra para practicar.', 'Todavía no está disponible: se abrirá más adelante. ¡Vuelve a pasar pronto! ✨'] },
    { x: 26, y: 1, id: 'esgrima',      tag: 'ESGRIMA',  emoji: '🤺', color: '#455a64', claro: '#b0bec5', nombre: 'la sala de Esgrima',
      msg: ['La sala de Esgrima está cerrada con llave. 🔒🤺', 'Se alcanzan a ver las caretas, los floretes y la pista marcada en el piso.', 'Todavía no está disponible: se abrirá más adelante. ¡Vuelve a pasar pronto! ✨'] },
    { x: 32, y: 1, id: 'musica',       tag: 'MÚSICA',   emoji: '🎸', color: '#8e44ad', claro: '#c39bd3', nombre: 'el taller de Música',
      msg: ['El taller de Música está cerrado con llave. 🔒🎸', 'Por la ventana se ven guitarras colgadas, una batería y un piano con partituras encima.', 'Todavía no está disponible: se abrirá más adelante. ¡Vuelve a pasar pronto! ✨'] },
    { x: 38, y: 1, id: 'teatro',       tag: 'TEATRO',   emoji: '🎭', color: '#b03a2e', claro: '#f1948a', nombre: 'el taller de Teatro',
      msg: ['El taller de Teatro está cerrado con llave. 🔒🎭', 'Adentro hay un pequeño escenario con cortinas rojas, un baúl de disfraces y máscaras en la pared.', 'Todavía no está disponible: se abrirá más adelante. ¡Vuelve a pasar pronto! ✨'] },
    { x: 44, y: 1, id: 'skate',        tag: 'SKATE',    emoji: '🛹', color: '#2c3e50', claro: '#7f8c8d', nombre: 'el taller de Skate',
      msg: ['El taller de Skate está cerrado con llave. 🔒🛹', 'Se alcanzan a ver rampas de madera, conos y tablas apoyadas en la pared junto a los cascos.', 'Todavía no está disponible: se abrirá más adelante. ¡Vuelve a pasar pronto! ✨'] },
    { x: 50, y: 1, id: 'patinaje',     tag: 'PATINAJE', emoji: '⛸️', color: '#2980b9', claro: '#85c1e9', nombre: 'el taller de Patinaje',
      msg: ['El taller de Patinaje está cerrado con llave. 🔒⛸️', 'Se ve una pista lisa con conos de colores y una fila de patines con rodilleras.', 'Todavía no está disponible: se abrirá más adelante. ¡Vuelve a pasar pronto! ✨'] },
    { x: 56, y: 1, id: 'voleibol',     tag: 'VÓLEIBOL', emoji: '🏐', color: '#d68910', claro: '#f8c471', nombre: 'el taller de Vóleibol',
      msg: ['El taller de Vóleibol está cerrado con llave. 🔒🏐', 'Por la ventana se ve una red tensada y un carro lleno de balones.', 'Todavía no está disponible: se abrirá más adelante. ¡Vuelve a pasar pronto! ✨'] },
    { x: 34, y: 9, id: 'tienda_disenos', tag: 'DISEÑO', emoji: '👗', color: '#c0392b', claro: '#f5b7b1', abierta: true },   // 👗 Tienda de Diseño (public/tienda_disenos.js)
    { x: 20, y: 9, id: 'sala_estudio', tag: 'ESTUDIO',  emoji: '📚', color: '#d68910', claro: '#f8c471', abierta: true },
    { x: 4,  y: 9, id: 'hall',         tag: 'HALL',     emoji: '⬇️', color: '#8b5a2b', claro: '#a9743c', abierta: true }
  ];
  const cerradas = PUERTAS.filter(d => !d.abierta);
  const puertaEn = (x, y) => PUERTAS.find(d => d.x === x && d.y === y);

  const A = [];
  for (let y = 0; y < H; y++) { const r = []; for (let x = 0; x < W; x++) r.push(y === 0 || y === H - 1 || x === 0 || x === W - 1 ? '#' : (y === 1 || y === 9) ? 'L' : '.'); A.push(r); }
  PUERTAS.forEach(d => { A[d.y][d.x] = d.abierta ? 'E' : 'X'; });
  [11, 17, 23, 29, 35, 41, 47, 53].forEach(x => { A[1][x] = 'P'; });   // plantas entre las puertas de arriba
  [10, 11, 28, 29, 40, 41, 52, 53].forEach(x => { A[9][x] = 'b'; });   // bancas junto a los casilleros de abajo
  [15, 25, 35, 46, 58].forEach(x => { A[9][x] = 'P'; });
  [[2, 3], [33, 7], [59, 3]].forEach(([x, y]) => { A[y][x] = 'q'; });  // basureros
  const ROWS = A.map(r => r.join(''));

  MAPS[HALLT] = {
    rows: ROWS, fl: ['#ece6da', '#e0d8c8'], wall: '#6d7f99', trim: '#52627a',
    hint: 'Pasillo de talleres · sala del 1°M, sala de estudio y 👗 Tienda de Diseño (abajo) ✨ · talleres de Robótica 🤖, Baile 💃, Esgrima 🤺, Música 🎸, Teatro 🎭, Skate 🛹, Patinaje ⛸️ y Vóleibol 🏐 🔒 cerrados por ahora · la puerta de abajo a la izquierda vuelve al hall',
    warps: {
      '4,9':  ['pasillo', HX, 2, 'down'],
      '8,1':  ['sala_1m', 11, 9, 'up'],
      '20,9': ['sala_estudio', 11, 1, 'down'],
      '34,9': ['tienda_disenos', 11, 1, 'down']   // 👗 la sala la arma public/tienda_disenos.js
    }
  };

  // Puerta nueva en el hall del 2.º piso
  MAPS.pasillo.rows[1] = MAPS.pasillo.rows[1].slice(0, HX) + 'E' + MAPS.pasillo.rows[1].slice(HX + 1);
  MAPS.pasillo.warps[HX + ',1'] = [HALLT, 4, 8, 'up'];
  MAPS.pasillo.hint += ' · 🚪 pasillo de talleres (arriba, entre Física y la escalera)';

  // ---------------------------------------------------------------------------------------------
  //  SALAS CON ESTUDIANTES
  // ---------------------------------------------------------------------------------------------
  const AULA = [
    '#######BBBBBBBBB#######',
    '#RRR..q.........q..RRR#',
    '#.....................#',
    '#R.DD.DD.DD.DD.DD.DD.R#',
    '#R...................R#',
    '#P.DD.DD.DD.DD.DD.DD.P#',
    '#M...................M#',
    '#M.DD.DD.DD.DD.DD.DD.M#',
    '#.....................#',
    '#PRR..q.........q..RRP#',
    '###########E###########'
  ];
  const ESTUDIO = [
    '###########E###########',
    '#R...M...........M...R#',
    '#R.DD.DD.DD.DD.DD.DD.R#',
    '#R...................R#',
    '#P.DD.DD.DD.DD.DD.DD.P#',
    '#.....................#',
    '#M..MM..MM...MM..MM..M#',
    '#P...................P#',
    '#.....................#',
    '#RRRR..q.......q..RRRR#',
    '#######################'
  ];
  MAPS.sala_1m = {
    rows: AULA.slice(), fl: ['#dbe9f8', '#cadcf1'], wall: '#2e6da4', trim: '#245a8a',
    hint: 'Sala del 1°M 🏫 · es recreo: conversa con tus compañeros · salida abajo',
    warps: { '11,10': [HALLT, 8, 2, 'down'] }
  };
  MAPS.sala_2m = MAPS.sala_1m; MAPS.sala_3m = MAPS.sala_1m;   // alias de las salas antiguas (personajes de IA guardados ahí)
  MAPS.sala_estudio = {
    rows: ESTUDIO, fl: ['#f6ead2', '#efdfbf'], wall: '#b9770e', trim: '#9a640c',
    hint: 'Sala de estudio 📚 · aquí se estudia en silencio · conversa bajito con quienes estudian · salida arriba',
    warps: { '11,0': [HALLT, 20, 8, 'up'] }
  };

  const est = (name, body, hair, x, y, dir, lines, roam) => ({ name, body, hair, x, y, dir, roam: roam === undefined ? 2 : roam, lines });
  MAPS[HALLT].npcs = [
    est('Amanda (1°M)', '#1abc9c', '#2d1b0e', 13, 4, 'up', [
      '¿Viste la sala de Robótica? 🤖 Por la ventana se ve un brazo robótico a medio armar.',
      '¡Ojalá la abran pronto! Quiero programar un robot que recoja los papeles del hall. 😄']),
    est('Simón (2°M)', '#e67e22', '#111', 27, 6, 'left', [
      'Dicen que en la sala de Esgrima la primera regla es saludar al rival antes y después del combate. 🤺',
      'Me gusta eso: aunque compitas, respetas al otro. ¡Igual que en la cancha!']),
    est('Tomás (1°M)', '#2d3436', '#5a2d0c', 36, 4, 'up', [
      '¿Escuchaste? 🎸 Dicen que en el taller de Música van a armar una banda del colegio.',
      'Yo me anoto en la batería. ¿Y tú qué tocarías? 🥁']),
    est('Renata (3°M)', '#16a085', '#a0522d', 42, 6, 'right', [
      'Un consejo de alguien más grande: si ves que a alguien lo están molestando, no te quedes mirando. 💛',
      'Decir algo o avisar a un adulto hace una diferencia enorme. A mí me ayudaron así una vez.']),
    est('Florencia (1°M)', '#ff7675', '#111', 49, 4, 'up', [
      '¡Yo quiero entrar al taller de Patinaje! ⛸️ Ya tengo mis patines… bueno, los compré en el kiosko del patio. 😄',
      'Y mi primo está esperando el de Skate 🛹 para aprender a hacer un ollie.']),
    est('Martín (2°M)', '#0984e3', '#d4a017', 56, 6, 'left', [
      'En vóleibol nadie gana solo: hay que pasarle la pelota al compañero. 🏐',
      'Por eso me gusta: se aprende a confiar en el equipo.'])
  ];
  MAPS.sala_1m.npcs = [
    est('Benjamín (1°M)', '#0984e3', '#3b2412', 7, 2, 'right', [
      '¡Hola! Estamos en recreo, pero hace frío afuera, así que nos quedamos en la sala. 🥶',
      'Mañana tenemos prueba de Geometría. 📐 ¿Ya estudiaste?']),
    est('Fernanda (1°M)', '#e84393', '#111', 13, 4, 'down', [
      'En nuestro curso hicimos un acuerdo: nadie queda solo en los trabajos en grupo. 🤝',
      'Al principio costó, pero ahora todos se sienten parte. ¡Funciona!']),
    est('Ignacio (1°M)', '#27ae60', '#d4a017', 16, 6, 'left', [
      'Estoy esperando que abran la sala de Robótica. 🤖 Dicen que van a hacer un torneo de robots seguidores de línea.']),
    est('Antonia (1°M)', '#f39c12', '#5a2d0c', 8, 8, 'up', [
      '¿Viste todos los talleres del pasillo? 💃🎭🛹 Están cerrados, pero yo ya estoy practicando una coreografía para Baile.',
      'Si la abren, ¡te invito a bailar con nosotros!'])
  ];
  MAPS.sala_estudio.npcs = [
    est('Isidora (4°M)', '#2c3e50', '#2d1b0e', 8, 3, 'down', [
      'Shhh… 🤫 Estoy repasando para la PAES.',
      'Un truco que me sirve: estudiar 25 minutos y descansar 5. ¡Así no me canso tanto!'], 0),
    est('Lucas (1°M)', '#00b894', '#111', 14, 5, 'up', [
      'Vengo aquí a hacer las tareas en el recreo largo. Es tranquilo y nadie me interrumpe. 📖'], 0),
    est('Martina (2°M)', '#e17055', '#5a2d0c', 15, 8, 'left', [
      'Los libros de los estantes se pueden leer aquí mismo. 📚 Hay novelas, enciclopedias y hasta cómics.',
      'Si te llevas uno, ¡devuélvelo al mismo lugar para que otro lo encuentre!'], 1)
  ];

  // ---------------------------------------------------------------------------------------------
  //  DIBUJO
  // ---------------------------------------------------------------------------------------------
  const candado = (X, Y) => { rect(X + 10, Y + 15, 12, 10, '#f1c40f'); rect(X + 12, Y + 9, 2, 7, '#d0d0d0'); rect(X + 18, Y + 9, 2, 7, '#d0d0d0'); rect(X + 12, Y + 8, 8, 2, '#d0d0d0'); rect(X + 15, Y + 19, 2, 3, '#333'); };
  function puerta(d) {
    const X = d.x * T, Y = d.y * T;
    rect(X + 2, Y + 2, T - 4, T - 2, d.abierta ? d.color : '#6d4c2f');
    rect(X + 6, Y + 6, T - 12, 10, d.abierta ? d.claro : '#8b6a47');
    rect(X + T - 10, Y + 19, 3, 3, '#ffd700');
    if (!d.abierta) candado(X, Y);
  }
  function rotulo(d) {
    const cx = d.x * T + T / 2, wy = (d.y === 1 ? 0 : H - 1) * T;
    ctx.save(); ctx.textAlign = 'center';
    ctx.font = '14px Courier New'; ctx.fillStyle = '#fff'; ctx.fillText(d.emoji, cx, wy + 16);
    ctx.font = 'bold 7px Courier New'; ctx.fillStyle = d.abierta ? '#fff3b0' : '#ffd0d0'; ctx.fillText(d.tag, cx, wy + 27);
    ctx.restore();
  }
  function ventanas() {   // ventanas en la pared de abajo (donde no hay letreros)
    for (let x = 1; x < W - 1; x++) {
      if (PUERTAS.some(d => d.y === 9 && Math.abs(d.x - x) <= 1)) continue;
      if (x % 3) continue;
      const X = x * T, Y = (H - 1) * T;
      rect(X + 4, Y + 5, T - 8, T - 14, '#a7d3ec'); rect(X + 4, Y + 5, T - 8, 2, '#dff1fb'); rect(X + T / 2 - 1, Y + 5, 2, T - 14, '#52627a');
    }
  }
  function pasillo() {
    ventanas();
    PUERTAS.forEach(d => { puerta(d); rotulo(d); });
    PUERTAS.filter(d => d.abierta && d.id !== 'hall').forEach(d => glowDoor(d.x, d.y, '#ffd700'));
    // letrero central
    ctx.save(); ctx.font = 'bold 9px Courier New'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const t = 'PASILLO DE TALLERES', w = Math.ceil(ctx.measureText(t).width) + 14, cx = 4 * T + T / 2, cy = 0.5 * T;
    ctx.fillStyle = '#1d1440'; ctx.fillRect(cx - w / 2, cy - 8, w, 16);
    ctx.strokeStyle = '#f5c542'; ctx.lineWidth = 2; ctx.strokeRect(cx - w / 2 + 1, cy - 7, w - 2, 14);
    ctx.fillStyle = '#fff'; ctx.fillText(t, cx, cy + 1); ctx.restore();
  }
  function puertaHall() {   // la puerta nueva en el hall: color pizarra, con letrero arriba y brillo violeta
    const d = { x: HX, y: 1, abierta: true, color: '#5b6d8c', claro: '#a7b6cf', emoji: '🚪', tag: 'TALLERES' };
    puerta(d); rotulo(d); glowDoor(HX, 1, '#b388ff');
  }
  function pizarra(texto, sub) {
    ctx.save(); ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = 'bold 11px Courier New';
    ctx.fillText(texto, 11.5 * T, T * 0.55);
    if (sub) { ctx.font = 'bold 8px Courier New'; ctx.fillStyle = '#d5f5e3'; ctx.fillText(sub, 11.5 * T, T * 0.88); }
    ctx.restore();
  }
  const _ll = dibujarLlaves;
  dibujarLlaves = function () {
    _ll.apply(this, arguments);
    try {
      if (cur === 'pasillo') puertaHall();
      else if (cur === HALLT) pasillo();
      else if (cur === 'sala_1m' || cur === 'sala_2m' || cur === 'sala_3m') pizarra('1°M A', 'Acuerdo de curso: nadie queda solo 🤝');
      else if (cur === 'sala_estudio') {
        ctx.save(); ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = 'bold 10px Courier New';
        ctx.fillText('SALA DE ESTUDIO · SILENCIO 🤫', 11.5 * T, 10 * T + T * 0.62); ctx.restore();
      }
    } catch (e) { console.error(e); }
  };

  // ---------------------------------------------------------------------------------------------
  //  PUERTAS CERRADAS: aviso al mirarlas (Espacio) o al pararse frente a ellas
  // ---------------------------------------------------------------------------------------------
  const avisar = d => say('🔒 ' + d.tag.charAt(0) + d.tag.slice(1).toLowerCase(), d.msg);
  const _action = action;
  action = function () {
    if (cur === HALLT && !talking && !p.moving && !locked && !uiLock) {
      const [dx, dy] = V[p.dir], d = puertaEn(p.x + dx, p.y + dy);
      if (d && !d.abierta) { avisar(d); return; }
    }
    return _action.apply(this, arguments);
  };
  let avisada = null;
  const _arr = onArrive;
  onArrive = function () {
    _arr.apply(this, arguments);
    if (cur !== HALLT) { avisada = null; return; }
    const d = p.y === 2 ? puertaEn(p.x, 1) : null;
    if (d && !d.abierta) { if (avisada !== d.id && !talking) { avisada = d.id; p.dir = 'up'; avisar(d); } }
    else avisada = null;
  };

  window.PASILLO_TALLERES = { id: HALLT, puertas: PUERTAS, cerradas };
})();
