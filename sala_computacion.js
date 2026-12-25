// ===== SALA DE COMPUTACIÓN 💻 (patio › pasillo de computación › sala) =====
// Se carga DESPUÉS del script principal de index.html (<script src="sala_computacion.js"></script>).
// Usa las variables del juego: MAPS, MAP, cur, p, T, ctx, rect, V, frame, me, toast, say, talking, locked, uiLock,
// keys, DIRS, action, loadHud, isProf.
//
// Qué hay:
//  · En el PATIO: una puerta en la reja de la izquierda (abajo) con un letrero vertical «COMPUTACIÓN».
//  · El PASILLO DE COMPUTACIÓN: ventanas, casilleros, flechas en el piso y la puerta de la sala al fondo.
//  · La SALA DE COMPUTACIÓN: 24 computadores para estudiantes, el escritorio del profesor y el rack de servidores.
//    Mirando un computador y pulsando Espacio se abre la pantalla de EVALUACIONES:
//      - Estudiantes: rinden los ensayos y pruebas publicados y ven buenas, malas, omitidas, puntaje y nota (2,0 a 7,0).
//      - Profesores: crean y editan evaluaciones (alternativas y texto), eligen el puntaje total, el de cada pregunta y la
//        escala (exigencia y nota de aprobación), generan pruebas con IA a partir del libro de clases, las publican y
//        revisan los resultados de sus estudiantes (y corrigen a mano las respuestas escritas).
//  · El servidor está en computacion.js (rutas /api/compu/...).
(function () {
  'use strict';
  const ROOM = 'computacion', HALLC = 'pasillo_compu';
  const isT = () => sessionStorage.getItem('rol') === 'profesor';

  // =================================================================================================
  //  MAPAS
  // =================================================================================================
  // Sala (15 x 11): Ç computador de estudiante · Ñ escritorio del profesor · Ü rack de servidores · B pantalla del proyector
  const SALA_PC = [   // 23 × 11: 6 columnas de computadores dobles con pasillo central
    '#######BBBBBBBBB#######',
    '#ÑÑ..q...........q..ÜÜ#',
    '#.....................#',
    '#R.ÇÇ.ÇÇ.ÇÇ.ÇÇ.ÇÇ.ÇÇ.R#',
    '#R...................R#',
    '#P.ÇÇ.ÇÇ.ÇÇ.ÇÇ.ÇÇ.ÇÇ.P#',
    '#....................M#',
    '#M.ÇÇ.ÇÇ.ÇÇ.ÇÇ.ÇÇ.ÇÇ.M#',
    '#.....................#',
    '#PRR..q.........q..RRP#',
    '###########E###########'
  ];
  // Pasillo (24 x 11): paredes con ventanas arriba, casilleros, y el pasillo por el medio (filas 3 a 7)
  const PASILLO = (() => {
    const W = 24, H = 11, A = [];
    for (let y = 0; y < H; y++) { const r = []; for (let x = 0; x < W; x++) r.push(y <= 1 || y >= 9 || x === 0 || x === W - 1 ? '#' : '.'); A.push(r); }
    for (let x = 1; x < W - 1; x++) { A[2][x] = x % 5 === 0 ? 'P' : 'L'; A[8][x] = x % 6 === 3 ? 'P' : 'L'; }
    A[5][0] = 'E'; A[5][W - 1] = 'E';
    return A.map(r => r.join(''));
  })();

  MAPS[ROOM] = {
    rows: SALA_PC, fl: ['#dfe6ee', '#d3dce6'], wall: '#34495e', trim: '#2c3e50',
    hint: 'Sala de Computación 💻 · mira un computador y pulsa Espacio para rendir ensayos y pruebas · habla con el profesor Hernán · salida abajo',
    warps: { '11,10': [HALLC, 1, 5, 'right'] }
  };
  MAPS[HALLC] = {
    rows: PASILLO, fl: ['#e9e4d8', '#ddd6c6'], wall: '#7f8fa6', trim: '#5f6f86',
    hint: 'Pasillo de computación · sigue las flechas ← hasta la Sala de Computación 💻 · la puerta de la derecha vuelve al patio',
    warps: { '0,5': [ROOM, 11, 9, 'up'], '23,5': ['patio', 1, 15, 'right'] }
  };
  // Puerta en la reja izquierda del patio (abajo) que lleva al pasillo
  {
    const r = MAPS.patio.rows[15];
    MAPS.patio.rows[15] = 'E' + r.slice(1);
    MAPS.patio.warps['0,15'] = [HALLC, 22, 5, 'left'];
    MAPS.patio.hint += ' · 💻 la puerta de abajo a la izquierda lleva a la sala de computación';
  }

  // ---- Personajes ----
  const hernan = {
    name: 'Profesor Hernán (Computación)', body: '#2c3e50', hair: '#5b3a1e', x: 11, y: 1, dir: 'down', lines: [],
    go: true, btn: '💻 Abrir evaluaciones', onGo: () => abrir(),
    script: () => ({ lines: isT() ? [
      '¡Hola, colega! Bienvenido a la sala de computación. 💻',
      'Desde cualquier computador (o desde tu escritorio, el de la izquierda) puedes crear evaluaciones con alternativas y preguntas de desarrollo.',
      'Tú eliges el puntaje total, el de cada pregunta y la escala de notas: exigencia y nota de aprobación, con notas de 2,0 a 7,0.',
      '¿No tienes tiempo? Pídele a la IA una prueba de la materia que estás pasando: la arma con lo que tienes en el libro de clases y tú la revisas antes de publicarla. ✨',
      'Después puedes ver los resultados de tus estudiantes y corregir a mano las respuestas escritas.'
    ] : [
      '¡Hola! Soy el profesor Hernán, el encargado de la sala de computación. 💻',
      'Aquí rindes los ENSAYOS y PRUEBAS que publican tus profesores. Siéntate frente a cualquier computador y pulsa Espacio.',
      'Lee con calma cada pregunta. Si no sabes una, puedes dejarla en blanco: queda como OMITIDA. ✍️',
      'Al entregar verás tus buenas, malas y omitidas, tu puntaje y tu nota (de 2,0 a 7,0). ¡Mucho éxito! 🍀'
    ] })
  };
  MAPS[ROOM].npcs = [
    hernan,
    { name: 'Florencia', body: '#e17055', hair: '#2d1b0e', x: 1, y: 6, dir: 'right',
      lines: ['Estoy repasando para la prueba. 📚 Un truco: en las de alternativas, descarta primero las que seguro están malas.', 'Y si te sobra tiempo, ¡revisa antes de entregar! 👀'] }
  ];
  MAPS[HALLC].npcs = [
    { name: 'Vicente', body: '#00b894', hair: '#111', x: 12, y: 4, dir: 'down',
      lines: ['¿Vas a la sala de computación? Es al fondo, siguiendo las flechas del piso. ⬅️', 'Ahí los profes suben ensayos y pruebas. ¡Al entregar te dice tu nota al tiro! 😮'] }
  ];

  // =================================================================================================
  //  DIBUJO
  // =================================================================================================
  function monitor(X, Y, on) {
    rect(X + 6, Y + 1, 20, 14, '#1e272e'); rect(X + 8, Y + 3, 16, 10, on ? '#3d8bfd' : '#2d3436');
    if (on) { rect(X + 9, Y + 4, 8, 1, '#fff'); rect(X + 9, Y + 6, 12, 1, '#cfe3ff'); rect(X + 9, Y + 8, 10, 1, '#cfe3ff'); rect(X + 9, Y + 10, 6, 1, (frame >> 4) % 2 ? '#ffeaa7' : '#cfe3ff'); }
    rect(X + 14, Y + 15, 4, 3, '#57606f');
  }
  function tilesSala() {
    for (let y = 0; y < MAP.length; y++) for (let x = 0; x < MAP[0].length; x++) {
      const c = MAP[y][x], X = x * T, Y = y * T;
      if (c === 'Ç') {
        rect(X + 1, Y + 14, T - 2, 10, '#eceff1'); rect(X + 1, Y + 14, T - 2, 2, '#fff'); rect(X + 1, Y + 24, T - 2, 2, '#b0bec5');
        rect(X + 3, Y + 26, 3, 6, '#78909c'); rect(X + T - 6, Y + 26, 3, 6, '#78909c');
        monitor(X, Y - 2, true);
        rect(X + 8, Y + 18, 16, 4, '#455a64'); rect(X + 9, Y + 19, 14, 1, '#90a4ae');          // teclado
        rect(X + 26, Y + 18, 3, 4, '#455a64');                                                  // mouse
      }
      if (c === 'Ñ') {
        rect(X, Y + 12, T, T - 12, '#a9743c'); rect(X, Y + 10, T, 4, '#8b5a2b'); rect(X + 3, Y + T - 4, 4, 4, '#5c3a1a'); rect(X + T - 7, Y + T - 4, 4, 4, '#5c3a1a');
        if (MAP[y][x - 1] !== 'Ñ') { monitor(X, Y - 4, true); rect(X + 8, Y + 15, 16, 4, '#455a64'); }
        else { rect(X + 6, Y + 2, 14, 10, '#f7f3e3'); rect(X + 8, Y + 4, 10, 1, '#aaa'); rect(X + 8, Y + 7, 8, 1, '#aaa'); rect(X + 21, Y + 3, 5, 9, '#e74c3c'); }   // papeles y una carpeta
      }
      if (c === 'Ü') {
        rect(X + 3, Y + 1, T - 6, T - 2, '#2f3542'); rect(X + 5, Y + 3, T - 10, T - 6, '#1e2228');
        for (let i = 0; i < 4; i++) { rect(X + 7, Y + 5 + i * 6, T - 14, 4, '#3d4450'); rect(X + T - 11, Y + 6 + i * 6, 2, 2, ((frame >> 3) + i + x) % 3 ? '#2ecc71' : '#f1c40f'); }
      }
    }
    // Pantalla del proyector sobre la pizarra
    const X = 7 * T + 4, W = 9 * T - 8;
    rect(X, 2, W, T - 6, '#f5f6fa'); rect(X, 2, W, 3, '#dcdde1');
    ctx.save(); ctx.textAlign = 'center'; ctx.fillStyle = '#2c3e50'; ctx.font = 'bold 10px Courier New';
    ctx.fillText('💻 SALA DE COMPUTACIÓN', 11.5 * T, T * 0.58); ctx.restore();
  }
  function flecha(cx, cy, col) {
    ctx.save(); ctx.fillStyle = col; ctx.beginPath();
    ctx.moveTo(cx - 11, cy); ctx.lineTo(cx - 1, cy - 8); ctx.lineTo(cx - 1, cy - 3); ctx.lineTo(cx + 11, cy - 3); ctx.lineTo(cx + 11, cy + 3); ctx.lineTo(cx - 1, cy + 3); ctx.lineTo(cx - 1, cy + 8);
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  function cartel(cx, cy, txt, fondo, borde) {
    ctx.save(); ctx.font = 'bold 9px Courier New'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const w = Math.ceil(ctx.measureText(txt).width) + 12, h = 15;
    ctx.fillStyle = fondo; ctx.fillRect(cx - w / 2, cy - h / 2, w, h);
    ctx.strokeStyle = borde; ctx.lineWidth = 2; ctx.strokeRect(cx - w / 2 + 1, cy - h / 2 + 1, w - 2, h - 2);
    ctx.fillStyle = '#fff'; ctx.fillText(txt, cx, cy + 1); ctx.restore();
  }
  function tilesPasillo() {
    const W = MAP[0].length;
    for (let x = 1; x < W - 1; x++) {                                     // ventanas al patio en la pared de arriba
      if (x % 3 === 0) continue;
      const X = x * T;
      rect(X + 3, 8, T - 6, 44, '#dfe6e9'); rect(X + 6, 11, T - 12, 38, '#a8e0ff'); rect(X + 6, 30, T - 12, 2, '#dfe6e9'); rect(X + 15, 11, 2, 38, '#dfe6e9');
      rect(X + 8, 13, 5, 3, 'rgba(255,255,255,.8)');
    }
    for (let x = 3; x < W - 3; x += 3) flecha(x * T + 16, 5 * T + 16, 'rgba(41,128,185,.55)');   // flechas en el piso
    ctx.save(); ctx.fillStyle = 'rgba(41,128,185,.5)'; ctx.fillRect(T, 5 * T + 13, (W - 2) * T, 0); ctx.restore();
    cartel(2.6 * T, 3.5 * T, '◄ 💻 COMPUTACIÓN', '#2471a3', '#f5c542');
    cartel((W - 2.6) * T, 3.5 * T, 'PATIO ►', '#27ae60', '#f5c542');
    puertaBrillo(0, 5, '80,170,255');
  }
  function puertaBrillo(x, y, rgb) {
    ctx.save(); ctx.strokeStyle = 'rgba(' + rgb + ',' + (0.5 + 0.4 * Math.sin(frame / 12)).toFixed(2) + ')'; ctx.lineWidth = 3;
    ctx.strokeRect(x * T + 1.5, y * T + 1.5, T - 3, T - 3); ctx.restore();
  }
  function letreroVertical(x, y, alto, letras) {                       // tablón vertical pegado a la reja (como el del jardín)
    const X = x * T + 4, Y = y * T, W = T - 8, H = alto * T;
    rect(X, Y, W, H, '#1b4f72'); rect(X + 2, Y + 2, W - 4, H - 4, '#2471a3');
    rect(X + 3, Y + 3, 2, H - 6, 'rgba(255,255,255,.15)');
    ctx.save(); ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = 'bold 10px Courier New';
    const paso = Math.min(13, (H - 14) / (letras.length + 1));
    letras.split('').forEach((c, i) => ctx.fillText(c, X + W / 2, Y + 14 + i * paso));
    ctx.fillStyle = '#ffe28a'; ctx.fillText('▼', X + W / 2, Y + 14 + letras.length * paso + 1);
    ctx.restore();
  }
  function letreroPatio() {                                             // letrero vertical sobre la reja, justo encima de la puerta
    letreroVertical(0, 10.1, 4.85, 'COMPUTACIÓN');
    puertaBrillo(0, 15, '80,170,255');
  }
  let ultimoMapa = null;
  function alEntrar() {
    if (cur === ultimoMapa) return; ultimoMapa = cur;
    if (cur !== ROOM || isT()) return;
    api('/api/compu/lista?userId=' + encodeURIComponent(uid() || '')).then(d => {
      const n = (d.evaluaciones || []).filter(e => e.quedan > 0 && !e.usados).length;
      pendientes = n;
      if (n) toast('💻 Tienes ' + n + (n === 1 ? ' evaluación disponible' : ' evaluaciones disponibles') + '. ¡Siéntate frente a un computador!');
    }).catch(() => {});
  }
  let pendientes = 0;

  // =================================================================================================
  //  INTERACCIÓN (mirar un computador y pulsar Espacio)
  // =================================================================================================
  const _action = action;
  action = function () {
    if (cur === ROOM && !talking && !p.moving && !locked && !uiLock) {
      const [dx, dy] = V[p.dir], row = MAP[p.y + dy], c = row && row[p.x + dx];
      if (c === 'Ç') { abrir(); return; }
      if (c === 'Ñ') {
        if (isT()) abrir();
        else say('💻 Computador del profesor', ['Es el computador del profesor Hernán. 🔒', 'Para rendir tus evaluaciones usa cualquiera de los computadores de los estudiantes.']);
        return;
      }
      if (c === 'Ü') { say('🗄️ Rack de servidores', ['Aquí están los servidores del colegio: guardan las evaluaciones y los resultados. 💾', 'Las lucecitas verdes indican que todo funciona bien. ✅']); return; }
    }
    return _action.apply(this, arguments);
  };

  // =================================================================================================
  //  PANTALLA DE EVALUACIONES
  // =================================================================================================
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const coma = n => String(Math.round(n * 100) / 100).replace('.', ',');
  const notaTxt = n => (Math.round(n * 10) / 10).toFixed(1).replace('.', ',');
  const LETRA = i => String.fromCharCode(65 + i);
  const ICON = { 'Matemática': '🔢', 'Lenguaje': '📖', 'Ciencias': '🔬', 'Física': '🌎', 'Química': '⚗️', 'Biología': '🧬', 'Historia': '🏛️', 'Inglés': '🗣️', 'Educación Física': '🏃', 'Artes': '🎨', 'Tecnología': '💻', 'Religión': '⛪' };
  const TIPO = { ensayo: 'Ensayo', prueba: 'Prueba', control: 'Control' };
  const uid = () => localStorage.getItem('rpgUserId');
  const fecha = ms => { const d = new Date(ms); return d.toLocaleDateString('es-CL', { day: '2-digit', month: '2-digit' }) + ' ' + d.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' }); };
  const durTxt = s => s >= 3600 ? Math.floor(s / 3600) + ' h ' + Math.floor(s % 3600 / 60) + ' min' : s >= 60 ? Math.floor(s / 60) + ' min ' + (s % 60) + ' s' : s + ' s';
  // Escala chilena (igual que en el servidor, para la vista previa)
  function nota(P, total, ex, ap) {
    if (!(total > 0)) return 2;
    const p = Math.max(0, Math.min(total, P)), E = total * ex / 100;
    let n = p < E ? 2 + (ap - 2) * (p / E) : (total === E ? 7 : ap + (7 - ap) * ((p - E) / (total - E)));
    n = Math.round(n * 10 + 1e-9) / 10; return Math.max(2, Math.min(7, n));
  }

  async function api(url, opts = {}) {
    opts.headers = Object.assign({ 'Content-Type': 'application/json' }, opts.headers || {});
    if (isT()) opts.headers['x-teacher-token'] = sessionStorage.getItem('teacherToken') || '';
    if (opts.body && typeof opts.body !== 'string') opts.body = JSON.stringify(opts.body);
    const r = await fetch(url, opts), d = await r.json().catch(() => ({}));
    if (r.status === 401 && isT()) throw new Error('Tu sesión de profesor venció. Copia lo que estabas escribiendo, sal y vuelve a entrar como profesor.');
    if (!r.ok) throw new Error(d.error || ('Error de conexión (código ' + r.status + ')'));
    return d;
  }

  // ---- Estilos ----
  const css = document.createElement('style');
  css.textContent = `
  #cmp{position:fixed;inset:0;z-index:33;background:#0b1320;display:none;align-items:center;justify-content:center;padding:min(2vw,14px);font-family:"Segoe UI",system-ui,sans-serif}
  #cmp *{box-sizing:border-box}
  #cmpMon{width:100%;max-width:1100px;height:100%;display:flex;flex-direction:column;background:#1e272e;border-radius:14px;padding:10px 10px 6px;box-shadow:0 0 0 3px #000,0 10px 40px #000a}
  #cmpScr{flex:1;min-height:0;display:flex;flex-direction:column;background:#eef2f7;border-radius:6px;overflow:hidden;color:#1e272e}
  #cmpBar{display:flex;align-items:center;gap:8px;padding:6px 10px;background:linear-gradient(#2d3e50,#22313f);color:#fff;font-size:13px;font-weight:600}
  #cmpBar .ttl{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  #cmpBar button{font:inherit;font-size:12px;padding:5px 10px;border:0;border-radius:6px;background:#e74c3c;color:#fff;cursor:pointer}
  #cmpBar .clk{opacity:.8;font-variant-numeric:tabular-nums}
  #cmpTabs{display:flex;gap:6px;padding:8px 10px 0;background:#dfe6ee;overflow-x:auto}
  #cmpTabs button{font:inherit;font-size:13px;font-weight:600;padding:7px 12px;border:0;border-radius:8px 8px 0 0;background:#c8d3df;color:#2d3e50;cursor:pointer;white-space:nowrap}
  #cmpTabs button.on{background:#eef2f7;color:#0b5ed7}
  #cmpBody{flex:1;min-height:0;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:10px}
  #cmpBody>*{flex-shrink:0}
  #cmpFoot{display:flex;align-items:center;gap:8px;padding:8px 10px;background:#dfe6ee;border-top:1px solid #c8d3df;flex-wrap:wrap}
  #cmpFoot:empty{display:none}
  #cmpMsg{padding:4px 12px;font-size:12px;min-height:0;color:#b33939;background:#fff4e5;display:none}
  #cmpLed{height:6px;display:flex;justify-content:center;align-items:center;margin-top:5px}
  #cmpLed i{width:5px;height:5px;border-radius:50%;background:#2ecc71;box-shadow:0 0 6px #2ecc71}
  .cb{font:inherit;font-size:13px;font-weight:600;padding:8px 12px;border:0;border-radius:8px;background:#fff;color:#1e272e;cursor:pointer;box-shadow:0 1px 0 #0002,inset 0 0 0 1px #c8d3df}
  .cb:disabled{opacity:.5;cursor:default}
  .cb.pri{background:#0b5ed7;color:#fff;box-shadow:none}.cb.ok{background:#20bf6b;color:#fff;box-shadow:none}.cb.warn{background:#f7b731;box-shadow:none}.cb.dan{background:#fff0f0;color:#b33939}
  .cb.ia{background:linear-gradient(90deg,#8e44ad,#0b5ed7);color:#fff;box-shadow:none}
  .cb.sm{font-size:12px;padding:5px 9px}
  .ccard{background:#fff;border-radius:10px;padding:12px;box-shadow:0 1px 3px #0002}
  .crow{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
  .cgrow{flex:1;min-width:0}
  .ct{font-weight:700;font-size:15px;word-break:break-word}
  .cm{font-size:12px;color:#57606f;margin-top:2px}
  .chip{display:inline-block;font-size:11px;font-weight:700;padding:2px 8px;border-radius:20px;background:#dfe6ee;color:#2d3e50;margin-right:4px}
  .chip.pub{background:#d4f5e2;color:#137a3f}.chip.bor{background:#fdebd0;color:#9c640c}.chip.rev{background:#fde2e2;color:#b33939}.chip.ia{background:#ead7f5;color:#6c3483}
  .cfil{display:flex;gap:6px;flex-wrap:wrap}
  .cfil button{font:inherit;font-size:12px;padding:5px 10px;border:0;border-radius:20px;background:#dfe6ee;cursor:pointer}
  .cfil button.on{background:#0b5ed7;color:#fff}
  .cempty{text-align:center;color:#57606f;padding:30px 10px;font-size:14px;line-height:1.6}
  .cnota{font-weight:800;font-variant-numeric:tabular-nums}
  .cnota.r{color:#d63031}.cnota.a{color:#0652dd}
  .cq{background:#fff;border-radius:10px;padding:12px 14px;box-shadow:0 1px 3px #0002;border-left:5px solid #c8d3df}
  .cq.done{border-left-color:#20bf6b}
  .cq .qh{display:flex;gap:8px;align-items:baseline;margin-bottom:8px}
  .cq .qn{font-weight:800;color:#0b5ed7}
  .cq .qe{white-space:pre-wrap;flex:1;font-size:15px;line-height:1.45}
  .cq .qp{font-size:11px;color:#57606f;white-space:nowrap}
  .copt{display:flex;gap:10px;align-items:flex-start;padding:8px 10px;margin:4px 0;border-radius:8px;border:2px solid #dfe6ee;cursor:pointer;font-size:14px;line-height:1.4;background:#fafbfd}
  .copt:hover{border-color:#9fb6d6}
  .copt.sel{border-color:#0b5ed7;background:#e7f0ff}
  .copt b{min-width:22px;height:22px;border-radius:50%;background:#dfe6ee;display:inline-flex;align-items:center;justify-content:center;font-size:12px;flex-shrink:0}
  .copt.sel b{background:#0b5ed7;color:#fff}
  .copt.ok{border-color:#20bf6b;background:#e8f8ef}.copt.ok b{background:#20bf6b;color:#fff}
  .copt.bad{border-color:#eb3b5a;background:#fdecef}.copt.bad b{background:#eb3b5a;color:#fff}
  .cq textarea,.cf textarea,.cf input,.cf select{width:100%;font:inherit;font-size:14px;padding:8px;border:1px solid #b8c4d2;border-radius:8px;background:#fff;color:#1e272e}
  .cq textarea{min-height:80px;resize:vertical}
  .cnav{display:flex;gap:4px;flex-wrap:wrap;flex:1;min-width:0}
  .cnav button{font:inherit;font-size:11px;font-weight:700;width:28px;height:28px;border:0;border-radius:6px;background:#fff;cursor:pointer;box-shadow:inset 0 0 0 1px #c8d3df}
  .cnav button.r{background:#20bf6b;color:#fff;box-shadow:none}
  .ctimer{font-weight:800;font-variant-numeric:tabular-nums;padding:4px 10px;border-radius:8px;background:#fff}
  .ctimer.low{background:#eb3b5a;color:#fff;animation:cblink 1s infinite}
  @keyframes cblink{50%{opacity:.6}}
  .cres{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px}
  .cres div{background:#fff;border-radius:10px;padding:10px;text-align:center;box-shadow:0 1px 3px #0002}
  .cres b{display:block;font-size:26px;font-variant-numeric:tabular-nums}
  .cres span{font-size:12px;color:#57606f;font-weight:600}
  .cres span.cnota{font-size:inherit}
  .cbig{background:#fff;border-radius:12px;padding:16px;text-align:center;box-shadow:0 1px 3px #0002}
  .cbig .cnota{font-size:64px;line-height:1}
  .cf{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px}
  .cf label{font-size:12px;font-weight:700;color:#2d3e50;display:flex;flex-direction:column;gap:4px}
  .cf label small{font-weight:400;color:#57606f}
  .cf .full{grid-column:1/-1}
  .cf .chk{flex-direction:row;align-items:center;gap:8px;font-weight:600}
  .cf .chk input{width:auto}
  .cqe{background:#fff;border-radius:10px;padding:10px 12px;box-shadow:0 1px 3px #0002;display:flex;flex-direction:column;gap:8px;border-left:5px solid #0b5ed7}
  .cqe.tx{border-left-color:#8e44ad}
  .cqe .cqh{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
  .cqe .cqh b{font-size:14px}
  .cqe .cqh input{width:74px}
  .cqe textarea,.cqe input[type=text],.cqe input[type=number],.cqe select{font:inherit;font-size:14px;padding:7px;border:1px solid #b8c4d2;border-radius:8px;background:#fff;color:#1e272e}
  .cqe textarea{width:100%;min-height:58px;resize:vertical}
  .calt{display:flex;gap:6px;align-items:center}
  .calt input[type=text]{flex:1;min-width:0}
  .calt input[type=radio]{width:20px;height:20px;accent-color:#20bf6b;flex-shrink:0}
  .csum{font-weight:700;padding:6px 10px;border-radius:8px;background:#d4f5e2;color:#137a3f;font-size:13px}
  .csum.bad{background:#fde2e2;color:#b33939}
  .cscale{display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:3px;font-size:12px;font-variant-numeric:tabular-nums}
  .cscale div{background:#f4f6f9;border-radius:4px;padding:3px 4px;display:flex;justify-content:space-between}
  .ctab{width:100%;border-collapse:collapse;font-size:13px;background:#fff;border-radius:10px;overflow:hidden}
  .ctab th,.ctab td{padding:7px 8px;border-bottom:1px solid #eef2f7;text-align:left}
  .ctab th{background:#2d3e50;color:#fff;font-size:12px;position:sticky;top:0}
  .ctab tr.cl{cursor:pointer}.ctab tr.cl:hover td{background:#f4f8ff}
  .cbarra{height:8px;border-radius:4px;background:#eef2f7;overflow:hidden;min-width:60px}
  .cbarra i{display:block;height:100%;background:#20bf6b}
  .cdet{font-size:13px;line-height:1.5;margin-top:6px;padding:8px 10px;border-radius:8px;background:#f4f6f9;white-space:pre-wrap}
  .cdet.ok{background:#e8f8ef}.cdet.bad{background:#fdecef}.cdet.par{background:#fff6e0}
  .cload{text-align:center;padding:40px;color:#57606f;font-size:14px}
  .cload::before{content:"";display:block;width:34px;height:34px;margin:0 auto 10px;border-radius:50%;border:4px solid #c8d3df;border-top-color:#0b5ed7;animation:cspin 1s linear infinite}
  @keyframes cspin{to{transform:rotate(360deg)}}
  #cmpModal{position:fixed;inset:0;z-index:34;background:#0009;display:none;align-items:center;justify-content:center;padding:14px}
  #cmpModal>div{background:#fff;border-radius:12px;max-width:520px;width:100%;padding:16px;display:flex;flex-direction:column;gap:12px;max-height:90vh;overflow:auto;font-family:"Segoe UI",system-ui,sans-serif;color:#1e272e}
  #cmpModal h3{margin:0;font-size:17px}
  #cmpModal p{margin:0;font-size:14px;line-height:1.5}
  .cimgs{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 8px}
  .cimgs img{max-width:100%;max-height:260px;border-radius:8px;border:2px solid #dfe6ee;cursor:zoom-in;background:#fff}
  .copt .calt-img{position:relative;display:inline-block;margin-top:4px}
  .copt .calt-img img{max-width:min(100%,260px);max-height:150px;border-radius:6px;border:1px solid #dfe6ee;display:block;background:#fff}
  .copt .calt-img i{position:absolute;right:3px;top:3px;font-style:normal;font-size:13px;background:#fffd;border-radius:6px;padding:1px 4px;cursor:zoom-in}
  .copt>span{display:flex;flex-direction:column;align-items:flex-start;min-width:0}
  .cthumbs{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
  .cthumb{position:relative;width:74px;height:74px;border-radius:8px;overflow:hidden;border:2px solid #b8c4d2;background:#fff}
  .cthumb img{width:100%;height:100%;object-fit:cover;cursor:zoom-in}
  .cthumb button{position:absolute;right:2px;top:2px;border:0;border-radius:50%;width:22px;height:22px;background:#eb3b5a;color:#fff;font-size:11px;cursor:pointer;padding:0}
  .calt .cthumb{width:46px;height:46px;flex-shrink:0}
  #cmpZoom{position:fixed;inset:0;z-index:35;background:#000d;display:none;align-items:center;justify-content:center;cursor:zoom-out;padding:10px}
  #cmpZoom img{max-width:96vw;max-height:94vh;border-radius:6px;background:#fff}
  @media (max-width:600px){#cmp{padding:0}#cmpMon{border-radius:0;padding:4px}.cbig .cnota{font-size:52px}.ctab .hm{display:none}}
  `;
  document.head.appendChild(css);
  const root = document.createElement('div');
  root.id = 'cmp';
  root.innerHTML = '<div id="cmpMon"><div id="cmpScr"><div id="cmpBar"><span>🖥️</span><span class="ttl" id="cmpTtl">ILC·OS</span><span class="clk" id="cmpClk"></span><button id="cmpX">✖ Salir</button></div>' +
    '<div id="cmpTabs"></div><div id="cmpMsg"></div><div id="cmpBody"></div><div id="cmpFoot"></div></div><div id="cmpLed"><i></i></div></div>';
  document.body.appendChild(root);
  const modal = document.createElement('div'); modal.id = 'cmpModal'; modal.innerHTML = '<div></div>'; document.body.appendChild(modal);
  const body = () => $('cmpBody'), foot = () => $('cmpFoot');
  const zoomEl = document.createElement('div'); zoomEl.id = 'cmpZoom'; zoomEl.innerHTML = '<img alt="">'; document.body.appendChild(zoomEl);
  zoomEl.onclick = () => { zoomEl.style.display = 'none'; };
  function zoom(src) { zoomEl.firstChild.src = src; zoomEl.style.display = 'flex'; }
  root.addEventListener('click', e => {
    const t = e.target;
    if (t.matches && (t.matches('.cimgs img') || t.matches('.cthumb img'))) { zoom(t.src); return; }
    if (t.matches && t.matches('.calt-img i')) { e.stopPropagation(); zoom(t.previousSibling.src); }
  }, true);
  const imgsHTML = list => (list && list.length ? '<div class="cimgs">' + list.map(u => '<img src="' + esc(u) + '" alt="Imagen de la pregunta" loading="lazy">').join('') + '</div>' : '');
  const altImgHTML = u => (u ? '<span class="calt-img"><img src="' + esc(u) + '" alt="Imagen de la alternativa" loading="lazy"><i title="Ampliar">🔍</i></span>' : '');
  setInterval(() => { if (S.open) $('cmpClk').textContent = new Date().toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' }); }, 1000);

  // Diálogo propio (confirmar / avisar) que no cierra la pantalla
  function dialogo(titulo, html, botones) {
    return new Promise(res => {
      const box = modal.firstChild;
      box.innerHTML = '<h3>' + esc(titulo) + '</h3><div>' + html + '</div><div class="crow" style="justify-content:flex-end"></div>';
      const fila = box.lastChild;
      botones.forEach(([txt, cls, val]) => { const b = document.createElement('button'); b.className = 'cb ' + (cls || ''); b.textContent = txt; b.onclick = () => { modal.style.display = 'none'; res(val); }; fila.appendChild(b); });
      modal.style.display = 'flex';
    });
  }
  const confirmar = (t, html, si = 'Sí', cls = 'pri') => dialogo(t, html, [['Cancelar', '', false], [si, cls, true]]);

  // ---- Estado ----
  const S = { open: false, vista: 'inicio', tab: 'evals', filtro: 'Todas', lista: null, anteriores: [], profe: null, ev: null, ans: [], timer: null, fin: null, preview: false, resultado: null, ed: null, resultados: null };
  function msg(t) { const m = $('cmpMsg'); m.textContent = t || ''; m.style.display = t ? 'block' : 'none'; }
  function titulo(t) { $('cmpTtl').textContent = 'ILC·OS · ' + t; }
  function tabs(lista) {
    const el = $('cmpTabs'); el.innerHTML = '';
    if (!lista) { el.style.display = 'none'; return; }
    el.style.display = 'flex';
    lista.forEach(([id, txt]) => { const b = document.createElement('button'); b.textContent = txt; b.className = S.tab === id ? 'on' : ''; b.onclick = () => { S.tab = id; inicio(); }; el.appendChild(b); });
  }
  function cargando(t) { body().innerHTML = '<div class="cload">' + esc(t || 'Cargando…') + '</div>'; foot().innerHTML = ''; }
  function boton(txt, cls, fn) { const b = document.createElement('button'); b.className = 'cb ' + (cls || ''); b.innerHTML = txt; b.onclick = fn; return b; }
  function notaHTML(n, ap, extra) { return '<span class="cnota ' + (n < ap ? 'r' : 'a') + '"' + (extra || '') + '>' + notaTxt(n) + '</span>'; }

  function abrir() {
    if (S.open) return;
    if (!sessionStorage.getItem('rol')) return;
    S.open = true; uiLock = true; DIRS.forEach(k => keys[k] = false);
    root.style.display = 'flex'; msg('');
    try { screen.orientation.unlock(); } catch (e) {}
    S.vista = 'inicio'; S.tab = isT() ? 'mis' : 'evals';
    inicio();
  }
  function cerrar() {
    pararTimer();
    S.open = false; root.style.display = 'none'; modal.style.display = 'none'; uiLock = false; DIRS.forEach(k => keys[k] = false);
  }
  $('cmpX').onclick = async () => {
    if (S.preview && (S.vista === 'prueba' || S.vista === 'resultado')) { pararTimer(); S.previewVolver(); return; }
    if (S.vista === 'prueba') {
      const ok = await confirmar('¿Salir de la evaluación?', '<p>Tus respuestas quedan guardadas en este dispositivo y puedes volver a entrar para terminarla.' + (S.ev && S.ev.tiempo ? ' <b>¡Ojo! El tiempo sigue corriendo.</b>' : '') + '</p>', 'Salir');
      if (!ok) return;
    }
    if (S.vista === 'editor' && S.ed && S.ed.sucio) {
      const ok = await confirmar('¿Salir sin guardar?', '<p>Tienes cambios sin guardar en esta evaluación.</p>', 'Salir sin guardar', 'dan');
      if (!ok) return;
    }
    if (S.vista !== 'inicio') { pararTimer(); S.vista = 'inicio'; inicio(); return; }
    cerrar();
  };
  addEventListener('keydown', e => {
    if (!S.open || e.key !== 'Escape') return;
    if (modal.style.display === 'flex') { modal.style.display = 'none'; return; }
    if (S.vista === 'inicio') cerrar();
  });

  // =================================================================================================
  //  INICIO
  // =================================================================================================
  function inicio() {
    S.vista = 'inicio'; msg('');
    if (isT()) return inicioProfe();
    titulo('Evaluaciones');
    tabs([['evals', '📝 Evaluaciones'], ['mios', '📊 Mis resultados']]);
    cargando('Conectando con el servidor del colegio…');
    const go = () => api('/api/compu/lista?userId=' + encodeURIComponent(uid() || ''));
    (uid() ? go() : loadHud().then(go)).then(d => {
      S.lista = d.evaluaciones || []; S.anteriores = d.anteriores || [];
      if (S.tab === 'mios') misResultados(); else listaEstudiante();
    }).catch(e => { body().innerHTML = '<div class="cempty">⚠️ ' + esc(e.message) + '</div>'; });
  }
  function filtroAsignaturas(lista, render) {
    const asign = ['Todas', ...new Set(lista.map(e => e.asignatura))];
    if (!asign.includes(S.filtro)) S.filtro = 'Todas';
    if (asign.length <= 2) return null;
    const f = document.createElement('div'); f.className = 'cfil';
    asign.forEach(a => { const b = document.createElement('button'); b.textContent = (ICON[a] || '📚') + ' ' + a; b.className = S.filtro === a ? 'on' : ''; b.onclick = () => { S.filtro = a; render(); }; f.appendChild(b); });
    return f;
  }
  function listaEstudiante() {
    const B = body(); B.innerHTML = ''; foot().innerHTML = '';
    const nombre = (me && me.name) || '';
    const hola = document.createElement('div'); hola.className = 'ccard';
    hola.innerHTML = '<div class="ct">👋 Hola' + (nombre && !/^Jugador \d+$/.test(nombre) ? ', ' + esc(nombre) : '') + '</div><div class="cm">Elige una evaluación. Al entregar verás tus buenas, malas y omitidas, tu puntaje y tu nota (escala de 2,0 a 7,0).</div>';
    B.appendChild(hola);
    const f = filtroAsignaturas(S.lista, listaEstudiante); if (f) B.appendChild(f);
    const lista = S.lista.filter(e => S.filtro === 'Todas' || e.asignatura === S.filtro);
    if (!lista.length) { B.insertAdjacentHTML('beforeend', '<div class="cempty">📭 Por ahora no hay evaluaciones publicadas.<br>Cuando tus profesores suban un ensayo o una prueba, aparecerá aquí.</div>'); return; }
    lista.forEach(e => {
      const c = document.createElement('div'); c.className = 'ccard';
      const ult = e.misIntentos[0];
      c.innerHTML = '<div class="crow"><div style="font-size:30px">' + (ICON[e.asignatura] || '📚') + '</div><div class="cgrow">' +
        '<div class="ct">' + esc(e.titulo) + '</div>' +
        '<div class="cm"><span class="chip">' + esc(TIPO[e.tipo] || 'Prueba') + '</span>' + esc(e.asignatura) + (e.curso ? ' · ' + esc(e.curso) : '') + (e.autor ? ' · ' + esc(e.autor) : '') + '</div>' +
        '<div class="cm">📋 ' + e.nPreguntas + ' preguntas (' + e.nAlt + ' de alternativas' + (e.nTexto ? ', ' + e.nTexto + ' de desarrollo' : '') + ') · 🎯 ' + coma(e.total) + ' puntos · ⏱️ ' + (e.tiempo ? e.tiempo + ' min' : 'sin límite de tiempo') + ' · 🔁 ' + e.usados + '/' + e.intentos + ' intentos</div>' +
        (ult ? '<div class="cm">Tu ' + (e.usados > 1 ? 'mejor nota' : 'nota') + ': ' + notaHTML(e.mejor, e.aprobacion, ' style="font-size:16px"') + (ult.revisar ? ' <span class="chip rev">por revisar</span>' : '') + '</div>' : '') +
        '</div></div>';
      const fila = document.createElement('div'); fila.className = 'crow'; fila.style.marginTop = '8px'; fila.style.justifyContent = 'flex-end';
      if (ult) fila.appendChild(boton('📊 Ver resultado', 'sm', () => verResultado(ult.id)));
      if (e.enCurso) fila.appendChild(boton('▶️ Continuar', 'warn', () => comenzar(e)));
      else if (e.quedan > 0) fila.appendChild(boton(e.usados ? '🔁 Nuevo intento' : '▶️ Comenzar', 'pri', () => comenzar(e)));
      c.appendChild(fila);
      B.appendChild(c);
    });
  }
  function misResultados() {
    const B = body(); B.innerHTML = ''; foot().innerHTML = '';
    const filas = [];
    S.lista.forEach(e => e.misIntentos.forEach(x => filas.push(Object.assign({ titulo: e.titulo, asignatura: e.asignatura, aprobacion: e.aprobacion }, x))));
    S.anteriores.forEach(x => filas.push(Object.assign({ aprobacion: 4 }, x)));
    filas.sort((a, b) => b.at - a.at);
    if (!filas.length) { B.innerHTML = '<div class="cempty">Aún no has rendido evaluaciones. ¡Anímate con la primera! 💪</div>'; return; }
    const prom = filas.reduce((s, x) => s + x.nota, 0) / filas.length;
    B.insertAdjacentHTML('beforeend', '<div class="cres"><div><b>' + filas.length + '</b><span>evaluaciones rendidas</span></div><div><b>' + notaHTML(Math.round(prom * 10) / 10, 4) + '</b><span>promedio</span></div><div><b>' + filas.filter(x => x.nota >= x.aprobacion).length + '</b><span>aprobadas</span></div></div>');
    const t = document.createElement('table'); t.className = 'ctab';
    t.innerHTML = '<tr><th>Evaluación</th><th class="hm">Fecha</th><th>✔</th><th>✖</th><th>○</th><th>Puntaje</th><th>Nota</th></tr>' + filas.map((x, i) =>
      '<tr class="cl" data-i="' + i + '"><td>' + (ICON[x.asignatura] || '📚') + ' ' + esc(x.titulo || '') + (x.revisar ? ' <span class="chip rev">por revisar</span>' : '') + '</td><td class="hm">' + fecha(x.at) + '</td><td>' + x.buenas + '</td><td>' + x.malas + '</td><td>' + x.omitidas + '</td><td>' + coma(x.puntaje) + '/' + coma(x.total) + '</td><td>' + notaHTML(x.nota, x.aprobacion) + '</td></tr>').join('');
    t.querySelectorAll('tr.cl').forEach(tr => tr.onclick = () => verResultado(filas[+tr.dataset.i].id));
    B.appendChild(t);
    B.insertAdjacentHTML('beforeend', '<div class="cm" style="text-align:center">✔ buenas · ✖ malas · ○ omitidas · Toca una fila para ver el detalle</div>');
  }

  // =================================================================================================
  //  RENDIR UNA EVALUACIÓN
  // =================================================================================================
  const claveBorrador = id => 'compuResp_' + (uid() || '') + '_' + id;
  async function comenzar(e) {
    if (!e.enCurso) {
      const ok = await confirmar('▶️ ' + e.titulo,
        '<p>' + e.nPreguntas + ' preguntas · ' + coma(e.total) + ' puntos · ' + (e.tiempo ? '<b>tienes ' + e.tiempo + ' minutos</b> (al terminar el tiempo se entrega sola)' : 'sin límite de tiempo') + '.</p>' +
        '<p style="margin-top:6px">Intentos: ' + (e.usados + 1) + ' de ' + e.intentos + '. ' + (e.quedan === 1 ? '<b>Es tu único intento disponible.</b>' : '') + '</p>' +
        '<p style="margin-top:6px">Escala: exigencia ' + e.exigencia + ' % · nota de aprobación ' + notaTxt(e.aprobacion) + '.</p>', '¡Comenzar!');
      if (!ok) return;
    }
    cargando('Preparando tu evaluación…');
    try {
      const d = await api('/api/compu/iniciar', { method: 'POST', body: { userId: uid(), id: e.id } });
      S.ev = d.evaluacion; S.preview = false;
      S.ans = []; try { const b = JSON.parse(localStorage.getItem(claveBorrador(S.ev.id)) || 'null'); if (b && b.inicio === d.inicio && Array.isArray(b.ans)) S.ans = b.ans; } catch (er) {}
      S.inicio = d.inicio;
      S.fin = d.quedanSeg === null ? null : Date.now() + d.quedanSeg * 1000;
      vistaPrueba();
    } catch (er) { msg('⚠️ ' + er.message); inicio(); }
  }
  function guardarBorrador() { if (S.preview || !S.ev) return; try { localStorage.setItem(claveBorrador(S.ev.id), JSON.stringify({ inicio: S.inicio, ans: S.ans })); } catch (e) {} }
  const respondida = q => { const r = S.ans[q.i]; return !!r && (q.tipo === 'texto' ? !!(r.t && r.t.trim()) : Number.isInteger(r.a)); };
  function vistaPrueba() {
    S.vista = 'prueba'; tabs(null); msg('');
    const ev = S.ev;
    titulo((S.preview ? '👁️ Vista previa · ' : '') + ev.titulo);
    const B = body(); B.innerHTML = '';
    const head = document.createElement('div'); head.className = 'ccard';
    head.innerHTML = '<div class="crow"><div style="font-size:30px">' + (ICON[ev.asignatura] || '📚') + '</div><div class="cgrow"><div class="ct">' + esc(ev.titulo) + '</div>' +
      '<div class="cm">' + esc(ev.asignatura) + (ev.curso ? ' · ' + esc(ev.curso) : '') + ' · ' + ev.preguntas.length + ' preguntas · ' + coma(ev.total) + ' puntos · exigencia ' + ev.exigencia + ' %</div></div></div>' +
      (ev.instrucciones ? '<div class="cdet" style="margin-top:8px">📌 ' + esc(ev.instrucciones) + '</div>' : '') +
      (S.preview ? '<div class="cdet par" style="margin-top:8px">👁️ Estás viendo la evaluación como la verán tus estudiantes. Al entregar se corrige, pero NO se guarda.</div>' : '');
    B.appendChild(head);
    ev.preguntas.forEach((q, k) => {
      const c = document.createElement('div'); c.className = 'cq' + (respondida(q) ? ' done' : ''); c.id = 'cq' + k;
      c.innerHTML = '<div class="qh"><span class="qn">' + (k + 1) + '.</span><span class="qe">' + esc(q.enunciado) + '</span><span class="qp">' + coma(q.puntos) + ' pt' + (q.puntos === 1 ? '' : 's') + '</span></div>' + imgsHTML(q.imagenes);
      if (q.tipo === 'alternativas') {
        q.alternativas.forEach((a, j) => {
          const o = document.createElement('div'); o.className = 'copt' + (S.ans[q.i] && S.ans[q.i].a === j ? ' sel' : '');
          o.innerHTML = '<b>' + LETRA(j) + '</b><span>' + (a ? '<span>' + esc(a) + '</span>' : '') + altImgHTML((q.altImgs || [])[j]) + '</span>';
          o.onclick = () => {
            const ya = S.ans[q.i] && S.ans[q.i].a === j;
            S.ans[q.i] = ya ? {} : { a: j };                                   // tocar de nuevo la marcada la desmarca (queda omitida)
            c.querySelectorAll('.copt').forEach((x, jj) => x.classList.toggle('sel', !ya && jj === j));
            c.classList.toggle('done', respondida(q)); guardarBorrador(); navPrueba();
          };
          c.appendChild(o);
        });
      } else {
        const t = document.createElement('textarea'); t.placeholder = 'Escribe tu respuesta aquí…'; t.maxLength = 3000;
        t.value = (S.ans[q.i] && S.ans[q.i].t) || '';
        t.oninput = () => { S.ans[q.i] = { t: t.value }; c.classList.toggle('done', respondida(q)); guardarBorrador(); navPrueba(); };
        c.appendChild(t);
      }
      B.appendChild(c);
    });
    const F = foot(); F.innerHTML = '';
    const nav = document.createElement('div'); nav.className = 'cnav'; nav.id = 'cmpNav'; F.appendChild(nav);
    const tm = document.createElement('span'); tm.className = 'ctimer'; tm.id = 'cmpTimer'; F.appendChild(tm);
    F.appendChild(boton('📤 Entregar', 'ok', () => entregar(false)));
    navPrueba(); arrancarTimer();
    B.scrollTop = 0;
  }
  function navPrueba() {
    const nav = $('cmpNav'); if (!nav || !S.ev) return;
    nav.innerHTML = '';
    S.ev.preguntas.forEach((q, k) => { const b = document.createElement('button'); b.textContent = k + 1; b.className = respondida(q) ? 'r' : ''; b.title = respondida(q) ? 'Respondida' : 'Sin responder'; b.onclick = () => { const el = $('cq' + k); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }; nav.appendChild(b); });
    const tm = $('cmpTimer'); if (tm && !S.fin) tm.textContent = S.ev.preguntas.filter(respondida).length + '/' + S.ev.preguntas.length;
  }
  function pararTimer() { if (S.timer) { clearInterval(S.timer); S.timer = null; } }
  function arrancarTimer() {
    pararTimer();
    if (!S.fin) return;
    const tick = () => {
      const tm = $('cmpTimer'); const s = Math.max(0, Math.round((S.fin - Date.now()) / 1000));
      if (tm) { tm.textContent = '⏱️ ' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); tm.classList.toggle('low', s <= 60); }
      if (s <= 0) { pararTimer(); toast('⏰ ¡Se acabó el tiempo! Entregando tu evaluación…'); entregar(true); }
    };
    tick(); S.timer = setInterval(tick, 500);
  }
  let entregando = false;
  async function entregar(forzado) {
    if (entregando || !S.ev) return;
    const ev = S.ev, faltan = ev.preguntas.filter(q => !respondida(q)).length;
    if (!forzado) {
      const ok = await confirmar('📤 ¿Entregar la evaluación?', faltan ? '<p>Te ' + (faltan === 1 ? 'queda <b>1 pregunta sin responder</b>: quedará' : 'quedan <b>' + faltan + ' preguntas sin responder</b>: quedarán') + ' como <b>omitida' + (faltan === 1 ? '' : 's') + '</b>.</p>' : '<p>Respondiste todas las preguntas. Una vez entregada no puedes cambiar tus respuestas.</p>', 'Entregar', 'ok');
      if (!ok || S.vista !== 'prueba') return;
    }
    entregando = true; pararTimer();
    const respuestas = []; ev.preguntas.forEach(q => { respuestas[q.i] = S.ans[q.i] || {}; });
    const tieneTexto = ev.preguntas.some(q => q.tipo === 'texto' && respondida(q));
    cargando(tieneTexto ? 'Corrigiendo tus respuestas… (las de desarrollo las revisa la IA, puede tardar unos segundos) 🤖' : 'Corrigiendo…');
    try {
      let d;
      if (S.preview) d = await api('/api/compu/profe/probar', { method: 'POST', body: { evaluacion: S.preview, respuestas } });
      else d = await api('/api/compu/entregar', { method: 'POST', body: { userId: uid(), id: ev.id, respuestas } });
      if (!S.preview) { try { localStorage.removeItem(claveBorrador(ev.id)); } catch (e) {} if (window.SND) SND.play('mission'); }
      mostrarResultado(d.resultado);
    } catch (e) {
      msg('⚠️ ' + e.message + ' Tus respuestas siguen guardadas: intenta entregar de nuevo.');
      vistaPrueba();
    } finally { entregando = false; }
  }

  // =================================================================================================
  //  RESULTADO
  // =================================================================================================
  async function verResultado(id) {
    cargando();
    try { const d = await api('/api/compu/resultado?userId=' + encodeURIComponent(uid() || '') + '&intento=' + encodeURIComponent(id)); mostrarResultado(d.resultado); }
    catch (e) { msg('⚠️ ' + e.message); inicio(); }
  }
  function detalleHTML(d, ap) {
    const cls = { buena: 'ok', mala: 'bad', omitida: '', parcial: 'par' }[d.estado];
    const est = { buena: '✅ Buena', mala: '❌ Mala', omitida: '⚪ Omitida', parcial: '🟡 Parcial' }[d.estado] + (d.revisar ? ' · ⏳ por revisar' : '');
    let h = '<div class="cq"><div class="qh"><span class="qn">' + d.n + '.</span><span class="qe">' + esc(d.enunciado) + '</span><span class="qp">' + coma(d.puntos) + '/' + coma(d.max) + ' pts</span></div>' + imgsHTML(d.imagenes);
    if (d.tipo === 'alternativas') {
      d.alternativas.forEach((a, j) => {
        const c = j === d.correcta ? ' ok' : (j === d.tu ? ' bad' : '');
        h += '<div class="copt' + c + '" style="cursor:default"><b>' + LETRA(j) + '</b><span><span>' + esc(a) + (j === d.tu ? ' <i style="font-size:12px;color:#57606f">(tu respuesta)</i>' : '') + '</span>' + altImgHTML((d.altImgs || [])[j]) + '</span></div>';
      });
    } else {
      h += '<div class="cdet ' + cls + '"><b>Tu respuesta:</b> ' + (d.tu ? esc(d.tu) : '<i>(en blanco)</i>') + '</div>';
      if (d.pauta) h += '<div class="cdet"><b>Respuesta esperada:</b> ' + esc(d.pauta) + '</div>';
    }
    h += '<div class="cm" style="margin-top:6px"><b>' + est + '</b>' + (d.comentario ? ' · ' + esc(d.comentario) : '') + '</div>';
    if (d.explicacion) h += '<div class="cdet" style="margin-top:6px">💡 ' + esc(d.explicacion) + '</div>';
    return h + '</div>';
  }
  function resumenHTML(r) {
    const pct = r.total ? Math.round(r.puntaje / r.total * 100) : 0;
    return '<div class="cbig">' + '<div class="cm" style="font-size:13px;font-weight:700">' + (ICON[r.asignatura] || '📚') + ' ' + esc(r.titulo || '') + '</div>' +
      '<div style="margin:8px 0 4px;font-size:13px;color:#57606f">Tu nota</div>' + notaHTML(r.nota, r.aprobacion) +
      '<div style="margin-top:6px;font-weight:700;color:' + (r.aprobada ? '#0652dd' : '#d63031') + '">' + (r.aprobada ? (r.nota >= 6 ? '🌟 ¡Excelente trabajo!' : '🎉 ¡Aprobado!') : '💪 ¡No te rindas, a repasar!') + '</div>' +
      (r.revisar ? '<div class="cdet par" style="margin-top:8px">⏳ Algunas respuestas escritas quedaron <b>por revisar</b>: tu profesor las corregirá y tu nota puede subir.</div>' : '') + '</div>' +
      '<div class="cres">' +
      '<div><b style="color:#20bf6b">' + r.buenas + '</b><span>✅ Buenas</span></div>' +
      '<div><b style="color:#eb3b5a">' + r.malas + '</b><span>❌ Malas</span></div>' +
      '<div><b style="color:#778ca3">' + r.omitidas + '</b><span>⚪ Omitidas</span></div>' +
      (r.parciales ? '<div><b style="color:#f7b731">' + r.parciales + '</b><span>🟡 Parciales</span></div>' : '') +
      '<div><b>' + coma(r.puntaje) + '<small style="font-size:14px;color:#57606f">/' + coma(r.total) + '</small></b><span>🎯 Puntaje (' + pct + ' %)</span></div>' +
      '</div>' +
      '<div class="cm" style="text-align:center">Escala: exigencia ' + r.exigencia + ' % · nota de aprobación ' + notaTxt(r.aprobacion) + ' · notas de 2,0 a 7,0' + (r.dur ? ' · tiempo: ' + durTxt(r.dur) : '') + '</div>';
  }
  function mostrarResultado(r) {
    S.vista = 'resultado'; S.resultado = r; tabs(null); pararTimer();
    titulo('Resultado');
    const B = body(); B.innerHTML = resumenHTML(r);
    if (r.detalle) {
      if (r.cambiada) B.insertAdjacentHTML('beforeend', '<div class="cdet par">ℹ️ El profesor modificó esta evaluación después de que la respondiste: la revisión puede no coincidir exactamente.</div>');
      B.insertAdjacentHTML('beforeend', '<div class="ct" style="margin-top:6px">📝 Revisión pregunta por pregunta</div>' + r.detalle.map(d => detalleHTML(d, r.aprobacion)).join(''));
    } else B.insertAdjacentHTML('beforeend', '<div class="cempty">🔒 Tu profesor eligió no mostrar las respuestas correctas de esta evaluación.</div>');
    const F = foot(); F.innerHTML = '';
    F.appendChild(boton('⬅️ Volver', '', () => { if (S.preview) S.previewVolver(); else inicio(); }));
    B.scrollTop = 0;
  }

  // =================================================================================================
  //  PROFESOR · INICIO
  // =================================================================================================
  function inicioProfe() {
    titulo('Evaluaciones · Profesor');
    tabs([['mis', '📚 Evaluaciones'], ['ayuda', '❓ Cómo funciona']]);
    if (S.tab === 'ayuda') return ayudaProfe();
    cargando();
    api('/api/compu/profe/lista').then(d => { S.profe = d; listaProfe(); }).catch(e => { body().innerHTML = '<div class="cempty">⚠️ ' + esc(e.message) + '</div>'; });
  }
  function ayudaProfe() {
    foot().innerHTML = '';
    body().innerHTML = '<div class="ccard" style="font-size:14px;line-height:1.6">' +
      '<div class="ct">❓ Cómo funcionan las evaluaciones</div>' +
      '<p>1️⃣ <b>Crea</b> una evaluación desde cero (➕ Nueva) o pídele una a la IA (✨ Crear con IA). La IA usa los ejercicios de <b>tu libro de clases</b> de esa asignatura (la materia que estás pasando) y, si quieres, un tema que tú escribas.</p>' +
      '<p>2️⃣ <b>Preguntas</b>: de <b>alternativas</b> (2 a 6 opciones, marcas la correcta) o de <b>texto</b> (el estudiante escribe). En las de texto escribe la <b>pauta</b>: la IA corrige comparando con ella y puede dar puntaje parcial. Si además escribes <b>respuestas aceptadas</b> (separadas por ;), las que coincidan exacto se corrigen solas.</p>' +
      '<p>3️⃣ <b>Puntaje y escala</b>: eliges el puntaje total y el de cada pregunta (la suma debe coincidir), la <b>exigencia</b> (60 % por defecto) y la <b>nota de aprobación</b> (4,0). Las notas van de <b>2,0 a 7,0</b>. Abajo del formulario ves la tabla de notas.</p>' +
      '<p>4️⃣ <b>Publica</b> la evaluación para que aparezca en los computadores de los estudiantes. Puedes ponerle tiempo límite, cantidad de intentos y elegir si al terminar ven las respuestas correctas.</p>' +
      '<p>5️⃣ En <b>📊 Resultados</b> ves las notas de cada estudiante, el logro por pregunta y puedes <b>cambiar el puntaje</b> de las respuestas escritas (la nota se recalcula sola). También puedes descargar una planilla CSV.</p></div>';
  }
  function listaProfe() {
    const d = S.profe, B = body(); B.innerHTML = '';
    const F = foot(); F.innerHTML = '';
    F.appendChild(boton('➕ Nueva evaluación', 'pri', () => abrirEditor(null)));
    F.appendChild(boton('✨ Crear con IA', 'ia', () => generarIA()));
    if (d.almacenamiento === 'archivo') B.insertAdjacentHTML('beforeend', '<div class="cdet par">⚠️ El servidor está guardando las evaluaciones en un archivo local (falta la tabla «evaluaciones» en Supabase): si el servidor se reinicia, se pueden perder. Las instrucciones están en computacion.js.</div>');
    const f = filtroAsignaturas(d.evaluaciones, listaProfe); if (f) B.appendChild(f);
    const lista = d.evaluaciones.filter(e => S.filtro === 'Todas' || e.asignatura === S.filtro);
    if (!lista.length) { B.insertAdjacentHTML('beforeend', '<div class="cempty">Aún no hay evaluaciones.<br>Crea la primera con <b>➕ Nueva evaluación</b> o deja que la IA te arme una con <b>✨ Crear con IA</b>.</div>'); return; }
    lista.forEach(e => {
      const c = document.createElement('div'); c.className = 'ccard';
      const st = e.stats;
      c.innerHTML = '<div class="crow"><div style="font-size:30px">' + (ICON[e.asignatura] || '📚') + '</div><div class="cgrow">' +
        '<div class="ct">' + esc(e.titulo) + '</div>' +
        '<div class="cm">' + (e.publicada ? '<span class="chip pub">Publicada</span>' : '<span class="chip bor">Borrador</span>') + '<span class="chip">' + esc(TIPO[e.tipo]) + '</span>' + (e.ia ? '<span class="chip ia">✨ IA</span>' : '') + (st.porRevisar ? '<span class="chip rev">' + st.porRevisar + ' por revisar</span>' : '') + esc(e.asignatura) + (e.curso ? ' · ' + esc(e.curso) : '') + (e.autor ? ' · ' + esc(e.autor) : '') + '</div>' +
        '<div class="cm">📋 ' + e.preguntas.length + ' preguntas · 🎯 ' + coma(e.total) + ' pts · exigencia ' + e.exigencia + ' % · ⏱️ ' + (e.tiempo ? e.tiempo + ' min' : 'sin límite') + ' · 🔁 ' + e.intentos + ' intento' + (e.intentos > 1 ? 's' : '') + '</div>' +
        '<div class="cm">👥 ' + st.estudiantes + ' estudiante' + (st.estudiantes === 1 ? '' : 's') + ' · ' + st.respuestas + ' entrega' + (st.respuestas === 1 ? '' : 's') + (st.promedio !== null ? ' · promedio ' + notaHTML(st.promedio, e.aprobacion) : '') + '</div>' +
        '</div></div>';
      const fila = document.createElement('div'); fila.className = 'crow'; fila.style.marginTop = '8px'; fila.style.justifyContent = 'flex-end';
      fila.appendChild(boton('✏️ Editar', 'sm', () => abrirEditor(e)));
      fila.appendChild(boton('📊 Resultados', 'sm', () => verResultados(e.id)));
      fila.appendChild(boton('👁️ Probar', 'sm', () => vistaPrevia(e)));
      fila.appendChild(boton('📄 Duplicar', 'sm', () => { const cpy = JSON.parse(JSON.stringify(e)); delete cpy.id; delete cpy.stats; cpy.titulo = (cpy.titulo + ' (copia)').slice(0, 120); cpy.publicada = false; abrirEditor(cpy, true); }));
      fila.appendChild(boton(e.publicada ? '🙈 Ocultar' : '🚀 Publicar', e.publicada ? 'sm warn' : 'sm ok', () => publicar(e, !e.publicada)));
      fila.appendChild(boton('🗑️', 'sm dan', () => borrar(e)));
      c.appendChild(fila);
      B.appendChild(c);
    });
  }
  async function publicar(e, si) {
    try {
      const cpy = Object.assign({}, e, { publicada: si }); delete cpy.stats;
      await api('/api/compu/profe/guardar', { method: 'POST', body: { evaluacion: cpy } });
      toast(si ? '🚀 ¡Publicada! Ya aparece en los computadores de los estudiantes.' : '🙈 Oculta: los estudiantes ya no la ven.');
      inicioProfe();
    } catch (er) { msg('⚠️ ' + er.message); }
  }
  async function borrar(e) {
    const ok = await confirmar('🗑️ Borrar evaluación', '<p>¿Borrar <b>' + esc(e.titulo) + '</b>?' + (e.stats.respuestas ? ' Tiene ' + e.stats.respuestas + ' entregas: los estudiantes conservarán su nota en «Mis resultados», pero ya no podrás ver el detalle.' : '') + ' No se puede deshacer.</p>', 'Borrar', 'dan');
    if (!ok) return;
    try { await api('/api/compu/profe/borrar', { method: 'POST', body: { id: e.id } }); toast('🗑️ Evaluación borrada'); inicioProfe(); }
    catch (er) { msg('⚠️ ' + er.message); }
  }
  function vistaPrevia(e) {
    const ev = JSON.parse(JSON.stringify(e)); delete ev.stats;
    S.preview = ev; S.previewVolver = () => { S.preview = false; inicio(); };
    S.ev = { id: 'vista', titulo: ev.titulo, asignatura: ev.asignatura, curso: ev.curso, instrucciones: ev.instrucciones, tiempo: 0, total: ev.total, exigencia: ev.exigencia, aprobacion: ev.aprobacion,
      preguntas: ev.preguntas.map((q, i) => ({ i, tipo: q.tipo, enunciado: q.enunciado, puntos: q.puntos, imagenes: q.imagenes, alternativas: q.alternativas, altImgs: q.altImgs })) };
    S.ans = []; S.fin = null;
    vistaPrueba();
  }

  // =================================================================================================
  //  PROFESOR · EDITOR
  // =================================================================================================
  const nuevaPregunta = tipo => tipo === 'texto' ? { tipo: 'texto', enunciado: '', puntos: 4, pauta: '', aceptadas: [], explicacion: '' } : { tipo: 'alternativas', enunciado: '', puntos: 2, alternativas: ['', '', '', ''], correcta: 0, explicacion: '' };
  function abrirEditor(e, copia) {
    const base = e ? JSON.parse(JSON.stringify(e)) : {
      titulo: '', asignatura: S.profe && S.filtro !== 'Todas' ? S.filtro : 'Matemática', curso: '', instrucciones: '', tipo: 'prueba', tiempo: 0, intentos: 1,
      mostrarRespuestas: true, mezclar: false, publicada: false, total: 10, exigencia: 60, aprobacion: 4, preguntas: [nuevaPregunta('alternativas')]
    };
    delete base.stats;
    if (!base.autor) base.autor = localStorage.getItem('compuAutor') || '';
    (base.preguntas || []).forEach(q => { if (q.tipo === 'texto' && Array.isArray(q.aceptadas)) q.aceptadasTxt = q.aceptadas.join('; '); });
    S.ed = { ev: base, sucio: !!copia || (!!e && !e.id) };
    S.edRender = false;
    S.vista = 'editor'; tabs(null); msg('');
    renderEditor();
  }
  function marcar() { if (S.ed) S.ed.sucio = true; }
  function sumaPuntos() { return Math.round(S.ed.ev.preguntas.reduce((s, q) => s + (Number(String(q.puntos).replace(',', '.')) || 0), 0) * 100) / 100; }
  function actualizarSuma() {
    const el = $('cmpSum'); if (!el) return;
    const ev = S.ed.ev, s = sumaPuntos(), t = Number(String(ev.total).replace(',', '.')) || 0, ok = Math.abs(s - t) < 0.001;
    el.className = 'csum' + (ok ? '' : ' bad');
    el.textContent = (ok ? '✅ ' : '⚠️ ') + 'Suma de las preguntas: ' + coma(s) + ' de ' + coma(t) + ' puntos' + (ok ? '' : ' (debe coincidir con el total)');
    tablaEscala();
  }
  function tablaEscala() {
    const el = $('cmpEsc'); if (!el) return;
    const ev = S.ed.ev, t = Number(String(ev.total).replace(',', '.')) || 0, ex = Number(ev.exigencia) || 60, ap = Number(String(ev.aprobacion).replace(',', '.')) || 4;
    if (!(t > 0) || t > 1000) { el.innerHTML = '<span class="cm">Escribe un puntaje total válido para ver la tabla.</span>'; return; }
    const paso = t <= 60 ? (Number.isInteger(t) ? 1 : 0.5) : Math.ceil(t / 60);
    let h = '';
    for (let p = 0; p <= t + 1e-9; p += paso) { const n = nota(p, t, ex, ap); h += '<div><span>' + coma(p) + '</span>' + notaHTML(n, ap) + '</div>'; }
    if ((t / paso) % 1) { const n = nota(t, t, ex, ap); h += '<div><span>' + coma(t) + '</span>' + notaHTML(n, ap) + '</div>'; }
    el.innerHTML = h;
    const E = t * ex / 100;
    $('cmpEscTxt').innerHTML = 'Con <b>' + coma(Math.round(E * 100) / 100) + ' puntos</b> (' + ex + ' % de ' + coma(t) + ') se obtiene la nota ' + notaTxt(ap) + '. 0 puntos = 2,0 · ' + coma(t) + ' puntos = 7,0.';
  }
  function campo(lbl, html, cls, ayuda) { return '<label class="' + (cls || '') + '">' + lbl + (ayuda ? ' <small>' + ayuda + '</small>' : '') + html + '</label>'; }
  function renderEditor() {
    const ev = S.ed.ev, asign = (S.profe && S.profe.asignaturas) || Object.keys(ICON);
    titulo(ev.id ? 'Editar evaluación' : 'Nueva evaluación');
    const B = body(), scroll = S.vista === 'editor' && S.edRender ? B.scrollTop : 0; B.innerHTML = '';
    S.edRender = true; setTimeout(() => { B.scrollTop = scroll; }, 0);
    const gen = document.createElement('div'); gen.className = 'ccard';
    gen.innerHTML = '<div class="ct" style="margin-bottom:8px">📝 Datos generales' + (ev.ia ? ' <span class="chip ia">✨ creada con IA · revísala antes de publicar</span>' : '') + '</div><div class="cf">' +
      campo('Título', '<input data-k="titulo" maxlength="120" placeholder="Ej: Ensayo unidad de sismos">', 'full') +
      campo('Asignatura', '<select data-k="asignatura">' + asign.map(a => '<option' + (a === ev.asignatura ? ' selected' : '') + '>' + esc(a) + '</option>').join('') + '</select>') +
      campo('Curso', '<input data-k="curso" maxlength="40" placeholder="Ej: 1° medio A">') +
      campo('Tipo', '<select data-k="tipo"><option value="ensayo">Ensayo</option><option value="prueba">Prueba</option><option value="control">Control</option></select>') +
      campo('Profesor(a)', '<input data-k="autor" maxlength="60" placeholder="Ej: Profesor Albert">') +
      campo('Instrucciones', '<textarea data-k="instrucciones" maxlength="1500" rows="2" placeholder="Ej: Lee atentamente. Marca solo una alternativa."></textarea>', 'full') +
      campo('Tiempo límite', '<input data-k="tiempo" type="number" min="0" max="240">', '', '(minutos, 0 = sin límite)') +
      campo('Intentos por estudiante', '<input data-k="intentos" type="number" min="1" max="10">') +
      '<label class="chk"><input type="checkbox" data-k="mostrarRespuestas"> Al entregar, mostrar las respuestas correctas</label>' +
      '<label class="chk"><input type="checkbox" data-k="mezclar"> Cambiar el orden de las preguntas para cada estudiante</label>' +
      '</div>';
    B.appendChild(gen);
    const esc2 = document.createElement('div'); esc2.className = 'ccard';
    esc2.innerHTML = '<div class="ct" style="margin-bottom:8px">🎯 Puntaje y escala de notas <small style="font-weight:400;color:#57606f">(nota mínima 2,0 · máxima 7,0)</small></div><div class="cf">' +
      campo('Puntaje total', '<input data-k="total" type="number" min="0.5" max="1000" step="0.5">') +
      campo('Exigencia', '<input data-k="exigencia" type="number" min="1" max="99">', '', '(% para el 4,0; típico 60 %)') +
      campo('Nota de aprobación', '<input data-k="aprobacion" type="number" min="2.1" max="6.9" step="0.1">', '', '(normalmente 4,0)') +
      '<div class="full crow"><span id="cmpSum" class="csum"></span><button class="cb sm" id="cmpRep">⚖️ Repartir en partes iguales</button></div>' +
      '<div class="full cm" id="cmpEscTxt"></div><div class="full cscale" id="cmpEsc"></div></div>';
    B.appendChild(esc2);
    [gen, esc2].forEach(box => box.querySelectorAll('[data-k]').forEach(inp => {
      const k = inp.dataset.k;
      if (inp.type === 'checkbox') inp.checked = !!ev[k]; else inp.value = ev[k] == null ? '' : ev[k];
      inp.addEventListener(inp.tagName === 'SELECT' || inp.type === 'checkbox' ? 'change' : 'input', () => {
        ev[k] = inp.type === 'checkbox' ? inp.checked : inp.value; marcar();
        if (k === 'autor') try { localStorage.setItem('compuAutor', inp.value); } catch (e) {}
        if (['total', 'exigencia', 'aprobacion'].includes(k)) actualizarSuma();
      });
    }));
    $('cmpRep').onclick = () => {
      const t = Number(String(ev.total).replace(',', '.')) || 0, n = ev.preguntas.length;
      if (!(t > 0) || !n) return;
      const unidades = Math.round(t * 2), base = Math.floor(unidades / n), resto = unidades - base * n;   // de a 0,5 puntos
      if (base < 1) { msg('⚠️ El puntaje total es muy bajo para ' + n + ' preguntas (cada una necesita al menos 0,5 puntos).'); return; }
      ev.preguntas.forEach((q, i) => { q.puntos = (base + (i >= n - resto ? 1 : 0)) / 2; });
      marcar(); renderEditor(); msg('');
    };
    const qbox = document.createElement('div'); qbox.style.display = 'flex'; qbox.style.flexDirection = 'column'; qbox.style.gap = '8px';
    qbox.insertAdjacentHTML('beforeend', '<div class="ct">❓ Preguntas (' + ev.preguntas.length + ')</div>');
    ev.preguntas.forEach((q, i) => qbox.appendChild(editorPregunta(q, i)));
    const add = document.createElement('div'); add.className = 'crow';
    add.appendChild(boton('➕ Pregunta de alternativas', '', () => { ev.preguntas.push(nuevaPregunta('alternativas')); marcar(); renderEditor(); setTimeout(() => { body().scrollTop = body().scrollHeight; }, 30); }));
    add.appendChild(boton('➕ Pregunta de texto', '', () => { ev.preguntas.push(nuevaPregunta('texto')); marcar(); renderEditor(); setTimeout(() => { body().scrollTop = body().scrollHeight; }, 30); }));
    qbox.appendChild(add);
    B.appendChild(qbox);
    actualizarSuma();
    const F = foot(); F.innerHTML = '';
    F.appendChild(boton('⬅️ Volver', '', () => $('cmpX').onclick()));
    F.appendChild(boton('👁️ Probar', '', () => { const ev2 = preparar(); if (ev2) { S.edBackup = S.ed; vistaPreviaEditor(ev2); } }));
    const sp = document.createElement('span'); sp.style.flex = '1'; F.appendChild(sp);
    F.appendChild(boton('💾 Guardar borrador', '', () => guardar(false)));
    F.appendChild(boton(ev.publicada ? '💾 Guardar (publicada)' : '🚀 Guardar y publicar', 'ok', () => guardar(true)));
  }
  function editorPregunta(q, i) {
    const ev = S.ed.ev;
    const c = document.createElement('div'); c.className = 'cqe' + (q.tipo === 'texto' ? ' tx' : '');
    const h = document.createElement('div'); h.className = 'cqh';
    h.innerHTML = '<b>' + (i + 1) + '.</b><span class="chip">' + (q.tipo === 'texto' ? '✍️ Texto' : '🔘 Alternativas') + '</span><span style="flex:1"></span><span class="cm">Puntos</span>';
    const pts = document.createElement('input'); pts.type = 'number'; pts.min = '0.5'; pts.step = '0.5'; pts.max = '100'; pts.value = q.puntos;
    pts.oninput = () => { q.puntos = pts.value; marcar(); actualizarSuma(); };
    h.appendChild(pts);
    const mv = (d) => { const j = i + d; if (j < 0 || j >= ev.preguntas.length) return; [ev.preguntas[i], ev.preguntas[j]] = [ev.preguntas[j], ev.preguntas[i]]; marcar(); renderEditor(); };
    h.appendChild(boton('↑', 'sm', () => mv(-1)));
    h.appendChild(boton('↓', 'sm', () => mv(1)));
    h.appendChild(boton('📄', 'sm', () => { ev.preguntas.splice(i + 1, 0, JSON.parse(JSON.stringify(q))); marcar(); renderEditor(); }));
    h.appendChild(boton('🗑️', 'sm dan', () => { if (ev.preguntas.length <= 1) { msg('⚠️ La evaluación debe tener al menos una pregunta.'); return; } ev.preguntas.splice(i, 1); marcar(); renderEditor(); }));
    c.appendChild(h);
    const ta = (ph, val, set, rows) => { const t = document.createElement('textarea'); t.placeholder = ph; t.value = val || ''; t.rows = rows || 2; t.oninput = () => { set(t.value); marcar(); }; return t; };
    c.appendChild(ta('Enunciado de la pregunta…', q.enunciado, v => q.enunciado = v));
    // Imágenes de la pregunta (un gráfico, una figura, un mapa…)
    if (!Array.isArray(q.imagenes)) q.imagenes = [];
    const fi = document.createElement('div'); fi.className = 'cthumbs';
    q.imagenes.forEach((u, k) => {
      const t = document.createElement('div'); t.className = 'cthumb'; t.innerHTML = '<img src="' + esc(u) + '" alt="">';
      t.appendChild(boton('✖', '', () => { q.imagenes.splice(k, 1); marcar(); renderEditor(); })); fi.appendChild(t);
    });
    if (q.imagenes.length < 4) fi.appendChild(boton('🖼️ Imagen para la pregunta', 'sm', () => elegirImagen(url => { q.imagenes.push(url); })));
    c.appendChild(fi);
    if (q.tipo === 'alternativas') {
      const nombre = 'cr' + i + '_' + Math.random().toString(36).slice(2, 6);
      q.alternativas.forEach((a, j) => {
        const fila = document.createElement('div'); fila.className = 'calt';
        const r = document.createElement('input'); r.type = 'radio'; r.name = nombre; r.checked = q.correcta === j; r.title = 'Marcar como correcta';
        r.onchange = () => { q.correcta = j; marcar(); };
        const t = document.createElement('input'); t.type = 'text'; t.maxLength = 400; t.value = a; t.placeholder = 'Alternativa ' + LETRA(j) + (q.altImgs && q.altImgs[j] ? ' (opcional: ya tiene imagen)' : '');
        t.oninput = () => { q.alternativas[j] = t.value; marcar(); };
        fila.appendChild(r); fila.insertAdjacentHTML('beforeend', '<b style="width:16px">' + LETRA(j) + '</b>'); fila.appendChild(t);
        const ai = q.altImgs && q.altImgs[j];
        if (ai) {
          const th = document.createElement('div'); th.className = 'cthumb'; th.innerHTML = '<img src="' + esc(ai) + '" alt="">';
          th.appendChild(boton('✖', '', () => { q.altImgs[j] = ''; marcar(); renderEditor(); })); fila.appendChild(th);
        } else fila.appendChild(boton('🖼️', 'sm', () => elegirImagen(url => { if (!Array.isArray(q.altImgs)) q.altImgs = []; while (q.altImgs.length < q.alternativas.length) q.altImgs.push(''); q.altImgs[j] = url; })));
        if (q.alternativas.length > 2) fila.appendChild(boton('✖', 'sm', () => { q.alternativas.splice(j, 1); if (Array.isArray(q.altImgs)) q.altImgs.splice(j, 1); if (q.correcta === j) q.correcta = 0; else if (q.correcta > j) q.correcta--; marcar(); renderEditor(); }));
        c.appendChild(fila);
      });
      const pie = document.createElement('div'); pie.className = 'crow';
      if (q.alternativas.length < 6) pie.appendChild(boton('➕ Alternativa', 'sm', () => { q.alternativas.push(''); if (Array.isArray(q.altImgs)) q.altImgs.push(''); marcar(); renderEditor(); }));
      pie.insertAdjacentHTML('beforeend', '<span class="cm">🟢 Marca el círculo de la alternativa correcta · 🖼️ ponle una imagen a una alternativa</span>');
      c.appendChild(pie);
    } else {
      c.insertAdjacentHTML('beforeend', '<span class="cm"><b>Pauta / respuesta esperada</b> (con esto corrige la IA; di qué debe contener para el puntaje completo)</span>');
      c.appendChild(ta('Ej: La corteza terrestre. Debe nombrar la corteza y decir que es la capa más externa y delgada.', q.pauta, v => q.pauta = v, 2));
      c.insertAdjacentHTML('beforeend', '<span class="cm"><b>Respuestas aceptadas</b> (opcional, separadas por ; — si la respuesta coincide exacto, se corrige sola sin IA)</span>');
      const t = document.createElement('input'); t.type = 'text'; t.maxLength = 1000; t.value = q.aceptadasTxt != null ? q.aceptadasTxt : (q.aceptadas || []).join('; '); t.placeholder = 'Ej: corteza; la corteza; corteza terrestre';
      t.oninput = () => { q.aceptadasTxt = t.value; marcar(); };
      c.appendChild(t);
    }
    c.insertAdjacentHTML('beforeend', '<span class="cm"><b>Explicación</b> (opcional: el estudiante la ve al revisar su prueba)</span>');
    c.appendChild(ta('Ej: Las ondas P son las más rápidas, por eso llegan primero.', q.explicacion, v => q.explicacion = v, 1));
    return c;
  }
  // ---- Subir imágenes (se achican en el dispositivo y se suben igual que en el libro de clases) ----
  const fileIn = document.createElement('input'); fileIn.type = 'file'; fileIn.accept = 'image/*'; fileIn.style.display = 'none'; document.body.appendChild(fileIn);
  let alSubir = null;
  function elegirImagen(cb) { alSubir = cb; fileIn.value = ''; fileIn.click(); }
  function achicar(file) {
    return new Promise((resolve, reject) => {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => {
        const k = Math.min(1, 1280 / Math.max(img.width, img.height));
        const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob(b => b ? resolve(b) : reject(new Error('No se pudo preparar la imagen.')), 'image/jpeg', 0.85);
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('No se pudo leer la imagen. Usa JPG, PNG o WEBP.')); };
      img.src = url;
    });
  }
  fileIn.onchange = async () => {
    const f = fileIn.files[0], cb = alSubir; alSubir = null;
    if (!f || !cb) return;
    msg('⏳ Subiendo imagen…');
    try {
      const blob = await achicar(f);
      const r = await fetch('/api/libro/imagen', { method: 'POST', headers: { 'Content-Type': 'application/octet-stream', 'x-teacher-token': sessionStorage.getItem('teacherToken') || '' }, body: blob });
      const d = await r.json().catch(() => ({}));
      if (r.status === 401) throw new Error('Tu sesión de profesor venció. Vuelve a entrar como profesor.');
      if (!r.ok || !d.url) throw new Error(d.error || 'No se pudo subir la imagen.');
      cb(d.url); marcar(); msg(''); toast('🖼️ Imagen agregada');
      if (S.vista === 'editor') renderEditor();
    } catch (e) { msg('⚠️ ' + e.message); }
  };
  // Deja la evaluación lista para mandarla al servidor
  function preparar() {
    const ev = JSON.parse(JSON.stringify(S.ed.ev));
    ev.preguntas.forEach(q => { if (q.tipo === 'texto') { q.aceptadas = String(q.aceptadasTxt != null ? q.aceptadasTxt : (q.aceptadas || []).join(';')).split(';').map(s => s.trim()).filter(Boolean); } delete q.aceptadasTxt; q.puntos = Number(String(q.puntos).replace(',', '.')); });
    ['total', 'exigencia', 'aprobacion', 'tiempo', 'intentos'].forEach(k => { ev[k] = Number(String(ev[k]).replace(',', '.')); });
    return ev;
  }
  function vistaPreviaEditor(ev) {
    S.preview = ev; S.previewVolver = () => { S.preview = false; S.ed = S.edBackup; S.vista = 'editor'; renderEditor(); };
    S.ev = { id: 'vista', titulo: ev.titulo || '(sin título)', asignatura: ev.asignatura, curso: ev.curso, instrucciones: ev.instrucciones, tiempo: 0, total: ev.total, exigencia: ev.exigencia, aprobacion: ev.aprobacion,
      preguntas: ev.preguntas.map((q, i) => ({ i, tipo: q.tipo, enunciado: q.enunciado || '', puntos: q.puntos, imagenes: q.imagenes, alternativas: q.alternativas, altImgs: q.altImgs })) };
    S.ans = []; S.fin = null;
    vistaPrueba();
    const F = foot();
    F.insertBefore(boton('⬅️ Volver al editor', '', () => S.previewVolver()), F.firstChild);
  }
  async function guardar(publicar) {
    const ev = preparar();
    if (publicar) ev.publicada = true;
    msg('');
    try {
      const d = await api('/api/compu/profe/guardar', { method: 'POST', body: { evaluacion: ev } });
      S.ed.ev = d.evaluacion; S.ed.sucio = false;
      (S.ed.ev.preguntas || []).forEach(q => { if (q.tipo === 'texto') q.aceptadasTxt = (q.aceptadas || []).join('; '); });
      toast(publicar ? '🚀 ¡Guardada y publicada! Los estudiantes ya la ven en los computadores.' : '💾 Borrador guardado');
      if (window.SND) SND.play('click');
      S.vista = 'inicio'; inicio();
    } catch (e) { msg('⚠️ ' + e.message); }
  }

  // =================================================================================================
  //  PROFESOR · CREAR CON IA
  // =================================================================================================
  function generarIA() {
    S.vista = 'generar'; tabs(null); msg('');
    titulo('✨ Crear evaluación con IA');
    const d = S.profe || {};
    const asign = d.asignaturas || Object.keys(ICON);
    const pref = JSON.parse(localStorage.getItem('compuIA') || '{}');
    const B = body(); B.innerHTML = '';
    if (!d.ia) B.insertAdjacentHTML('beforeend', '<div class="cdet bad">⚠️ La IA no está disponible en este servidor (faltan las llaves de Groq). Puedes crear la evaluación a mano con «➕ Nueva evaluación».</div>');
    const c = document.createElement('div'); c.className = 'ccard';
    c.innerHTML = '<div class="ct">✨ La IA arma una prueba de la materia que estás pasando</div>' +
      '<div class="cm" style="margin:4px 0 10px">Usa los ejercicios de tu <b>libro de clases</b> de la asignatura (computador de la sala de profesores). Si escribes un tema, se centra en él. Te llega como <b>borrador</b>: revísala, corrige lo que quieras y después publícala.</div>' +
      '<div class="cf">' +
      campo('Asignatura', '<select id="giA">' + asign.map(a => '<option' + (a === (pref.asignatura || (S.filtro !== 'Todas' ? S.filtro : '')) ? ' selected' : '') + '>' + esc(a) + '</option>').join('') + '</select>') +
      campo('Curso', '<input id="giC" maxlength="40" placeholder="Ej: 1° medio">') +
      campo('Dificultad', '<select id="giD"><option value="fácil">Fácil</option><option value="media" selected>Media</option><option value="difícil">Difícil</option></select>') +
      campo('Preguntas de alternativas', '<input id="giN" type="number" min="0" max="30" value="8">') +
      campo('Alternativas por pregunta', '<select id="giO"><option>3</option><option selected>4</option><option>5</option></select>') +
      campo('Preguntas de texto', '<input id="giT" type="number" min="0" max="10" value="2">', '', '(desarrollo)') +
      campo('Tema o unidad (opcional)', '<textarea id="giTema" rows="2" maxlength="600" placeholder="Si lo dejas vacío, se usa lo que tienes en el libro de clases. Ej: Ondas sísmicas P y S, escalas de Richter y Mercalli"></textarea>', 'full') +
      '</div>';
    B.appendChild(c);
    ['giC', 'giN', 'giT', 'giD', 'giO'].forEach(id => { const k = { giC: 'curso', giN: 'nAlt', giT: 'nTexto', giD: 'dificultad', giO: 'nOpciones' }[id]; if (pref[k] != null) $(id).value = pref[k]; });
    const F = foot(); F.innerHTML = '';
    F.appendChild(boton('⬅️ Volver', '', () => inicio()));
    const sp = document.createElement('span'); sp.style.flex = '1'; F.appendChild(sp);
    const go = boton('✨ Generar evaluación', 'ia', async () => {
      const q = { asignatura: $('giA').value, curso: $('giC').value, dificultad: $('giD').value, nAlt: $('giN').value, nTexto: $('giT').value, nOpciones: $('giO').value, tema: $('giTema').value };
      try { localStorage.setItem('compuIA', JSON.stringify(Object.assign({}, q, { tema: undefined }))); } catch (e) {}
      cargando('La IA está escribiendo las preguntas… ✨ (puede tardar hasta un minuto)');
      try {
        const d2 = await api('/api/compu/profe/generar', { method: 'POST', body: q });
        abrirEditor(d2.borrador, true);
        msg(d2.usoLibro ? '✨ Borrador creado con la materia de tu libro de clases (' + d2.ejerciciosLibro + ' ejercicios de ' + q.asignatura + '). Revisa cada pregunta antes de publicar.' : '✨ Borrador creado con el tema que escribiste. Revisa cada pregunta antes de publicar.');
      } catch (e) { generarIA(); msg('⚠️ ' + e.message); }
    });
    go.disabled = !d.ia;
    F.appendChild(go);
  }

  // =================================================================================================
  //  PROFESOR · RESULTADOS
  // =================================================================================================
  async function verResultados(id) {
    S.vista = 'resultados'; tabs(null); msg(''); cargando();
    try { S.resultados = await api('/api/compu/profe/resultados?id=' + encodeURIComponent(id)); renderResultados(); }
    catch (e) { msg('⚠️ ' + e.message); inicio(); }
  }
  function renderResultados() {
    const { evaluacion: ev, stats: st, intentos } = S.resultados;
    titulo('📊 Resultados · ' + ev.titulo);
    const B = body(); B.innerHTML = '';
    B.insertAdjacentHTML('beforeend', '<div class="ccard"><div class="ct">' + (ICON[ev.asignatura] || '📚') + ' ' + esc(ev.titulo) + '</div><div class="cm">' + esc(ev.asignatura) + (ev.curso ? ' · ' + esc(ev.curso) : '') + ' · ' + coma(ev.total) + ' pts · exigencia ' + ev.exigencia + ' % · aprobación ' + notaTxt(ev.aprobacion) + '</div></div>');
    if (!intentos.length) { B.insertAdjacentHTML('beforeend', '<div class="cempty">Todavía nadie ha rendido esta evaluación.' + (ev.publicada ? '' : '<br>⚠️ Está como <b>borrador</b>: publícala para que la vean los estudiantes.') + '</div>'); }
    else {
      B.insertAdjacentHTML('beforeend', '<div class="cres">' +
        '<div><b>' + st.estudiantes + '</b><span>👥 estudiantes</span></div>' +
        '<div><b>' + st.respuestas + '</b><span>📤 entregas</span></div>' +
        '<div><b>' + notaHTML(st.promedio, ev.aprobacion) + '</b><span>promedio</span></div>' +
        '<div><b>' + Math.round(st.aprobados / st.respuestas * 100) + '%</b><span>✅ aprobación</span></div>' +
        '<div><b>' + notaHTML(st.max, ev.aprobacion) + ' / ' + notaHTML(st.min, ev.aprobacion) + '</b><span>máx / mín</span></div></div>');
      const pp = document.createElement('div'); pp.className = 'ccard';
      pp.innerHTML = '<div class="ct" style="margin-bottom:6px">🎯 Logro por pregunta</div><table class="ctab">' + st.porPregunta.map(q =>
        '<tr><td style="width:30px"><b>' + q.n + '</b></td><td>' + esc(q.enunciado) + '</td><td style="width:120px"><div class="cbarra"><i style="width:' + (q.logro || 0) + '%;background:' + (q.logro === null ? '#ccc' : q.logro < 50 ? '#eb3b5a' : q.logro < 75 ? '#f7b731' : '#20bf6b') + '"></i></div></td><td style="width:48px">' + (q.logro === null ? '—' : q.logro + '%') + '</td></tr>').join('') + '</table>' +
        '<div class="cm" style="margin-top:6px">Las preguntas con bajo logro (en rojo) pueden ser buenas para repasar en clases.</div>';
      B.appendChild(pp);
      const t = document.createElement('table'); t.className = 'ctab';
      t.innerHTML = '<tr><th>Estudiante</th><th class="hm">Fecha</th><th>✔</th><th>✖</th><th>○</th><th>Puntaje</th><th>Nota</th></tr>' + intentos.map((x, i) =>
        '<tr class="cl" data-i="' + i + '"><td>' + esc(x.nombre) + (x.revisar ? ' <span class="chip rev">revisar</span>' : '') + (x.fueraDeTiempo ? ' <span class="chip">⏰ fuera de tiempo</span>' : '') + '</td><td class="hm">' + fecha(x.at) + '</td><td>' + x.buenas + '</td><td>' + x.malas + (x.parciales ? '+' + x.parciales + '½' : '') + '</td><td>' + x.omitidas + '</td><td>' + coma(x.puntaje) + '/' + coma(x.total) + '</td><td>' + notaHTML(x.nota, ev.aprobacion) + '</td></tr>').join('');
      t.querySelectorAll('tr.cl').forEach(tr => tr.onclick = () => detalleIntento(intentos[+tr.dataset.i]));
      B.appendChild(t);
      B.insertAdjacentHTML('beforeend', '<div class="cm" style="text-align:center">Toca un estudiante para ver sus respuestas y corregir a mano las preguntas de texto.</div>');
    }
    const F = foot(); F.innerHTML = '';
    F.appendChild(boton('⬅️ Volver', '', () => inicio()));
    F.appendChild(boton('🔄 Actualizar', '', () => verResultados(ev.id)));
    if (intentos.length) F.appendChild(boton('⬇️ Descargar CSV', '', () => csv()));
  }
  function csv() {
    const { evaluacion: ev, intentos } = S.resultados;
    const q = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const filas = [['Estudiante', 'Fecha', 'Buenas', 'Malas', 'Parciales', 'Omitidas', 'Puntaje', 'Total', 'Nota', 'Por revisar', ...ev.preguntas.map((_, i) => 'P' + (i + 1))]];
    intentos.forEach(x => filas.push([x.nombre, fecha(x.at), x.buenas, x.malas, x.parciales, x.omitidas, coma(x.puntaje), coma(x.total), notaTxt(x.nota), x.revisar ? 'sí' : '', ...(x.detalle || []).map(d => coma(d.puntos))]));
    const blob = new Blob(['﻿' + filas.map(f => f.map(q).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = ('resultados_' + ev.titulo).replace(/[^\wáéíóúñÁÉÍÓÚÑ-]+/g, '_').slice(0, 60) + '.csv';
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function detalleIntento(x) {
    S.vista = 'intento';
    const ev = S.resultados.evaluacion;
    titulo('📊 ' + x.nombre);
    const B = body(); B.innerHTML = '<div class="ccard"><div class="ct">👤 ' + esc(x.nombre) + '</div><div class="cm">' + fecha(x.at) + (x.dur ? ' · tiempo: ' + durTxt(x.dur) : '') + (x.fueraDeTiempo ? ' · ⏰ entregó fuera de tiempo' : '') + '</div></div>' + resumenHTML(x);
    if (x.cambiada) B.insertAdjacentHTML('beforeend', '<div class="cdet par">ℹ️ Modificaste la evaluación después de esta entrega: el detalle puede no coincidir y no se puede corregir a mano.</div>');
    (x.detalle || []).forEach(d => {
      const w = document.createElement('div'); w.innerHTML = detalleHTML(d, ev.aprobacion);
      const card = w.firstChild;
      if (!x.cambiada && ((d.tipo === 'texto' && d.tu) || d.revisar)) {
        const f = document.createElement('div'); f.className = 'crow'; f.style.marginTop = '8px';
        f.innerHTML = '<span class="cm"><b>Corregir:</b></span>';
        const inp = document.createElement('input'); inp.type = 'number'; inp.min = 0; inp.max = d.max; inp.step = 0.5; inp.value = d.puntos; inp.style.cssText = 'width:80px;padding:6px;border:1px solid #b8c4d2;border-radius:8px';
        const com = document.createElement('input'); com.type = 'text'; com.maxLength = 300; com.placeholder = 'Comentario para el estudiante (opcional)'; com.value = d.comentario || ''; com.style.cssText = 'flex:1;min-width:160px;padding:6px;border:1px solid #b8c4d2;border-radius:8px';
        f.appendChild(inp); f.insertAdjacentHTML('beforeend', '<span class="cm">/ ' + coma(d.max) + '</span>'); f.appendChild(com);
        f.appendChild(boton('💾 Guardar', 'sm ok', async () => {
          try {
            const r = await api('/api/compu/profe/ajustar', { method: 'POST', body: { uid: x.uid, intento: x.intento, pregunta: d.n, puntos: inp.value, comentario: com.value } });
            Object.assign(x, r.resultado); toast('✅ Puntaje actualizado · nueva nota ' + notaTxt(x.nota));
            const k = S.resultados.intentos.indexOf(x); if (k >= 0) S.resultados.intentos[k] = x;
            detalleIntento(x);
          } catch (e) { msg('⚠️ ' + e.message); }
        }));
        card.appendChild(f);
      }
      B.appendChild(card);
    });
    const F = foot(); F.innerHTML = '';
    F.appendChild(boton('⬅️ Volver a resultados', '', () => verResultados(ev.id)));
    const sp = document.createElement('span'); sp.style.flex = '1'; F.appendChild(sp);
    F.appendChild(boton('🗑️ Borrar entrega', 'dan', async () => {
      const ok = await confirmar('🗑️ Borrar esta entrega', '<p>Se borra la entrega de <b>' + esc(x.nombre) + '</b> y el estudiante recupera ese intento (podrá rendirla de nuevo). No se puede deshacer.</p>', 'Borrar', 'dan');
      if (!ok) return;
      try { await api('/api/compu/profe/borrar-intento', { method: 'POST', body: { uid: x.uid, intento: x.intento } }); toast('🗑️ Entrega borrada'); verResultados(ev.id); }
      catch (e) { msg('⚠️ ' + e.message); }
    }));
    B.scrollTop = 0;
  }

  // =================================================================================================
  //  GANCHOS PARA EL JUEGO
  // =================================================================================================
  window.COMPUTACION = {
    abrir,
    drawMap() {
      alEntrar();
      if (cur === 'patio') letreroPatio();
      else if (cur === HALLC) tilesPasillo();
      else if (cur === ROOM) {
        tilesSala();
        if (pendientes && !talking) {                                      // un ✦ sobre los computadores cuando hay evaluaciones por rendir
          ctx.save(); ctx.fillStyle = '#f1c40f'; ctx.font = 'bold 13px Courier New';
          [[3, 3], [9, 5], [15, 7]].forEach(([x, y], k) => ctx.fillText('✦', x * T + 12, y * T - 2 + Math.sin(frame / 8 + k) * 2));
          ctx.restore();
        }
      }
    }
  };
})();
