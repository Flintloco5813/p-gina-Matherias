// ===== 📊 ESTADÍSTICAS DE APRENDIZAJE del estudiante (☰ Menú del jugador → «📊 Estadísticas de aprendizaje») =====
// Se carga al final de index.html (antes de mapa.js):  <script src="mi_aprendizaje.js"></script>
// Muestra SUS datos (servidor: mi_aprendizaje.js · POST /api/mi-aprendizaje): sugerencias de qué hacer, dominio de cada
// asignatura (de la más descendida a la mejor), temas para reforzar y temas que domina, preguntas para volver a intentar
// y convivencia escolar (decisiones y conversaciones de empatía). Todo sale de sus respuestas en los chatbots y en convivencia.
(function () {
  'use strict';
  if (window.MI_APRENDIZAJE) return;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const NIV = {
    domina:   ['🟢 Dominio', '#2ecc71'],
    avanza:   ['🟡 En progreso', '#f1c40f'],
    refuerza: ['🔴 Por reforzar', '#e74c3c'],
    pocos:    ['⚪ Pocos datos', '#8e8aa8']
  };

  const css = document.createElement('style');
  css.textContent = `
  #ma{position:fixed;inset:0;z-index:38;display:none;align-items:center;justify-content:center;background:rgba(10,6,30,.78);padding:10px}
  #maBox{width:min(860px,100%);max-height:100%;display:flex;flex-direction:column;background:linear-gradient(180deg,#2d1f5c,#1d1440);color:#fff;border:4px solid #f5c542;border-radius:6px;
    box-shadow:0 0 0 4px #4a2a00,8px 10px 0 4px #00000077;font-family:"Courier New",monospace;overflow:hidden}
  #maHead{display:flex;align-items:center;gap:8px;padding:8px 12px;background:#3c2d7a;border-bottom:3px solid #f5c542;flex:none}
  #maHead b{flex:1;font-family:"Press Start 2P",monospace;font-size:11px;color:#ffd84a;text-shadow:2px 2px 0 #000}
  #maHead button{font:inherit;font-weight:bold;padding:6px 10px;border:2px solid #fff;border-radius:6px;color:#fff;cursor:pointer;background:#e74c3c}
  #maBody{overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:10px}
  .maSec{background:#120c2c;border:2px solid #4b3b8f;border-radius:4px;padding:10px}
  .maSec h4{margin:0 0 8px;font-family:"Press Start 2P",monospace;font-size:9px;color:#9fe8ff;letter-spacing:.5px;line-height:1.6}
  .maTop{display:flex;align-items:center;gap:14px;flex-wrap:wrap}
  .maRing{width:92px;height:92px;border-radius:50%;display:flex;align-items:center;justify-content:center;flex:none;position:relative}
  .maRing span{position:absolute;inset:9px;border-radius:50%;background:#120c2c;display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:bold;font-size:20px}
  .maRing small{font-size:9px;color:#cdbcff}
  .maNums{display:flex;gap:8px;flex-wrap:wrap}
  .maNums div{background:#2d1f5c;border:2px solid #4b3b8f;border-radius:4px;padding:6px 9px;font-weight:bold;font-size:13px;text-align:center}
  .maNums small{display:block;font-size:10px;color:#cdbcff;font-weight:normal}
  .maSug{display:grid;gap:6px}
  .maSug div{display:flex;gap:8px;align-items:flex-start;background:#2d1f5c;border-left:4px solid #ffd84a;border-radius:4px;padding:8px;font-size:13px;line-height:1.45}
  .maSug div b{font-size:18px;line-height:1}
  .maMat{display:grid;grid-template-columns:minmax(120px,170px) 1fr auto;gap:6px 10px;align-items:center;font-size:13px}
  .maMat .nm{font-weight:bold}
  .maMat .nm small{display:block;font-weight:normal;font-size:10px;color:#cdbcff}
  .maBar{height:16px;background:#2c2450;border:2px solid #4b3b8f;border-radius:8px;overflow:hidden;position:relative}
  .maBar i{position:absolute;left:0;top:0;bottom:0;border-radius:6px}
  .maBar em{position:absolute;inset:0;font-style:normal;font-size:10px;font-weight:bold;display:flex;align-items:center;justify-content:center;text-shadow:1px 1px 0 #000}
  .maTag{font-size:10px;font-weight:bold;padding:3px 6px;border-radius:10px;white-space:nowrap;color:#111}
  .maChips{display:flex;flex-wrap:wrap;gap:6px}
  .maChips span{font-size:12px;font-weight:bold;padding:5px 8px;border-radius:12px;border:2px solid}
  .maRep{display:grid;gap:6px}
  .maRep div{background:#2d1f5c;border-radius:4px;padding:7px 9px;font-size:12px;line-height:1.4}
  .maRep b{color:#ffd84a}
  .maVacio{color:#cdbcff;font-size:12px}
  .maNota{color:#cdbcff;font-size:11px;line-height:1.4}
  .maMat.maT{grid-template-columns:auto 1fr auto}
  @media (max-width:600px){ .maMat{grid-template-columns:1fr auto} .maMat .maBar{grid-column:1 / -1;order:3} .maMat.maT{grid-template-columns:auto 1fr auto;gap:6px 8px} .maMat.maT .maBar{grid-column:auto;order:0} .maRing{width:74px;height:74px} }
  `;
  document.head.appendChild(css);

  const ov = document.createElement('div'); ov.id = 'ma';
  ov.innerHTML = '<div id="maBox"><div id="maHead"><b>📊 MIS ESTADÍSTICAS DE APRENDIZAJE</b><button type="button" id="maX">✖ Cerrar</button></div><div id="maBody"></div></div>';
  document.body.appendChild(ov);
  const body = ov.querySelector('#maBody');
  let abierto = false, lockPrevio = false;

  function barra(pct, color) {
    const v = pct == null ? 0 : pct;
    return '<div class="maBar"><i style="width:' + v + '%;background:' + color + '"></i><em>' + (pct == null ? 'sin datos' : pct + '%') + '</em></div>';
  }
  // 3725 s → «1 h 02 min» · 300 s → «5 min» · 20 s → «menos de 1 min»
  function fmtT(seg) {
    seg = Math.round(seg || 0); if (!seg) return '0 min';
    if (seg < 60) return 'menos de 1 min';
    const h = Math.floor(seg / 3600), m = Math.floor(seg % 3600 / 60);
    return h ? h + ' h ' + String(m).padStart(2, '0') + ' min' : m + ' min';
  }
  function seccionTiempo(t) {
    if (!t) return '';
    const max = Math.max(1, ...t.chats.map(c => c.seg));
    let h = '<div class="maSec"><h4>⏱️ MI TIEMPO DE JUEGO</h4>' +
      '<div class="maNums"><div>🎮 ' + fmtT(t.total) + '<small>jugando en total</small></div><div>💬 ' + fmtT(t.enChats) + '<small>en los chatbots' + (t.total ? ' (' + Math.min(100, Math.round(100 * t.enChats / t.total)) + '%)' : '') + '</small></div>' +
      '<div>🚪 ' + t.ingresos + '<small>' + (t.ingresos === 1 ? 'vez que entraste' : 'veces que entraste') + '</small></div>' +
      (t.audiovisual ? '<div>🎬 ' + fmtT(t.audiovisual) + '<small>en la Sala Audiovisual</small></div>' : '') + '</div>';
    h += '<div style="margin:10px 0 6px;font-weight:bold;font-size:13px">💬 Tiempo en cada chatbot</div><div class="maMat maT">' + t.chats.map(c =>
      '<div class="nm">' + c.emoji + ' ' + esc(c.nombre) + '</div>' +
      '<div class="maBar"><i style="width:' + (c.seg ? Math.max(3, 100 * c.seg / max) : 0) + '%;background:#5dade2"></i></div>' +
      '<span class="maTag" style="background:' + (c.seg ? '#9fe8ff' : '#8e8aa8') + '">' + (c.seg ? fmtT(c.seg) : 'aún no entras') + '</span>').join('') + '</div>' +
      '<div class="maNota" style="margin-top:6px">El tiempo suma solo mientras el juego está abierto y a la vista.</div></div>';
    return h;
  }
  function pintar(d) {
    const g = d.global || {}, col = g.pct == null ? '#8e8aa8' : g.pct >= 80 ? '#2ecc71' : g.pct >= 60 ? '#f1c40f' : '#e74c3c';
    let h = '';
    // resumen
    h += '<div class="maSec"><div class="maTop"><div class="maRing" style="background:conic-gradient(' + col + ' ' + (g.pct || 0) * 3.6 + 'deg,#2c2450 0)"><span>' + (g.pct == null ? '–' : g.pct + '%') + '<small>logro</small></span></div>' +
      '<div style="flex:1;min-width:200px"><div style="font-weight:bold;font-size:16px;margin-bottom:6px">' + esc(d.nombre) + (g.tend === 1 ? ' · 📈 vas subiendo' : g.tend === -1 ? ' · 📉 bajaste esta semana' : '') + '</div>' +
      '<div class="maNums"><div>✅ ' + (g.bTotal || 0) + '<small>respuestas buenas</small></div><div>❌ ' + (g.m || 0) + '<small>respuestas malas</small></div><div>💡 ' + (g.p || 0) + '<small>pistas pedidas</small></div></div></div></div>' +
      '<div class="maNota" style="margin-top:8px">Sale de tus respuestas en los chatbots de cada asignatura y en convivencia escolar. El % de logro cuenta las respuestas desde que se empezaron a registrar las malas.</div></div>';
    h += seccionTiempo(d.tiempo);
    // sugerencias
    h += '<div class="maSec"><h4>💡 SUGERENCIAS PARA TI</h4><div class="maSug">' + (d.sugerencias || []).map(s => '<div><b>' + s.e + '</b><span>' + esc(s.t) + '</span></div>').join('') + '</div></div>';
    // dominio por asignatura
    h += '<div class="maSec"><h4>📚 DOMINIO DE CADA ASIGNATURA <span style="color:#cdbcff">(de la más descendida a la mejor)</span></h4>';
    if (!(d.materias || []).length) h += '<div class="maVacio">Todavía no respondes ejercicios en los chatbots. ¡Entra a una sala de clases y conversa con el profesor! 🏫</div>';
    else h += '<div class="maMat">' + d.materias.map((m, i) => {
      const n = NIV[m.nivel] || NIV.pocos;
      return '<div class="nm">' + m.emoji + ' ' + esc(m.nombre) + (i === 0 && m.nivel === 'refuerza' ? ' ⬇️' : '') + '<small>' + m.bTotal + ' ✅ · ' + m.m + ' ❌ · ' + m.p + ' 💡' + (m.delta ? ' · ' + (m.delta > 0 ? '📈 +' : '📉 ') + m.delta + ' esta semana' : '') + (m.seg ? ' · ⏱️ ' + fmtT(m.seg) : '') + '</small></div>' +
        barra(m.pct, n[1]) + '<span class="maTag" style="background:' + n[1] + '">' + n[0] + '</span>';
    }).join('') + '</div>';
    h += '</div>';
    // reforzar y dominas
    const chips = (l, borde) => l.map(t => '<span style="border-color:' + borde + '">' + t.emoji + ' ' + esc(t.tema) + ' · ' + t.pct + '% <small style="font-weight:normal;color:#cdbcff">(' + t.b + '✅ ' + t.m + '❌)</small></span>').join('');
    h += '<div class="maSec"><h4>🎯 LO QUE TIENES QUE REFORZAR</h4>' + ((d.reforzar || []).length ? '<div class="maChips">' + chips(d.reforzar, '#e74c3c') + '</div>' : ((d.materias || []).length ? '<div class="maVacio">¡Ningún tema descendido por ahora! 🎉 (se cuenta con 2 o más respuestas por tema)</div>' : '<div class="maVacio">Cuando respondas ejercicios en los chatbots, aquí verás los temas que te cuestan más.</div>')) + '</div>';
    h += '<div class="maSec"><h4>🏆 LO QUE DOMINAS</h4>' + ((d.dominas || []).length ? '<div class="maChips">' + chips(d.dominas, '#2ecc71') + '</div>' : '<div class="maVacio">Responde bien 3 o más ejercicios de un tema (85% o más) y aparecerá aquí. 💪</div>') + '</div>';
    // repasar
    if ((d.repasar || []).length) h += '<div class="maSec"><h4>🔁 PREGUNTAS PARA VOLVER A INTENTAR</h4><div class="maRep">' + d.repasar.map(q =>
      '<div>' + q.emoji + ' <b>' + esc(q.titulo || q.matNombre) + '</b> · ' + q.m + ' ❌ ' + q.b + ' ✅' + (q.p ? ' · ' + q.p + ' 💡' : '') + '<br>' + esc(q.txt) + '</div>').join('') +
      '</div><div class="maNota" style="margin-top:6px">Pídela de nuevo en el chatbot de esa asignatura. ¡Equivocarse es parte de aprender! 💪</div></div>';
    // convivencia
    h += '<div class="maSec"><h4>🤝 CONVIVENCIA ESCOLAR</h4>';
    const c = d.convivencia, e = d.empatia;
    if (!c && !e) h += '<div class="maVacio">Todavía no hay decisiones ni conversaciones de convivencia. Recorre el colegio: cuando veas que alguien lo pasa mal, acércate y ayuda. 💚</div>';
    if (c) {
      const lg = { logra: ['🟢 Logrado', '#2ecc71'], proceso: ['🟡 En proceso', '#f1c40f'], apoyo: ['🔴 Necesita apoyo', '#e74c3c'], pocos: ['⚪ Pocos datos', '#8e8aa8'] }[c.logro] || NIV.pocos;
      h += '<div class="maMat"><div class="nm">🏫 Decisiones en el colegio<small>' + c.bien + ' buenas · ' + c.regular + ' regulares · ' + c.mal + ' malas' + (c.porReparar ? ' · ' + c.reparadas + '/' + c.porReparar + ' reparadas' : '') + '</small></div>' + barra(c.pct, lg[1]) + '<span class="maTag" style="background:' + lg[1] + '">' + lg[0] + '</span></div>';
    }
    if (e) {
      h += '<div style="margin-top:10px;font-weight:bold;font-size:13px">🗣️ Conversaciones de empatía: ' + e.logradas + ' de ' + e.total + ' lograste que tu compañero se sintiera mejor</div>';
      h += '<div class="maMat" style="margin-top:6px">' + e.habilidades.map(x => '<div class="nm" style="font-weight:normal">' + esc(x.nombre) + '<small>' + x.veces + ' de ' + e.total + '</small></div>' + barra(x.pct, x.pct >= 70 ? '#2ecc71' : x.pct >= 40 ? '#f1c40f' : '#e74c3c') + '<span></span>').join('') + '</div>';
      if (e.consejo) h += '<div class="maNota" style="margin-top:6px">💬 Consejo de tu última conversación: ' + esc(e.consejo) + '</div>';
    }
    h += '</div>';
    body.innerHTML = h;
  }

  async function abrir() {
    if (abierto) return;
    const pm = document.getElementById('pm');
    if (pm && pm.style.display === 'flex' && typeof closeMenu === 'function') closeMenu();
    lockPrevio = false; abierto = true; uiLock = true;
    try { Object.keys(keys).forEach(k => keys[k] = false); } catch (e) {}
    ov.style.display = 'flex'; body.innerHTML = '<div class="maVacio" style="padding:20px;text-align:center">📊 Calculando tus estadísticas…</div>';
    try {
      const r = await fetch('/api/mi-aprendizaje', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId: localStorage.getItem('rpgUserId') || '' }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || 'Error de conexión');
      if (abierto) pintar(d);
    } catch (e) { body.innerHTML = '<div class="maVacio" style="padding:20px;text-align:center">⚠️ ' + esc(e.message) + '</div>'; }
  }
  function cerrar() {
    if (!abierto) return;
    abierto = false; ov.style.display = 'none'; uiLock = lockPrevio;
    try { Object.keys(keys).forEach(k => keys[k] = false); } catch (e) {}
  }
  ov.querySelector('#maX').onclick = cerrar;
  ov.addEventListener('click', e => { if (e.target === ov) cerrar(); });
  addEventListener('keydown', e => { if (abierto && e.key === 'Escape') cerrar(); });

  // botón en el ☰ Menú del jugador (después del mapa)
  if (typeof renderMenu === 'function') {
    const _rm = renderMenu;
    renderMenu = function () {
      _rm.apply(this, arguments);
      try {
        const b = document.getElementById('pmBody'); if (!b || document.getElementById('pmAprend')) return;
        const sec = document.createElement('div'); sec.className = 'pmSec'; sec.id = 'pmAprend';
        sec.innerHTML = '<h4>📊 ESTADÍSTICAS DE APRENDIZAJE</h4><div class="pmBt"><button type="button" id="pmAprendB">📊 Ver mis estadísticas · qué reforzar</button></div>';
        const ref = document.getElementById('pmMapa') || b.querySelector('.pmSec');
        if (ref) ref.after(sec); else b.prepend(sec);
        sec.querySelector('#pmAprendB').onclick = () => abrir();
      } catch (e) {}
    };
  }
  window.MI_APRENDIZAJE = { abrir, cerrar };
})();
