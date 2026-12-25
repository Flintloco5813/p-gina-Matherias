// ===== 🏦 BANCO MATHERIAS (cliente) · servidor: banco_ciudad.js · (el «Banco del Colegio» de la cuenta de ahorro es otro: public/banco.js) =====
// Se carga después de exterior.js e iim.js. La calle mide 90 casillas: el banco está en x = 63..74 (puerta en 68-69) y,
// al lado (x = 76..89), hay un terreno en venta («SE VENDE»), que conecta con lo que explica la ejecutiva.
//   · Adentro: guardia, tótem, mesón de atención al cliente, 2 cubículos de ejecutivos, cajeros automáticos, sala de espera
//     y un exhibidor de folletos. Como en la vida real, el banco SOLO presta: no guarda impuestos ni construye obras.
//   · Panel: 💬 Ejecutiva (chat del crédito hipotecario) · 🧮 Simulador · 💳 Mi cuenta.
(function () {
  'use strict';
  if (!MAPS.calle || MAPS.banco) return;
  const BAN = 'banco', X1 = 63, X2 = 74, PX = 68, PL1 = 76, PL2 = 89;
  const esProfe = () => sessionStorage.getItem('rol') === 'profesor';
  const uid = () => localStorage.getItem('rpgUserId') || '';
  const escH = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const plata = cr => { cr = Math.max(0, Math.round(cr || 0)); const d = Math.floor(cr / 100), c = cr % 100; return d && c ? d + ' 💎 ' + c + ' 🔹' : d ? d + ' 💎' : c + ' 🔹'; };
  const num = (n, dec) => Number(n || 0).toLocaleString('es-CL', { minimumFractionDigits: dec || 0, maximumFractionDigits: dec || 0 });
  const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

  // ---------------------------------------------------------------------------------------------
  //  1) INTERIOR (20 × 13) · m mesón de atención al cliente · G vidrio de cubículo · J escritorio de ejecutivo · A cajero automático
  //     W exhibidor de folletos · k sillas · q planta · t tótem
  // ---------------------------------------------------------------------------------------------
  MAPS[BAN] = {
    rows: [   // 24 × 13: todo corrido 2 casillas al centro
      '########################',
      '#...........G..G.......#',
      '#...........G..G.......#',
      '#mmmmmmmmmmmGJJGGJJGGGG#',
      '#......................#',
      '#......................#',
      '#...kkk..kkk...........#',
      '#......................#',
      '#...kkk..kkk......W....#',
      '#......................#',
      '#AAAA..............t...#',
      '#..q................q..#',
      '###########..###########'
    ],
    fl: ['#f4ecdc', '#ebe0cb'], wall: '#7b2d26', trim: '#4a1a15',
    hint: '🏦 Banco Matherias · 💬 crédito hipotecario con Paula (cubículo 1) · 🧮 simulador con Martín (cubículo 2) · 📄 folletos · 💳 cajeros a la izquierda · salida abajo',
    warps: { '11,12': ['calle', PX, 6, 'down'], '12,12': ['calle', PX + 1, 6, 'down'] },
    npcs: [
      { name: 'Rosa (Atención al cliente)', body: '#7b2d26', hair: '#5d4037', x: 5, y: 2, dir: 'down', lines: ['¡Hola! Bienvenido al Banco Matherias. 🏦', 'Para créditos hipotecarios, pasa a los cubículos del fondo: Paula te explica y Martín te ayuda a simular.'] },
      { name: 'Luis (Atención al cliente)', body: '#7b2d26', hair: '#212121', x: 9, y: 2, dir: 'down', lines: ['Un banco presta plata y cobra intereses por ello. 💳', 'Los impuestos no se pagan aquí: eso se hace en el 🏛️ IIM, aquí al lado.'] },
      { name: 'Ejecutiva Paula', body: '#1c2f52', hair: '#3b2412', x: 13, y: 2, dir: 'down', lines: ['¡Hola! Soy Paula, ejecutiva de créditos hipotecarios. 🏠', 'Acércate a mi escritorio y te explico cómo se compra una casa.'] },
      { name: 'Ejecutivo Martín', body: '#1c2f52', hair: '#795548', x: 18, y: 2, dir: 'down', lines: ['¡Buenas! Soy Martín. 🧮', 'Si quieres, simulamos un crédito: cuánto pie, cuántos años, cuánto sería el dividendo.'] },
      { name: 'Guardia Héctor', body: '#34495e', hair: '#1b1b1b', x: 14, y: 11, dir: 'left', lines: ['¡Bienvenido al Banco Matherias! 👮', 'Los créditos de vivienda se ven en los cubículos del fondo. A la derecha hay folletos con información.'] }
    ]
  };
  MAPS.calle.warps[PX + ',5'] = [BAN, 11, 11, 'up'];
  MAPS.calle.warps[(PX + 1) + ',5'] = [BAN, 12, 11, 'up'];

  function txt(t, x, y, col, font, fondo) {
    ctx.save(); ctx.font = font || 'bold 9px Courier New'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (fondo) { const w = ctx.measureText(t).width + 8; ctx.fillStyle = fondo; ctx.fillRect(x - w / 2, y - 7, w, 14); }
    ctx.fillStyle = col; ctx.fillText(t, x, y); ctx.restore();
  }

  // ---------------------------------------------------------------------------------------------
  //  2) CALLE: fachada del banco y, al lado, el terreno en venta
  // ---------------------------------------------------------------------------------------------
  function fachada() {
    const X = X1 * T, W = (X2 - X1 + 1) * T, H = 6 * T;
    rect(X, 0, W, H - 4, '#ecdcc4');                                                       // muro beige
    rect(X, 0, W, 10, '#7b2d26'); rect(X, 10, W, 3, '#d4a017');                            // cornisa burdeo con línea dorada
    for (let f = 0; f < 2; f++) for (let i = 0; i < 5; i++) { const wx = X + 14 + i * ((W - 28) / 5), wy = 20 + f * 30; rect(wx, wy, (W - 28) / 5 - 10, 24, '#4a1a15'); rect(wx + 2, wy + 2, (W - 28) / 5 - 14, 20, '#d6eaf8'); }
    rect(X + 50, 3 * T - 4, W - 100, 30, '#7b2d26'); rect(X + 52, 3 * T - 2, W - 104, 26, '#922b21'); rect(X + 50, 3 * T + 22, W - 100, 4, '#d4a017');
    txt('🏦 BANCO MATHERIAS', X + W / 2, 3 * T + 11, '#fff', 'bold 12px Courier New');
    const pX = PX * T - 8, pY = 4 * T + 2;                                                  // puerta de vidrio
    rect(pX - 10, pY - 6, 2 * T + 36, 5, '#4a1a15');
    rect(pX, pY, 2 * T + 16, H - pY - 4, '#4a1a15'); rect(pX + 3, pY + 3, T + 2, H - pY - 7, '#d6eaf8'); rect(pX + T + 11, pY + 3, T + 2, H - pY - 7, '#d6eaf8'); rect(pX + T + 4, pY + 3, 4, H - pY - 7, '#4a1a15');
    // cajero automático en la fachada
    const aX = X + W - 70, aY = 4 * T - 4; rect(aX, aY, 30, 34, '#5d6d7e'); rect(aX + 4, aY + 4, 22, 12, '#58d68d'); rect(aX + 8, aY + 20, 14, 3, '#212f3d'); txt('ATM', aX + 15, aY - 6, '#fff', 'bold 7px Courier New', '#922b21');
    txt('Lun-Vie 9:00-14:00', X + 50, 4 * T + 6, '#4a1a15', 'bold 6px Courier New', '#fff');
  }
  function terreno() {                                                                     // 🌱 sitio eriazo en venta
    const X = PL1 * T, W = (PL2 - PL1 + 1) * T, H = 6 * T;
    rect(X, 0, W, H, '#b9975b');
    for (let i = 0; i < 40; i++) { const sx = (i * 97) % W, sy = (i * 53) % (H - 8); rect(X + sx, sy, 3, 2, i % 3 ? '#8d6e3f' : '#7dcea0'); }
    rect(X, H - 14, W, 3, '#7f8c8d'); for (let x = 0; x < W; x += 12) rect(X + x, H - 26, 2, 22, '#7f8c8d');   // reja
    const sX = X + W / 2 - 70, sY = 2 * T - 10;                                            // letrero «SE VENDE»
    rect(sX + 20, sY + 40, 4, 40, '#6e2c00'); rect(sX + 116, sY + 40, 4, 40, '#6e2c00');
    rect(sX, sY, 140, 46, '#c0392b'); rect(sX + 3, sY + 3, 134, 40, '#fdfefe');
    txt('SE VENDE', sX + 70, sY + 13, '#c0392b', 'bold 12px Courier New'); txt('TERRENO 448 m²', sX + 70, sY + 26, '#1c2833', 'bold 8px Courier New'); txt('Consulte crédito en el 🏦 Banco', sX + 70, sY + 37, '#1c2833', 'bold 7px Courier New');
  }
  function interior() {
    const fl = MAPS[BAN].fl;
    for (let y = 0; y < MAP.length; y++) for (let x = 0; x < MAP[0].length; x++) {
      const c = MAP[y][x], X = x * T, Y = y * T, piso = (x + y) % 2 ? fl[0] : fl[1];
      if (c === 'm') { rect(X, Y, T, T, piso); rect(X, Y + 6, T, 24, '#4a1a15'); rect(X, Y + 4, T, 6, '#a04000'); rect(X + 2, Y + 12, T - 4, 16, '#7b2d26'); rect(X, Y - 10, T, 12, 'rgba(174,214,241,.5)');
        if (x === 5 || x === 9) { rect(X + 8, Y - 2, 16, 9, '#212f3d'); rect(X + 10, Y - 1, 12, 6, '#f4d03f'); txt(x === 5 ? '1' : '2', X + 16, Y + 19, '#fff', 'bold 10px Courier New', '#d4a017'); } }
      else if (c === 'G') { rect(X, Y, T, T, piso); rect(X + 13, Y - 4, 6, T + 4, 'rgba(174,214,241,.65)'); rect(X + 13, Y - 4, 6, 2, '#85929e'); if (y === 3) rect(X, Y + 13, T, 6, 'rgba(174,214,241,.65)'); }
      else if (c === 'J') { rect(X, Y, T, T, piso); rect(X, Y + 6, T, 18, '#6e2c00'); rect(X, Y + 4, T, 4, '#a04000'); if (x === 13 || x === 17) { rect(X + 14, Y - 6, 18, 12, '#212f3d'); rect(X + 16, Y - 4, 14, 8, '#aed6f1'); } else { rect(X + 4, Y - 2, 12, 6, '#fdfefe'); rect(X + 18, Y - 1, 6, 5, '#d35400'); } }
      else if (c === 'A') { rect(X, Y, T, T, piso); rect(X + 4, Y - 12, 24, 40, '#5d6d7e'); rect(X + 7, Y - 8, 18, 12, '#58d68d'); rect(X + 9, Y + 8, 14, 8, '#212f3d'); rect(X + 10, Y + 18, 12, 3, '#111'); }
      else if (c === 'W') { rect(X, Y, T, T, piso); rect(X + 2, Y - 16, T - 4, 44, '#4a1a15'); for (let i = 0; i < 3; i++) { rect(X + 5, Y - 13 + i * 13, T - 10, 10, ['#f5b7b1', '#aed6f1', '#f9e79f'][i]); rect(X + 8, Y - 10 + i * 13, T - 16, 2, '#7b2d26'); } txt('📄 FOLLETOS', X + 16, Y - 22, '#fff', 'bold 6px Courier New', '#7b2d26'); }
      else if (c === 'k') { rect(X, Y, T, T, piso); rect(X + 3, Y + 8, 26, 16, '#922b21'); rect(X + 3, Y + 4, 26, 6, '#4a1a15'); rect(X + 5, Y + 24, 3, 6, '#555'); rect(X + 24, Y + 24, 3, 6, '#555'); }
      else if (c === 't') { rect(X, Y, T, T, piso); rect(X + 9, Y - 10, 14, 38, '#d4a017'); rect(X + 11, Y - 7, 10, 8, '#212f3d'); rect(X + 12, Y - 6, 8, 6, '#58d68d'); txt('🎫', X + 16, Y + 16, '#fff', '9px sans-serif'); }
      else if (c === 'q') { rect(X, Y, T, T, piso); rect(X + 10, Y + 20, 12, 10, '#a04000'); rect(X + 6, Y + 6, 20, 15, '#27ae60'); rect(X + 11, Y + 2, 10, 8, '#2ecc71'); }
    }
    ctx.save(); ctx.translate(2 * T, 0);   // la sala se ensanchó 2 casillas por lado: letreros y alfombra al centro
    rect(3 * T - 16, 4, 6 * T, 22, '#7b2d26'); txt('🙋 ATENCIÓN AL CLIENTE', 5 * T + 8, 15, '#fff', 'bold 8px Courier New');
    rect(11 * T, 4, 8 * T - 8, 22, '#1c2f52'); txt('🏠 CRÉDITOS HIPOTECARIOS', 15 * T - 4, 15, '#fff', 'bold 8px Courier New');
    txt('💳 CAJEROS', 1.5 * T + 16, 9 * T + 10, '#fff', 'bold 7px Courier New', '#922b21');
    rect(9 * T, 11 * T + 4, 2 * T, T - 4, '#7b2d26'); rect(9 * T + 2, 11 * T + 6, 2 * T - 4, T - 8, '#922b21');
    ctx.restore();
  }
  const _ll = dibujarLlaves;
  dibujarLlaves = function () {
    _ll.apply(this, arguments);
    try { if (cur === 'calle') { fachada(); terreno(); } else if (cur === BAN) interior(); } catch (e) { console.error(e); }
  };
  let turno = 0;
  const _action = action;
  action = function () {
    try {
      if (!talking && !locked && !uiLock && !p.moving) {
        const [dx, dy] = V[p.dir], x = p.x + dx, y = p.y + dy, c = MAP[y] && MAP[y][x];
        if (cur === BAN) {
          if (c === 'm') { abrir('chat', 'Atención al cliente · Módulo ' + (x <= 7 ? 1 : 2)); return; }
          if (c === 'J') { abrir(x <= 14 ? 'chat' : 'sim', x <= 14 ? 'Cubículo 1 · Ejecutiva Paula' : 'Cubículo 2 · Ejecutivo Martín'); return; }
          if (c === 'A') { abrir('cuenta', 'Cajero automático'); return; }
          if (c === 'W') { abrir('sim', 'Folleto: «¿Cuánto sería mi dividendo?»'); return; }
          if (c === 't') { turno = 1 + Math.floor(Math.random() * 60); toast('🎫 Tu número es B-' + String(turno).padStart(3, '0') + '. Para créditos hipotecarios, acércate al escritorio de Paula (cubículo 1). 🏠'); return; }
          if (c === 'G') { toast('🪟 Es el vidrio del cubículo: acércate al escritorio para hablar con el ejecutivo.'); return; }
        }
        if (cur === 'calle' && c === 'd' && x >= X1 && x <= X2) { toast('🏦 Banco Matherias: créditos hipotecarios para comprar una casa o un terreno. La entrada está al centro.'); return; }
        if (cur === 'calle' && c === 'Z' && x >= PL1 && x <= PL2) { toast('🌱 Terreno en venta. Muchas familias compran un terreno o una casa con un crédito hipotecario: pregúntale a Paula en el 🏦 Banco cómo funciona.'); return; }
      }
    } catch (e) {}
    return _action.apply(this, arguments);
  };

  // ---------------------------------------------------------------------------------------------
  //  3) PANEL
  // ---------------------------------------------------------------------------------------------
  const st = document.createElement('style');
  st.textContent = `
  #bcP{position:fixed;inset:0;z-index:44;display:none;align-items:center;justify-content:center;background:rgba(30,10,8,.78);padding:8px}
  #bcP .bx{width:min(720px,100%);height:min(94vh,860px);display:flex;flex-direction:column;background:#fbf7f0;color:#1c2833;border-radius:8px;overflow:hidden;font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;box-shadow:0 10px 30px #000a}
  #bcP .hd{display:flex;align-items:center;gap:10px;padding:10px 14px;background:#7b2d26;color:#fff;border-bottom:4px solid #d4a017}
  #bcP .hd .lg{flex:1;font-weight:800;font-size:17px;line-height:1.1}#bcP .hd .lg small{display:block;font-weight:500;font-size:11px;opacity:.9}
  #bcP .hd button{font:inherit;font-weight:bold;padding:6px 11px;border:2px solid #fff;border-radius:6px;background:#4a1a15;color:#fff;cursor:pointer}
  #bcP .tabs{display:flex;gap:2px;background:#4a1a15;overflow-x:auto}
  #bcP .tabs button{flex-shrink:0;font:600 13px system-ui,sans-serif;padding:9px 12px;border:0;background:#4a1a15;color:#f5cba7;cursor:pointer;white-space:nowrap}
  #bcP .tabs button.sel{background:#fbf7f0;color:#7b2d26}
  #bcP .cu{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:12px;font-size:14px;line-height:1.5}
  #bcP .cu > *{flex-shrink:0}
  #bcP .card{background:#fff;border:1px solid #e5d9c5;border-radius:8px;padding:12px 14px}
  #bcP h3{margin:0 0 6px;color:#7b2d26;font-size:16px}
  #bcP .bt{font:700 14px system-ui,sans-serif;padding:9px 14px;border:0;border-radius:6px;background:#7b2d26;color:#fff;cursor:pointer}
  #bcP .bt.v{background:#1e8449}#bcP .bt.g{background:#95a5a6}#bcP .bt:disabled{opacity:.5;cursor:default}
  #bcP .big{font:800 26px system-ui,sans-serif;color:#1e8449}
  /* chat */
  #bcP .chat{flex:1;display:flex;flex-direction:column;gap:8px;padding:0}
  #bcLog{flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:8px;padding:12px 14px}
  .bcM{max-width:88%;padding:9px 12px;border-radius:12px;white-space:pre-wrap;word-wrap:break-word;font-size:14px;line-height:1.5}
  .bcM.a{background:#fff;border:1px solid #e5d9c5;align-self:flex-start;border-top-left-radius:2px}
  .bcM.u{background:#7b2d26;color:#fff;align-self:flex-end;border-top-right-radius:2px}
  .bcM.e{background:#fdedec;color:#922b21;align-self:center;font-size:13px}
  #bcChips{display:flex;gap:6px;overflow-x:auto;padding:6px 14px;background:#f5ece0;-webkit-overflow-scrolling:touch}
  #bcChips button{flex-shrink:0;font:600 12px system-ui,sans-serif;padding:6px 10px;border:1px solid #d5c4a8;border-radius:14px;background:#fff;color:#4a1a15;cursor:pointer;white-space:nowrap}
  #bcIn{display:flex;gap:6px;padding:8px 14px 12px;background:#f5ece0}
  #bcIn input{flex:1;min-width:0;font:16px system-ui,sans-serif;padding:9px;border:2px solid #d5c4a8;border-radius:8px}
  /* simulador */
  .bcSim{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .bcSim label{display:flex;flex-direction:column;font-size:12px;font-weight:700;color:#4a1a15}
  .bcSim input{font:700 16px "Courier New",monospace;padding:6px 8px;border:2px solid #d5c4a8;border-radius:6px;margin-top:3px}
  .bcRes{display:grid;grid-template-columns:1fr auto;gap:4px 10px;font-size:14px}.bcRes b{text-align:right;font-family:"Courier New",monospace}
  .bcRes .dv{grid-column:1/-1;border-top:1px dashed #d5c4a8;margin:4px 0}
  @media (max-width:600px){ #bcP .bx{height:100%} .bcSim{grid-template-columns:1fr} }`;
  document.head.appendChild(st);
  const ov = document.createElement('div'); ov.id = 'bcP';
  ov.innerHTML = '<div class="bx"><div class="hd"><span class="lg">🏦 Banco Matherias<small id="bcSub"></small></span><button type="button" id="bcX">✖ Salir</button></div><div class="tabs" id="bcTabs"></div><div class="cu" id="bcC"></div></div>';
  document.body.appendChild(ov);
  let abierto = false, lockAntes = false, tab = 'chat', D = null, chat = [], enviando = false;
  const TABS = [['chat', '💬 Ejecutiva'], ['sim', '🧮 Simulador'], ['cuenta', '💳 Mi cuenta']];
  async function cargar() { const r = await fetch('/api/banco/estado?userId=' + encodeURIComponent(uid()), { cache: 'no-store' }); D = await r.json(); return D; }
  async function abrir(t, donde) {
    if (abierto) return;
    abierto = true; lockAntes = uiLock; uiLock = true; tab = t || 'chat';
    try { Object.keys(keys).forEach(k => keys[k] = false); } catch (e) {}
    document.getElementById('bcSub').textContent = donde || 'Créditos hipotecarios';
    ov.style.display = 'flex'; document.getElementById('bcC').innerHTML = '<div class="card">Cargando…</div>';
    try { await cargar(); } catch (e) { document.getElementById('bcC').innerHTML = '<div class="card">⚠️ Sin conexión.</div>'; return; }
    if (!chat.length) chat.push({ r: 'a', t: D.saludo });
    pintar();
  }
  function cerrar() { if (!abierto) return; abierto = false; ov.style.display = 'none'; uiLock = lockAntes; }
  document.getElementById('bcX').onclick = cerrar;
  addEventListener('keydown', e => { if (abierto && e.key === 'Escape') { e.stopPropagation(); cerrar(); } }, true);
  function pintar() {
    document.getElementById('bcTabs').innerHTML = TABS.map(([k, n]) => '<button type="button" data-t="' + k + '" class="' + (k === tab ? 'sel' : '') + '">' + n + '</button>').join('');
    document.querySelectorAll('#bcTabs [data-t]').forEach(b => b.onclick = () => { tab = b.dataset.t; pintar(); });
    const C = document.getElementById('bcC');
    C.className = 'cu' + (tab === 'chat' ? ' chat' : ''); C.style.padding = tab === 'chat' ? '0' : '';
    ({ chat: pChat, sim: pSim, cuenta: pCuenta }[tab] || pChat)(C);
  }
  // ---------- 💬 chat ----------
  const CHIPS = ['🏠 ¿Qué es un crédito hipotecario?', '💰 El pie', '📅 Dividendo y plazo', '📈 Tasa, CAE e intereses', '🛡️ Seguros y gastos', '📝 Requisitos', '🌳 ¿Casa o terreno?', '📊 ¿Me darían un crédito?'];
  function pChat(C) {
    C.innerHTML = '<div id="bcLog"></div><div id="bcChips">' + CHIPS.map((c, i) => '<button type="button" data-c="' + i + '">' + escH(c) + '</button>').join('') + '<button type="button" id="bcSimB">🧮 Simulador</button></div>' +
      '<div id="bcIn"><input id="bcTxt" maxlength="600" placeholder="Pregúntale a Paula…" autocomplete="off"><button class="bt" id="bcGo">➤</button></div>';
    pintarLog();
    C.querySelectorAll('[data-c]').forEach(b => b.onclick = () => enviar(CHIPS[+b.dataset.c]));
    document.getElementById('bcSimB').onclick = () => { tab = 'sim'; pintar(); };
    const i = document.getElementById('bcTxt');
    i.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); enviar(i.value); } });
    document.getElementById('bcGo').onclick = () => enviar(i.value);
  }
  function pintarLog() {
    const L = document.getElementById('bcLog'); if (!L) return;
    L.innerHTML = chat.map(m => '<div class="bcM ' + m.r + '">' + escH(m.t) + '</div>').join('') + (enviando ? '<div class="bcM a">✍️ Paula está escribiendo…</div>' : '');
    L.scrollTop = L.scrollHeight;
  }
  async function enviar(t) {
    t = String(t || '').trim(); if (!t || enviando) return;
    const i = document.getElementById('bcTxt'); if (i) i.value = '';
    chat.push({ r: 'u', t }); enviando = true; pintarLog();
    try {
      const r = await fetch('/api/banco/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId: uid(), message: t }) });
      const d = await r.json().catch(() => ({}));
      chat.push(r.ok ? { r: 'a', t: d.reply } : { r: 'e', t: '⚠️ ' + (d.error || 'Error de conexión') });
    } catch (e) { chat.push({ r: 'e', t: '⚠️ Sin conexión.' }); }
    enviando = false; if (chat.length > 60) chat.splice(0, chat.length - 60); pintarLog();
  }
  // ---------- 🧮 simulador ----------
  const S = { valor: 3000, pie: 20, anos: 25, tasa: 4.5, uf: 39000 };
  function pSim(C) {
    C.innerHTML = '<div class="card"><h3>🧮 Simulador de crédito hipotecario</h3>Como el de los bancos: cambia los datos y mira cómo cambia el <b>dividendo</b>. En Chile los créditos se calculan en <b>UF</b>.' +
      '<div class="bcSim" style="margin-top:10px">' +
      '<label>🏠 Valor de la propiedad (UF)<input id="sV" inputmode="decimal" value="' + S.valor + '"></label>' +
      '<label>💰 Pie (%)<input id="sP" inputmode="decimal" value="' + S.pie + '"></label>' +
      '<label>📅 Plazo (años)<input id="sA" inputmode="numeric" value="' + S.anos + '"></label>' +
      '<label>📈 Tasa de interés anual (%)<input id="sT" inputmode="decimal" value="' + S.tasa + '"></label>' +
      '<label style="grid-column:1/-1">💵 Valor de la UF en pesos (de referencia; cambia todos los días)<input id="sU" inputmode="numeric" value="' + S.uf + '"></label></div></div>' +
      '<div class="card"><h3>📋 Resultado</h3><div class="bcRes" id="sR"></div></div>' +
      '<div class="card" style="font-size:13px;color:#555">💡 Prueba: ¿qué pasa con el dividendo y con el total de intereses si cambias el plazo de 25 a 15 años? ¿Y si la tasa sube un 1 %?<br>⚠️ Es un cálculo aproximado para aprender: los bancos suman los <b>seguros</b> (desgravamen e incendio) al dividendo y cobran <b>gastos operacionales</b> al firmar.</div>';
    // «39.000» → 39000 (punto de miles) · «4,5» o «4.5» → 4.5 (decimal)
    const leer = id => Math.max(0, Number(String(document.getElementById(id).value).trim().replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')) || 0);
    const calc = () => {
      S.valor = leer('sV'); S.pie = Math.min(100, leer('sP')); S.anos = Math.max(1, Math.min(40, Math.round(leer('sA')))); S.tasa = leer('sT'); S.uf = leer('sU');
      const pie = S.valor * S.pie / 100, credito = S.valor - pie, n = S.anos * 12, i = S.tasa / 100 / 12;
      const div = credito <= 0 ? 0 : i === 0 ? credito / n : credito * i / (1 - Math.pow(1 + i, -n));
      const total = div * n, intereses = total - credito, int1 = credito * i, amort1 = div - int1;
      const pesos = uf => '$' + num(uf * S.uf);
      document.getElementById('sR').innerHTML =
        '<span>💰 Pie (' + num(S.pie, 1) + ' %)</span><b>' + num(pie, 1) + ' UF · ' + pesos(pie) + '</b>' +
        '<span>🏦 Monto del crédito</span><b>' + num(credito, 1) + ' UF</b>' +
        '<span class="dv"></span><span>📅 <b style="text-align:left">Dividendo mensual</b> (sin seguros)</span><b style="color:#1e8449;font-size:17px">' + num(div, 2) + ' UF<br>' + pesos(div) + '</b>' +
        '<span>Cuotas</span><b>' + n + ' (' + S.anos + ' años)</b>' +
        '<span>💸 Total pagado al banco</span><b>' + num(total, 1) + ' UF</b>' +
        '<span>📈 Total de intereses</span><b style="color:#c0392b">' + num(intereses, 1) + ' UF · ' + pesos(intereses) + '</b>' +
        '<span class="dv"></span><span>1.er dividendo: intereses / amortización</span><b>' + num(int1, 2) + ' / ' + num(amort1, 2) + ' UF</b>' +
        '<span>👛 Sueldo mínimo sugerido (dividendo ≤ 25 % del sueldo)</span><b>' + pesos(div / 0.25) + '</b>';
    };
    C.querySelectorAll('.bcSim input').forEach(x => { x.oninput = calc; x.addEventListener('keydown', e => e.stopPropagation()); });
    calc();
  }
  // ---------- 💳 mi cuenta (cajero automático) ----------
  async function pCuenta(C) {
    C.innerHTML = '<div class="card">Leyendo tu tarjeta… 💳</div>';
    let e; try { e = await (await fetch('/api/economia/estado?userId=' + encodeURIComponent(uid()), { cache: 'no-store' })).json(); } catch (x) { C.innerHTML = '<div class="card">⚠️ Sin conexión.</div>'; return; }
    const b = e.billetera || {}, ah = e.ahorro || {}, billetera = (b.diamantes || 0) * 100 + (b.cristales || 0);
    C.innerHTML = '<div class="card" style="background:#1c2833;color:#fff;font-family:\'Courier New\',monospace"><div style="color:#58d68d;font-weight:700">🏧 CAJERO AUTOMÁTICO · BANCO MATHERIAS</div><div style="margin-top:8px">💎 BILLETERA ........ ' + plata(billetera) + '</div><div>🐷 AHORRO ........... ' + plata(ah.saldo || 0) + '</div><div style="opacity:.75;font-size:12px;margin-top:6px">Tu cuenta de ahorro está en el Banco del Colegio (Taller de Economía).</div></div>' +
      '<div class="card">🏠 <b>¿Sabías?</b> Para comprar una casa con crédito hipotecario, primero se necesita <b>ahorrar el pie</b> (normalmente entre un 10 % y un 20 % del valor) y tener un <b>ingreso estable</b>. Pregúntale a Paula: «📊 ¿Me darían un crédito?».</div>';
  }

  window.BANCO_CIUDAD = { abrir, cerrar };
})();
