// ===== NAVE ESPACIAL DEL COLEGIO 🚀 · donde se juega «La Nave del Saber» (como Among Us) =====
// Se carga en index.html ANTES de mision_colab.js:  <script src="nave_espacial.js"></script>
// La nave tiene 10 CUARTOS conectados por puertas (cada uno es un mapa del juego):
//
//                         [📡 Comunicaciones]
//                                 │
// (patio) ─ [🌿 laberinto → sendero] ─ [🛰️ base espacial → 📦 contenedor] ─ [🌀 pasillo de acceso → plataforma] ═✨═ [🍽️ Cafetería 🚨] ── [🧭 Navegación]
//                                 │
//   [🫧 Oxígeno] ─┐                │               ┌─ [🛡️ Escudos]
//                 ├──────── [ Pasillo ] ──────────┤
//   [⚡ Electricidad]┘         │       │           └─ [📹 Seguridad]
//                       [🔥 Motores] [☢️ Reactor]
//
// · En 7 cuartos hay una CONSOLA (estación). Para repararla hay que caminar hasta ella y pulsar ESPACIO: se abre la misión
//   con una pregunta de esa estación. Los saboteadores también deben estar ahí para sabotearla.
// · Cafetería: el BOTÓN DE EMERGENCIA 🚨 (llama a reunión) y el dispositivo 🤝 de la misión. Durante una reunión, todos los que
//   están en la nave son llevados a la Cafetería para votar.
// · Seguridad: las CÁMARAS 📹 muestran quién está en cada cuarto.
// · Todos usan TRAJE DE ASTRONAUTA: en grupos, cada equipo con su color (rojo, blanco, verde…); con todo el curso, uno por estudiante.
// · En cada cuarto se ve a los compañeros que están ahí (según lo que informa el servidor; no hay movimiento en tiempo real,
//   así que el servidor no se recarga). Nunca se muestra quién es saboteador.
// Servidor: GET /api/colab/nave · POST /api/colab/nave/cuarto (mision_colab_juegos.js).
// Usa del juego: MAPS, cur, p, V, MAP, T, ctx, rect, frame, SISMOS.drawPlayer (para dibujar tu traje), talking, locked, uiLock, action, dibujarLlaves, warp, toast, say, LOGROS.
(function () {
  'use strict';
  if (window.NAVE || typeof MAPS === 'undefined') return;

  // Los cuartos miden 23 × 11 (antes 15): CUARTOS se escribe en la medida antigua y se corre O casillas al centro
  // (las puertas de las paredes de los lados quedan en los bordes). La decoración se dibuja en la medida antigua, corrida.
  let W = 23; const H = 11, W0 = 15, O = 4, CONSOLA = 'Ꞩ', DECO = 'Ꞧ';
  const mx = x => x <= 0 ? x : x >= W0 - 1 ? x + 2 * O : x + O;
  // estaciones en el mismo orden que el servidor
  const ESTACIONES = [
    { nombre: 'Electricidad', emoji: '⚡', cuarto: 'nave_ele' }, { nombre: 'Motores', emoji: '🔥', cuarto: 'nave_mot' },
    { nombre: 'Reactor', emoji: '☢️', cuarto: 'nave_rea' }, { nombre: 'Navegación', emoji: '🧭', cuarto: 'nave_nav' },
    { nombre: 'Oxígeno', emoji: '🫧', cuarto: 'nave_oxi' }, { nombre: 'Escudos', emoji: '🛡️', cuarto: 'nave_esc' },
    { nombre: 'Comunicaciones', emoji: '📡', cuarto: 'nave_com' }
  ];
  const estDe = id => ESTACIONES.findIndex(e => e.cuarto === id);

  // ---------------------------------------------------------------------------------------------
  //  LOS CUARTOS
  //  puertas: [x, y, mapa destino, x llegada, y llegada, mirando, etiqueta]
  //  consola: { x, y, tipo: índice de estación | 'boton' | 'camaras' } · deco: casillas sólidas decoradas
  // ---------------------------------------------------------------------------------------------
  const CUARTOS = {
    nave: { nombre: 'Cafetería', emoji: '🍽️', piso: ['#4a5568', '#455063'], acento: '#4fd1ff',
      puertas: [[0, 5, 'patio', 1, 5, 'right', 'Patio'], [7, 0, 'nave_com', 7, 9, 'up', '📡 Comunicaciones'], [14, 5, 'nave_nav', 1, 5, 'right', '🧭 Navegación'], [7, 10, 'nave_pasillo', 7, 1, 'down', 'Pasillo']],
      consola: { x: 7, y: 5, tipo: 'boton' }, deco: [[3, 3], [11, 3], [3, 7], [11, 7]] },
    nave_pasillo: { nombre: 'Pasillo', emoji: '🚪', piso: ['#3a4256', '#363d50'], acento: '#ffd84a',
      puertas: [[7, 0, 'nave', 7, 9, 'up', '🍽️ Cafetería'], [0, 3, 'nave_oxi', 13, 5, 'left', '🫧 Oxígeno'], [0, 7, 'nave_ele', 13, 5, 'left', '⚡ Electricidad'],
        [14, 3, 'nave_esc', 1, 5, 'right', '🛡️ Escudos'], [14, 7, 'nave_seg', 1, 5, 'right', '📹 Seguridad'], [4, 10, 'nave_mot', 7, 1, 'down', '🔥 Motores'], [10, 10, 'nave_rea', 7, 1, 'down', '☢️ Reactor']],
      deco: [] },
    nave_com: { nombre: 'Comunicaciones', emoji: '📡', piso: ['#2f4858', '#2b4251'], acento: '#7dd3fc',
      puertas: [[7, 10, 'nave', 7, 1, 'down', '🍽️ Cafetería']], consola: { x: 7, y: 2, tipo: 6 }, deco: [[2, 2], [3, 2], [11, 2], [12, 2]] },
    nave_nav: { nombre: 'Navegación', emoji: '🧭', piso: ['#2c3e66', '#283960'], acento: '#a78bfa',
      puertas: [[0, 5, 'nave', 13, 5, 'left', '🍽️ Cafetería']], consola: { x: 11, y: 5, tipo: 3 }, deco: [[13, 3], [13, 4], [13, 5], [13, 6], [13, 7]] },
    nave_oxi: { nombre: 'Oxígeno', emoji: '🫧', piso: ['#2f5d50', '#2b5649'], acento: '#5eead4',
      puertas: [[14, 5, 'nave_pasillo', 1, 3, 'right', 'Pasillo']], consola: { x: 7, y: 2, tipo: 4 }, deco: [[2, 2], [2, 3], [4, 2], [10, 2], [12, 2], [12, 3], [2, 8], [12, 8]] },
    nave_ele: { nombre: 'Electricidad', emoji: '⚡', piso: ['#4a4430', '#443e2b'], acento: '#facc15',
      puertas: [[14, 5, 'nave_pasillo', 1, 7, 'right', 'Pasillo']], consola: { x: 7, y: 2, tipo: 0 }, deco: [[2, 2], [3, 2], [4, 2], [10, 2], [11, 2], [12, 2], [2, 8], [3, 8]] },
    nave_esc: { nombre: 'Escudos', emoji: '🛡️', piso: ['#2a3f6b', '#263a63'], acento: '#60a5fa',
      puertas: [[0, 5, 'nave_pasillo', 13, 3, 'left', 'Pasillo']], consola: { x: 7, y: 2, tipo: 5 }, deco: [[6, 5], [7, 5], [8, 5], [6, 6], [7, 6], [8, 6]] },
    nave_seg: { nombre: 'Seguridad', emoji: '📹', piso: ['#3b3b52', '#36364b'], acento: '#f472b6',
      puertas: [[0, 5, 'nave_pasillo', 13, 7, 'left', 'Pasillo']], consola: { x: 7, y: 2, tipo: 'camaras' }, deco: [[5, 2], [6, 2], [8, 2], [9, 2]] },
    nave_mot: { nombre: 'Motores', emoji: '🔥', piso: ['#4a3434', '#443030'], acento: '#fb923c',
      puertas: [[7, 0, 'nave_pasillo', 4, 9, 'up', 'Pasillo']], consola: { x: 7, y: 7, tipo: 1 }, deco: [[1, 3], [2, 3], [3, 3], [1, 4], [2, 4], [3, 4], [11, 3], [12, 3], [13, 3], [11, 4], [12, 4], [13, 4]] },
    nave_rea: { nombre: 'Reactor', emoji: '☢️', piso: ['#2f4a35', '#2b4431'], acento: '#4ade80',
      puertas: [[7, 0, 'nave_pasillo', 10, 9, 'up', 'Pasillo']], consola: { x: 7, y: 7, tipo: 2 }, deco: [[6, 3], [7, 3], [8, 3], [6, 4], [7, 4], [8, 4]] }
  };
  const esNave = id => !!CUARTOS[id];
  Object.keys(CUARTOS).forEach(id => {
    const c = CUARTOS[id];
    // llegada: junto a una puerta de pared lateral (x=1 o x=13) se queda junto a esa pared
    const ms = x => x <= 1 ? x : x >= W0 - 2 ? x + 2 * O : x + O;
    c.puertas.forEach(pp => { pp[0] = mx(pp[0]); if (CUARTOS[pp[2]]) pp[3] = ms(pp[3]); });
    if (c.consola) c.consola.x = mx(c.consola.x);
    c.deco0 = c.deco.map(d => d.slice());   // copia en la medida antigua, para la decoración (que se dibuja corrida)
    c.deco.forEach(d => { d[0] = mx(d[0]); });
  });

  Object.keys(CUARTOS).forEach(id => {
    const c = CUARTOS[id], A = [];
    for (let y = 0; y < H; y++) { const r = []; for (let x = 0; x < W; x++) r.push((y === 0 || y === H - 1 || x === 0 || x === W - 1) ? '#' : '.'); A.push(r); }
    const warps = {};
    c.puertas.forEach(([x, y, dest, ax, ay, dir]) => { A[y][x] = 'E'; warps[x + ',' + y] = [dest, ax, ay, dir]; });
    if (c.consola) A[c.consola.y][c.consola.x] = CONSOLA;
    c.deco.forEach(([x, y]) => { A[y][x] = DECO; });
    // utilería en los espacios nuevos de los lados (cajas de carga, tanques y plantas hidropónicas), lejos de las puertas
    c.extra = [];
    [[1, 2], [2, 2], [1, 3], [1, 7], [1, 8], [2, 8], [21, 2], [20, 2], [21, 3], [21, 7], [21, 8], [20, 8]].forEach(([x, y], i) => {
      const cerca = c.puertas.some(pp => Math.abs(pp[0] - x) + Math.abs(pp[1] - y) <= 2);
      if (!cerca && A[y][x] === '.') { A[y][x] = DECO; c.extra.push([x, y, i % 3]); }
    });
    const salidas = c.puertas.map(pp => pp[6]).join(' · ');
    const tipo = c.consola ? c.consola.tipo : null;
    MAPS[id] = { rows: A.map(r => r.join('')), fl: c.piso, warps,
      hint: '🚀 Nave · ' + c.emoji + ' ' + c.nombre + (typeof tipo === 'number' ? ' · usa la CONSOLA para reparar' : tipo === 'boton' ? ' · 🚨 botón de emergencia y 🤝 dispositivo de la misión' : tipo === 'camaras' ? ' · 📹 cámaras: quién está en cada cuarto' : '') + ' · puertas: ' + salidas };
  });
  // puerta en la reja izquierda del patio (la primera libre) → pasillo de acceso
  let PUERTA_PATIO = 5;
  if (MAPS.patio) {
    const P = MAPS.patio;
    const fila = [5, 4, 6, 3, 7, 16, 17].find(y => P.rows[y] && P.rows[y][0] === 'N' && P.rows[y][1] === '.');
    if (fila != null) {
      P.rows[fila] = 'E' + P.rows[fila].slice(1);
      P.warps['0,' + fila] = ['laberinto', 1, 7, 'right'];
      PUERTA_PATIO = fila;
      P.hint += ' · 🚀 una puerta de la reja izquierda lleva al pasillo de acceso a la NAVE ESPACIAL';
    }
  }

  // ---------------------------------------------------------------------------------------------
  //  DATOS DE LA PARTIDA (se consultan mientras estás en la nave)
  // ---------------------------------------------------------------------------------------------
  let ultimaAviso = '';
  let nave = null, off = 0, consultando = false, ultima = 0, ultimaAlarma = 0, ultimaReunion = 0;
  const uid = () => localStorage.getItem('rpgUserId') || '';
  const miNombre = () => localStorage.getItem('playerName') || '';
  const ahoraS = () => Date.now() + off;
  async function postCuarto(sala, cuarto) {
    try { await fetch('/api/colab/nave/cuarto', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sala, userId: uid(), cuarto }) }); } catch (e) {}
  }
  async function consultar() {
    if (consultando) return;
    consultando = true; ultima = Date.now();
    try {
      const r = await fetch('/api/colab/nave?userId=' + encodeURIComponent(uid()), { cache: 'no-store' });
      const d = await r.json();
      off = (d.now || Date.now()) - Date.now();
      nave = d.nave || null;
      if (nave && !nave.est) nave.est = [];                   // en lobby todavía no hay estaciones
      // ¡el profe abrió la nave! aviso a quien ya está recorriéndola
      if (nave && nave.estado !== 'fin' && !nave.unido && nave.id !== ultimaAviso && esNave(cur)) {
        if (ultimaAviso !== '') toast('🚀 ¡Tu profe activó LA NAVE DEL SABER! Únete en el dispositivo 🤝 de la Cafetería');
        ultimaAviso = nave.id;
      }
      if (!nave) ultimaAviso = null;
      if (nave && nave.alarma && nave.alarma.t !== ultimaAlarma) {
        if (ultimaAlarma && esNave(cur)) { try { if (window.SND) SND.play('wrong'); } catch (e) {} toast('⚠️ ¡SABOTAJE en ' + ESTACIONES[nave.alarma.est].nombre + '!'); }
        ultimaAlarma = nave.alarma.t;
      }
      // el servidor debe saber en qué cuarto estoy
      if (nave && nave.unido && nave.estado === 'jugando' && esNave(cur) && nave.cuarto !== cur) postCuarto(nave.sala, cur);
      // reunión de emergencia: todos a la Cafetería
      if (nave && nave.reunion && nave.reunion.fin !== ultimaReunion) {
        ultimaReunion = nave.reunion.fin;
        if (nave.unido && esNave(cur)) {
          try { if (window.SND) SND.play('mission'); } catch (e) {}
          try { if (window.LOGROS) LOGROS.cerrarMG(); } catch (e) {}
          toast('🚨 ¡REUNIÓN DE EMERGENCIA! Todos a la Cafetería a votar');
          if (cur !== 'nave') warp('nave', 11, 7, 'up');
          const sala = nave.sala;
          setTimeout(() => { if (window.MISION_COLAB) MISION_COLAB.abrir(sala); }, 900);
        }
      }
    } catch (e) {}
    consultando = false;
  }
  let anterior = '';
  setInterval(() => {
    if (cur !== anterior) {                                   // cambié de mapa
      const salio = esNave(anterior) && !esNave(cur);
      anterior = cur;
      if (nave && nave.unido && nave.estado === 'jugando') {
        if (esNave(cur)) postCuarto(nave.sala, cur);
        else if (salio) postCuarto(nave.sala, 'fuera');
      }
      if (esNave(cur)) consultar();
    }
    if (!esNave(cur) || document.visibilityState !== 'visible') return;
    if (Date.now() - ultima > 3000) consultar();
  }, 300);

  // ---------------------------------------------------------------------------------------------
  //  DIBUJO
  // ---------------------------------------------------------------------------------------------
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function emoji(g, txt, x, y, size) { g.font = size + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#000'; g.fillText(txt, x, y); }
  function etiqueta(g, txt, x, y, color, fondo, size) {
    g.font = 'bold ' + (size || 7) + 'px "Courier New", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const w = g.measureText(txt).width + 6, h = (size || 7) + 4;
    g.fillStyle = fondo || 'rgba(0,0,0,.6)'; rr(g, x - w / 2, y - h / 2, w, h, 3); g.fill();
    g.fillStyle = color || '#e6f7ff'; g.fillText(txt, x, y + 0.5);
  }
  const estrellas = Array.from({ length: 50 }, (_, i) => ({ x: (i * 97) % 480, y: (i * 53) % 352, v: 0.2 + (i % 5) * 0.15 }));

  function paredes(g, c, t) {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (!(y === 0 || y === H - 1 || x === 0 || x === W - 1)) continue;
      const X = x * 32, Y = y * 32, puerta = c.puertas.find(pp => pp[0] === x && pp[1] === y);
      g.fillStyle = '#222b3b'; g.fillRect(X, Y, 32, 32);
      g.fillStyle = '#2d384c'; g.fillRect(X + 2, Y + 2, 28, 28);
      g.fillStyle = '#46546e'; [[5, 5], [26, 5], [5, 26], [26, 26]].forEach(([a, b]) => g.fillRect(X + a - 1, Y + b - 1, 2, 2));
      if (puerta) {                                           // puerta corrediza
        g.fillStyle = '#11161f'; g.fillRect(X + 3, Y + 3, 26, 26);
        g.fillStyle = '#5b6b85'; g.fillRect(X + 4, Y + 4, 11, 24); g.fillRect(X + 17, Y + 4, 11, 24);
        g.fillStyle = c.acento; g.fillRect(X + 15, Y + 4, 2, 24);
        g.fillStyle = 'rgba(255,216,74,.8)'; for (let k = 0; k < 4; k++) g.fillRect(X + 5 + k * 6, Y + 27, 3, 2);
      } else if ((x + y) % 3 === 0) { g.fillStyle = c.acento; g.globalAlpha = 0.35 + 0.25 * Math.sin(t / 600 + x); g.fillRect(X + 12, Y + 14, 8, 3); g.globalAlpha = 1; }
    }
    // carteles de las puertas
    c.puertas.forEach(([x, y, dest, , , , txt]) => {
      const X = x * 32 + 16, Y = y * 32 + 16;
      const tx = x === 0 ? X + 34 : x === W - 1 ? X - 34 : X, ty = y === 0 ? Y + 24 : y === H - 1 ? Y - 24 : Y - 22;
      const k = estDe(dest), listo = nave && k >= 0 && nave.est[k] && nave.est[k].got >= nave.est[k].need;
      etiqueta(g, txt + (listo ? ' ✅' : ''), tx, ty, listo ? '#7dff9b' : '#ffd84a', 'rgba(10,12,24,.75)', 7);
    });
  }
  function consola(g, X, Y, k, t) {
    const e = nave && nave.est[k], listo = e && e.got >= e.need, sab = nave && nave.alarma && nave.alarma.est === k && ahoraS() - nave.alarma.t < 8000;
    const par = sab && Math.floor(t / 250) % 2;
    g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(X + 16, Y + 30, 14, 3, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#273246'; rr(g, X + 1, Y + 8, 30, 22, 4); g.fill();
    g.fillStyle = par ? '#e74c3c' : listo ? '#1e8449' : '#123c5a'; rr(g, X + 4, Y + 2, 24, 16, 3); g.fill();
    g.strokeStyle = par ? '#ffb3b3' : listo ? '#7dff9b' : '#4fd1ff'; g.lineWidth = 1.5; g.stroke();
    emoji(g, listo ? '✅' : ESTACIONES[k].emoji, X + 16, Y + 10, 11);
    if (e) { g.fillStyle = '#111'; g.fillRect(X + 3, Y + 24, 26, 4); g.fillStyle = listo ? '#2ecc71' : sab ? '#e74c3c' : '#4fd1ff'; g.fillRect(X + 3, Y + 24, 26 * Math.min(1, e.got / (e.need || 1)), 4); }
    etiqueta(g, 'CONSOLA · ' + ESTACIONES[k].nombre.toUpperCase() + (e ? ' ' + e.got + '/' + e.need : ''), X + 16, Y - 6, sab ? '#ffb3b3' : '#e6f7ff');
    if (!talking && !uiLock && !listo && Math.abs(p.x * 32 - X) + Math.abs(p.y * 32 - Y) <= 64) etiqueta(g, 'ESPACIO: reparar', X + 16, Y + 40, '#ffd84a', 'rgba(10,12,24,.8)', 7);
  }
  function decoracion(g, id, c, t) {
    const pulso = 0.5 + 0.5 * Math.sin(t / 300);
    const bloque = (x, y, col, borde) => { g.fillStyle = col; rr(g, x * 32 + 2, y * 32 + 2, 28, 28, 4); g.fill(); if (borde) { g.strokeStyle = borde; g.lineWidth = 1.5; g.stroke(); } };
    if (id === 'nave') {
      c.deco.forEach(([x, y]) => {                            // mesas redondas con pisos
        g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x * 32 + 16, y * 32 + 26, 18, 5, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#d6dde8'; g.beginPath(); g.ellipse(x * 32 + 16, y * 32 + 14, 17, 11, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#b7c1d1'; g.beginPath(); g.ellipse(x * 32 + 16, y * 32 + 16, 17, 9, 0, 0, Math.PI); g.fill();
        [[-22, 4], [22, 4], [0, -16], [0, 22]].forEach(([a, b]) => { g.fillStyle = '#7c8aa5'; g.beginPath(); g.arc(x * 32 + 16 + a, y * 32 + 14 + b, 4, 0, Math.PI * 2); g.fill(); });
      });
      // botón de emergencia
      const X = 7 * 32, Y = 5 * 32;
      g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(X + 16, Y + 28, 18, 5, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#d6dde8'; g.beginPath(); g.ellipse(X + 16, Y + 18, 18, 11, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#8f9bb3'; g.beginPath(); g.ellipse(X + 16, Y + 14, 9, 6, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = nave && nave.reunion ? (Math.floor(t / 200) % 2 ? '#ff3b3b' : '#a30000') : '#e3342f'; g.beginPath(); g.ellipse(X + 16, Y + 10, 7, 5, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(X + 14, Y + 8, 2.5, 1.5, 0, 0, Math.PI * 2); g.fill();
      etiqueta(g, '🚨 EMERGENCIA', X + 16, Y - 6, '#ffb3b3', 'rgba(60,0,0,.75)', 7);
      // pantalla de reparación en la pared de arriba
      g.fillStyle = '#0b1020'; rr(g, 2 * 32 + 4, 4, 4 * 32 - 8, 24, 3); g.fill(); g.strokeStyle = c.acento; g.lineWidth = 1; g.stroke();
      const rep = nave ? nave.rep : 0;
      g.fillStyle = '#123c5a'; g.fillRect(2 * 32 + 10, 18, 4 * 32 - 20, 6); g.fillStyle = rep >= 1 ? '#2ecc71' : '#4fd1ff'; g.fillRect(2 * 32 + 10, 18, (4 * 32 - 20) * rep, 6);
      g.fillStyle = '#9fe7ff'; g.font = 'bold 7px "Courier New", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('NAVE REPARADA: ' + Math.round(rep * 100) + '%', 4 * 32, 11);
      // estado de las 7 estaciones en la pared derecha de arriba
      g.fillStyle = '#0b1020'; rr(g, 9 * 32 + 4, 4, 4 * 32 - 8, 24, 3); g.fill(); g.strokeStyle = c.acento; g.stroke();
      ESTACIONES.forEach((e, i) => { const ee = nave && nave.est[i]; g.fillStyle = ee && ee.got >= ee.need ? '#2ecc71' : ee && nave.alarma && nave.alarma.est === i && ahoraS() - nave.alarma.t < 8000 ? '#e74c3c' : '#4fd1ff'; g.fillRect(9 * 32 + 10 + i * 16, 10, 12, 12); });
      return;
    }
    if (id === 'nave_pasillo') {
      g.fillStyle = 'rgba(255,216,74,.10)'; g.fillRect(32, 4 * 32, W * 32 - 64, 3 * 32);
      for (let x = 2; x < W - 1; x += 2) { g.fillStyle = 'rgba(255,216,74,' + (0.25 + 0.25 * Math.sin(t / 300 - x)) + ')'; g.fillRect(x * 32 + 8, 5 * 32 + 14, 12, 4); }
      return;
    }
    if (id === 'nave_com') {
      [[2, 2], [11, 2]].forEach(([x, y]) => {                // antenas parabólicas
        g.fillStyle = '#556482'; g.fillRect(x * 32 + 30, y * 32 + 16, 4, 16);
        g.fillStyle = '#cbd5e1'; g.beginPath(); g.ellipse(x * 32 + 32, y * 32 + 14, 26, 12, -0.3, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#94a3b8'; g.beginPath(); g.arc(x * 32 + 32, y * 32 + 14, 4, 0, Math.PI * 2); g.fill();
        for (let k = 1; k <= 3; k++) { g.strokeStyle = 'rgba(125,211,252,' + (((t / 600 + k / 3) % 1) < 0.5 ? 0.6 : 0.2) + ')'; g.lineWidth = 1.5; g.beginPath(); g.arc(x * 32 + 32, y * 32 + 2, 6 + k * 6, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
      });
      return;
    }
    if (id === 'nave_nav') {
      g.save(); g.fillStyle = '#05081a'; g.fillRect(13 * 32, 3 * 32, 32, 5 * 32); g.beginPath(); g.rect(13 * 32, 3 * 32, 32, 5 * 32); g.clip();
      estrellas.forEach(s => { const y = (s.y + t * s.v * 0.05) % 160; g.fillStyle = '#fff'; g.fillRect(13 * 32 + s.x % 30, 3 * 32 + y, 2, 2); });
      g.fillStyle = '#c084fc'; g.beginPath(); g.arc(13 * 32 + 20, 3 * 32 + 60 + Math.sin(t / 2000) * 10, 12, 0, Math.PI * 2); g.fill();
      g.restore();
      g.strokeStyle = '#a78bfa'; g.lineWidth = 2; g.strokeRect(13 * 32 + 1, 3 * 32 + 1, 30, 5 * 32 - 2);
      [[9, 4], [9, 6]].forEach(([x, y]) => { g.fillStyle = '#334155'; rr(g, x * 32 + 6, y * 32 + 6, 20, 20, 6); g.fill(); g.fillStyle = '#475569'; rr(g, x * 32 + 8, y * 32 + 2, 16, 10, 4); g.fill(); });
      return;
    }
    if (id === 'nave_oxi') {
      c.deco.forEach(([x, y]) => {
        if (y === 8) { emoji(g, '🌿', x * 32 + 16, y * 32 + 14, 22); return; }
        bloque(x, y, '#cbd5e1'); g.fillStyle = '#14b8a6'; g.fillRect(x * 32 + 8, y * 32 + 8, 16, 18); g.fillStyle = '#0f766e'; g.font = 'bold 8px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('O₂', x * 32 + 16, y * 32 + 17);
      });
      for (let k = 0; k < 10; k++) { const y = (t / 30 + k * 37) % 300; g.strokeStyle = 'rgba(94,234,212,.5)'; g.lineWidth = 1; g.beginPath(); g.arc(60 + k * 40, 330 - y, 3 + (k % 3), 0, Math.PI * 2); g.stroke(); }
      return;
    }
    if (id === 'nave_ele') {
      c.deco.forEach(([x, y]) => {
        bloque(x, y, '#3f3f46', '#facc15');
        for (let k = 0; k < 3; k++) { g.fillStyle = (Math.floor(t / 300) + k + x) % 3 ? '#22c55e' : '#ef4444'; g.fillRect(x * 32 + 7 + k * 7, y * 32 + 8, 4, 4); }
        g.fillStyle = '#18181b'; g.fillRect(x * 32 + 6, y * 32 + 16, 20, 8);
      });
      g.strokeStyle = '#facc15'; g.lineWidth = 2; g.beginPath(); g.moveTo(5 * 32, 2 * 32 + 16); g.bezierCurveTo(6 * 32, 4 * 32, 8 * 32, 4 * 32, 9 * 32 + 32, 2 * 32 + 16); g.stroke();
      if (Math.floor(t / 120) % 9 === 0) { g.fillStyle = '#fde047'; g.beginPath(); g.moveTo(7 * 32 + 16, 3 * 32 + 20); g.lineTo(7 * 32 + 10, 3 * 32 + 30); g.lineTo(7 * 32 + 18, 3 * 32 + 28); g.lineTo(7 * 32 + 12, 3 * 32 + 40); g.lineTo(7 * 32 + 24, 3 * 32 + 26); g.lineTo(7 * 32 + 17, 3 * 32 + 28); g.closePath(); g.fill(); }
      for (let x = 1; x < W - 1; x++) { g.fillStyle = x % 2 ? 'rgba(250,204,21,.25)' : 'rgba(0,0,0,.25)'; g.fillRect(x * 32, 9 * 32 + 26, 32, 6); }
      return;
    }
    if (id === 'nave_esc') {
      g.save(); g.translate(7 * 32 + 16, 6 * 32);
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + t / 1500; g.fillStyle = 'rgba(96,165,250,' + (0.25 + 0.2 * pulso) + ')'; g.beginPath();
        for (let v = 0; v < 6; v++) { const b = v * Math.PI / 3; g.lineTo(Math.cos(a) * 30 + Math.cos(b) * 14, Math.sin(a) * 30 + Math.sin(b) * 14); } g.closePath(); g.fill(); }
      g.fillStyle = '#1e3a8a'; g.beginPath(); g.arc(0, 0, 26, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#93c5fd'; g.lineWidth = 3; g.stroke();
      g.restore(); emoji(g, '🛡️', 7 * 32 + 16, 6 * 32, 22);
      return;
    }
    if (id === 'nave_seg') {
      for (let k = 0; k < 4; k++) {                           // pared de monitores
        const x = [5, 6, 8, 9][k] * 32;
        g.fillStyle = '#111827'; rr(g, x + 2, 2 * 32 + 2, 28, 22, 3); g.fill();
        g.fillStyle = Math.floor(t / 900 + k) % 4 ? '#1f3a5f' : '#2d4f7c'; g.fillRect(x + 5, 2 * 32 + 5, 22, 16);
        g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(x + 5, 2 * 32 + 5 + ((t / 30 + k * 7) % 16), 22, 1);
        g.fillStyle = '#ef4444'; g.fillRect(x + 6, 2 * 32 + 6, 3, 3);
      }
      g.fillStyle = '#111827'; rr(g, 7 * 32 + 2, 2 * 32 + 2, 28, 22, 3); g.fill();
      g.fillStyle = '#831843'; g.fillRect(7 * 32 + 5, 2 * 32 + 5, 22, 16); emoji(g, '📹', 7 * 32 + 16, 2 * 32 + 13, 12);
      g.fillStyle = '#334155'; rr(g, 5 * 32, 3 * 32 + 6, 5 * 32, 14, 4); g.fill();
      return;
    }
    if (id === 'nave_mot') {
      [[1, 3], [11, 3]].forEach(([x, y]) => {
        g.fillStyle = '#64748b'; rr(g, x * 32 + 2, y * 32 + 4, 92, 56, 10); g.fill(); g.strokeStyle = '#fb923c'; g.lineWidth = 2; g.stroke();
        g.fillStyle = '#334155'; for (let k = 0; k < 3; k++) g.fillRect(x * 32 + 14 + k * 26, y * 32 + 12, 14, 40);
        const fx = x * 32 + 48;
        g.fillStyle = 'rgba(251,146,60,' + (0.5 + 0.4 * pulso) + ')'; g.beginPath(); g.moveTo(fx - 18, y * 32 + 60); g.quadraticCurveTo(fx, y * 32 + 92 + pulso * 10, fx + 18, y * 32 + 60); g.fill();
        g.fillStyle = 'rgba(253,224,71,.8)'; g.beginPath(); g.moveTo(fx - 9, y * 32 + 60); g.quadraticCurveTo(fx, y * 32 + 78 + pulso * 6, fx + 9, y * 32 + 60); g.fill();
      });
      return;
    }
    if (id === 'nave_rea') {
      const X = 7 * 32 + 16, Y = 4 * 32;
      g.fillStyle = 'rgba(74,222,128,' + (0.15 + 0.2 * pulso) + ')'; g.beginPath(); g.arc(X, Y, 56, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#14532d'; rr(g, 6 * 32 + 2, 3 * 32 + 2, 92, 60, 12); g.fill(); g.strokeStyle = '#4ade80'; g.lineWidth = 3; g.stroke();
      g.fillStyle = 'rgba(134,239,172,' + (0.6 + 0.4 * pulso) + ')'; g.beginPath(); g.arc(X, Y, 18 + pulso * 3, 0, Math.PI * 2); g.fill();
      emoji(g, '☢️', X, Y, 18);
    }
  }
  // ---- ASTRONAUTA con traje espacial (mismo estilo pixel que los personajes del juego) ----
  // color = color del traje (el de su equipo, o uno propio si juega todo el curso). El casco lleva una franja del mismo color.
  function oscurecer(hex, f) { const n = parseInt(hex.slice(1), 16); const c = k => Math.max(0, Math.min(255, Math.round(((n >> k) & 255) * f))); return 'rgb(' + c(16) + ',' + c(8) + ',' + c(0) + ')'; }
  function astronauta(x, y, color, dir, walk) {   // 🧍 mismo tamaño que el resto de los personajes (personajes_escala.js)
    if (window.PJ && !PJ.dentro && PJ.activo()) return PJ.envolver(x, y, () => astronauta(x, y, color, dir, walk));
    const o = walk ? (frame >> 3 & 1) * 2 : 0, borde = oscurecer(color, 0.55), luz = '#f5f7fa', mochila = '#9aa5b1', bota = '#4a4f5a', guante = '#e3e8ee';
    rect(x + 7, y + 29, 18, 3, 'rgba(0,0,0,.25)');                                   // sombra
    if (dir === 'left') { rect(x + 20, y + 12, 6, 11, borde); rect(x + 21, y + 13, 4, 9, mochila); }
    if (dir === 'right') { rect(x + 6, y + 12, 6, 11, borde); rect(x + 7, y + 13, 4, 9, mochila); }
    // piernas y botas
    rect(x + 8, y + 21 + o / 2, 8, 9, borde); rect(x + 16, y + 21 - o / 2, 8, 9, borde);
    rect(x + 9, y + 22 + o / 2, 6, 5, color); rect(x + 17, y + 22 - o / 2, 6, 5, color);
    rect(x + 9, y + 27 + o / 2, 6, 3, bota); rect(x + 17, y + 27 - o / 2, 6, 3, bota);
    // brazos con guantes
    rect(x + 3, y + 13, 6, 10, borde); rect(x + 23, y + 13, 6, 10, borde);
    rect(x + 4, y + 14, 4, 6, color); rect(x + 24, y + 14, 4, 6, color);
    rect(x + 4, y + 20, 4, 3, guante); rect(x + 24, y + 20, 4, 3, guante);
    // torso
    rect(x + 7, y + 12, 18, 12, borde); rect(x + 8, y + 13, 16, 10, color);
    rect(x + 8, y + 21, 16, 2, bota);                                                 // cinturón
    if (dir === 'down') { rect(x + 12, y + 15, 8, 4, '#cfd8dc'); rect(x + 13, y + 16, 2, 2, '#e74c3c'); rect(x + 17, y + 16, 2, 2, '#2ecc71'); }
    if (dir === 'up') { rect(x + 9, y + 12, 14, 11, borde); rect(x + 10, y + 13, 12, 9, mochila); rect(x + 12, y + 15, 8, 2, '#cfd8dc'); rect(x + 12, y + 18, 8, 2, '#cfd8dc'); }
    // casco
    rect(x + 8, y + 1, 16, 13, '#5f6b77');
    rect(x + 9, y + 2, 14, 11, luz); rect(x + 10, y + 1, 12, 1, luz);
    rect(x + 9, y + 2, 14, 2, color === '#ecf0f1' ? '#90a4ae' : color);              // franja del equipo
    if (dir === 'down') { rect(x + 11, y + 5, 10, 7, '#c9a227'); rect(x + 12, y + 6, 8, 5, '#1b2a4a'); rect(x + 13, y + 7, 3, 2, '#7fb3ff'); }
    else if (dir === 'left') { rect(x + 8, y + 5, 8, 7, '#c9a227'); rect(x + 8, y + 6, 7, 5, '#1b2a4a'); rect(x + 9, y + 7, 2, 2, '#7fb3ff'); }
    else if (dir === 'right') { rect(x + 16, y + 5, 8, 7, '#c9a227'); rect(x + 17, y + 6, 7, 5, '#1b2a4a'); rect(x + 21, y + 7, 2, 2, '#7fb3ff'); }
    else { rect(x + 13, y + 8, 6, 2, '#cfd8dc'); }
    rect(x + 22, y + 1, 1, 3, '#5f6b77'); rect(x + 21, y, 3, 1, '#e74c3c');            // antena
  }
  // compañeros que están en este cuarto (según el servidor): astronautas quietos con su nombre
  function companeros(g, id, t) {
    if (!nave || !nave.cuartos) return;
    const gente = (nave.cuartos[id] || []).filter(x => !x.f && x.n !== miNombre());
    const libres = [];
    for (let y = 2; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (MAP[y][x] === '.' && !(x === p.x && y === p.y)) libres.push([x, y]);
    if (!libres.length) return;
    gente.slice(0, 12).forEach((x, i) => {
      let h = 0; for (const ch of x.n) h = (h * 17 + ch.charCodeAt(0)) >>> 0;
      const [cx, cy] = libres[(h + i * 7) % libres.length];
      const dirs = ['down', 'left', 'right', 'down'];
      astronauta(cx * 32, cy * 32 + Math.round(Math.sin(t / 500 + i)), x.c || '#ecf0f1', dirs[(h >> 3) % 4], false);
      etiqueta(g, x.n.split(' ')[0], cx * 32 + 16, cy * 32 - 5, '#fff', 'rgba(0,0,0,.6)', 6);
    });
  }

  // =============================================================================================
  //  🌀 PASILLO DE ACCESO (puro tecnología) y TELETRANSPORTADOR
  //  patio → [pasillo de acceso: servidores, escáner, vitrinas con trajes] → plataforma → ✨ → Cafetería de la nave
  //  Al pisar la plataforma, un rayo te teletransporta y llegas a la nave ya con tu traje de astronauta.
  // =============================================================================================
  const AW = 26, AH = 11, PLAT = [23, 5];                      // plataforma al final del pasillo
  const ACC = [];
  for (let y = 0; y < AH; y++) { const r = []; for (let x = 0; x < AW; x++) r.push((y === 0 || y === AH - 1 || x === 0 || x === AW - 1) ? '#' : '.'); ACC.push(r); }
  ACC[5][0] = 'E';                                             // puerta al patio
  const RACKS = [[3, 1], [4, 1], [8, 1], [9, 1], [15, 1], [16, 1], [5, 9], [6, 9], [10, 9], [11, 9], [17, 9], [18, 9]];
  const VITRINAS = [[19, 1], [20, 1], [21, 1]];
  const POSTES_ESCANER = [[13, 3], [13, 7]], EMISORES = [[23, 3], [23, 7]], FONDO = [[24, 4], [24, 5], [24, 6]];   // FONDO: el pasillo termina en la plataforma
  [...RACKS, ...VITRINAS, ...POSTES_ESCANER, ...EMISORES, ...FONDO].forEach(([x, y]) => { ACC[y][x] = DECO; });
  MAPS.nave_acceso = {
    rows: ACC.map(r => r.join('')), fl: ['#18202f', '#1b2435'],
    hint: '🌀 Pasillo de acceso a la nave · camina hasta la PLATAFORMA del fondo para teletransportarte (llegarás con tu traje de astronauta) · la puerta de la izquierda vuelve al patio',
    warps: { '0,5': ['patio', 1, 5, 'right'] }
  };
  // la Cafetería ya no sale al patio: su puerta izquierda es el teletransportador de vuelta
  CUARTOS.nave.puertas[0] = [0, 5, 'nave_acceso', PLAT[0] - 2, PLAT[1], 'left', '🌀 Teletransportador'];
  MAPS.nave.warps['0,5'] = ['nave_acceso', PLAT[0] - 2, PLAT[1], 'left'];
  MAPS.nave.hint = MAPS.nave.hint.replace('Patio', '🌀 Teletransportador');

  // =============================================================================================
  //  🛰️ EXTERIOR · BASE ESPACIAL DEL COLEGIO (transición suave entre el colegio y la nave)
  //  patio → [jardín con camino que se va volviendo tecnológico, faroles, paneles solares, antena y un cohete]
  //        → 📦 CONTENEDOR DEL FUTURO → 🌀 pasillo de acceso → plataforma → nave
  // =============================================================================================
  const EW = 32, EH = 16, EY = 8;                              // EY: fila del camino (puerta del patio y del contenedor)
  const CONT = { x: 20, y: 5, w: 9, h: 6 };                    // el contenedor (sólido); su puerta está en la cara izquierda
  const CPUERTA = [CONT.x, EY];
  const EXT = [];
  for (let y = 0; y < EH; y++) { const r = []; for (let x = 0; x < EW; x++) r.push((y === 0 || y === EH - 1 || x === 0 || x === EW - 1) ? 'T' : '.'); EXT.push(r); }
  for (let y = CONT.y; y < CONT.y + CONT.h; y++) for (let x = CONT.x; x < CONT.x + CONT.w; x++) EXT[y][x] = DECO;
  const FAROLES = [[5, 6], [5, 10], [10, 6], [10, 10], [15, 6], [15, 10]];
  const PANELES = [[2, 2], [3, 2], [4, 2], [2, 3], [3, 3], [4, 3]];
  const ANTENA = [[13, 2]], COHETE = [[25, 13], [25, 14]], TORRE = [[29, 3]];
  [...FAROLES, ...PANELES, ...ANTENA, ...COHETE, ...TORRE].forEach(([x, y]) => { EXT[y][x] = DECO; });
  [[8, 2], [17, 2], [2, 12], [7, 13], [12, 12], [18, 13], [30, 12]].forEach(([x, y]) => { EXT[y][x] = 'T'; });   // árboles: todavía estamos en el colegio
  EXT[EY][0] = 'E'; EXT[CPUERTA[1]][CPUERTA[0]] = 'E';
  MAPS.nave_exterior = {
    rows: EXT.map(r => r.join('')), fl: ['#6fbf4f', '#67b648'],
    hint: '🛰️ Base espacial del colegio · sigue el camino hasta el 📦 CONTENEDOR del fondo para entrar al pasillo de la nave · la puerta de la izquierda vuelve al patio',
    warps: { ['0,' + EY]: ['patio', 1, PUERTA_PATIO, 'right'], [CPUERTA[0] + ',' + CPUERTA[1]]: ['nave_acceso', 1, 5, 'right'] }
  };
  if (MAPS.patio && MAPS.patio.warps['0,' + PUERTA_PATIO]) {
    MAPS.patio.warps['0,' + PUERTA_PATIO] = ['nave_exterior', 1, EY, 'right'];
    MAPS.patio.hint = MAPS.patio.hint.replace('lleva al pasillo de acceso a la NAVE ESPACIAL', 'lleva a la BASE ESPACIAL (y a la nave)');
  }
  MAPS.nave_acceso.warps['0,5'] = ['nave_exterior', CPUERTA[0] - 1, CPUERTA[1], 'left'];
  MAPS.nave_acceso.hint = MAPS.nave_acceso.hint.replace('vuelve al patio', 'vuelve a la base espacial');

  // =============================================================================================
  //  🌿 LABERINTO DE ARBUSTOS + SENDERO (entre el patio y la base espacial)
  //  patio → [🌿 laberinto de arbustos] → [sendero entre árboles y flores] → 🛰️ base espacial
  //  El laberinto es siempre el mismo para todos (se genera con una semilla fija) y tiene algunos atajos.
  // =============================================================================================
  const MCX = 14, MCY = 8;                                     // celdas del laberinto
  const MW = MCX * 2 + 1, LW2 = MW + 12, LH = MCY * 2 + 1;     // 29 de laberinto + 12 de sendero · 17 de alto
  const LENT = 7, LSAL = 9, LPUERTA = 8;                       // fila de entrada, de salida del laberinto y puerta a la base
  const SETO = DECO;
  const LAB = [];
  for (let y = 0; y < LH; y++) { const r = []; for (let x = 0; x < LW2; x++) r.push(x < MW ? SETO : ((y === 0 || y === LH - 1 || x === LW2 - 1) ? 'T' : '.')); LAB.push(r); }
  (function generar() {
    let s = 20261113; const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
    const vis = Array.from({ length: MCY }, () => Array(MCX).fill(false));
    const pila = [[0, 3]]; vis[3][0] = true; LAB[7][1] = '.';
    while (pila.length) {
      const [cx, cy] = pila[pila.length - 1];
      const vec = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => { const nx = cx + dx, ny = cy + dy; return nx >= 0 && ny >= 0 && nx < MCX && ny < MCY && !vis[ny][nx]; });
      if (!vec.length) { pila.pop(); continue; }
      const [dx, dy] = vec[Math.floor(rnd() * vec.length)], nx = cx + dx, ny = cy + dy;
      vis[ny][nx] = true;
      LAB[cy * 2 + 1 + dy][cx * 2 + 1 + dx] = '.'; LAB[ny * 2 + 1][nx * 2 + 1] = '.';
      pila.push([nx, ny]);
    }
    for (let k = 0, n = 0; k < 400 && n < 9; k++) {             // algunos atajos para que no sea frustrante
      const x = 2 + Math.floor(rnd() * (MW - 4)), y = 2 + Math.floor(rnd() * (LH - 4));
      if (LAB[y][x] !== SETO) continue;
      const h = LAB[y][x - 1] === '.' && LAB[y][x + 1] === '.' && LAB[y - 1][x] === SETO && LAB[y + 1][x] === SETO;
      const v = LAB[y - 1][x] === '.' && LAB[y + 1][x] === '.' && LAB[y][x - 1] === SETO && LAB[y][x + 1] === SETO;
      if (h || v) { LAB[y][x] = '.'; n++; }
    }
  })();
  LAB[LENT][0] = 'E';                                          // entrada desde el patio
  LAB[LSAL][MW - 1] = '.';                                     // salida del laberinto → sendero
  LAB[LPUERTA][LW2 - 1] = 'E';                                 // final del sendero → base espacial
  const ARBOLES_SENDERO = [[31, 2], [34, 3], [38, 2], [30, 14], [33, 13], [37, 14], [39, 11], [35, 6]];
  ARBOLES_SENDERO.forEach(([x, y]) => { LAB[y][x] = 'T'; });
  const SENDERO = [[MW - 1, LSAL], [31, LSAL], [31, 11], [34, 11], [34, 9], [37, 9], [37, LPUERTA], [LW2 - 1, LPUERTA]];   // camino que serpentea
  MAPS.laberinto = {
    rows: LAB.map(r => r.join('')), fl: ['#79c257', '#71b950'],
    hint: '🌿 Laberinto de arbustos · encuentra la salida y sigue el sendero hasta la 🛰️ BASE ESPACIAL · la puerta de la izquierda vuelve al patio',
    warps: { ['0,' + LENT]: ['patio', 1, PUERTA_PATIO, 'right'], [(LW2 - 1) + ',' + LPUERTA]: ['nave_exterior', 1, EY, 'right'] }
  };
  if (MAPS.patio && MAPS.patio.warps['0,' + PUERTA_PATIO]) {
    MAPS.patio.warps['0,' + PUERTA_PATIO] = ['laberinto', 1, LENT, 'right'];
    MAPS.patio.hint = MAPS.patio.hint.replace('lleva a la BASE ESPACIAL (y a la nave)', 'lleva al 🌿 LABERINTO de arbustos (y a la base espacial)');
  }
  MAPS.nave_exterior.warps['0,' + EY] = ['laberinto', LW2 - 2, LPUERTA, 'left'];
  MAPS.nave_exterior.hint = MAPS.nave_exterior.hint.replace('vuelve al patio', 'vuelve al sendero y al laberinto');

  // cronómetro del laberinto
  let labInicio = 0, labMejor = 0;
  try { labMejor = +localStorage.getItem('laberintoMejor') || 0; } catch (e) {}
  setInterval(() => {
    if (cur !== 'laberinto') { labInicio = 0; return; }
    if (p.x <= 2 && !labInicio) labInicio = performance.now();
    if (labInicio > 0 && p.x >= MW - 1) {                    // -1 = ya avisó: solo una vez por recorrido
      const sg = Math.round((performance.now() - labInicio) / 1000); labInicio = -1;
      const record = !labMejor || sg < labMejor;
      if (record) { labMejor = sg; try { localStorage.setItem('laberintoMejor', sg); } catch (e) {} }
      toast('🌿 ¡Saliste del laberinto en ' + sg + ' s!' + (record ? ' 🏆 ¡Tu mejor tiempo!' : ' (tu récord: ' + labMejor + ' s)'));
      try { if (window.SND) SND.play('diamond'); } catch (e) {}
    }
    if (labInicio === -1 && p.x <= 2) labInicio = 0;
  }, 150);

  const hashT = (x, y) => { let h = x * 374761393 + y * 668265263; h = (h ^ (h >> 13)) * 1274126177; return ((h ^ (h >> 16)) >>> 0) / 4294967295; };
  // ---------------------------------------------------------------------------------------------
  //  SENDEROS DE TIERRA con detalle (los usa también naturaleza.js)
  //  Recibe TODAS las líneas de un mapa y las pinta por capas (sombra → borde → tierra → huella gastada → detalles):
  //  así los cruces y desvíos se funden en un solo camino, sin que un borde quede encima de otro.
  // ---------------------------------------------------------------------------------------------
  let setosCv = null;
  function pintarSetos() {
    const W = MW * 32, H = LH * 32 + 8, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d'), img = g.createImageData(W, H), P = img.data;
    const esS = (x, y) => x >= 0 && y >= 0 && x < MW && y < LH && LAB[y][x] === SETO;
    const hx = c => [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16));
    const C = { hueco: hx('#2c6e33'), sombra: hx('#2f7d40'), base: hx('#3f9a4a'), medio: hx('#57b45a'), luz: hx('#8fdc6e'), borde: hx('#28663a'),
      frente: hx('#2d7434'), frente2: hx('#245f2a'), pie: hx('#1d4e24') };
    const rnd = (a, b) => { let n = (a * 374761393 + b * 668265263) | 0; n = (n ^ (n >>> 13)) * 1274126177 | 0; return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
    const G = 9;                                                           // racimos de hojas en una grilla del mundo (así se unen entre casillas)
    const racimo = (gx, gy) => ({ x: gx * G + 1 + rnd(gx, gy) * 7, y: gy * G + 1 + rnd(gy + 31, gx) * 7, r: 5.2 + rnd(gx + 7, gy + 3) * 1.6 });
    const put = (i, c, a) => { P[i] = c[0]; P[i + 1] = c[1]; P[i + 2] = c[2]; P[i + 3] = a == null ? 255 : a; };
    for (let ty = 0; ty < LH; ty++) for (let tx = 0; tx < MW; tx++) {
      if (!esS(tx, ty)) continue;
      const N = !esS(tx, ty - 1), S = !esS(tx, ty + 1), O = !esS(tx - 1, ty), E = !esS(tx + 1, ty);
      for (let ly = 0; ly < 32; ly++) for (let lx = 0; lx < 32; lx++) {
        const wx = tx * 32 + lx, wy = ty * 32 + ly, i = (wy * W + wx) * 4, R = 7;
        // esquinas redondeadas donde no hay arbusto al lado
        const fuera = (cx, cy) => Math.hypot(lx + .5 - cx, ly + .5 - cy) > R;
        if ((N && O && lx < R && ly < R && fuera(R, R)) || (N && E && lx >= 32 - R && ly < R && fuera(32 - R, R)) ||
            (S && O && lx < R && ly >= 32 - R && fuera(R, 32 - R)) || (S && E && lx >= 32 - R && ly >= 32 - R && fuera(32 - R, 32 - R))) continue;
        if (S && ly >= 23) {                                               // frente del arbusto (se ve cuando abajo hay camino)
          let c = (rnd(wx >> 1, wy) < .22 || ((wx * 7 + (wy >> 2)) % 5 === 0)) ? C.frente2 : C.frente;
          if (ly === 23) c = C.borde; if (ly >= 30) c = C.pie;
          if (rnd(wx, wy + 99) < .05) c = C.base;
          put(i, c); continue;
        }
        // copa: el racimo más «alto» que cubre este punto
        const gx0 = Math.floor(wx / G), gy0 = Math.floor(wy / G);
        let mejor = null, alto = -1;
        for (let gy = gy0 - 1; gy <= gy0 + 1; gy++) for (let gx = gx0 - 1; gx <= gx0 + 1; gx++) {
          const r = racimo(gx, gy), d = Math.hypot(wx + .5 - r.x, wy + .5 - r.y), h = 1 - d / r.r;
          if (h > alto) { alto = h; mejor = r; }
        }
        let c;
        if (alto < 0) c = C.hueco;
        else {
          const rel = (-(wx + .5 - mejor.x) * .6 - (wy + .5 - mejor.y) * .8) / mejor.r;   // luz desde arriba a la izquierda
          c = alto < .12 ? C.borde : rel > .55 ? C.luz : rel > .12 ? C.medio : rel > -.45 ? C.base : C.sombra;
        }
        if (N && ly < 2 && c !== C.hueco) c = c === C.sombra ? C.base : C.medio;   // borde de arriba iluminado
        put(i, c);
      }
      // sombra sobre el camino de abajo
      if (S) for (let ly = 32; ly < 38; ly++) for (let lx = 0; lx < 32; lx++) {
        const wx = tx * 32 + lx, wy = ty * 32 + ly; if (wy >= H) continue;
        const i = (wy * W + wx) * 4; if (P[i + 3] === 255) continue;
        P[i] = 20; P[i + 1] = 40; P[i + 2] = 20; P[i + 3] = Math.round(70 * (1 - (ly - 32) / 6));
      }
    }
    g.putImageData(img, 0, 0);
    // flores y bayas sueltas sobre algunos arbustos
    for (let ty = 0; ty < LH; ty++) for (let tx = 0; tx < MW; tx++) {
      if (!esS(tx, ty) || rnd(tx, ty) > .16) continue;
      const n = 1 + Math.floor(rnd(ty, tx) * 3), col = ['#ff8fb3', '#ffffff', '#ffd24d', '#c792ff'][Math.floor(rnd(tx + 5, ty) * 4)];
      for (let k = 0; k < n; k++) {
        const fx = tx * 32 + 5 + Math.floor(rnd(tx * 3 + k, ty) * 20), fy = ty * 32 + 4 + Math.floor(rnd(ty * 3 + k, tx) * 15);
        g.fillStyle = col; g.fillRect(fx, fy, 3, 2); g.fillRect(fx + 1, fy - 1, 1, 4); g.fillStyle = '#ffe16b'; g.fillRect(fx + 1, fy, 1, 1);
      }
    }
    return cv;
  }
  function caminoNatural(g, lineas, ancho) {
    ancho = ancho || 22;
    const C = p => p * 32 + 16;
    const trazo = (color, w, dash) => {
      g.strokeStyle = color; g.lineWidth = w; g.setLineDash(dash || []);
      lineas.forEach(l => { g.beginPath(); l.forEach(([x, y], i) => i ? g.lineTo(C(x), C(y)) : g.moveTo(C(x), C(y))); g.stroke(); });
    };
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    trazo('rgba(40,70,20,.22)', ancho + 12);                    // sombra suave sobre el pasto
    trazo('#8a6a3e', ancho + 6);                                // borde de tierra apisonada
    trazo('#b88f58', ancho + 2);
    trazo('#c9a46c', ancho);                                    // tierra
    trazo('rgba(222,192,140,.55)', ancho * 0.42);               // franja gastada por las pisadas
    g.setLineDash([]); g.restore();
    lineas.forEach((l, li) => {                                 // detalles a lo largo de cada tramo
      for (let i = 0; i < l.length - 1; i++) {
        const [x1, y1] = l[i], [x2, y2] = l[i + 1], largo = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, Math.round(largo * 4));
        const nx = -(y2 - y1) / (largo || 1), ny = (x2 - x1) / (largo || 1);
        for (let k = 0; k < n; k++) {
          const f = (k + 0.5) / n, bx = C(x1 + (x2 - x1) * f), by = C(y1 + (y2 - y1) * f), h = hashT(li * 97 + i * 13 + k, x1 * 7 + y2), h2 = hashT(k + li, i * 31 + y1);
          const off = (h - 0.5) * ancho * 0.8, X = bx + nx * off, Y = by + ny * off;
          if (h2 < 0.45) { g.fillStyle = h2 < 0.2 ? '#9b7748' : '#e3cfa6'; g.fillRect(X, Y, h2 < 0.1 ? 4 : 3, 2); }          // piedritas
          else if (h2 < 0.55) { g.fillStyle = '#8f8f8f'; g.beginPath(); g.ellipse(X, Y, 3.5, 2.5, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#b5b5b5'; g.fillRect(X - 2, Y - 2, 2, 1); }   // piedra
          else if (h2 < 0.62) { g.fillStyle = 'rgba(110,80,45,.35)'; g.beginPath(); g.ellipse(X, Y, 2.5, 4, Math.atan2(y2 - y1, x2 - x1) + Math.PI / 2, 0, Math.PI * 2); g.fill(); }   // pisada
          const lado = h < 0.5 ? 1 : -1, ex = bx + nx * lado * (ancho / 2 + 2), ey = by + ny * lado * (ancho / 2 + 2);
          if (h2 > 0.7) { g.strokeStyle = h2 > 0.88 ? '#3f8a2e' : '#5aa83e'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(ex, ey + 3); g.lineTo(ex - 2, ey - 3); g.moveTo(ex + 2, ey + 3); g.lineTo(ex + 3, ey - 4); g.moveTo(ex + 4, ey + 3); g.lineTo(ex + 6, ey - 2); g.stroke(); }   // pasto del borde
          if (h2 > 0.965) { g.fillStyle = ['#ff6b9d', '#ffd84a', '#ffffff'][k % 3]; g.fillRect(ex + 1, ey - 5, 3, 3); }
        }
      }
    });
  }
  window.CAMINO_NATURAL = caminoNatural;
  function laberinto(g) {
    const t = performance.now();
    // sendero de tierra que serpentea entre los árboles (y sus desvíos, que agrega naturaleza.js)
    caminoNatural(g, [SENDERO].concat(MAPS.laberinto.caminosExtra || []), 24);
    // flores en el pasto del sendero
    for (let y = 1; y < LH - 1; y++) for (let x = MW; x < LW2 - 1; x++) {
      if (LAB[y][x] !== '.' || hashT(x, y) > 0.28) continue;
      const X = x * 32 + 4 + hashT(y, x) * 22, Y = y * 32 + 6 + hashT(x + 7, y) * 20, c = ['#ff6b9d', '#ffd84a', '#ffffff', '#b38cff'][Math.floor(hashT(x, y + 3) * 4)];
      g.fillStyle = '#3e8e2f'; g.fillRect(X + 1, Y + 3, 1, 4); g.fillStyle = c; g.fillRect(X, Y, 3, 3); g.fillStyle = '#f39c12'; g.fillRect(X + 1, Y + 1, 1, 1);
    }
    // setos del laberinto: arbustos frondosos (racimos de hojas con luz y sombra, unidos entre casillas vecinas),
    // con el frente más oscuro, esquinas redondeadas y algunas flores. Se pintan una sola vez y se guardan.
    if (!setosCv) setosCv = pintarSetos();
    g.drawImage(setosCv, 0, 0);
    // arco de entrada y cartel de salida
    etiqueta(g, '🌿 LABERINTO', 3 * 32, LENT * 32 - 10, '#d4ffb0', 'rgba(20,40,10,.85)', 8);
    const sx = (MW - 1) * 32, sy = LSAL * 32;
    g.fillStyle = '#7a4f2a'; g.fillRect(sx + 2, sy - 30, 4, 62); g.fillRect(sx + 26, sy - 30, 4, 62); g.fillRect(sx, sy - 32, 32, 5);
    g.fillStyle = '#ff6b9d'; [4, 12, 20, 28].forEach(d => g.fillRect(sx + d - 2, sy - 34, 3, 3));
    etiqueta(g, '🏁 SALIDA', sx + 16, sy - 44, '#ffd84a', 'rgba(20,40,10,.85)', 7);
    // letrero de madera hacia la base espacial
    const lx = 36 * 32 + 6, ly = 7 * 32 + 2;
    g.fillStyle = '#7a4f2a'; g.fillRect(lx + 10, ly + 8, 4, 22); g.fillStyle = '#a0703f'; g.fillRect(lx - 4, ly, 34, 12); g.fillStyle = '#5c3b1e'; g.fillRect(lx - 4, ly + 11, 34, 1);
    g.fillStyle = '#fff3d6'; g.font = 'bold 6px "Courier New", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BASE ➜', lx + 13, ly + 6);
    if (labMejor) etiqueta(g, '🏆 Tu récord: ' + labMejor + ' s', 33 * 32, LSAL * 32 + 44, '#ffd84a', 'rgba(20,40,10,.8)', 7);
    // mariposas
    for (let k = 0; k < 3; k++) { const bx = (MW + 2 + k * 3) * 32 + Math.sin(t / 900 + k) * 40, by = (4 + k * 3) * 32 + Math.cos(t / 700 + k * 2) * 20, w = Math.abs(Math.sin(t / 90 + k)) * 3 + 1; g.fillStyle = ['#ffd84a', '#ff9ff3', '#7ed6ff'][k]; g.fillRect(bx - w - 1, by, w, 3); g.fillRect(bx + 2, by, w, 3); g.fillStyle = '#333'; g.fillRect(bx, by, 2, 3); }
  }

  function exterior(g) {
    const t = performance.now(), pulso = 0.5 + 0.5 * Math.sin(t / 400);
    // camino: tierra → baldosas → plataforma metálica con luces (se va volviendo tecnológico)
    for (let x = 1; x < CONT.x; x++) {
      const X = x * 32, k = x / CONT.x;
      for (let y = EY - 1; y <= EY + 1; y++) {
        const Y = y * 32;
        if (k < 0.3) { g.fillStyle = '#c8a26b'; g.fillRect(X, Y + 2, 32, 28); g.fillStyle = '#b58f58'; g.fillRect(X + (x * 7) % 20, Y + 8 + (y * 5) % 12, 4, 3); }
        else if (k < 0.6) { g.fillStyle = '#b9bec4'; g.fillRect(X, Y + 1, 32, 30); g.strokeStyle = '#9aa1a9'; g.lineWidth = 1; g.strokeRect(X + 0.5, Y + 1.5, 15, 14); g.strokeRect(X + 16.5, Y + 15.5, 15, 15); }
        else { g.fillStyle = '#5d6b7d'; g.fillRect(X, Y, 32, 32); g.fillStyle = '#6f7f93'; g.fillRect(X + 2, Y + 2, 28, 28); g.fillStyle = '#4a5666'; g.fillRect(X + 4, Y + 4, 2, 2); g.fillRect(X + 26, Y + 26, 2, 2); }
      }
      if (k >= 0.6) {                                          // líneas de luz que guían hasta el contenedor
        g.fillStyle = 'rgba(79,209,255,' + (0.5 + 0.4 * Math.sin(t / 250 - x)) + ')';
        g.fillRect(X, (EY - 1) * 32 + 1, 32, 2); g.fillRect(X, (EY + 2) * 32 - 3, 32, 2);
        const a = 0.15 + 0.7 * Math.max(0, Math.sin(t / 180 - x * 0.6));
        g.strokeStyle = 'rgba(125,255,240,' + a + ')'; g.lineWidth = 3;
        g.beginPath(); g.moveTo(X + 10, EY * 32 + 8); g.lineTo(X + 20, EY * 32 + 16); g.lineTo(X + 10, EY * 32 + 24); g.stroke();
      }
    }
    // cartel de bienvenida junto a la puerta del patio
    etiqueta(g, '🛰️ BASE ESPACIAL ILC', 3 * 32, (EY - 2) * 32 + 14, '#ffd84a', 'rgba(10,12,24,.8)', 8);
    // faroles del futuro
    FAROLES.forEach(([x, y], i) => {
      const X = x * 32, Y = y * 32;
      g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(X + 16, Y + 29, 8, 3, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#3d4756'; g.fillRect(X + 14, Y + 6, 4, 23); g.fillStyle = '#566174'; g.fillRect(X + 10, Y + 26, 12, 4);
      const brillo = 0.6 + 0.4 * Math.sin(t / 500 + i);
      g.fillStyle = 'rgba(125,255,240,' + (0.25 * brillo) + ')'; g.beginPath(); g.arc(X + 16, Y + 6, 11, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(180,255,250,' + brillo + ')'; g.beginPath(); g.arc(X + 16, Y + 6, 5, 0, Math.PI * 2); g.fill();
    });
    // paneles solares
    PANELES.forEach(([x, y]) => {
      const X = x * 32, Y = y * 32;
      g.fillStyle = '#7f8c8d'; g.fillRect(X + 14, Y + 22, 4, 9);
      g.fillStyle = '#1f3a68'; g.fillRect(X + 2, Y + 3, 28, 20); g.strokeStyle = '#8fb3e8'; g.lineWidth = 1;
      for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(X + 2 + k * 7, Y + 3); g.lineTo(X + 2 + k * 7, Y + 23); g.stroke(); }
      g.beginPath(); g.moveTo(X + 2, Y + 13); g.lineTo(X + 30, Y + 13); g.stroke();
      g.fillStyle = 'rgba(255,255,255,' + (0.15 + 0.15 * pulso) + ')'; g.fillRect(X + 4, Y + 5, 6, 3);
    });
    // antena parabólica que gira
    ANTENA.forEach(([x, y]) => {
      const X = x * 32 + 16, Y = y * 32 + 18, a = Math.sin(t / 1500) * 0.6;
      g.fillStyle = '#566174'; g.fillRect(X - 3, Y, 6, 13); g.fillRect(X - 8, Y + 11, 16, 3);
      g.save(); g.translate(X, Y); g.rotate(a);
      g.fillStyle = '#dfe6ee'; g.beginPath(); g.ellipse(0, -4, 14, 7, 0, Math.PI, 0); g.fill();
      g.strokeStyle = '#7f8c8d'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -4); g.lineTo(0, -16); g.stroke();
      g.fillStyle = (Math.floor(t / 500) % 2) ? '#ff6b6b' : '#b33'; g.beginPath(); g.arc(0, -17, 2.5, 0, Math.PI * 2); g.fill();
      g.restore();
    });
    // torre de comunicaciones
    TORRE.forEach(([x, y]) => {
      const X = x * 32, Y = y * 32;
      g.strokeStyle = '#8d99ae'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(X + 8, Y + 31); g.lineTo(X + 16, Y - 26); g.lineTo(X + 24, Y + 31); g.stroke();
      for (let k = 0; k < 5; k++) { const yy = Y + 28 - k * 11; g.beginPath(); g.moveTo(X + 8 + k * 1.5, yy); g.lineTo(X + 24 - k * 1.5, yy - 8); g.stroke(); }
      g.fillStyle = (Math.floor(t / 400) % 2) ? '#ff4d4d' : '#7a1f1f'; g.beginPath(); g.arc(X + 16, Y - 27, 3, 0, Math.PI * 2); g.fill();
    });
    // plataforma de lanzamiento con un cohete
    const RX = 25 * 32 + 16, RY = 14 * 32 + 26;
    g.fillStyle = '#4a5463'; g.beginPath(); g.ellipse(RX, RY, 40, 12, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#ffd84a'; g.lineWidth = 2; g.setLineDash([6, 5]); g.beginPath(); g.ellipse(RX, RY, 34, 9, 0, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
    g.save(); g.translate(RX, RY - 4);
    g.fillStyle = '#c0392b'; g.beginPath(); g.moveTo(-10, -8); g.lineTo(-18, 2); g.lineTo(-10, 0); g.fill(); g.beginPath(); g.moveTo(10, -8); g.lineTo(18, 2); g.lineTo(10, 0); g.fill();
    g.fillStyle = '#ecf0f1'; rr(g, -10, -52, 20, 52, 8); g.fill();
    g.fillStyle = '#c0392b'; g.beginPath(); g.moveTo(-10, -44); g.quadraticCurveTo(0, -70, 10, -44); g.fill();
    g.fillStyle = '#1b2a4a'; g.beginPath(); g.arc(0, -32, 5, 0, Math.PI * 2); g.fill(); g.fillStyle = '#7fb3ff'; g.fillRect(-2, -35, 2, 2);
    g.fillStyle = '#c0392b'; g.fillRect(-10, -12, 20, 4);
    g.fillStyle = '#1b2a4a'; g.font = 'bold 6px "Courier New", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ILC', 0, -20);
    const f = 4 + 3 * Math.sin(t / 60);
    g.fillStyle = 'rgba(255,170,40,' + (0.4 + 0.3 * pulso) + ')'; g.beginPath(); g.moveTo(-6, 0); g.lineTo(0, f + 6); g.lineTo(6, 0); g.fill();
    g.restore();
    // 📦 CONTENEDOR DEL FUTURO
    const CXp = CONT.x * 32, CYp = CONT.y * 32, CWp = CONT.w * 32, CHp = CONT.h * 32;
    g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(CXp + 6, CYp + CHp - 4, CWp, 10);
    g.fillStyle = '#2b3445'; g.fillRect(CXp, CYp, CWp, CHp);
    for (let k = 0; k < CWp / 12; k++) { g.fillStyle = k % 2 ? '#344056' : '#3b4861'; g.fillRect(CXp + k * 12, CYp + 8, 12, CHp - 16); }   // paneles acanalados
    g.fillStyle = '#1c2331'; g.fillRect(CXp, CYp, CWp, 8); g.fillRect(CXp, CYp + CHp - 8, CWp, 8);
    g.strokeStyle = 'rgba(79,209,255,' + (0.6 + 0.4 * pulso) + ')'; g.lineWidth = 2; g.strokeRect(CXp + 1, CYp + 1, CWp - 2, CHp - 2);
    g.fillStyle = '#4fd1ff'; g.fillRect(CXp + 4, CYp + 4, CWp - 8, 2); g.fillRect(CXp + 4, CYp + CHp - 6, CWp - 8, 2);
    // franjas de precaución y escotillas
    for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? '#1c2331' : '#f1c40f'; g.fillRect(CXp + CWp - 70 + k * 8, CYp + CHp - 18, 8, 6); }
    [[CXp + 120, CYp + 30], [CXp + 190, CYp + 30]].forEach(([x, y], i) => {
      g.fillStyle = '#0d1117'; rr(g, x, y, 44, 26, 6); g.fill();
      g.fillStyle = 'rgba(79,209,255,' + (0.25 + 0.2 * Math.sin(t / 300 + i)) + ')'; rr(g, x + 3, y + 3, 38, 20, 4); g.fill();
      for (let k = 0; k < 5; k++) { const h = 3 + 10 * Math.abs(Math.sin(t / 280 + k + i * 2)); g.fillStyle = '#9fe7ff'; g.fillRect(x + 7 + k * 7, y + 21 - h, 4, h); }
    });
    g.fillStyle = '#9fe7ff'; g.font = 'bold 9px "Courier New", monospace'; g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText('MÓDULO DE ACCESO · NAVE ILC-01', CXp + 50, CYp + 108);
    g.fillStyle = 'rgba(159,231,255,.6)'; g.font = 'bold 7px "Courier New", monospace'; g.fillText('▸ ESCÁNER · TRAJES · TELETRANSPORTADOR', CXp + 50, CYp + 124);
    // puerta corrediza (se abre cuando te acercas)
    const DX = CPUERTA[0] * 32, DY = (EY - 1) * 32 + 4, cerca = cur === 'nave_exterior' && Math.abs(p.x - CPUERTA[0]) + Math.abs(p.y - CPUERTA[1]) <= 2;
    const ab = cerca ? 9 : 0;
    g.fillStyle = '#0b0f18'; g.fillRect(DX + 2, DY, 28, 88);
    if (cerca) { g.fillStyle = 'rgba(125,255,240,.35)'; g.fillRect(DX + 6, DY + 4, 20, 80); }
    g.fillStyle = '#5b6b86'; g.fillRect(DX + 4, DY + 2, 11 - ab, 84); g.fillRect(DX + 17 + ab, DY + 2, 11 - ab, 84);
    g.fillStyle = cerca ? '#2ecc71' : '#4fd1ff'; g.fillRect(DX + 3, DY - 6, 26, 4);
    // rampa de entrada
    g.fillStyle = '#4a5666'; g.beginPath(); g.moveTo(DX + 2, DY + 18); g.lineTo(DX - 6, DY + 28); g.lineTo(DX - 6, DY + 66); g.lineTo(DX + 2, DY + 76); g.fill();
    // holograma flotante sobre el contenedor
    const hy = CYp - 18 + Math.sin(t / 600) * 3;
    etiqueta(g, '📦 ENTRADA A LA NAVE ESPACIAL 🚀', CXp + CWp / 2, hy, '#7dfff0', 'rgba(5,12,24,.85)', 8);
    if (cerca) etiqueta(g, '🔓 ACCESO ABIERTO · entra →', DX - 30, (EY + 2) * 32 + 10, '#7dff9b', 'rgba(5,20,10,.85)', 7);
  }

  let tpInicio = 0, tpLlegada = 0;                            // animación del rayo (salida y llegada)
  const TP_MS = 1400;
  setInterval(() => {
    if (cur !== 'nave_acceso' || tpInicio || locked || uiLock || talking) return;
    if (p.x === PLAT[0] && p.y === PLAT[1] && Math.abs(p.px - PLAT[0] * T) < 4 && Math.abs(p.py - PLAT[1] * T) < 4) {
      tpInicio = performance.now(); locked = true;
      try { if (window.SND) SND.play('mission'); } catch (e) {}
      toast('🌀 Teletransportando… ¡poniéndote el traje de astronauta!');
      setTimeout(() => {
        tpInicio = 0; locked = false;
        warp('nave', 1, 5, 'right');
        setTimeout(() => { tpLlegada = performance.now(); try { if (window.SND) SND.play('diamond'); } catch (e) {} }, 260);
      }, TP_MS);
    }
  }, 80);

  function pasilloAcceso(g) {
    const t = performance.now(), pulso = 0.5 + 0.5 * Math.sin(t / 300);
    // paredes con circuitos
    for (let y = 0; y < AH; y++) for (let x = 0; x < AW; x++) {
      if (!(y === 0 || y === AH - 1 || x === 0 || x === AW - 1)) continue;
      const X = x * 32, Y = y * 32;
      g.fillStyle = '#121826'; g.fillRect(X, Y, 32, 32); g.fillStyle = '#1c2436'; g.fillRect(X + 2, Y + 2, 28, 28);
      if (x === 0 && y === 5) {                              // puerta corrediza al patio
        g.fillStyle = '#0b0f18'; g.fillRect(X + 3, Y + 3, 26, 26); g.fillStyle = '#4b5a75'; g.fillRect(X + 4, Y + 4, 11, 24); g.fillRect(X + 17, Y + 4, 11, 24);
        g.fillStyle = '#4fd1ff'; g.fillRect(X + 15, Y + 4, 2, 24); continue;
      }
      g.strokeStyle = 'rgba(79,209,255,' + (0.25 + 0.2 * Math.sin(t / 500 + x * 0.7)) + ')'; g.lineWidth = 1;
      g.beginPath(); g.moveTo(X + 4, Y + 16); g.lineTo(X + 12, Y + 16); g.lineTo(X + 16, Y + 10); g.lineTo(X + 28, Y + 10); g.stroke();
      g.fillStyle = '#4fd1ff'; g.fillRect(X + 11, Y + 15, 2, 2); g.fillRect(X + 27, Y + 9, 2, 2);
    }
    // piso: líneas de luz y flechas que llevan a la plataforma
    g.strokeStyle = 'rgba(79,209,255,.18)'; g.lineWidth = 1;
    for (let x = 1; x < AW - 1; x++) { g.beginPath(); g.moveTo(x * 32, 32); g.lineTo(x * 32, (AH - 1) * 32); g.stroke(); }
    g.fillStyle = 'rgba(79,209,255,.10)'; g.fillRect(32, 4 * 32, (AW - 2) * 32, 3 * 32);
    g.fillStyle = 'rgba(79,209,255,.85)'; g.fillRect(32, 4 * 32, (AW - 2) * 32, 2); g.fillRect(32, 7 * 32 - 2, (AW - 2) * 32, 2);
    for (let x = 2; x < PLAT[0] - 1; x++) {
      const a = 0.15 + 0.6 * Math.max(0, Math.sin(t / 180 - x * 0.6));
      g.strokeStyle = 'rgba(125,255,240,' + a + ')'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(x * 32 + 10, 5 * 32 + 8); g.lineTo(x * 32 + 20, 5 * 32 + 16); g.lineTo(x * 32 + 10, 5 * 32 + 24); g.stroke();
    }
    // racks de servidores con luces
    RACKS.forEach(([x, y], i) => {
      const X = x * 32, Y = y * 32;
      g.fillStyle = '#0d1117'; g.fillRect(X + 2, Y + 1, 28, 30); g.strokeStyle = '#2f3b52'; g.lineWidth = 1; g.strokeRect(X + 2.5, Y + 1.5, 27, 29);
      for (let k = 0; k < 5; k++) {
        g.fillStyle = '#1a2233'; g.fillRect(X + 5, Y + 4 + k * 5, 22, 4);
        const on = (Math.floor(t / (150 + i * 23)) + k * 3 + i) % 4;
        g.fillStyle = on ? '#22c55e' : '#0f3d1f'; g.fillRect(X + 7, Y + 5 + k * 5, 2, 2);
        g.fillStyle = on === 2 ? '#38bdf8' : '#0c2a3a'; g.fillRect(X + 11, Y + 5 + k * 5, 2, 2);
      }
    });
    // pantallas holográficas en la pared de arriba
    [[6, 'SISTEMAS DE LA NAVE: EN LÍNEA'], [11, 'ESCÁNER DE ACCESO ACTIVO'], [18, 'TRAJES ESPACIALES LISTOS']].forEach(([x, txt], i) => {
      const X = x * 32 - 30, Y = 4;
      g.fillStyle = 'rgba(79,209,255,.12)'; g.fillRect(X, Y, 92, 24); g.strokeStyle = 'rgba(79,209,255,.6)'; g.strokeRect(X + 0.5, Y + 0.5, 91, 23);
      g.fillStyle = '#9fe7ff'; g.font = 'bold 6px "Courier New", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, X + 46, Y + 8);
      for (let k = 0; k < 8; k++) { const h = 3 + 6 * Math.abs(Math.sin(t / 300 + k + i)); g.fillStyle = '#4fd1ff'; g.fillRect(X + 14 + k * 8, Y + 21 - h, 5, h); }
    });
    // escáner: postes y un láser que barre el pasillo
    POSTES_ESCANER.forEach(([x, y]) => { const X = x * 32, Y = y * 32; g.fillStyle = '#2f3b52'; g.fillRect(X + 10, Y + 2, 12, 28); g.fillStyle = '#ef4444'; g.fillRect(X + 13, y === 3 ? Y + 26 : Y + 2, 6, 4); });
    const ly = 4 * 32 + 4 + (Math.sin(t / 500) * 0.5 + 0.5) * (3 * 32 - 8);
    const pasando = p.x === 13 && cur === 'nave_acceso';
    g.strokeStyle = pasando ? 'rgba(46,204,113,.9)' : 'rgba(239,68,68,.85)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(13 * 32 + 16, 4 * 32); g.lineTo(13 * 32 + 16, 7 * 32); g.stroke();
    g.fillStyle = pasando ? 'rgba(46,204,113,.35)' : 'rgba(239,68,68,.25)'; g.fillRect(13 * 32 + 4, ly - 2, 24, 4);
    if (pasando) etiqueta(g, '🔎 ESCANEANDO… ✅ ACCESO PERMITIDO', 13 * 32 + 16, 8 * 32 + 26, '#7dff9b', 'rgba(5,20,10,.85)', 7);
    // vitrinas con trajes de astronauta
    VITRINAS.forEach(([x, y], i) => {
      const X = x * 32, Y = y * 32;
      g.fillStyle = '#0d1117'; g.fillRect(X + 1, Y, 30, 32);
      astronauta(X, Y + 1, ['#e74c3c', '#ecf0f1', '#2ecc71'][i], 'down', false);
      g.fillStyle = 'rgba(160,220,255,.18)'; g.fillRect(X + 1, Y, 30, 32); g.strokeStyle = '#7dd3fc'; g.lineWidth = 1; g.strokeRect(X + 1.5, Y + 0.5, 29, 31);
      g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(X + 4, Y + 3, 3, 22);
    });
    etiqueta(g, '🧑‍🚀 TRAJES', 20 * 32 + 16, 2 * 32 + 8, '#9fe7ff', 'rgba(10,12,24,.8)', 7);
    // emisores y plataforma de teletransporte
    EMISORES.forEach(([x, y]) => {
      const X = x * 32, Y = y * 32;
      g.fillStyle = '#334155'; g.fillRect(X + 9, Y + 2, 14, 28); g.fillStyle = '#475569'; g.fillRect(X + 7, y === 3 ? Y + 24 : Y + 2, 18, 6);
      g.fillStyle = 'rgba(125,255,240,' + (0.5 + 0.5 * pulso) + ')'; g.beginPath(); g.arc(X + 16, y === 3 ? Y + 30 : Y + 2, 4, 0, Math.PI * 2); g.fill();
    });
    FONDO.forEach(([x, y]) => { const X = x * 32, Y = y * 32; g.fillStyle = '#0f1724'; g.fillRect(X, Y, 32, 32); g.strokeStyle = 'rgba(125,255,240,' + (0.3 + 0.4 * pulso) + ')'; g.lineWidth = 2; g.strokeRect(X + 4, Y + 3, 24, 26); g.fillStyle = 'rgba(125,255,240,.25)'; g.fillRect(X + 8, Y + 7, 16, 18); });
    const PX = PLAT[0] * 32 + 16, PY = PLAT[1] * 32 + 18, activo = tpInicio ? Math.min(1, (t - tpInicio) / TP_MS) : 0;
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(PX, PY + 4, 26, 10, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#1e293b'; g.beginPath(); g.ellipse(PX, PY, 24, 10, 0, 0, Math.PI * 2); g.fill();
    for (let k = 0; k < 3; k++) {
      g.strokeStyle = 'rgba(79,209,255,' + (0.4 + 0.5 * Math.sin(t / 250 + k)) + ')'; g.lineWidth = 2;
      g.beginPath(); g.ellipse(PX, PY, 22 - k * 6, 8.5 - k * 2.3, 0, t / 700 + k, t / 700 + k + Math.PI * 1.5); g.stroke();
    }
    for (let k = 0; k < 8; k++) { const yy = (t / 12 + k * 13) % 60; g.fillStyle = 'rgba(125,255,240,' + (1 - yy / 60) * (0.4 + activo) + ')'; g.fillRect(PX - 18 + ((k * 37) % 36), PY - yy, 2, 2); }
    etiqueta(g, '🌀 TELETRANSPORTADOR A LA NAVE', PX - 10, PLAT[1] * 32 - 52, '#7dfff0', 'rgba(5,12,24,.85)', 7);
    if (!activo && Math.abs(p.x - PLAT[0]) + Math.abs(p.y - PLAT[1]) <= 3) etiqueta(g, 'Párate en la plataforma', PX, PY + 26, '#ffd84a', 'rgba(5,12,24,.85)', 7);
    etiqueta(g, '🌀 PASILLO DE ACCESO A LA NAVE', 4 * 32, 7 * 32 + 22, '#4fd1ff', 'rgba(5,12,24,.75)', 8);
    if (activo) rayo(g, PX, PY, activo);
  }
  // columna de luz del teletransporte (k: 0 → 1)
  function rayo(g, x, y, k) {
    const a = Math.sin(Math.min(1, k) * Math.PI);
    g.save();
    const grad = g.createLinearGradient(x, y - 120, x, y + 8);
    grad.addColorStop(0, 'rgba(125,255,240,0)'); grad.addColorStop(0.5, 'rgba(125,255,240,' + (0.55 * a) + ')'); grad.addColorStop(1, 'rgba(255,255,255,' + (0.85 * a) + ')');
    g.fillStyle = grad; g.fillRect(x - 18, y - 120, 36, 128);
    g.fillStyle = 'rgba(255,255,255,' + (0.6 * a) + ')'; g.fillRect(x - 5, y - 120, 10, 128);
    for (let i = 0; i < 10; i++) { const yy = ((performance.now() / 4 + i * 23) % 120); g.fillStyle = 'rgba(255,255,255,' + a + ')'; g.fillRect(x - 16 + ((i * 29) % 32), y - yy, 2, 4); }
    g.restore();
  }

  // tu personaje usa traje de astronauta dentro de la nave (y se lo pone durante el teletransporte)
  if (window.SISMOS && typeof SISMOS.drawPlayer === 'function') {
    const orig = SISMOS.drawPlayer.bind(SISMOS);
    SISMOS.drawPlayer = function () {
      const traje = (nave && nave.traje) || '#ecf0f1';
      if (esNave(cur)) { astronauta(p.px, p.py, traje, p.dir, p.moving); return true; }
      if (cur === 'nave_acceso' && tpInicio) {
        const k = Math.min(1, (performance.now() - tpInicio) / TP_MS);
        ctx.save();
        if (Math.floor(performance.now() / (180 - k * 120)) % 2 && k < 0.85) { ctx.globalAlpha = 1 - k * 0.6; drawPerson(p.px, p.py, '#e74c3c', '#3b2412', p.dir, false, typeof skinOf === 'function' ? skinOf() : null); }
        else { ctx.globalAlpha = 0.4 + k * 0.6; astronauta(p.px, p.py, traje, p.dir, false); }
        ctx.restore();
        return true;
      }
      return orig();
    };
  }
  function utileria(g, X, Y, k, t) {               // 0 caja de carga · 1 tanque · 2 planta hidropónica
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(X + 4, Y + 27, 24, 4);
    if (k === 0) { g.fillStyle = '#5d6d7e'; g.fillRect(X + 4, Y + 8, 24, 20); g.fillStyle = '#85929e'; g.fillRect(X + 4, Y + 8, 24, 4); g.fillStyle = '#f4d03f'; g.fillRect(X + 6, Y + 16, 20, 3); g.fillStyle = '#2c3e50'; g.fillRect(X + 15, Y + 12, 2, 16); }
    else if (k === 1) { g.fillStyle = '#7f8c8d'; g.fillRect(X + 9, Y + 2, 14, 26); g.fillStyle = '#bdc3c7'; g.fillRect(X + 11, Y + 4, 4, 22); g.fillStyle = (Math.floor(t / 500) % 2) ? '#2ecc71' : '#27ae60'; g.fillRect(X + 13, Y + 10, 6, 4); }
    else { g.fillStyle = '#34495e'; g.fillRect(X + 5, Y + 18, 22, 10); g.fillStyle = '#5dade2'; g.fillRect(X + 7, Y + 19, 18, 3); g.fillStyle = '#27ae60'; g.fillRect(X + 7, Y + 8, 6, 10); g.fillRect(X + 14, Y + 5, 5, 13); g.fillRect(X + 20, Y + 9, 5, 9); g.fillStyle = '#58d68d'; g.fillRect(X + 15, Y + 6, 2, 4); }
  }
  function banner(g, titulo, color, sub) {
    g.save(); g.translate((W * 32 - 480) / 2, 0);   // centrado en el cuarto de 23
    g.fillStyle = 'rgba(10,8,30,.85)'; rr(g, 70, 132, 340, sub ? 42 : 28, 6); g.fill();
    g.strokeStyle = color; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#fff'; g.font = 'bold 11px "Courier New", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(titulo, 240, 146);
    if (sub) { g.fillStyle = '#ffd84a'; g.font = 'bold 8px "Courier New", monospace'; g.fillText(sub.length > 70 ? sub.slice(0, 68) + '…' : sub, 240, 163); }
    g.restore();
  }
  function dibujar(g) {
    const id = cur, c = CUARTOS[id], t = performance.now(), S = ahoraS();
    g.save();
    paredes(g, c, t);
    (c.extra || []).forEach(([x, y, k]) => utileria(g, x * 32, y * 32, k, t));
    g.save(); g.translate(O * 32, 0); W = W0;
    try { decoracion(g, id, Object.assign({}, c, { deco: c.deco0 }), t); } finally { W = W0 + 2 * O; g.restore(); }
    if (c.consola && typeof c.consola.tipo === 'number') consola(g, c.consola.x * 32, c.consola.y * 32, c.consola.tipo, t);
    if (c.consola && c.consola.tipo === 'camaras') etiqueta(g, '📹 CÁMARAS · ESPACIO', c.consola.x * 32 + 16, c.consola.y * 32 - 6, '#f9a8d4');
    companeros(g, id, t);
    const arriba = c.puertas.some(pp => pp[1] === 0 && pp[0] === mx(7));
    etiqueta(g, c.emoji + ' ' + c.nombre.toUpperCase(), W * 16, arriba ? 72 : 42, c.acento, 'rgba(10,12,24,.7)', 8);
    // alarmas y reuniones (se ven en toda la nave)
    const alarma = nave && nave.alarma && S - nave.alarma.t < 8000 ? nave.alarma : null;
    if (alarma) {
      g.fillStyle = 'rgba(255,0,0,' + (0.10 + 0.12 * (Math.floor(t / 250) % 2)) + ')'; g.fillRect(0, 0, W * 32, H * 32);
      banner(g, '⚠️ ¡SABOTAJE en ' + ESTACIONES[alarma.est].nombre.toUpperCase() + '!', '#e74c3c', 'Estuvieron ahí: ' + (alarma.testigos || []).join(', '));
    }
    if (nave && nave.reunion) {
      g.fillStyle = 'rgba(255,170,0,' + (0.10 + 0.06 * Math.sin(t / 200)) + ')'; g.fillRect(0, 0, W * 32, H * 32);
      banner(g, '🚨 REUNIÓN DE EMERGENCIA · ' + Math.ceil(Math.max(0, nave.reunion.fin - S) / 1000) + ' s', '#e67e22', 'Convocó ' + nave.reunion.por + ' · votaron ' + nave.reunion.votaron + '/' + nave.reunion.vivos);
    } else if (nave && nave.ultima && S - nave.ultima.t < 12000) {
      banner(g, nave.ultima.expulsado ? '🗳️ ' + nave.ultima.expulsado + (nave.ultima.era === 'saboteador' ? ' ERA SABOTEADOR 😈' : ' NO era saboteador 😇') : '🗳️ Nadie fue expulsado', nave.ultima.era === 'saboteador' ? '#27ae60' : '#7f8c8d', '');
    }
    if (nave && nave.estado === 'fin') banner(g, !nave.ganador ? '⏹ Misión terminada' : nave.ganador === 'tripulacion' ? '🎉 ¡GANÓ LA TRIPULACIÓN!' : '😈 ¡GANARON LOS SABOTEADORES!', nave.ganador === 'tripulacion' ? '#27ae60' : '#8e44ad', nave.motivo || '');
    else if (nave && nave.estado === 'lobby') banner(g, '🚀 ¡LA NAVE DEL SABER está por despegar!', '#4fd1ff', nave.unido ? 'Ya eres de la tripulación · espera a que tu profe la comience' : 'Únete en el dispositivo 🤝 de la Cafetería');
    else if (nave && nave.estado === 'jugando' && !nave.unido && id === 'nave' && !alarma && !nave.reunion) banner(g, '🚀 ¡La misión está en juego!', '#4fd1ff', 'Únete en el dispositivo 🤝 de la Cafetería');
    if (!nave && id === 'nave') banner(g, '🚀 Aquí se juega LA NAVE DEL SABER', '#4fd1ff', 'Cuando tu profe la active, recorran los cuartos y reparen las consolas');
    g.restore();
  }
  const _ll = dibujarLlaves;
  dibujarLlaves = function () {
    _ll.apply(this, arguments);
    if (cur === 'nave_acceso') { try { pasilloAcceso(ctx); } catch (e) { console.error(e); } return; }
    if (cur === 'nave_exterior') { try { exterior(ctx); } catch (e) { console.error(e); } return; }
    if (cur === 'laberinto') { try { laberinto(ctx); } catch (e) { console.error(e); } return; }
    if (!esNave(cur)) return;
    try { dibujar(ctx); } catch (e) { console.error(e); }
    if (tpLlegada && performance.now() - tpLlegada < 900) rayo(ctx, p.px + 16, p.py + 26, 0.5 + (performance.now() - tpLlegada) / 1800);   // llegada con el traje puesto
  };

  // ---------------------------------------------------------------------------------------------
  //  INTERACCIÓN: consolas, botón de emergencia y cámaras
  // ---------------------------------------------------------------------------------------------
  let confirmarBoton = 0;
  const _action = action;
  action = function () {
    if (esNave(cur) && !talking && !p.moving && !locked && !uiLock) {
      const [dx, dy] = V[p.dir], row = MAP[p.y + dy];
      if (row && row[p.x + dx] === CONSOLA) { usarConsola(CUARTOS[cur].consola); return; }
    }
    return _action.apply(this, arguments);
  };
  async function usarConsola(cons) {
    try { if (window.SND) SND.play('click'); } catch (e) {}
    await consultar();
    if (cons.tipo === 'camaras') { camaras(); return; }
    if (nave && nave.estado === 'lobby') {
      if (nave.unido) say('🚀 Nave del colegio', ['¡Ya eres parte de la tripulación! 🧑‍🚀', 'Espera a que tu profe comience la misión para reparar las consolas.']);
      else if (window.MISION_COLAB) MISION_COLAB.abrir(nave.sala);   // unirse desde aquí mismo
      return;
    }
    if (!nave || nave.estado !== 'jugando') {
      say('🚀 Nave del colegio', [nave && nave.estado === 'fin' ? 'La partida ya terminó.' : 'Ahora no hay ninguna partida de La Nave del Saber.', 'Cuando tu profe active 🚀 LA NAVE DEL SABER en una sala, aquí podrás reparar las consolas.']);
      return;
    }
    if (!nave.unido) { if (window.MISION_COLAB) MISION_COLAB.abrir(nave.sala); return; }   // unirse desde la nave (llegó tarde)
    if (cons.tipo === 'boton') {
      if (nave.reunion) { if (window.MISION_COLAB) MISION_COLAB.abrir(nave.sala); return; }
      if (Date.now() > confirmarBoton) { confirmarBoton = Date.now() + 3500; toast('🚨 ¿Llamar a REUNIÓN DE EMERGENCIA? Pulsa ESPACIO otra vez (solo tienes 1)'); return; }
      confirmarBoton = 0;
      if (window.MISION_COLAB) MISION_COLAB.reunion(nave.sala);
      return;
    }
    await postCuarto(nave.sala, cur);
    if (window.MISION_COLAB) MISION_COLAB.abrirEstacion(nave.sala, cons.tipo);
  }
  function camaras() {
    if (!window.LOGROS) return;
    let tm = 0;
    LOGROS.abrirMG({ titulo: '📹 CÁMARAS DE SEGURIDAD', juego: { salir() { clearInterval(tm); } } });
    const body = document.getElementById('mgBody');
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const pintar = () => {
      if (!body.isConnected) { clearInterval(tm); return; }
      if (!nave || !nave.cuartos) { body.innerHTML = '<div class="mgCard"><p>📹 Las cámaras están apagadas: no hay ninguna partida en curso.</p></div>'; return; }
      const filas = Object.keys(CUARTOS).map(id => {
        const c = CUARTOS[id], k = estDe(id), e = k >= 0 ? nave.est[k] : null, gente = (nave.cuartos[id] || []).filter(x => !x.f);
        return '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;background:#120c2c;border:2px solid ' + (e && e.got >= e.need ? '#2ecc71' : '#4b3b8f') + ';border-radius:6px;padding:6px 8px;margin:4px 0">' +
          '<b style="min-width:150px">' + c.emoji + ' ' + c.nombre + '</b>' + (e ? '<span style="min-width:50px;color:' + (e.got >= e.need ? '#7dff9b' : '#9fe7ff') + '">' + e.got + '/' + e.need + '</span>' : '<span style="min-width:50px"></span>') +
          '<span style="font-size:12px;color:#ffd84a">' + (gente.length ? gente.map(x => '🧑‍🚀 ' + esc(x.n)).join(' · ') : '—') + '</span></div>';
      }).join('');
      body.innerHTML = '<div class="mgCard"><p>Quién está en cada cuarto ahora mismo (se actualiza solo). Úsalo para tus deducciones… 🕵️</p>' + filas + '</div>';
    };
    pintar();
    tm = setInterval(() => { consultar().then(pintar); }, 3000);
  }

  function ir() {
    try { if (window.LOGROS) LOGROS.cerrarMG(); } catch (e) {}
    consultar();
    if (!esNave(cur) && cur !== 'nave_acceso') warp('nave_acceso', PLAT[0] - 3, PLAT[1], 'right');   // cerca del teletransportador
  }
  window.NAVE = { ir, sala: () => (nave ? nave.sala : null), activa: () => !!(nave && (nave.estado === 'jugando' || nave.estado === 'lobby')), lobby: () => !!(nave && nave.estado === 'lobby'), esNave, ESTACIONES, CUARTOS };
})();
