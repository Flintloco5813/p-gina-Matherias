// ===== CONVERSACIONES DE EMPATÍA CON IA 💬 (convivencia · etapa 5) =====
// Se carga al final de index.html, DESPUÉS de convivencia_mundo.js:  <script src="conv_ia.js"></script>
// Usa del juego: MAPS, cur, T, ctx, rect, frame, me, toast, drawHud, uiLock, keys, DIRS.
//
// · En distintos lugares del colegio hay compañeros que lo están pasando mal (Tomás en la sala de estudio, Martina en el
//   patio, Diego en el pasillo de talleres…). Tienen un 💭 sobre la cabeza.
// · Al hablarles aparece su situación y el botón «💬 Conversar»: se abre un chat donde el estudiante escribe y la IA
//   responde como ese personaje. Un medidor de ánimo muestra cómo se va sintiendo.
// · Al terminar, el estudiante recibe una devolución (qué hizo bien y qué mejorar) y, si lo logró, 1 📝.
// · Los personajes solo aparecen para los estudiantes cuando un profesor los aprueba en el libro de clases
//   (pestaña «🤝 Convivencia IA»). Los profesores ven todos (los pendientes, marcados) para probarlos.
// El servidor está en conv_ia.js.
(function () {
  'use strict';
  if (window.CONV_IA) return;
  const $ = id => document.getElementById(id);
  const escT = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const snd = n => { try { if (window.SND) SND.play(n); } catch (e) {} };
  const esProfe = () => sessionStorage.getItem('rol') === 'profesor';
  const uidEst = () => sessionStorage.getItem('rol') === 'estudiante' ? (localStorage.getItem('rpgUserId') || '') : '';
  const hdr = () => ({ 'Content-Type': 'application/json', 'x-teacher-token': sessionStorage.getItem('teacherToken') || '' });
  const CARAS = ['', '😞', '😔', '😐', '🙂', '😊'];

  let ESC = [], info = { quedan: null, maxDia: 5 };
  const npcs = [];   // personajes puestos en el mapa

  async function cargar() {
    try {
      const r = await fetch('/api/conv-ia/escenarios?userId=' + encodeURIComponent(uidEst()), { headers: hdr() });
      const d = await r.json();
      ESC = d.escenarios || []; info = d;
      colocar();
    } catch (e) {}
  }
  function colocar() {
    npcs.forEach(n => { const m = MAPS[n._map]; if (m && m.npcs) m.npcs = m.npcs.filter(x => x !== n); });
    npcs.length = 0;
    ESC.forEach(e => {
      const u = e.ubicacion, m = MAPS[u.map]; if (!m) return;
      // si dos personajes eligieron el mismo lugar, el segundo se corre a una casilla libre cercana
      let x = u.x, y = u.y;
      const libre = (a, b) => m.rows[b] && m.rows[b][a] === '.' && !(m.npcs || []).some(o => o.x === a && o.y === b);
      if (!libre(x, y)) { const c = [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [1, 1], [-1, 1]].find(([dx, dy]) => libre(u.x + dx, u.y + dy)); if (c) { x = u.x + c[0]; y = u.y + c[1]; } }
      const n = {
        name: e.nombre + ' (' + e.curso + ')', body: e.body, hair: e.hair, x, y, dir: u.dir || 'down',
        _map: u.map, _cia: e, go: true, btn: '💬 Conversar con ' + e.nombre, onGo: () => abrir(e),
        lines: [e.icono + ' ' + e.contexto, '🎯 ' + e.mision + (e.soloProfes ? '  (⚠️ Pendiente de validación: solo lo ven los profesores.)' : '')]
      };
      (m.npcs = m.npcs || []).push(n); npcs.push(n);
    });
  }
  cargar();
  setInterval(() => { if (document.visibilityState === 'visible' && !abierto) cargar(); }, 120000);

  // 💭 sobre la cabeza de los personajes que esperan una conversación
  const base = window.CONVIVENCIA || (window.CONVIVENCIA = { drawMap() {}, drawTop() {} });
  const _dt = base.drawTop;
  base.drawTop = function () {
    if (_dt) _dt.apply(this, arguments);
    try {
      npcs.forEach(n => {
        if (n._map !== cur) return;
        ctx.save(); ctx.font = '15px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('💭', n.x * T + 22, n.y * T - 4 + Math.sin(frame / 10 + n.x) * 2);
        if (n._cia.soloProfes) { ctx.font = 'bold 7px Courier New'; ctx.fillStyle = '#c0392b'; ctx.fillText('PENDIENTE', n.x * T + 16, n.y * T + T + 7); }
        ctx.restore();
      });
    } catch (e) {}
  };

  // ---------------------------------------------------------------------------------------------
  //  VENTANA DE CONVERSACIÓN
  // ---------------------------------------------------------------------------------------------
  const css = document.createElement('style');
  css.textContent = `
  #cix{position:fixed;inset:0;z-index:40;display:none;align-items:center;justify-content:center;background:rgba(10,6,30,.75);padding:8px}
  #ciBox{width:min(600px,100%);height:min(640px,100%);display:flex;flex-direction:column;background:linear-gradient(180deg,#22305c,#151d3d);color:#fff;
    border:4px solid #7fb8ff;border-radius:8px;box-shadow:0 0 0 4px #10183a,8px 10px 0 4px #00000077;font-family:"Courier New",monospace;overflow:hidden}
  #ciHead{display:flex;align-items:center;gap:8px;padding:8px 10px;background:#2b3d75;border-bottom:3px solid #7fb8ff;flex:none}
  #ciHead b{font-family:"Press Start 2P",monospace;font-size:10px;line-height:1.5;color:#d6e8ff;text-shadow:2px 2px 0 #000}
  #ciAn{margin-left:auto;display:flex;align-items:center;gap:4px;font-size:12px;font-weight:bold;white-space:nowrap}
  #ciAn .m{display:flex;gap:2px}#ciAn .m i{width:9px;height:12px;border-radius:2px;background:#3b4a7a;display:block}
  #ciAn .m i.on{background:linear-gradient(#7bed9f,#2ecc71)}
  #ciX{font:inherit;font-weight:bold;padding:4px 9px;border:2px solid #fff;border-radius:6px;background:#e74c3c;color:#fff;cursor:pointer}
  #ciCtx{flex:none;padding:7px 10px;background:#121a38;font-size:12px;line-height:1.4;color:#cfe0ff;border-bottom:2px solid #2b3d75}
  #ciLog{flex:1;min-height:0;overflow:auto;padding:10px;display:flex;flex-direction:column;gap:7px}
  .ciM{max-width:82%;padding:7px 10px;border-radius:10px;font-size:14px;line-height:1.4;white-space:pre-wrap;word-break:break-word}
  .ciM.p{align-self:flex-start;background:#fffef5;color:#222;border-bottom-left-radius:2px}
  .ciM.e{align-self:flex-end;background:#3c7be0;color:#fff;border-bottom-right-radius:2px}
  .ciM.s{align-self:center;max-width:95%;background:#5a3d10;color:#ffe9b0;border:2px solid #f1c40f;font-size:13px}
  .ciM.w{align-self:flex-start;background:#fffef5;color:#777;font-style:italic}
  .ciM small{display:block;font-size:10px;opacity:.7;margin-bottom:2px;font-weight:bold}
  #ciFoot{flex:none;padding:8px;border-top:2px solid #2b3d75;display:flex;flex-direction:column;gap:6px}
  #ciRow{display:flex;gap:6px}
  #ciIn{flex:1;font:inherit;font-size:15px;padding:8px;border-radius:6px;border:2px solid #7fb8ff;background:#fff;color:#222;min-width:0}
  #ciSend,#ciEnd,.ciGo{font:inherit;font-weight:bold;font-size:14px;color:#fff;background:#1e6b45;border:2px solid #2ecc71;border-radius:6px;padding:8px 12px;cursor:pointer}
  #ciEnd{background:#5b4691;border-color:#b388ff;font-size:12px;padding:6px 10px;align-self:flex-start}
  #ciSend:disabled,#ciIn:disabled{opacity:.5}
  #ciNota{font-size:10px;color:#9fb6e0;line-height:1.35}
  .ciEv{background:#0f2a1c;border:3px solid #2ecc71;border-radius:6px;padding:10px;font-size:13px;line-height:1.45}
  .ciEv.no{background:#2e2810;border-color:#f1c40f}
  .ciEv h4{margin:0 0 6px;font-size:15px}
  .ciEv ul{margin:6px 0;padding-left:0;list-style:none}.ciEv li{margin:2px 0}`;
  document.head.appendChild(css);
  const cix = document.createElement('div'); cix.id = 'cix';
  cix.innerHTML = '<div id="ciBox"><div id="ciHead"><b id="ciNm"></b><div id="ciAn"></div><button id="ciX" title="Cerrar">✖</button></div>' +
    '<div id="ciCtx"></div><div id="ciLog"></div>' +
    '<div id="ciFoot"><div id="ciRow"><input id="ciIn" maxlength="300" autocomplete="off" placeholder="Escribe lo que le dirías…"><button id="ciSend">Enviar</button></div>' +
    '<button id="ciEnd">✅ Terminar la conversación</button>' +
    '<div id="ciNota">💬 Conversas con un personaje creado con inteligencia artificial para practicar. Tus profesores pueden leer estas conversaciones para cuidarte. Si algo te está pasando de verdad, habla con un adulto de confianza.</div></div></div>';
  document.body.appendChild(cix);

  let abierto = false, C = null;   // C = { esc, conv, animo, quedan, ocupado, terminado }
  function medidor(n) {
    $('ciAn').innerHTML = '<span>Ánimo ' + CARAS[n] + '</span><span class="m">' + [1, 2, 3, 4, 5].map(i => '<i class="' + (i <= n ? 'on' : '') + '"></i>').join('') + '</span>';
  }
  function agregar(tipo, texto, quien) {
    const d = document.createElement('div'); d.className = 'ciM ' + tipo;
    d.innerHTML = (quien ? '<small>' + escT(quien) + '</small>' : '') + escT(texto);
    $('ciLog').appendChild(d); $('ciLog').scrollTop = $('ciLog').scrollHeight;
    return d;
  }
  function bloquear(b) { $('ciIn').disabled = b; $('ciSend').disabled = b; }
  async function api(url, body) {
    const r = await fetch(url, { method: 'POST', headers: hdr(), body: JSON.stringify(Object.assign({ userId: uidEst() }, body)) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(d.error || 'Error de conexión'), { fin: d.fin });
    return d;
  }
  async function abrir(e) {
    if (abierto) return;
    abierto = true; uiLock = true; try { DIRS.forEach(k => { keys[k] = false; }); } catch (x) {}
    C = { esc: e, conv: null, animo: 2, quedan: info.maxTurnos || 8, ocupado: false, terminado: false };
    $('ciNm').textContent = e.icono + ' ' + e.nombre + ' · ' + e.curso;
    $('ciCtx').innerHTML = escT(e.contexto) + '<br><b style="color:#ffd84a">🎯 ' + escT(e.mision) + '</b>' + (e.soloProfes ? '<br><b style="color:#ff9f9f">⚠️ Pendiente de validación (modo profesor).</b>' : '');
    $('ciLog').innerHTML = ''; medidor(2); $('ciEnd').style.display = ''; $('ciRow').style.display = '';
    cix.style.display = 'flex'; bloquear(true);
    const w = agregar('w', '…', e.nombre);
    try {
      const d = await api('/api/conv-ia/iniciar', { escenario: e.id });
      C.conv = d.conv; C.quedan = d.maxTurnos; w.remove();
      agregar('p', d.saludo, e.nombre); medidor(d.animo);
      bloquear(false); setTimeout(() => $('ciIn').focus(), 50);
      cargar();
    } catch (err) {
      w.remove(); agregar('s', '⚠️ ' + err.message); $('ciEnd').style.display = 'none'; $('ciRow').style.display = 'none';
    }
  }
  async function enviar() {
    if (!C || !C.conv || C.ocupado || C.terminado) return;
    const t = $('ciIn').value.trim(); if (!t) return;
    C.ocupado = true; bloquear(true); $('ciIn').value = '';
    agregar('e', t, 'Tú');
    const w = agregar('w', 'escribiendo…', C.esc.nombre);
    try {
      const d = await api('/api/conv-ia/turno', { conv: C.conv, mensaje: t });
      w.remove();
      if (d.sistema) { agregar('s', d.sistema); if (d.reintentar) { const ms = [...$('ciLog').querySelectorAll('.ciM.e')]; if (ms.length) ms[ms.length - 1].remove(); } }
      if (d.respuesta) { agregar('p', d.respuesta, C.esc.nombre); snd('blip'); }
      if (d.animo && d.animo !== C.animo) { if (d.animo > C.animo) snd('correct'); C.animo = d.animo; }
      medidor(C.animo);
      C.quedan = d.quedan;
      if (d.fin) { await terminar(); return; }
      if (C.quedan <= 2 && C.quedan > 0) agregar('s', 'Te quedan ' + C.quedan + ' mensaje' + (C.quedan === 1 ? '' : 's') + '.');
    } catch (err) {
      w.remove(); agregar('s', '⚠️ ' + err.message);
      if (err.fin) { await terminar(); return; }
    }
    C.ocupado = false; if (!C.terminado) { bloquear(false); $('ciIn').focus(); }
  }
  async function terminar() {
    if (!C || !C.conv || C.terminado) return;
    C.terminado = true; C.ocupado = true; bloquear(true); $('ciEnd').style.display = 'none'; $('ciRow').style.display = 'none';
    const w = agregar('w', 'Revisando cómo te fue…', '');
    try {
      const d = await api('/api/conv-ia/terminar', { conv: C.conv });
      w.remove();
      if (d.player) { me = d.player; try { drawHud(); } catch (e) {} }
      const it = [['escucho', '👂 Escuchaste'], ['pregunto', '❓ Preguntaste cómo se sentía'], ['valido', '💛 Validaste lo que sentía'], ['acompano', '🤝 Ofreciste compañía o ayuda'], ['adulto', '🙋 Sugeriste buscar a un adulto de confianza']];
      const ok = it.filter(([k]) => d[k]);
      const ev = document.createElement('div'); ev.className = 'ciEv' + (d.logrado ? '' : ' no');
      ev.innerHTML = '<h4>' + (d.logrado ? '💚 ¡' + escT(C.esc.nombre) + ' se siente mejor!' : '🟡 ' + escT(C.esc.nombre) + ' todavía lo está pasando mal') + ' ' + CARAS[d.animoFinal || C.animo] + '</h4>' +
        (ok.length ? '<ul>' + ok.map(([, t]) => '<li>✅ ' + t + '</li>').join('') + '</ul>' : '') +
        (d.juzgo ? '<p>⚠️ En algún momento juzgaste o le quitaste importancia a lo que sentía.</p>' : '') +
        '<p>' + escT(d.comentario) + '</p><p style="color:#9fe8ff">💡 ' + escT(d.mejorar) + '</p>' +
        (d.reward ? '<p style="color:#ffd84a"><b>+' + d.reward + ' 📝 anotación positiva</b></p>' : '') +
        '<button class="ciGo" id="ciOk">Volver al colegio ▶</button>';
      $('ciLog').appendChild(ev); $('ciLog').scrollTop = $('ciLog').scrollHeight;
      snd(d.logrado ? 'mission' : 'click');
      if (d.reward) toast('📝 +1 por acompañar a ' + C.esc.nombre + ' 💚');
      $('ciOk').onclick = cerrar; setTimeout(() => { try { $('ciOk').focus(); } catch (e) {} }, 50);
    } catch (err) {
      w.remove(); agregar('s', '⚠️ ' + err.message);
      const b = document.createElement('button'); b.className = 'ciGo'; b.textContent = 'Volver al colegio ▶'; b.onclick = cerrar; $('ciLog').appendChild(b);
    }
  }
  function cerrar() {
    cix.style.display = 'none'; abierto = false; uiLock = false; C = null;
    try { DIRS.forEach(k => { keys[k] = false; }); } catch (e) {}
  }
  $('ciSend').onclick = enviar;
  $('ciIn').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); enviar(); } });
  $('ciEnd').onclick = () => { if (C && C.conv && confirm('¿Terminar la conversación con ' + C.esc.nombre + '?')) terminar(); };
  $('ciX').onclick = () => {
    if (C && C.conv && !C.terminado && C.quedan < (info.maxTurnos || 8)) { if (!confirm('¿Salir? La conversación quedará sin terminar.')) return; }
    cerrar();
  };
  addEventListener('keydown', e => { if (abierto && e.key === 'Escape') { $('ciX').click(); e.preventDefault(); } }, true);

  window.CONV_IA = { cargar, escenarios: () => ESC };
})();
