// ===== SALA DEL CENTRO DE ESTUDIANTES (CEE) · 1.er piso, puerta inferior izquierda =====
// Se carga al final de index.html (después de biblioteca.js y de minijuegos_mapa.js): <script src="centro_estudiantes.js"></script>
// En la pared del fondo está el CUADRO DE HONOR: acércate, míralo y pulsa ESPACIO (o A) para ver el registro de TODOS los
// jugadores del colegio, con su nivel y las medallas que tiene cada uno (servidor: GET /api/cuadro-honor, en logros.js).
// Usa del juego: MAPS, cur, p, V, T, ctx, rect, frame, talking, locked, uiLock, action, dibujarLlaves, toast, LOGROS.
(function () {
  'use strict';
  if (!MAPS.piso2 || MAPS.centro) return;
  const ROOM = 'centro';
  // # pared · B cuadro de honor · P planta · y mesa de reuniones · s sofá · d vitrina de trofeos · a urna de votación · E puerta
  const ROWS = [   // 23 × 11: todo corrido 4 casillas al centro
    '#########BBBBB#########',
    '#PRR.P...........P.RRP#',
    '#.....................#',
    '#R....yyy.....sss....R#',
    '#R....yyy............R#',
    '#.....................#',
    '#6...d...........a...6#',
    '#6...d...............6#',
    '#.....................#',
    '#PMM.P...........P.MMP#',
    '###########E###########'
  ];
  MAPS[ROOM] = {
    rows: ROWS, fl: ['#f3e3c3', '#ead6ae'], wall: '#b03a2e', trim: '#8e2c22',
    hint: '🏛️ Centro de Estudiantes · mira el CUADRO DE HONOR (pared del fondo) y pulsa Espacio para ver a todos los jugadores y sus medallas · salida abajo',
    warps: { '11,10': ['piso2', 8, 9, 'up'] }
  };
  // puerta en el 1.er piso (a la izquierda de la biblioteca)
  MAPS.piso2.warps['8,10'] = [ROOM, 11, 9, 'up'];
  MAPS.piso2.hint += ' · 🏛️ Centro de Estudiantes (puerta inferior izquierda)';

  // Los 7 integrantes del Centro de Estudiantes (cada uno con su curso)
  MAPS[ROOM].npcs = [
    { x: 13, y: 5, name: 'Sofía Barrientos (2°M)', body: '#c0392b', hair: '#3b2412', dir: 'down', lines: [
      '¡Hola! Soy Sofía Barrientos, de 2° medio, y soy parte del Centro de Estudiantes. 🏛️ ¡Bienvenido a nuestra sala!',
      'En la pared del fondo está el CUADRO DE HONOR 🏅: ahí aparecen todos los jugadores del colegio, su nivel y las medallas que han ganado.',
      'Acércate al cuadro, míralo y pulsa ESPACIO (o A). Puedes buscar a tus compañeros por su nombre. ¿Lograrás estar en los primeros lugares? 💪'] },
    { x: 7, y: 2, roam: 1, name: 'Diego Núñez (8°)', body: '#2980b9', hair: '#111', lines: [
      '¡Hola! Soy Diego Núñez, de 8° básico. 👋 En el Centro de Estudiantes representamos a todos los cursos, ¡también a los más chicos!',
      'Si tienes una idea para mejorar el colegio, cuéntanosla: aquí todas las propuestas se escuchan. 💡'] },
    { x: 9, y: 2, roam: 1, name: 'Dominga Valdes (8°)', body: '#e84393', hair: '#4a2511', lines: [
      'Soy Dominga Valdes, de 8° básico. 😊 Estoy armando los afiches para la próxima actividad del colegio.',
      '¿Viste los banderines? ¡Los colgamos entre todos! Trabajar en equipo hace que todo sea más entretenido. 🎉'] },
    { x: 15, y: 2, roam: 1, name: 'Agustina Labra (1°M)', body: '#16a085', hair: '#6b3e1f', lines: [
      '¡Hola! Soy Agustina Labra, de 1° medio. 🗳️ El Centro de Estudiantes se elige votando, por eso tenemos esa urna.',
      'Votar es importante: así todos participan en las decisiones del colegio. ¡Cuando te toque, no dejes de votar!'] },
    { x: 8, y: 6, roam: 2, name: 'Constanza Julio (1°M)', body: '#8e44ad', hair: '#2d1b0e', lines: [
      'Soy Constanza Julio, de 1° medio. 🏆 Esos trofeos de la vitrina los ganaron estudiantes del colegio.',
      'Las medallas del juego se ganan cumpliendo las 5 misiones de cada lugar del colegio. ¡Revisa el menú ☰ para ver cuántas te faltan!'] },
    { x: 15, y: 7, roam: 2, name: 'Julieta Rubio (2°M)', body: '#f39c12', hair: '#3b2412', lines: [
      '¡Hola! Soy Julieta Rubio, de 2° medio. 🎪 Estamos organizando la kermés y necesitamos muchas ideas.',
      'Mi consejo: ayuda a tus compañeros y trátalos con respeto. ¡La medalla de Pacificador 🕊️ se gana en la sala de convivencia!'] },
    { x: 8, y: 8, roam: 2, name: 'Florencia Cuevas (2°M)', body: '#27ae60', hair: '#111', lines: [
      'Soy Florencia Cuevas, de 2° medio. 📝 En cada reunión anotamos los acuerdos para que nadie los olvide.',
      'El Centro de Estudiantes es de todos: si tienes un problema o una idea, ¡acércate a cualquiera de nosotros! 💛'] }
  ];

  // ---------------------------------------------------------------------------------------------
  //  DIBUJO
  // ---------------------------------------------------------------------------------------------
  function texto(t, x, y, o) {
    o = o || {}; ctx.save(); ctx.font = (o.bold === false ? '' : 'bold ') + (o.size || 10) + 'px "Courier New", monospace'; ctx.textAlign = o.align || 'center';
    if (o.sombra !== false) { ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillText(t, x + 1, y + 1); }
    ctx.fillStyle = o.color || '#fff'; ctx.fillText(t, x, y); ctx.restore();
  }
  function emo(e, x, y, s) { ctx.save(); ctx.font = (s || 16) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(e, x, y); ctx.restore(); }
  const COLS = ['#e74c3c', '#f1c40f', '#2ecc71', '#3498db', '#9b59b6', '#e67e22'];
  let medPeq = [];                                    // íconos que se ven dentro del cuadro (se llenan con los datos reales)

  function sala() {
    ctx.save(); ctx.translate(4 * T, 0);   // la sala se ensanchó: lo dibujado aquí está en la medida antigua
    try { salaBase(); } finally { ctx.restore(); }
  }
  function salaBase() {
    // alfombra roja hacia el cuadro de honor
    rect(6 * T + 4, 1 * T, 3 * T - 8, 9 * T, '#b83227'); rect(6 * T + 8, 1 * T, 3 * T - 16, 9 * T, '#c0392b');
    for (let y = 1; y < 10; y++) { rect(6 * T + 8, y * T + 14, 3 * T - 16, 2, '#d4513f'); }
    // CUADRO DE HONOR (x 5-9 de la pared del fondo)
    const X = 5 * T, Y = 0, W = 5 * T, H = T + 6, br = 0.5 + 0.5 * Math.sin(frame / 15);
    rect(X - 4, Y + 1, W + 8, H, '#7a5200'); rect(X - 2, Y + 3, W + 4, H - 4, '#f5c542'); rect(X + 2, Y + 7, W - 4, H - 12, '#2d1f5c');
    texto('🏅 CUADRO DE HONOR 🏅', X + W / 2, Y + 17, { size: 10, color: '#ffd84a' });
    const lista = medPeq.length ? medPeq : ['🏆', '🌍', '🧼', '🦉', '🧘', '⛑️', '🕊️'];
    lista.slice(0, 9).forEach((m, i) => emo(m, X + 16 + i * ((W - 32) / 8), Y + 32, 11));
    ctx.save(); ctx.globalAlpha = 0.25 + 0.35 * br; ctx.strokeStyle = '#fff3a0'; ctx.lineWidth = 3; ctx.strokeRect(X - 5, Y, W + 10, H + 2); ctx.restore();
    // banderines de colores a lo largo de la pared
    for (let i = 0; i < 26; i++) {
      const bx = T + i * 13 * (i < 13 ? 1 : 1), x0 = bx < 5 * T - 6 || bx > 10 * T + 6 ? bx : -99;
      if (x0 < 0 || x0 > 14 * T - 8) continue;
      ctx.fillStyle = COLS[i % COLS.length]; ctx.beginPath(); ctx.moveTo(x0, T + 2); ctx.lineTo(x0 + 11, T + 2); ctx.lineTo(x0 + 5.5, T + 13); ctx.closePath(); ctx.fill();
    }
    rect(T, T + 1, 4 * T - 6, 1, '#555'); rect(10 * T + 6, T + 1, 4 * T - 6, 1, '#555');
    // afiches en la pared
    rect(1.3 * T, 3, 1.4 * T, T - 8, '#fff'); texto('VOTA', 2 * T, 14, { size: 8, color: '#c0392b', sombra: false }); texto('CEE', 2 * T, 24, { size: 9, color: '#2d1f5c', sombra: false });
    rect(11.3 * T, 3, 1.6 * T, T - 8, '#ffeaa7'); texto('KERMÉS', 12.1 * T, 14, { size: 8, color: '#8e44ad', sombra: false }); texto('🎪', 12.1 * T, 27, { size: 9, sombra: false });
    // mesa de reuniones (y)
    rect(2 * T + 2, 3 * T + 6, 3 * T - 4, 2 * T - 10, '#7d5a37'); rect(2 * T + 2, 3 * T + 6, 3 * T - 4, 5, '#9c7449');
    [[2.3, 3.5], [3.3, 3.4], [4.1, 3.6], [2.6, 4.2], [3.8, 4.3]].forEach(([x, y], i) => { rect(x * T, y * T, 12, 9, '#fff'); rect(x * T + 2, y * T + 3, 8, 1, '#aaa'); });
    emo('🗂️', 4.5 * T, 4.75 * T, 12);
    // sofá (s)
    rect(10 * T + 2, 3 * T + 4, 3 * T - 4, 12, '#a93226'); rect(10 * T + 2, 3 * T + 14, 3 * T - 4, 14, '#c0392b'); rect(10 * T, 3 * T + 8, 6, 20, '#922b21'); rect(13 * T - 6, 3 * T + 8, 6, 20, '#922b21');
    rect(10.5 * T, 3 * T + 16, T - 4, 5, '#d98880'); rect(11.6 * T, 3 * T + 16, T - 4, 5, '#d98880');
    // vitrina de trofeos (d)
    rect(T + 2, 6 * T + 2, T - 4, 2 * T - 4, '#5d4037'); rect(T + 5, 6 * T + 5, T - 10, 2 * T - 10, '#d6eaf8');
    rect(T + 5, 6 * T + 30, T - 10, 2, '#5d4037');
    emo('🏆', 1.5 * T, 6 * T + 26, 15); emo('🥇', 1.5 * T, 7 * T + 26, 14);
    // urna de votación (a)
    rect(13 * T + 4, 6 * T + 10, T - 8, T - 12, '#ecf0f1'); rect(13 * T + 4, 6 * T + 10, T - 8, 4, '#bdc3c7'); rect(13 * T + 11, 6 * T + 11, 10, 2, '#333');
    texto('VOTOS', 13.5 * T, 6 * T + 28, { size: 6, color: '#2d1f5c', sombra: false });
  }
  function puertaPiso2() {                             // letrero y brillo de la puerta en el pasillo del 1.er piso
    texto('🏛️ CENTRO DE ESTUDIANTES', 8.5 * T, 9 * T - 4, { size: 9 });
    ctx.save(); ctx.strokeStyle = 'rgba(245,197,66,' + (0.45 + 0.4 * Math.sin(frame / 12)).toFixed(2) + ')'; ctx.lineWidth = 3; ctx.strokeRect(8 * T + 1.5, 10 * T + 1.5, T - 3, T - 3); ctx.restore();
    rect(8 * T + 4, 10 * T + 4, T - 8, T - 4, '#b03a2e'); rect(8 * T + 8, 10 * T + 8, T - 16, 10, '#e6837a'); rect(8 * T + T - 10, 10 * T + 19, 3, 3, '#ffd700');
  }
  const _ll = dibujarLlaves;
  dibujarLlaves = function () {
    _ll.apply(this, arguments);
    try { if (cur === ROOM) sala(); else if (cur === 'piso2') puertaPiso2(); } catch (e) { console.error(e); }
  };

  // ---------------------------------------------------------------------------------------------
  //  CUADRO DE HONOR (panel)
  // ---------------------------------------------------------------------------------------------
  const escT = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const css = document.createElement('style');
  css.textContent = `
    .chTop{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:8px}
    .chTop input{flex:1 1 180px;font:inherit;font-size:14px;padding:7px 10px;border:2px solid #8e7be0;border-radius:6px;background:#120c2c;color:#fff}
    .chFil{display:flex;gap:4px;flex-wrap:wrap;margin-bottom:8px}
    .chFil button{font:inherit;font-size:12px;font-weight:bold;color:#fff;background:#3c2d7a;border:2px solid #8e7be0;border-radius:14px;padding:3px 9px;cursor:pointer}
    .chFil button.sel{background:#f0a500;border-color:#fff3c4;color:#3a2200}
    .chList{display:grid;gap:5px}
    .chRow{display:grid;grid-template-columns:44px minmax(0,1fr) auto;gap:8px;align-items:center;background:#120c2c;border:2px solid #4b3b8f;border-radius:4px;padding:6px 8px}
    .chRow.yo{border-color:#2ecc71;background:#10291f}
    .chRow.p1{border-color:#f5c542;background:linear-gradient(90deg,#4a3600,#120c2c)} .chRow.p2{border-color:#c0c0c0} .chRow.p3{border-color:#cd7f32}
    .chPos{font-family:"Press Start 2P",monospace;font-size:11px;text-align:center;color:#ffd84a}
    .chNm{font-weight:bold;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .chLv{display:inline-block;margin-top:3px;padding:2px 6px;border-radius:3px;background:linear-gradient(#ffe27a,#f0a500);color:#3a2200;font-size:11px;font-weight:bold}
    .chMed{display:flex;flex-wrap:wrap;gap:2px;justify-content:flex-end;max-width:min(330px,48vw)}
    .chMed i{font-style:normal;display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;font-size:17px;border-radius:4px;background:#2d1f5c;box-shadow:inset 0 0 0 1px #f5c542}
    .chMed i.off{opacity:.18;filter:grayscale(1);box-shadow:inset 0 0 0 1px #4b3b8f}
    .chPodio{background:radial-gradient(circle at 50% 0,#4a3600,#120c2c 70%)!important;border-color:#f5c542!important}
    .chPdRow{display:flex;justify-content:center;align-items:flex-end;gap:10px;margin-top:6px}
    .chPd{flex:1 1 0;max-width:190px;display:flex;flex-direction:column;align-items:center;text-align:center;min-width:0}
    .chPd canvas{width:84px;height:91px;image-rendering:pixelated;background:repeating-conic-gradient(#e8d9b5 0 25%,#d8c69a 0 50%) 0 0/14px 14px!important;border:3px solid #f5c542;border-radius:6px}
    .chPd.p1 canvas{width:112px;height:121px}
    .chPdM{font-size:34px;line-height:1.1;animation:pdM 1.4s ease-in-out infinite alternate}
    .chPd.p1 .chPdM{font-size:48px}
    @keyframes pdM{from{transform:translateY(0)}to{transform:translateY(-5px)}}
    .chPdN{font-weight:bold;font-size:15px;margin-top:4px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .chPd.p1 .chPdN{font-size:18px;color:#ffd84a}
    .chPd.yo .chPdN{color:#7dff9b}
    .chPdB{width:100%;margin-top:6px;border:3px solid #000;border-bottom:0;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:"Press Start 2P",monospace;color:#3a2200}
    .chPdB span{font-size:20px} .chPdB small{font-size:7px;margin-top:4px}
    .chPd.p1 .chPdB{height:96px;background:linear-gradient(#ffe27a,#f0a500)} .chPd.p2 .chPdB{height:70px;background:linear-gradient(#f4f4f4,#b8b8b8)} .chPd.p3 .chPdB{height:52px;background:linear-gradient(#f0b27a,#b9773e)}
    @media (max-width:560px){.chPd canvas{width:58px;height:63px}.chPd.p1 canvas{width:76px;height:82px}.chPdN{font-size:12px}.chPd.p1 .chPdN{font-size:14px}.chPdM{font-size:26px}.chPd.p1 .chPdM{font-size:36px}}
    .chPdH{margin-top:4px;font-weight:bold;color:#ffd84a;font-size:14px}
    .chPdP{font-size:10px;color:#cdbcff;margin-top:2px}
    .chFor summary{cursor:pointer;font-size:14px;color:#ffd84a;list-style:none}
    .chFor summary::-webkit-details-marker{display:none}
    .chForG{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:6px;margin:6px 0}
    .chForG>div{background:#1d1440;border:1px solid #4b3b8f;border-radius:4px;padding:6px;text-align:center;display:flex;flex-direction:column;gap:2px}
    .chForG span{font-size:24px} .chForG b{color:#ffd84a;font-size:16px} .chForG small{font-size:11px;color:#e6ddff;line-height:1.35}
    .chRow.prof{cursor:pointer}
    .chDet{grid-column:1/-1;display:grid;gap:4px;margin-top:6px;font-size:12px;line-height:1.35;color:#e6ddff}
    .chDet>div{background:#1d1440;border:1px solid #4b3b8f;border-radius:3px;padding:5px 7px}
    .chDet>div.ok{border-color:#2ecc71}
    .chMed small{font-size:11px;color:#cdbcff;align-self:center;margin-left:4px;white-space:nowrap}
    @media (max-width:560px){.chMed i{width:19px;height:19px;font-size:13px}.chRow{grid-template-columns:34px minmax(0,1fr)}.chMed{grid-column:1/-1;justify-content:flex-start;max-width:none}}
  `;
  document.head.appendChild(css);

  let datos = null, filtro = '', medSel = '', mostrarTodas = false;   // por defecto solo las medallas GANADAS (las apagadas confundían)
  let abierto = '';                                      // (profesores) nombre del estudiante con el detalle abierto
  const lugarCorto = t => (t === 'Sala de sismos' ? 'Sala de sismos' : String(t || '').replace(/^Sala de /, 'chatbot '));
  async function cargar() {
    try {
      const uid = sessionStorage.getItem('rol') === 'profesor' ? '' : (localStorage.getItem('rpgUserId') || '');   // para marcar tu propia fila
      const r = await fetch('/api/cuadro-honor?userId=' + encodeURIComponent(uid), { cache: 'no-store', headers: { 'x-teacher-token': sessionStorage.getItem('teacherToken') || '' } });
      if (r.ok) { datos = await r.json(); medPeq = []; (datos.jugadores || []).forEach(j => j.medallas.forEach(id => { const m = datos.medallas.find(x => x.id === id); if (m && !medPeq.includes(m.icono)) medPeq.push(m.icono); })); }
    } catch (e) {}
    return datos;
  }
  // Ropa del kiosko → dibujo del avatar (igual que skinOf, pero con la ropa de otro jugador)
  function skinDe(eq) {
    eq = eq || {}; const cat = (typeof catalog !== 'undefined' && catalog) || [], g = id => cat.find(i => i.id === id);
    const sh = g(eq.shirt), ca = g(eq.cape), ha = g(eq.hair);
    if (!Object.keys(eq).length) return null;
    return { shirt: sh && sh.color, shirtStyle: sh && sh.style || null, hand: eq.hand || null, cape: ca && ca.color, hat: eq.hat || null, glasses: !!eq.glasses, wheels: eq.wheels || null, pants: !!eq.pants, jacket: !!eq.jacket,
      glove: !!eq.glove, shoes: !!eq.shoes, hairColor: ha && ha.color || null, hairStyle: ha && ha.style || null, neck: eq.neck || null, suit: eq.suit || null };
  }
  const partesTxt = j => j.partes ? '🏅 ' + j.partes.medallas + ' · 🤖 ' + j.partes.chatbots + ' · ⭐ ' + j.partes.nivel + ' · ⏱️ ' + j.partes.tiempo : '';
  // Reseña: cómo se calculan el 1.º, 2.º y 3.er lugar
  function reseñaHtml() {
    const f = datos && datos.formula; if (!f) return '';
    const w = f.pesos;
    return '<details class="mgCard chFor"><summary><b>📏 ¿Cómo se eligen el 1.º, 2.º y 3.er lugar?</b> (toca para ver)</summary>' +
      '<p>Cada jugador tiene un <b>PUNTAJE DE HONOR de 0 a 100</b>. No basta con subir de nivel en un solo chatbot: se premia al que juega en <b>todo el colegio</b>.</p>' +
      '<div class="chForG"><div><span>🏅</span><b>' + w.medallas + ' pts</b><small>Medallas ganadas (de ' + ((datos.medallas || []).length || 14) + ')</small></div>' +
      '<div><span>🤖</span><b>' + w.chatbots + ' pts</b><small>Respuestas correctas en CADA chatbot (' + f.chatbots.join(', ') + '). Se cuentan máximo ' + w.topeChatbot + ' por chatbot: para el máximo hay que tener ' + w.topeChatbot + ' en los 6.</small></div>' +
      '<div><span>⭐</span><b>' + w.nivel + ' pts</b><small>Nivel, comparado con el nivel más alto del colegio</small></div>' +
      '<div><span>⏱️</span><b>' + w.tiempo + ' pts</b><small>Tiempo total de juego, comparado con quien más ha jugado</small></div></div>' +
      '<p style="font-size:12px;color:#cdbcff">Si dos jugadores empatan, gana el que tiene más medallas y luego el de mayor nivel. El podio se actualiza solo: ¡cualquiera puede llegar arriba! 💪</p></details>';
  }
  // PODIO en grande: 2.º a la izquierda, 1.º al centro (más alto) y 3.º a la derecha
  function podioHtml() {
    const P = (datos && datos.podio) || [];
    if (!P.length) return '';
    const col = j => '<div class="chPd p' + j.puesto + (j.yo ? ' yo' : '') + '"><div class="chPdM">' + ['🥇', '🥈', '🥉'][j.puesto - 1] + '</div>' +
      '<canvas width="48" height="52" data-pd="' + j.puesto + '"></canvas><div class="chPdN">' + escT(j.nombre) + (j.yo ? ' (tú)' : '') + '</div>' +
      '<div class="chLv">' + escT(j.icono || '⭐') + ' NV.' + j.nivel + '</div>' +
      '<div class="chPdH">🏆 ' + j.honor + ' pts</div><div class="chPdP">' + partesTxt(j) + '</div>' +
      '<div class="chPdB"><span>' + j.puesto + '°</span><small>' + ['PRIMER', 'SEGUNDO', 'TERCER'][j.puesto - 1] + ' LUGAR</small></div></div>';
    const orden = [P[1], P[0], P[2]].filter(Boolean);
    return '<div class="mgCard chPodio"><h4 style="text-align:center">🏆 PODIO DEL COLEGIO · PUNTAJE DE HONOR 🏆</h4><div class="chPdRow">' + orden.map(col).join('') + '</div></div>';
  }
  function dibujaPodio(body) {
    ((datos && datos.podio) || []).forEach(j => {
      const c = body.querySelector('canvas[data-pd="' + j.puesto + '"]'); if (!c) return;
      const gg = c.getContext('2d'), old = ctx; ctx = gg;
      try { gg.clearRect(0, 0, c.width, c.height); drawPerson(8, 14, '#e74c3c', '#3b2412', 'down', false, skinDe(j.ropa)); } catch (e) {} finally { ctx = old; }
    });
  }
  function pinta(body) {
    if (!datos) { body.innerHTML = '<div class="mgCard"><p>No pude cargar el cuadro de honor. Revisa tu conexión e inténtalo de nuevo.</p></div>'; return; }
    const MED = datos.medallas || [];
    const q = filtro.trim().toLowerCase();
    let js = (datos.jugadores || []).filter(j => (!q || j.nombre.toLowerCase().includes(q)) && (!medSel || j.medallas.includes(medSel)));
    const yo = (datos.jugadores || []).find(j => j.yo);
    const top = body.scrollTop;
    body.innerHTML =
      '<div class="mgCard"><h4>🏛️ Cuadro de honor del colegio</h4><p>Aquí está el registro de <b>todos los jugadores</b> (' + datos.total + '): su nivel y las medallas que han ganado. ' +
        'Se ordenan por <b>puntaje de honor</b> (mira abajo cómo se calcula). Cada medalla se gana cumpliendo las 5 misiones de un lugar del colegio.</p>' +
        (datos.profe ? '<p style="color:#9fe8ff">👩‍🏫 Modo profesor: toca a un estudiante para ver su avance en cada sector (por qué tiene o no cada medalla).</p>' : '') +
        (yo ? '<p style="color:#7dff9b">⭐ Tú estás en el puesto <b>' + yo.puesto + '°</b> con ' + yo.medallas.length + ' medalla' + (yo.medallas.length === 1 ? '' : 's') + '.</p>' : '') + '</div>' +
      podioHtml() + reseñaHtml() +
      '<div class="chTop"><input id="chQ" type="search" placeholder="🔎 Buscar a un compañero por su nombre…" value="' + escT(filtro) + '">' +
        '<button class="mgBtn" id="chVer">' + (mostrarTodas ? '👁️ Solo las ganadas' : '👁️ Ver las 13') + '</button></div>' +
      '<div class="chFil"><button data-m="" class="' + (medSel ? '' : 'sel') + '">Todas</button>' +
        MED.map(m => '<button data-m="' + m.id + '" class="' + (medSel === m.id ? 'sel' : '') + '" title="' + escT(m.nombre + ' · ' + m.lema + ' · ' + (m.lugar || m.sector)) + '">' + m.icono + ' ' + escT(m.nombre) + ' <span style="opacity:.75;font-weight:normal">· ' + escT(lugarCorto(m.sector)) + '</span></button>').join('') + '</div>' +
      '<div class="chList">' + (js.length ? js.map(j => {
        const meds = mostrarTodas ? MED.map(m => '<i class="' + (j.medallas.includes(m.id) ? '' : 'off') + '" title="' + escT(m.nombre + ' · ' + m.sector) + '">' + m.icono + '</i>').join('')
          : (j.medallas.length ? j.medallas.map(id => { const m = MED.find(x => x.id === id) || {}; return '<i title="' + escT(m.nombre || '') + '">' + (m.icono || '🏅') + '</i>'; }).join('') : '<small>Aún sin medallas</small>');
        const det = j.detalle && abierto === j.nombre ? '<div class="chDet">' + j.detalle.map(sd => { const m = MED.find(x => x.id === sd.id) || {};
            return '<div class="' + (sd.hechas >= sd.total ? 'ok' : '') + '"><b>' + (m.icono || '') + ' ' + escT(m.nombre || sd.id) + ' · ' + escT(lugarCorto(m.sector)) + ' — ' + sd.hechas + '/' + sd.total + '</b><br>' +
              sd.misiones.map(x => (x.hecha ? '✅ ' : '▫️ ') + escT(x.nombre) + (x.avance ? ' (' + escT(x.avance) + ')' : '')).join(' · ') + '</div>'; }).join('') + '</div>' : '';
        return '<div class="chRow' + (j.yo ? ' yo' : '') + (j.puesto <= 3 ? ' p' + j.puesto : '') + (j.detalle ? ' prof' : '') + '" data-n="' + escT(j.nombre) + '"><div class="chPos" style="color:' + (['#ffd84a', '#e0e0e0', '#e3a066'][j.puesto - 1] || '#cdbcff') + '">' + j.puesto + '°</div>' +
          '<div style="min-width:0"><div class="chNm">' + (j.podio ? ['🥇', '🥈', '🥉'][j.podio - 1] + ' ' : '') + escT(j.nombre) + (j.yo ? ' (tú)' : '') + '</div><span class="chLv">' + escT(j.icono || '⭐') + ' NV.' + j.nivel + ' · ' + escT(j.titulo || '') + '</span> <small style="color:#ffd84a;font-weight:bold">🏆 ' + j.honor + ' pts</small> <small style="color:#cdbcff">· ' + partesTxt(j) + '</small></div>' +
          '<div class="chMed">' + meds + '<small>' + j.medallas.length + '/' + MED.length + '</small></div>' + det + '</div>';
      }).join('') : '<div class="mgCard"><p>No hay jugadores que coincidan con tu búsqueda.</p></div>') + '</div>';
    body.scrollTop = top;
    dibujaPodio(body);
    const inp = document.getElementById('chQ');
    inp.oninput = () => { filtro = inp.value; const pos = inp.selectionStart; pinta(body); const n = document.getElementById('chQ'); n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} };
    inp.onkeydown = e => e.stopPropagation();                // escribir no mueve al personaje ni cierra el panel con Espacio
    document.getElementById('chVer').onclick = () => { mostrarTodas = !mostrarTodas; pinta(body); };
    body.querySelectorAll('[data-m]').forEach(b => { b.onclick = () => { medSel = b.dataset.m; pinta(body); }; });
    body.querySelectorAll('.chRow.prof').forEach(r => { r.onclick = () => { abierto = abierto === r.dataset.n ? '' : r.dataset.n; pinta(body); }; });
  }
  async function abrirCuadro() {
    if (!window.LOGROS) return;
    LOGROS.abrirMG({ titulo: '🏅 CUADRO DE HONOR', juego: {} });
    const body = document.getElementById('mgBody');
    body.innerHTML = '<div class="mgCard"><p>Cargando el cuadro de honor… 🏅</p></div>';
    if (window.SND) try { SND.play('coin'); } catch (e) {}
    await cargar();
    if (document.getElementById('mgx').style.display === 'flex') pinta(body);
  }

  // mirar el cuadro (pared del fondo) y pulsar ESPACIO / A
  const _action = action;
  action = function () {
    if (cur === ROOM && !talking && !p.moving && !locked && !uiLock) {
      const [dx, dy] = V[p.dir], row = MAP[p.y + dy];
      if (row && row[p.x + dx] === 'B') { abrirCuadro(); return; }
    }
    return _action.apply(this, arguments);
  };
  setTimeout(cargar, 3000);                            // para mostrar los íconos reales en el cuadro de la pared
  window.CUADRO_HONOR = { abrir: abrirCuadro };
})();
