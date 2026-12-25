// ===== 🛋️ HOGAR (cliente): decorar el depto arrendado · 🛋️ Mueblería en la calle · 🪚 Taller de Carpintería en el pasillo de talleres =====
// Servidor: hogar.js · datos compartidos: hogar_def.js · dibujo de muebles: corredora.js (CORREDORA.dib).
// Se carga después de corredora.js y de tienda_disenos.js.
//   🏠 En un departamento ARRENDADO, los muebles salen de una lista (MAPS['depto_NNN'].hogar) y ocupan casillas «9» (sólidas).
//      El dueño, estando adentro, toca «🛋️ Decorar»: ve el plano completo, toca un mueble para moverlo o guardarlo, pone
//      los que compró y cambia el tamaño de las alfombras. Al guardar, los vecinos que estén de visita lo ven en ~15 s.
//   🛋️ MUEBLERÍA (calle, x = 101..111): vitrina con muebles de muestra, caja con vendedor y catálogo con todo + los muebles
//      diseñados por estudiantes.
//   🪚 CARPINTERÍA (pasillo de talleres, puerta de abajo «CARPINTERÍA»): bancos de trabajo con el editor de muebles.
(function () {
  'use strict';
  if (!window.HOGAR_DEF || !window.CORREDORA || !CORREDORA.dib || MAPS.muebleria) return;
  const HD = window.HOGAR_DEF, DB = CORREDORA.dib, MU = HD.MUEBLES;
  const uid = () => localStorage.getItem('rpgUserId') || '';
  const esEst = () => sessionStorage.getItem('rol') === 'estudiante';
  const escH = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const plata = cr => { cr = Math.max(0, Math.round(cr || 0)); const d = Math.floor(cr / 100), c = cr % 100; return d && c ? d + ' 💎 ' + c + ' 🔹' : d ? d + ' 💎' : c + ' 🔹'; };
  const bloquear = () => { const a = uiLock; uiLock = true; try { Object.keys(keys).forEach(k => keys[k] = false); } catch (e) {} return a; };
  async function api(url, cuerpo, profe) {
    const h = { 'Content-Type': 'application/json' }; if (profe) h['x-teacher-token'] = sessionStorage.getItem('teacherToken') || '';
    const r = await fetch(url, cuerpo ? { method: 'POST', headers: h, body: JSON.stringify(Object.assign({ userId: uid() }, cuerpo)) } : { cache: 'no-store', headers: h });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || 'No se pudo conectar.');
    if (d.player) { me = d.player; try { drawHud(); } catch (e) {} }
    return d;
  }
  const sonar = () => { try { if (window.SND) SND.play('coin'); } catch (e) {} };

  // ---------------------------------------------------------------------------------------------
  //  0) Imágenes de muebles de carpintería (cuadrícula de 16 px por casilla → se dibuja al doble)
  // ---------------------------------------------------------------------------------------------
  const IMG = {};
  function imgDe(k, d) {
    if (IMG[k]) return IMG[k];
    if (!d || !d.grid) return null;
    const gw = 16 * d.w, gh = 16 * d.h, c = document.createElement('canvas'); c.width = gw * 2; c.height = gh * 2;
    const g = c.getContext('2d');
    for (let i = 0; i < d.grid.length; i++) { const ch = d.grid[i]; if (ch === '.') continue; g.fillStyle = HD.PALETA[ch] || '#000'; g.fillRect((i % gw) * 2, Math.floor(i / gw) * 2, 2, 2); }
    return (IMG[k] = c);
  }
  const DIS = {};                                                     // clave «c:id» → { w, h, grid, n }
  const infoDe = k => MU[k] || (DIS[k] ? Object.assign({ cat: 'piso', e: '🪚' }, DIS[k]) : null);

  // ---------------------------------------------------------------------------------------------
  //  1) 🏠 Distribución de un depto arrendado
  // ---------------------------------------------------------------------------------------------
  const numDe = id => { const m = /^depto_(\d{3})$/.exec(id || ''); return m && DB.UNI[+m[1]] && DB.BASE[id] ? +m[1] : 0; };
  const tipoDe = num => DB.UNI[num] && DB.UNI[num].tipo;
  // 🔄 medidas de un mueble según su giro (r impar = se intercambian ancho y largo)
  const medidas = (it, f) => { f = f || infoDe(it.k); return f && f.cat === 'piso' && (it.r || 0) % 2 ? [f.h, f.w] : [it.w || (f && f.w) || 1, it.h || (f && f.h) || 1]; };
  const vmDe = (ch, x, y, w, h) => { const v = {}; for (let j = 0; j < h; j++) v[y + j] = ' '.repeat(x) + ch.repeat(w); return v; };
  function compilar(items) {
    const L = { piso: [], alf: [], muro: [] };
    items.forEach((it, i) => {
      const f = infoDe(it.k); if (!f) return;
      if (f.cat === 'alfombra') L.alf.push({ k: it.k, x: it.x, y: it.y, w: it.w || f.w, h: it.h || f.h, i });
      else if (f.cat === 'muro') L.muro.push({ k: it.k, x: it.x, y: it.y, i });
      else {
        const [w, h] = medidas(it, f), o = { k: it.k, x: it.x, y: it.y, w, h, w0: f.w, h0: f.h, r: (it.r || 0) % 4, ch: f.ch || 'c', i };
        if (/^c:/.test(it.k)) o.img = imgDe(it.k, f); else if (o.ch.length === 1) o.vm = vmDe(o.ch, it.x, it.y, f.w, f.h);
        L.piso.push(o);
      }
    });
    L.piso.sort((a, b) => (a.y + a.h) - (b.y + b.h));
    return L;
  }
  function aplicar(id, items) {                                       // pone los muebles en el mapa (casillas «9» = sólidas)
    const M = MAPS[id], num = numDe(id); if (!M || !num) return;
    const base = HD.cascara(tipoDe(num)), filas = base.map(r => r.split(''));
    items.forEach(it => { const f = infoDe(it.k); if (!f || f.cat !== 'piso') return; const [mw, mh] = medidas(it, f); for (let dy = 0; dy < mh; dy++) for (let dx = 0; dx < mw; dx++) if (filas[it.y + dy] && filas[it.y + dy][it.x + dx] === '.') filas[it.y + dy][it.x + dx] = '9'; });
    { const pn = panelDe(num); if (filas[pn.y] && filas[pn.y][pn.x] === '.') filas[pn.y][pn.x] = '9'; }
    filas.forEach((r, i) => { M.rows[i] = r.join(''); });          // se cambia el mismo arreglo (MAP lo usa)
    M.hogar = compilar(items); M.hogarItems = items;
    if (!/panel brillante/.test(M.hint)) M.hint = M.hint.replace(' · salida abajo', ' · 🛋️ para decorar, usa el panel brillante junto a la entrada · salida abajo');
  }
  // 📐 panel de decoración: un atril brillante al lado izquierdo de la entrada (casilla sólida)
  const panelDe = num => { const e = HD.PLANTAS[tipoDe(num)].entrada; return { x: e[0] - 1, y: e[1] }; };
  function dibujarPanel() {
    const num = numDe(cur); if (!num || !MAPS[cur].hogar) return;
    const { x, y } = panelDe(num), X = x * T, Y = y * T, R = DB.R, f = (Math.sin(frame / 12) + 1) / 2, mio = H.id === cur && H.mio;
    if (mio) DB.circ(X + 16, Y + 6, 16 + f * 6, 'rgba(255,214,10,' + (0.2 + f * 0.25).toFixed(2) + ')');
    R(X + 8, Y + 22, 3, 9, '#5a3d27'); R(X + 21, Y + 22, 3, 9, '#5a3d27'); R(X + 15, Y + 20, 2, 11, '#5a3d27');      // atril
    R(X + 4, Y - 8, 24, 30, '#5a3d27'); R(X + 6, Y - 6, 20, 26, mio ? '#fff3c4' : '#eadfcd');
    R(X + 8, Y - 4, 7, 6, '#d4a373'); R(X + 17, Y - 4, 7, 3, '#4f7cac'); R(X + 8, Y + 5, 16, 6, '#7d9d6c'); R(X + 8, Y + 13, 9, 4, '#e76f51'); R(X + 8, Y - 4, 16, 1, '#7a4a24');
    DB.txt('🛋️ DECORAR', X + 16, Y + 26, '#fff', 'bold 5px Courier New', mio ? '#7a4a24' : '#8d99ae');
    if (mio && frame % 50 < 25) { R(X + 3 + (frame % 26), Y - 9, 2, 2, '#fff'); R(X + 28 - (frame % 22), Y + 18, 2, 2, '#fff'); }
  }
  const H = { id: '', num: 0, guardado: null, mio: false, trae: {}, tengo: {}, at: 0, gen: 0 };
  async function cargarHogar(id) {
    const num = numDe(id); if (!num) return;
    const gen = H.gen;
    try {
      const d = await api('/api/hogar/' + num + '?userId=' + encodeURIComponent(uid()));
      if (gen !== H.gen || cur !== id) return;                       // mientras tanto se abrió el editor o se guardó: esta respuesta ya es vieja
      Object.assign(DIS, d.disenos || {});
      if (!d.items && d.mio === undefined) { aplicar(id, HD.defecto(tipoDe(num))); H.id = id; H.mio = false; return; }   // ya no está arrendado
      const items = d.items || HD.defecto(tipoDe(num));
      if (!(ED.abierto && ED.id === id)) aplicar(id, items);
      Object.assign(H, { id, num, guardado: items, mio: !!d.mio, trae: d.trae || {}, tengo: d.tengo || {}, at: Date.now() });
    } catch (e) {}
  }
  let ultimo = '';
  setInterval(() => {
    if (typeof cur !== 'string') return;
    if (cur !== ultimo) { ultimo = cur; if (numDe(cur)) cargarHogar(cur); }
    else if (numDe(cur) && !ED.abierto && Date.now() - H.at > 15000 && !document.hidden) cargarHogar(cur);
    botonDecorar();
  }, 700);

  // ---------------------------------------------------------------------------------------------
  //  2) 🛋️ MODO DECORAR
  // ---------------------------------------------------------------------------------------------
  const st = document.createElement('style');
  st.textContent = `
  .hgOv{position:fixed;inset:0;z-index:58;display:none;align-items:center;justify-content:center;background:rgba(15,15,25,.8);padding:6px}
  .hgOv .bx{width:min(980px,100%);height:min(96vh,900px);display:flex;flex-direction:column;background:#fbf7f0;color:#2d2a26;border-radius:10px;overflow:hidden;font:14px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}
  .hgOv .hd{display:flex;align-items:center;gap:8px;padding:8px 12px;background:#7a4a24;color:#fff;border-bottom:4px solid #e9c46a;flex-wrap:wrap}
  .hgOv .hd span{flex:1;font-weight:800;font-size:16px;line-height:1.15;min-width:160px}.hgOv .hd small{display:block;font-weight:500;font-size:11px;opacity:.9}
  .hgOv .hd button,.hgOv .btn{font:700 13px system-ui,sans-serif;padding:7px 11px;border:0;border-radius:7px;background:#2a9d8f;color:#fff;cursor:pointer}
  .hgOv .hd button.x{background:rgba(0,0,0,.25);border:2px solid #fff}.hgOv .btn.sec{background:#457b9d}.hgOv .btn.mal{background:#c0392b}.hgOv .btn:disabled{background:#b8b0a5;cursor:not-allowed}
  .hgOv .cu{flex:1;overflow:auto;padding:10px;display:flex;gap:10px}
  .hgOv .plan{flex:1;display:flex;flex-direction:column;align-items:center;min-width:0}
  .hgOv .plan canvas{max-width:100%;max-height:calc(100% - 52px);width:auto;height:auto;image-rendering:pixelated;border:3px solid #7a4a24;border-radius:6px;cursor:pointer;touch-action:none;background:#000}
  .hgOv .ayuda{min-height:40px;margin-top:6px;font-weight:700;text-align:center;color:#7a4a24}
  .hgOv .lado{width:300px;display:flex;flex-direction:column;gap:8px;overflow-y:auto}
  .hgOv .card{background:#fff;border:1px solid #eadfcd;border-radius:8px;padding:8px 10px}
  .hgOv h3{margin:0 0 6px;font-size:14px;color:#7a4a24}
  .hgOv .inv{display:flex;flex-wrap:wrap;gap:6px}
  .hgOv .inv button{font:600 12px system-ui,sans-serif;padding:5px 8px;border:2px solid #e9c46a;border-radius:16px;background:#fffaf0;cursor:pointer}
  .hgOv .inv button.sel{background:#e9c46a}
  .hgOv .tabs{display:flex;gap:4px;margin-bottom:6px;flex-wrap:wrap}.hgOv .tabs button{font:700 12px system-ui;padding:5px 8px;border:0;border-radius:6px;background:#eadfcd;cursor:pointer}.hgOv .tabs button.sel{background:#7a4a24;color:#fff}
  @media (max-width:760px),(max-height:520px){ .hgOv .cu{flex-direction:column} .hgOv .lado{width:auto} .hgOv .plan canvas{max-height:55vh} }
  @media (max-height:520px) and (min-width:600px){ .hgOv .cu{flex-direction:row} .hgOv .lado{width:260px} .hgOv .plan canvas{max-height:calc(100vh - 120px)} }
  #hgBtn{position:fixed;z-index:30;display:none;font:800 14px "Courier New",monospace;padding:8px 12px;border-radius:8px;border:3px solid #e9c46a;background:#7a4a24;color:#fff;cursor:pointer;box-shadow:0 3px 0 rgba(0,0,0,.35)}`;
  document.head.appendChild(st);
  const capa = (id, html) => { const d = document.createElement('div'); d.id = id; d.className = 'hgOv'; d.innerHTML = html; document.body.appendChild(d); return d; };

  // botón flotante «🛋️ Decorar» (solo en tu depto)
  const btn = document.createElement('button'); btn.id = 'hgBtn'; btn.type = 'button'; btn.textContent = '🛋️ Decorar'; document.body.appendChild(btn);
  btn.onclick = () => abrirEditor();
  function botonDecorar() {
    const ver = false;                                               // ahora se decora en el panel brillante junto a la puerta
    btn.style.display = ver ? 'block' : 'none';
    if (ver) { const r = document.getElementById('c').getBoundingClientRect(); btn.style.top = (r.top + 8) + 'px'; btn.style.left = (r.right - btn.offsetWidth - 8) + 'px'; }
  }

  const EDV = capa('hgE', '<div class="bx"><div class="hd"><span id="hgT">🛋️ Decorar</span><button type="button" id="hgDes">↩️ Deshacer todo</button><button type="button" id="hgOk">💾 Guardar cambios</button><button type="button" class="x" id="hgX">✖ Salir</button></div>' +
    '<div class="cu"><div class="plan"><canvas id="hgCv"></canvas><div class="ayuda" id="hgAy"></div></div><div class="lado" id="hgL"></div></div></div>');
  const ED = { abierto: false, id: '', items: [], sel: -1, nuevo: '', lock: false, cambios: false, tab: 'piso', msg: '' };
  const cv = document.getElementById('hgCv');
  function abrirEditor() {
    if (!H.mio || H.id !== cur) return;
    H.gen++;
    Object.assign(ED, { abierto: true, id: cur, items: JSON.parse(JSON.stringify(H.guardado || HD.defecto(tipoDe(H.num)))), sel: -1, nuevo: '', cambios: false, msg: '' });
    ED.lock = bloquear(); EDV.style.display = 'flex';
    { const dsp = disponibles(), ks = Object.keys(dsp), n = ks.reduce((t, k) => t + dsp[k], 0);
      if (n) { ED.tab = infoDe(ks[0]).cat; ED.msg = '📦 Tienes ' + n + ' cosa' + (n === 1 ? '' : 's') + ' sin poner en tu lista «Para poner» (a la derecha): tócala para ponerla.'; } }
    document.getElementById('hgT').innerHTML = '🛋️ Decorar · Depto ' + H.num + '<small>Toca un mueble para moverlo o guardarlo · elige uno de la lista para ponerlo</small>';
    redibujar();
  }
  function cerrarEditor(forzar) {
    if (ED.cambios && !forzar && !confirm('Tienes cambios SIN GUARDAR. Si sales ahora, los muebles vuelven a donde estaban. ¿Salir igual? (Para guardarlos, toca «💾 Guardar cambios»)')) return;
    ED.abierto = false; EDV.style.display = 'none'; uiLock = ED.lock;
    aplicar(ED.id, H.guardado || HD.defecto(tipoDe(H.num)));
  }
  document.getElementById('hgX').onclick = () => cerrarEditor();
  document.getElementById('hgDes').onclick = () => { ED.items = JSON.parse(JSON.stringify(H.guardado || HD.defecto(tipoDe(H.num)))); ED.sel = -1; ED.nuevo = ''; ED.cambios = false; ED.msg = '↩️ Volviste a como estaba.'; redibujar(); };
  document.getElementById('hgOk').onclick = async () => {
    try { const d = await api('/api/hogar/guardar', { items: ED.items }); H.gen++; H.at = Date.now(); H.guardado = d.items; ED.cambios = false; sonar(); toast(d.message); cerrarEditor(true); }
    catch (e) { ED.msg = '⚠️ ' + e.message; redibujar(); }
  };
  addEventListener('keydown', e => { if (ED.abierto && e.key === 'Escape') { e.stopPropagation(); if (ED.nuevo || ED.sel >= 0) { ED.nuevo = ''; ED.sel = -1; redibujar(); } else cerrarEditor(); } }, true);

  // ¿cuántos quedan para poner de cada mueble?
  function disponibles() {
    const puestos = {}; ED.items.forEach(i => { puestos[i.k] = (puestos[i.k] || 0) + 1; });
    const out = {}, ks = new Set(Object.keys(H.trae).concat(Object.keys(H.tengo)));
    ks.forEach(k => { const n = (H.trae[k] || 0) + (H.tengo[k] || 0) - (puestos[k] || 0); if (n > 0 && infoDe(k)) out[k] = n; });
    return out;
  }
  // ¿se puede poner el mueble k en (x, y)? (ignora el mueble «sin», el que se está moviendo)
  function cabe(k, x, y, sin, w0, h0, r) {
    const f = infoDe(k), base = HD.cascara(tipoDe(H.num)), Hh = base.length, W = base[0].length;
    const ch = (tx, ty) => base[ty] && base[ty][tx];
    if (f.cat === 'muro') {
      if (ch(x, y) !== '#' || !ch(x, y + 1) || ch(x, y + 1) === '#') return 'Los cuadros van en una pared que se vea (con piso abajo).';
      if (ED.items.some((i, n) => n !== sin && infoDe(i.k) && infoDe(i.k).cat === 'muro' && Math.abs(i.x - x) < 1 && i.y === y)) return 'Ahí ya hay algo colgado.';
      return '';
    }
    let w = w0 || f.w, h = h0 || f.h;
    if (f.cat === 'piso') [w, h] = (r || 0) % 2 ? [f.h, f.w] : [f.w, f.h];
    for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) {
      const c = ch(x + dx, y + dy);
      if (!c || c === '#' || y + dy >= Hh - 1 || x + dx >= W) return 'No cabe ahí: choca con un muro o la puerta.';
      if (f.cat === 'piso') {
        if (HD.FIJOS.includes(c)) return 'Ahí están la cocina o el baño (no se mueven).';
        const ent = HD.PLANTAS[tipoDe(H.num)].entrada;
        if (x + dx === ent[0] && y + dy === ent[1]) return 'Deja libre la entrada del departamento.';
        { const pn = panelDe(H.num); if (x + dx === pn.x && y + dy === pn.y) return 'Ahí está el panel 🛋️ DECORAR (no se mueve).'; }
        if (x + dx === p.x && y + dy === p.y) return 'Ahí estás parado tú. 😅';
        if (ED.items.some((i, n) => { if (n === sin) return false; const g = infoDe(i.k); if (!g || g.cat !== 'piso') return false; const [gw, gh] = medidas(i, g); return x + dx >= i.x && x + dx < i.x + gw && y + dy >= i.y && y + dy < i.y + gh; })) return 'Ahí ya hay otro mueble.';
      }
    }
    return '';
  }
  // 🔄 girar el mueble elegido un cuarto de vuelta (si no cabe girado en ese lugar, prueba moverlo un poco)
  function rotar() {
    const i = ED.items[ED.sel]; if (!i) return;
    const f = infoDe(i.k); if (!f || f.cat !== 'piso') return;
    const r = ((i.r || 0) + 1) % 4;
    for (const [dx, dy] of [[0, 0], [-1, 0], [0, -1], [-1, -1], [1, 0], [0, 1]]) {
      if (!cabe(i.k, i.x + dx, i.y + dy, ED.sel, 0, 0, r)) { i.x += dx; i.y += dy; i.r = r; ED.cambios = true; ED.msg = '🔄 Girado (' + (r * 90) + '°). Cuando termines, toca 💾 Guardar cambios.'; redibujar(); return; }
    }
    ED.msg = '🚫 No cabe girado aquí: muévelo a un lugar con más espacio y vuelve a girarlo.'; redibujar();
  }
  addEventListener('keydown', e => { if (ED.abierto && (e.key === 'r' || e.key === 'R') && ED.sel >= 0) { e.stopPropagation(); rotar(); } }, true);
  function itemEn(tx, ty) {                                           // mueble que hay en la casilla (primero los sólidos)
    const orden = ['piso', 'muro', 'alfombra'];
    for (const cat of orden) for (let n = ED.items.length - 1; n >= 0; n--) {
      const i = ED.items[n], f = infoDe(i.k); if (!f || f.cat !== cat) continue;
      if (cat === 'muro') { if (Math.floor(i.x) === tx && i.y === ty || Math.ceil(i.x) === tx && i.y === ty) return n; continue; }
      const [w, h] = medidas(i, f); if (tx >= i.x && tx < i.x + w && ty >= i.y && ty < i.y + h) return n;
    }
    return -1;
  }
  function tocarPlano(tx, ty) {
    ED.msg = '';
    if (ED.nuevo) {
      const k = ED.nuevo, f = infoDe(k), x = f.cat === 'piso' || f.cat === 'alfombra' ? tx : tx, y = ty, e = cabe(k, x, y, -1);
      if (e) { ED.msg = '🚫 ' + e; redibujar(); return; }
      const it = { k, x, y }; if (f.cat === 'alfombra') { it.w = f.w; it.h = f.h; }
      ED.items.push(it); ED.cambios = true; ED.sel = -1; ED.nuevo = ''; ED.msg = '✅ ¡Listo! Lo pusiste. Cuando termines, toca 💾 Guardar cambios.'; redibujar(); return;
    }
    if (ED.sel >= 0 && ED.mover) {
      const i = ED.items[ED.sel], e = cabe(i.k, tx, ty, ED.sel, i.w, i.h, i.r);
      if (e) { ED.msg = '🚫 ' + e; redibujar(); return; }
      i.x = tx; i.y = ty; ED.cambios = true; ED.mover = false; ED.sel = -1; ED.msg = '✅ Movido. Cuando termines, toca 💾 Guardar cambios.'; redibujar(); return;
    }
    ED.sel = itemEn(tx, ty); ED.mover = ED.sel >= 0; ED.msg = ED.sel >= 0 ? '👉 Toca donde lo quieres llevar, o usa los botones de la derecha.' : ''; redibujar();
  }
  cv.addEventListener('pointerdown', e => {
    const r = cv.getBoundingClientRect(), W = MAPS[ED.id].rows[0].length, Hh = MAPS[ED.id].rows.length;
    const tx = Math.floor((e.clientX - r.left) / r.width * W), ty = Math.floor((e.clientY - r.top) / r.height * Hh);
    if (tx >= 0 && ty >= 0 && tx < W && ty < Hh) tocarPlano(tx, ty);
  });
  function dibujarPlano() {
    aplicar(ED.id, ED.items);                                         // el mapa real también se actualiza (se ve al instante)
    const R0 = MAPS[ED.id].rows, W = R0[0].length * T, Hh = R0.length * T;
    cv.width = W; cv.height = Hh;
    const old = ctx; ctx = cv.getContext('2d');
    try { const c0 = cur; drawMap(); if (c0 !== cur) {} } catch (e) { console.error(e); } finally { ctx = old; }
    const g = cv.getContext('2d');
    g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 1;
    for (let x = 0; x <= W; x += T) { g.beginPath(); g.moveTo(x + .5, 0); g.lineTo(x + .5, Hh); g.stroke(); }
    for (let y = 0; y <= Hh; y += T) { g.beginPath(); g.moveTo(0, y + .5); g.lineTo(W, y + .5); g.stroke(); }
    g.fillStyle = 'rgba(46,204,113,.35)'; g.fillRect(p.x * T + 8, p.y * T + 8, T - 16, T - 16);   // tú
    if (ED.sel >= 0) { const i = ED.items[ED.sel], f = infoDe(i.k), [mw, mh] = medidas(i, f), w = f.cat === 'muro' ? 1 : mw, h = f.cat === 'muro' ? 1 : mh;
      g.strokeStyle = '#ffd60a'; g.lineWidth = 4; g.setLineDash([8, 5]); g.strokeRect(i.x * T + 2, i.y * T + 2, w * T - 4, h * T - 4); g.setLineDash([]); }
  }
  function redibujar() {
    if (cur !== ED.id) { cerrarEditor(true); return; }
    dibujarPlano();
    document.getElementById('hgAy').textContent = ED.msg || (ED.nuevo ? '👉 Toca en el plano dónde quieres poner: ' + infoDe(ED.nuevo).n : '👆 Toca un mueble del plano para elegirlo.');
    const L = document.getElementById('hgL'), disp = disponibles();
    let h = '';
    if (ED.sel >= 0) {
      const i = ED.items[ED.sel], f = infoDe(i.k);
      h += '<div class="card"><h3>' + (f.e || '🪚') + ' ' + escH(f.n) + '</h3><div class="fila" style="display:flex;gap:6px;flex-wrap:wrap">' +
        '<button type="button" class="btn sec" id="hgMov">↔️ Mover</button>' + (f.cat === 'piso' ? '<button type="button" class="btn sec" id="hgRot">🔄 Rotar</button>' : '') + '<button type="button" class="btn" id="hgGua" style="background:#8d99ae">📥 Sacar del depto</button><button type="button" class="btn" id="hgNo" style="background:#8d99ae">✖ Listo</button></div>' +
        '<div style="font-size:12px;margin-top:4px;color:#7a4a24">«Sacar del depto» lo deja en tu lista «Para poner». Para guardar la distribución usa <b>💾 Guardar cambios</b> (arriba).</div>' +
        (f.cat === 'alfombra' ? '<div style="margin-top:6px">Tamaño: ' + i.w + ' × ' + i.h + ' <button type="button" class="btn sec" data-t="w-">◀</button> <button type="button" class="btn sec" data-t="w+">▶</button> <button type="button" class="btn sec" data-t="h-">▲</button> <button type="button" class="btn sec" data-t="h+">▼</button></div>' : '') + '</div>';
    }
    const CATS = [['piso', '🛋️ Muebles'], ['alfombra', '🧶 Alfombras'], ['muro', '🖼️ Pared']];
    h += '<div class="card"><h3>📦 Para poner</h3><div class="tabs">' + CATS.map(([c, n]) => '<button type="button" data-c="' + c + '" class="' + (ED.tab === c ? 'sel' : '') + '">' + n + '</button>').join('') + '</div><div class="inv">' +
      (Object.keys(disp).filter(k => infoDe(k).cat === ED.tab).map(k => '<button type="button" data-k="' + escH(k) + '" class="' + (ED.nuevo === k ? 'sel' : '') + '">' + (infoDe(k).e || '🪚') + ' ' + escH(infoDe(k).n) + ' ×' + disp[k] + '</button>').join('') || '<i style="font-size:12px">No tienes más de estos guardados. Cómpralos en la 🛋️ Mueblería (en la calle).</i>') + '</div></div>' +
      '<div class="card" style="font-size:12px">💡 Lo que guardas no se pierde: queda en esta lista para ponerlo de nuevo. Los muebles que compres en la 🛋️ Mueblería o diseñes en la 🪚 Carpintería también aparecen aquí. La cocina y el baño no se mueven.</div>';
    L.innerHTML = h;
    const on = (id, fn) => { const b = document.getElementById(id); if (b) b.onclick = fn; };
    on('hgRot', rotar);
    on('hgMov', () => { ED.mover = true; ED.msg = '👉 Toca dónde lo quieres llevar.'; redibujar(); });
    on('hgGua', () => { const f = infoDe(ED.items[ED.sel].k); ED.items.splice(ED.sel, 1); ED.sel = -1; ED.cambios = true; ED.tab = f.cat; ED.msg = '📥 «' + f.n + '» quedó en tu lista «Para poner» (a la derecha). Tócalo ahí para ponerlo de nuevo.'; redibujar(); });
    on('hgNo', () => { ED.sel = -1; ED.mover = false; ED.msg = ''; redibujar(); });
    L.querySelectorAll('[data-t]').forEach(b => b.onclick = () => {
      const i = ED.items[ED.sel], t = b.dataset.t, w = i.w + (t === 'w+' ? 1 : t === 'w-' ? -1 : 0), hh = i.h + (t === 'h+' ? 1 : t === 'h-' ? -1 : 0);
      if (w < 1 || hh < 1 || w > 8 || hh > 6) return;
      const e = cabe(i.k, i.x, i.y, ED.sel, w, hh); if (e) { ED.msg = '🚫 ' + e; redibujar(); return; }
      i.w = w; i.h = hh; ED.cambios = true; ED.msg = ''; redibujar();
    });
    L.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { ED.tab = b.dataset.c; redibujar(); });
    L.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { ED.nuevo = ED.nuevo === b.dataset.k ? '' : b.dataset.k; ED.sel = -1; ED.msg = ''; redibujar(); });
    document.getElementById('hgOk').disabled = !ED.cambios;
  }

  // interacción con muebles en un depto arrendado
  const _act = action;
  action = function () {
    try {
      if (!talking && !locked && !uiLock && !p.moving) {
        const [dx, dy] = V[p.dir], x = p.x + dx, y = p.y + dy, c = MAP[y] && MAP[y][x];
        if (numDe(cur) && MAPS[cur].hogar) { const pn = panelDe(numDe(cur)); if (x === pn.x && y === pn.y) { if (H.id === cur && H.mio) abrirEditor(); else toast('🛋️ Solo quien arrienda este departamento puede decorarlo.'); return; } }
        if (numDe(cur) && c === '9' && MAPS[cur].hogar) {
          const it = MAPS[cur].hogar.piso.find(i => x >= i.x && x < i.x + i.w && y >= i.y && y < i.y + i.h), f = it && infoDe(it.k);
          if (f) { toast((f.e || '🪚') + ' ' + f.n + (f.desc ? ' · ' + f.desc : '') + (H.mio ? ' · Para moverlo usa «🛋️ Decorar».' : '')); return; }
        }
        if (cur === 'muebleria' && c === '9') { const it = VITRINA.find(i => x - MO >= i.x && x - MO < i.x + MU[i.k].w && y >= i.y && y < i.y + MU[i.k].h); if (it) { abrirTienda(MU[it.k].cat === 'piso' ? 'piso' : MU[it.k].cat, it.k); return; } }
        if (cur === 'muebleria' && c === 'J') { abrirTienda('piso'); return; }
        if (cur === 'carpinteria' && c === 'M') { abrirTaller(); return; }
        if (cur === 'carpinteria' && c === 'Z') { abrirTienda('est', vitrinaEn(x)); return; }
        if (cur === 'carpinteria' && c === '9') { toast('🪵 Tablas de pino, raulí y roble para tus muebles. ¡Mide dos veces y corta una!'); return; }
        if (cur === 'calle' && c === 'd' && x >= 101 && x <= 111) { toast('🛋️ Mueblería Hogar Matherias: muebles, alfombras y cuadros para tu depto. La entrada está al centro.'); return; }
      }
    } catch (e) {}
    return _act.apply(this, arguments);
  };

  // ---------------------------------------------------------------------------------------------
  //  3) 🛋️ MUEBLERÍA (calle x = 101..111 · puerta en 106)
  // ---------------------------------------------------------------------------------------------
  const MX1 = 101, MX2 = 111, MPX = 106, MO = 2;
  const VITRINA = [{ k: 'cama', x: 1, y: 2 }, { k: 'velador', x: 3, y: 2 }, { k: 'closet', x: 5, y: 2 }, { k: 'librero', x: 6, y: 2 }, { k: 'piano', x: 8, y: 2 }, { k: 'acuario', x: 11, y: 2 }, { k: 'arcade', x: 14, y: 2 }, { k: 'guitarra', x: 16, y: 2 },
    { k: 'tele', x: 2, y: 5 }, { k: 'sofa', x: 2, y: 7 }, { k: 'sillon', x: 5, y: 7 }, { k: 'mesa', x: 8, y: 5 }, { k: 'lampara', x: 1, y: 7 }, { k: 'cactus', x: 11, y: 5 }, { k: 'puff', x: 6, y: 5 }, { k: 'estante', x: 14, y: 5 }];
  const VIT_ALF = [{ k: 'alf_rosa', x: 1, y: 5, w: 6, h: 3 }, { k: 'alf_verde', x: 7, y: 4, w: 4, h: 4 }];
  const VIT_MURO = [{ k: 'cuadro_montana', x: 2, y: 0 }, { k: 'espejo', x: 4, y: 0 }, { k: 'repisa', x: 10, y: 0 }, { k: 'guirnalda', x: 13, y: 0 }, { k: 'reloj', x: 15, y: 0 }];
  {
    // 22 × 12: la vitrina y la caja están en la medida antigua (18) y se corren MO casillas al centro
    const W = 22, Hh = 12, F = [];
    for (let y = 0; y < Hh; y++) F.push(Array.from({ length: W }, (_, x) => (y === 0 || y === Hh - 1 || x === 0 || x === W - 1) ? '#' : '.'));
    F[Hh - 1][10] = '.'; F[Hh - 1][11] = '.';
    VITRINA.forEach(i => { for (let dy = 0; dy < MU[i.k].h; dy++) for (let dx = 0; dx < MU[i.k].w; dx++) F[i.y + dy][i.x + MO + dx] = '9'; });
    [12, 13, 14, 15].forEach(x => { F[8][x + MO] = 'J'; });                                  // mostrador de la caja
    MAPS.muebleria = {
      rows: F.map(r => r.join('')), fl: ['#efe3cf', '#e6d6bd'], wall: '#7a4a24', trim: '#5a3418',
      hint: '🛋️ Mueblería Hogar Matherias · toca un mueble de muestra o habla en la CAJA (derecha) para ver el catálogo completo · también venden muebles diseñados por estudiantes 🪚 · salida abajo',
      warps: { '10,11': ['calle', MPX, 6, 'down'], '11,11': ['calle', MPX, 6, 'down'] },
      npcs: [{ name: 'Don Ernesto (vendedor)', body: '#7a4a24', hair: '#bdbdbd', x: 15, y: 7, dir: 'down', lines: ['¡Bienvenido a la Mueblería Hogar Matherias! 🛋️', 'Toca cualquier mueble de muestra o el mesón de la caja para ver el catálogo.', 'También vendemos muebles hechos por estudiantes en el 🪚 Taller de Carpintería del colegio. ¡Cada compra le paga al diseñador!', 'Lo que compres se guarda en tus muebles: lo pones en tu depto con el botón «🛋️ Decorar».'] }]
    };
    MAPS.calle.warps[MPX + ',5'] = ['muebleria', 10, 10, 'up'];
  }
  function fachadaMuebleria() {
    const X = MX1 * T, W = (MX2 - MX1 + 1) * T, Hh = 6 * T, R = DB.R;
    R(X, 0, W, Hh - 4, '#f3e6d3'); R(X, 0, W, 14, '#7a4a24'); R(X, 14, W, 3, '#e9c46a');
    for (let i = X + 4; i < X + W; i += 12) R(i, 17, 8, 10, i % 24 ? '#e76f51' : '#fdfaf3');           // toldo a rayas
    R(X, 26, W, 3, '#c0573a');
    R(X + 24, 3 * T - 8, W - 48, 26, '#7a4a24'); DB.txt('🛋️ MUEBLERÍA HOGAR', X + W / 2, 3 * T + 5, '#ffe8b0', 'bold 10px Courier New');
    for (const [vx, vw] of [[X + 10, 4 * T - 18], [X + W - 4 * T + 8, 4 * T - 18]]) {          // vitrinas con muebles
      R(vx - 3, 4 * T - 6, vw + 6, 2 * T + 2, '#5a3418'); R(vx, 4 * T - 3, vw, 2 * T - 6, '#fbe7c6');
      R(vx + 6, 4 * T + 26, 34, 12, '#4f7cac'); R(vx + 6, 4 * T + 22, 34, 6, '#3b5f86'); R(vx + vw - 26, 4 * T + 10, 16, 26, '#8a6240'); DB.circ(vx + vw - 40, 4 * T + 20, 6, '#52b788'); R(vx + vw - 43, 4 * T + 26, 6, 10, '#c8553d');
      R(vx, 4 * T - 1, vw, 3, 'rgba(255,255,255,.35)');
    }
    const pX = MPX * T; R(pX - 3, 4 * T - 6, T + 6, 2 * T + 2, '#5a3418'); R(pX + 1, 4 * T - 2, T - 2, 2 * T - 6, '#cfe8f5'); R(pX + T - 8, 5 * T, 3, 6, '#e9c46a');
    DB.txt('ABIERTO', pX + T / 2, 4 * T + 6, '#fff', 'bold 5px Courier New', '#2a9d8f');
  }
  function interiorMuebleria() {   // dibujado en la medida antigua y corrido MO casillas al centro
    ctx.save(); ctx.translate(MO * T, 0);
    try { interiorMuebleriaBase(); } finally { ctx.restore(); }
  }
  function interiorMuebleriaBase() {
    const D = { camas: ['#e76f51'], _cama: 0 }, R = DB.R;
    VIT_MURO.forEach(q => DB.cuadroD(q.x, q.y, MU[q.k].ch));
    VIT_ALF.forEach(a => { const c = HD.ALF[a.k]; DB.alfombraD(a.x, a.y, a.w, a.h, c[0], c[1]); });
    const ord = VITRINA.slice().sort((a, b) => (a.y + MU[a.k].h) - (b.y + MU[b.k].h));
    ord.forEach(i => { const f = MU[i.k], X = i.x * T, Y = i.y * T; if (f.ch.length > 1) DB.muebleNuevo(f.ch, X, Y); else { const vm = vmDe(f.ch, i.x, i.y, f.w, f.h); for (let dy = 0; dy < f.h; dy++) for (let dx = 0; dx < f.w; dx++) DB.muebleD(D, f.ch, i.x + dx, i.y + dy, X + dx * T, Y + dy * T, vm); } });
    VITRINA.forEach(i => { const f = MU[i.k]; DB.txt(plata(precioDe(i.k)), i.x * T + f.w * T / 2, (i.y + f.h) * T - 2, '#fff', 'bold 6px Courier New', '#7a4a24'); });
    for (let x = 12; x <= 15; x++) { R(x * T, 8 * T + 4, T, 24, '#5a3418'); R(x * T, 8 * T + 2, T, 6, '#a0522d'); }
    R(13 * T + 6, 8 * T - 6, 14, 10, '#2d3436'); R(13 * T + 8, 8 * T - 4, 10, 6, '#06d6a0'); DB.txt('💳 CAJA', 14 * T, 9 * T + 14, '#fff', 'bold 7px Courier New', '#2a9d8f');
    DB.txt('🛋️ MUEBLERÍA HOGAR MATHERIAS', 9 * T, 10, '#ffe8b0', 'bold 8px Courier New', '#7a4a24');
    R(8 * T, 11 * T - 6, 2 * T, 6, '#7a4a24');
  }
  let PRE = null;
  const precioDe = k => PRE && PRE[k] != null ? PRE[k] : Math.round(MU[k].precio * (window.CORREDORA && CORREDORA.cat && CORREDORA.cat() && CORREDORA.cat().basica ? 0.5 : 1) / 5) * 5;

  // vista previa de un mueble (canvas pequeño)
  function previa(k, d) {
    const f = infoDe(k) || d, w = f.cat === 'muro' ? 1 : (f.w || 1), h = f.cat === 'muro' ? 1 : (f.h || 1), c = document.createElement('canvas');
    c.width = Math.max(2, w) * T + 16; c.height = h * T + 30; const old = ctx; ctx = c.getContext('2d');
    try {
      ctx.fillStyle = f.cat === 'muro' ? '#f4ecdc' : '#d2a46e'; ctx.fillRect(0, 0, c.width, c.height);
      const X = (c.width - w * T) / 2, Y = 22;
      ctx.save(); ctx.translate(X, Y);
      if (f.cat === 'muro') DB.cuadroD(0, 0, f.ch);
      else if (f.cat === 'alfombra') { const cc = HD.ALF[k]; DB.alfombraD(0, 0, w, h, cc[0], cc[1]); }
      else if (/^c:/.test(k)) { const im = imgDe(k, d); if (im) ctx.drawImage(im, 0, 0, w * T, h * T); }
      else if (f.ch.length > 1) DB.muebleNuevo(f.ch, 0, 0);
      else { const vm = vmDe(f.ch, 0, 0, w, h); for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) DB.muebleD({ camas: ['#5b8fc9'], _cama: 0 }, f.ch, dx, dy, dx * T, dy * T, vm); }
      ctx.restore();
    } catch (e) {} finally { ctx = old; }
    c.style.cssText = 'height:' + Math.min(120, c.height * 1.3) + 'px;width:auto;max-width:100%;image-rendering:pixelated;border-radius:6px;display:block;margin:0 auto 6px';
    return c;
  }
  const TV = capa('mbP', '<div class="bx"><div class="hd"><span id="mbT">🛋️ Mueblería Hogar Matherias<small id="mbS"></small></span><button type="button" class="x" id="mbX">✖ Salir</button></div><div class="cu" style="flex-direction:column;display:flex"><div class="tabs" id="mbTabs"></div><div id="mbMsg" class="ayuda" style="min-height:20px"></div><div id="mbC" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:10px"></div></div></div>');
  const TI = { abierto: false, lock: false, tab: 'piso', d: null, foco: '' };
  document.getElementById('mbX').onclick = cerrarTienda;
  function cerrarTienda() { if (!TI.abierto) return; TI.abierto = false; TV.style.display = 'none'; uiLock = TI.lock; }
  addEventListener('keydown', e => { if (TI.abierto && e.key === 'Escape') { e.stopPropagation(); cerrarTienda(); } }, true);
  async function abrirTienda(tab, foco) {
    if (TI.abierto) return;
    TI.abierto = true; TI.lock = bloquear(); TI.tab = tab || 'piso'; TI.foco = foco || ''; TV.style.display = 'flex';
    document.getElementById('mbT').firstChild.textContent = cur === 'carpinteria' ? '🪚 Vitrina del Taller de Carpintería' : '🛋️ Mueblería Hogar Matherias';
    document.getElementById('mbMsg').textContent = 'Cargando…';
    try { TI.d = await api('/api/muebleria?userId=' + encodeURIComponent(uid())); PRE = {}; TI.d.catalogo.forEach(i => { PRE[i.k] = i.precio; }); TI.d.estudiantes.forEach(i => { DIS[i.k] = { w: i.w, h: i.h, grid: i.grid, n: i.n }; }); document.getElementById('mbMsg').textContent = ''; }
    catch (e) { document.getElementById('mbMsg').textContent = '⚠️ ' + e.message; return; }
    pintarTienda();
  }
  function pintarTienda() {
    const d = TI.d, TABS = [['piso', '🛋️ Muebles'], ['alfombra', '🧶 Alfombras'], ['muro', '🖼️ Pared'], ['est', '🪚 De estudiantes'], ['mios', '📦 Mis muebles']];
    document.getElementById('mbS').textContent = '👛 Tienes ' + plata(d.saldo) + (d.arrienda ? ' · 🏠 lo que compres lo pones con «🛋️ Decorar» en tu depto' : ' · 🔑 para ponerlos necesitas arrendar un depto (🏢 Corredora)');
    document.getElementById('mbTabs').innerHTML = TABS.map(([k, n]) => '<button type="button" data-tab="' + k + '" class="' + (TI.tab === k ? 'sel' : '') + '">' + n + '</button>').join('');
    document.querySelectorAll('#mbTabs [data-tab]').forEach(b => b.onclick = () => { TI.tab = b.dataset.tab; TI.foco = ''; pintarTienda(); });
    const C = document.getElementById('mbC'); C.innerHTML = '';
    let lista;
    if (TI.tab === 'est') lista = d.estudiantes.map(i => Object.assign({ cat: 'piso', e: '🪚', desc: 'Diseño de ' + i.autor + (i.ventas ? ' · ' + i.ventas + ' vendido' + (i.ventas === 1 ? '' : 's') : '') }, i));
    else if (TI.tab === 'mios') lista = Object.keys(d.tengo).filter(k => d.tengo[k] > 0 && infoDe(k)).map(k => Object.assign({ k, mios: true }, infoDe(k), { n: infoDe(k).n }));
    else lista = d.catalogo.filter(i => i.cat === TI.tab);
    if (!lista.length) { C.innerHTML = '<div class="card" style="grid-column:1/-1">' + (TI.tab === 'est' ? 'Todavía no hay muebles de estudiantes aprobados. ¡Diseña el primero en el 🪚 Taller de Carpintería del colegio (pasillo de talleres)!' : 'Aún no compras nada. 🙂') + '</div>'; return; }
    if (TI.foco) lista.sort((a, b) => (b.k === TI.foco) - (a.k === TI.foco));
    lista.forEach(i => {
      const card = document.createElement('div'); card.className = 'card'; if (i.k === TI.foco) card.style.outline = '3px solid #e9c46a';
      card.appendChild(previa(i.k, i));
      const info = document.createElement('div'); const tengo = d.tengo[i.k] || 0;
      info.innerHTML = '<b>' + (i.e || '') + ' ' + escH(i.n) + '</b><br><small>' + escH(i.desc || '') + (i.cat === 'piso' ? ' · ' + i.w + '×' + i.h + ' casillas' : i.cat === 'alfombra' ? ' · tamaño ajustable' : ' · va en la pared') + '</small>' +
        (i.mios ? '<div style="margin-top:4px">Tienes <b>' + tengo + '</b></div>' : '<div style="margin-top:4px;font-weight:800;color:#2a9d8f;font-size:16px">' + plata(i.precio) + '</div><small>IVA incluido' + (tengo ? ' · tienes ' + tengo : '') + '</small>');
      card.appendChild(info);
      if (!i.mios && esEst() && !i.mio) { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.style.marginTop = '6px'; b.textContent = '🛒 Comprar'; b.disabled = d.saldo < i.precio; b.onclick = () => comprar(i.k); card.appendChild(b); }
      if (i.mio) { const s = document.createElement('div'); s.style.cssText = 'font-size:12px;margin-top:4px;color:#7a4a24'; s.textContent = '⭐ Es tu diseño'; card.appendChild(s); }
      C.appendChild(card);
    });
  }
  async function comprar(k) {
    try { const r = await api('/api/muebleria/comprar', { k }); sonar(); document.getElementById('mbMsg').textContent = r.message; TI.d = await api('/api/muebleria?userId=' + encodeURIComponent(uid())); pintarTienda(); H.at = 0; }
    catch (e) { document.getElementById('mbMsg').textContent = '⚠️ ' + e.message; }
  }

  // ---------------------------------------------------------------------------------------------
  //  4) 🪚 TALLER DE CARPINTERÍA (pasillo de talleres, puerta de abajo en x = 47)
  // ---------------------------------------------------------------------------------------------
  const CPX = MAPS.pasillo_talleres ? ([56, 44, 26, 14, 50].find(x => MAPS.pasillo_talleres.rows[9][x] === 'L') || 56) : 56;
  if (MAPS.pasillo_talleres) {
    const PT = MAPS.pasillo_talleres, r = PT.rows[9];
    PT.rows[9] = r.slice(0, CPX) + 'E' + r.slice(CPX + 1);
    PT.warps[CPX + ',9'] = ['carpinteria', 11, 1, 'down'];
    PT.hint = String(PT.hint || '') + ' · 🪚 Carpintería (abajo, al fondo)';
    if (window.PASILLO_TALLERES) window.PASILLO_TALLERES.puertas.push({ x: CPX, y: 9, id: 'carpinteria', tag: 'CARPINTERÍA', emoji: '🪚', color: '#7a4a24', claro: '#d4a373', abierta: true });
    MAPS.carpinteria = {
      rows: ['###########E###########', '#PRR.9999.....9999.RRP#', '#.....................#', '#R....MMM.....MMM....R#', '#R...................R#', '#.....................#', '#M....MMM.....MMM....M#', '#M...................M#', '#......ZZZ...ZZZ......#', '#P.q.q...........q.q.P#', '#######################'],
      fl: ['#e8d5b5', '#dcc6a0'], wall: '#6d4c33', trim: '#4e3423',
      hint: '🪚 Taller de Carpintería · BANCOS DE TRABAJO: diseña tu mueble · VITRINA (abajo): compra muebles de otros estudiantes con 💎 · un profesor revisa cada diseño · salida arriba',
      warps: { '11,0': ['pasillo_talleres', CPX, 8, 'up'] },
      npcs: [{ name: 'Maestro Jorge (carpintero)', body: '#a0522d', hair: '#5d4037', x: 11, y: 5, dir: 'down', roam: 1, lines: ['¡Hola! Soy el maestro Jorge. 🪚 Aquí diseñamos muebles.', 'Acércate a un banco de trabajo: eliges el tamaño (1 o 2 casillas de ancho y de largo) y lo dibujas píxel por píxel.', 'Ponle nombre y precio (de 1 a 5 💎). Un profesor lo revisa y, si está bien, ¡se vende aquí en la VITRINA de abajo y en la Mueblería de la calle!', 'Cada vez que alguien lo compra, te llega el dinero (menos el IVA, como en la vida real). Y tú recibes uno gratis para tu depto. 🏠', 'Regla del carpintero: «mide dos veces y corta una». 📏'] }]
    };
  }
  // 🛒 vitrina de la carpintería: los muebles de estudiantes a la venta (los más vendidos primero)
  let VIT = [], vitAt = 0;
  async function cargarVitrina() { vitAt = Date.now(); try { const d = await api('/api/muebleria?userId=' + encodeURIComponent(uid())); VIT = d.estudiantes || []; VIT.forEach(i => { DIS[i.k] = { w: i.w, h: i.h, grid: i.grid, n: i.n }; }); } catch (e) {} }
  const SLOTS = [3, 4, 5, 9, 10, 11];
  const vitrinaEn = x => { const i = SLOTS.indexOf(x - 4); return VIT[i] ? VIT[i].k : ''; };   // el taller se ensanchó 4 casillas por lado
  function vitrina() {
    const R = DB.R;
    if (Date.now() - vitAt > 30000) cargarVitrina();
    DB.txt('🛒 VITRINA · MUEBLES DE ESTUDIANTES', 7.5 * T, 8 * T - 6, '#fff', 'bold 7px Courier New', '#2a9d8f');
    SLOTS.forEach((x, n) => {
      const X = x * T, Y = 8 * T, it = VIT[n];
      R(X + 1, Y + 10, T - 2, 20, '#6d4c33'); R(X + 1, Y + 8, T - 2, 4, '#a67a50'); R(X + 3, Y + 14, T - 6, 1, '#5a3d27');
      if (it) {
        const im = imgDe(it.k, it), s = Math.min(1, 28 / (Math.max(it.w, it.h) * 32)), w = it.w * 32 * s, h = it.h * 32 * s;
        if (im) ctx.drawImage(im, X + (T - w) / 2, Y + 9 - h, w, h);
        DB.txt(Math.round(it.precio / 100) + ' 💎', X + T / 2, Y + 22, '#fff', 'bold 6px Courier New', '#2a9d8f');
      } else DB.txt('?', X + T / 2, Y + 20, '#e9c891', 'bold 10px Courier New');
    });
  }
  function interiorCarpinteria() {   // dibujado en la medida antigua (15) y corrido 4 casillas al centro de la sala de 23
    ctx.save(); ctx.translate(4 * T, 0);
    try { interiorCarpinteriaBase(); } finally { ctx.restore(); }
  }
  function interiorCarpinteriaBase() {
    const R = DB.R;
    vitrina();
    for (let x = 1; x <= 13; x++) if (x < 5 || x > 9) {                            // estantes con tablas
      R(x * T, T - 8, T, T + 6, '#5d4037'); for (let k = 0; k < 4; k++) R(x * T + 2, T - 6 + k * 8, T - 4, 5, ['#d4a373', '#c08552', '#e9c891', '#a0522d'][(x + k) % 4]); }
    for (const [x0, y0] of [[2, 3], [10, 3], [2, 6], [10, 6]]) {                     // bancos de trabajo
      R(x0 * T, y0 * T + 4, 3 * T, 22, '#8a6240'); R(x0 * T, y0 * T + 2, 3 * T, 6, '#c08552');
      R(x0 * T + 4, y0 * T + 26, 4, 6, '#5d4037'); R(x0 * T + 3 * T - 8, y0 * T + 26, 4, 6, '#5d4037');
      R(x0 * T + 10, y0 * T - 2, 18, 6, '#e9c891'); R(x0 * T + 40, y0 * T - 3, 10, 3, '#7f8c8d'); R(x0 * T + 50, y0 * T - 4, 4, 5, '#c0392b');   // tabla, serrucho, martillo
      R(x0 * T + 70, y0 * T - 5, 12, 8, '#fdfaf3'); R(x0 * T + 72, y0 * T - 3, 8, 1, '#2980b9');                                                 // plano
    }
    [[1, 9], [13, 9]].forEach(([x, y]) => DB.muebleD({ camas: [] }, 'q', x, y, x * T, y * T));
    DB.txt('🪚 TALLER DE CARPINTERÍA', 7.5 * T, 2 * T + 8, '#fff', 'bold 8px Courier New', '#6d4c33');
    for (let i = 0; i < 6; i++) R(3 * T + i * 37 % 300, 8 * T + 10 + (i * 13) % 20, 6, 2, '#c8a46e');   // virutas
  }
  function puertaCarpinteria() { DB.txt('🪚 CARPINTERÍA', CPX * T + T / 2, 9 * T - 6, '#fff', 'bold 7px Courier New', '#6d4c33'); }

  // editor
  const TL = capa('cpP', '<div class="bx"><div class="hd"><span>🪚 Taller de Carpintería<small>Diseña un mueble, ponle nombre y precio, y envíalo a revisión</small></span><button type="button" class="x" id="cpX">✖ Salir</button></div>' +
    '<div class="cu" style="flex-direction:column;display:flex"><div class="tabs" id="cpTabs"></div><div id="cpC"></div></div></div>');
  const TA = { abierto: false, lock: false, tab: 'disenar', w: 1, h: 1, grid: '', color: '2', herr: 'lapiz', espejo: false, hist: [], mios: null, msg: '' };
  document.getElementById('cpX').onclick = cerrarTaller;
  function cerrarTaller() { if (!TA.abierto) return; TA.abierto = false; TL.style.display = 'none'; uiLock = TA.lock; }
  addEventListener('keydown', e => { if (TA.abierto && e.key === 'Escape') { e.stopPropagation(); cerrarTaller(); } }, true);
  const vacio = (w, h) => '.'.repeat(256 * w * h);
  function abrirTaller() {
    if (TA.abierto) return;
    if (!esEst()) {                                                    // 👩‍🏫 el profe revisa aquí mismo (igual que en la Tienda de Diseño)
      TA.abierto = true; TA.lock = bloquear(); TL.style.display = 'flex';
      document.getElementById('cpTabs').innerHTML = '';
      const C = document.getElementById('cpC'); C.innerHTML = '<div class="card" id="cpProfe"></div>'; seccionProfe(document.getElementById('cpProfe'));
      return;
    }
    TA.abierto = true; TA.lock = bloquear(); TL.style.display = 'flex'; if (!TA.grid) TA.grid = vacio(TA.w, TA.h);
    cargarMios().then(pintarTaller); pintarTaller();
  }
  async function cargarMios() { try { TA.mios = (await api('/api/carpinteria/mios?userId=' + encodeURIComponent(uid()))).disenos; } catch (e) {} }
  // plantillas para partir
  function plantilla(nombre) {
    const P = { mesa: [2, 1], silla: [1, 1], repisa: [2, 1], cama: [1, 2], baul: [1, 1] }[nombre]; TA.w = P[0]; TA.h = P[1];
    const gw = 16 * TA.w, gh = 16 * TA.h, g = Array(gw * gh).fill('.'), pon = (x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 0 && j >= 0 && i < gw && j < gh) g[j * gw + i] = c; };
    if (nombre === 'mesa') { pon(1, 3, 30, 8, '3'); pon(1, 3, 30, 2, '4'); pon(2, 11, 2, 4, '1'); pon(28, 11, 2, 4, '1'); }
    if (nombre === 'silla') { pon(3, 1, 10, 5, '2'); pon(3, 6, 10, 5, '3'); pon(3, 11, 2, 4, '1'); pon(11, 11, 2, 4, '1'); }
    if (nombre === 'repisa') { pon(1, 2, 30, 12, '2'); pon(3, 4, 12, 8, '1'); pon(17, 4, 12, 8, '1'); pon(1, 2, 30, 2, '4'); }
    if (nombre === 'cama') { pon(1, 0, 14, 4, '1'); pon(1, 4, 14, 26, '2'); pon(2, 5, 12, 6, '6'); pon(2, 11, 12, 18, 'd'); }
    if (nombre === 'baul') { pon(1, 3, 14, 11, '2'); pon(1, 3, 14, 3, '1'); pon(7, 7, 2, 3, 'b'); }
    TA.grid = g.join(''); TA.hist = [];
  }
  function pintarTaller() {
    if (!TA.abierto) return;
    const TABS = [['disenar', '✏️ Diseñar'], ['mios', '📋 Mis muebles'], ['comprar', '🛒 Comprar muebles de estudiantes'], ['ideas', '💡 Cómo se hace un mueble']];
    document.getElementById('cpTabs').innerHTML = TABS.map(([k, n]) => '<button type="button" data-tab="' + k + '" class="' + (TA.tab === k ? 'sel' : '') + '">' + n + '</button>').join('');
    document.querySelectorAll('#cpTabs [data-tab]').forEach(b => b.onclick = () => { if (b.dataset.tab === 'comprar') { cerrarTaller(); abrirTienda('est'); return; } TA.tab = b.dataset.tab; pintarTaller(); });
    const C = document.getElementById('cpC');
    if (TA.tab === 'mios') {
      const L = TA.mios || [];
      C.innerHTML = L.length ? '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:10px" id="cpL"></div>' : '<div class="card">Aún no diseñas muebles. ¡Anímate en «✏️ Diseñar»!</div>';
      L.forEach(d => {
        const card = document.createElement('div'); card.className = 'card'; DIS['c:' + d.id] = { w: d.w, h: d.h, grid: d.grid, n: d.nombre };
        card.appendChild(previa('c:' + d.id, { w: d.w, h: d.h, grid: d.grid, cat: 'piso', n: d.nombre }));
        const est = { pendiente: '⏳ Esperando revisión', aprobado: '✅ A la venta', rechazado: '❌ Rechazado' }[d.estado];
        card.insertAdjacentHTML('beforeend', '<b>' + escH(d.nombre) + '</b><br><small>' + d.precio + ' 💎 · ' + d.w + '×' + d.h + '</small><div>' + est + (d.motivo ? '<br><small>Motivo: ' + escH(d.motivo) + '</small>' : '') + '</div>' +
          (d.estado === 'aprobado' ? '<small>🛒 ' + d.ventas + ' vendido' + (d.ventas === 1 ? '' : 's') + ' · ganaste ' + plata(d.ganadoC) + '</small>' : '<button type="button" class="btn mal" style="margin-top:6px" data-b="' + d.id + '">🗑️ Borrar</button>'));
        document.getElementById('cpL').appendChild(card);
      });
      C.querySelectorAll('[data-b]').forEach(b => b.onclick = async () => { if (!confirm('¿Borrar este diseño?')) return; try { TA.mios = (await api('/api/carpinteria/borrar', { id: b.dataset.b })).disenos; } catch (e) { toast('⚠️ ' + e.message); } pintarTaller(); });
      return;
    }
    if (TA.tab === 'ideas') {
      C.innerHTML = '<div class="card"><h3>🪵 Cómo se hace un mueble de verdad</h3><ol style="margin:0;padding-left:20px"><li><b>Diseño:</b> se dibuja el mueble con sus medidas (largo, ancho y alto). Es lo que haces aquí.</li><li><b>Materiales:</b> se elige la madera (pino es barato y liviano; roble y raulí son más duros y caros) y se calcula cuánta se necesita.</li><li><b>Corte:</b> «mide dos veces y corta una»: un corte mal hecho es madera perdida.</li><li><b>Armado:</b> se une con tornillos, tarugos o cola fría.</li><li><b>Terminación:</b> se lija y se barniza o se pinta para protegerlo.</li></ol></div>' +
        '<div class="card"><h3>💰 ¿A qué precio lo vendo?</h3>Un carpintero suma lo que gastó en materiales, su tiempo de trabajo y una ganancia. Si lo pones muy caro nadie lo compra; si lo pones muy barato, no ganas. Además, el precio incluye un <b>19 % de IVA</b> que va a la Caja de Impuestos: con 3 💎 recibes unos 2 💎 52 🔹.</div>' +
        '<div class="card"><h3>✅ Para que lo aprueben</h3>Que sea un mueble o adorno de verdad, bien pintado y con un nombre respetuoso. Sin burlas, groserías ni dibujos de otras personas.</div>';
      return;
    }
    const gw = 16 * TA.w, gh = 16 * TA.h, cel = Math.max(6, Math.min(18, Math.floor(Math.min(560, innerWidth - 60) / gw), Math.floor((innerHeight - 260) / gh)));
    C.innerHTML = '<div style="display:flex;gap:12px;flex-wrap:wrap;align-items:flex-start">' +
      '<div><canvas id="cpCv" width="' + gw * cel + '" height="' + gh * cel + '" style="border:3px solid #6d4c33;border-radius:4px;touch-action:none;cursor:crosshair;background:repeating-conic-gradient(#eee 0 25%,#fff 0 50%) 0 0/' + cel * 2 + 'px ' + cel * 2 + 'px"></canvas></div>' +
      '<div style="flex:1;min-width:220px;display:flex;flex-direction:column;gap:8px">' +
      '<div class="card"><h3>📐 Tamaño (casillas)</h3><div class="tabs">' + [[1, 1], [2, 1], [1, 2], [2, 2]].map(([w, h]) => '<button type="button" data-sz="' + w + ',' + h + '" class="' + (TA.w === w && TA.h === h ? 'sel' : '') + '">' + w + ' × ' + h + '</button>').join('') + '</div>' +
      '<div class="tabs">🪵 Partir de: ' + ['mesa', 'silla', 'repisa', 'cama', 'baul'].map(n => '<button type="button" data-pl="' + n + '">' + n + '</button>').join('') + '</div></div>' +
      '<div class="card"><h3>🎨 Colores</h3><div style="display:flex;flex-wrap:wrap;gap:4px">' + Object.keys(HD.PALETA).map(k => '<button type="button" data-col="' + k + '" style="width:28px;height:28px;border-radius:6px;cursor:pointer;background:' + HD.PALETA[k] + ';border:3px solid ' + (TA.color === k && TA.herr !== 'goma' ? '#e63946' : '#ccc') + '"></button>').join('') + '</div>' +
      '<div class="tabs" style="margin-top:6px">' + [['lapiz', '✏️ Lápiz'], ['balde', '🪣 Balde'], ['goma', '🧽 Goma']].map(([k, n]) => '<button type="button" data-h="' + k + '" class="' + (TA.herr === k ? 'sel' : '') + '">' + n + '</button>').join('') +
      '<button type="button" id="cpEsp" class="' + (TA.espejo ? 'sel' : '') + '">🪞 Espejo</button><button type="button" id="cpDes">↩️ Deshacer</button><button type="button" id="cpLim">🗑️ Limpiar</button></div></div>' +
      '<div class="card"><h3>👀 Así se verá en el depto</h3><div id="cpPrev"></div></div>' +
      '<div class="card"><h3>🏷️ Nombre y precio</h3><input id="cpNom" maxlength="28" placeholder="Ej: Mesa de pino" value="' + escH(TA.nombre || '') + '" style="width:100%;padding:7px;font:15px system-ui;border:2px solid #e9c46a;border-radius:6px;box-sizing:border-box">' +
      '<div style="margin-top:6px">Precio: <select id="cpPre" style="font:15px system-ui;padding:4px">' + [1, 2, 3, 4, 5].map(n => '<option value="' + n + '"' + ((TA.precio || 2) === n ? ' selected' : '') + '>' + n + ' 💎</option>').join('') + '</select></div>' +
      '<button type="button" class="btn" id="cpEnv" style="margin-top:8px;width:100%">📤 Enviar a revisión</button><div class="ayuda" id="cpMsg" style="color:#c0392b">' + escH(TA.msg) + '</div></div></div></div>';
    TA.msg = '';
    const cvs = document.getElementById('cpCv'), g = cvs.getContext('2d');
    const pintarGrid = () => { g.clearRect(0, 0, cvs.width, cvs.height); for (let i = 0; i < TA.grid.length; i++) { const ch = TA.grid[i]; if (ch === '.') continue; g.fillStyle = HD.PALETA[ch]; g.fillRect((i % gw) * cel, Math.floor(i / gw) * cel, cel, cel); }
      g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; for (let x = 16; x < gw; x += 16) { g.beginPath(); g.moveTo(x * cel + .5, 0); g.lineTo(x * cel + .5, cvs.height); g.stroke(); } for (let y = 16; y < gh; y += 16) { g.beginPath(); g.moveTo(0, y * cel + .5); g.lineTo(cvs.width, y * cel + .5); g.stroke(); }
      delete IMG['c:__prev']; const pv = document.getElementById('cpPrev'); pv.innerHTML = ''; pv.appendChild(previa('c:__prev', { w: TA.w, h: TA.h, grid: TA.grid, cat: 'piso', n: '' })); };
    pintarGrid();
    const set = (i, c) => { const a = TA.grid.split(''); a[i] = c; TA.grid = a.join(''); };
    function pintarEn(x, y) {
      if (x < 0 || y < 0 || x >= gw || y >= gh) return;
      const c = TA.herr === 'goma' ? '.' : TA.color, a = TA.grid.split('');
      if (TA.herr === 'balde') { const o = a[y * gw + x]; if (o === c) return; const q = [[x, y]]; while (q.length) { const [i, j] = q.pop(); if (i < 0 || j < 0 || i >= gw || j >= gh || a[j * gw + i] !== o) continue; a[j * gw + i] = c; q.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]); } }
      else { a[y * gw + x] = c; if (TA.espejo) a[y * gw + (gw - 1 - x)] = c; }
      TA.grid = a.join('');
    }
    let pinta = false;
    const pos = e => { const r = cvs.getBoundingClientRect(); return [Math.floor((e.clientX - r.left) / r.width * gw), Math.floor((e.clientY - r.top) / r.height * gh)]; };
    cvs.addEventListener('pointerdown', e => { pinta = true; TA.hist.push(TA.grid); if (TA.hist.length > 40) TA.hist.shift(); try { cvs.setPointerCapture(e.pointerId); } catch (er) {} const [x, y] = pos(e); pintarEn(x, y); pintarGrid(); });
    cvs.addEventListener('pointermove', e => { if (!pinta || TA.herr === 'balde') return; const [x, y] = pos(e); pintarEn(x, y); pintarGrid(); });
    addEventListener('pointerup', () => { pinta = false; });
    C.querySelectorAll('[data-sz]').forEach(b => b.onclick = () => { const [w, h] = b.dataset.sz.split(',').map(Number); if (w === TA.w && h === TA.h) return; if (TA.grid.replace(/\./g, '') && !confirm('Al cambiar el tamaño se borra el dibujo. ¿Seguir?')) return; TA.w = w; TA.h = h; TA.grid = vacio(w, h); TA.hist = []; pintarTaller(); });
    C.querySelectorAll('[data-pl]').forEach(b => b.onclick = () => { if (TA.grid.replace(/\./g, '') && !confirm('Se reemplaza tu dibujo por la plantilla. ¿Seguir?')) return; plantilla(b.dataset.pl); pintarTaller(); });
    C.querySelectorAll('[data-col]').forEach(b => b.onclick = () => { TA.color = b.dataset.col; if (TA.herr === 'goma') TA.herr = 'lapiz'; guardarCampos(); pintarTaller(); });
    C.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { TA.herr = b.dataset.h; guardarCampos(); pintarTaller(); });
    document.getElementById('cpEsp').onclick = () => { TA.espejo = !TA.espejo; guardarCampos(); pintarTaller(); };
    document.getElementById('cpDes').onclick = () => { if (TA.hist.length) { TA.grid = TA.hist.pop(); pintarGrid(); } };
    document.getElementById('cpLim').onclick = () => { if (confirm('¿Borrar todo el dibujo?')) { TA.hist.push(TA.grid); TA.grid = vacio(TA.w, TA.h); pintarGrid(); } };
    const nom = document.getElementById('cpNom'); nom.onkeydown = e => e.stopPropagation();
    function guardarCampos() { const n = document.getElementById('cpNom'), pr = document.getElementById('cpPre'); if (n) TA.nombre = n.value; if (pr) TA.precio = +pr.value; }
    document.getElementById('cpEnv').onclick = async () => {
      guardarCampos();
      try { const d = await api('/api/carpinteria/enviar', { nombre: TA.nombre, precio: TA.precio || 2, w: TA.w, h: TA.h, grid: TA.grid }); sonar(); toast(d.message); TA.mios = d.disenos; TA.grid = vacio(TA.w, TA.h); TA.nombre = ''; TA.hist = []; TA.tab = 'mios'; }
      catch (e) { TA.msg = '⚠️ ' + e.message; }
      pintarTaller();
    };
  }

  // ---------------------------------------------------------------------------------------------
  //  5) Dibujo en el mapa
  // ---------------------------------------------------------------------------------------------
  const _ll = dibujarLlaves;
  dibujarLlaves = function () {
    _ll.apply(this, arguments);
    try {
      if (cur === 'calle') fachadaMuebleria();
      else if (cur === 'muebleria') interiorMuebleria();
      else if (cur === 'carpinteria') interiorCarpinteria();
    } catch (e) { console.error(e); }
  };

  // ---------------------------------------------------------------------------------------------
  //  6) 👩‍🏫 Sección del profesor: muebles de carpintería por aprobar
  // ---------------------------------------------------------------------------------------------
  async function seccionProfe(sec) {
    sec.innerHTML = '<h4>🪚 Carpintería · muebles por aprobar</h4><div>Cargando…</div>';
    let d; try { d = await api('/api/carpinteria/profe', null, true); } catch (e) { sec.innerHTML = '<h4>🪚 Carpintería</h4><div>⚠️ ' + escH(e.message) + '</div>'; return; }
    sec.innerHTML = '<h4>🪚 Carpintería · muebles por aprobar (' + d.pendientes.length + ')</h4>' + (d.pendientes.length ? '' : '<div>No hay muebles esperando revisión. ✅</div>');
    d.pendientes.forEach(m => {
      const box = document.createElement('div'); box.style.cssText = 'display:flex;gap:10px;align-items:center;margin:6px 0;padding:6px;border:1px solid rgba(255,255,255,.2);border-radius:6px';
      const pv = previa('c:' + m.id, { w: m.w, h: m.h, grid: m.grid, cat: 'piso', n: m.nombre }); pv.style.height = '80px'; pv.style.width = 'auto'; pv.style.margin = '0'; box.appendChild(pv);
      const t = document.createElement('div'); t.innerHTML = '<b>' + escH(m.nombre) + '</b> · ' + m.precio + ' 💎<br><small>de ' + escH(m.autor) + ' · ' + m.w + '×' + m.h + '</small><br>';
      const ok = document.createElement('button'); ok.type = 'button'; ok.textContent = '✅ Aprobar'; ok.onclick = async () => { try { toast((await api('/api/carpinteria/profe', { accion: 'aprobar', id: m.id }, true)).message); } catch (e) { toast('⚠️ ' + e.message); } seccionProfe(sec); };
      const no = document.createElement('button'); no.type = 'button'; no.textContent = '❌ Rechazar'; no.style.marginLeft = '6px'; no.onclick = async () => { const motivo = prompt('¿Por qué lo rechazas? (el estudiante lo verá)', ''); if (motivo === null) return; try { toast((await api('/api/carpinteria/profe', { accion: 'rechazar', id: m.id, motivo }, true)).message); } catch (e) { toast('⚠️ ' + e.message); } seccionProfe(sec); };
      t.appendChild(ok); t.appendChild(no); box.appendChild(t); sec.appendChild(box);
    });
  }

  window.HOGAR = { encima: dibujarPanel, decorar: abrirEditor, tienda: abrirTienda, taller: abrirTaller, seccionProfe, recargar: () => { H.at = 0; } };
})();
