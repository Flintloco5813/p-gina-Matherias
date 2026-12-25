// ===== 🏦 TALLER DE ECONOMÍA (pasillo de talleres, puerta de abajo «ECONOMÍA») =====
// Se carga al final de index.html, después de pasillo_talleres.js: <script src="taller_economia.js"></script>
// ABIERTO PARA TODOS. Los estudiantes ven la caja, los cofres y el banco en modo «solo mirar»; solo el profesor los configura.
// Usa del juego: MAPS, MAP, cur, p, T, V, ctx, rect, talking, locked, uiLock, action, warp, dibujarLlaves, toast, LOGROS.
//
// Qué hay adentro:
//  · 👩‍💼 La economista (Profesora Elena): abre el chatbot de economía (chat_economia.html), que orienta a los estudiantes
//    para ganar, comprar, ahorrar y administrar bien sus diamantes.
//  · 🧾 CAJA DE IMPUESTOS (izquierda): lo recaudado con el IVA de 19 % de las ventas de la Tienda de Diseño, los últimos
//    movimientos, cuánto dinero circula y cuánto está ahorrado en el Banco del Colegio.
//  · 🎁 MESA DE COFRES (derecha): el profesor elige si al completar los 7 círculos los cofres salen a veces, siempre o
//    nunca, y de qué tipo (al azar, uno fijo o uno personalizado con los diamantes y anotaciones que quiera).
//  · 🏦 MESÓN DEL BANCO (abajo): el profesor fija la ganancia diaria de las cuentas de ahorro (0,1 % a 10 %), el tipo de
//    interés por defecto (simple o compuesto) y si cada estudiante puede elegir el suyo.
//  · 📜 PIZARRAS (arriba): las reglas de la economía del juego (cristales, IVA, cofres, ahorro e interés).
// Servidor: economia.js (rutas /api/economia/...).
(function () {
  'use strict';
  if (!MAPS.pasillo_talleres || MAPS.taller_economia) return;
  const ROOM = 'taller_economia', PASILLO = 'pasillo_talleres', PX = 48, PY = 9;
  const esProfe = () => sessionStorage.getItem('rol') === 'profesor';
  const tHeaders = extra => Object.assign({ 'x-teacher-token': sessionStorage.getItem('teacherToken') || '' }, extra || {});
  const $ = id => document.getElementById(id);
  const escT = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const fmt = cr => { cr = Math.max(0, Math.round(cr || 0)); const d = Math.floor(cr / 100), c = cr % 100; return d && c ? d + ' 💎 ' + c + ' 🔹' : d ? d + ' 💎' : c + ' 🔹'; };

  // ---------------------------------------------------------------------------------------------
  //  PUERTA EN EL PASILLO DE TALLERES (abajo, x = 48)
  // ---------------------------------------------------------------------------------------------
  const P = MAPS[PASILLO];
  P.rows[PY] = P.rows[PY].slice(0, PX) + 'E' + P.rows[PY].slice(PX + 1);
  P.warps[PX + ',' + PY] = [ROOM, 11, 1, 'down'];
  if (window.PASILLO_TALLERES) window.PASILLO_TALLERES.puertas.push({ x: PX, y: PY, id: ROOM, tag: 'ECONOMÍA', emoji: '🏦', color: '#1e8449', claro: '#82e0aa', abierta: true });
  // Al entrar se cargan los datos del letrero de la Bolsa (tasa de ahorro, IVA y cofres)
  const _warp = warp;
  warp = function (to) {
    if (to === ROOM) cargarBolsa();
    return _warp.apply(this, arguments);
  };

  // ---------------------------------------------------------------------------------------------
  //  LA SALA
  // ---------------------------------------------------------------------------------------------
  // # pared · E puerta · R pizarras de reglas · M caja de impuestos · K mesa de cofres · B mesón del banco · P plantas
  // V bóveda · A cajero automático · G lingotes de oro · C chanchito de ahorro · X sacos de diamantes (decoración que enseña algo al tocarla)
  MAPS[ROOM] = {
    rows: [   // 23 × 11: todo corrido 4 casillas al centro
      '###########E###########',
      '#PRR.RRR.......RRR.RRP#',
      '#.....................#',
      '#M...................M#',
      '#M....MM.......KK....M#',
      '#.....................#',
      '#R...V...........A...R#',
      '#R...G...........C...R#',
      '#.........BBB.........#',
      '#Pq..PX.........XP..qP#',
      '#######################'
    ],
    fl: ['#eef6ee', '#e1eee2'], wall: '#1e6b45', trim: '#145232',
    hint: '🏦 Taller de Economía · 👩‍💼 economista: chatbot · 🧾 caja de impuestos (izq.) · 🎁 cofres (der.) · 🏦 banco (abajo) · 🏧🐷🥇🔐💰 tócalos y aprende · 📜 reglas (arriba) · salida arriba',
    warps: { '11,0': [PASILLO, PX, PY - 1, 'up'] },
    npcs: [
      { name: 'Profesora Elena (Economía)', body: '#1e8449', hair: '#3b2412', x: 11, y: 5, dir: 'down', roam: 1, go: true, url: 'chat_economia.html', btn: '🏦 ¡Hablar con la economista!',
        lines: [
          '¡Hola! Soy la profesora Elena 👩‍💼, economista del colegio.',
          'Aquí aprenderemos a usar bien los diamantes: cómo ganarlos, cuándo conviene comprar, cuánto se paga de impuesto y cómo crece el ahorro.',
          'Toca la caja de impuestos, los cofres, el banco y todo lo que hay en la sala: cada cosa te enseña algo. ¡Y pregúntame lo que quieras! 📈'
        ] }
    ]
  };

  // ---------- Dibujo ----------
  function letrero(texto, cx, cy, fondo) {
    ctx.save(); ctx.font = 'bold 9px Courier New'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const w = Math.ceil(ctx.measureText(texto).width) + 14;
    ctx.fillStyle = fondo || '#145232'; ctx.fillRect(cx - w / 2, cy - 8, w, 16);
    ctx.strokeStyle = '#f5c542'; ctx.lineWidth = 2; ctx.strokeRect(cx - w / 2 + 1, cy - 7, w - 2, 14);
    ctx.fillStyle = '#fff'; ctx.fillText(texto, cx, cy + 1); ctx.restore();
  }
  function pizarra(X, Y, k) {                          // pizarra con un gráfico que sube
    rect(X, Y + 2, T, T - 8, '#2d4a3e'); rect(X, Y + 2, T, 2, '#8b5a2b'); rect(X, Y + T - 8, T, 2, '#8b5a2b');
    const alt = [6, 9, 7, 12, 14, 18][k % 6];
    rect(X + 4, Y + 20 - alt / 2, 4, alt / 2, '#7dff9b'); rect(X + 11, Y + 20 - alt * 0.7, 4, alt * 0.7, '#ffd84a'); rect(X + 18, Y + 20 - alt, 4, alt, '#5dade2');
    rect(X + 3, Y + 20, 22, 1, '#fff');
  }
  function caja(X, Y, k) {                             // caja fuerte con monedas
    rect(X + 2, Y + 6, T - 4, T - 8, '#566573'); rect(X + 4, Y + 8, T - 8, T - 12, '#7f8c8d');
    rect(X + 12, Y + 14, 8, 8, '#2c3e50'); rect(X + 15, Y + 17, 2, 2, '#f1c40f');
    if (k % 2) { rect(X + 4, Y + 2, 6, 4, '#f1c40f'); rect(X + 11, Y + 3, 6, 3, '#5dade2'); rect(X + 18, Y + 2, 6, 4, '#f1c40f'); }
  }
  function cofres(X, Y, k) {                           // mesa con cofres (los mismos dibujos que aparecen en los chatbots)
    rect(X, Y + 16, T, 9, '#a0522d'); rect(X, Y + 16, T, 3, '#cd853f'); rect(X + 2, Y + 25, 3, 6, '#6e3b1f'); rect(X + T - 5, Y + 25, 3, 6, '#6e3b1f');
    const im = window.COFRE_ARTE && COFRE_ARTE.img(k % 2 ? 'oro' : 'diamante');
    const sube = Math.round(Math.sin(frame / 14 + k) * 1.5);
    if (im && im.complete) ctx.drawImage(im, X + 1, Y - 6 + sube, 30, 26);
    else { rect(X + 6, Y + 3, 20, 13, '#d4a20b'); rect(X + 14, Y + 8, 4, 4, '#2c3e50'); }
    if ((frame + k * 23) % 90 < 12) chispa(X + 6 + (k * 7) % 20, Y - 4, '#fff6b0');
  }
  function banco(X, Y, k) {                            // mesón del banco con ventanilla
    rect(X, Y + 8, T, T - 8, '#1e6b45'); rect(X, Y + 8, T, 4, '#f5c542'); rect(X + 2, Y + 14, T - 4, T - 18, '#145232');
    if (k === 7) { rect(X + 8, Y, 16, 10, '#d5f5e3'); rect(X + 10, Y + 2, 12, 6, '#82e0aa'); rect(X + 13, Y + 3, 6, 4, '#145232'); }
    else { rect(X + 10, Y + 2, 12, 6, '#f1c40f'); rect(X + 12, Y + 3, 8, 4, '#d4ac0d'); }
  }
  // ----- decoración nueva -----
  function chispa(x, y, c) { rect(x, y + 2, 5, 1, c || '#fff'); rect(x + 2, y, 1, 5, c || '#fff'); }
  function boveda(X, Y) {                              // puerta redonda de bóveda con manilla que gira
    rect(X, Y, T, T, '#4d5656'); rect(X + 2, Y + 2, T - 4, T - 4, '#707b7c');
    ctx.save(); ctx.translate(X + 16, Y + 16);
    ctx.fillStyle = '#95a5a6'; ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2c3e50'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#bdc3c7'; ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
    ctx.rotate(frame / 40); ctx.strokeStyle = '#f1c40f'; ctx.lineWidth = 2.5;
    for (let i = 0; i < 3; i++) { ctx.rotate(Math.PI * 2 / 3); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -10); ctx.stroke(); ctx.fillStyle = '#f1c40f'; ctx.beginPath(); ctx.arc(0, -10, 2, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#2c3e50'; ctx.beginPath(); ctx.arc(0, 0, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    rect(X + 1, Y + 6, 3, 5, '#2c3e50'); rect(X + 1, Y + 21, 3, 5, '#2c3e50');   // bisagras
  }
  function cajero(X, Y) {                              // cajero automático con pantalla que parpadea
    rect(X + 3, Y, 26, T, '#1f618d'); rect(X + 3, Y, 26, 3, '#5dade2'); rect(X + 5, Y + 4, 22, 11, '#0b2b3d');
    const on = (frame >> 4) % 2;
    rect(X + 7, Y + 6, 18, 7, on ? '#2ecc71' : '#27ae60');
    ctx.fillStyle = '#0b3d1a'; ctx.font = 'bold 6px Courier New'; ctx.textAlign = 'center'; ctx.fillText(on ? 'HOLA!' : '$ 💎', X + 16, Y + 11.5); ctx.textAlign = 'left';
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) rect(X + 8 + i * 5, Y + 17 + j * 4, 3, 2, '#d6eaf8');
    rect(X + 23, Y + 18, 4, 8, '#0b2b3d'); rect(X + 24, Y + 19, 2, 6, '#f1c40f');   // ranura de tarjeta
    rect(X + 6, Y + 29, 20, 2, '#154360');
  }
  function lingotes(X, Y) {                            // pirámide de lingotes de oro
    const l = (x, y) => { rect(x, y, 10, 6, '#b7950b'); rect(x + 1, y, 8, 4, '#f4d03f'); rect(x + 2, y + 1, 4, 1, '#fff6c8'); };
    rect(X + 1, Y + 26, 30, 5, '#7e5109');
    l(X + 2, Y + 20); l(X + 11, Y + 20); l(X + 20, Y + 20); l(X + 6, Y + 14); l(X + 15, Y + 14); l(X + 11, Y + 8);
    if ((frame >> 3) % 12 < 2) chispa(X + 19, Y + 6, '#fffbe0');
    if ((frame >> 3) % 15 === 7) chispa(X + 5, Y + 17, '#fffbe0');
  }
  function chanchito(X, Y) {                           // chanchito de ahorro con una moneda que cae
    const c = '#f5a3c7', o = '#d6679b';
    rect(X + 6, Y + 12, 22, 14, c); rect(X + 4, Y + 15, 26, 9, c); rect(X + 26, Y + 16, 5, 6, o); rect(X + 28, Y + 18, 1, 1, '#7a2c52'); rect(X + 28, Y + 20, 1, 1, '#7a2c52');
    rect(X + 9, Y + 9, 4, 4, o); rect(X + 20, Y + 9, 4, 4, o);                       // orejas
    rect(X + 22, Y + 16, 2, 2, '#2c3e50');                                            // ojo
    rect(X + 8, Y + 26, 4, 4, o); rect(X + 21, Y + 26, 4, 4, o);                     // patas
    rect(X + 13, Y + 12, 7, 2, '#7a2c52');                                            // ranura
    rect(X + 9, Y + 15, 4, 3, '#fbd3e6');                                             // brillo
    const t = frame % 70;                                                             // la moneda baja y entra
    if (t < 28) { const yy = Y - 4 + t * 0.6; rect(X + 14, yy, 5, 5, '#f1c40f'); rect(X + 15, yy + 1, 2, 2, '#fff3a0'); }
  }
  function saco(X, Y, k) {                             // saco de diamantes
    rect(X + 7, Y + 12, 18, 16, '#c39b62'); rect(X + 5, Y + 16, 22, 10, '#c39b62'); rect(X + 11, Y + 8, 10, 5, '#a37b44'); rect(X + 10, Y + 12, 12, 2, '#6e4f22');
    rect(X + 7, Y + 26, 18, 3, '#a37b44');
    ctx.font = '11px serif'; ctx.textAlign = 'center'; ctx.fillText('💎', X + 16, Y + 24); ctx.textAlign = 'left';
    const g = (frame + k * 30) % 80;
    if (g < 20) { rect(X + 14, Y + 4 - g / 4, 4, 4, '#5dade2'); rect(X + 15, Y + 4 - g / 4, 1, 1, '#fff'); }
  }
  // letrero electrónico de la «Bolsa del Colegio» (los datos vienen del servidor al entrar)
  let tasaActual = null;                               // % diario del banco (para el letrero del mesón)
  let bolsa = '📈 BOLSA DEL COLEGIO   ·   100 CRISTALES = 1 💎   ·   IVA 19 %   ·   AHORRA Y GANA INTERÉS   ·   ';
  window.BOLSA_ECO = () => bolsa;   // 🧊 el letrero 3D (hall3d.js) muestra el mismo texto
  async function cargarBolsa() {
    try {
      const d = await (await fetch('/api/economia/estado?userId=' + encodeURIComponent(localStorage.getItem('rpgUserId') || ''), { cache: 'no-store' })).json();
      const tasa = d.ahorro && d.ahorro.tasa != null ? d.ahorro.tasa : (d.tasaDiaria || 0) * 100;
      tasaActual = tasa;
      bolsa = '📈 BOLSA DEL COLEGIO   ·   100 CRISTALES = 1 💎   ·   IVA ' + d.iva + ' %   ·   AHORRO ' + String(tasa).replace('.', ',') + ' % AL DÍA   ·   ' +
        '💎 ▲ SE GANA APRENDIENDO   ·   🎁 COFRES: ' + (d.cofres || []).map(c => c.nombre.replace('Cofre de ', '').toUpperCase() + ' ' + c.prob + '%').join(' · ') + '   ·   ';
    } catch (e) {}
  }
  function letreroBolsa(x0, x1, y) {
    const w = x1 - x0;
    rect(x0 - 3, y - 3, w + 6, 20, '#f5c542'); rect(x0, y, w, 14, '#081a0f');
    ctx.save(); ctx.beginPath(); ctx.rect(x0 + 2, y, w - 4, 14); ctx.clip();
    ctx.font = 'bold 10px Courier New'; ctx.fillStyle = '#7dff9b'; ctx.textBaseline = 'middle';
    const tw = ctx.measureText(bolsa).width, off = (frame * 0.8) % tw;
    ctx.fillText(bolsa, x0 + 2 - off, y + 7.5); ctx.fillText(bolsa, x0 + 2 - off + tw, y + 7.5);
    ctx.restore();
  }
  function lampara(cx) {                               // lámpara colgante con su luz en el piso
    rect(cx - 1, T * 1, 2, 7, '#2c3e50'); rect(cx - 7, T + 7, 14, 4, '#f5c542'); rect(cx - 5, T + 11, 10, 2, '#fff6c8');
    const g = ctx.createRadialGradient(cx, T * 2.4, 2, cx, T * 2.4, 46);
    g.addColorStop(0, 'rgba(255,240,170,.38)'); g.addColorStop(1, 'rgba(255,240,170,0)');
    ctx.fillStyle = g; ctx.fillRect(cx - 50, T * 1.2, 100, 70);
  }
  function alfombra() {                                // alfombra roja desde la puerta hasta el banco, con un emblema 💎
    const x = 6 * T + 6, w = 3 * T - 12;
    rect(x, T, w, 7 * T, '#a93226'); rect(x + 3, T, w - 6, 7 * T, '#c0392b');
    rect(x + 3, T, 2, 7 * T, '#f5c542'); rect(x + w - 5, T, 2, 7 * T, '#f5c542');
    for (let y = T + 10; y < 8 * T; y += 22) rect(x + w / 2 - 2, y, 4, 4, '#e6b0aa');
    const cx = 7.5 * T, cy = 6.5 * T;                  // emblema
    ctx.fillStyle = '#f5c542'; ctx.beginPath(); ctx.arc(cx, cy, 20, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#922b21'; ctx.beginPath(); ctx.arc(cx, cy, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5dade2'; ctx.beginPath(); ctx.moveTo(cx, cy - 11); ctx.lineTo(cx + 10, cy - 2); ctx.lineTo(cx, cy + 12); ctx.lineTo(cx - 10, cy - 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#aee9ff'; ctx.beginPath(); ctx.moveTo(cx, cy - 11); ctx.lineTo(cx - 10, cy - 2); ctx.lineTo(cx, cy - 2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#1b4f72'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx - 10, cy - 2); ctx.lineTo(cx + 10, cy - 2); ctx.stroke();
  }
  function sala() {
    const fl = MAPS[ROOM].fl;
    ctx.save(); ctx.translate(4 * T, 0); try { alfombra(); } finally { ctx.restore(); }   // en la medida antigua, al centro
    for (let y = 0; y < MAP.length; y++) for (let x = 0; x < MAP[0].length; x++) {
      const c = MAP[y][x]; if (!'RMKBVAGCX'.includes(c) || c === '.') continue;
      const X = x * T, Y = y * T;
      rect(X, Y, T, T, (x + y) % 2 ? fl[0] : fl[1]);
      if (c === 'R') pizarra(X, Y, x); else if (c === 'M') caja(X, Y, x); else if (c === 'B') banco(X, Y, x); else if (c === 'K') cofres(X, Y, x);
      else if (c === 'V') boveda(X, Y); else if (c === 'A') cajero(X, Y); else if (c === 'G') lingotes(X, Y); else if (c === 'C') chanchito(X, Y); else if (c === 'X') saco(X, Y, x);
    }
    ctx.save(); ctx.translate(4 * T, 0);   // lámparas y letreros en la medida antigua, corridos al centro de la sala de 23
    lampara(5 * T + 16); lampara(9 * T + 16);
    letrero('🏦 TALLER DE ECONOMÍA', 3.5 * T, 0.5 * T); letreroBolsa(8.3 * T, 14 * T - 4, 0.5 * T - 7);
    letrero('📜 REGLAS', 2.5 * T, 2.4 * T, '#2d4a3e'); letrero('📜 REGLAS', 12.5 * T, 2.4 * T, '#2d4a3e');
    letrero('🧾 CAJA DE IMPUESTOS', 3 * T, 5.55 * T, '#566573'); letrero('🎁 COFRES', 12 * T, 5.55 * T, '#a0522d');
    letrero('🏦 BANCO · AHORRO ' + (tasaActual == null ? '…' : String(tasaActual).replace('.', ',')) + ' % AL DÍA', 7.5 * T, 9.55 * T, '#1e6b45');
    ctx.restore();
  }
  const _ll = dibujarLlaves;
  dibujarLlaves = function () {
    _ll.apply(this, arguments);
    try { if (cur === ROOM) sala(); } catch (e) { console.error(e); }
  };

  // ---------------------------------------------------------------------------------------------
  //  PANELES DEL PROFESOR
  // ---------------------------------------------------------------------------------------------
  const css = document.createElement('style');
  css.textContent = '.teAviso{background:#7dff9b;color:#06301a;font-weight:bold;padding:8px 12px;border-radius:4px;margin-bottom:8px}.teAviso.err{background:#c0392b;color:#fff}' +
    '.teNums{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin-bottom:8px}' +
    '.teNums div{background:#120c2c;border:2px solid #4b3b8f;border-radius:4px;padding:8px;text-align:center}.teNums b{display:block;font-size:20px;color:#ffd84a}.teNums small{color:#cdbcff;font-size:11px}' +
    '.teMov{font-size:12px;line-height:1.5}.teMov div{border-bottom:1px dashed #4b3b8f;padding:3px 0}' +
    '.teForm label{display:block;margin:6px 0;cursor:pointer}.teForm select,.teForm input{font:inherit;font-size:14px;padding:5px;border-radius:4px;border:2px solid #4b3b8f;background:#fff;color:#222}' +
    '.teTabla{width:100%;border-collapse:collapse;font-size:13px}.teTabla td,.teTabla th{border:1px solid #4b3b8f;padding:4px 6px;text-align:center}.teTabla th{background:#2a1f55}';
  document.head.appendChild(css);
  let body = null;
  function abrirPanel(titulo, cargarYpintar) {
    if (!window.LOGROS) return;
    LOGROS.abrirMG({ titulo, juego: { salir() {} } });
    body = $('mgBody'); body.innerHTML = '<div class="mgCard"><p>Cargando… 🏦</p></div>';
    cargarYpintar();
  }
  const aviso = (texto, error) => '<div class="teAviso' + (error ? ' err' : '') + '">' + escT(texto) + '</div>';
  async function pedir(url, opts) {
    const r = await fetch(url, Object.assign({ cache: 'no-store', headers: tHeaders({ 'Content-Type': 'application/json' }) }, opts || {}));
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || 'No se pudo conectar.');
    return d;
  }

  // 🧾 Caja de impuestos
  function panelCaja() {
    abrirPanel('🧾 CAJA DE IMPUESTOS', async () => {
      try {
        const d = await pedir('/api/economia/caja');
        const fecha = t => new Date(t).toLocaleString('es-CL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
        body.innerHTML = '<div class="mgCard"><h4>🧾 Caja de impuestos del colegio</h4><p>Cada venta de la Tienda de Diseño paga el <b>IVA de ' + d.iva + ' %</b>: el vendedor recibe el precio menos el impuesto, y el impuesto llega aquí. Es como lo que recauda el Estado para el bien de todos.</p></div>' +
          '<div class="teNums"><div><small>En la caja</small><b>' + fmt(d.caja) + '</b></div><div><small>Recaudado en total</small><b>' + fmt(d.recaudado) + '</b></div>' +
          '<div><small>Dinero en las billeteras</small><b>' + fmt(d.circulando) + '</b></div><div><small>Ahorrado en el banco</small><b>' + fmt(d.ahorrado) + '</b></div></div>' +
          '<div class="mgCard"><h4>Últimos movimientos</h4><div class="teMov">' + (d.movimientos.length ? d.movimientos.map(m => '<div>' + (m.cristales < 0 ? '🏗️ −' + fmt(-m.cristales) : '+' + fmt(m.cristales)) + ' · ' + escT(m.detalle) + ' <small style="color:#cdbcff">(' + fecha(m.at) + ')</small></div>').join('') : 'Todavía no hay ventas con impuesto.') + '</div></div>';
      } catch (e) { body.innerHTML = aviso('⚠️ ' + e.message, true); }
    });
  }
  // 🎁 Configurar los cofres
  function panelCofres(msg, error) {
    abrirPanel('🎁 COFRES DE LOS CHATBOTS', async () => {
      try {
        const d = await pedir('/api/economia/cofres'), c = d.config || {};
        body.innerHTML = (msg ? aviso(msg, error) : '') +
          '<div class="mgCard"><h4>🎁 ¿Cuándo salen los cofres?</h4><p>Al completar los 7 círculos de un chatbot, el estudiante gana 1 💎. Además puede aparecer un <b>cofre</b> con más diamantes y anotaciones positivas. Aquí eliges cuándo y cuál.</p>' +
          '<div class="teForm">' +
            '<label><input type="radio" name="teModo" value="aveces"' + (c.modo === 'aveces' || !c.modo ? ' checked' : '') + '> A veces: <input id="teProb" type="number" min="1" max="99" step="1" value="' + Math.round(d.probAveces * 100) + '" style="width:64px"> % de las veces <small style="color:#cdbcff">(de 1 % a 99 %; recomendado 35 %)</small></label>' +
            [['siempre', 'Siempre (100 %)'], ['nunca', 'Nunca (solo el diamante)']].map(([k, n]) =>
              '<label><input type="radio" name="teModo" value="' + k + '"' + (c.modo === k ? ' checked' : '') + '> ' + n + '</label>').join('') +
            '<label>Tipo de cofre: <select id="teTipo"><option value="aleatorio">🎲 Al azar (según las probabilidades de la tabla)</option>' +
              d.cofres.map(x => '<option value="' + x.id + '"' + (c.tipo === x.id ? ' selected' : '') + '>' + x.emoji + ' Siempre ' + escT(x.nombre) + ' (' + x.diamantes + ' 💎 + ' + x.anotaciones + ' 📝)</option>').join('') +
              '<option value="personalizado"' + (c.tipo === 'personalizado' ? ' selected' : '') + '>🎁 Personalizado (tú eliges cuánto trae)</option></select></label>' +
            '<div id="tePers" style="display:' + (c.tipo === 'personalizado' ? 'block' : 'none') + '">💎 <input id="teD" type="number" min="0" max="' + d.max.diamantes + '" value="' + (c.diamantes || 0) + '" style="width:70px"> diamantes &nbsp; ' +
              '📝 <input id="teA" type="number" min="0" max="' + d.max.anotaciones + '" value="' + (c.anotaciones || 0) + '" style="width:70px"> anotaciones positivas</div>' +
            '<button class="mgBtn go" id="teGuardar" style="margin-top:10px">💾 Guardar</button></div></div>' +
          '<div class="mgCard"><h4>Tipos de cofre (si es al azar)</h4><table class="teTabla"><tr><th>Cofre</th><th>💎</th><th>📝</th><th>Probabilidad</th></tr>' +
            d.cofres.map(x => '<tr><td>' + (window.COFRE_ARTE ? '<span style="display:inline-block;width:38px;height:33px;vertical-align:middle">' + COFRE_ARTE.svg(x.id) + '</span> ' : x.emoji + ' ') + escT(x.nombre) + '</td><td>' + x.diamantes + '</td><td>' + x.anotaciones + '</td><td>' + x.prob + ' %</td></tr>').join('') + '</table></div>';
        if (c.tipo && c.tipo !== 'aleatorio') { const s = $('teTipo'); if (s) s.value = c.tipo; }
        $('teProb').onfocus = $('teProb').oninput = () => { const r = body.querySelector('input[name="teModo"][value="aveces"]'); if (r) r.checked = true; };
        $('teTipo').onchange = () => { $('tePers').style.display = $('teTipo').value === 'personalizado' ? 'block' : 'none'; };
        body.querySelectorAll('input').forEach(i => { i.onkeydown = e => e.stopPropagation(); });
        $('teGuardar').onclick = async () => {
          const modo = (body.querySelector('input[name="teModo"]:checked') || {}).value || 'aveces';
          const prob = Number($('teProb').value);
          if (modo === 'aveces' && !(Number.isInteger(prob) && prob >= 1 && prob <= 99)) { panelCofres('⚠️ La probabilidad debe ser un número entero entre 1 y 99.', true); return; }
          try { const r = await pedir('/api/economia/cofres', { method: 'POST', body: JSON.stringify({ modo, prob, tipo: $('teTipo').value, diamantes: Number($('teD').value), anotaciones: Number($('teA').value) }) }); panelCofres(r.message); }
          catch (e) { panelCofres('⚠️ ' + e.message, true); }
        };
      } catch (e) { body.innerHTML = aviso('⚠️ ' + e.message, true); }
    });
  }
  // 🏦 Banco: tasa diaria y tipo de interés
  function panelBanco(msg, error) {
    abrirPanel('🏦 BANCO DEL COLEGIO', async () => {
      try {
        const d = await pedir('/api/economia/ahorro-config'), c = d.config;
        const ej = d.ejemplo;
        body.innerHTML = (msg ? aviso(msg, error) : '') +
          '<div class="mgCard"><h4>🏦 Cuentas de ahorro</h4><p>Cada estudiante tiene una cuenta de ahorro en su menú ☰. Aquí decides cuánto gana por día y con qué tipo de interés. ' +
            'Al cambiar la tasa, lo ganado hasta hoy se paga con la tasa anterior.</p>' +
          '<div class="teForm">' +
            '<label>📈 Ganancia por día: <input id="teTasa" type="text" inputmode="decimal" maxlength="5" value="' + String(c.tasa).replace('.', ',') + '" style="width:80px"> % <small style="color:#cdbcff">(de ' + String(d.min).replace('.', ',') + ' % a ' + d.max + ' %; recomendado 0,5 %)</small></label>' +
            '<div style="margin-top:8px">Tipo de interés' + (c.eligen ? ' por defecto (para quien no elija)' : ' para todas las cuentas') + ':</div>' +
            '<label><input type="radio" name="teTipoInt" value="simple"' + (c.tipo === 'simple' ? ' checked' : '') + '> 📏 Simple: gana siempre sobre lo depositado</label>' +
            '<label><input type="radio" name="teTipoInt" value="compuesto"' + (c.tipo !== 'simple' ? ' checked' : '') + '> ❄️ Compuesto: gana también sobre los intereses (bola de nieve)</label>' +
            '<label style="margin-top:8px"><input type="checkbox" id="teEligen"' + (c.eligen ? ' checked' : '') + '> Cada estudiante puede elegir simple o compuesto en su banco</label>' +
            '<button class="mgBtn go" id="teGuardarB" style="margin-top:10px">💾 Guardar</button></div></div>' +
          '<div class="mgCard"><h4>Así crecen 10 💎 con la tasa actual (' + String(c.tasa).replace('.', ',') + ' % al día)</h4><table class="teTabla"><tr><th>Tipo</th><th>7 días</th><th>30 días</th></tr>' +
            '<tr><td>📏 Simple</td><td>' + fmt(ej.simple[7]) + '</td><td>' + fmt(ej.simple[30]) + '</td></tr>' +
            '<tr><td>❄️ Compuesto</td><td>' + fmt(ej.compuesto[7]) + '</td><td>' + fmt(ej.compuesto[30]) + '</td></tr></table>' +
            '<p style="margin-top:8px">Cuentas con ahorro: <b>' + d.cuentas + '</b> · 📏 simple: <b>' + d.simples + '</b> · ❄️ compuesto: <b>' + d.compuestas + '</b></p></div>';
        body.querySelectorAll('input').forEach(i => { i.onkeydown = e => e.stopPropagation(); });
        $('teGuardarB').onclick = async () => {
          const tasa = Number(String($('teTasa').value).replace(',', '.'));
          if (!(tasa >= d.min && tasa <= d.max)) { panelBanco('⚠️ La ganancia diaria debe ser entre ' + String(d.min).replace('.', ',') + ' % y ' + d.max + ' %.', true); return; }
          const tipo = (body.querySelector('input[name="teTipoInt"]:checked') || {}).value || 'compuesto';
          try { const r = await pedir('/api/economia/ahorro-config', { method: 'POST', body: JSON.stringify({ tasa, tipo, eligen: $('teEligen').checked }) }); tasaActual = r.config.tasa; cargarBolsa(); panelBanco(r.message); }
          catch (e) { panelBanco('⚠️ ' + e.message, true); }
        };
      } catch (e) { body.innerHTML = aviso('⚠️ ' + e.message, true); }
    });
  }
  // ---------- Vistas para ESTUDIANTES (solo mirar; configurar es del profesor) ----------
  const estado = async () => (await fetch('/api/economia/estado?userId=' + encodeURIComponent(localStorage.getItem('rpgUserId') || ''), { cache: 'no-store' })).json();
  function verCaja() {
    abrirPanel('🧾 CAJA DE IMPUESTOS', async () => {
      try {
        const d = await estado(), c = d.caja || {};
        body.innerHTML = '<div class="mgCard"><h4>🧾 ¿Qué es la Caja de Impuestos?</h4><p>Cada vez que alguien vende ropa en la Tienda de Diseño paga el <b>IVA de ' + d.iva + ' %</b>. ' +
            'Como en Chile, el IVA <b>va incluido en el precio</b> (IVA = precio × ' + d.iva + ' / ' + (100 + d.iva) + '). Ejemplo: si vendes a 10 💎, el IVA es ' + fmt(Math.round(1000 * d.iva / (100 + d.iva))) + ' y recibes ' + fmt(1000 - Math.round(1000 * d.iva / (100 + d.iva))) + '. Cada venta queda en una boleta del 🏛️ IIM. Ese impuesto llega aquí, igual que en Chile el IVA de cada compra llega al Estado para pagar cosas de todos, como escuelas, hospitales y calles.</p></div>' +
          '<div class="teNums"><div><small>En la caja ahora</small><b>' + fmt(c.caja) + '</b></div><div><small>Recaudado desde el comienzo</small><b>' + fmt(c.recaudado) + '</b></div></div>' +
          '<div class="mgCard"><p>💡 ¿Te parece justo el 19 %? ¿Qué debería hacer el colegio con lo recaudado? Conversa con tu curso o pregúntale a la 👩‍💼 Profesora Elena.</p></div>';
      } catch (e) { body.innerHTML = aviso('⚠️ No se pudo conectar.', true); }
    });
  }
  function verCofres() {
    abrirPanel('🎁 COFRES DE LOS CHATBOTS', async () => {
      try {
        const d = await estado(), s = d.cofresSalen || {};
        const cuando = s.modo === 'siempre' ? 'Ahora mismo <b>siempre</b> sale un cofre' : s.modo === 'nunca' ? 'Ahora mismo el profesor desactivó los cofres (solo se gana el diamante)' : 'Ahora mismo sale un cofre el <b>' + s.prob + ' %</b> de las veces';
        const fijo = s.tipo && s.tipo !== 'aleatorio' ? ' <b>(el profesor eligió un cofre fijo)</b>' : '';
        body.innerHTML = '<div class="mgCard"><h4>🎁 ¿Cómo se gana un cofre?</h4><p>Responde bien 7 preguntas en cualquier chatbot (los 7 círculos) y ganas 1 💎. Además puede aparecer un cofre con premio extra. ' + cuando + fijo + '.</p></div>' +
          '<div class="mgCard"><h4>Tipos de cofre</h4><table class="teTabla"><tr><th>Cofre</th><th>💎</th><th>📝</th><th>Probabilidad</th></tr>' +
          d.cofres.map(x => '<tr><td>' + (window.COFRE_ARTE ? '<span style="display:inline-block;width:38px;height:33px;vertical-align:middle">' + COFRE_ARTE.svg(x.id) + '</span> ' : x.emoji + ' ') + escT(x.nombre) + '</td><td>' + x.diamantes + '</td><td>' + x.anotaciones + '</td><td>' + x.prob + ' %</td></tr>').join('') + '</table>' +
          '<p style="margin-top:8px">💡 La probabilidad es la posibilidad de que algo pase: un 2 % es como sacar 2 papelitos premiados de una bolsa con 100. ¡El legendario es muy raro!</p></div>';
      } catch (e) { body.innerHTML = aviso('⚠️ No se pudo conectar.', true); }
    });
  }
  function verBanco() {
    abrirPanel('🏦 BANCO DEL COLEGIO', async () => {
      try {
        const d = await estado(), a = d.ahorro || {}, t = String(a.tasa).replace('.', ',');
        const ej = (tp, dias) => fmt(tp === 'simple' ? 1000 + 1000 * a.tasaDiaria * dias : 1000 * Math.pow(1 + a.tasaDiaria, dias));
        body.innerHTML = '<div class="mgCard"><h4>🏦 Tu cuenta de ahorro</h4><p>Los diamantes que guardas en el banco ganan <b>' + t + ' % cada día</b> (la tasa la fija el profesor). ' +
            'Tienes <b>' + fmt(a.saldo) + '</b> ahorrados con interés <b>' + a.tipo + '</b> y has ganado <b>' + fmt(a.ganado) + '</b> de intereses.</p></div>' +
          '<div class="mgCard"><h4>¿Simple o compuesto? Así crecen 10 💎</h4><table class="teTabla"><tr><th>Tipo</th><th>7 días</th><th>30 días</th></tr>' +
            '<tr><td>📏 Simple</td><td>' + ej('simple', 7) + '</td><td>' + ej('simple', 30) + '</td></tr><tr><td>❄️ Compuesto</td><td>' + ej('compuesto', 7) + '</td><td>' + ej('compuesto', 30) + '</td></tr></table>' +
            '<p style="margin-top:8px">' + (a.eligen ? 'Tú eliges el tipo de interés.' : 'El profesor eligió el tipo de interés para todos.') + ' Para depositar, retirar o cambiar el tipo, ve al <b>menú ☰ › Banco del Colegio</b>.</p>' +
            '<button class="mgBtn go" id="teIrBanco">🏦 Ir a mi banco</button></div>';
        $('teIrBanco').onclick = () => { if (LOGROS.cerrarMG) LOGROS.cerrarMG(); setTimeout(() => { if (typeof openMenu === 'function') openMenu(); setTimeout(() => { const b = $('pmBanco'); if (b) b.scrollIntoView({ block: 'center' }); }, 900); }, 150); };
      } catch (e) { body.innerHTML = aviso('⚠️ No se pudo conectar.', true); }
    });
  }

  // 📜 Reglas
  function panelReglas() {
    abrirPanel('📜 REGLAS DE LA ECONOMÍA', async () => {
      try {
        const d = await pedir('/api/economia/reglas');
        body.innerHTML = d.reglas.map(r => '<div class="mgCard"><h4>' + escT(r.titulo) + '</h4><p>' + escT(r.texto) + '</p></div>').join('');
      } catch (e) { body.innerHTML = aviso('⚠️ ' + e.message, true); }
    });
  }

  // ---------- Interacción ----------
  // lo que enseña cada objeto de decoración al tocarlo
  const DATOS = {
    V: () => toast('🔐 La bóveda del banco guarda los ahorros de todos. En la vida real, el banco presta parte de ese dinero a otras personas y por eso te paga intereses.'),
    G: () => toast('🥇 El oro vale mucho porque es escaso y cuesta conseguirlo. Con los diamantes pasa lo mismo: solo se ganan aprendiendo, y por eso valen.'),
    C: () => toast('🐷 El chanchito enseña la regla de oro: ahorra una parte de todo lo que ganas. Por ejemplo, 2 de cada 10 💎. ¡De a poco se junta mucho!'),
    X: () => toast('💰 Estos sacos son el dinero que circula en el colegio. Mira la 🧾 Caja de Impuestos para saber cuánto hay en billeteras y cuánto está ahorrado.'),
    A: async () => {
      try {
        const d = await (await fetch('/api/economia/estado?userId=' + encodeURIComponent(localStorage.getItem('rpgUserId') || ''), { cache: 'no-store' })).json();
        const b = d.billetera || {}, a = d.ahorro || {};
        toast('🏧 Cajero automático · 👛 billetera: ' + fmt((b.diamantes || 0) * 100 + (b.cristales || 0)) + ' · 🏦 ahorrado: ' + fmt(a.saldo) + ' (interés ' + (a.tipo || 'compuesto') + '). Deposita o retira en el menú ☰ › Banco del Colegio.');
      } catch (e) { toast('🏧 Cajero automático: en el menú ☰ › Banco del Colegio puedes depositar y retirar tus diamantes.'); }
    }
  };
  const _action = action;
  action = function () {
    if (cur === ROOM && !talking && !p.moving && !locked && !uiLock) {
      const [dx, dy] = V[p.dir], row = MAP[p.y + dy], c = row && row[p.x + dx];
      if (c === 'M') { esProfe() ? panelCaja() : verCaja(); return; }
      if (c === 'K') { esProfe() ? panelCofres() : verCofres(); return; }
      if (c === 'R') { panelReglas(); return; }
      if (c === 'B') { esProfe() ? panelBanco() : verBanco(); return; }
      if (DATOS[c]) { DATOS[c](); return; }
    }
    return _action.apply(this, arguments);
  };

  // ---------- Volver del chatbot a ESTA sala ----------
  // El juego guarda 'volver' al ir a un chatbot, pero lo lee ANTES de que se cargue este archivo (la sala aún no existe)
  // y deja al jugador en el hall. Por eso esta sala guarda su propia marca y la aplica aquí.
  const KEY = 'volverEconomia';
  const goBtn = document.getElementById('go');
  if (goBtn) {
    const _go = goBtn.onclick;
    goBtn.onclick = function () {
      try { if (cur === ROOM) sessionStorage.setItem(KEY, JSON.stringify({ x: p.x, y: p.y, dir: p.dir })); } catch (e) {}
      return _go && _go.apply(this, arguments);
    };
  }
  try {
    const v = JSON.parse(sessionStorage.getItem(KEY) || 'null'); sessionStorage.removeItem(KEY);
    if (v) {
      cur = ROOM; MAP = MAPS[ROOM].rows; p.x = v.x; p.y = v.y; p.px = v.x * T; p.py = v.y * T; p.dir = v.dir || 'down';
      if (typeof teacher !== 'undefined') { teacher.x = -9; teacher.y = -9; }
      const h = document.getElementById('hint'); if (h) h.textContent = MAPS[ROOM].hint;
      cargarBolsa();
    }
  } catch (e) {}

  window.TALLER_ECONOMIA = { panelCaja, panelCofres, panelBanco, panelReglas };
})();
