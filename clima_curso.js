// ===== CLIMA DEL CURSO 🌳 (convivencia · etapa 3: meta colectiva) =====
// Se carga al final de index.html, DESPUÉS de convivencia_mundo.js:  <script src="clima_curso.js"></script>
// Usa del juego: MAPS, MAP, cur, p, T, V, ctx, rect, frame, me, say, toast, talking, uiLock, locked, keys, DIRS, drawHud, action.
//
// · Un TERMÓMETRO pequeño arriba a la derecha (dentro del colegio) muestra el clima del curso.
// · El ÁRBOL DEL CURSO, en el patio (entre los dos árboles de arriba), se seca, brota o florece según el clima.
//   Mirándolo y pulsando Espacio se ve el detalle:
//     🥀 seco      → MISIÓN DE REPARACIÓN: cada estudiante puede dejar 1 mensaje de cuidado al día (+1 📝) hasta repararlo.
//     🌱 brotando  → cómo hacerlo florecer.
//     🌸 florecido → FIESTA DEL CURSO: banderines y confeti en el patio, y un regalo de +2 📝 al día para cada estudiante.
// · El clima lo calcula el servidor (convivencia_mundo.js) con las decisiones de TODO el curso: es anónimo,
//   nunca se muestra quién decidió qué.
(function () {
  'use strict';
  if (window.CLIMA_CURSO || !MAPS.patio) return;
  const LUGARES = (window.CONV_MUNDO && CONV_MUNDO.LUGARES) || ['pasillo', 'piso2', 'piso3', 'banos', 'patio', 'pasillo_talleres', 'pasillo_compu'];
  const AX = 16, AY = 2;   // casilla del árbol en el patio
  const $ = id => document.getElementById(id);
  const escT = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const snd = n => { try { if (window.SND) SND.play(n); } catch (e) {} };
  const uidEst = () => sessionStorage.getItem('rol') === 'estudiante' ? (localStorage.getItem('rpgUserId') || '') : '';
  const INFO = {
    seco:      { emoji: '🥀', nombre: 'Seco',       color: '#d35400', txt: 'El árbol se está secando' },
    brotando:  { emoji: '🌱', nombre: 'Brotando',   color: '#27ae60', txt: 'El árbol está brotando' },
    florecido: { emoji: '🌸', nombre: '¡Florecido!', color: '#e84393', txt: '¡El árbol floreció!' }
  };

  // ---------------------------------------------------------------------------------------------
  //  EL ÁRBOL EN EL PATIO
  // ---------------------------------------------------------------------------------------------
  if (MAPS.patio.rows[AY][AX] === '.') MAPS.patio.rows[AY] = MAPS.patio.rows[AY].slice(0, AX) + 'A' + MAPS.patio.rows[AY].slice(AX + 1);
  MAPS.patio.hint += ' · 🌳 árbol del curso (arriba, al centro)';

  let C = null;   // último clima recibido: { clima, nivel, decisiones, reparaciones, faltan, mensajes, opciones, yo }
  let nivelAntes = sessionStorage.getItem('climaNivel') || '';
  async function cargar() {
    try {
      const d = await (await fetch('/api/conv-mundo/clima?userId=' + encodeURIComponent(uidEst()))).json();
      if (d && typeof d.clima === 'number') aplicar(d);
    } catch (e) {}
  }
  function aplicar(d) {
    C = d;
    if (nivelAntes && nivelAntes !== d.nivel) {
      if (d.nivel === 'florecido') { toast('🌸 ¡El árbol del curso floreció! Hay fiesta en el patio 🎉'); snd('levelup'); }
      else if (d.nivel === 'seco') { toast('🥀 El clima del curso bajó: ¡hay una misión de reparación en el árbol del patio!'); snd('wrong'); }
      else if (nivelAntes === 'seco') { toast('🌱 ¡Entre todos repararon el árbol del curso! Vuelve a brotar'); snd('mission'); }
    }
    nivelAntes = d.nivel;
    try { sessionStorage.setItem('climaNivel', d.nivel); } catch (e) {}
    if (panelAbierto) pintarPanel();
  }
  cargar();
  setInterval(() => { if (document.visibilityState === 'visible') cargar(); }, 60000);
  addEventListener('conv-mundo-decision', () => setTimeout(cargar, 600));

  // ---------------------------------------------------------------------------------------------
  //  DIBUJO
  // ---------------------------------------------------------------------------------------------
  const elipse = (x, y, rx, ry, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); };
  function arbol() {
    const nv = C ? C.nivel : 'brotando', X = AX * T + T / 2, Y = AY * T;
    elipse(X, Y + T - 2, 26, 6, 'rgba(0,0,0,.18)');
    rect(X - 5, Y + 4, 10, T - 6, '#7a4a21'); rect(X - 5, Y + 4, 3, T - 6, '#9a6334');   // tronco
    rect(X - 9, Y + T - 6, 18, 4, '#6b3e1e');
    if (nv === 'seco') {   // ramas peladas y pocas hojas secas que caen
      ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      [[-16, -14], [14, -16], [-8, -22], [6, -24], [0, -26]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.moveTo(X, Y + 6); ctx.lineTo(X + dx, Y + dy); ctx.stroke(); });
      [[-14, -12], [12, -15], [3, -24]].forEach(([dx, dy]) => elipse(X + dx, Y + dy, 4, 3, '#c0832a'));
      for (let i = 0; i < 3; i++) { const k = ((frame + i * 70) % 210) / 210; elipse(X - 18 + i * 16 + Math.sin(k * 9 + i) * 5, Y - 18 + k * 44, 3, 2, '#d68910'); }
    } else {
      const v1 = nv === 'florecido' ? '#2e8b57' : '#3c9d5d', v2 = nv === 'florecido' ? '#3cb371' : '#57b36f';
      elipse(X, Y - 10, 24, 18, v1); elipse(X - 12, Y - 2, 13, 11, v1); elipse(X + 12, Y - 2, 13, 11, v1); elipse(X, Y - 20, 15, 11, v2);
      if (nv === 'florecido') {
        [[-14, -12], [10, -18], [-4, -24], [16, -4], [-17, 0], [2, -6], [-8, -14], [13, -12]].forEach(([dx, dy], i) => {
          elipse(X + dx, Y + dy, 3.5, 3.5, i % 2 ? '#ff9ff3' : '#fd79a8'); elipse(X + dx, Y + dy, 1.3, 1.3, '#fff3b0');
        });
        ctx.save(); ctx.fillStyle = '#fff3b0'; ctx.font = 'bold 11px Courier New';
        ctx.fillText('✦', X - 30, Y - 14 + Math.sin(frame / 9) * 3); ctx.fillText('✦', X + 24, Y - 24 + Math.sin(frame / 7 + 2) * 3); ctx.restore();
      } else {
        [[-10, -14], [8, -20], [12, -6]].forEach(([dx, dy]) => elipse(X + dx, Y + dy, 3, 2, '#a3e4a3'));   // brotes
      }
    }
    // letrero
    ctx.save(); ctx.font = 'bold 7px Courier New'; ctx.textAlign = 'center';
    const t = 'ÁRBOL DEL CURSO', w = ctx.measureText(t).width + 8;
    ctx.fillStyle = '#5c3a1a'; ctx.fillRect(X - w / 2, Y + T + 1, w, 10);
    ctx.fillStyle = '#fff3b0'; ctx.fillText(t, X, Y + T + 9); ctx.restore();
    if (C && C.nivel !== 'brotando') {   // anillo que llama la atención: hay reparación o fiesta
      ctx.save(); ctx.strokeStyle = C.nivel === 'seco' ? 'rgba(230,126,34,' : 'rgba(253,121,168,';
      ctx.strokeStyle += (0.45 + 0.35 * Math.sin(frame / 10)).toFixed(2) + ')'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(X, Y + T - 2, 30, 8, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
  }
  const COLS = ['#e74c3c', '#f1c40f', '#3498db', '#2ecc71', '#9b59b6', '#e67e22', '#fd79a8'];
  function fiesta() {   // banderines y confeti sobre la cancha
    for (let x = 8; x < 28; x++) {
      const X = x * T, Y = 3 * T + 4;
      ctx.strokeStyle = '#555'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X, Y + (x % 2 ? 3 : 0)); ctx.lineTo(X + T, Y + (x % 2 ? 0 : 3)); ctx.stroke();
      ctx.fillStyle = COLS[x % COLS.length]; ctx.beginPath(); ctx.moveTo(X + 6, Y + 2); ctx.lineTo(X + 22, Y + 2); ctx.lineTo(X + 14, Y + 14); ctx.closePath(); ctx.fill();
    }
    for (let i = 0; i < 40; i++) {
      const sx = (i * 97) % (20 * T) + 8 * T, k = ((frame * (0.6 + (i % 5) * 0.15)) + i * 53) % (12 * T);
      rect(sx + Math.sin((frame + i * 20) / 15) * 8, 4 * T + k, 3, 4, COLS[i % COLS.length]);
    }
  }
  function termometro() {   // en coordenadas de pantalla, arriba a la derecha
    if (!C || !LUGARES.includes(cur)) return;
    const inf = INFO[C.nivel] || INFO.brotando, W = 136, H = 20, x = 480 - W - 6, y = 6;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 0.92; ctx.fillStyle = '#1d1440';
    ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, W, H, 10); else ctx.rect(x, y, W, H); ctx.fill();
    ctx.strokeStyle = inf.color; ctx.lineWidth = 2; ctx.stroke(); ctx.globalAlpha = 1;
    ctx.font = '12px sans-serif'; ctx.textBaseline = 'middle'; ctx.fillText(inf.emoji, x + 5, y + H / 2 + 1);
    ctx.font = 'bold 8px Courier New'; ctx.fillStyle = '#e6ddff'; ctx.fillText('CURSO', x + 22, y + H / 2 + 1);
    const bx = x + 54, bw = 52;
    rect(bx, y + 7, bw, 6, '#3c2d7a');
    const g = ctx.createLinearGradient(bx, 0, bx + bw, 0); g.addColorStop(0, '#d35400'); g.addColorStop(0.5, '#27ae60'); g.addColorStop(1, '#e84393');
    ctx.fillStyle = g; ctx.fillRect(bx, y + 7, bw * C.clima / 100, 6);
    [C.umbrales.seco, C.umbrales.flor].forEach(u => rect(bx + bw * u / 100, y + 5, 1, 10, 'rgba(255,255,255,.7)'));
    ctx.fillStyle = '#fff'; ctx.textAlign = 'right'; ctx.fillText(C.clima + '%', x + W - 6, y + H / 2 + 1);
    ctx.restore();
  }
  const base = window.CONVIVENCIA || (window.CONVIVENCIA = { drawMap() {}, drawTop() {} });
  const _dm = base.drawMap, _dt = base.drawTop;
  base.drawMap = function () { if (_dm) _dm.apply(this, arguments); try { if (cur === 'patio') arbol(); } catch (e) { console.error(e); } };
  base.drawTop = function () {
    if (_dt) _dt.apply(this, arguments);
    try { if (cur === 'patio' && C && C.nivel === 'florecido') fiesta(); termometro(); } catch (e) { console.error(e); }
  };

  // ---------------------------------------------------------------------------------------------
  //  PANEL DEL ÁRBOL
  // ---------------------------------------------------------------------------------------------
  const css = document.createElement('style');
  css.textContent = `
  #clx{position:fixed;inset:0;z-index:39;display:none;align-items:center;justify-content:center;background:rgba(10,6,30,.72);padding:10px}
  #clBox{width:min(560px,100%);max-height:100%;overflow:auto;background:linear-gradient(180deg,#1f3d2c,#14261c);color:#fff;border:4px solid #7bd389;border-radius:6px;
    box-shadow:0 0 0 4px #10301c,8px 10px 0 4px #00000077;font-family:"Courier New",monospace;padding:12px}
  #clBox h3{margin:0 0 8px;font-family:"Press Start 2P",monospace;font-size:11px;line-height:1.5;color:#d8f5dc;text-shadow:2px 2px 0 #000;display:flex;gap:8px;align-items:center}
  #clBox h3 .x{margin-left:auto;font:inherit;font-family:"Courier New",monospace;font-weight:bold;font-size:13px;padding:3px 9px;border:2px solid #fff;border-radius:6px;background:#2f6b45;color:#fff;cursor:pointer}
  #clBox .big{display:flex;gap:12px;align-items:center;background:#0e1d15;border:2px solid #2f6b45;border-radius:6px;padding:10px;margin-bottom:8px}
  #clBox .big .e{font-size:42px;line-height:1}
  #clBox .big b{font-size:16px}
  #clBox .bar{height:12px;background:#2b2b2b;border-radius:6px;position:relative;margin-top:6px;overflow:hidden}
  #clBox .bar i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(90deg,#d35400,#27ae60,#e84393)}
  #clBox .bar u{position:absolute;top:0;bottom:0;width:2px;background:#fff8}
  #clBox p{margin:5px 0;font-size:13px;line-height:1.45;color:#dff3e3}
  #clBox .card{border:2px solid #2f6b45;border-radius:6px;padding:9px;margin:8px 0;background:#0e1d15}
  #clBox .card.rep{border-color:#e67e22;background:#2b1a0c}
  #clBox .card.fies{border-color:#fd79a8;background:#2b0f1f}
  #clBox .card h4{margin:0 0 5px;font-size:14px;color:#ffd84a}
  #clBox .msgs{display:grid;gap:5px;margin-top:6px}
  #clBox button.m,#clBox button.go{font:inherit;font-weight:bold;font-size:13px;text-align:left;color:#fff;background:#2f6b45;border:2px solid #7bd389;border-radius:6px;padding:7px 10px;cursor:pointer;box-shadow:0 3px 0 #0a140e}
  #clBox button.go{background:#a8326e;border-color:#fd79a8}
  #clBox button:disabled{opacity:.5;cursor:wait}
  #clBox .anon{font-size:12px;color:#a8d8b2;font-style:italic}
  #clBox .nota{font-size:11px;color:#9fc7a8;margin-top:8px;line-height:1.35}`;
  document.head.appendChild(css);
  const clx = document.createElement('div'); clx.id = 'clx'; clx.innerHTML = '<div id="clBox"></div>'; document.body.appendChild(clx);
  let panelAbierto = false;

  function pintarPanel() {
    const box = $('clBox');
    if (!C) { box.innerHTML = '<h3>🌳 Árbol del curso<button class="x" id="clX">✖</button></h3><p>Cargando…</p>'; $('clX').onclick = cerrar; return; }
    const inf = INFO[C.nivel] || INFO.brotando, est = !!uidEst(), yo = C.yo || {};
    let h = '<h3>🌳 Árbol del curso<button class="x" id="clX">✖</button></h3>' +
      '<div class="big"><span class="e">' + inf.emoji + '</span><div style="flex:1"><b>Clima del curso: ' + C.clima + '% · ' + escT(inf.nombre) + '</b>' +
      '<div class="bar"><i style="width:' + C.clima + '%"></i><u style="left:' + C.umbrales.seco + '%"></u><u style="left:' + C.umbrales.flor + '%"></u></div></div></div>' +
      '<p>Este árbol crece con las decisiones de <b>todo el curso</b>: cuando alguien ayuda, frena una burla o avisa a un adulto. Se seca cuando miramos para el lado o nos sumamos al daño.</p>' +
      '<p class="anon">Nadie sabe quién decidió qué: el árbol es de todos. 💚</p>' +
      '<p>Esta semana: <b>' + C.decisiones + '</b> decisiones del curso · <b>' + C.reparaciones + '</b> mensajes de cuidado.</p>';
    if (C.nivel === 'seco') {
      h += '<div class="card rep"><h4>🛠️ Misión de reparación</h4><p>El árbol se está secando, pero entre todos lo podemos reparar. Cada estudiante puede dejar <b>un mensaje de cuidado al día</b> (+1 📝). Las buenas decisiones en el colegio también ayudan.</p>' +
        '<p>Faltan aproximadamente <b>' + C.faltan + '</b> mensajes para que vuelva a brotar.</p>';
      if (!est) h += '<p class="anon">Modo profesor: solo vista.</p>';
      else if (yo.reparoHoy) h += '<p>✅ Hoy ya dejaste tu mensaje. ¡Gracias! Invita a tus compañeros a dejar el suyo.</p>';
      else h += '<p><b>Elige tu mensaje:</b></p><div class="msgs">' + (C.opciones || []).map((m, i) => '<button class="m" data-m="' + i + '">' + escT(m) + '</button>').join('') + '</div>';
      h += '</div>';
    } else if (C.nivel === 'florecido') {
      h += '<div class="card fies"><h4>🎉 ¡Fiesta del curso!</h4><p>El curso cuidó la convivencia y el árbol floreció. Hay banderines y confeti en el patio para todos.</p>';
      if (!est) h += '<p class="anon">Modo profesor: solo vista.</p>';
      else if (yo.regaloHoy) h += '<p>✅ Hoy ya recibiste tu regalo. ¡Vuelve mañana si sigue florecido!</p>';
      else h += '<button class="go" id="clRegalo">🎁 Recibir el regalo del curso (+2 📝)</button>';
      h += '</div>';
    } else {
      h += '<div class="card"><h4>🌸 ¿Cómo hacerlo florecer?</h4><p>Si el clima llega a <b>' + C.umbrales.flor + '%</b>, el árbol florece y hay fiesta en el patio con un regalo para cada estudiante.</p>' +
        '<p>Si baja de <b>' + C.umbrales.seco + '%</b>, se abre una misión de reparación que el curso resuelve en conjunto.</p></div>';
    }
    if ((C.mensajes || []).filter(Boolean).length) h += '<div class="card"><h4>💌 Mensajes en el árbol</h4>' + C.mensajes.filter(Boolean).map(m => '<p>· ' + escT(m) + '</p>').join('') + '</div>';
    h += '<div class="nota">El clima toma en cuenta los últimos 7 días.</div>';
    box.innerHTML = h;
    $('clX').onclick = cerrar;
    box.querySelectorAll('button.m').forEach(b => { b.onclick = () => enviar('/api/conv-mundo/reparar', { mensaje: +b.dataset.m }); });
    if ($('clRegalo')) $('clRegalo').onclick = () => enviar('/api/conv-mundo/regalo', {});
  }
  async function enviar(url, extra) {
    $('clBox').querySelectorAll('button:not(.x)').forEach(b => { b.disabled = true; });
    try {
      const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ userId: uidEst() }, extra)) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || 'Error de conexión');
      if (d.player) { me = d.player; try { drawHud(); } catch (e) {} }
      toast(url.endsWith('regalo') ? '🎁 ¡Regalo del curso! +' + d.reward + ' 📝' : '💌 ¡Gracias por cuidar el árbol del curso! +1 📝');
      snd('mission');
      aplicar(d);
    } catch (e) { toast('⚠️ ' + e.message); cargar(); }
  }
  function abrir() {
    panelAbierto = true; uiLock = true; try { DIRS.forEach(k => { keys[k] = false; }); } catch (e) {}
    clx.style.display = 'flex'; pintarPanel(); cargar();
  }
  function cerrar() {
    panelAbierto = false; clx.style.display = 'none'; uiLock = false;
    try { DIRS.forEach(k => { keys[k] = false; }); } catch (e) {}
  }
  addEventListener('keydown', e => { if (panelAbierto && e.key === 'Escape') { cerrar(); e.preventDefault(); } }, true);

  const _action = action;
  action = function () {
    if (cur === 'patio' && !talking && !p.moving && !locked && !uiLock) {
      const [dx, dy] = V[p.dir];
      if (p.x + dx === AX && p.y + dy === AY) { snd('blip'); abrir(); return; }
    }
    return _action.apply(this, arguments);
  };

  window.CLIMA_CURSO = { cargar, abrir, estado: () => C };
})();
