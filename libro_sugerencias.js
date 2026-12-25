// ===== LIBRO DE SUGERENCIAS 📖 · Centro de Estudiantes =====
// Se carga DESPUÉS de centro_estudiantes.js: <script src="libro_sugerencias.js"></script>
// En la sala del Centro de Estudiantes, junto a la urna de votación, hay un atril con un libro grande (Ł).
// Mirándolo y pulsando ESPACIO (o A) se abre: estudiantes y profesores escriben sugerencias o actividades para el colegio,
// las leen y las apoyan 👍. Los profesores cambian el estado (en revisión, aprobada, realizada…) y responden.
// Servidor: sugerencias.js (rutas /api/sugerencias...). Usa del juego: MAPS, cur, p, V, T, MAP, ctx, rect, frame, talking,
// locked, uiLock, action, dibujarLlaves, toast, LOGROS.
(function () {
  'use strict';
  const ROOM = 'centro';
  if (!MAPS[ROOM] || !window.LOGROS) return;
  const BX = 17, BY = 4;                                   // posición del atril (a la derecha, sobre la urna · sala de 23 de ancho)
  const r = MAPS[ROOM].rows[BY];
  MAPS[ROOM].rows[BY] = r.slice(0, BX) + 'Ł' + r.slice(BX + 1);
  MAPS[ROOM].hint += ' · 📖 LIBRO DE SUGERENCIAS (atril de la derecha): escribe tus ideas para el colegio';
  // Diego Núñez (CEE) ahora invita a escribir en el libro
  const diego = (MAPS[ROOM].npcs || []).find(n => /^Diego Núñez/.test(n.name));
  if (diego) diego.lines = diego.lines.concat(['¡Escríbela en el LIBRO DE SUGERENCIAS 📖! Está en el atril de la derecha, junto a la urna. Ahí también puedes apoyar 👍 las ideas de tus compañeros y profesores.']);

  const isT = () => sessionStorage.getItem('rol') === 'profesor';
  const uid = () => localStorage.getItem('rpgUserId') || '';
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const fecha = ms => new Date(ms).toLocaleDateString('es-CL', { day: 'numeric', month: 'short' });

  // ---------------------------------------------------------------------------------------------
  //  DIBUJO: atril de madera con el libro abierto
  // ---------------------------------------------------------------------------------------------
  function atril() {
    const X = BX * T, Y = BY * T, br = 0.5 + 0.5 * Math.sin(frame / 14);
    ctx.save(); ctx.globalAlpha = 0.25 + 0.3 * br; ctx.fillStyle = '#ffe28a'; ctx.beginPath(); ctx.ellipse(X + 16, Y + 26, 17, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    rect(X + 13, Y + 14, 6, 14, '#6d4c2f'); rect(X + 8, Y + 26, 16, 4, '#5a3d24');          // pie del atril
    rect(X + 2, Y + 6, 28, 10, '#8b5a2b');                                                     // tabla inclinada
    rect(X + 3, Y + 1, 13, 12, '#fffaf0'); rect(X + 16, Y + 1, 13, 12, '#fdf3dc');            // páginas
    rect(X + 15, Y + 1, 2, 12, '#c9a46a');
    for (let i = 0; i < 4; i++) { rect(X + 5, Y + 3 + i * 2.5, 9, 1, '#9aa'); rect(X + 18, Y + 3 + i * 2.5, 9, 1, '#9aa'); }
    rect(X + 21, Y + 1, 2, 9, '#e74c3c');                                                      // cinta marcapáginas
    ctx.save(); ctx.font = 'bold 8px "Courier New", monospace'; ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillText('SUGERENCIAS', X + 17, Y - 3); ctx.fillStyle = '#ffd84a'; ctx.fillText('SUGERENCIAS', X + 16, Y - 4); ctx.restore();
    if (!talking && !uiLock) { ctx.save(); ctx.font = '13px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('✍️', X + 4, Y - 6 + Math.sin(frame / 9) * 2); ctx.restore(); }
  }
  const _ll = dibujarLlaves;
  dibujarLlaves = function () {
    _ll.apply(this, arguments);
    try { if (cur === ROOM) atril(); } catch (e) { console.error(e); }
  };

  // ---------------------------------------------------------------------------------------------
  //  EL LIBRO (ventana)
  // ---------------------------------------------------------------------------------------------
  const css = document.createElement('style');
  css.textContent = `
    .sgTop{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
    .sgTop .sgT{flex:1 1 220px;font-size:13px;line-height:1.45;color:#e6ddff}
    .sgFil{display:flex;gap:4px;flex-wrap:wrap;margin:8px 0}
    .sgFil button{font:inherit;font-size:12px;font-weight:bold;color:#fff;background:#3c2d7a;border:2px solid #8e7be0;border-radius:14px;padding:3px 9px;cursor:pointer}
    .sgFil button.sel{background:#f0a500;border-color:#fff3c4;color:#3a2200}
    .sgFil select{font:inherit;font-size:12px;font-weight:bold;color:#fff;background:#3c2d7a;border:2px solid #8e7be0;border-radius:14px;padding:3px 6px}
    .sgCard{background:#fffaf0;color:#2b2140;border:3px solid #c9a46a;border-left:8px solid #f0a500;border-radius:4px;padding:10px 12px;margin-bottom:8px;box-shadow:0 3px 0 #120c2c}
    .sgCard.act{border-left-color:#2ecc71}
    .sgCard.profe{background:#eef6ff}
    .sgCh{display:inline-block;font-size:11px;font-weight:bold;padding:2px 7px;border-radius:10px;margin:0 4px 4px 0;background:#ead9b8;color:#5a3d24}
    .sgCh.sug{background:#ffe8b0;color:#7a4b00}.sgCh.act{background:#c9f2d9;color:#11643a}
    .sgCh.e-nueva{background:#e3e7ff;color:#2d3a8c}.sgCh.e-revision{background:#fff1c2;color:#7a5a00}.sgCh.e-aprobada{background:#c9f2d9;color:#11643a}.sgCh.e-realizada{background:#ffd84a;color:#3a2200}.sgCh.e-no{background:#e5e5e5;color:#555}
    .sgTit{font-weight:bold;font-size:16px;margin:2px 0 4px;word-break:break-word}
    .sgTx{font-size:14px;line-height:1.5;white-space:pre-wrap;word-break:break-word}
    .sgPie{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:8px;font-size:12px;color:#6b5a7a}
    .sgPie .sgAu{flex:1;min-width:0}
    .sgB{font:inherit;font-size:12px;font-weight:bold;border:2px solid #8e7be0;background:#fff;color:#3c2d7a;border-radius:14px;padding:4px 10px;cursor:pointer}
    .sgB.on{background:#3c2d7a;color:#fff}
    .sgB.del{border-color:#e74c3c;color:#c0392b}
    .sgResp{margin-top:8px;background:#e8f8ef;border:2px solid #2ecc71;border-radius:4px;padding:7px 9px;font-size:13px;line-height:1.45;white-space:pre-wrap}
    .sgResp b{display:block;font-size:12px;color:#11643a;margin-bottom:2px}
    .sgProf{margin-top:8px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;border-top:1px dashed #c9a46a;padding-top:8px}
    .sgProf select,.sgProf textarea{font:inherit;font-size:13px;border:2px solid #8e7be0;border-radius:6px;padding:5px;background:#fff;color:#2b2140}
    .sgProf textarea{flex:1 1 100%;min-height:52px;resize:vertical}
    .sgForm{display:grid;gap:8px}
    .sgForm label{font-size:13px;font-weight:bold;color:#ffd84a;display:grid;gap:4px}
    .sgForm small{font-weight:normal;color:#cdbcff}
    .sgForm input,.sgForm textarea,.sgForm select{font:inherit;font-size:14px;padding:8px;border:2px solid #8e7be0;border-radius:6px;background:#120c2c;color:#fff}
    .sgForm textarea{min-height:110px;resize:vertical}
    .sgTipo{display:grid;grid-template-columns:1fr 1fr;gap:6px}
    .sgTipo button{font:inherit;font-size:13px;font-weight:bold;color:#fff;background:#1d1440;border:2px solid #4b3b8f;border-radius:6px;padding:9px 6px;cursor:pointer;line-height:1.35}
    .sgTipo button small{display:block;font-weight:normal;font-size:11px;color:#cdbcff}
    .sgTipo button.sel{background:#3c2d7a;border-color:#ffd84a}
    .sgMsg{font-size:13px;color:#ffb3b3;min-height:0}
    .sgVacio{text-align:center;color:#cdbcff;padding:24px 8px;font-size:14px;line-height:1.6}
  `;
  document.head.appendChild(css);

  const S = { lista: [], cats: [], estados: {}, tipo: 'todas', estado: '', orden: 'recientes', mias: false, body: null };

  async function api(url, body) {
    const h = { 'Content-Type': 'application/json' };
    if (isT()) h['x-teacher-token'] = sessionStorage.getItem('teacherToken') || '';
    const r = await fetch(url, body ? { method: 'POST', headers: h, body: JSON.stringify(Object.assign({ userId: uid() }, body)) } : { headers: h });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || 'Error de conexión. Intenta de nuevo.');
    return d;
  }

  async function abrir() {
    LOGROS.abrirMG({ titulo: '📖 LIBRO DE SUGERENCIAS', juego: {} });
    S.body = document.getElementById('mgBody');
    S.body.innerHTML = '<div class="mgCard"><p>Abriendo el libro… 📖</p></div>';
    if (window.SND) try { SND.play('click'); } catch (e) {}
    await recargar();
  }
  async function recargar() {
    try {
      const d = await api('/api/sugerencias?userId=' + encodeURIComponent(uid()));
      S.lista = d.lista; S.cats = d.categorias; S.estados = d.estados; S.archivo = d.almacenamiento === 'archivo'; S.correo = !!d.correo;
      pintar();
    } catch (e) { S.body.innerHTML = '<div class="mgCard"><p>⚠️ ' + esc(e.message) + '</p></div>'; }
  }

  function filtrada() {
    let l = S.lista.slice();
    if (S.tipo !== 'todas') l = l.filter(x => x.tipo === S.tipo);
    if (S.estado) l = l.filter(x => x.estado === S.estado);
    if (S.mias) l = l.filter(x => x.mio);
    if (S.orden === 'apoyos') l.sort((a, b) => b.apoyos - a.apoyos || b.at - a.at);
    return l;
  }
  function tarjeta(x) {
    const prof = isT();
    let h = '<div class="sgCard' + (x.tipo === 'actividad' ? ' act' : '') + (x.rol === 'profesor' ? ' profe' : '') + '" data-id="' + x.id + '">' +
      '<span class="sgCh ' + (x.tipo === 'actividad' ? 'act">🎉 Actividad' : 'sug">💡 Sugerencia') + '</span>' +
      '<span class="sgCh">' + esc(x.categoria) + '</span>' +
      '<span class="sgCh e-' + x.estado + '">' + esc(S.estados[x.estado] || x.estado) + '</span>' +
      '<div class="sgTit">' + esc(x.titulo) + '</div><div class="sgTx">' + esc(x.texto) + '</div>' +
      (x.respuesta ? '<div class="sgResp"><b>💬 Respuesta de ' + esc(x.respuesta.autor) + ' · ' + fecha(x.respuesta.at) + '</b>' + esc(x.respuesta.texto) + '</div>' : '') +
      '<div class="sgPie"><span class="sgAu">✍️ ' + esc(x.autor) + (x.rol === 'profesor' ? ' (profesor/a)' : '') + ' · ' + fecha(x.at) + '</span>' +
      '<button class="sgB' + (x.yoApoyo ? ' on' : '') + '" data-a="apoyar">👍 ' + (x.yoApoyo ? 'Apoyas' : 'Apoyar') + ' · ' + x.apoyos + '</button>' +
      (x.puedeBorrar ? '<button class="sgB del" data-a="borrar">🗑️</button>' : '') + '</div>';
    if (prof) {
      h += '<div class="sgProf"><select data-a="estado">' + Object.entries(S.estados).map(([k, v]) => '<option value="' + k + '"' + (k === x.estado ? ' selected' : '') + '>' + esc(v) + '</option>').join('') + '</select>' +
        '<span style="font-size:12px;color:#6b5a7a">Cambia el estado o responde:</span>' +
        '<textarea data-a="resp" maxlength="500" placeholder="Respuesta para la comunidad (opcional). Ej: ¡Buena idea! La conversaremos en el consejo de profesores.">' + esc(x.respuesta ? x.respuesta.texto : '') + '</textarea>' +
        '<button class="sgB on" data-a="guardar">💾 Guardar respuesta</button></div>';
    }
    return h + '</div>';
  }
  function pintar() {
    const B = S.body; if (!B) return;
    const l = filtrada();
    const n = { sug: S.lista.filter(x => x.tipo === 'sugerencia').length, act: S.lista.filter(x => x.tipo === 'actividad').length, ok: S.lista.filter(x => x.estado === 'realizada').length };
    B.innerHTML =
      '<div class="mgCard"><div class="sgTop"><div class="sgT">📖 <b style="color:#ffd84a">Libro de Sugerencias del Centro de Estudiantes</b><br>¿Qué mejorarías del colegio? ¿Qué actividad te gustaría hacer? Escríbela aquí: estudiantes y profesores leen las propuestas y apoyan 👍 las que más les gustan.' +
      '<br><small style="color:#cdbcff">💡 ' + n.sug + ' sugerencias · 🎉 ' + n.act + ' actividades · ✅ ' + n.ok + ' realizadas</small></div>' +
      '<button class="mgBtn go" id="sgNueva">✍️ Escribir una propuesta</button></div></div>' +
      (isT() && S.archivo ? '<div class="mgCard"><p>⚠️ Falta la tabla «sugerencias» en Supabase: si el servidor se reinicia, los mensajes se pueden perder (instrucciones en sugerencias.js).</p></div>' : '') +
      '<div class="sgFil">' +
      [['todas', '📚 Todas'], ['sugerencia', '💡 Sugerencias'], ['actividad', '🎉 Actividades']].map(([k, t]) => '<button data-f="tipo" data-v="' + k + '" class="' + (S.tipo === k ? 'sel' : '') + '">' + t + '</button>').join('') +
      '<button data-f="orden" class="' + (S.orden === 'apoyos' ? 'sel' : '') + '">' + (S.orden === 'apoyos' ? '👍 Más apoyadas' : '🕒 Más recientes') + '</button>' +
      '<button data-f="mias" class="' + (S.mias ? 'sel' : '') + '">🙋 Mis propuestas</button>' +
      '<select data-f="estado"><option value="">Todos los estados</option>' + Object.entries(S.estados).map(([k, v]) => '<option value="' + k + '"' + (S.estado === k ? ' selected' : '') + '>' + esc(v) + '</option>').join('') + '</select></div>' +
      '<div class="sgMsg" id="sgMsg"></div>' +
      (l.length ? l.map(tarjeta).join('') : '<div class="sgVacio">' + (S.lista.length ? 'No hay propuestas con ese filtro.' : 'El libro está en blanco… ✨<br>¡Sé el primero en escribir una idea para el colegio!') + '</div>');
    B.querySelector('#sgNueva').onclick = formulario;
    B.querySelectorAll('[data-f]').forEach(el => {
      const f = el.dataset.f;
      if (el.tagName === 'SELECT') el.onchange = () => { S.estado = el.value; pintar(); };
      else el.onclick = () => { if (f === 'tipo') S.tipo = el.dataset.v; if (f === 'orden') S.orden = S.orden === 'apoyos' ? 'recientes' : 'apoyos'; if (f === 'mias') S.mias = !S.mias; pintar(); };
    });
    B.querySelectorAll('.sgCard').forEach(card => {
      const id = card.dataset.id;
      card.querySelectorAll('[data-a]').forEach(el => {
        const a = el.dataset.a;
        if (a === 'apoyar') el.onclick = () => accion('/api/sugerencias/apoyar', { id }, null);
        if (a === 'borrar') el.onclick = () => { if (confirm('¿Borrar esta propuesta del libro? No se puede deshacer.')) accion('/api/sugerencias/borrar', { id }, '🗑️ Propuesta borrada', true); };
        if (a === 'estado') el.onchange = () => accion('/api/sugerencias/estado', { id, estado: el.value }, '✅ Estado actualizado');
        if (a === 'guardar') el.onclick = () => accion('/api/sugerencias/estado', { id, respuesta: card.querySelector('[data-a=resp]').value, autor: autorProfe() }, '💬 Respuesta guardada');
      });
    });
  }
  const autorProfe = () => localStorage.getItem('compuAutor') || localStorage.getItem('sugAutor') || 'Profesor(a)';
  async function accion(url, body, ok, quitar) {
    const m = document.getElementById('sgMsg');
    try {
      const d = await api(url, body);
      if (quitar) S.lista = S.lista.filter(x => x.id !== body.id);
      else if (d.item) S.lista = S.lista.map(x => x.id === d.item.id ? d.item : x);
      const y = S.body.scrollTop; pintar(); S.body.scrollTop = y;
      if (ok) toast(ok);
    } catch (e) { if (m) m.textContent = '⚠️ ' + e.message; }
  }

  function formulario() {
    const B = S.body, prof = isT();
    let tipo = 'sugerencia';
    B.innerHTML = '<div class="mgCard"><h4>✍️ Nueva propuesta para el colegio</h4><div class="sgForm">' +
      '<div class="sgTipo"><button data-t="sugerencia" class="sel">💡 Sugerencia<small>algo que mejorarías del colegio</small></button><button data-t="actividad">🎉 Actividad<small>algo que te gustaría hacer</small></button></div>' +
      '<label>Tema<select id="sgCat">' + S.cats.map(c => '<option>' + esc(c) + '</option>').join('') + '</select></label>' +
      '<label>Título <small>(en pocas palabras)</small><input id="sgTit" maxlength="80" placeholder="Ej: Torneo de ajedrez en los recreos"></label>' +
      '<label>Cuéntanos tu idea <small id="sgCnt">(0/700)</small><textarea id="sgTx" maxlength="700" placeholder="¿Qué propones? ¿Por qué sería bueno para el colegio? ¿Cómo se podría hacer?"></textarea></label>' +
      (S.correo ? '<small>📧 Tu propuesta también le llegará por correo al Centro de Estudiantes.</small>' : '') +
      (prof ? '<label>Tu nombre <small>(profesor/a)</small><input id="sgAut" maxlength="60" value="' + esc(autorProfe()) + '"></label>' : '<small>✍️ Se publicará con tu nombre del juego. Escribe con respeto: todos lo pueden leer 😊</small>') +
      '<div class="sgMsg" id="sgFMsg"></div>' +
      '<div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap"><button class="mgBtn" id="sgCancel">Cancelar</button><button class="mgBtn go" id="sgPub">📌 Publicar en el libro</button></div>' +
      '</div></div>';
    B.scrollTop = 0;
    B.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { tipo = b.dataset.t; B.querySelectorAll('[data-t]').forEach(x => x.classList.toggle('sel', x === b)); });
    const tx = B.querySelector('#sgTx');
    tx.oninput = () => { B.querySelector('#sgCnt').textContent = '(' + tx.value.length + '/700)'; };
    B.querySelector('#sgCancel').onclick = pintar;
    const pub = B.querySelector('#sgPub');
    pub.onclick = async () => {
      const autor = prof ? B.querySelector('#sgAut').value.trim() : '';
      if (prof && autor) try { localStorage.setItem('sugAutor', autor); } catch (e) {}
      pub.disabled = true;
      try {
        const d = await api('/api/sugerencias', { tipo, categoria: B.querySelector('#sgCat').value, titulo: B.querySelector('#sgTit').value, texto: tx.value, autor });
        S.lista.unshift(d.item); S.tipo = 'todas'; S.estado = ''; S.mias = false; S.orden = 'recientes';
        pintar(); toast('📌 ¡Tu propuesta quedó escrita en el libro! Gracias por aportar 💛');
        if (window.SND) try { SND.play('coin'); } catch (e) {}
      } catch (e) { B.querySelector('#sgFMsg').textContent = '⚠️ ' + e.message; pub.disabled = false; }
    };
    setTimeout(() => B.querySelector('#sgTit').focus(), 50);
  }

  // Mirar el atril y pulsar ESPACIO / A
  const _action = action;
  action = function () {
    if (cur === ROOM && !talking && !p.moving && !locked && !uiLock) {
      const [dx, dy] = V[p.dir], row = MAP[p.y + dy];
      if (row && row[p.x + dx] === 'Ł') { abrir(); return; }
    }
    return _action.apply(this, arguments);
  };
  window.LIBRO_SUGERENCIAS = { abrir };
})();
