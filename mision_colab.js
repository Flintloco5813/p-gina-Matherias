// ===== MISIÓN COLABORATIVA 🤝 · dispositivo multijugador en cada sala de chatbot =====
// Se carga al final de index.html, DESPUÉS de misiones_sectores.js (usa su panel LOGROS.abrirMG):
//   <script src="mision_colab.js"></script>
// En cada sala de chatbot (Matemática, Lenguaje, Inglés, Ciencias, Física, Artes y Ed. Física) hay un dispositivo
// «MISIÓN COLABORATIVA» (casilla 'Ɱ', junto a la puerta). Mirándolo y pulsando ESPACIO (o A):
//   · PROFESOR: activa la misión (🏁 carrera de conocimiento o 🗺️ búsqueda del tesoro), elige tema, duración y si se juega
//     con todo el curso o en grupos; arma los grupos tocando a los estudiantes, la comienza, da más tiempo y la termina.
//   · ESTUDIANTE: si el profe la activó, se une y juega con su equipo. Si el dispositivo está apagado y el MODO LIBRE 🔓
//     está abierto, el estudiante puede abrir su propia misión, sus compañeros se unen y él la comienza.
//   · El profesor puede 🔒 cerrar el modo libre en todo el colegio (o abrirlo solo en una sala) desde cualquier dispositivo.
// Servidor: mision_colab.js (rutas /api/colab/...). Usa del juego: MAPS, cur, p, V, MAP, T, ctx, rect, frame, talking,
// locked, uiLock, action, dibujarLlaves, toast, say, LOGROS.
(function () {
  'use strict';
  if (window.__colabCargado || typeof MAPS === 'undefined' || !window.LOGROS) return;
  window.__colabCargado = true;

  const CH = 'Ɱ';                                               // casilla del dispositivo (también está en la lista de sólidos de index.html)
  // sala del mapa → dónde va el dispositivo (junto a la puerta; en Artes y Ed. Física la puerta está arriba)
  const SALAS = { sala: [16, 8], lenguaje: [16, 8], ingles: [16, 8], ciencias: [16, 8], fisica: [16, 8], artes: [16, 2], edfisica: [16, 2], pista: [23, 25], nave: [13, 9] };
  const LUGARES_ESPECIALES = ['pista', 'nave'];      // ahí el dispositivo abre la misión que se está jugando (no tienen sala propia)
  const POS = {};
  Object.keys(SALAS).forEach(k => {
    const m = MAPS[k]; if (!m) return;
    let [x, y] = SALAS[k];
    const libre = (cx, cy) => m.rows[cy] && m.rows[cy][cx] === '.' && !(m.npcs || []).some(n => n.x === cx && n.y === cy);
    if (!libre(x, y)) {                                          // si alguien cambió la sala, busca la casilla libre más cercana
      let best = null;
      for (let cy = 1; cy < m.rows.length - 1; cy++) for (let cx = 1; cx < m.rows[cy].length - 1; cx++)
        if (libre(cx, cy) && (!best || Math.abs(cx - x) + Math.abs(cy - y) < Math.abs(best[0] - x) + Math.abs(best[1] - y))) best = [cx, cy];
      if (!best) return;
      [x, y] = best;
    }
    m.rows[y] = m.rows[y].slice(0, x) + CH + m.rows[y].slice(x + 1);
    if (!LUGARES_ESPECIALES.includes(k)) m.hint += ' · 🤝 MISIÓN COLABORATIVA (dispositivo junto a la puerta)';
    POS[k] = [x, y];
  });

  const $ = id => document.getElementById(id);
  const isT = () => sessionStorage.getItem('rol') === 'profesor';
  const uid = () => localStorage.getItem('rpgUserId') || '';
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const snd = n => { try { if (window.SND) SND.play(n); } catch (e) {} };
  const mmss = ms => { const t = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
  const TIPOS = { carrera: { icono: '🏁', nombre: 'Carrera de conocimiento' }, tesoro: { icono: '🗺️', nombre: 'Búsqueda del tesoro' },
    nave: { icono: '🚀', nombre: 'La Nave del Saber' }, espia: { icono: '🕵️', nombre: 'El espía del grupo' } };

  async function api(url, body) {
    const h = { 'Content-Type': 'application/json' };
    if (isT()) h['x-teacher-token'] = sessionStorage.getItem('teacherToken') || '';
    const r = await fetch(url, body ? { method: 'POST', headers: h, body: JSON.stringify(Object.assign({ userId: uid() }, body)) } : { headers: h, cache: 'no-store' });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(d.error || 'Error de conexión. Intenta de nuevo.'); e.status = r.status; throw e; }
    return d;
  }

  // ---------------------------------------------------------------------------------------------
  //  ¿HAY MISIÓN ACTIVA? (para que el dispositivo brille y avisar al entrar a la sala)
  // ---------------------------------------------------------------------------------------------
  let activas = {}, ultimaSala = '', ultimaConsulta = 0;
  async function consultarActivas() {
    ultimaConsulta = Date.now();
    try {
      const antes = activas[cur];
      activas = (await api('/api/colab/activas')).activas || {};
      if (POS[cur] && !isT() && activas[cur] && activas[cur] !== 'fin' && antes !== activas[cur] && !C.abierto)
        toast(activas[cur] === 'lobby' ? '🤝 ¡Tu profe activó una MISIÓN COLABORATIVA! Ve al dispositivo junto a la puerta' : '🤝 ¡La misión colaborativa está en juego! Ve al dispositivo para unirte');
    } catch (e) {}
  }
  setInterval(() => {
    if (document.visibilityState !== 'visible') return;
    if (cur !== ultimaSala) { ultimaSala = cur; if (POS[cur] && !LUGARES_ESPECIALES.includes(cur)) consultarActivas(); return; }
    if (POS[cur] && !LUGARES_ESPECIALES.includes(cur) && !C.abierto && Date.now() - ultimaConsulta > 15000) consultarActivas();
  }, 1000);

  // ---------------------------------------------------------------------------------------------
  //  DIBUJO: pantalla sobre un pedestal (verde y brillando si hay misión)
  // ---------------------------------------------------------------------------------------------
  function dispositivo() {
    const pos = POS[cur]; if (!pos) return;
    const enPista = (cur === 'pista' && window.PISTA) || (cur === 'nave' && window.NAVE);
    const X = pos[0] * T, Y = pos[1] * T, on = enPista ? (cur === 'nave' ? NAVE.activa() : PISTA.activa()) : (activas[cur] && activas[cur] !== 'fin'), br = 0.5 + 0.5 * Math.sin(frame / 10);
    ctx.save();
    if (on) { ctx.globalAlpha = 0.25 + 0.35 * br; ctx.fillStyle = '#2ecc71'; ctx.beginPath(); ctx.ellipse(X + 16, Y + 16, 20, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; }
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(X + 16, Y + 29, 11, 3, 0, 0, Math.PI * 2); ctx.fill();
    rect(X + 14, Y + 18, 4, 10, '#4a4a5a'); rect(X + 8, Y + 27, 16, 3, '#33333f');            // pedestal
    rect(X + 2, Y + 1, 28, 19, '#1b1b2f'); rect(X + 4, Y + 3, 24, 15, on ? (br > 0.5 ? '#27ae60' : '#2ecc71') : '#2c3e50');   // pantalla
    if (on) { ctx.font = '11px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🤝', X + 16, Y + 11); }
    else { rect(X + 7, Y + 6, 10, 2, '#3d566e'); rect(X + 7, Y + 10, 16, 2, '#3d566e'); rect(X + 7, Y + 14, 12, 2, '#3d566e'); }
    ctx.font = 'bold 7px "Courier New", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    const cx = Math.min(X + 16, MAP[0].length * T - 46);
    ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillText('MISIÓN COLABORATIVA', cx + 1, Y - 2);
    ctx.fillStyle = on ? '#7dff9b' : '#ffd84a'; ctx.fillText('MISIÓN COLABORATIVA', cx, Y - 3);
    if (on && !talking && !uiLock) { ctx.font = '12px sans-serif'; ctx.fillText((enPista && !(cur === 'nave' && NAVE.lobby && NAVE.lobby())) || activas[cur] === 'jugando' ? '⚡' : '🙋', X + 30, Y - 10 + Math.sin(frame / 9) * 2); }
    ctx.restore();
  }
  const _ll = dibujarLlaves;
  dibujarLlaves = function () {
    _ll.apply(this, arguments);
    try { dispositivo(); } catch (e) { console.error(e); }
  };

  // Mirar el dispositivo y pulsar ESPACIO / A
  const _action = action;
  action = function () {
    if (POS[cur] && !talking && !p.moving && !locked && !uiLock) {
      const [dx, dy] = V[p.dir], row = MAP[p.y + dy];
      if (row && row[p.x + dx] === CH) {
        if (!LUGARES_ESPECIALES.includes(cur)) { usarDispositivo(cur); return; }
        if (cur === 'nave') {                                     // en la nave: abre la misión de la nave en juego
          const sn = window.NAVE && NAVE.sala();
          if (sn) usarDispositivo(sn);
          else say('🤝 Misión colaborativa', ['Ahora no hay ninguna partida de La Nave del Saber. 🚀', 'Cuando tu profe la active en una sala, aquí mismo puedes unirte a la misión, ver las estaciones, las alarmas y las reuniones de emergencia.']);
          return;
        }
        const sala = window.PISTA && PISTA.sala();               // en la pista: abre la misión de la carrera que se está corriendo
        if (sala) usarDispositivo(sala);
        else say('🤝 Misión colaborativa', ['Ahora no hay ninguna carrera en la pista. 🏟️', 'Cuando tu profe active una 🏁 CARRERA DE CONOCIMIENTO en una sala, aquí puedes abrir la misión y ver correr a los animales de cada equipo.']);
        return;
      }
    }
    return _action.apply(this, arguments);
  };

  async function usarDispositivo(sala) {
    snd('click');
    if (isT()) return abrir(sala);
    let d = null;
    try { d = await api('/api/colab/estado?sala=' + sala + '&userId=' + encodeURIComponent(uid())); } catch (e) { toast('⚠️ ' + e.message); return; }
    activas[sala] = d.activa ? d.estado : undefined;
    if (!d.activa && d.libre) { abrir(sala, d); return; }          // 🔓 modo libre: el estudiante puede abrir su misión
    if (!d.activa) {
      say('🤝 Misión colaborativa', [
        'Este es el dispositivo de MISIÓN COLABORATIVA 🤝 de ' + (d.asignatura || 'esta sala') + '.',
        (d.libreTodo === false ? '🔒 Tu profe cerró el modo libre. ' : '') + 'Ahora está apagado. Cuando tu profe active una misión, aquí te unes con tus compañeros para una 🏁 carrera de conocimiento o una 🗺️ búsqueda del tesoro. ¡En equipo se llega más lejos! 💪'
      ]);
      return;
    }
    abrir(sala, d);
  }

  // ---------------------------------------------------------------------------------------------
  //  ESTILOS
  // ---------------------------------------------------------------------------------------------
  const css = document.createElement('style');
  css.textContent = `
  #mcWrap{display:flex;flex-direction:column;gap:8px;font-size:14px;line-height:1.4}
  #mcWrap .mgCard{margin-bottom:0}
  .mcHead{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
  .mcPill{display:inline-flex;align-items:center;gap:4px;background:#3c2d7a;border:2px solid #8e7be0;border-radius:14px;padding:2px 9px;font-size:12px;font-weight:bold}
  .mcTime{font-family:"Press Start 2P",monospace;font-size:13px;color:#ffd84a;background:#120c2c;border:2px solid #f5c542;border-radius:6px;padding:5px 8px;margin-left:auto}
  .mcTime.poco{color:#ff7675;border-color:#ff7675;animation:mcLat 1s infinite}
  @keyframes mcLat{50%{transform:scale(1.07)}}
  .mcBtns{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
  .mcOpt{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:6px;margin:4px 0 10px}
  .mcOpt button{font:inherit;font-size:13px;font-weight:bold;color:#fff;background:#1d1440;border:2px solid #4b3b8f;border-radius:6px;padding:8px 6px;cursor:pointer;line-height:1.3}
  .mcOpt button small{display:block;font-weight:normal;font-size:11px;color:#cdbcff;margin-top:2px}
  .mcOpt button.sel{background:#3c2d7a;border-color:#ffd84a;box-shadow:0 0 0 2px #ffd84a55}
  .mcLbl{font-size:12px;font-weight:bold;color:#ffd84a;margin-top:4px}
  #mcWrap select,#mcWrap input[type=text]{font:inherit;font-size:15px;padding:8px;border:2px solid #8e7be0;border-radius:6px;background:#120c2c;color:#fff;max-width:100%}
  .mcLane{display:flex;align-items:center;gap:8px;margin:5px 0}
  .mcLane .nm{flex:0 0 110px;font-size:12px;font-weight:bold;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .mcTrack{position:relative;flex:1;height:30px;border-radius:15px;background:repeating-linear-gradient(90deg,#2b2160 0 18px,#241a52 18px 36px);border:2px solid #4b3b8f;overflow:hidden}
  .mcTrack .fill{position:absolute;left:0;top:0;bottom:0;border-radius:13px;opacity:.55;transition:width .6s}
  .mcTrack .run{position:absolute;top:50%;transform:translate(-50%,-50%);font-size:20px;transition:left .6s;filter:drop-shadow(1px 2px 0 #000)}
  .mcTrack .flag{position:absolute;right:3px;top:50%;transform:translateY(-50%);font-size:16px}
  .mcLane.mio .mcTrack{border-color:#ffd84a;box-shadow:0 0 8px #ffd84a88}
  .mcLane .cnt{flex:0 0 auto;font-size:12px;color:#cdbcff;min-width:44px;text-align:right}
  .mcChips{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}
  .mcChip{display:inline-flex;align-items:center;gap:4px;font:inherit;font-size:12px;font-weight:bold;color:#2b2140;background:#fffaf0;border:2px solid #c9a46a;border-radius:12px;padding:3px 8px;cursor:default}
  .mcChip.ok{background:#c9f2d9;border-color:#2ecc71}
  .mcChip.off{opacity:.5}
  .mcChip.yo{outline:2px solid #ffd84a}
  button.mcChip{cursor:pointer}
  button.mcChip.sel{background:#ffd84a;border-color:#fff;color:#3a2200;transform:scale(1.05)}
  .mcDot{width:8px;height:8px;border-radius:50%;background:#2ecc71;display:inline-block}
  .mcDot.off{background:#888}
  .mcGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px}
  .mcG{background:#120c2c;border:2px solid #4b3b8f;border-top:6px solid var(--c,#8e7be0);border-radius:6px;padding:8px}
  .mcG h5{margin:0 0 4px;font-size:14px;display:flex;align-items:center;gap:6px}
  .mcG h5 .mv{margin-left:auto;font:inherit;font-size:11px;font-weight:bold;color:#3a2200;background:#ffd84a;border:2px solid #fff3c4;border-radius:10px;padding:2px 7px;cursor:pointer}
  .mcIsla{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;background:radial-gradient(ellipse at center,#f4d58d 0 55%,#3fa7c9 56%);border-radius:14px;padding:10px;border:3px solid #1f6f8b}
  .mcIsla button{font:inherit;color:#2b2140;background:#fffaf0cc;border:3px solid #c9a46a;border-radius:10px;padding:6px 4px;cursor:pointer;min-height:76px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px}
  .mcIsla button .e{font-size:24px;line-height:1}
  .mcIsla button .n{font-size:11px;font-weight:bold}
  .mcIsla button .b{width:80%;height:6px;background:#ddd;border-radius:3px;overflow:hidden}
  .mcIsla button .b i{display:block;height:100%;background:#27ae60}
  .mcIsla button.hecho{background:#c9f2d9;border-color:#27ae60;cursor:default}
  .mcIsla button.hecho .l{font-family:"Press Start 2P",monospace;font-size:16px;color:#11643a}
  .mcIsla button.aqui{border-color:#e67e22;box-shadow:0 0 0 3px #e67e22aa}
  .mcIsla button.bloq{opacity:.55;cursor:not-allowed}
  .mcLetras{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin:8px 0}
  .mcLetras span{font-family:"Press Start 2P",monospace;font-size:18px;color:#3a2200;background:#fdf3dc;border:3px solid #c9a46a;border-radius:6px;width:40px;height:44px;display:flex;align-items:center;justify-content:center}
  .mcLetras span.vacia{color:transparent;background:#2b2160;border-style:dashed}
  .mcQ{background:#fffaf0;color:#2b2140;border:3px solid #c9a46a;border-left:8px solid #8e44ad;border-radius:6px;padding:12px}
  .mcQ .p{font-size:16px;font-weight:bold;white-space:pre-wrap;word-break:break-word}
  .mcQ .ctx{font-size:13px;margin:6px 0;white-space:pre-wrap;background:#f3e9d2;border-radius:4px;padding:6px 8px}
  .mcQ details summary{cursor:pointer;font-size:12px;color:#7a4b00;font-weight:bold}
  .mcQ img{max-width:100%;max-height:180px;border:2px solid #333;border-radius:4px;margin-top:6px}
  .mcAlt{display:grid;gap:6px;margin-top:10px}
  .mcAlt button{font:inherit;font-size:15px;text-align:left;color:#2b2140;background:#fff;border:3px solid #8e7be0;border-radius:8px;padding:9px 10px;cursor:pointer}
  .mcAlt button b{color:#8e44ad;margin-right:6px}
  .mcAlt button:hover:not(:disabled){background:#efe9ff}
  .mcAlt button:disabled{opacity:.5;cursor:wait}
  .mcEsc{display:flex;gap:6px;margin-top:10px}
  .mcEsc input{flex:1;min-width:0;font:inherit!important;font-size:18px!important;font-weight:bold;color:#2b2140!important;background:#fff!important;border:3px solid #8e7be0!important}
  .mcFb{border-radius:6px;padding:10px 12px;font-size:14px;line-height:1.45;font-weight:bold}
  .mcFb.ok{background:#1e6b45;border:2px solid #2ecc71}
  .mcFb.mal{background:#7a2d2d;border:2px solid #e74c3c}
  .mcFb small{display:block;font-weight:normal;margin-top:4px;color:#ffeaa7}
  .mcFeed{font-size:12px;color:#cdbcff;display:grid;gap:2px}
  .mcFeed div{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .mcBig{text-align:center;font-size:44px;line-height:1.1}
  .mcCenter{text-align:center}
  .mcRank{display:grid;gap:5px}
  .mcRank div{display:flex;gap:8px;align-items:center;background:#120c2c;border:2px solid #4b3b8f;border-left:8px solid var(--c);border-radius:4px;padding:6px 8px;font-weight:bold}
  .mcRank div .pz{font-size:20px}
  .mcRank div .pr{margin-left:auto;font-size:12px;color:#cdbcff}
  .mcTbl{width:100%;border-collapse:collapse;font-size:12px}
  .mcTbl td{border-bottom:1px solid #4b3b8f;padding:3px 4px}
  .mcPreg{max-height:240px;overflow:auto;font-size:12px;background:#120c2c;border:2px solid #4b3b8f;border-radius:4px;padding:6px}
  .mcPreg div{border-bottom:1px dashed #4b3b8f;padding:4px 0}
  .mcPreg b{color:#7dff9b}
  .mcNave{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:6px;background:radial-gradient(ellipse at center,#24324d,#121a2e);border:3px solid #4fd1ff;border-radius:12px;padding:8px}
  .mcNave button{font:inherit;color:#e6f7ff;background:#1b2740;border:2px solid #4fd1ff;border-radius:8px;padding:6px 4px;cursor:pointer;min-height:92px;display:flex;flex-direction:column;align-items:center;gap:2px}
  .mcNave button:disabled{cursor:default}
  .mcNave button .e{font-size:22px;line-height:1}
  .mcNave button .n{font-size:11px;font-weight:bold}
  .mcNave button .g{font-size:10px;color:#ffd84a;text-align:center;line-height:1.2}
  .mcNave button .b{width:84%;height:6px;background:#0b1020;border-radius:3px;overflow:hidden}
  .mcNave button .b i{display:block;height:100%;background:#4fd1ff}
  .mcNave button.hecho{background:#143d2a;border-color:#2ecc71}
  .mcNave button.hecho .b i{background:#2ecc71}
  .mcNave button.aqui{box-shadow:0 0 0 3px #ffd84a}
  .mcNave button.alarma{animation:mcAlarma .5s infinite;border-color:#e74c3c}
  @keyframes mcAlarma{50%{background:#7a1f1f}}
  `;
  document.head.appendChild(css);

  // ---------------------------------------------------------------------------------------------
  //  PANEL
  // ---------------------------------------------------------------------------------------------
  const C = { abierto: false, sala: '', st: null, firma: '', off: 0, poll: 0, tick: 0, body: null, form: false, temas: null, conf: null,
    sel: new Set(), qKey: '', fb: null, pidiendo: false, busy: false, verPreg: false, seguro: '', seguroT: 0, wordVal: '' };
  const ahoraS = () => Date.now() + C.off;

  function abrir(sala, primero) {
    LOGROS.abrirMG({ titulo: '🤝 MISIÓN COLABORATIVA', juego: { salir: cerrar } });
    C.body = $('mgBody');
    Object.assign(C, { abierto: true, sala, st: null, firma: '', form: false, vista: '', rolHasta: 0, verRoles: false, pendEst: null, sel: new Set(), qKey: '', fb: null, pidiendo: false, busy: false, verPreg: false, seguro: '' });
    C.body.innerHTML = '<div id="mcWrap"><div id="mcTop"><div class="mgCard"><p>Conectando… 🤝</p></div></div><div id="mcQ"></div><div id="mcMain"></div><div id="mcFeed" class="mcFeed"></div></div>';
    const wrap = $('mcWrap');
    wrap.addEventListener('click', onClick);
    wrap.addEventListener('keydown', e => {
      if (e.key !== 'Enter') return;
      if (e.target.id === 'mcAns') { e.preventDefault(); responder($('mcAns').value); }
      if (e.target.id === 'mcWord') { e.preventDefault(); abrirCofre(); }
    });
    wrap.addEventListener('input', e => { if (e.target.id === 'mcWord') C.wordVal = e.target.value; });
    wrap.addEventListener('change', e => {
      if (e.target.id === 'bkFile' && e.target.files && e.target.files[0]) subirImagen(e.target.files[0]);
      if (e.target.id === 'bkFiltro') { BK.filtro = e.target.value; renderBanco(); }
    });
    clearInterval(C.tick); C.tick = setInterval(tick, 500);
    requestAnimationFrame(animarPista);
    if (primero) aplicar(primero);
    consultar();
  }
  function cerrar() {
    C.abierto = false;
    clearTimeout(C.poll); clearInterval(C.tick);
    if (C.st && C.st.activa) activas[C.sala] = C.st.estado;
  }

  async function consultar() {
    clearTimeout(C.poll);
    if (!C.abierto) return;
    try {
      const st = C.st, q = '/api/colab/estado?sala=' + C.sala + '&userId=' + encodeURIComponent(uid()) + (st && st.activa && !isT() ? '&v=' + st.v + '&id=' + st.id : '');
      const d = await api(q);
      if (!C.abierto) return;
      if (d.same) { C.off = d.now - Date.now(); }
      else aplicar(d);
      C.poll = setTimeout(consultar, isT() || (C.st && C.st.tipo === 'nave') ? 3000 : 2500);   // la nave consulta cada 3 s (más liviano para el servidor)
    } catch (e) {
      if (!C.abierto) return;
      $('mcFeed').innerHTML = '<div>⚠️ Sin conexión… reintentando</div>';
      C.poll = setTimeout(consultar, 4000);
    }
  }
  function aplicar(d) {
    if (!C.abierto) return;
    C.off = (d.now || Date.now()) - Date.now();
    const prev = C.st;
    C.st = d;
    activas[C.sala] = d.activa ? d.estado : undefined;
    if (C.pendEst != null && d.activa && d.unido && d.estado === 'jugando') { const k = C.pendEst; C.pendEst = null; setTimeout(() => pedirPregunta(k), 0); }
    if (d.yo) {
      C.bloqHasta = {}; Object.keys(d.yo.bloq || {}).forEach(k => { C.bloqHasta[k] = Date.now() + d.yo.bloq[k]; });
      C.cofreHasta = d.yo.bloqCofre ? Date.now() + d.yo.bloqCofre : 0;
    }
    if (!d.activa || d.estado !== 'jugando') C.necesita = false;
    if (prev && prev.activa && d.activa && prev.estado !== d.estado) {
      if (d.estado === 'jugando') { snd('mission'); C.fb = null; }
      if (d.estado === 'fin') snd('levelup');
    }
    const firma = JSON.stringify(Object.assign({}, d, { now: 0 }));
    if (firma === C.firma) return;
    C.firma = firma;
    render();
  }
  function tick() {
    if (!C.abierto || !C.st) return;
    const el = $('mcTime');
    if (el && C.st.estado === 'jugando') { const r = C.st.finAt - ahoraS(); el.textContent = '⏱️ ' + mmss(r); el.classList.toggle('poco', r < 60000); }
    // se terminó la pausa o el aviso: vuelve a dibujar la pregunta
    if (C.fb && C.fb.hasta && Date.now() > C.fb.hasta) { C.fb = null; renderQ(true); }
    const pz = $('mcPausa');
    if (pz) { const r = (C.pausaHasta || 0) - Date.now(); if (r <= 0) renderQ(true); else pz.textContent = Math.ceil(r / 1000); }
    if (C.seguro && Date.now() > C.seguroT) { C.seguro = ''; C.firma = ''; render(); }
    const fz = $('mcFase'); if (fz) fz.textContent = mmss(Number(fz.dataset.fin) - ahoraS());
    if (C.rolHasta && C.rolHasta <= Date.now()) { C.rolHasta = 0; C.firma = ''; render(); }
    if (C.necesita && !C.pidiendo && Date.now() > (C.noPedir || 0) && C.st.estado === 'jugando') pedirPregunta(null);
    // lugares del tesoro que se desbloquean
    const vencidos = Object.keys(C.bloqHasta || {}).filter(k => C.bloqHasta[k] <= Date.now());
    if (vencidos.length) { vencidos.forEach(k => delete C.bloqHasta[k]); C.firma = ''; render(); }
    if (C.cofreHasta && C.cofreHasta <= Date.now()) { C.cofreHasta = 0; renderQ(true); }
  }

  function render() {
    if (!C.abierto || !C.st) return;
    if (isT() && C.vista === 'banco') { renderFeed(); return; }   // el banco solo se redibuja con sus botones (tiene formularios)
    if (isT()) renderProfe(); else renderEst();
    renderFeed();
  }
  function renderFeed() {
    const f = ((C.st && C.st.feed) || []).slice(-5).reverse();
    $('mcFeed').innerHTML = f.length ? f.map(x => '<div>' + esc(x.txt) + '</div>').join('') : '';
  }

  // ---- encabezado común ----
  function cabecera(st, extra) {
    const t = TIPOS[st.tipo] || {};
    return '<div class="mcHead">' +
      '<span class="mcPill">' + esc(st.icono || '') + ' ' + esc(st.asignatura || '') + '</span>' +
      (st.activa ? '<span class="mcPill">' + t.icono + ' ' + esc(t.nombre) + '</span><span class="mcPill">📚 ' + esc(st.tema || '') + '</span>' : '') +
      (extra || '') +
      (st.activa && st.estado === 'jugando' ? '<span class="mcTime" id="mcTime">⏱️ ' + mmss(st.finAt - ahoraS()) + '</span>' : '') + '</div>';
  }
  const reglas = tipo => tipo === 'nave'
    ? '🚀 <b>La Nave del Saber:</b> la nave del colegio está averiada y ustedes son la tripulación. Elijan una estación y respondan bien para <b>repararla</b>. Pero entre ustedes hay <b>saboteadores secretos</b> 😈 que también responden… y sabotean. Cada sabotaje muestra quiénes estaban ahí. Cualquiera puede llamar <b>una reunión de emergencia 🚨</b> para votar a quién expulsar (el expulsado sigue jugando como 👻 fantasma). Gana la tripulación si repara la nave o descubre a todos los saboteadores.'
    : tipo === 'espia'
    ? '🕵️ <b>El espía del grupo:</b> cada ronda tu grupo responde la <b>misma pregunta votando</b> (gana la alternativa más votada). En cada grupo hay un <b>espía secreto</b> que sabe la respuesta correcta y tratará de convencerlos de la equivocada. ¡Argumenten! Al final votan quién es el espía: si lo descubren, +3 para el grupo.'
    : tipo === 'tesoro'
    ? '🗺️ <b>Búsqueda del tesoro:</b> en la isla hay 6 lugares. Cada uno se libera con respuestas correctas y entrega una <b>letra</b>. ¡Repártanse los lugares! Si fallas en un lugar, se te bloquea 20 s: pídele a un compañero que lo intente. Con las 6 letras, armen la <b>palabra secreta</b> y abran el cofre 💰.'
    : '🏁 <b>Carrera de conocimiento:</b> se corre en la 🏟️ <b>pista del colegio</b> y tu equipo es un <b>animal</b> que corre por su carril. Cada respuesta correcta lo hace <b>avanzar</b>: mientras más compañeros respondan, ¡más rápido llega a la meta! 🚩';
  const reglaEquipo = '🤝 <b>Nadie se queda atrás:</b> para terminar, <b>cada integrante</b> debe acertar al menos una pregunta. ¡Ayúdense!';

  // ---- la carrera se ve en la PISTA DEL COLEGIO (pista_carrera.js): cada grupo es un animal en su carril ----
  function pistaHtml(st) {
    if (!window.PISTA) return pista(st, st.yo ? st.yo.grupo : '');
    return '<div style="text-align:center"><canvas id="mcPistaCv" width="640" height="390" style="width:100%;max-width:640px;border-radius:8px;border:3px solid #1f6f8b;background:#6fbf4f"></canvas></div>' +
      '<div class="mcChips" style="justify-content:center">' + st.grupos.map(g => '<span class="mcChip" style="border-color:' + g.color + (st.yo && st.yo.grupo === g.id ? ';outline:2px solid #ffd84a' : '') + '">' + g.emoji + ' ' + esc(g.nombre) + ' ' +
        (st.tipo === 'carrera' ? (g.avance || 0) + '/' + (g.meta || 0) : '') + (g.puesto ? ' · ' + (['🥇', '🥈', '🥉'][g.puesto - 1] || g.puesto + '.º') : '') + '</span>').join('') + '</div>' +
      '<div class="mcBtns" style="justify-content:center;margin-top:4px"><button class="mgBtn" data-a="irpista">🏟️ Ver la carrera en la pista del colegio</button></div>';
  }
  function carreraDe(st) {
    return { id: st.id, estado: st.estado, asignatura: st.asignatura, finAt: st.finAt, mio: st.yo ? st.yo.grupo : null, ranking: st.ranking,
      grupos: st.grupos.map(g => ({ id: g.id, nombre: g.nombre, emoji: g.emoji, color: g.color, prog: g.prog || 0, fin: g.fin, puesto: g.puesto })) };
  }
  function animarPista() {
    if (!C.abierto) return;
    const cv = $('mcPistaCv');
    if (cv && C.st && C.st.activa && window.PISTA) {
      const g = cv.getContext('2d');
      g.setTransform(0.5, 0, 0, 0.5, 0, 0); g.translate(-32, -48);   // la pista entera (1280 × 780 px) a la mitad
      try { PISTA.dibujar(g, carreraDe(C.st), { panel: true, ahora: ahoraS() }); } catch (e) { console.error(e); }
    }
    requestAnimationFrame(animarPista);
  }
  // ---- pista de carrera en barras (si no cargó pista_carrera.js) ----
  function pista(st, mio) {
    return st.grupos.map(g => {
      const pct = Math.round((g.prog || 0) * 100), left = Math.min(92, Math.max(6, pct));
      return '<div class="mcLane' + (g.id === mio ? ' mio' : '') + '"><span class="nm" style="color:' + g.color + '">' + g.emoji + ' ' + esc(g.nombre) + '</span>' +
        '<div class="mcTrack"><i class="fill" style="width:' + pct + '%;background:' + g.color + '"></i><span class="flag">' + (g.fin ? '🏆' : '🚩') + '</span>' +
        '<span class="run" style="left:' + left + '%">' + (g.fin ? '🎉' : g.emoji) + '</span></div>' +
        '<span class="cnt">' + (st.tipo === 'carrera' ? (g.avance || 0) + '/' + (g.meta || 0) : pct + '%') + (g.puesto ? ' · ' + g.puesto + '.º' : '') + '</span></div>';
    }).join('');
  }
  const chipsMiembros = (g, yo) => '<div class="mcChips">' + (g.miembros || []).map(m =>
    '<span class="mcChip' + (m.ok > 0 ? ' ok' : '') + (m.on ? '' : ' off') + (yo && m.nombre === yo ? ' yo' : '') + '">' + (m.ok > 0 ? '✔' : '⏳') + ' ' + esc(m.nombre) + (m.ok > 1 ? ' ×' + m.ok : '') + '</span>').join('') + '</div>';

  // =============================================================================================
  //  ESTUDIANTE
  // =============================================================================================
  function renderEst() {
    const st = C.st, top = $('mcTop'), main = $('mcMain');
    if (!st.activa && st.libre) { renderLibreForm(); return; }
    if (!st.activa) {
      top.innerHTML = cabecera(st) + '<div class="mgCard mcCenter"><div class="mcBig">' + (st.libreTodo === false ? '🔒' : '💤') + '</div><h4>La misión está apagada</h4><p>' + (st.libreTodo === false ? 'Tu profe cerró el modo libre. ' : '') + 'Tu profe la activará cuando sea el momento. 🤝</p></div>';
      $('mcQ').innerHTML = ''; main.innerHTML = ''; C.qKey = ''; return;
    }
    const yo = st.yo, g = yo && st.grupos.find(x => x.id === yo.grupo);
    const badge = g ? '<span class="mcPill" style="border-color:' + g.color + '">' + g.emoji + ' ' + esc(g.nombre) + '</span>' : '';
    main.innerHTML = '';
    if (!st.unido) {
      top.innerHTML = cabecera(st) + '<div class="mgCard"><h4>' + (st.esLibre ? '🔓 ¡' + esc((st.anfitrion || {}).nombre || 'Un compañero') + ' abrió una misión libre!' : '🤝 ¡Tu profe activó una misión colaborativa!') + '</h4><p>' + reglas(st.tipo) + '</p>' + (esJuego(st) ? '' : '<p>' + reglaEquipo + '</p>') +
        '<p>' + (st.modo === 'grupos' ? '🧩 Se juega <b>en grupos</b> que arma tu profe.' : '🏫 Se juega con <b>todo el curso</b> como un solo equipo.') + ' Ya hay <b>' + st.n + '</b> compañero' + (st.n === 1 ? '' : 's') + ' unido' + (st.n === 1 ? '' : 's') + '.</p>' +
        (st.estado === 'fin' ? '<p>⏹ Esta misión ya terminó.</p>' : '<div class="mcBtns"><button class="mgBtn go" data-a="unirse">🙋 ¡Unirme!</button></div>') + '</div>';
      $('mcQ').innerHTML = ''; C.qKey = ''; return;
    }
    if (st.estado === 'lobby') {
      const an = st.esLibre && st.anfitrion, mando = an && an.yo;
      top.innerHTML = cabecera(st, badge) + '<div class="mgCard mcCenter"><div class="mcBig">' + (mando ? '👑' : '⏳') + '</div><h4>' + (mando ? '¡Tú manejas esta misión! Comiénzala cuando estén todos' : '¡Estás dentro! Esperando a que ' + (an ? esc(an.nombre) : 'tu profe') + ' comience…') + '</h4>' +
        (mando ? '<p style="font-size:12px;color:#cdbcff">Se necesitan al menos ' + ({ nave: 4, espia: 3 }[st.tipo] || 2) + ' estudiantes. Avísales a tus compañeros que vengan al dispositivo 🤝 de esta sala.</p>' : '') +
        (st.modo === 'grupos' ? (g ? '<p>Tu grupo: <b style="color:' + g.color + '">' + g.emoji + ' ' + esc(g.nombre) + '</b></p>' + chipsMiembros(g, yo.nombre) : '<p>🧩 Tu profe está armando los grupos…</p>') : '<p>🏫 Juegan todos juntos: ¡' + st.n + ' compañeros unidos!</p>') +
        '</div>' + (st.tipo === 'carrera' && window.PISTA ? '<div class="mgCard">' + pistaHtml(st) + '</div>' : '') + '<div class="mgCard"><p>' + reglas(st.tipo) + '</p>' + (esJuego(st) ? '<p>🔒 Tu rol (secreto) aparecerá cuando comience la misión.</p>' : '<p>' + reglaEquipo + '</p>') + '</div>';
      $('mcQ').innerHTML = ''; C.qKey = '';
      main.innerHTML = '<div class="mcBtns">' + (mando ? '<button class="mgBtn go" data-a="lb-comenzar">▶️ Comenzar la misión (' + st.n + ')</button><button class="mgBtn warn" data-a="lb-terminar">⏹ Cerrar la misión</button>' : '') +
        '<button class="mgBtn warn" data-a="salir">Salir de la misión</button></div>';
      return;
    }
    if (st.estado === 'fin') { renderFinEst(st, g, yo); return; }
    if (st.tipo === 'nave' && st.nave) { renderNaveEst(st); return; }
    if (st.tipo === 'espia' && st.espia) { renderEspiaEst(st); return; }
    // ---- jugando ----
    let html = cabecera(st, badge);
    if (st.tipo === 'carrera') {
      html += '<div class="mgCard">' + pistaHtml(st) + (g ? '<div class="mcLbl">Tu equipo ✔ = ya aportó</div>' + chipsMiembros(g, yo.nombre) : '') + '</div>';
    } else {
      html += islaHtml(st, g, yo) + otrosEquipos(st, g);
    }
    top.innerHTML = html;
    renderQ(false);
  }

  function islaHtml(st, g, yo) {
    if (!g || !g.lugares) return '';
    const btns = g.lugares.map((l, i) => {
      const hecho = l.got >= l.need, bq = (C.bloqHasta || {})[i] > Date.now(), aqui = yo.pregunta && yo.pregunta.est === i;
      return '<button data-a="lugar" data-i="' + i + '" class="' + (hecho ? 'hecho' : '') + (aqui ? ' aqui' : '') + (bq ? ' bloq' : '') + '">' +
        (hecho ? '<span class="l">' + esc(l.letra) + '</span>' : '<span class="e">' + l.emoji + '</span>') +
        '<span class="n">' + esc(l.nombre) + '</span>' +
        (hecho ? '<span class="n">✅ liberado</span>' : '<span class="b"><i style="width:' + Math.round(100 * l.got / l.need) + '%"></i></span><span class="n">' + l.got + '/' + l.need + (bq ? ' · 🔒' : '') + '</span>') + '</button>';
    }).join('');
    return '<div class="mgCard"><div class="mcLbl">🏝️ La isla de ' + g.emoji + ' ' + esc(g.nombre) + ' · toca un lugar para responder</div><div class="mcIsla">' + btns + '</div>' +
      '<div class="mcLbl" style="margin-top:6px">Tu equipo ✔ = ya aportó</div>' + chipsMiembros(g, yo.nombre) + '</div>';
  }
  function otrosEquipos(st, g) {
    const otros = st.grupos.filter(x => !g || x.id !== g.id);
    if (!otros.length) return '';
    return '<div class="mgCard"><div class="mcLbl">Los otros equipos</div>' + otros.map(x =>
      '<div>' + x.emoji + ' <b style="color:' + x.color + '">' + esc(x.nombre) + '</b> · ' + (x.lugares ? x.lugares.filter(l => l.got >= l.need).length : 0) + '/6 lugares' + (x.fin ? ' · 💰 ¡abrió el cofre! (' + x.puesto + '.º)' : '') + '</div>').join('') + '</div>';
  }

  // ---- zona de la pregunta (solo se vuelve a dibujar si cambió, para no borrar lo que estás escribiendo) ----
  function renderQ(forzar) {
    const st = C.st; if (!st || isT()) return;
    const box = $('mcQ'); if (!box) return;
    const yo = st.yo; if (!yo || st.estado !== 'jugando') { box.innerHTML = ''; C.qKey = ''; return; }
    if (st.tipo === 'nave' && st.nave) return renderQNave(st, box, forzar);
    if (st.tipo === 'espia' && st.espia) return renderQEspia(st, box, forzar);
    const g = st.grupos.find(x => x.id === yo.grupo);
    const q = yo.pregunta;
    const enPausa = (C.pausaHasta || 0) > Date.now();
    let modo, key;
    if (!g) { modo = 'singrupo'; key = modo; }
    else if (g.fin) { modo = 'fin'; key = modo + g.puesto; }
    else if (st.tipo === 'carrera' && g.avance >= g.meta && yo.ok > 0) { modo = 'ayuda'; key = modo + JSON.stringify(g.esperando) + JSON.stringify(g.ayuda); }
    else if (st.tipo === 'tesoro' && g.listos) { modo = 'cofre'; key = modo + (yo.ok > 0) + (q ? q.id : '') + JSON.stringify(g.esperando) + (C.cofreHasta > Date.now()); }
    else { modo = 'preg'; key = modo + (q ? q.id + '|' + q.est : '-') + (st.tipo === 'carrera' && g.avance >= g.meta ? 'pend' : ''); }
    key += '|' + (C.fb ? C.fb.id : '') + '|' + enPausa;
    if (!forzar && key === C.qKey) return;
    C.qKey = key;
    const fb = C.fb ? '<div class="mcFb ' + (C.fb.ok ? 'ok' : 'mal') + '">' + C.fb.html + '</div>' : '';
    if (modo === 'singrupo') { box.innerHTML = '<div class="mgCard mcCenter"><p>🧩 Espera a que tu profe te ponga en un grupo…</p></div>'; return; }
    if (modo === 'fin') {
      box.innerHTML = fb + '<div class="mgCard mcCenter"><div class="mcBig">' + (st.tipo === 'tesoro' ? '💰' : '🏁') + '</div><h4>¡Tu equipo lo logró!' + (st.grupos.length > 1 ? ' Llegaron en el ' + g.puesto + '.º lugar.' : '') + '</h4><p>Esperen a que terminen los demás o a que el profe cierre la misión. ¡Bien hecho, equipo! 👏</p></div>';
      return;
    }
    if (modo === 'ayuda') {
      box.innerHTML = fb + '<div class="mgCard"><h4>🚩 ¡Llegaron a la meta!</h4><p>' + reglaEquipo + '</p>' +
        (g.esperando && g.esperando.length ? '<p>Falta que acierte: <b>' + g.esperando.map(esc).join(', ') + '</b>. ¡Acérquense y ayúdenle a pensar (sin soplarle la respuesta 😉)!</p>' : '<p>Cruzando la meta… 🏁</p>') +
        (g.ayuda || []).map(a => '<div class="mcQ" style="margin-top:6px"><small>La pregunta de ' + esc(a.nombre) + ':</small><div class="p">' + esc(a.p) + '</div>' +
          (a.ops ? '<div>' + a.ops.map((o, i) => '<div>' + 'ABCD'[i] + ') ' + esc(o) + '</div>').join('') + '</div>' : '') + '</div>').join('') + '</div>';
      return;
    }
    if (modo === 'cofre') {
      const trabado = C.cofreHasta > Date.now();
      const letras = g.lugares.map(l => '<span>' + esc(l.letra) + '</span>').join('');
      let h = fb + '<div class="mgCard mcCenter"><h4>💰 ¡Tienen las 6 letras! Ordénenlas para formar la palabra secreta</h4><div class="mcLetras">' + letras + '</div>';
      if (g.esperando && g.esperando.length) h += '<p>🔑 El cofre tiene una cerradura por integrante: falta que acierte <b>' + g.esperando.map(esc).join(', ') + '</b>.</p>';
      if (yo.ok < 1) {
        if (q && q.est === 'llave') h += '</div>' + preguntaHtml(q, enPausa, '🔑 Tu pregunta para la llave');
        else h += '<div class="mcBtns" style="justify-content:center"><button class="mgBtn go" data-a="llave">🔑 Conseguir mi llave</button></div></div>';
      } else {
        h += '<div class="mcEsc" style="max-width:360px;margin:8px auto 0"><input id="mcWord" type="text" maxlength="12" autocomplete="off" placeholder="Palabra secreta" value="' + esc(C.wordVal) + '"' + (trabado ? ' disabled' : '') + '>' +
          '<button class="mgBtn go" data-a="cofre"' + (trabado ? ' disabled' : '') + '>🗝️ Abrir</button></div>' + (trabado ? '<p>🔒 El cofre se trabó: conversen la palabra con su equipo…</p>' : '') + '</div>';
      }
      box.innerHTML = h;
      return;
    }
    // modo pregunta
    if (!q) {
      if (st.tipo === 'carrera') { box.innerHTML = fb + '<div class="mgCard"><p>Cargando tu pregunta… 📚</p></div>'; C.necesita = true; pedirPregunta(null); return; }
      box.innerHTML = fb + '<div class="mgCard mcCenter"><p>👆 <b>Elige un lugar de la isla</b> para responder. Conversen con su equipo: ¡repártanse los lugares!</p></div>';
      return;
    }
    const pend = st.tipo === 'carrera' && g.avance >= g.meta;
    const titulo = st.tipo === 'tesoro' ? (g.lugares[q.est] ? g.lugares[q.est].emoji + ' ' + g.lugares[q.est].nombre : '') : (pend ? '🚩 ¡Tu equipo te espera en la meta! Acierta esta para cruzar' : '🏁 Responde y haz avanzar a tu equipo');
    box.innerHTML = fb + preguntaHtml(q, enPausa, titulo);
    const inp = $('mcAns'); if (inp && !enPausa && matchMedia('(pointer:fine)').matches) setTimeout(() => inp.focus(), 30);
  }
  function preguntaHtml(q, enPausa, titulo) {
    const ctx = q.ctx ? '<details><summary>📖 Ver el texto de la pregunta</summary><div class="ctx">' + esc(q.ctx) + '</div></details>' : '';
    const imgs = (q.img || []).map(u => '<img src="' + esc(u) + '" alt="">').join('');
    const pausa = enPausa ? '<p style="margin:8px 0 0;font-weight:bold;color:#7a2d2d">⏳ Piensa con calma… <span id="mcPausa">' + Math.ceil((C.pausaHasta - Date.now()) / 1000) + '</span></p>' : '';
    const dis = enPausa || C.busy ? ' disabled' : '';
    const resp = q.ops
      ? '<div class="mcAlt">' + q.ops.map((o, i) => '<button data-a="alt" data-i="' + i + '"' + dis + '><b>' + 'ABCD'[i] + ')</b>' + esc(o) + '</button>').join('') + '</div>'
      : '<div class="mcEsc"><input id="mcAns" type="text" inputmode="decimal" maxlength="40" autocomplete="off" placeholder="Escribe tu respuesta"' + dis + '><button class="mgBtn go" data-a="resp"' + dis + '>▶</button></div>';
    return '<div class="mcQ"><div class="mcLbl" style="color:#8e44ad">' + esc(titulo || '') + '</div><div class="p">' + esc(q.p) + '</div>' + ctx + imgs + resp + pausa + '</div>';
  }

  function renderFinEst(st, g, yo) {
    if (esJuego(st)) {
      const mg = st.tipo === 'espia' ? miGrupoEspia(st) : null;
      $('mcTop').innerHTML = cabecera(st) + (st.tipo === 'nave' && st.nave ? finNave(st) : mg ? '<div class="mgCard mcCenter">' + finalEspiaHtml(mg, yo) +
        (yo && yo.premio ? (yo.premio.pos ? '<p style="color:#7dff9b;font-weight:bold">🎁 ' + esc(yo.premio.motivo) + '</p>' : '<p>La próxima vez, ¡vota en las rondas para ganar 📝!</p>') : '') + '</div>' : '') +
        (st.tipo === 'espia' && st.espia ? '<div class="mgCard"><div class="mcLbl">Todos los grupos</div>' + st.espia.grupos.map(x => '<div>' + x.emoji + ' <b style="color:' + x.color + '">' + esc(x.nombre) + '</b> · 🛡️ ' + x.ptsG + ' – 🕵️ ' + x.ptsE + (x.final ? ' · ' + (x.final.atrapado ? '🎉 descubrieron a ' : '🕵️ ganó ') + (x.final.espias || []).map(esc).join(' y ') : '') + '</div>').join('') + '</div>' : '');
      $('mcQ').innerHTML = ''; C.qKey = '';
      $('mcMain').innerHTML = '<div class="mcBtns">' + (st.tipo === 'nave' && window.NAVE ? '<button class="mgBtn" data-a="irnave">🚀 Ver la nave</button>' : '') + '<button class="mgBtn" data-a="cerrar">✖ Volver al colegio</button></div>';
      return;
    }
    const rk = (st.ranking || []).map(id => st.grupos.find(x => x.id === id)).filter(Boolean);
    const pr = yo && yo.premio;
    $('mcTop').innerHTML = cabecera(st) + '<div class="mgCard mcCenter"><div class="mcBig">' + (g && g.fin ? '🏆' : '⏰') + '</div><h4>' + (g && g.fin ? '¡Misión cumplida, ' + esc(g.nombre) + '!' : '¡Se terminó la misión!') + '</h4>' +
      '<p>Acertaste <b>' + (yo ? yo.ok : 0) + '</b> pregunta' + (yo && yo.ok === 1 ? '' : 's') + ' para tu equipo.</p>' +
      (pr && pr.pos ? '<p style="color:#7dff9b;font-weight:bold">🎁 ' + esc(pr.motivo) + '</p>' : '<p>La próxima vez, ¡aporta al menos una respuesta para ganar 📝!</p>') + '</div>' +
      (rk.length > 1 ? '<div class="mgCard"><div class="mcRank">' + rk.map((x, i) => '<div style="--c:' + x.color + '"><span class="pz">' + (['🥇', '🥈', '🥉'][i] || (i + 1) + '.º') + '</span>' + x.emoji + ' ' + esc(x.nombre) + '<span class="pr">' + (x.fin ? '✅ terminó' : Math.round(x.prog * 100) + '%') + '</span></div>').join('') + '</div></div>' : '');
    $('mcQ').innerHTML = ''; C.qKey = '';
    $('mcMain').innerHTML = '<div class="mcBtns">' + (st.tipo === 'carrera' && window.PISTA ? '<button class="mgBtn" data-a="irpista">🏟️ Ver la pista</button>' : '') + '<button class="mgBtn" data-a="cerrar">✖ Volver al colegio</button></div>';
  }


  // =============================================================================================
  //  🚀 LA NAVE DEL SABER y 🕵️ EL ESPÍA DEL GRUPO (roles secretos)
  // =============================================================================================
  const esJuego = st => st && (st.tipo === 'nave' || st.tipo === 'espia');
  // el rol se ve solo al tocarlo (para que el compañero de al lado no lo vea) y se oculta solo a los 6 s
  function rolWidget(html) {
    const visible = (C.rolHasta || 0) > Date.now();
    return '<div class="mgCard" style="border-style:dashed">' + (visible
      ? html + '<div class="mcBtns"><button class="mgBtn" data-a="ocultarrol">🙈 Ocultar</button></div>'
      : '<div class="mcBtns" style="justify-content:center;margin:0"><button class="mgBtn" data-a="verrol">🔒 Ver mi rol en secreto (¡que nadie mire!)</button></div>') + '</div>';
  }
  const faseTxt = (fin, txt) => fin ? '<span class="mcPill" style="background:#5a2d0c;border-color:#ffb347">' + txt + ' <b id="mcFase" data-fin="' + fin + '">' + mmss(fin - ahoraS()) + '</b></span>' : '';

  // ---------------- 🚀 NAVE · estudiante ----------------
  function naveEstaciones(st, clic) {
    const n = st.nave, yo = st.yo && st.yo.nave, alarma = n.alarma && ahoraS() - n.alarma.t < 8000 ? n.alarma.est : -1;
    return '<div class="mcNave">' + n.est.map((e, i) => {
      const listo = e.got >= e.need, aqui = yo && yo.lugar === i;
      return '<button ' + (clic ? 'data-a="estacion" data-i="' + i + '"' : 'disabled') + ' class="' + (listo ? 'hecho' : '') + (aqui ? ' aqui' : '') + (alarma === i ? ' alarma' : '') + '">' +
        '<span class="e">' + (listo ? '✅' : e.emoji) + '</span><span class="n">' + esc(e.nombre) + '</span>' +
        '<span class="b"><i style="width:' + Math.round(100 * Math.min(1, e.got / (e.need || 1))) + '%"></i></span><span class="n">' + e.got + '/' + e.need + '</span>' +
        (e.gente && e.gente.length ? '<span class="g">' + e.gente.slice(0, 4).map(p => (p.f ? '👻' : '🧑‍🚀') + esc(p.n.split(' ')[0])).join(' ') + (e.gente.length > 4 ? ' +' + (e.gente.length - 4) : '') + '</span>' : '<span class="g">—</span>') + '</button>';
    }).join('') + '</div>';
  }
  function naveBarra(st) {
    const n = st.nave, pct = Math.round(n.rep * 100);
    return '<div class="mcLbl">🛠️ Reparación de la nave: ' + pct + '% · 😈 Saboteadores: ' + n.k + ' · 💥 Sabotajes: ' + n.sabotajes + '</div>' +
      '<div class="mcTrack" style="height:16px;margin:4px 0 8px"><i class="fill" style="width:' + pct + '%;background:#2ecc71;opacity:.8"></i></div>';
  }
  function renderNaveEst(st) {
    const n = st.nave, yo = st.yo.nave || {};
    let h = cabecera(st, faseTxt(n.reunion && n.reunion.fin, '🚨 Reunión'));
    if (n.reunion) h += '<div class="mgCard" style="border-color:#e67e22;background:#4a2a0a"><h4>🚨 ¡REUNIÓN DE EMERGENCIA! Convocó ' + esc(n.reunion.por) + '</h4><p>Conversen en voz alta: ¿quién estaba en la estación saboteada? ¿qué pistas tienen? Luego voten abajo. Votaron <b>' + n.reunion.votaron + '/' + n.reunion.vivos + '</b>.</p></div>';
    const enNave = window.NAVE && NAVE.esNave(cur);
    if (!enNave && !n.reunion) h += '<div class="mgCard" style="border-color:#4fd1ff;background:#0f2a44"><h4>🚀 ¡La misión es en la NAVE del colegio!</h4><p>Recorre sus cuartos y usa las consolas para reparar.</p>' +
      (window.NAVE ? '<div class="mcBtns"><button class="mgBtn go" data-a="irnave">🚀 Ir a la nave</button></div>' : '') + '</div>';
    else if (enNave && !n.reunion) h += '<div class="mgCard" style="padding:6px 10px"><p style="margin:0">📍 Estás en <b>' + esc((NAVE.CUARTOS[cur] || {}).nombre || '') + '</b>. ' +
      (yo.enEstacion >= 0 ? 'Usa la consola de este cuarto para reparar ' + n.est[yo.enEstacion].emoji + '.' : 'Camina a un cuarto con consola para reparar.') + ' Cierra este panel (✖) para moverte.</p></div>';
    if (yo.traje) h += '<div class="mgCard" style="padding:6px 10px"><p style="margin:0">🧑‍🚀 Tu traje de astronauta: <span style="display:inline-block;width:14px;height:14px;border-radius:3px;vertical-align:middle;border:2px solid #fff;background:' + yo.traje + '"></span>' +
      (st.modo === 'grupos' && st.yo.grupo ? ' · ' + esc((st.grupos.find(g => g.id === st.yo.grupo) || {}).nombre || '') : '') + '</p>' + equiposHtml(n) + '</div>';
    h += '<div class="mgCard">' + naveBarra(st) + naveEstaciones(st, false) +
      '<div class="mcBtns" style="justify-content:center">' + (!n.reunion && !yo.fantasma && !yo.usada ? '<button class="mgBtn warn" data-a="reunion">🚨 Llamar reunión de emergencia</button>' : '') +
      (window.NAVE ? '<button class="mgBtn" data-a="irnave">🚀 Ver la nave del colegio</button>' : '') + '</div></div>';
    let secreto;
    if (yo.fantasma) secreto = '<h4>👻 Eres un FANTASMA' + (yo.rol === 'saboteador' ? ' (eras saboteador)' : '') + '</h4><p>Te expulsaron, pero sigues jugando: tus respuestas correctas reparan a media fuerza. ¡Ayuda a tu equipo!</p>';
    else if (yo.rol === 'saboteador') {
      const cd = Math.ceil((yo.cd || 0) / 1000);
      secreto = '<h4>😈 Eres SABOTEADOR</h4>' + (yo.companeros && yo.companeros.length ? '<p>Tu compañero saboteador: <b>' + yo.companeros.map(esc).join(', ') + '</b></p>' : '') +
        '<p>Responde bien para conseguir cargas ⚡ y sabotea la estación donde estás. ¡Que no te descubran!</p>' +
        '<p>⚡ Cargas: <b>' + (yo.cargas || 0) + '/3</b>' + (cd > 0 ? ' · espera ' + cd + ' s' : '') + '</p>' +
        '<div class="mcBtns"><button class="mgBtn warn" data-a="sabotear"' + (!yo.cargas || cd > 0 || yo.lugar == null || n.reunion || !n.est[yo.lugar].got ? ' disabled' : '') + '>💥 Sabotear ' + (yo.lugar != null ? esc(n.est[yo.lugar].nombre) : '(elige una estación)') + '</button></div>' +
        (yo.lugar != null && !n.est[yo.lugar].got ? '<p style="font-size:12px;color:#cdbcff">Esta estación no tiene reparaciones que quitar: ve a una que tus compañeros estén reparando.</p>' : '');
    } else secreto = '<h4>🧑‍🚀 Eres TRIPULANTE</h4><p>Repara la nave respondiendo bien y descubre a los saboteadores. Cada 3 aciertos recibes una pista secreta.</p>';
    if (!yo.fantasma && yo.rol !== 'saboteador') secreto += '<div class="mcLbl">📜 Tus pistas</div>' + (yo.pistas && yo.pistas.length ? yo.pistas.map(p => '<div style="font-size:13px">' + esc(p) + '</div>').join('') : '<div style="font-size:12px;color:#cdbcff">Aún no tienes pistas: ¡sigue acertando!</div>');
    h += rolWidget(secreto);
    $('mcTop').innerHTML = h;
    renderQ(false);
  }
  function renderQNave(st, box, forzar) {
    const n = st.nave, yo = st.yo, ny = yo.nave || {}, q = yo.pregunta, enPausa = (C.pausaHasta || 0) > Date.now();
    let key;
    if (n.reunion) key = 'reu' + n.reunion.fin + '|' + ny.voto + '|' + n.reunion.votaron + '|' + ny.fantasma;
    else if (!q) key = 'est' + ny.lugar + '|' + ny.cuarto;
    else key = 'preg' + q.id + '|' + q.est;
    key += '|' + (C.fb ? C.fb.id : '') + '|' + enPausa;
    if (!forzar && key === C.qKey) return;
    C.qKey = key;
    const fb = C.fb ? '<div class="mcFb ' + (C.fb.ok ? 'ok' : 'mal') + '">' + C.fb.html + '</div>' : '';
    if (n.reunion) {
      const vivos = n.jugadores.filter(x => !x.fantasma);
      box.innerHTML = fb + '<div class="mgCard"><h4>🗳️ ¿A quién expulsamos?</h4>' + (ny.fantasma ? '<p>👻 Los fantasmas no votan, pero pueden opinar en voz alta.</p>' :
        '<div class="mcChips">' + vivos.map(x => '<button class="mcChip' + (ny.voto === x.pid ? ' sel' : '') + '" data-a="votarnave" data-pid="' + esc(x.pid) + '">' + esc(x.nombre) + '</button>').join('') + '</div>' +
        '<div class="mcBtns"><button class="mgBtn' + (ny.voto === 'saltar' ? ' go' : '') + '" data-a="votarnave" data-pid="saltar">⏭️ Saltar voto (no estoy seguro)</button></div>' +
        (ny.voto ? '<p style="font-size:12px;color:#7dff9b">✔ Votaste. Puedes cambiar tu voto hasta que todos voten.</p>' : '')) + '</div>';
      return;
    }
    if (!q) { box.innerHTML = fb + '<div class="mgCard mcCenter"><p>🚶 <b>Camina a un cuarto de la nave y pulsa ESPACIO en su consola</b> para repararla. Fíjate quién está en cada cuarto… y usa las 📹 cámaras de Seguridad.</p></div>'; return; }
    const e = n.est[q.est] || {};
    box.innerHTML = fb + preguntaHtml(q, enPausa, (e.emoji || '') + ' ' + (e.nombre || '') + (ny.fantasma ? ' · 👻 reparas a media fuerza' : ''));
    const inp = $('mcAns'); if (inp && !enPausa && matchMedia('(pointer:fine)').matches) setTimeout(() => inp.focus(), 30);
  }
  // reparaciones por equipo (cuando se juega con equipos por color)
  function equiposHtml(n) {
    if (!n || !n.equipos) return '';
    return '<div style="font-size:12px;margin-top:4px">🛠️ Reparaciones por equipo: ' + n.equipos.map((e, i) => (i === 0 && e.reparo ? '🏅' : '') + '<span style="display:inline-block;width:10px;height:10px;border-radius:2px;border:1px solid #fff;background:' + e.color + '"></span> ' + esc(e.nombre.replace('Equipo ', '')) + ' ' + e.reparo).join(' · ') + '</div>';
  }
  function finNave(st) {
    const n = st.nave, yo = st.yo || {}, ny = yo.nave || {}, gana = n.ganador === 'tripulacion', pr = yo.premio;
    const sabs = n.jugadores.filter(x => x.rol === 'saboteador');
    const miEquipo = ny.rol === 'saboteador' ? n.ganador === 'saboteadores' : gana;
    return '<div class="mgCard mcCenter"><div class="mcBig">' + (!n.ganador ? '⏹🚀' : gana ? '🎉🚀' : '😈💥') + '</div><h4>' + (!n.ganador ? 'Misión terminada' : gana ? '¡GANÓ LA TRIPULACIÓN!' : '¡GANARON LOS SABOTEADORES!') + '</h4><p>' + esc(n.motivo || '') + '</p>' +
      (ny.rol ? '<p>Tú eras <b>' + (ny.rol === 'saboteador' ? '😈 saboteador' : '🧑‍🚀 tripulante') + '</b>' + (st.yo && n.ganador ? ' · ' + (miEquipo ? '¡tu equipo ganó! 🎉' : 'tu equipo perdió esta vez') : '') + '</p>' : '') +
      '<p>Los saboteadores eran: <b>' + sabs.map(x => esc(x.nombre) + ' (' + (x.sab || 0) + ' sabotajes)').join(', ') + '</b></p>' + equiposHtml(n) +
      (pr ? (pr.pos ? '<p style="color:#7dff9b;font-weight:bold">🎁 ' + esc(pr.motivo) + '</p>' : '<p>La próxima vez, ¡aporta al menos una respuesta para ganar 📝!</p>') : '') + '</div>';
  }

  // ---------------- 🕵️ ESPÍA · estudiante ----------------
  function miGrupoEspia(st) { const yo = st.yo; return yo && st.espia && st.espia.grupos.find(g => g.id === yo.grupo); }
  function renderEspiaEst(st) {
    const g = miGrupoEspia(st), ye = (st.yo && st.yo.espia) || {};
    let h = cabecera(st, g ? '<span class="mcPill" style="border-color:' + g.color + '">' + g.emoji + ' ' + esc(g.nombre) + '</span>' : '');
    if (g) {
      h += '<div class="mgCard"><div class="mcHead"><span class="mcPill">🕵️ Ronda ' + (g.fase === 'acusar' || g.fase === 'fin' ? 'final' : g.ronda + '/' + g.rondas) + '</span>' +
        '<span class="mcPill" style="border-color:#2ecc71">🛡️ Grupo ' + g.ptsG + '</span><span class="mcPill" style="border-color:#e74c3c">🕵️ Espía ' + g.ptsE + '</span>' +
        (g.fase === 'votar' ? faseTxt(g.faseFin, '🗳️') : g.fase === 'acusar' ? faseTxt(g.faseFin, '🔎') : '') + '</div>' +
        '<p style="font-size:12px;color:#cdbcff;margin:6px 0 0">' + (g.fase === 'acusar' ? 'Última votación: ¿quién es el espía? Si lo descubren, +3 para el grupo.' : 'Conversen en su grupo y voten la alternativa. Gana la más votada. Acierto = punto para el grupo · error = punto para el espía.') + '</p></div>';
    }
    let secreto;
    if (ye.rol === 'espia') {
      secreto = '<h4>🕵️ Eres el ESPÍA</h4>' + (ye.companeros && ye.companeros.length ? '<p>El otro espía: <b>' + ye.companeros.map(esc).join(', ') + '</b></p>' : '') +
        (g && g.q && ye.correcta != null ? '<p style="background:#1e6b45;border-radius:4px;padding:6px">La correcta es: <b>' + 'ABCD'[ye.correcta] + ') ' + esc(g.q.ops[ye.correcta]) + '</b></p>' : '') +
        '<p>Convence a tu grupo de elegir OTRA alternativa… sin que te descubran. 🤫</p>';
    } else secreto = '<h4>🧑‍💼 Eres AGENTE</h4><p>Piensa bien cada pregunta y explica por qué. Alguien de tu grupo es el espía y va a intentar confundirlos: ¡descúbranlo!</p>';
    h += rolWidget(secreto);
    const otros = (st.espia.grupos || []).filter(x => !g || x.id !== g.id);
    if (otros.length) h += '<div class="mgCard"><div class="mcLbl">Los otros grupos</div>' + otros.map(x => '<div>' + x.emoji + ' <b style="color:' + x.color + '">' + esc(x.nombre) + '</b> · ' + (x.fin ? 'terminó' : 'ronda ' + x.ronda + '/' + x.rondas) + ' · 🛡️ ' + x.ptsG + ' – 🕵️ ' + x.ptsE + '</div>').join('') + '</div>';
    $('mcTop').innerHTML = h;
    renderQ(false);
  }
  function renderQEspia(st, box, forzar) {
    const g = miGrupoEspia(st);
    if (!g) { if (C.qKey !== 'singrupo') { C.qKey = 'singrupo'; box.innerHTML = '<div class="mgCard mcCenter"><p>🧩 Espera a que tu profe te ponga en un grupo…</p></div>'; } return; }
    const key = g.fase + '|' + g.ronda + '|' + g.yoVoto + '|' + (g.votaron || []).length + '|' + g.yoAcuso + '|' + g.acusaron + '|' + (C.fb ? C.fb.id : '');
    if (!forzar && key === C.qKey) return;
    C.qKey = key;
    const fb = C.fb ? '<div class="mcFb ' + (C.fb.ok ? 'ok' : 'mal') + '">' + C.fb.html + '</div>' : '';
    if (g.fase === 'votar' && g.q) {
      const q = g.q;
      box.innerHTML = fb + '<div class="mcQ"><div class="mcLbl" style="color:#8e44ad">🗳️ Pregunta del grupo · ronda ' + g.ronda + '/' + g.rondas + '</div><div class="p">' + esc(q.p) + '</div>' +
        (q.ctx ? '<details><summary>📖 Ver el texto de la pregunta</summary><div class="ctx">' + esc(q.ctx) + '</div></details>' : '') + (q.img || []).map(u => '<img src="' + esc(u) + '" alt="">').join('') +
        '<div class="mcAlt">' + q.ops.map((o, i) => '<button data-a="espvoto" data-i="' + i + '"' + (g.yoVoto === i ? ' style="background:#ffe9a8;border-color:#e67e22"' : '') + '><b>' + 'ABCD'[i] + ')</b>' + esc(o) + (g.yoVoto === i ? ' ✔' : '') + '</button>').join('') + '</div>' +
        '<p style="font-size:12px;margin:8px 0 0">Votaron (' + (g.votaron || []).length + '/' + g.n + '): ' + ((g.votaron || []).map(esc).join(', ') || '—') + (g.yoVoto != null ? ' · puedes cambiar tu voto' : '') + '</p></div>';
      return;
    }
    if (g.fase === 'revelar' && g.revelado) {
      const r = g.revelado;
      box.innerHTML = '<div class="mgCard"><h4>' + (r.ok ? '✅ ¡El grupo acertó! +1 para el grupo' : r.empate ? '🤝 Empate: nadie suma… ¡ni el espía!' : '❌ El grupo se equivocó: +1 para el espía 🕵️') + '</h4>' +
        '<div style="font-weight:bold;margin-bottom:6px">' + esc(r.p) + '</div>' +
        r.ops.map((o, i) => '<div style="padding:4px 6px;border-radius:4px;margin:2px 0;' + (i === r.correcta ? 'background:#1e6b45' : i === r.opcion ? 'background:#7a2d2d' : '') + '">' + 'ABCD'[i] + ') ' + esc(o) + (i === r.correcta ? ' ✔' : '') +
          ' <small style="color:#ffeaa7">' + (r.porOpcion[i].length ? '← ' + r.porOpcion[i].map(esc).join(', ') : '') + '</small></div>').join('') +
        (r.exp ? '<p style="font-size:12px;margin-top:6px">💡 ' + esc(r.exp) + '</p>' : '') + '<p style="font-size:12px;color:#cdbcff">👀 Fíjense quién votó qué… ¿quién empujaba la equivocada?</p></div>';
      return;
    }
    if (g.fase === 'acusar') {
      box.innerHTML = fb + '<div class="mgCard"><h4>🔎 ¿Quién es el espía de ' + g.emoji + ' ' + esc(g.nombre) + '?</h4><p>Conversen y voten. Acusaron ' + (g.acusaron || 0) + '/' + g.n + '.</p><div class="mcChips">' +
        (g.candidatos || []).map(x => '<button class="mcChip' + (g.yoAcuso === x.pid ? ' sel' : '') + '" data-a="acusar" data-pid="' + esc(x.pid) + '">' + esc(x.nombre) + '</button>').join('') + '</div>' +
        (g.yoAcuso ? '<p style="font-size:12px;color:#7dff9b">✔ Votaste. Puedes cambiarlo hasta que todos voten.</p>' : '') + '</div>';
      return;
    }
    if (g.fase === 'fin' && g.final) { box.innerHTML = '<div class="mgCard mcCenter">' + finalEspiaHtml(g, st.yo) + '<p>Esperen a que terminen los otros grupos…</p></div>'; return; }
    box.innerHTML = '';
  }
  function finalEspiaHtml(g, yo) {
    const f = g.final || {}, ye = (yo && yo.espia) || {};
    const gana = f.gana === 'grupo';
    return '<div class="mcBig">' + (f.atrapado ? '🎉🔎' : '🕵️') + '</div><h4>' + g.emoji + ' ' + esc(g.nombre) + ': ' + (f.atrapado ? '¡descubrieron al espía!' : 'el espía no fue descubierto') + '</h4>' +
      '<p>El espía era: <b>' + (f.espias || []).map(esc).join(' y ') + '</b>' + (f.acusado && !f.atrapado ? ' (acusaron a ' + esc(f.acusado) + ')' : '') + '</p>' +
      '<p>🛡️ Grupo ' + g.ptsG + ' – 🕵️ Espía ' + g.ptsE + ' · <b>' + (gana ? '¡ganó el grupo!' : '¡ganó el espía!') + '</b>' +
      (ye.rol ? ' · ' + ((ye.rol === 'espia') !== gana ? 'tú ganaste 🎉' : 'esta vez perdiste') : '') + '</p>';
  }

  // ---------------- profesor ----------------
  function profeNave(st) {
    const n = st.nave; if (!n) return '';
    let h = '<div class="mgCard">' + naveBarra(st) + naveEstaciones(st, false) + equiposHtml(n) + '</div>';
    if (n.reunion) h += '<div class="mgCard" style="border-color:#e67e22"><h4>🚨 Reunión en curso (convocó ' + esc(n.reunion.por) + ')</h4><p>Votaron ' + n.reunion.votaron + '/' + n.reunion.vivos + (n.reunion.quienes && n.reunion.quienes.length ? ': ' + n.reunion.quienes.map(esc).join(', ') : '') + '</p></div>';
    if (n.alarma) h += '<div class="mgCard" style="border-color:#e74c3c"><p>⚠️ Último sabotaje en ' + esc(n.est[n.alarma.est].nombre) + ' · estuvieron: ' + (n.alarma.testigos || []).map(esc).join(', ') + '</p></div>';
    h += '<div class="mgCard"><div class="mcLbl">Tripulación ' + (C.verRoles ? '(😈 = saboteador)' : '(roles ocultos: tócalos con «👁️ Mostrar roles» si nadie mira tu pantalla)') + '</div><div class="mcChips">' +
      n.jugadores.map(x => '<span class="mcChip' + (x.on ? '' : ' off') + '"><span style="display:inline-block;width:10px;height:10px;border-radius:2px;border:1px solid #333;background:' + (x.traje || '#ecf0f1') + '"></span>' + (x.fantasma ? '👻' : '') + (C.verRoles ? (x.rol === 'saboteador' ? '😈' : '🧑‍🚀') : '') + esc(x.nombre) +
        (C.verRoles ? ' · 🛠️' + (x.reparo || 0) + (x.rol === 'saboteador' ? ' 💥' + (x.sab || 0) : '') : '') + (x.era ? ' (' + (x.era === 'saboteador' ? 'era 😈' : 'era 🧑‍🚀') + ')' : '') + '</span>').join('') + '</div></div>';
    return h;
  }
  function profeEspia(st) {
    if (!st.espia) return '';
    return '<div class="mcGrid">' + st.espia.grupos.map(g => {
      let h = '<div class="mcG" style="--c:' + g.color + '"><h5>' + g.emoji + ' ' + esc(g.nombre) + '</h5>' +
        '<div style="font-size:12px">' + (g.fase === 'acusar' ? '🔎 Acusación (' + (g.acusaron || 0) + '/' + g.n + ')' : g.fase === 'fin' ? '✅ Terminó' : 'Ronda ' + g.ronda + '/' + g.rondas + ' · ' + (g.fase === 'votar' ? 'votando (' + (g.votaron || []).length + '/' + g.n + ')' : 'mostrando resultado')) + '</div>' +
        '<div style="font-size:13px;font-weight:bold">🛡️ ' + g.ptsG + ' – 🕵️ ' + g.ptsE + '</div>';
      if (g.q) h += '<div style="font-size:12px;margin-top:4px">❓ ' + esc(g.q.p) + (C.verRoles && g.q.correcta != null ? '<br><b style="color:#7dff9b">✔ ' + 'ABCD'[g.q.correcta] + ') ' + esc(g.q.ops[g.q.correcta]) + '</b>' : '') + '</div>';
      if (g.final) h += '<div style="font-size:12px;margin-top:4px">' + (g.final.atrapado ? '🎉 descubrieron' : '🕵️ no descubrieron') + ' a ' + (g.final.espias || []).map(esc).join(' y ') + '</div>';
      h += '<div class="mcChips">' + (g.miembros || []).map(m => {
        const v = (g.votos || []).find(x => x.nombre === m.nombre);
        return '<span class="mcChip' + (m.on ? '' : ' off') + '">' + (C.verRoles && m.rol === 'espia' ? '🕵️' : '') + esc(m.nombre) + (C.verRoles && v && v.v != null ? ' → ' + 'ABCD'[v.v] : '') + '</span>';
      }).join('') + '</div></div>';
      return h;
    }).join('') + '</div>';
  }
  function finJuegoProfe(st) {
    const pr = (st.premios || []).slice().sort((a, b) => b.pos - a.pos);
    let h = '';
    if (st.tipo === 'nave' && st.nave) h += '<div class="mgCard">' + finNave(Object.assign({}, st, { yo: null })) + '</div>' + profeNave(Object.assign({}, st));
    if (st.tipo === 'espia' && st.espia) h += '<div class="mgCard"><h4>🕵️ Resultados</h4>' + st.espia.grupos.map(g => '<div class="mcCenter" style="border-bottom:1px dashed #4b3b8f;padding:6px 0">' + finalEspiaHtml(g, null) + '</div>').join('') + '</div>';
    return h + '<div class="mgCard"><h4>🎁 Premios entregados</h4><table class="mcTbl">' + pr.map(x => '<tr><td>' + esc(x.nombre) + '</td><td>' + (x.pos ? '+' + x.pos + ' 📝' + (x.diam ? ' +1 💎' : '') : '—') + '</td><td style="color:#cdbcff">' + esc(x.motivo) + '</td></tr>').join('') + '</table></div>';
  }
  async function accionJuego(url, body, okMsg) {
    const d = await accionEst(url, body);
    if (!d) return;
    if (d.resultado && d.resultado.msg) { C.fb = { id: Date.now(), ok: true, html: esc(d.resultado.msg), hasta: Date.now() + 4000 }; }
    if (okMsg) toast(okMsg);
    C.firma = ''; aplicar(d); renderQ(true);
  }

  // ---- acciones del estudiante ----
  async function accionEst(url, body) {
    if (C.busy) return null;
    C.busy = true;
    try { const d = await api(url, Object.assign({ sala: C.sala }, body || {})); C.busy = false; return d; }
    catch (e) { C.busy = false; toast('⚠️ ' + e.message); C.qKey = ''; render(); return null; }
  }
  async function pedirPregunta(est) {
    if (C.pidiendo || Date.now() < (C.noPedir || 0)) return;
    C.pidiendo = true;
    const d = await accionEst('/api/colab/pregunta', { est });
    C.pidiendo = false;
    if (d) { C.necesita = false; aplicar(d); renderQ(true); }
    else C.noPedir = Date.now() + 4000;            // si falló, espera antes de volver a pedir (sin bucles)
  }
  async function responder(r) {
    const st = C.st; if (!st || !st.yo || !st.yo.pregunta) return;
    if (typeof r === 'string' && !r.trim()) { toast('✍️ Escribe tu respuesta'); return; }
    document.querySelectorAll('#mcQ button, #mcQ input').forEach(b => { b.disabled = true; });
    const d = await accionEst('/api/colab/responder', { r });
    if (!d) return;
    const res = d.resultado;
    if (res) {
      if (res.ya) { C.fb = { id: Date.now(), ok: false, html: esc(res.msg), hasta: Date.now() + 3500 }; snd('blip'); }
      else if (res.ok && res.msg) {
        snd('correct');
        C.fb = { id: Date.now(), ok: true, html: esc(res.msg) + (res.pista ? '<small>📜 ¡Nueva pista secreta! ' + esc(res.pista) + ' (queda guardada en «Ver mi rol»)</small>' : ''), hasta: Date.now() + (res.pista ? 7000 : 2500) };
        if (res.pista) { C.rolHasta = 0; snd('pickup'); }
      }
      else if (res.ok) {
        snd('correct');
        C.fb = { id: Date.now(), ok: true, html: '✅ ¡Correcto! ' + (st.tipo === 'carrera' ? '+1 para tu equipo 🏃' : res.letra ? '¡Liberaste el lugar y encontraron la letra «' + esc(res.letra) + '»! 🔤' : '¡Bien! Sigue así 💪'), hasta: Date.now() + 2500 };
      } else {
        snd('wrong');
        C.fb = { id: Date.now(), ok: false, html: '❌ No era esa. La respuesta correcta: <u>' + esc(res.sol) + '</u>' + (res.exp ? '<small>' + esc(res.exp) + '</small>' : '') +
          (res.bloq ? '<small>🔒 Este lugar se te bloquea 20 s: ¡pídele a un compañero que lo intente o ve a otro lugar!</small>' : ''), hasta: Date.now() + 6000 };
        if (d.yo && d.yo.pausa) C.pausaHasta = Date.now() + d.yo.pausa;
      }
    }
    aplicar(d); renderQ(true);
  }
  async function abrirCofre() {
    const w = ($('mcWord') || {}).value || '';
    if (!w.trim()) { toast('✍️ Escriban la palabra secreta'); return; }
    const d = await accionEst('/api/colab/cofre', { palabra: w });
    if (!d) return;
    const res = d.resultado;
    if (res) { C.fb = { id: Date.now(), ok: res.ok, html: esc(res.msg), hasta: Date.now() + (res.ok ? 5000 : 4000) }; snd(res.ok ? 'levelup' : 'wrong'); if (res.ok) C.wordVal = ''; }
    aplicar(d); renderQ(true);
  }

  // =============================================================================================
  //  🔓 MODO LIBRE · el estudiante abre su propia misión
  // =============================================================================================
  async function cargarTemasLibre() {
    if (C.ltemas && C.ltemas.sala === C.sala) return;
    try { C.ltemas = Object.assign(await api('/api/colab/libre/temas?sala=' + C.sala), { sala: C.sala }); }
    catch (e) { C.ltemas = { sala: C.sala, temas: [], corregibles: 0 }; }
  }
  function renderLibreForm() {
    const st = C.st, top = $('mcTop'), main = $('mcMain');
    $('mcQ').innerHTML = ''; C.qKey = ''; main.innerHTML = '';
    if (!C.lconf) C.lconf = { tipo: 'carrera', tema: 'L:todos', minutos: 10 };
    if (!C.ltemas || C.ltemas.sala !== C.sala) { top.innerHTML = cabecera(st) + '<div class="mgCard"><p>Cargando temas… 📚</p></div>'; cargarTemasLibre().then(() => { if (C.abierto) render(); }); return; }
    const t = C.ltemas, cf = C.lconf;
    const grupo = (campo, opciones) => '<div class="mcOpt">' + opciones.map(([v, txt, sub]) => '<button data-a="lb-f" data-f="' + campo + '" data-v="' + v + '" class="' + (String(cf[campo]) === String(v) ? 'sel' : '') + '">' + txt + (sub ? '<small>' + sub + '</small>' : '') + '</button>').join('') + '</div>';
    const op = (v, txt) => '<option value="' + esc(v) + '"' + (cf.tema === v ? ' selected' : '') + '>' + txt + '</option>';
    top.innerHTML = cabecera(st) + '<div class="mgCard"><h4>🔓 Modo libre: ¡abre una misión con tus compañeros!</h4>' +
      '<p>No necesitas al profe: elige la misión, ábrela y pide a tus compañeros que vengan a este dispositivo 🤝 a unirse. Tú la comienzas cuando estén todos.</p>' +
      '<div class="mcLbl">1. Misión</div>' + grupo('tipo', [['carrera', '🏁 Carrera de conocimiento', 'mín. 2 estudiantes'], ['tesoro', '🗺️ Búsqueda del tesoro', 'mín. 2 estudiantes'],
        ['nave', '🚀 La Nave del Saber', 'mín. 4 estudiantes'], ['espia', '🕵️ El espía del grupo', 'mín. 3 estudiantes']]) +
      '<div class="mcLbl">2. Tema</div><select id="mcLTema">' + op('L:todos', '📚 Todos los temas (' + (t.corregibles || 0) + ')') +
        (t.temas || []).map(x => op('L:' + x.id, '📚 ' + esc(x.nombre))).join('') + '</select>' +
      '<div class="mcLbl">3. Tiempo</div>' + grupo('minutos', [5, 10, 15].map(n => [n, n + ' min'])) +
      '<div class="mcBtns"><button class="mgBtn go" data-a="lb-crear"' + (C.busy ? ' disabled' : '') + '>' + (C.busy ? '⏳ Preparando preguntas…' : '🔓 Abrir la misión') + '</button></div></div>';
    const sel = $('mcLTema'); if (sel) sel.onchange = () => { cf.tema = sel.value; };
  }
  async function accionLibre(body, okMsg) {
    if (C.busy) return;
    C.busy = true; render();
    try { const d = await api('/api/colab/libre', Object.assign({ sala: C.sala }, body)); C.busy = false; C.firma = ''; aplicar(d); if (okMsg) { toast(okMsg); snd('coin'); } }
    catch (e) { C.busy = false; toast('⚠️ ' + e.message); C.firma = ''; render(); }
  }
  // tarjeta del profesor para cerrar / abrir el modo libre
  function libreCard(st) {
    if (!st || st.libreTodo == null) return '';
    const estado = st.libreTodo ? '🔓 <b>ABIERTO en todo el colegio</b>: los estudiantes pueden abrir misiones sin ti.'
      : st.libreSala ? '🔓 <b>Abierto solo en esta sala</b> (cerrado en el resto del colegio).' : '🔒 <b>CERRADO</b>: solo funcionan las misiones que activa un profesor.';
    let b = '';
    if (st.libreTodo || st.libreSala) b += '<button class="mgBtn warn" data-a="libre-cerrar">' + (C.seguro === 'libre-cerrar' ? '¿Cerrar todo? Toca otra vez' : '🔒 Cerrar modo libre (todo el colegio)') + '</button>';
    if (!st.libreTodo) b += '<button class="mgBtn" data-a="libre-abrir">🔓 Abrir en todo el colegio</button>';
    if (!st.libreTodo && !st.libreSala) b += '<button class="mgBtn" data-a="libre-abrirSala">🔓 Abrir solo en esta sala</button>';
    if (st.libreSala) b += '<button class="mgBtn" data-a="libre-cerrarSala">🔒 Cerrar en esta sala</button>';
    return '<div class="mgCard" style="border-color:' + (st.libreTodo || st.libreSala ? '#2ecc71' : '#e74c3c') + '"><div class="mcLbl">Modo libre de los estudiantes</div><p style="font-size:13px">' + estado +
      (st.libreTodo || st.libreSala ? ' Si no están poniendo atención, ciérralo: se terminan las misiones libres en curso y después activas solo la que tú quieras.' : '') + '</p><div class="mcBtns">' + b + '</div></div>';
  }
  async function accionLibreProfe(accion) {
    try { const d = await api('/api/colab/profe/libre', { sala: C.sala, accion }); C.firma = ''; aplicar(d);
      toast(accion === 'cerrar' ? '🔒 Modo libre cerrado en todo el colegio' : accion === 'abrir' ? '🔓 Modo libre abierto en todo el colegio' : accion === 'abrirSala' ? '🔓 Modo libre abierto en esta sala' : '🔒 Modo libre cerrado en esta sala'); }
    catch (e) { toast('⚠️ ' + e.message); }
  }

  // =============================================================================================
  //  PROFESOR
  // =============================================================================================
  async function cargarTemas() {
    if (C.temas && C.temas.sala === C.sala) return;
    try { C.temas = Object.assign(await api('/api/colab/profe/temas?sala=' + C.sala), { sala: C.sala }); }
    catch (e) { C.temas = { sala: C.sala, error: e.message, temas: [], opciones: { porInt: [3, 5, 8, 10], minutos: [5, 10, 15, 20, 30] } }; }
  }
  function renderProfe() {
    const st = C.st, top = $('mcTop'), main = $('mcMain');
    $('mcQ').innerHTML = '';
    if (!st.activa || C.form) { renderForm(); return; }
    let h = cabecera(st, '<span class="mcPill">👥 ' + st.n + ' unido' + (st.n === 1 ? '' : 's') + '</span>' + (st.esLibre ? '<span class="mcPill">🔓 Misión libre' + (st.anfitrion ? ' de ' + esc(st.anfitrion.nombre) : '') + '</span>' : ''));
    if (st.estado === 'lobby') {
      h += '<div class="mgCard"><h4>🟢 Misión abierta: los estudiantes se unen desde el dispositivo 🤝 de esta sala</h4>' +
        '<p>' + (st.modo === 'grupos' ? '🧩 <b>Arma los grupos:</b> toca a uno o varios estudiantes y luego «⬅ aquí» en el grupo. Los que queden sin grupo se reparten solos al comenzar.' : '🏫 Juegan <b>todos juntos</b> como un solo equipo.') + '</p>' +
        '<p style="font-size:12px;color:#cdbcff">' + (st.porInt) + ' respuestas correctas por integrante · ' + st.minutos + ' min · ' + st.pool.n + ' preguntas (' + fuenteTxt(st.pool.fuente) + ')</p>' +
        (st.tipo === 'carrera' ? '<p style="font-size:12px;color:#7dff9b">🏟️ La carrera se corre en la PISTA DEL COLEGIO (reja derecha del patio): cada ' + (st.modo === 'grupos' ? 'grupo es un animal' : 'el curso es el huemul 🦌') + '. Puedes proyectarla en la pizarra para que todos la vean.</p>' : '') + '</div>';
    } else if (st.estado === 'jugando') {
      h += st.tipo === 'carrera' ? '<div class="mgCard">' + pistaHtml(st) + '</div>' : '';
    }
    if (st.estado === 'lobby' && esJuego(st)) h += '<div class="mgCard"><p style="font-size:13px">' + reglas(st.tipo) + '</p><p style="font-size:12px;color:#cdbcff">' +
      (st.tipo === 'nave' ? 'Saboteadores: ' + (st.saboteadores || 'automático (1 hasta 7 estudiantes, 2 hasta 24, 3 con más)') + ' · se necesitan al menos 4 estudiantes.' : (st.modo === 'grupos' ? '1 espía por grupo (cada grupo necesita al menos 3 integrantes)' : 'Espías: ' + (st.saboteadores || 'automático')) + ' · ' + st.rondas + ' rondas.') + '</p></div>';
    if (st.estado === 'fin' && esJuego(st)) h += finJuegoProfe(st);
    else if (st.estado === 'jugando' && st.tipo === 'nave') h += profeNave(st);
    else if (st.estado === 'jugando' && st.tipo === 'espia') h += profeEspia(st);
    else if (st.estado === 'fin') h += finProfe(st);
    else h += tablero(st);
    top.innerHTML = h;
    // botones
    let b = '';
    if (st.estado === 'lobby') {
      b += '<button class="mgBtn go" data-a="comenzar"' + (st.n ? '' : ' disabled') + '>▶️ Comenzar la misión</button>';
      if (st.modo === 'grupos') b += '<button class="mgBtn" data-a="azar">🎲 Grupos al azar</button>';
      b += '<button class="mgBtn" data-a="config">⚙️ Cambiar configuración</button>';
    } else if (st.estado === 'jugando') {
      if (esJuego(st)) b += '<button class="mgBtn" data-a="verroles">' + (C.verRoles ? '🙈 Ocultar roles' : '👁️ Mostrar roles') + '</button>';
      if (st.tipo === 'nave') b += '<button class="mgBtn warn" data-a="profereunion">🚨 Convocar reunión</button>' + (window.NAVE ? '<button class="mgBtn" data-a="irnave">🚀 Ver la nave (proyectar)</button>' : '');
      b += '<button class="mgBtn" data-a="tiempo" data-m="2">⏱️ +2 min</button><button class="mgBtn" data-a="tiempo" data-m="5">⏱️ +5 min</button>' +
        '<button class="mgBtn warn" data-a="terminar">' + (C.seguro === 'terminar' ? '¿Seguro? Toca otra vez' : '⏹ Terminar misión') + '</button>';
    } else {
      b += '<button class="mgBtn go" data-a="config">🔁 Nueva misión (con los mismos estudiantes)</button>';
    }
    if (st.modo === 'grupos' || st.estado !== 'fin') b += C.sel.size ? '<button class="mgBtn warn" data-a="quitar">✖ Sacar seleccionados (' + C.sel.size + ')</button>' : '';
    b += '<button class="mgBtn" data-a="verpreg">' + (C.verPreg ? '🙈 Ocultar preguntas' : '👁️ Ver preguntas') + '</button>';
    b += '<button class="mgBtn warn" data-a="apagar">' + (C.seguro === 'apagar' ? '¿Apagar? Toca otra vez' : '⏻ Apagar dispositivo') + '</button>';
    main.innerHTML = '<div class="mcBtns">' + b + '</div>' + (C.verPreg ? listaPreguntas(st) : '') + libreCard(st);
  }
  const fuenteTxt = f => f === 'ia' ? 'creadas con IA desde el libro' : f === 'mixta' ? 'del libro + IA' : f === 'banco' ? 'del banco de la misión' : f === 'libro+banco' ? 'del libro + banco de la misión' : 'del libro de clases';
  function listaPreguntas(st) {
    return '<div class="mgCard"><div class="mcLbl">Preguntas de la misión (' + st.pool.n + ' · ' + fuenteTxt(st.pool.fuente) + ')</div><div class="mcPreg">' +
      st.pool.preguntas.map((q, i) => '<div>' + (i + 1) + '. ' + (q.ia ? '🤖 ' : '') + esc(q.p) + (q.img && q.img.length ? ' 🖼️' : '') + (q.ops ? '<br>' + q.ops.map((o, k) => 'ABCD'[k] + ') ' + esc(o)).join(' · ') : '') + '<br><b>✔ ' + esc(q.r) + '</b></div>').join('') + '</div></div>';
  }
  // grupos con sus integrantes (se pueden seleccionar y mover)
  function tablero(st) {
    const mover = st.modo === 'grupos';
    const chip = m => mover || st.estado === 'lobby'
      ? '<button class="mcChip' + (C.sel.has(m.uid) ? ' sel' : '') + (m.ok > 0 ? ' ok' : '') + (m.on ? '' : ' off') + '" data-a="sel" data-u="' + esc(m.uid) + '"><span class="mcDot' + (m.on ? '' : ' off') + '"></span>' + esc(m.nombre) + (st.estado !== 'lobby' ? ' ✔' + (m.ok || 0) + (m.mal ? ' ✖' + m.mal : '') : '') + '</button>'
      : '<span class="mcChip' + (m.ok > 0 ? ' ok' : '') + (m.on ? '' : ' off') + '"><span class="mcDot' + (m.on ? '' : ' off') + '"></span>' + esc(m.nombre) + ' ✔' + (m.ok || 0) + '</span>';
    let h = '<div class="mcGrid">';
    if (mover && st.estado === 'lobby') h += '<div class="mcG" style="--c:#888"><h5>❔ Sin grupo (' + st.sinGrupo.length + ')' + (C.sel.size ? '<button class="mv" data-a="mover" data-g="">⬅ aquí</button>' : '') + '</h5><div class="mcChips">' + (st.sinGrupo.map(chip).join('') || '<small>—</small>') + '</div></div>';
    st.grupos.forEach(g => {
      h += '<div class="mcG" style="--c:' + g.color + '"><h5>' + g.emoji + ' ' + esc(g.nombre) + ' (' + g.n + ')' + (g.fin ? ' · ' + (st.tipo === 'tesoro' ? '💰' : '🏁') + ' ' + g.puesto + '.º' : '') +
        (mover && C.sel.size ? '<button class="mv" data-a="mover" data-g="' + g.id + '">⬅ aquí</button>' : '') + '</h5>';
      if (st.estado === 'jugando' && st.tipo === 'tesoro' && g.lugares) {
        h += '<div style="font-size:12px">' + g.lugares.map(l => l.emoji + (l.got >= l.need ? '<b style="color:#7dff9b">' + esc(l.letra) + '</b>' : l.got + '/' + l.need)).join(' · ') + '</div><div style="font-size:12px;color:#ffd84a">🔑 Palabra: <b>' + esc(g.palabra || '') + '</b>' + (g.listos ? ' · ¡tienen las 6 letras!' : '') + '</div>';
      }
      if (st.estado === 'jugando' && g.esperando && g.esperando.length && (g.listos || (st.tipo === 'carrera' && g.avance >= g.meta))) h += '<div style="font-size:12px;color:#ffb3b3">⏳ Falta que acierte: ' + g.esperando.map(esc).join(', ') + '</div>';
      h += '<div class="mcChips">' + ((g.miembros || []).map(chip).join('') || '<small>Sin integrantes</small>') + '</div></div>';
    });
    return h + '</div>';
  }
  function finProfe(st) {
    const rk = (st.ranking || []).map(id => st.grupos.find(x => x.id === id)).filter(Boolean);
    const pr = (st.premios || []).slice().sort((a, b) => b.pos - a.pos);
    return '<div class="mgCard"><h4>🏆 Resultados</h4><div class="mcRank">' + rk.map((x, i) => '<div style="--c:' + x.color + '"><span class="pz">' + (['🥇', '🥈', '🥉'][i] || (i + 1) + '.º') + '</span>' + x.emoji + ' ' + esc(x.nombre) +
      '<span class="pr">' + (x.fin ? '✅ terminó' : Math.round(x.prog * 100) + '%') + ' · ' + (x.miembros || []).reduce((a, m) => a + (m.ok || 0), 0) + ' aciertos</span></div>').join('') + '</div></div>' +
      '<div class="mgCard"><h4>🎁 Premios entregados</h4><table class="mcTbl">' + pr.map(x => '<tr><td>' + esc(x.nombre) + '</td><td>' + (x.pos ? '+' + x.pos + ' 📝' + (x.diam ? ' +1 💎' : '') : '—') + '</td><td style="color:#cdbcff">' + esc(x.motivo) + '</td></tr>').join('') + '</table></div>' +
      tablero(st);
  }

  function selectorTema(t) {
    const cf = C.conf, bk = t.banco || { total: 0, listas: [] }, op = (v, txt) => '<option value="' + esc(v) + '"' + (cf.tema === v ? ' selected' : '') + '>' + txt + '</option>';
    let h = '<select id="mcTema"><optgroup label="📚 Libro de clases">' + op('L:todos', '📚 Todos los temas del libro (' + (t.corregibles || 0) + ')') +
      (t.temas || []).map(x => op('L:' + x.id, '📚 ' + esc(x.nombre) + ' · ' + x.preguntas + (x.preguntas < 10 ? ' (+ IA)' : ''))).join('') + '</optgroup>';
    if (bk.total) {
      h += '<optgroup label="✍️ Banco de la misión">' + op('B:todos', '✍️ Todo el banco (' + bk.total + ')') +
        bk.listas.map(x => op('B:' + x.nombre, '✍️ ' + esc(x.nombre) + ' · ' + x.n)).join('') + '</optgroup>' +
        '<optgroup label="Juntas">' + op('A:todos', '📚+✍️ Libro y banco juntos') + '</optgroup>';
    }
    return h + '</select>';
  }

  // =============================================================================================
  //  BANCO DE PREGUNTAS DE LA MISIÓN (profesor): escribir, con imágenes, o generar con IA
  // =============================================================================================
  const BK = { lista: [], cargado: false, persistente: true, edit: null, ia: null, filtro: '', borrar: '', msg: '', ocupado: false };
  const nuevaEdit = () => ({ id: null, tema: BK.filtro || (BK.lista[0] && BK.lista[0].tema) || '', p: '', tipo: C.sala === 'sala' ? 'num' : 'alt', ops: ['', '', '', ''], c: 0, num: '', exp: '', img: [] });
  async function bancoCargar() {
    try { const d = await api('/api/colab/profe/banco?sala=' + C.sala); BK.lista = d.preguntas || []; BK.persistente = !!d.persistente; BK.cargado = true; }
    catch (e) { BK.msg = '⚠️ ' + e.message; }
  }
  function bancoAbrir() {
    C.vista = 'banco'; BK.edit = null; BK.ia = null; BK.msg = ''; BK.cargado = false; BK.filtro = '';
    renderBanco(); bancoCargar().then(() => { if (C.abierto && C.vista === 'banco') renderBanco(); });
  }
  function bancoCerrar() { C.vista = ''; C.temas = null; C.firma = ''; render(); }
  // copia lo escrito en los formularios antes de volver a dibujar (para no perderlo)
  function leerForms() {
    const e = BK.edit;
    if (e && $('bkP')) {
      e.tema = $('bkTema').value; e.p = $('bkP').value; e.exp = $('bkExp').value;
      if ($('bkO0')) { e.ops = [0, 1, 2, 3].map(i => ($('bkO' + i) || {}).value || ''); const r = document.querySelector('input[name="bkC"]:checked'); e.c = r ? Number(r.value) : -1; }
      if ($('bkNum')) e.num = $('bkNum').value;
    }
    const ia = BK.ia;
    if (ia && $('iaTema')) { ia.tema = $('iaTema').value; ia.nivel = $('iaNivel').value; ia.lista = $('iaLista').value; ia.cantidad = Number($('iaCant').value); ia.usarLibro = $('iaLibro').checked; }
  }
  const temasBanco = () => [...new Set(BK.lista.map(q => q.tema))].sort();
  function tarjeta(q, conBotones, i) {
    const opc = q.ops ? '<div style="margin-top:4px">' + q.ops.map((o, k) => '<div' + (k === q.c ? ' style="color:#11643a;font-weight:bold"' : '') + '>' + 'ABCD'[k] + ') ' + esc(o) + (k === q.c ? ' ✔' : '') + '</div>').join('') + '</div>'
      : '<div style="margin-top:4px;color:#11643a;font-weight:bold">✍️ Respuesta: ' + esc(q.num) + '</div>';
    return '<div class="mcQ" style="margin-top:6px;border-left-color:' + (q.ia ? '#2e86de' : '#8e44ad') + '">' +
      (conBotones === 'ia' ? '<label style="display:flex;gap:6px;align-items:center;font-weight:bold;cursor:pointer"><input type="checkbox" data-a="ia-sel" data-i="' + i + '"' + (BK.ia.sel.has(i) ? ' checked' : '') + '> Guardar esta</label>' : '') +
      '<div style="font-size:11px;color:#7a4b00;font-weight:bold">' + esc(q.tema) + (q.ia ? ' · 🤖 IA' : '') + '</div><div class="p" style="font-size:15px">' + esc(q.p) + '</div>' +
      (q.img || []).map(u => '<img src="' + esc(u) + '" alt="">').join('') + opc + (q.exp ? '<div style="font-size:12px;margin-top:4px">💡 ' + esc(q.exp) + '</div>' : '') +
      (conBotones === true ? '<div class="mcBtns"><button class="mgBtn" data-a="bk-edit" data-id="' + esc(q.id) + '">✏️ Editar</button><button class="mgBtn warn" data-a="bk-borrar" data-id="' + esc(q.id) + '">' + (BK.borrar === q.id ? '¿Borrar? Toca otra vez' : '🗑️ Borrar') + '</button></div>' : '') + '</div>';
  }
  function editorHtml() {
    const e = BK.edit;
    const lbl = 'display:block;font-size:12px;font-weight:bold;color:#ffd84a;margin-top:8px';
    const inp = 'width:100%;font:inherit;font-size:14px;padding:7px;border:2px solid #8e7be0;border-radius:6px;background:#120c2c;color:#fff;box-sizing:border-box';
    return '<div class="mgCard"><h4>' + (e.id ? '✏️ Editar pregunta' : '➕ Nueva pregunta') + '</h4>' +
      '<label style="' + lbl + '">Lista o tema <small style="color:#cdbcff;font-weight:normal">(para elegirla al activar la misión; ej: «Fracciones 5°A»)</small></label>' +
      '<input id="bkTema" list="bkTemas" maxlength="40" style="' + inp + '" value="' + esc(e.tema) + '"><datalist id="bkTemas">' + temasBanco().map(t => '<option value="' + esc(t) + '">').join('') + '</datalist>' +
      '<label style="' + lbl + '">Enunciado</label><textarea id="bkP" maxlength="600" style="' + inp + ';min-height:70px;resize:vertical">' + esc(e.p) + '</textarea>' +
      '<label style="' + lbl + '">Imágenes <small style="color:#cdbcff;font-weight:normal">(opcional, máximo 2: se achican solas)</small></label>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">' + e.img.map((u, i) => '<span style="position:relative"><img src="' + esc(u) + '" style="max-height:80px;border:2px solid #fff;border-radius:4px"><button class="mgBtn warn" data-a="bk-imgx" data-i="' + i + '" style="position:absolute;top:-6px;right:-6px;padding:0 6px;font-size:12px">✖</button></span>').join('') +
      (e.img.length < 2 ? '<button class="mgBtn" data-a="bk-img">📷 Agregar imagen</button><input type="file" id="bkFile" accept="image/*" style="display:none">' : '') + '</div>' +
      '<label style="' + lbl + '">Tipo de respuesta</label><div class="mcOpt"><button data-a="bk-tipo" data-v="alt" class="' + (e.tipo === 'alt' ? 'sel' : '') + '">🔘 Alternativas<small>marca la correcta</small></button>' +
      '<button data-a="bk-tipo" data-v="num" class="' + (e.tipo === 'num' ? 'sel' : '') + '">✍️ Respuesta escrita<small>un número o una palabra exacta</small></button></div>' +
      (e.tipo === 'alt'
        ? [0, 1, 2, 3].map(i => '<div style="display:flex;gap:6px;align-items:center;margin-top:4px"><label style="display:flex;gap:4px;align-items:center;cursor:pointer;font-weight:bold;min-width:70px"><input type="radio" name="bkC" value="' + i + '"' + (e.c === i ? ' checked' : '') + '> ' + 'ABCD'[i] + ')</label>' +
            '<input id="bkO' + i + '" maxlength="200" style="' + inp + '" placeholder="' + (i < 2 ? 'Alternativa ' + 'ABCD'[i] : 'Alternativa ' + 'ABCD'[i] + ' (opcional)') + '" value="' + esc(e.ops[i] || '') + '"></div>').join('') + '<small style="color:#cdbcff">Marca con el círculo la alternativa correcta.</small>'
        : '<input id="bkNum" maxlength="40" style="' + inp + '" placeholder="Ej: 8 · 3/4 · 6,28 · runs" value="' + esc(e.num) + '"><small style="color:#cdbcff">Los números se aceptan con coma o punto (6,28 = 6.28) y las fracciones por su valor (3/4 = 0,75). Las palabras, sin importar mayúsculas ni tildes.</small>') +
      '<label style="' + lbl + '">Explicación <small style="color:#cdbcff;font-weight:normal">(opcional: se muestra al responder)</small></label><textarea id="bkExp" maxlength="400" style="' + inp + ';min-height:44px;resize:vertical">' + esc(e.exp) + '</textarea>' +
      '<div class="mcBtns"><button class="mgBtn go" data-a="bk-guardar"' + (BK.ocupado ? ' disabled' : '') + '>💾 Guardar pregunta</button><button class="mgBtn" data-a="bk-cancelar">Cancelar</button></div></div>';
  }
  function iaHtml() {
    const ia = BK.ia;
    const lbl = 'display:block;font-size:12px;font-weight:bold;color:#ffd84a;margin-top:8px';
    const inp = 'width:100%;font:inherit;font-size:14px;padding:7px;border:2px solid #8e7be0;border-radius:6px;background:#120c2c;color:#fff;box-sizing:border-box';
    let h = '<div class="mgCard"><h4>🤖 Generar preguntas con IA</h4><p>Describe el tema y la IA crea preguntas. <b>Tú las revisas</b> y guardas solo las que te sirvan (después puedes editarlas o agregarles imágenes).</p>' +
      '<label style="' + lbl + '">Tema o instrucciones</label><textarea id="iaTema" maxlength="400" style="' + inp + ';min-height:60px" placeholder="Ej: fracciones equivalentes y comparación de fracciones, con ejemplos de la vida diaria">' + esc(ia.tema) + '</textarea>' +
      '<label style="' + lbl + '">Curso o nivel <small style="color:#cdbcff;font-weight:normal">(opcional)</small></label><input id="iaNivel" maxlength="60" style="' + inp + '" placeholder="Ej: 5° básico" value="' + esc(ia.nivel) + '">' +
      '<label style="' + lbl + '">Guardar en la lista</label><input id="iaLista" list="bkTemas2" maxlength="40" style="' + inp + '" placeholder="Ej: Fracciones (si lo dejas vacío, se usa el tema)" value="' + esc(ia.lista) + '"><datalist id="bkTemas2">' + temasBanco().map(t => '<option value="' + esc(t) + '">').join('') + '</datalist>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:8px"><label style="font-weight:bold">Cantidad <select id="iaCant">' + [5, 10, 15, 20].map(n => '<option' + (ia.cantidad === n ? ' selected' : '') + '>' + n + '</option>').join('') + '</select></label>' +
      '<label style="display:flex;gap:4px;align-items:center;cursor:pointer"><input type="checkbox" id="iaLibro"' + (ia.usarLibro ? ' checked' : '') + '> Basarse en mi libro de clases</label></div>' +
      '<div class="mcOpt" style="margin-top:8px"><button data-a="ia-fmt" data-v="alt" class="' + (ia.formato === 'alt' ? 'sel' : '') + '">🔘 Alternativas</button><button data-a="ia-fmt" data-v="num" class="' + (ia.formato === 'num' ? 'sel' : '') + '">🔢 Respuesta numérica<small>ejercicios de cálculo</small></button></div>' +
      '<div class="mcBtns"><button class="mgBtn go" data-a="ia-gen"' + (BK.ocupado ? ' disabled' : '') + '>' + (BK.ocupado && !ia.res ? '⏳ Generando… (puede tardar ~20 s)' : '🤖 Generar') + '</button><button class="mgBtn" data-a="ia-cerrar">Cerrar</button></div>';
    if (ia.res) {
      h += '<div class="mcLbl" style="margin-top:10px">Resultado: ' + ia.res.length + ' preguntas · marcadas ' + ia.sel.size + '</div>' + ia.res.map((q, i) => tarjeta(q, 'ia', i)).join('') +
        '<div class="mcBtns"><button class="mgBtn go" data-a="ia-guardar"' + (ia.sel.size && !BK.ocupado ? '' : ' disabled') + '>💾 Guardar ' + ia.sel.size + ' en el banco</button><button class="mgBtn" data-a="ia-todas">☑️ Marcar / desmarcar todas</button></div>';
    }
    return h + '</div>';
  }
  function renderBanco() {
    if (!C.abierto || C.vista !== 'banco') return;
    leerForms();
    const top = $('mcTop'); $('mcQ').innerHTML = ''; $('mcMain').innerHTML = '';
    const lista = BK.filtro ? BK.lista.filter(q => q.tema === BK.filtro) : BK.lista;
    let h = '<div class="mgCard"><h4>✍️ Banco de preguntas de la misión · ' + esc((C.temas && C.temas.asignatura) || (C.st && C.st.asignatura) || '') + '</h4>' +
      '<p>Preguntas tuyas para las misiones colaborativas de esta sala. No aparecen en los chatbots ni en el libro de clases. Al activar una misión, elígelas en «3. Preguntas».</p>' +
      (BK.cargado && !BK.persistente ? '<p style="color:#ffb3b3">⚠️ El servidor no tiene Supabase configurado: estas preguntas se borran cuando Render se reinicia.</p>' : '') +
      (BK.msg ? '<p style="color:#ffeaa7">' + BK.msg + '</p>' : '') +
      '<div class="mcBtns"><button class="mgBtn go" data-a="bk-nueva">➕ Nueva pregunta</button><button class="mgBtn" data-a="bk-iaabrir" style="background:#1f4f7a;border-color:#5dade2">🤖 Generar con IA</button><button class="mgBtn" data-a="bk-volver">↩ Volver a la misión</button></div></div>';
    if (BK.edit) h += editorHtml();
    if (BK.ia) h += iaHtml();
    if (!BK.cargado) h += '<div class="mgCard"><p>Cargando preguntas… 📚</p></div>';
    else {
      const temas = temasBanco();
      h += '<div class="mgCard"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><b>' + BK.lista.length + ' pregunta' + (BK.lista.length === 1 ? '' : 's') + '</b>' +
        (temas.length > 1 ? '<select id="bkFiltro"><option value="">Todas las listas</option>' + temas.map(t => '<option value="' + esc(t) + '"' + (BK.filtro === t ? ' selected' : '') + '>' + esc(t) + ' (' + BK.lista.filter(q => q.tema === t).length + ')</option>').join('') + '</select>' : '') + '</div>' +
        (lista.length ? lista.map(q => tarjeta(q, true)).join('') : '<p>Aún no hay preguntas. Escribe la primera con «➕ Nueva pregunta» o pídele algunas a la IA 🤖.</p>') + '</div>';
    }
    top.innerHTML = h;
  }
  // imágenes: se achican en el navegador y se suben como las del libro de clases
  function achicar(file) {
    return new Promise((resolve, reject) => {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => {
        const k = Math.min(1, 1280 / Math.max(img.width, img.height));
        const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob(b => b ? resolve(b) : reject(new Error('No se pudo preparar la imagen.')), 'image/jpeg', 0.82);
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('No se pudo leer la imagen. Usa JPG, PNG o WEBP.')); };
      img.src = url;
    });
  }
  async function subirImagen(file) {
    leerForms();
    BK.msg = '⏳ Subiendo imagen…'; renderBanco();
    try {
      const blob = await achicar(file);
      const r = await fetch('/api/libro/imagen', { method: 'POST', headers: { 'Content-Type': 'application/octet-stream', 'x-teacher-token': sessionStorage.getItem('teacherToken') || '' }, body: blob });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || 'No se pudo subir la imagen.');
      if (BK.edit) BK.edit.img.push(d.url);
      BK.msg = '🖼️ Imagen agregada.';
    } catch (e) { BK.msg = '⚠️ ' + e.message; }
    renderBanco();
  }
  async function bancoAccion(a, b) {
    if (a === 'bk-abrir') { bancoAbrir(); return true; }
    if (C.vista !== 'banco') return false;
    leerForms();
    if (a === 'bk-volver') { bancoCerrar(); return true; }
    if (a === 'bk-nueva') { BK.edit = nuevaEdit(); BK.ia = null; BK.msg = ''; renderBanco(); setTimeout(() => { const e = $('bkP'); if (e) e.focus(); }, 30); return true; }
    if (a === 'bk-iaabrir') { BK.ia = BK.ia || { tema: '', nivel: '', lista: BK.filtro || '', cantidad: 10, usarLibro: false, formato: C.sala === 'sala' ? 'num' : 'alt', res: null, sel: new Set() }; BK.edit = null; BK.msg = ''; renderBanco(); return true; }
    if (a === 'bk-cancelar') { BK.edit = null; renderBanco(); return true; }
    if (a === 'ia-cerrar') { BK.ia = null; renderBanco(); return true; }
    if (a === 'bk-tipo') { BK.edit.tipo = b.dataset.v; renderBanco(); return true; }
    if (a === 'ia-fmt') { BK.ia.formato = b.dataset.v; renderBanco(); return true; }
    if (a === 'bk-img') { const f = $('bkFile'); if (f) f.click(); return true; }
    if (a === 'bk-imgx') { BK.edit.img.splice(Number(b.dataset.i), 1); renderBanco(); return true; }
    if (a === 'bk-edit') {
      const q = BK.lista.find(x => x.id === b.dataset.id); if (!q) return true;
      BK.edit = { id: q.id, tema: q.tema, p: q.p, tipo: q.ops ? 'alt' : 'num', ops: q.ops ? q.ops.concat(['', '', '', '']).slice(0, 4) : ['', '', '', ''], c: q.ops ? q.c : 0, num: q.num || '', exp: q.exp || '', img: (q.img || []).slice() };
      BK.ia = null; BK.msg = ''; renderBanco(); $('mgBody').scrollTop = 0; return true;
    }
    if (a === 'bk-borrar') {
      const id = b.dataset.id;
      if (BK.borrar !== id) { BK.borrar = id; renderBanco(); setTimeout(() => { if (BK.borrar === id) { BK.borrar = ''; if (C.vista === 'banco') renderBanco(); } }, 3500); return true; }
      BK.borrar = '';
      try { await api('/api/colab/profe/banco/borrar', { sala: C.sala, id }); BK.lista = BK.lista.filter(x => x.id !== id); BK.msg = '🗑️ Pregunta borrada.'; }
      catch (e) { BK.msg = '⚠️ ' + e.message; }
      renderBanco(); return true;
    }
    if (a === 'bk-guardar') {
      const e = BK.edit;
      const pregunta = { id: e.id || undefined, tema: e.tema, p: e.p, exp: e.exp, img: e.img };
      if (e.tipo === 'alt') { pregunta.ops = e.ops; pregunta.c = e.c; } else pregunta.num = e.num;
      BK.ocupado = true; renderBanco();
      try {
        await api('/api/colab/profe/banco', { sala: C.sala, pregunta });
        BK.edit = null; BK.msg = '✅ Pregunta guardada.'; snd('coin');
        await bancoCargar();
      } catch (err) { BK.msg = '⚠️ ' + err.message; }
      BK.ocupado = false; renderBanco(); $('mgBody').scrollTop = 0; return true;
    }
    if (a === 'ia-gen') {
      const ia = BK.ia;
      if ((ia.tema || '').trim().length < 3 && !ia.usarLibro) { BK.msg = '✍️ Escribe el tema o las instrucciones para la IA.'; renderBanco(); return true; }
      BK.ocupado = true; ia.res = null; BK.msg = ''; renderBanco();
      try {
        const d = await api('/api/colab/profe/ia', { sala: C.sala, tema: ia.tema, nivel: ia.nivel, lista: ia.lista, cantidad: ia.cantidad, formato: ia.formato, usarLibro: ia.usarLibro });
        ia.res = d.preguntas || []; ia.sel = new Set(ia.res.map((x, i) => i)); snd('coin');
      } catch (err) { BK.msg = '⚠️ ' + err.message; }
      BK.ocupado = false; renderBanco(); return true;
    }
    if (a === 'ia-todas') { const ia = BK.ia; ia.sel = ia.sel.size === ia.res.length ? new Set() : new Set(ia.res.map((x, i) => i)); renderBanco(); return true; }
    if (a === 'ia-guardar') {
      const ia = BK.ia, preguntas = ia.res.filter((x, i) => ia.sel.has(i));
      BK.ocupado = true; renderBanco();
      try {
        const d = await api('/api/colab/profe/banco', { sala: C.sala, preguntas });
        BK.msg = '✅ ' + d.guardadas.length + ' preguntas de la IA guardadas en el banco.'; snd('coin');
        BK.ia = null; await bancoCargar();
      } catch (err) { BK.msg = '⚠️ ' + err.message; }
      BK.ocupado = false; renderBanco(); $('mgBody').scrollTop = 0; return true;
    }
    return false;
  }

  // ---- formulario para activar la misión ----
  function renderForm() {
    const top = $('mcTop'), main = $('mcMain'), st = C.st;
    if (!C.conf) C.conf = { tipo: 'carrera', modo: 'grupos', nGrupos: 4, tema: 'L:todos', porInt: 5, minutos: 10, saboteadores: 0, rondas: 6 };
    if (st && st.activa && !C.conf._desde) Object.assign(C.conf, { tipo: st.tipo, modo: st.modo, nGrupos: st.nGrupos || 4, tema: st.temaId || 'L:todos', porInt: st.porInt, minutos: st.minutos, saboteadores: st.saboteadores || 0, rondas: st.rondas || 6, _desde: true });
    if (!/^[LBA]:/.test(C.conf.tema || '')) C.conf.tema = 'L:' + (C.conf.tema || 'todos');
    if (!C.temas || C.temas.sala !== C.sala) { top.innerHTML = cabecera(st || {}) + '<div class="mgCard"><p>Cargando temas del libro de clases… 📚</p></div>'; main.innerHTML = ''; cargarTemas().then(() => { if (C.abierto) render(); }); return; }
    const t = C.temas, cf = C.conf;
    const grupo = (campo, opciones) => '<div class="mcOpt">' + opciones.map(([v, txt, sub]) => '<button data-a="f" data-f="' + campo + '" data-v="' + v + '" class="' + (String(cf[campo]) === String(v) ? 'sel' : '') + '">' + txt + (sub ? '<small>' + sub + '</small>' : '') + '</button>').join('') + '</div>';
    let h = cabecera(st || {}) + '<div class="mgCard"><h4>🤝 Activar una misión colaborativa en ' + esc(t.asignatura || '') + '</h4>' +
      '<p>Al activarla tú, funciona aunque el modo libre esté cerrado. Los estudiantes de esta sala se unen desde el dispositivo y juegan en equipo. ' + (st && st.activa && st.n ? '<b>Los ' + st.n + ' estudiantes ya unidos se mantienen.</b>' : '') + '</p>' +
      (t.error ? '<p style="color:#ffb3b3">⚠️ ' + esc(t.error) + '</p>' : '') +
      '<div class="mcLbl">1. Misión</div>' + grupo('tipo', [['carrera', '🏁 Carrera de conocimiento', 'cada respuesta correcta hace avanzar al equipo'], ['tesoro', '🗺️ Búsqueda del tesoro', '6 lugares, 6 letras y una palabra secreta para abrir el cofre'],
        ['nave', '🚀 La Nave del Saber', 'como Among Us: reparar la nave y descubrir a los saboteadores'], ['espia', '🕵️ El espía del grupo', 'el grupo vota cada respuesta; un espía intenta engañarlos']]) +
      (cf.tipo === 'nave' ? '<div class="mcLbl">2. ¿Cómo juegan? (todos son la misma tripulación · mínimo 4 estudiantes)</div>' + grupo('modo', [['todos', '🧑‍🚀 Cada uno con su traje', 'un color de traje distinto para cada estudiante'], ['grupos', '🎨 Equipos por color', 'tú armas los equipos: trajes rojos, blancos, verdes…']]) +
          (cf.modo === 'grupos' ? '<div class="mcLbl">Número de equipos</div>' + grupo('nGrupos', [2, 3, 4, 5, 6, 7, 8].map(n => [n, n + ' equipos', ['', '', 'rojo · blanco', '+ verde', '+ azul', '+ amarillo', '+ naranjo', '+ morado', '+ café'][n]])) : '')
        : '<div class="mcLbl">2. ¿Cómo juegan?</div>' + grupo('modo', [['todos', '🏫 Todo el curso', cf.tipo === 'espia' ? 'un solo grupo grande' : 'un solo gran equipo'], ['grupos', '🧩 En grupos', cf.tipo === 'espia' ? 'un espía por grupo (mín. 3 por grupo)' : 'tú armas los grupos']]) +
          (cf.modo === 'grupos' ? '<div class="mcLbl">Número de grupos</div>' + grupo('nGrupos', [2, 3, 4, 5, 6, 7, 8].map(n => [n, n + ' grupos'])) : '')) +
      (cf.tipo === 'nave' || (cf.tipo === 'espia' && cf.modo === 'todos') ? '<div class="mcLbl">' + (cf.tipo === 'nave' ? 'Saboteadores' : 'Espías') + '</div>' + grupo('saboteadores', [[0, '🎲 Automático', '1 hasta 7 estudiantes · 2 hasta 24 · 3 con más'], [1, '1'], [2, '2'], [3, '3']]) : '') +
      (cf.tipo === 'espia' ? '<div class="mcLbl">Rondas (preguntas)</div>' + grupo('rondas', [4, 6, 8, 10].map(n => [n, n + ' rondas'])) +
        '<p style="font-size:12px;color:#cdbcff">El espía usa solo preguntas de ALTERNATIVAS (del libro, del banco o generadas con IA).</p>' : '') +
      '<div class="mcLbl">3. Preguntas</div><div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">' + selectorTema(t) +
      '<button class="mgBtn" data-a="bk-abrir">✍️ Banco de preguntas (' + ((t.banco || {}).total || 0) + ')</button></div>' +
      '<p style="font-size:12px;color:#cdbcff">📚 <b>Libro de clases:</b> las preguntas de los chatbots; si un tema tiene pocas que se corrijan solas, se crean más con IA. ' +
      '✍️ <b>Banco de la misión:</b> preguntas que tú escribes (con imágenes) o generas con 🤖 IA y revisas antes de guardar.</p>' +
      (cf.tipo === 'espia' ? '' : '<div class="mcLbl">4. ' + (cf.tipo === 'nave' ? 'Reparaciones por tripulante' : 'Respuestas correctas por integrante') + '</div>') + (cf.tipo === 'espia' ? '' : grupo('porInt', ((t.opciones || {}).porInt || [3, 5, 8, 10]).map(n => [n, String(n), n === 3 ? 'misión corta' : n === 10 ? 'misión larga' : '']))) +
      '<div class="mcLbl">' + (cf.tipo === 'espia' ? '4' : '5') + '. Tiempo máximo</div>' + grupo('minutos', ((t.opciones || {}).minutos || [5, 10, 15, 20, 30]).map(n => [n, n + ' min'])) +
      '<div class="mcBtns"><button class="mgBtn go" data-a="crear"' + (C.busy ? ' disabled' : '') + '>' + (C.busy ? '⏳ Preparando preguntas…' : '✅ Activar misión') + '</button>' +
      (st && st.activa ? '<button class="mgBtn" data-a="volver">↩ Volver sin cambios</button>' : '') + '</div></div>';
    top.innerHTML = h;
    main.innerHTML = libreCard(st);
    const sel = $('mcTema'); if (sel) { sel.value = cf.tema; sel.onchange = () => { cf.tema = sel.value; }; }
  }

  async function accionProfe(body) {
    if (C.busy) return;
    C.busy = true; render();
    try { const d = await api('/api/colab/profe', Object.assign({ sala: C.sala }, body)); C.busy = false; C.firma = ''; aplicar(d); }
    catch (e) { C.busy = false; toast('⚠️ ' + e.message); render(); }
  }

  // ---------------------------------------------------------------------------------------------
  //  CLICS (delegados: sobreviven a los redibujos)
  // ---------------------------------------------------------------------------------------------
  function onClick(e) {
    const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
    const a = b.dataset.a;
    if (a === 'ia-sel') { const i = Number(b.dataset.i); if (b.checked) BK.ia.sel.add(i); else BK.ia.sel.delete(i); leerForms(); renderBanco(); return; }
    snd('click');
    if (/^(bk-|ia-)/.test(a)) { bancoAccion(a, b); return; }
    // ---- estudiante ----
    if (a === 'unirse') { accionEst('/api/colab/unirse').then(d => { if (d) { aplicar(d); snd('coin'); toast('🙋 ¡Te uniste a la misión!'); } }); return; }
    if (a === 'salir') { accionEst('/api/colab/salir').then(() => { C.firma = ''; consultar(); }); return; }
    if (a === 'alt') { responder(Number(b.dataset.i)); return; }
    if (a === 'resp') { responder(($('mcAns') || {}).value || ''); return; }
    if (a === 'lugar') {
      const st = C.st, yo = st && st.yo, g = yo && st.grupos.find(x => x.id === yo.grupo), i = Number(b.dataset.i);
      if (!g || !g.lugares || g.lugares[i].got >= g.lugares[i].need) return;
      if ((C.bloqHasta || {})[i] > Date.now()) { toast('🔒 Ese lugar está bloqueado para ti unos segundos: ¡que lo intente un compañero!'); return; }
      C.fb = null; pedirPregunta(i); return;
    }
    if (a === 'llave') { C.fb = null; pedirPregunta('llave'); return; }
    if (a === 'cofre') { abrirCofre(); return; }
    if (a === 'cerrar') { LOGROS.cerrarMG(); return; }
    if (a === 'irpista') { if (window.PISTA) PISTA.ir(); return; }
    if (a === 'irnave') { if (window.NAVE) NAVE.ir(); return; }
    if (a === 'verrol') { C.rolHasta = Date.now() + 6000; C.firma = ''; render(); return; }
    if (a === 'ocultarrol') { C.rolHasta = 0; C.firma = ''; render(); return; }
    if (a === 'estacion') { C.fb = null; pedirPregunta(Number(b.dataset.i)); return; }
    if (a === 'sabotear') { accionJuego('/api/colab/nave/sabotear', {}); snd('wrong'); return; }
    if (a === 'reunion') {
      if (C.seguro !== 'reunion') { C.seguro = 'reunion'; C.seguroT = Date.now() + 3500; b.textContent = '¿Llamar reunión? Toca otra vez (solo tienes 1)'; return; }
      C.seguro = ''; accionJuego('/api/colab/nave/reunion', {}, '🚨 ¡Convocaste una reunión de emergencia!'); return;
    }
    if (a === 'votarnave') { accionJuego('/api/colab/nave/votar', { voto: b.dataset.pid }); return; }
    if (a === 'espvoto') { accionJuego('/api/colab/espia/votar', { op: Number(b.dataset.i) }); return; }
    if (a === 'acusar') { accionJuego('/api/colab/espia/acusar', { pid: b.dataset.pid }); return; }
    if (a === 'verroles') { C.verRoles = !C.verRoles; C.firma = ''; render(); return; }
    if (a === 'profereunion') { accionProfe({ accion: 'reunion' }); return; }
    // ---- 🔓 modo libre (estudiante) ----
    if (a === 'lb-f') { const v = b.dataset.v; C.lconf[b.dataset.f] = /^\d+$/.test(v) ? Number(v) : v; render(); return; }
    if (a === 'lb-crear') { const sel = $('mcLTema'); if (sel) C.lconf.tema = sel.value; accionLibre(Object.assign({ accion: 'crear' }, C.lconf), '🔓 ¡Abriste la misión! Avisa a tus compañeros que vengan a unirse'); return; }
    if (a === 'lb-comenzar') { accionLibre({ accion: 'comenzar' }); return; }
    if (a === 'lb-terminar') {
      if (C.seguro !== a) { C.seguro = a; C.seguroT = Date.now() + 3500; b.textContent = '¿Cerrar? Toca otra vez'; return; }
      C.seguro = ''; accionLibre({ accion: 'terminar' }); return;
    }
    // ---- 🔒 modo libre (profesor) ----
    if (a === 'libre-cerrar') {
      if (C.seguro !== a) { C.seguro = a; C.seguroT = Date.now() + 3500; b.textContent = '¿Cerrar todo? Toca otra vez'; return; }
      C.seguro = ''; accionLibreProfe('cerrar'); return;
    }
    if (a === 'libre-abrir' || a === 'libre-abrirSala' || a === 'libre-cerrarSala') { accionLibreProfe(a.slice(6)); return; }
    // ---- profesor ----
    if (a === 'f') { const v = b.dataset.v; C.conf[b.dataset.f] = /^\d+$/.test(v) ? Number(v) : v; render(); return; }
    if (a === 'crear') {
      const cf = C.conf, sel = $('mcTema'); if (sel) cf.tema = sel.value;
      C.busy = true; render();
      api('/api/colab/profe', { sala: C.sala, accion: 'crear', tipo: cf.tipo, modo: cf.modo, nGrupos: cf.nGrupos, tema: cf.tema, porInt: cf.porInt, minutos: cf.minutos, saboteadores: cf.saboteadores || 0, rondas: cf.rondas || 6 })
        .then(d => { C.busy = false; C.form = false; C.conf._desde = false; C.sel.clear(); C.firma = ''; aplicar(d); snd('coin'); toast('🤝 ¡Misión activada! Pide a tus estudiantes que vayan al dispositivo'); })
        .catch(err => { C.busy = false; toast('⚠️ ' + err.message); render(); });
      return;
    }
    if (a === 'config') { C.form = true; if (C.conf) C.conf._desde = false; render(); return; }
    if (a === 'volver') { C.form = false; render(); return; }
    if (a === 'verpreg') { C.verPreg = !C.verPreg; render(); return; }
    if (a === 'sel') { const u = b.dataset.u; if (C.sel.has(u)) C.sel.delete(u); else C.sel.add(u); render(); return; }
    if (a === 'mover') { const uids = [...C.sel]; C.sel.clear(); accionProfe({ accion: 'asignar', uids, grupo: b.dataset.g || null }); return; }
    if (a === 'quitar') { const uids = [...C.sel]; C.sel.clear(); (async () => { for (const u of uids) await accionProfe({ accion: 'quitar', uid: u }); })(); return; }
    if (a === 'azar') { accionProfe({ accion: 'azar' }); return; }
    if (a === 'comenzar') { accionProfe({ accion: 'comenzar' }); return; }
    if (a === 'tiempo') { accionProfe({ accion: 'tiempo', minutos: Number(b.dataset.m) || 2 }); return; }
    if (a === 'terminar' || a === 'apagar') {
      if (C.seguro !== a) { C.seguro = a; C.seguroT = Date.now() + 3500; render(); return; }
      C.seguro = '';
      if (a === 'terminar') { accionProfe({ accion: 'terminar' }); return; }
      api('/api/colab/profe', { sala: C.sala, accion: 'apagar' }).then(d => { C.firma = ''; C.form = false; C.conf = null; aplicar(d); toast('⏻ Dispositivo apagado'); }).catch(err => toast('⚠️ ' + err.message));
    }
  }

  // desde las consolas de la nave (nave_espacial.js): abrir la misión directo en una estación, o llamar a reunión
  function abrirEstacion(sala, k) {
    if (C.abierto && C.sala === sala) { C.fb = null; pedirPregunta(k); return; }
    abrir(sala);
    C.pendEst = k;
  }
  async function reunionDesdeBoton(sala) {
    try { const d = await api('/api/colab/nave/reunion', { sala }); snd('mission'); abrir(sala, d); }
    catch (e) { toast('⚠️ ' + e.message); }
  }
  window.MISION_COLAB = { abrir: usarDispositivo, abrirEstacion, reunion: reunionDesdeBoton, POS };
})();
