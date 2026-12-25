// ===== BIBLIOTECA DEL JUEGO =====
// Se carga DESPUÉS del script principal de index.html (<script src="biblioteca.js"></script>).
// Usa las variables del juego: MAPS, MAP, cur, p, V, T, ctx, rect, uiLock, locked, talking, keys, DIRS, action, extraTiles, patioLines.
(function () {
  const SUBJ_DEFAULT = ['Matemática', 'Lenguaje', 'Ciencias', 'Física', 'Historia', 'Inglés', 'Educación Física', 'Artes', 'Tecnología'];
  const COLORS = ['#e74c3c', '#3498db', '#2ecc71', '#f1c40f', '#9b59b6', '#e67e22', '#1abc9c', '#34495e'];
  const SHORT = { 'Educación Física': 'Ed. Física' };   // nombre corto para el letrero del estante
  let subjects = SUBJ_DEFAULT.slice(), libData = null, libSubject = SUBJ_DEFAULT[0], libOpen = false, libTimer = null;

  // ---------- Mapa de la biblioteca (B = estante, solo se usa en este mapa) ----------
  const BIB = [   // 23 × 11: estantes de pared a pared, todo lo demás corrido 4 casillas al centro
    "#######################",
    "#BBBBBBBBBBBBBBBBBBBBB#",
    "#P...................P#",
    "#R....DDDDD..D..D....R#",   // mesa grande de estudio (x6-10) y dos mesas de ajedrez (x13, x16)
    "#R....DDDDD..........R#",
    "#M...................M#",
    "#M...................M#",
    "#R....DDD.....DDDD...R#",   // mesa de estudio pequeña (x6-8) y mesa larga de la secretaria (x14-17)
    "#R....DDD............R#",
    "#P.q...............q.P#",
    "###########E###########"
  ];
  MAPS.biblioteca = {
    rows: BIB, fl: ['#c9a66b', '#bf9a5e'],
    hint: '📚 Biblioteca · acércate a un estante y pulsa Espacio para sacar guías y documentos · la puerta de abajo vuelve al pasillo',
    warps: { '11,10': ['piso2', 14, 9, 'up'] }
  };
  // Entrada a la biblioteca en la pared inferior del primer piso (x = 10). A la izquierda (x = 4) está la sala del
  // Centro de Estudiantes (ver centro_estudiantes.js).
  MAPS.piso2.rows[9] = '#LLLLLLL.LLLLL.LLLLLLL#';
  MAPS.piso2.rows[10] = '########E#####E########';
  MAPS.piso2.warps['14,10'] = ['biblioteca', 11, 9, 'up'];
  MAPS.piso2.hint += ' · 📚 biblioteca (puerta inferior)';

  // Personas de la biblioteca (dir = hacia dónde miran · roam = hasta cuántas casillas se pasean; la secretaria se queda en su escritorio)
  MAPS.biblioteca.npcs = [
    // Mesa grande de estudio
    { x: 7, y: 2, roam: 2, dir: 'down', name: 'Antonia', body: '#e84393', hair: '#2d1b0e', lines: ['Shhh... 🤫 Estoy repasando interés compuesto.', 'Tip: siempre revisa que la tasa y el tiempo estén en la misma unidad. 📒'] },
    { x: 9, y: 2, roam: 2, dir: 'down', name: 'Benjamín', body: '#0984e3', hair: '#111', lines: ['Estoy haciendo la guía de Ciencias para la prueba. 📘', 'Los estantes de arriba tienen guías de todas las asignaturas. ¡Sácalas!'] },
    { x: 9, y: 5, roam: 2, dir: 'up', name: 'Diego', body: '#6c5ce7', hair: '#d4a017', lines: ['Estoy resumiendo Historia para el control. ✏️', '¡Estudiar en la biblioteca es mucho mejor que en casa!'] },
    // Mesa pequeña de estudio
    { x: 9, y: 7, roam: 2, dir: 'left', name: 'Isidora', body: '#a29bfe', hair: '#111', lines: ['Estoy practicando con los ejercicios de tus compañeros en el chatbot. 💪🔢'] },
    // Ajedrez (mesa 1)
    { x: 12, y: 3, roam: 2, dir: 'right', name: 'Joaquín', body: '#2d3436', hair: '#d4a017', lines: ['Shhh, estoy a punto de darle jaque mate. ♟️', 'El ajedrez también es matemática: ¡pura estrategia!'] },
    { x: 14, y: 3, roam: 2, dir: 'left', name: 'Lucas', body: '#74b9ff', hair: '#111', lines: ['Aún no pierdo... ¿o sí? 😬♟️', 'Si lo piensas, cada jugada es como resolver un problema.'] },
    // Ajedrez (mesa 2)
    { x: 15, y: 3, roam: 2, dir: 'right', name: 'Martina', body: '#fab1a0', hair: '#4a2511', lines: ['Llevo tres partidas ganadas hoy. ♟️👑', 'Mi truco: pensar dos jugadas por adelantado.'] },
    { x: 17, y: 3, roam: 2, dir: 'left', name: 'Nicolás', body: '#55efc4', hair: '#222', lines: ['Es mi turno... déjame pensar. 🤔', 'Si ganas aquí, te ganas el respeto de toda la biblioteca.'] },
    // Secretaria en la mesa larga
    { x: 13, y: 7, dir: 'right', name: 'Secretaria', body: '#e17055', hair: '#4a2511', lines: ['¡Bienvenido a la biblioteca! 📚 Soy la secretaria.', 'En los estantes de arriba hay guías y documentos de cada asignatura. Párate frente a uno y pulsa Espacio.', 'Puedes descargar lo que necesites para estudiar para las pruebas. ¡Y por favor, silencio! 🤫'] }
  ];

  const shelfIdx = x => Math.min(subjects.length - 1, Math.floor((x - 1) * subjects.length / 21));

  // ---------- Dibujo ----------
  // Mesas (se dibujan encima de las casillas 'D' del mapa para que se vean grandes)
  const TABLES = [
    { x: 6, y: 3, w: 5, h: 2, k: 'study' },
    { x: 6, y: 7, w: 3, h: 2, k: 'study' },
    { x: 13, y: 3, w: 1, h: 1, k: 'chess' },
    { x: 16, y: 3, w: 1, h: 1, k: 'chess' },
    { x: 14, y: 7, w: 4, h: 1, k: 'desk' }
  ];
  function drawTables() {
    TABLES.forEach(t => {
      const X = t.x * T, Y = t.y * T, W = t.w * T, H = t.h * T;
      rect(X + 2, Y + H - 2, W - 4, 6, 'rgba(0,0,0,.25)');          // sombra
      rect(X, Y, W, H, '#6b4423');                                    // borde
      rect(X + 2, Y + 2, W - 4, H - 4, t.k === 'desk' ? '#c9a06a' : '#b9824a');
      rect(X + 2, Y + 2, W - 4, 3, '#d9a566');                        // brillo
      if (t.k === 'study') {
        for (let tx = 0; tx < t.w; tx++) for (let ty = 0; ty < t.h; ty++) {
          const cx = X + tx * T, cy = Y + ty * T;
          if ((tx + ty) % 2 === 0) {                                  // hoja con apuntes
            rect(cx + 7, cy + 8, 14, 11, '#fff'); rect(cx + 9, cy + 11, 10, 1, '#999'); rect(cx + 9, cy + 14, 8, 1, '#999');
          } else {                                                    // libro
            rect(cx + 8, cy + 9, 15, 10, COLORS[(tx * 2 + ty) % COLORS.length]); rect(cx + 8, cy + 9, 3, 10, '#0003');
          }
        }
      } else if (t.k === 'chess') {                                   // tablero de ajedrez
        for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) rect(X + 4 + i * 6, Y + 4 + j * 6, 6, 6, (i + j) % 2 ? '#2d2d2d' : '#f1e3c0');
        rect(X + 8, Y + 7, 3, 4, '#111'); rect(X + 14, Y + 8, 3, 3, '#111'); rect(X + 20, Y + 19, 3, 4, '#fff'); rect(X + 9, Y + 20, 3, 3, '#fff');
      } else if (t.k === 'desk') {                                    // computador de la secretaria
        const cx = X + T;
        rect(cx + 5, Y + 1, 22, 15, '#222'); rect(cx + 7, Y + 3, 18, 11, '#7ed6df'); rect(cx + 9, Y + 5, 9, 1, '#fff'); rect(cx + 9, Y + 8, 12, 1, '#fff');
        rect(cx + 13, Y + 16, 6, 3, '#555');
        rect(cx + 5, Y + 21, 22, 6, '#d0d0d0'); rect(cx + 7, Y + 23, 18, 1, '#999');   // teclado
        rect(X + 5, Y + 8, 10, 14, '#fff'); rect(X + 7, Y + 11, 6, 1, '#999');         // bandeja de papeles
        rect(X + 3 * T + 8, Y + 9, 6, 10, '#c0392b'); rect(X + 3 * T + 16, Y + 11, 6, 8, '#3498db'); // timbres/lápices
      }
    });
    ctx.fillStyle = '#4a2e15'; ctx.font = 'bold 10px Courier New'; ctx.fillText('SECRETARÍA', 14 * T + 2, 7 * T - 4);
  }

  const _extraTiles = extraTiles;
  extraTiles = function () {
    _extraTiles();
    if (cur === 'biblioteca') {
      drawTables();
      for (let x = 1; x <= 21; x++) {
        const X = x * T, Y = T, col = COLORS[shelfIdx(x) % COLORS.length];
        rect(X, Y, T, T, '#6b4423');
        rect(X + 2, Y + 2, T - 4, T - 4, '#8b5a2b');
        for (let r = 0; r < 2; r++) {
          const by = Y + 4 + r * 13;
          rect(X + 2, by + 10, T - 4, 2, '#4a2e15');
          for (let b = 0; b < 5; b++) rect(X + 4 + b * 5, by + (b % 2), 4, 10 - (b % 2), b % 2 ? col : '#f5f0e1');
        }
      }
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
      const w = 21 / subjects.length, apretado = subjects.length > 10;
      ctx.font = apretado ? 'bold 10px Courier New' : 'bold 11px Courier New';
      // con muchas asignaturas los letreros se alternan en dos alturas para que no se pisen
      subjects.forEach((s, i) => ctx.fillText(SHORT[s] || s, (1 + w * (i + 0.5)) * T, T * (apretado ? (i % 2 ? 0.9 : 0.42) : 0.7)));
      ctx.textAlign = 'left';
    }
    if (cur === 'piso2') {
      ctx.fillStyle = '#fff'; ctx.font = 'bold 10px Courier New'; ctx.textAlign = 'center'; ctx.fillText('📚 BIBLIOTECA', 14.5 * T, 9 * T - 4); ctx.textAlign = 'left';
    }
  };

  // ---------- Interacción: mirar un estante y pulsar Espacio ----------
  const _action = action;
  action = function () {
    if (cur === 'biblioteca' && !talking && !p.moving && !locked && !uiLock) {
      const [dx, dy] = V[p.dir], x = p.x + dx, y = p.y + dy, row = MAP[y];
      if (row && row[x] === 'B') { openLib(shelfIdx(x)); return; }
    }
    return _action.apply(this, arguments);
  };

  // ---------- Panel ----------
  const css = document.createElement('style');
  css.textContent = `
  #lib{position:fixed;inset:0;z-index:30;background:#8b5a2b;display:none;flex-direction:column;color:#222;font-family:"Courier New",monospace}
  #lHead{display:flex;align-items:center;gap:8px;padding:8px 12px;background:#5c3a1a;color:#fff;font-weight:bold}
  #lHead button{margin-left:auto;font:inherit;font-weight:bold;padding:6px 12px;border:2px solid #fff;border-radius:8px;background:#e74c3c;color:#fff;cursor:pointer}
  #lTabs{display:flex;gap:6px;overflow-x:auto;padding:8px;background:#a9743c;flex:0 0 auto}
  #lTabs button{font:inherit;font-weight:bold;font-size:13px;padding:6px 10px;border:2px solid #5c3a1a;border-radius:8px;background:#e8c9a0;cursor:pointer;white-space:nowrap}
  #lTabs button.on{background:#fff}
  #lTabs i{font-style:normal;background:#2c5282;color:#fff;border-radius:10px;padding:0 6px;margin-left:4px;font-size:11px}
  #lList{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:10px}
  .ldoc{display:flex;align-items:center;gap:10px;background:#fffdf0;border:3px solid #5c3a1a;border-radius:8px;padding:8px 10px;box-shadow:3px 3px 0 #0004}
  .ldoc .ic{font-size:30px}
  .ldoc .inf{flex:1;min-width:0}
  .ldoc .tt{font-weight:bold;font-size:15px;word-break:break-word}
  .ldoc .mt{font-size:11px;color:#666;margin-top:2px;word-break:break-all}
  .ldoc a.dl,.ldoc button{font:inherit;font-weight:bold;font-size:13px;padding:8px 10px;border:2px solid #333;border-radius:8px;background:#2ecc71;color:#111;cursor:pointer;text-decoration:none;white-space:nowrap}
  .ldoc button.rm{background:#fff;margin-left:2px}
  #lEmpty{text-align:center;color:#fff;font-weight:bold;padding:24px}
  #lMsg{padding:4px 12px;background:#5c3a1a;color:#ffeaa7;font-size:12px;min-height:22px}
  #lUp{display:none;gap:8px;align-items:center;flex-wrap:wrap;padding:8px 12px;background:#5c3a1a;color:#fff;font-size:12px}
  #lUp input[type=text]{flex:1 1 160px;font:inherit;font-size:14px;padding:6px;border:2px solid #333;border-radius:6px;min-width:0}
  #lUp input[type=file]{flex:1 1 180px;font:inherit;font-size:12px;color:#fff;min-width:0}
  #lUp button{font:inherit;font-weight:bold;padding:8px 12px;border:3px solid #fff;border-radius:8px;background:#2ecc71;color:#111;cursor:pointer}
  #lUp button:disabled{opacity:.5}
  #lRot{position:absolute;inset:0;z-index:5;background:#1b1b2f;color:#fff;display:none;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center;padding:16px;font-size:15px;line-height:1.6}
  #lRot button{font:inherit;font-weight:bold;font-size:13px;padding:8px 14px;border:2px solid #fff;border-radius:8px;background:#e74c3c;color:#fff;cursor:pointer}
  @media (orientation:landscape) and (pointer:coarse) and (max-height:600px){#lRot{display:flex}}`;
  document.head.appendChild(css);

  const lib = document.createElement('div');
  lib.id = 'lib';
  lib.innerHTML = `
    <div id="lHead"><span>📚 BIBLIOTECA</span><span id="lRole"></span><button id="lClose">✖ Cerrar</button></div>
    <div id="lTabs"></div>
    <div id="lList"></div>
    <div id="lMsg"></div>
    <div id="lUp">
      <input type="text" id="lTitle" maxlength="80" placeholder="Título del documento (ej: Guía de Interés Compuesto)">
      <input type="file" id="lFile" accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.jpg,.jpeg,.png">
      <button id="lSend">⬆ Subir</button>
    </div>
    <div id="lRot"><div style="font-size:56px">📱</div><div><b>¡Gira tu celular!</b><br>Ponlo en <b>modo vertical</b> para usar la biblioteca.</div><button id="lRotX">✖ Cerrar biblioteca</button></div>`;
  document.body.appendChild(lib);

  const $l = id => document.getElementById(id);
  const escL = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const isT = () => sessionStorage.getItem('rol') === 'profesor';
  const fmtDate = t => new Date(t).toLocaleDateString('es-CL', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const fmtSize = b => b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
  const icon = name => {
    const e = (name.split('.').pop() || '').toLowerCase();
    return e === 'pdf' ? '📕' : /^docx?$/.test(e) ? '📘' : /^pptx?$/.test(e) ? '📙' : /^xlsx?$/.test(e) ? '📗' : '🖼️';
  };
  const setMsg = t => { $l('lMsg').textContent = t || ''; };

  async function lapi(url, opts = {}) {
    opts.headers = Object.assign({}, opts.headers || {});
    if (isT()) opts.headers['x-teacher-token'] = sessionStorage.getItem('teacherToken') || '';
    const r = await fetch(url, opts), d = await r.json().catch(() => ({}));
    if (r.status === 401) throw new Error('Tu sesión de profesora venció. Vuelve a entrar como profesora.');
    if (!r.ok) throw new Error(d.error || ('Error de conexión (código ' + r.status + ')'));
    return d;
  }

  function openLib(idx) {
    libOpen = true; uiLock = true; lib.style.display = 'flex'; setMsg('');
    document.body.classList.add('pideVertical');   // se usa en vertical: que no aparezca encima el aviso de «gira a horizontal»
    try { screen.orientation.unlock(); } catch (e) {}
    $l('lRole').textContent = isT() ? '· 👩‍🏫 Profesora' : '· 🎒 Estudiante';
    $l('lUp').style.display = isT() ? 'flex' : 'none';
    if (typeof idx === 'number' && subjects[idx]) libSubject = subjects[idx];
    loadLib(false);
    libTimer = setInterval(() => loadLib(true), 20000);
  }
  function closeLib() {
    libOpen = false; uiLock = false; lib.style.display = 'none'; clearInterval(libTimer);
    document.body.classList.remove('pideVertical');
    if (document.fullscreenElement) { try { screen.orientation.lock('landscape').catch(() => {}); } catch (e) {} }
    DIRS.forEach(k => keys[k] = false);
  }
  async function loadLib(auto) {
    try {
      const d = await lapi('/api/biblioteca');
      libData = d; subjects = d.subjects;
      if (!subjects.includes(libSubject)) libSubject = subjects[0];
      renderLib();
    } catch (e) { if (!auto) setMsg('⚠️ ' + e.message); }
  }
  function renderLib() {
    const tabs = $l('lTabs'); tabs.innerHTML = '';
    subjects.forEach(s => {
      const b = document.createElement('button'); b.textContent = s; if (s === libSubject) b.className = 'on';
      const n = libData.counts[s]; if (n) { const i = document.createElement('i'); i.textContent = n; b.appendChild(i); }
      b.onclick = () => { libSubject = s; renderLib(); };
      tabs.appendChild(b);
    });
    const list = $l('lList'); list.innerHTML = '';
    const docs = (libData.bySubject && libData.bySubject[libSubject]) || [];
    if (!docs.length) {
      list.innerHTML = '<div id="lEmpty">Este estante todavía está vacío en ' + escL(libSubject) + '. 📭' + (isT() ? '<br>¡Sube el primer documento abajo!' : '<br>Vuelve pronto: la profesora subirá material.') + '</div>';
      return;
    }
    docs.forEach(d => {
      const row = document.createElement('div'); row.className = 'ldoc';
      row.innerHTML = '<div class="ic">' + icon(d.fileName) + '</div><div class="inf"><div class="tt">' + escL(d.title) + '</div><div class="mt">' + escL(d.fileName) + ' · ' + fmtSize(d.size) + ' · ' + fmtDate(d.createdAt) + '</div></div>';
      const a = document.createElement('a'); a.className = 'dl'; a.href = '/api/biblioteca/' + d.id + '/download'; a.textContent = '⬇ Descargar'; a.target = '_blank'; a.rel = 'noopener';
      row.appendChild(a);
      if (isT()) {
        const del = document.createElement('button'); del.className = 'rm'; del.textContent = '🗑';
        del.onclick = async () => {
          if (!confirm('¿Borrar "' + d.title + '" de la biblioteca?')) return;
          try { await lapi('/api/biblioteca/' + d.id, { method: 'DELETE' }); setMsg('🗑 Documento borrado.'); loadLib(false); } catch (e) { setMsg('⚠️ ' + e.message); }
        };
        row.appendChild(del);
      }
      list.appendChild(row);
    });
  }

  // ---------- Subida (solo profesora) ----------
  $l('lSend').onclick = async () => {
    const f = $l('lFile').files[0];
    if (!f) { setMsg('⚠️ Elige un archivo primero.'); return; }
    if (libData && f.size > libData.maxMb * 1048576) { setMsg('⚠️ El archivo supera los ' + libData.maxMb + ' MB.'); return; }
    const btn = $l('lSend'); btn.disabled = true; setMsg('Subiendo "' + f.name + '"...');
    try {
      await lapi('/api/biblioteca', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/octet-stream',
          'x-subject': encodeURIComponent(libSubject),
          'x-title': encodeURIComponent($l('lTitle').value),
          'x-filename': encodeURIComponent(f.name)
        },
        body: f
      });
      $l('lTitle').value = ''; $l('lFile').value = '';
      setMsg('✅ Documento guardado en ' + libSubject + '.'); loadLib(false);
    } catch (e) { setMsg('⚠️ ' + e.message); }
    btn.disabled = false;
  };

  $l('lClose').onclick = closeLib;
  $l('lRotX').onclick = closeLib;
  addEventListener('keydown', e => { if (e.key === 'Escape' && libOpen) closeLib(); });

  // Que el panel se ajuste al teclado del celular
  function fitLib() { const vv = window.visualViewport; if (!vv) return; lib.style.top = vv.offsetTop + 'px'; lib.style.height = vv.height + 'px'; lib.style.bottom = 'auto'; }
  if (window.visualViewport) { visualViewport.addEventListener('resize', fitLib); visualViewport.addEventListener('scroll', fitLib); }
  fitLib();
})();
