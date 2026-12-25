// ===== 🌀 TRANSPORTADOR · aparato de muñeca que te teletransporta (skin especial del kiosko, espacio 'gadget') =====
// Se carga DESPUÉS de naturaleza.js y ANTES de mapa.js:  <script src="transportador.js"></script>
// · Se ve en la muñeca del personaje (pantallita que brilla). Se usa desde el 🗺️ mapa: eliges un lugar y tocas
//   «🌀 Teletransportarme». Cada viaje gasta 1 de sus 10 cargas.
// · ☀️ CAJA SOLAR en el 🏕️ camping (junto al camino de entrada): pulsa ESPACIO frente a ella para dejar el
//   transportador cargando. Tarda 1 hora; mientras tanto la caja muestra el avance. Cuando esté listo, pulsa ESPACIO
//   otra vez para retirarlo con 10 cargas (si lo retiras antes de tiempo, no se carga).
// · El servidor (transportador.js) lleva la cuenta: el navegador solo muestra y pide.
// API para mapa.js: window.TRANSPORTADOR = { estado(), refrescar(), usar(id, llegada) }
(function () {
  'use strict';
  if (window.TRANSPORTADOR || typeof MAPS === 'undefined') return;
  const ID = 'gadget_transportador';
  const uid = () => localStorage.getItem('rpgUserId') || '';
  let E = null;                                   // estado del servidor (+ diferencia de reloj)
  let difReloj = 0, fx = null;                    // fx: animación de llegada/salida { x, y, t0, sale }

  async function api(ruta, extra) {
    const r = await fetch('/api/transportador/' + ruta, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ userId: uid() }, extra || {})) });
    const d = await r.json().catch(() => ({}));
    const e = d.estado || (d.tiene !== undefined ? d : null);
    if (e) { E = e; difReloj = (e.now || Date.now()) - Date.now(); }
    if (!r.ok) throw new Error(d.error || 'Error de conexión');
    return d;
  }
  const ahora = () => Date.now() + difReloj;
  async function refrescar() {
    if (sessionStorage.getItem('rol') !== 'estudiante' || !uid()) return E;
    try { await api('estado'); } catch (e) {}
    return E;
  }
  const fmtFalta = ms => { const m = Math.max(0, Math.ceil(ms / 60000)); return m >= 60 ? '1 h' : m + ' min'; };

  // ---------- 🚀 viaje (lo llama el mapa) ----------
  async function usar(id, l) {
    try { await api('usar', { destino: id }); }
    catch (e) { if (typeof toast === 'function') toast(e.message); return false; }
    try { if (window.SND) SND.play('mission'); } catch (e) {}
    fx = { x: p.px, y: p.py, t0: performance.now(), sale: true, mapa: cur };
    locked = true;
    setTimeout(() => {
      locked = false;
      try { warp(l.map, l.x, l.y, l.dir); } catch (e) {}
      setTimeout(() => { fx = { x: p.px, y: p.py, t0: performance.now(), sale: false, mapa: cur }; }, 300);
      const c = E ? E.cargas : 0;
      if (typeof toast === 'function') setTimeout(() => toast('🌀 ¡Teletransportado! Batería: ' + c + '/' + (E ? E.max : 10) + (c === 0 ? ' · 🪫 cárgalo en la ☀️ caja solar del camping' : c <= 2 ? ' · 🔋 queda poca batería' : '')), 650);
    }, 550);
    return true;
  }

  // ---------- 🎨 el aparato en la muñeca ----------
  if (typeof drawPerson === 'function') {
    const _dp = drawPerson;
    drawPerson = function (x, y, body, hair, dir, walk, skin) {
      _dp.apply(this, arguments);
      if (!skin || skin.gadget !== ID) return;
      try {
        const o = walk ? (frame >> 3 & 1) * 2 : 0, brillo = (frame >> 4) & 1;
        const lado = dir === 'left' ? 3 : 25;                  // muñeca que se ve
        if (dir === 'up') return;                               // de espaldas no se ve
        rect(x + lado - 1, y + 17 + (dir === 'left' ? 0 : -o / 4), 6, 4, '#2c3e50');       // pulsera
        rect(x + lado, y + 18 + (dir === 'left' ? 0 : -o / 4), 4, 2, brillo ? '#00e5ff' : '#7df9ff');   // pantallita
        rect(x + lado + 1, y + 16, 1, 1, '#b388ff');                                          // antenita
        if (!walk && (frame % 90) < 18) {                       // quieto: chispitas del aparato
          const k = frame % 90;
          rect(x + lado + 1 + (k % 5) - 2, y + 14 - (k >> 2), 1, 1, '#7df9ff');
          rect(x + lado + 3 - (k % 4), y + 15 - (k >> 3), 1, 1, '#b388ff');
        }
      } catch (e) {}
    };
  }
  // skinOf (index.html) pasa skin.gadget; si es una versión antigua, se agrega aquí
  if (typeof skinOf === 'function') {
    const _so = skinOf;
    skinOf = function () {
      const s = _so.apply(this, arguments), g = (typeof me !== 'undefined' && me && me.skinsEquipped || {}).gadget;
      if (!g) return s;
      return Object.assign(s || {}, { gadget: g });
    };
  }
  if (typeof SLOT_NOMBRE !== 'undefined' && SLOT_NOMBRE && !SLOT_NOMBRE.gadget) SLOT_NOMBRE.gadget = '🌀 Aparatos';

  // ---------- ☀️ caja solar en el camping ----------
  const CAJA = (() => {
    const m = MAPS.camping, NA = window.NATURALEZA && window.NATURALEZA.camping;
    if (!m || !m.rows) return null;
    const rows = m.rows.slice();
    const libre = (x, y) => rows[y] && rows[y][x] === '.' && !(NA && NA.piso[x + ',' + y]);
    // junto al camino de entrada (el camino sube por x = 21 desde la puerta de abajo)
    const cand = [[19, 23], [23, 23], [19, 21], [23, 21], [18, 19], [24, 18], [12, 18], [8, 12]];
    const c = cand.find(([x, y]) => libre(x, y) && (libre(x, y + 1) || libre(x + 1, y) || libre(x - 1, y)));
    if (!c) return null;
    const [x, y] = c;
    rows[y] = rows[y].slice(0, x) + 'Ꞧ' + rows[y].slice(x + 1);     // casilla sólida (ya está en la lista de sólidos)
    m.rows = rows;
    if (NA && NA.A && NA.A[y]) NA.A[y][x] = 'Ꞧ';
    if (cur === 'camping' && typeof MAP !== 'undefined') MAP = m.rows;
    m.hint = (m.hint || '') + ' · ☀️ caja solar para cargar el 🌀 transportador';
    return { x, y };
  })();

  function dibujarCaja(g) {
    if (!CAJA) return;
    const X = CAJA.x * 32, Y = CAJA.y * 32, t = performance.now();
    // panel solar sobre la caja (inclinado hacia el sol)
    g.fillStyle = '#5d6d7e'; g.fillRect(X + 14, Y - 10, 4, 12);
    g.fillStyle = '#1b2a4a'; g.beginPath(); g.moveTo(X - 2, Y - 8); g.lineTo(X + 34, Y - 8); g.lineTo(X + 30, Y - 22); g.lineTo(X + 2, Y - 22); g.closePath(); g.fill();
    g.strokeStyle = '#5dade2'; g.lineWidth = 1;
    for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(X - 2 + i * 9, Y - 8); g.lineTo(X + 2 + i * 7, Y - 22); g.stroke(); }
    g.beginPath(); g.moveTo(X, Y - 15); g.lineTo(X + 32, Y - 15); g.stroke();
    const sol = (Math.sin(t / 400) + 1) / 2;
    g.fillStyle = 'rgba(255,255,255,' + (0.25 + sol * 0.35) + ')'; g.fillRect(X + 6 + sol * 16, Y - 20, 4, 2);
    // caja
    g.fillStyle = '#e1b12c'; g.fillRect(X + 2, Y + 2, 28, 27);
    g.fillStyle = '#c23616'; g.fillRect(X + 2, Y + 2, 28, 4);
    g.fillStyle = '#7f5a00'; g.fillRect(X + 2, Y + 26, 28, 3);
    // pantalla con el estado (de ESTE jugador)
    const enCaja = E && E.enCaja, listo = enCaja && ahora() >= E.listoEn;
    g.fillStyle = '#10131a'; g.fillRect(X + 6, Y + 9, 20, 13);
    if (enCaja) {
      const pct = Math.max(0, Math.min(1, 1 - (E.listoEn - ahora()) / (E.cargaMin * 60000)));
      g.fillStyle = '#2c3e50'; g.fillRect(X + 8, Y + 16, 16, 4);
      g.fillStyle = listo ? '#2ecc71' : '#f1c40f'; g.fillRect(X + 8, Y + 16, Math.round(16 * pct), 4);
      g.fillStyle = listo ? '#2ecc71' : ((t / 500 | 0) % 2 ? '#00e5ff' : '#7df9ff'); g.fillRect(X + 13, Y + 10, 6, 4);   // el aparato adentro
    } else {
      g.fillStyle = '#f1c40f'; g.font = 'bold 9px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('☀', X + 16, Y + 16);
    }
    // letrero
    const txt = enCaja ? (listo ? '✅ ¡CARGADO!' : '⏳ ' + fmtFalta(E.listoEn - ahora())) : '☀️ CARGA SOLAR';
    g.font = 'bold 7px "Courier New", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const w = g.measureText(txt).width + 6;
    g.fillStyle = listo ? 'rgba(30,120,60,.9)' : 'rgba(0,0,0,.65)'; g.fillRect(X + 16 - w / 2, Y - 34, w, 10);
    g.fillStyle = '#fff'; g.fillText(txt, X + 16, Y - 28.5);
  }
  // anillos de teletransporte en el piso (al salir y al llegar)
  function dibujarFx(g) {
    if (!fx || fx.mapa !== cur) return;
    const k = (performance.now() - fx.t0) / 900;
    if (k > 1) { fx = null; return; }
    const cx = fx.x + 16, cy = fx.y + 24;
    for (let i = 0; i < 3; i++) {
      const r = ((k + i / 3) % 1) * 26 + 4;
      g.strokeStyle = 'rgba(0,229,255,' + (1 - k) * 0.9 + ')'; g.lineWidth = 2;
      g.beginPath(); g.ellipse(cx, cy, r, r * 0.45, 0, 0, Math.PI * 2); g.stroke();
    }
    g.fillStyle = 'rgba(179,136,255,' + (1 - k) * 0.35 + ')'; g.fillRect(cx - 10, cy - 34 + (fx.sale ? -k * 10 : k * 10), 20, 34);
  }
  if (typeof dibujarLlaves === 'function') {
    const _dl = dibujarLlaves;
    dibujarLlaves = function () {
      _dl.apply(this, arguments);
      try { if (cur === 'camping') dibujarCaja(ctx); dibujarFx(ctx); } catch (e) {}
    };
  }

  // ESPACIO frente a la caja
  let confirmar = 0;
  const _action = action;
  action = function () {
    if (CAJA && cur === 'camping' && !talking && !p.moving && !locked && !uiLock) {
      const [dx, dy] = V[p.dir];
      if (p.x + dx === CAJA.x && p.y + dy === CAJA.y) { usarCaja(); return; }
    }
    return _action.apply(this, arguments);
  };
  async function usarCaja() {
    const t = (m) => { if (typeof toast === 'function') toast(m); };
    if (sessionStorage.getItem('rol') !== 'estudiante') { t('☀️ Caja solar: aquí los estudiantes cargan su 🌀 transportador (10 viajes por carga, 1 hora).'); return; }
    await refrescar();
    if (!E || !E.tiene) { t('☀️ Caja solar del 🌀 transportador. Cómpralo en el kiosko (150 📝 + 100 💎) y teletranspórtate a donde quieras.'); return; }
    const doble = Date.now() - confirmar < 4000; confirmar = 0;
    try {
      if (E.enCaja) {
        if (ahora() >= E.listoEn) {
          await api('retirar');
          if (typeof loadHud === 'function') loadHud();
          try { if (window.SND) SND.play('mission'); } catch (e) {}
          t('🔋 ¡Cargado al 100%! Te pusiste el 🌀 transportador: 10/10 viajes. Ábrelo desde el 🗺️ mapa.');
        } else if (doble) {
          await api('retirar');
          if (typeof loadHud === 'function') loadHud();
          t('🌀 Retiraste el transportador antes de tiempo: no alcanzó a cargarse (' + E.cargas + '/' + E.max + ').');
        } else {
          const pct = Math.round(100 * (1 - (E.listoEn - ahora()) / (E.cargaMin * 60000)));
          t('⏳ Cargando con el sol… ' + pct + '% · faltan ' + fmtFalta(E.listoEn - ahora()) + ' ☀️ (pulsa ESPACIO otra vez para sacarlo sin cargar)');
          confirmar = Date.now();
        }
        return;
      }
      if (E.cargas >= E.max) { t('🔋 Tu 🌀 transportador ya tiene la batería llena (' + E.cargas + '/' + E.max + ').'); return; }
      if (!doble) { t('☀️ ¿Dejar tu 🌀 transportador cargando? (' + E.cargas + '/' + E.max + ' → 10/10 en 1 hora; mientras carga no lo puedes usar) · pulsa ESPACIO otra vez'); confirmar = Date.now(); return; }
      await api('cargar');
      if (typeof loadHud === 'function') loadHud();
      try { if (window.SND) SND.play('pickup'); } catch (e) {}
      t('🔌 Dejaste el 🌀 transportador en la caja solar ☀️. Vuelve en 1 hora y pulsa ESPACIO para retirarlo cargado.');
    } catch (e) { t(e.message); }
  }

  // estado al día: al entrar y cada cierto tiempo (más seguido en el camping, para el letrero de la caja)
  setTimeout(refrescar, 1500);
  setInterval(() => { if (cur === 'camping' || (E && E.tiene)) refrescar(); }, 60000);
  let ultimoMapa = '';
  setInterval(() => { if (cur !== ultimoMapa) { ultimoMapa = cur; if (cur === 'camping') refrescar(); } }, 1000);

  window.TRANSPORTADOR = { estado: () => E, refrescar, usar, ahora, caja: CAJA };
})();
