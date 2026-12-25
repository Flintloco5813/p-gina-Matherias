// ===== 🏛️ IIM · IMPUESTOS INTERNOS MATHERIAS (cliente) · como el SII de Chile =====
// Servidor: iim.js. Se carga después de exterior.js (la calle mide 62 casillas: el IIM está en x = 49..60, puerta en x = 54-55).
//   · En la calle: edificio institucional con su letrero, bandera y puerta.
//   · Adentro: guardia, tótem de números, pantalla de turnos, mesón con 3 módulos de atención, sillas de espera,
//     computadores de autoatención y afiches. Los módulos y los computadores abren la OFICINA VIRTUAL:
//       🏠 Inicio (tu RUT y tu situación) · 🧾 Mis boletas · ✍️ Emite tu boleta (práctica: calcular neto e IVA)
//       📄 Declaración de renta (Formulario 22 Matherias: propuesta → revisar → enviar) · 📚 Aprende
//   · Profesor: sección «🏛️ IIM» en su ☰ Menú (menu_profe.js): abrir y cerrar la Operación Renta y ver quién declaró.
(function () {
  'use strict';
  if (!MAPS.calle || MAPS.iim) return;
  const IIM = 'iim', X1 = 49, X2 = 60, PX = 54;
  const esProfe = () => sessionStorage.getItem('rol') === 'profesor';
  const uid = () => localStorage.getItem('rpgUserId') || '';
  const escH = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const plata = cr => { cr = Math.max(0, Math.round(cr || 0)); const d = Math.floor(cr / 100), c = cr % 100; return d && c ? d + ' 💎 ' + c + ' 🔹' : c || !d ? c + ' 🔹' : d + ' 💎'; };
  const cr = n => (Math.round(n || 0)).toLocaleString('es-CL') + ' 🔹';
  const fecha = t => new Date(t).toLocaleDateString('es-CL', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const hora = t => new Date(t).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' });

  // ---------------------------------------------------------------------------------------------
  //  1) EDIFICIO EN LA CALLE + INTERIOR (20 × 13)
  //     # pared · m mesón de atención · k sillas de espera · C computador de autoatención · t tótem de números · q planta
  // ---------------------------------------------------------------------------------------------
  const R = [   // 24 × 13: todo corrido 2 casillas al centro (el mesón llega de pared a pared)
    '########################',
    '#......................#',
    '#......................#',
    '#mmmmmmmmmmmmmmmmmmmmmm#',
    '#......................#',
    '#......................#',
    '#...kkkk..kkkk...CCC...#',
    '#......................#',
    '#...kkkk..kkkk.........#',
    '#......................#',
    '#..q..............t.q..#',
    '#......................#',
    '###########..###########'
  ];
  MAPS[IIM] = {
    rows: R, fl: ['#eef1f5', '#e3e8ee'], wall: '#2e4a7d', trim: '#1c2f52',
    hint: '🏛️ IIM · Impuestos Internos Matherias · saca número en el tótem 🎫, atiéndete en un módulo del mesón o en los computadores de autoatención 💻 · salida abajo',
    warps: { '11,12': ['calle', PX, 6, 'down'], '12,12': ['calle', PX + 1, 6, 'down'] },
    npcs: [
      { name: 'Funcionaria Carmen (Módulo 1)', body: '#2e4a7d', hair: '#5d4037', x: 5, y: 2, dir: 'down', lines: ['¡Buenos días! Módulo 1 del IIM. 🏛️', 'Acércate al mesón y te atiendo: boletas, declaraciones y dudas.'] },
      { name: 'Funcionario Raúl (Módulo 2)', body: '#2e4a7d', hair: '#212121', x: 9, y: 2, dir: 'down', lines: ['Módulo 2, ¡adelante! 📄', 'En Operación Renta te ayudo a revisar tu propuesta de declaración.'] },
      { name: 'Funcionaria Ximena (Módulo 3)', body: '#2e4a7d', hair: '#c0392b', x: 13, y: 2, dir: 'down', lines: ['Módulo 3. ¿Tienes tu RUT a mano? 🪪', 'Aquí puedes ver todas tus boletas electrónicas.'] },
      { name: 'Guardia Jorge', body: '#34495e', hair: '#1b1b1b', x: 14, y: 11, dir: 'left', lines: [
        '¡Bienvenido al IIM, Impuestos Internos Matherias! 👮', 'Es como el SII de Chile: aquí se ven las boletas y se declaran los impuestos.',
        'Saca tu número en el tótem 🎫 y espera que te llamen en la pantalla. O usa los computadores de autoatención 💻.'] }
    ]
  };
  MAPS.calle.warps[PX + ',5'] = [IIM, 11, 11, 'up'];
  MAPS.calle.warps[(PX + 1) + ',5'] = [IIM, 12, 11, 'up'];
  // 🔌 ¿está activo? (el profesor lo enciende o lo apaga). Cerrado: letrero en la puerta y no se puede entrar (los profes sí, para mirarlo).
  let activo = true;
  const revisarActivo = () => fetch('/api/iim/activo', { cache: 'no-store' }).then(r => r.json()).then(d => { activo = d.activo !== false; }).catch(() => {});
  revisarActivo(); setInterval(revisarActivo, 60000);

  function txt(t, x, y, col, font, fondo) {
    ctx.save(); ctx.font = font || 'bold 9px Courier New'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (fondo) { const w = ctx.measureText(t).width + 8; ctx.fillStyle = fondo; ctx.fillRect(x - w / 2, y - 7, w, 14); }
    ctx.fillStyle = col; ctx.fillText(t, x, y); ctx.restore();
  }
  function fachada() {
    const X = X1 * T, W = (X2 - X1 + 1) * T, H = 6 * T;
    rect(X, 0, W, H - 4, '#d6dbdf');                                                  // muro de piedra clara
    for (let y = 0; y < H - 4; y += 8) for (let x = (y / 8) % 2 ? 0 : 12; x < W; x += 24) rect(X + x, y, 1, 8, '#c4cacf');
    for (let y = 8; y < H - 4; y += 8) rect(X, y, W, 1, '#c4cacf');
    rect(X - 4, 0, W + 8, 14, '#1c2f52'); rect(X - 4, 14, W + 8, 3, '#eb3c46');       // cornisa azul con franja roja
    for (const cx of [X + 10, X + 46, X + W - 58, X + W - 22]) { rect(cx, 20, 12, H - 30, '#eceff1'); rect(cx - 3, 18, 18, 4, '#b0bec5'); rect(cx - 3, H - 14, 18, 4, '#b0bec5'); }   // columnas
    for (let f = 0; f < 2; f++) for (let i = 0; i < 4; i++) { const wx = X + 72 + i * ((W - 144) / 4) + 6, wy = 22 + f * 34; rect(wx, wy, (W - 144) / 4 - 12, 28, '#1c2f52'); rect(wx + 2, wy + 2, (W - 144) / 4 - 16, 24, '#aed6f1'); rect(wx + (W - 144) / 8 - 7, wy + 2, 2, 24, '#1c2f52'); }   // ventanales (2 pisos)
    rect(X + 60, 3 * T - 4, W - 120, 30, '#0f69b4'); rect(X + 62, 3 * T - 2, W - 124, 26, '#1a7bd0'); rect(X + 60, 3 * T + 22, W - 120, 4, '#eb3c46');   // letrero institucional (a la vista)
    txt('🏛️ IIM · IMPUESTOS INTERNOS MATHERIAS', X + W / 2, 3 * T + 11, '#fff', 'bold 11px Courier New');
    const pX = PX * T - 8, pY = 4 * T + 2;                                            // entrada de vidrio con alero
    rect(pX - 10, pY - 8, 2 * T + 36, 6, '#1c2f52');
    rect(pX, pY, 2 * T + 16, H - pY - 4, '#1c2f52'); rect(pX + 3, pY + 3, T + 2, H - pY - 7, '#d6eaf8'); rect(pX + T + 11, pY + 3, T + 2, H - pY - 7, '#d6eaf8');
    rect(pX + T + 4, pY + 3, 4, H - pY - 7, '#1c2f52');
    txt('ENTRADA', pX + T + 8, pY + 10, '#fff', 'bold 7px Courier New', '#eb3c46');
    // bandera (mástil a la izquierda): azul, estrella blanca, blanco y rojo
    const mx = X + 30; rect(mx, -30 + 40, 2, 60, '#7f8c8d');
    const o = Math.floor(frame / 12) % 2; rect(mx + 2, 10, 22 - o, 7, '#fff'); rect(mx + 2, 17, 22 - o, 7, '#d52b1e'); rect(mx + 2, 10, 8, 7, '#0039a6'); rect(mx + 5, 12, 2, 2, '#fff');
    // horario
    txt('Lun-Vie 8:30-14:00', X + W - 40, 4 * T + 6, '#1c2f52', 'bold 6px Courier New', '#fff');
    if (!activo) { rect(pX + 6, pY + 18, 2 * T + 4, 16, '#eb3c46'); txt('🔒 CERRADO', pX + T + 8, pY + 26, '#fff', 'bold 9px Courier New'); }
  }
  let turno = 0, llamando = 1 + Math.floor(Math.random() * 20), modulo = 1;
  setInterval(() => { llamando++; modulo = 1 + (llamando % 3); }, 9000);
  function interior() {
    const fl = MAPS[IIM].fl;
    for (let y = 0; y < MAP.length; y++) for (let x = 0; x < MAP[0].length; x++) {
      const c = MAP[y][x], X = x * T, Y = y * T, piso = (x + y) % 2 ? fl[0] : fl[1];
      if (c === 'm') {                                                                   // mesón de atención con mampara
        rect(X, Y, T, T, piso); rect(X, Y + 6, T, 24, '#1c2f52'); rect(X, Y + 4, T, 6, '#5d6d7e'); rect(X + 2, Y + 12, T - 4, 16, '#2e4a7d');
        rect(X, Y - 10, T, 12, 'rgba(174,214,241,.55)'); rect(X, Y - 10, T, 1, '#85929e');
        if (x === 5 || x === 9 || x === 13) {                                            // módulo: computador + número
          const k = (x - 5) / 4 + 1;
          rect(X + 8, Y - 2, 16, 9, '#212f3d'); rect(X + 10, Y - 1, 12, 6, '#5dade2');
          txt(String(k), X + 16, Y + 19, '#fff', 'bold 10px Courier New', '#eb3c46');
        }
      } else if (c === 'k') {                                                            // sillas de espera
        rect(X, Y, T, T, piso); rect(X + 3, Y + 8, 26, 16, '#0f69b4'); rect(X + 3, Y + 4, 26, 6, '#1c2f52'); rect(X + 5, Y + 24, 3, 6, '#555'); rect(X + 24, Y + 24, 3, 6, '#555');
      } else if (c === 'C') {                                                            // autoatención
        rect(X, Y, T, T, piso); rect(X + 6, Y + 2, 20, 16, '#212f3d'); rect(X + 8, Y + 4, 16, 11, '#d6eaf8'); rect(X + 10, Y + 6, 12, 2, '#0f69b4'); rect(X + 10, Y + 10, 8, 1, '#7f8c8d');
        rect(X + 14, Y + 18, 4, 6, '#566573'); rect(X + 8, Y + 24, 16, 4, '#566573');
      } else if (c === 't') {                                                            // tótem de números
        rect(X, Y, T, T, piso); rect(X + 9, Y - 10, 14, 38, '#eb3c46'); rect(X + 11, Y - 7, 10, 8, '#212f3d'); rect(X + 12, Y - 6, 8, 6, '#58d68d');
        rect(X + 13, Y + 6, 6, 2, '#fff'); txt('🎫', X + 16, Y + 16, '#fff', '9px sans-serif');
      } else if (c === 'q') { rect(X, Y, T, T, piso); rect(X + 10, Y + 20, 12, 10, '#a04000'); rect(X + 6, Y + 6, 20, 15, '#27ae60'); rect(X + 11, Y + 2, 10, 8, '#2ecc71'); }
    }
    // pared del fondo: logo, afiches y pantalla de turnos
    ctx.save(); ctx.translate(2 * T, 0);   // la sala se ensanchó 2 casillas por lado: pared del fondo y alfombra al centro
    rect(6 * T, 4, 4 * T, 22, '#0f69b4'); txt('🏛️ IIM', 8 * T, 15, '#fff', 'bold 11px Courier New');
    rect(1 * T + 4, 4, 2 * T + 20, 24, '#fdfefe'); txt('📄 OPERACIÓN', 2 * T + 14, 11, '#eb3c46', 'bold 6px Courier New'); txt('RENTA', 2 * T + 14, 20, '#1c2f52', 'bold 8px Courier New');
    rect(11 * T, 4, 3 * T, 24, '#fdfefe'); txt('🧾 PIDE TU BOLETA', 12.5 * T, 11, '#1c2f52', 'bold 6px Courier New'); txt('IVA 19 % INCLUIDO', 12.5 * T, 20, '#eb3c46', 'bold 6px Courier New');
    rect(15 * T, 3, 4 * T - 6, 26, '#111'); txt('ATENDIENDO', 17 * T - 3, 10, '#f4d03f', 'bold 7px Courier New');
    txt('A-' + String(llamando % 100).padStart(3, '0') + ' ▶ MÓDULO ' + modulo, 17 * T - 3, 21, '#58d68d', 'bold 8px Courier New');
    txt('💻 AUTOATENCIÓN', 16 * T + 16, 5 * T + 22, '#fff', 'bold 7px Courier New', '#0f69b4');
    // alfombra de la entrada
    rect(9 * T, 11 * T + 4, 2 * T, T - 4, '#922b21'); rect(9 * T + 2, 11 * T + 6, 2 * T - 4, T - 8, '#b03a2e');
    ctx.restore();
  }
  const _ll = dibujarLlaves;
  dibujarLlaves = function () {
    _ll.apply(this, arguments);
    try {
      if (cur === 'calle') fachada();
      else if (cur === IIM) {
        if (!activo && !esProfe() && !locked) { warp('calle', PX, 6, 'down'); toast('🔒 El IIM está cerrado por ahora. Tu profe lo abrirá cuando toque aprender de impuestos. 🏛️'); return; }
        interior();
      }
    } catch (e) { console.error(e); }
  };
  const _action = action;
  action = function () {
    try {
      if (!talking && !locked && !uiLock && !p.moving) {
        const [dx, dy] = V[p.dir], x = p.x + dx, y = p.y + dy, c = MAP[y] && MAP[y][x];
        if (cur === IIM) {
          if (c === 'm') { abrir('inicio', 'Módulo ' + (x <= 7 ? 1 : x <= 11 ? 2 : 3)); return; }
          if (c === 'C') { abrir('inicio', 'Autoatención'); return; }
          if (c === 't') { turno = llamando + 2 + Math.floor(Math.random() * 3); toast('🎫 Tu número es A-' + String(turno % 100).padStart(3, '0') + '. Mira la pantalla de turnos… ¡o acércate a cualquier módulo del mesón: hoy hay poca gente! 😄'); return; }
        }
        if (cur === 'calle' && c === 'd' && x >= X1 && x <= X2) { toast(activo ? '🏛️ IIM · Impuestos Internos Matherias: aquí se ven las boletas y se declaran los impuestos. La entrada está al centro.' : '🏛️ IIM · Impuestos Internos Matherias: 🔒 cerrado por ahora.'); return; }
      }
    } catch (e) {}
    return _action.apply(this, arguments);
  };

  // ---------------------------------------------------------------------------------------------
  //  2) OFICINA VIRTUAL (panel)
  // ---------------------------------------------------------------------------------------------
  const st = document.createElement('style');
  st.textContent = `
  #iimP{position:fixed;inset:0;z-index:44;display:none;align-items:center;justify-content:center;background:rgba(10,20,40,.78);padding:8px}
  #iimP .bx{width:min(720px,100%);height:min(94vh,860px);display:flex;flex-direction:column;background:#f4f6f9;color:#1c2833;border-radius:8px;overflow:hidden;font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;box-shadow:0 10px 30px #000a}
  #iimP .hd{display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0f69b4;color:#fff;border-bottom:4px solid #eb3c46}
  #iimP .hd .lg{font-weight:800;font-size:17px;line-height:1.1}#iimP .hd .lg small{display:block;font-weight:500;font-size:11px;opacity:.9}
  #iimP .hd span{flex:1}
  #iimP .hd button{font:inherit;font-weight:bold;padding:6px 11px;border:2px solid #fff;border-radius:6px;background:#eb3c46;color:#fff;cursor:pointer}
  #iimP .tabs{display:flex;gap:2px;background:#1c2f52;overflow-x:auto;-webkit-overflow-scrolling:touch}
  #iimP .tabs button{flex-shrink:0;font:600 13px system-ui,sans-serif;padding:9px 12px;border:0;background:#1c2f52;color:#d6eaf8;cursor:pointer;white-space:nowrap}
  #iimP .tabs button.sel{background:#f4f6f9;color:#0f69b4}
  #iimP .tabs b{background:#eb3c46;color:#fff;border-radius:9px;padding:0 6px;margin-left:4px;font-size:11px}
  #iimP .cu{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:12px;font-size:14px;line-height:1.5}
  #iimP .cu > *{flex-shrink:0}
  #iimP .card{background:#fff;border:1px solid #d5dbe1;border-radius:8px;padding:12px 14px}
  #iimP h3{margin:0 0 6px;color:#0f69b4;font-size:16px}
  #iimP .al{border-left:5px solid #f39c12;background:#fef5e7}
  #iimP .ok{border-left:5px solid #27ae60;background:#eafaf1}
  #iimP .bad{border-left:5px solid #eb3c46;background:#fdedec}
  #iimP .bt{font:700 14px system-ui,sans-serif;padding:9px 14px;border:0;border-radius:6px;background:#0f69b4;color:#fff;cursor:pointer}
  #iimP .bt.r{background:#eb3c46}#iimP .bt.g{background:#7f8c8d}#iimP .bt:disabled{opacity:.5;cursor:default}
  #iimP .rut{font:700 20px "Courier New",monospace;color:#1c2f52}
  #iimP .lst{display:flex;flex-direction:column;gap:6px}
  #iimP .bl{display:flex;align-items:center;gap:10px;background:#fff;border:1px solid #d5dbe1;border-radius:6px;padding:8px 10px;cursor:pointer}
  #iimP .bl:hover{border-color:#0f69b4}
  #iimP .bl .n{font:700 13px "Courier New",monospace;color:#0f69b4;min-width:74px}
  #iimP .bl .d{flex:1;min-width:0;font-size:13px}#iimP .bl .d small{color:#7f8c8d}
  #iimP .bl .m{font-weight:700;white-space:nowrap}
  #iimP .tag{font-size:11px;font-weight:700;border-radius:9px;padding:1px 7px;background:#d6eaf8;color:#0f69b4;white-space:nowrap}
  #iimP .tag.v{background:#d5f5e3;color:#1e8449}
  /* boleta electrónica */
  .iimBol{background:#fff;color:#111;font:13px "Courier New",monospace;border:1px solid #bbb;box-shadow:0 2px 8px #0002;padding:14px;max-width:360px;margin:0 auto;width:100%}
  .iimBol .cab{border:3px solid #d52b1e;color:#d52b1e;text-align:center;font-weight:700;padding:6px;margin:0 auto 6px;width:82%;line-height:1.35}
  .iimBol .of{text-align:center;color:#d52b1e;font-weight:700;font-size:11px;margin-bottom:10px}
  .iimBol .emi{text-align:center;line-height:1.35;margin-bottom:8px}
  .iimBol hr{border:0;border-top:1px dashed #888;margin:8px 0}
  .iimBol table{width:100%;border-collapse:collapse}.iimBol td{padding:2px 0;vertical-align:top}.iimBol td.r{text-align:right;white-space:nowrap}
  .iimBol .tot{font-weight:700;font-size:15px}
  .iimBol .ivab{text-align:center;font-weight:700;margin-top:6px}
  .iimBol .tim{height:46px;margin:10px auto 4px;width:88%;background:repeating-linear-gradient(90deg,#111 0 2px,#fff 2px 3px,#111 3px 4px,#fff 4px 6px,#111 6px 9px,#fff 9px 10px,#111 10px 11px,#fff 11px 14px)}
  .iimBol .pie{text-align:center;font-size:10px;line-height:1.35;color:#333}
  .iimBol input{width:110px;font:700 14px "Courier New",monospace;padding:3px 5px;border:2px solid #0f69b4;border-radius:4px;text-align:right}
  /* formulario 22 */
  .f22{background:#fff;border:2px solid #1c2f52;border-radius:6px;overflow:hidden}
  .f22 .t{background:#1c2f52;color:#fff;padding:8px 12px;font-weight:800}.f22 .t small{display:block;font-weight:500;opacity:.85}
  .f22 .ln{display:grid;grid-template-columns:52px 1fr auto;gap:8px;align-items:center;padding:8px 12px;border-top:1px solid #e5e8eb}
  .f22 .ln .c{font:700 12px "Courier New",monospace;color:#fff;background:#0f69b4;border-radius:4px;text-align:center;padding:2px 0}
  .f22 .ln .v{font:700 15px "Courier New",monospace;text-align:right;white-space:nowrap}
  .f22 .ln small{display:block;color:#7f8c8d;font-size:12px}
  .f22 .ln input{width:120px;font:700 15px "Courier New",monospace;padding:4px 6px;border:2px solid #f39c12;border-radius:4px;text-align:right}
  .f22 .res{background:#eaf2fb}
  .f22 table{width:100%;font-size:12px;border-collapse:collapse;margin-top:4px}.f22 table td{padding:2px 4px;border-bottom:1px dotted #ccd}
  @media (max-width:600px){ #iimP .bx{height:100%} #iimP .cu{padding:10px} .f22 .ln{grid-template-columns:42px 1fr;}.f22 .ln .v,.f22 .ln input{grid-column:2;justify-self:end} }`;
  document.head.appendChild(st);
  const ov = document.createElement('div'); ov.id = 'iimP';
  ov.innerHTML = '<div class="bx"><div class="hd"><span class="lg">🏛️ IIM · Oficina Virtual<small id="iimSub">Impuestos Internos Matherias</small></span><span></span><button type="button" id="iimX">✖ Salir</button></div>' +
    '<div class="tabs" id="iimTabs"></div><div class="cu" id="iimC"></div></div>';
  document.body.appendChild(ov);
  let abierto = false, lockAntes = false, tab = 'inicio', D = null, verBoleta = null;
  async function cargar() {
    const r = await fetch('/api/iim/estado?userId=' + encodeURIComponent(uid()), { cache: 'no-store' });
    const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || 'Sin conexión');
    D = d; return d;
  }
  async function post(url, cuerpo) {
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ userId: uid() }, cuerpo)) });
    const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || 'Error de conexión');
    if (d.estado) D = d.estado; return d;
  }
  async function abrir(t, donde) {
    if (esProfe()) { toast('👩‍🏫 Como profe, el IIM se administra desde tu ☰ Menú → 🏛️ IIM.'); if (window.MENU_PROFE) MENU_PROFE.abrir(); return; }
    if (!activo) { toast('🔒 El IIM está cerrado por ahora.'); return; }
    if (abierto) return;
    abierto = true; lockAntes = uiLock; uiLock = true; tab = t || 'inicio'; verBoleta = null;
    try { Object.keys(keys).forEach(k => keys[k] = false); } catch (e) {}
    document.getElementById('iimSub').textContent = (donde ? donde + ' · ' : '') + 'Impuestos Internos Matherias';
    ov.style.display = 'flex';
    document.getElementById('iimC').innerHTML = '<div class="card">Cargando tu información tributaria…</div>';
    try { await cargar(); } catch (e) { document.getElementById('iimC').innerHTML = '<div class="card bad">⚠️ ' + escH(e.message) + '</div>'; return; }
    pintar();
  }
  function cerrar() { if (!abierto) return; abierto = false; ov.style.display = 'none'; uiLock = lockAntes; if (typeof loadHud === 'function') loadHud(); }
  document.getElementById('iimX').onclick = cerrar;
  addEventListener('keydown', e => { if (abierto && e.key === 'Escape') { e.stopPropagation(); cerrar(); } }, true);

  const TABS = [['inicio', '🏠 Inicio'], ['boletas', '🧾 Mis boletas'], ['practica', '✍️ Emite tu boleta'], ['renta', '📄 Declaración de renta'], ['aprende', '📚 Aprende']];
  function pintar() {
    const pend = D.proceso.abierto && !D.proceso.yaDeclaro && D.propuesta.boletas > 0;
    document.getElementById('iimTabs').innerHTML = TABS.map(([k, n]) => '<button type="button" data-t="' + k + '" class="' + (k === tab ? 'sel' : '') + '">' + n +
      (k === 'practica' && D.porPracticar ? '<b>' + D.porPracticar + '</b>' : '') + (k === 'renta' && pend ? '<b>!</b>' : '') + '</button>').join('');
    document.querySelectorAll('#iimTabs [data-t]').forEach(b => b.onclick = () => { tab = b.dataset.t; verBoleta = null; pintar(); });
    const C = document.getElementById('iimC');
    C.innerHTML = ({ inicio, boletas, practica, renta, aprende }[tab] || inicio)();
    C.scrollTop = 0;
    enganchar(C);
  }
  // ---------- 🏠 inicio ----------
  function inicio() {
    const pr = D.propuesta, pc = D.proceso;
    let h = '<div class="card"><h3>¡Hola, ' + escH(D.nombre) + '! 👋</h3>Tu <b>RUT Matherias</b> (ficticio, solo del juego):<div class="rut">🪪 ' + escH(D.rut) + '</div>' +
      '<small style="color:#7f8c8d">Como en Chile, el último dígito (después del guion) es el <b>dígito verificador</b>: se calcula con los otros números (módulo 11) para detectar errores al escribir el RUT.</small></div>';
    if (D.deuda) h += '<div class="card bad"><b>⚠️ Tienes una deuda con el IIM de ' + plata(D.deuda) + '.</b> Se descuenta sola de tus próximas ventas.</div>';
    if (pc.abierto && pr.boletas && !pc.yaDeclaro) h += '<div class="card al"><b>📄 ¡La Operación Renta ' + pc.n + ' está abierta!</b> Tienes ' + pr.boletas + ' boleta' + (pr.boletas === 1 ? '' : 's') + ' por declarar. Revisa tu propuesta y envíala antes de que tu profe cierre el proceso.<div style="margin-top:8px"><button class="bt r" data-ir="renta">📄 Ir a mi declaración</button></div></div>';
    else if (pc.abierto && pc.yaDeclaro) h += '<div class="card ok">✅ Ya declaraste en la Operación Renta ' + pc.n + '. ¡Bien hecho!</div>';
    else h += '<div class="card">📅 La <b>Operación Renta</b> está cerrada. Tu profe la abre cuando toca declarar' + (pr.boletas ? ': ya tienes ' + pr.boletas + ' boleta' + (pr.boletas === 1 ? '' : 's') + ' que entrará' + (pr.boletas === 1 ? '' : 'n') + ' en tu próxima declaración.' : '.') + '</div>';
    h += '<div class="card"><h3>📊 Tu situación</h3>' +
      '🧾 Boletas emitidas: <b>' + D.totalBoletas + '</b><br>💰 Ingresos netos sin declarar: <b>' + plata(pr.ingresos) + '</b><br>💸 PPM pagados (esperando tu declaración): <b>' + plata(pr.ppm) + '</b>' +
      (D.porPracticar ? '<br>✍️ Boletas que puedes emitir tú (y ganar ' + D.reglas.premio + ' 🔹 cada una): <b>' + D.porPracticar + '</b>' : '') + '</div>';
    if (!D.totalBoletas) h += '<div class="card">🛍️ Todavía no tienes boletas. Cuando vendas un diseño en la <b>Tienda de Diseño</b> del colegio, se emite una <b>boleta electrónica</b> y aparece aquí.</div>';
    return h;
  }
  // ---------- 🧾 boletas ----------
  function htmlBoleta(b, practica) {
    const neto = practica ? '<input id="iimNeto" inputmode="numeric" placeholder="?"> 🔹' : cr(b.neto);
    const iva = practica ? '<input id="iimIva" inputmode="numeric" placeholder="?"> 🔹' : cr(b.iva);
    return '<div class="iimBol"><div class="cab">R.U.T.: ' + escH(D.rut) + '<br>BOLETA ELECTRÓNICA<br>N° ' + String(b.f).padStart(6, '0') + '</div>' +
      '<div class="of">IIM - MATHERIAS</div>' +
      '<div class="emi"><b>' + escH(D.nombre).toUpperCase() + '</b><br>Giro: diseño y venta de vestuario<br>Tienda de Diseño, Colegio Matherias<br>Fecha emisión: ' + fecha(b.at) + ' ' + hora(b.at) + '</div><hr>' +
      '<table><tr><td><b>Detalle</b></td><td class="r"><b>Total</b></td></tr><tr><td>1 x ' + escH(b.det) + '</td><td class="r">' + cr(b.tot) + '</td></tr></table><hr>' +
      '<table><tr><td>Monto neto</td><td class="r">' + neto + '</td></tr><tr><td>IVA (19 %)</td><td class="r">' + iva + '</td></tr>' +
      '<tr class="tot"><td>TOTAL</td><td class="r">' + cr(b.tot) + '</td></tr><tr><td colspan="2" style="text-align:right;color:#555">(' + plata(b.tot) + ')</td></tr></table>' +
      (practica ? '' : '<div class="ivab">El IVA de esta boleta es: ' + cr(b.iva) + '</div>') +
      '<div class="tim"></div><div class="pie">Timbre Electrónico IIM<br>Res. N° 1 de 2026<br>Verifique documento: iim.matherias.cl' + (b.cli ? '<br>Cliente: ' + escH(b.cli) : '') + '</div></div>';
  }
  function boletas() {
    if (verBoleta) {
      const b = D.boletas.find(x => x.f === verBoleta);
      if (b) return '<div><button class="bt g" data-volver="1">← Volver a mis boletas</button></div>' + htmlBoleta(b) +
        '<div class="card"><b>¿Qué dice tu boleta?</b><br>• El <b>total</b> (' + cr(b.tot) + ') es lo que pagó tu cliente. El <b>IVA va incluido</b>: ' + cr(b.iva) + ' son para la Caja de Impuestos.<br>• El <b>monto neto</b> (' + cr(b.neto) + ') es tu ingreso real por la venta.<br>' +
          '• Además, el IIM te retuvo <b>' + cr(b.ppm) + ' de PPM</b> (pago adelantado de tu impuesto a la renta): lo recuperas o se descuenta cuando declares.' + (b.ren ? '<br>• ✅ Esta boleta ya se declaró en la Operación Renta ' + b.ren + '.' : '') + '</div>';
    }
    if (!D.boletas.length) return '<div class="card">🧾 Aún no tienes boletas. Se emiten solas cuando vendes un diseño en la Tienda de Diseño.</div>';
    return '<div class="card" style="padding:10px 12px">Tienes <b>' + D.totalBoletas + '</b> boleta' + (D.totalBoletas === 1 ? '' : 's') + ' electrónica' + (D.totalBoletas === 1 ? '' : 's') + '. Toca una para verla.</div><div class="lst">' +
      D.boletas.map(b => '<div class="bl" data-bol="' + b.f + '"><span class="n">N° ' + String(b.f).padStart(6, '0') + '</span><span class="d">' + escH(b.det) + '<br><small>' + fecha(b.at) + (b.cli ? ' · cliente: ' + escH(b.cli) : '') + '</small></span>' +
        '<span class="m">' + plata(b.tot) + '</span>' + (b.ren ? '<span class="tag v">declarada</span>' : '<span class="tag">por declarar</span>') + '</div>').join('') + '</div>';
  }
  // ---------- ✍️ práctica ----------
  let practicaF = null;
  function practica() {
    const pend = D.boletas.filter(b => !b.pr);
    let h = '<div class="card"><h3>✍️ Emite tu boleta</h3>Cada venta genera su boleta sola, pero aquí puedes <b>emitirla tú</b> para aprender a leerla: completa el <b>monto neto</b> y el <b>IVA</b>. Si lo haces bien, ganas <b>+' + D.reglas.premio + ' 🔹</b> (una vez por boleta).' +
      '<br><small style="color:#7f8c8d">💡 Recuerda: el IVA va <b>incluido</b> en el total. IVA = total × 19 ÷ 119 (redondeado) · Neto = total − IVA.</small></div>';
    if (!pend.length) return h + '<div class="card ok">' + (D.boletas.length ? '✅ ¡Ya emitiste todas tus boletas! Cuando vendas otro diseño, aparecerá una nueva para practicar.' : '🛍️ Todavía no tienes ventas. Cuando vendas un diseño, aquí podrás emitir su boleta.') + '</div>';
    if (!pend.some(b => b.f === practicaF)) practicaF = pend[0].f;
    const b = pend.find(x => x.f === practicaF);
    if (pend.length > 1) h += '<div class="card" style="padding:8px 12px">Boletas por emitir: ' + pend.map(x => '<button class="bt' + (x.f === practicaF ? '' : ' g') + '" style="padding:4px 9px;margin:2px;font-size:12px" data-pf="' + x.f + '">N° ' + x.f + '</button>').join('') + '</div>';
    return h + htmlBoleta(b, true) + '<div style="text-align:center"><button class="bt r" id="iimEmitir">🧾 Emitir boleta</button></div><div id="iimRes"></div>';
  }
  // ---------- 📄 renta (Formulario 22 Matherias) ----------
  function impTramos(ing) {
    let imp = 0, desde = 0; const filas = [];
    for (const t of D.reglas.tramos) {
      const hasta = t.hasta == null ? Infinity : t.hasta, parte = Math.max(0, Math.min(ing, hasta) - desde);
      filas.push({ desde, hasta: t.hasta, tasa: t.tasa, parte, imp: parte * t.tasa }); imp += parte * t.tasa; desde = hasta;
    }
    return { imp: Math.round(imp), filas };
  }
  function tablaTramos(ing) {
    const r = impTramos(ing);
    return '<table><tr><td><b>Tramo</b></td><td><b>Tasa</b></td><td style="text-align:right"><b>Tu parte</b></td><td style="text-align:right"><b>Impuesto</b></td></tr>' +
      r.filas.map(f => '<tr style="' + (f.parte ? 'font-weight:700' : 'color:#99a') + '"><td>' + cr(f.desde) + ' – ' + (f.hasta == null ? 'más' : cr(f.hasta)) + '</td><td>' + (f.tasa ? (f.tasa * 100).toLocaleString('es-CL') + ' %' : 'exento') + '</td><td style="text-align:right">' + cr(f.parte) + '</td><td style="text-align:right">' + cr(Math.round(f.imp)) + '</td></tr>').join('') + '</table>';
  }
  function renta() {
    const pr = D.propuesta, pc = D.proceso;
    const ultima = D.decl[0];
    let h = '';
    if (pc.abierto && pc.yaDeclaro && ultima) return comprobante(ultima) + historial();
    if (!pr.boletas) return '<div class="card">📄 No tienes boletas sin declarar, así que no necesitas declarar' + (pc.abierto ? ' en esta Operación Renta' : '') + '. 🙂<br><small>Cuando vendas diseños, se emitirán boletas y aparecerán en tu próxima propuesta.</small></div>' + historial();
    h += pc.abierto ? '<div class="card al"><b>🟢 Operación Renta ' + pc.n + ' abierta.</b> El IIM ya preparó tu <b>propuesta de declaración</b> con tus boletas. Revísala línea por línea: si todo está bien, acéptala y envíala.</div>'
      : '<div class="card">🔒 La Operación Renta está <b>cerrada</b>. Así se vería hoy tu declaración (es solo una <b>simulación</b>): cuando tu profe abra el proceso, podrás enviarla.</div>';
    h += '<div class="f22"><div class="t">FORMULARIO 22 MATHERIAS · DECLARACIÓN DE RENTA<small>Propuesta del IIM · RUT ' + escH(D.rut) + ' · ' + escH(D.nombre) + '</small></div>' +
      '<div class="ln"><span class="c">L1</span><span>Ventas totales con IVA<small>Suma de tus ' + pr.boletas + ' boleta' + (pr.boletas === 1 ? '' : 's') + ' sin declarar</small></span><span class="v">' + cr(pr.ventas) + '</span></div>' +
      '<div class="ln"><span class="c">L2</span><span>IVA incluido en tus ventas<small>Ya se pagó a la Caja de Impuestos en cada venta: no se cobra de nuevo</small></span><span class="v">− ' + cr(pr.iva) + '</span></div>' +
      '<div class="ln"><span class="c">L3</span><span>Ingresos netos (tu renta) = L1 − L2<small>Si encuentras un error, corrígelo aquí. ⚠️ El IIM revisa tus boletas.</small></span>' + (pc.abierto ? '<input id="iimIng" inputmode="numeric" value="' + pr.ingresos + '">' : '<span class="v">' + cr(pr.ingresos) + '</span>') + '</div>' +
      '<div class="ln"><span class="c">L4</span><span>Impuesto a la renta (por tramos)<div id="iimTr">' + tablaTramos(pr.ingresos) + '</div></span><span class="v" id="iimL4">' + cr(pr.impuesto) + '</span></div>' +
      '<div class="ln"><span class="c">L5</span><span>PPM pagados durante el período<small>El ' + (D.reglas.ppm * 100) + ' % del neto que el IIM te retuvo en cada venta</small></span><span class="v">' + cr(pr.ppm) + '</span></div>' +
      '<div class="ln res"><span class="c">L6</span><span><b>Resultado = L5 − L4</b><small id="iimL6t"></small></span><span class="v" id="iimL6"></span></div></div>';
    if (pc.abierto) h += '<div class="card"><label style="display:flex;gap:8px;align-items:flex-start"><input type="checkbox" id="iimJuro" style="margin-top:4px;width:18px;height:18px"><span>Declaro bajo juramento que los datos de esta declaración son <b>verdaderos</b>.</span></label>' +
      '<div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap"><button class="bt r" id="iimEnviar" disabled>📨 Enviar declaración</button><button class="bt g" id="iimRest">↺ Volver a la propuesta</button></div><div id="iimRes" style="margin-top:8px"></div></div>';
    return h + historial();
  }
  function comprobante(d) {
    const res = d.devolucion ? '💚 Devolución: <b>' + plata(d.devolucion) + '</b> (ya está en tu billetera)' : d.aPagar ? '💸 Pagaste: <b>' + plata(d.pagado || 0) + '</b>' + (d.aPagar > (d.pagado || 0) ? ' · quedó deuda: ' + plata(d.aPagar - (d.pagado || 0)) : '') : '⚖️ Sin devolución ni pago';
    return '<div class="card ok"><h3>✅ Comprobante de declaración · Operación Renta ' + d.n + '</h3>Enviada el ' + fecha(d.at) + ' a las ' + hora(d.at) + '<br>' +
      'Ingresos declarados: <b>' + plata(d.base || d.ingresos) + '</b><br>Impuesto a la renta: <b>' + plata(d.imp) + '</b><br>PPM pagados: <b>' + plata(d.ppm) + '</b><br>' + res +
      (d.multa ? '<br>⚠️ Multa: <b>' + plata(d.multa) + '</b>' : '') + (d.obs ? '<div class="card bad" style="margin-top:8px">' + escH(d.obs) + '</div>' : '') + '</div>';
  }
  function historial() {
    if (!D.decl.length) return '';
    return '<div class="card"><h3>🗂️ Mis declaraciones anteriores</h3>' + D.decl.map(d => '<div style="border-top:1px solid #eee;padding:5px 0">Operación Renta ' + d.n + ' · ' + fecha(d.at) + ' · ' +
      (d.tipo === 'omiso' ? '<b style="color:#eb3c46">❌ no declaró</b> (multa ' + plata(d.multa) + ')' : 'impuesto ' + plata(d.imp) + (d.devolucion ? ' · devolución ' + plata(d.devolucion) : d.aPagar ? ' · pagó ' + plata(d.pagado || 0) : '') + (d.multa ? ' · multa ' + plata(d.multa) : '')) + '</div>').join('') + '</div>';
  }
  // ---------- 📚 aprende ----------
  function aprende() {
    const r = D.reglas;
    return '<div class="card"><h3>🏛️ ¿Qué es el IIM?</h3>Es el <b>Servicio de Impuestos Internos</b> del juego, igual que el <b>SII</b> en Chile. Se encarga de que cada persona y negocio pague los impuestos que le corresponden. Con esa plata el Estado paga cosas de todos: colegios, hospitales, calles y carabineros.</div>' +
      '<div class="card"><h3>🧾 La boleta y el IVA</h3>Cada vez que vendes algo debes entregar una <b>boleta</b>: es el registro oficial de la venta. En Chile hoy casi todas son <b>electrónicas</b> y quedan guardadas en el SII.<br>El <b>IVA (Impuesto al Valor Agregado)</b> es de <b>' + r.iva + ' %</b> y va <b>incluido en el precio</b>. Por eso, para saber cuánto IVA tiene un precio:<br><b>IVA = precio × 19 ÷ 119</b> · <b>Neto = precio − IVA</b><br>Ejemplo: una polera a 3 💎 (300 🔹) → IVA = 300 × 19 ÷ 119 ≈ 48 🔹 → neto 252 🔹.</div>' +
      '<div class="card"><h3>💰 El impuesto a la renta</h3>«Renta» es lo que <b>ganas</b>. En Chile se paga por <b>tramos</b>: los que ganan poco no pagan (están <b>exentos</b>) y, mientras más ganas, mayor es la tasa… pero <b>solo para la parte que cae en cada tramo</b> (tasa marginal). Así funcionan los tramos en Matherias:' +
      '<div class="f22" style="margin-top:6px;padding:4px 8px"><table><tr><td><b>Ingresos del período</b></td><td><b>Tasa de ese tramo</b></td></tr>' + r.tramos.map((t, i) => '<tr><td>' + cr(i ? r.tramos[i - 1].hasta : 0) + ' – ' + (t.hasta == null ? 'más' : cr(t.hasta)) + '</td><td>' + (t.tasa ? (t.tasa * 100).toLocaleString('es-CL') + ' %' : 'exento (0 %)') + '</td></tr>').join('') + '</table></div>' +
      '<small style="color:#7f8c8d">Ejemplo: si ganas 1.500 🔹, los primeros 1.000 🔹 no pagan y los otros 500 🔹 pagan 4 % = 20 🔹.</small></div>' +
      '<div class="card"><h3>💸 PPM y devolución</h3>Los negocios en Chile pagan <b>PPM (Pagos Provisionales Mensuales)</b>: un adelanto del impuesto a la renta. En Matherias, el IIM retiene el <b>' + (r.ppm * 100) + ' %</b> del neto de cada venta.<br>En la <b>Operación Renta</b> (en Chile es en abril) se calcula el impuesto real: si los PPM fueron <b>más</b> que el impuesto, el IIM te <b>devuelve</b> la diferencia; si fueron <b>menos</b>, pagas lo que falta. ¡Por eso mucha gente espera con ganas la devolución de impuestos!</div>' +
      '<div class="card"><h3>⚖️ Si no declaras o declaras menos…</h3>• El IIM <b>cruza tu declaración con tus boletas</b>. Si declaras menos de lo que vendiste, te cobra el impuesto correcto <b>más una multa</b> (' + (r.multaSub * 100) + ' % del impuesto que escondiste, mínimo ' + r.multaMin + ' 🔹).<br>• Si no declaras a tiempo quedas <b>omiso</b>: multa de ' + (r.multaOmiso * 100) + ' % de tus ingresos (mínimo ' + r.multaMin + ' 🔹) y no recibes devolución hasta que declares.<br>• Las deudas con el IIM se descuentan de tus próximas ventas.</div>';
  }
  // ---------- eventos de cada pestaña ----------
  function enganchar(C) {
    C.querySelectorAll('[data-ir]').forEach(b => b.onclick = () => { tab = b.dataset.ir; pintar(); });
    C.querySelectorAll('[data-bol]').forEach(b => b.onclick = () => { verBoleta = +b.dataset.bol; pintar(); });
    C.querySelectorAll('[data-volver]').forEach(b => b.onclick = () => { verBoleta = null; pintar(); });
    C.querySelectorAll('[data-pf]').forEach(b => b.onclick = () => { practicaF = +b.dataset.pf; pintar(); });
    const em = document.getElementById('iimEmitir');
    if (em) em.onclick = async () => {
      const neto = document.getElementById('iimNeto').value.replace(/\D/g, ''), iva = document.getElementById('iimIva').value.replace(/\D/g, '');
      const R = document.getElementById('iimRes');
      if (!neto || !iva) { R.innerHTML = '<div class="card al">Completa el monto neto y el IVA. 😉</div>'; return; }
      em.disabled = true;
      try {
        const d = await post('/api/iim/practicar', { folio: practicaF, neto: +neto, iva: +iva });
        if (d.correcto) { toast(d.message); if (typeof loadHud === 'function') loadHud(); pintar(); document.getElementById('iimC').insertAdjacentHTML('afterbegin', '<div class="card ok">' + escH(d.message) + '</div>'); }
        else { R.innerHTML = '<div class="card bad">' + escH(d.message) + '</div>'; em.disabled = false; }
      } catch (e) { R.innerHTML = '<div class="card bad">⚠️ ' + escH(e.message) + '</div>'; em.disabled = false; }
    };
    const ing = document.getElementById('iimIng');
    const recalcular = () => {
      const pr = D.propuesta, v = ing ? Math.max(0, Math.round(Number(ing.value.replace(/\D/g, '')) || 0)) : pr.ingresos;
      const r = impTramos(v), res = pr.ppm - r.imp;
      const tr = document.getElementById('iimTr'); if (tr) tr.innerHTML = tablaTramos(v);
      const l4 = document.getElementById('iimL4'); if (l4) l4.textContent = cr(r.imp);
      const l6 = document.getElementById('iimL6'), l6t = document.getElementById('iimL6t');
      if (l6) { l6.textContent = res > 0 ? '+ ' + cr(res) : res < 0 ? '− ' + cr(-res) : cr(0); l6.style.color = res > 0 ? '#1e8449' : res < 0 ? '#c0392b' : '#333'; }
      if (l6t) l6t.innerHTML = res > 0 ? '💚 <b>DEVOLUCIÓN</b>: pagaste de más con tus PPM y el IIM te devuelve ' + plata(res) : res < 0 ? '💸 <b>A PAGAR</b>: tus PPM no alcanzaron, te faltan ' + plata(-res) : '⚖️ Tus PPM cubren justo tu impuesto';
      if (ing) ing.style.borderColor = v !== pr.ingresos ? '#eb3c46' : '#f39c12';
    };
    if (document.getElementById('iimL6')) recalcular();
    if (ing) {
      ing.oninput = recalcular;
      ing.addEventListener('keydown', e => e.stopPropagation());
      const juro = document.getElementById('iimJuro'), env = document.getElementById('iimEnviar');
      juro.onchange = () => { env.disabled = !juro.checked; };
      document.getElementById('iimRest').onclick = () => { ing.value = D.propuesta.ingresos; recalcular(); };
      env.onclick = async () => {
        const v = Math.round(Number(ing.value.replace(/\D/g, '')) || 0);
        if (v < D.propuesta.ingresos && !confirm('Vas a declarar ' + cr(v) + ', pero tus boletas dicen ' + cr(D.propuesta.ingresos) + '. El IIM revisa las boletas… ¿Seguro que quieres enviarla así?')) return;
        env.disabled = true;
        try { const d = await post('/api/iim/declarar', { ingresos: v }); toast(d.message); if (typeof loadHud === 'function') loadHud(); pintar(); }
        catch (e) { document.getElementById('iimRes').innerHTML = '<div class="card bad">⚠️ ' + escH(e.message) + '</div>'; env.disabled = false; }
      };
    }
    C.querySelectorAll('input').forEach(i => i.addEventListener('keydown', e => e.stopPropagation()));
  }

  // ---------------------------------------------------------------------------------------------
  //  3) PROFESOR: sección en su ☰ Menú (menu_profe.js)
  // ---------------------------------------------------------------------------------------------
  async function apiProfe(metodo, cuerpo) {
    const o = { method: metodo, headers: { 'Content-Type': 'application/json', 'x-teacher-token': sessionStorage.getItem('teacherToken') || '' }, cache: 'no-store' };
    if (cuerpo) o.body = JSON.stringify(cuerpo);
    const r = await fetch('/api/iim/profe', o), d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || 'Error de conexión');
    return d;
  }
  async function seccionProfe(sec) {
    sec.innerHTML = '<h4>🏛️ IIM · IMPUESTOS INTERNOS</h4><div>Cargando…</div>';
    let d; try { d = await apiProfe('GET'); } catch (e) { sec.innerHTML = '<h4>🏛️ IIM · IMPUESTOS INTERNOS</h4><div>⚠️ ' + escH(e.message) + '</div>'; return; }
    activo = d.activo !== false;
    if (!activo) {
      sec.innerHTML = '<h4>🏛️ IIM · IMPUESTOS INTERNOS (edificio en la calle)</h4><div>🔒 <b>Desactivado</b>: el edificio está cerrado y las ventas de la Tienda de Diseño no generan boletas ni retienen PPM. Al activarlo, cada venta tendrá su boleta electrónica y podrás abrir la Operación Renta.</div><div class="pmBt"><button type="button" id="iimAct">🔌 Activar el IIM</button></div>';
      sec.querySelector('#iimAct').onclick = async () => { try { const r = await apiProfe('POST', { accion: 'activar' }); toast(r.message); seccionProfe(sec); } catch (e) { toast('⚠️ ' + e.message); } };
      return;
    }
    const pc = d.proceso, conB = d.alumnos.filter(a => a.pendientes > 0 || a.declaro);
    let h = '<h4>🏛️ IIM · IMPUESTOS INTERNOS (edificio en la calle)</h4><div>' +
      (pc.abierto ? '🟢 <b>Operación Renta ' + pc.n + ' abierta</b> desde el ' + fecha(pc.abiertoEn) + '. Declararon <b>' + d.declararon + '</b> · faltan <b>' + d.deben + '</b>.'
        : '🔒 Operación Renta <b>cerrada</b>' + (pc.n ? ' (la última fue la N° ' + pc.n + ')' : '') + '. ' + d.alumnos.filter(a => a.pendientes).length + ' estudiante(s) tienen boletas por declarar.') +
      '<br>💸 PPM guardados: ' + plata(d.fondoPPM) + ' · 💚 devuelto: ' + plata(d.devuelto) + ' · 🏛️ recaudado por el IIM: ' + plata(d.recaudado) + '</div>' +
      '<div class="pmBt"><button type="button" id="iimPA">' + (pc.abierto ? '🔴 Cerrar la Operación Renta' : '🟢 Abrir la Operación Renta') + '</button>' + (pc.abierto ? '' : '<button type="button" id="iimDes">🔒 Desactivar el IIM</button>') + '</div>';
    if (conB.length) h += '<div style="margin-top:8px;max-height:220px;overflow-y:auto;font-size:12px;font-family:system-ui,sans-serif">' + conB.map(a => '<div style="display:flex;gap:6px;border-top:1px solid #4b3b8f;padding:3px 0"><span style="flex:1">' + escH(a.n) +
      ' <small style="opacity:.7">' + a.boletas + ' boleta(s) · ✍️ ' + a.practicadas + '</small></span><span>' + (a.declaro ? '✅ declaró' : a.pendientes ? '⏳ ' + plata(a.ingresos) + ' por declarar' : '—') + (a.deuda ? ' · ⚠️ debe ' + plata(a.deuda) : '') + '</span></div>').join('') + '</div>';
    if (d.historial.length) h += '<details style="margin-top:6px;font-size:12px"><summary style="cursor:pointer">🗂️ Últimos movimientos</summary>' + d.historial.slice(0, 10).map(x => '<div>' + fecha(x.at) + ' ' + hora(x.at) + ' · ' + escH(x.txt) + '</div>').join('') + '</details>';
    sec.innerHTML = h;
    const des = sec.querySelector('#iimDes');
    if (des) des.onclick = async () => { if (!confirm('¿Desactivar el IIM? El edificio quedará cerrado y las ventas dejarán de generar boletas.')) return; try { const r = await apiProfe('POST', { accion: 'desactivar' }); toast(r.message); seccionProfe(sec); } catch (e) { toast('⚠️ ' + e.message); } };
    sec.querySelector('#iimPA').onclick = async () => {
      if (pc.abierto && !confirm('¿Cerrar la Operación Renta ' + pc.n + '? Los que tengan boletas sin declarar quedarán «omisos» y recibirán una multa pequeña.')) return;
      try { const r = await apiProfe('POST', { accion: pc.abierto ? 'cerrar' : 'abrir' }); toast(r.message); seccionProfe(sec); } catch (e) { toast('⚠️ ' + e.message); }
    };
  }

  window.IIM = { abrir, cerrar, seccionProfe };
})();
