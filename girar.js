// ===== AVISOS DE «GIRA TU CELULAR» CON UN CELULAR EN PIXEL ART =====
// Se carga en index.html y en todos los chats:  <script src="girar.js"></script>
// Reemplaza el ícono de cada aviso por un celular dibujado en pixel art que gira (sin emojis), con una flecha de pixeles,
// y le da a los avisos un estilo azul: fondo de franjas de azules (de eléctrico a celeste) y un panel celeste con letra pixelada.
//   #rot      → pide HORIZONTAL para jugar (en la pantalla del celular se ve el logo MATHERIAS WORLD, como al inicio)
//   #introRot → pide VERTICAL para elegir cómo entrar
//   #mRot     → pide VERTICAL para escribir en el mural (en la pantalla se ven notas del mural)
//   #lRot     → pide VERTICAL para usar la biblioteca (libros en un estante; el aviso lo crea biblioteca.js)
//   #rotc     → pide VERTICAL en los chats con los profesores (globos de chat)
(function () {
  'use strict';
  const $ = id => document.getElementById(id);

  // Dibuja con «pixeles» (rect de 1×1) a partir de filas de letras; cada letra es un color de la paleta.
  function pixeles(filas, pal, extra = '') {
    let r = '';
    filas.forEach((f, y) => [...f].forEach((ch, x) => { if (pal[ch]) r += `<rect x="${x}" y="${y}" width="1" height="1" fill="${pal[ch]}"/>`; }));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${filas[0].length} ${filas.length}" shape-rendering="crispEdges" ${extra}>${r}</svg>`;
  }

  // Celular vertical: carcasa, parlante, cámara, pantalla (se rellena con una escena de sw×sh) y botón
  function celular(pantalla) {
    const sw = pantalla[0].length, sh = pantalla.length, W = sw + 4, H = sh + 10, filas = [];
    const mx = W / 2;
    for (let y = 0; y < H; y++) {
      let f = '';
      for (let x = 0; x < W; x++) {
        const borde = x === 0 || x === W - 1 || y === 0 || y === H - 1;
        const esquina = (x < 2 || x > W - 3) && (y < 2 || y > H - 3);
        let c = 'C';                                                  // carcasa
        if (esquina && (x === 0 || x === W - 1) && (y === 0 || y === H - 1)) c = '.';
        else if (borde || esquina) c = 'K';                            // contorno
        else if (x === 1 || y === 1) c = 'L';                          // brillo de la carcasa
        if (y === 3 && x >= mx - 4 && x < mx + 4) c = 'K';             // parlante
        if (y === 3 && x === W - 6) c = 'Q';                           // cámara
        if (y >= 5 && y < 5 + sh && x >= 2 && x < 2 + sw) c = pantalla[y - 5][x - 2] || 'S';
        if (y === H - 3 && x >= mx - 3 && x < mx + 3) c = 'K';         // botón
        if (y === H - 4 && (x === mx - 3 || x === mx + 2)) c = 'K';
        if (y === H - 4 && x > mx - 3 && x < mx + 2) c = 'L';
        f += c;
      }
      filas.push(f);
    }
    return filas;
  }
  // Pantalla con el logo «MATHERIAS WORLD» del inicio del juego: letras doradas de pixeles con contorno café sobre el cielo
  // nocturno con estrellas. Se dibuja horizontal (56×36) y se guarda girada 90° a la derecha, para que al girar el celular a
  // la izquierda (horizontal) el logo quede derecho.
  const LETRAS = {
    M: ['X...X', 'XX.XX', 'X.X.X', 'X...X', 'X...X'], W: ['X...X', 'X...X', 'X.X.X', 'XX.XX', 'X...X'],
    A: ['.X.', 'X.X', 'XXX', 'X.X', 'X.X'], T: ['XXX', '.X.', '.X.', '.X.', '.X.'], H: ['X.X', 'X.X', 'XXX', 'X.X', 'X.X'],
    E: ['XXX', 'X..', 'XX.', 'X..', 'XXX'], R: ['XX.', 'X.X', 'XX.', 'X.X', 'X.X'], I: ['XXX', '.X.', '.X.', '.X.', 'XXX'],
    S: ['.XX', 'X..', '.X.', '..X', 'XX.'], O: ['.X.', 'X.X', 'X.X', 'X.X', '.X.'], L: ['X..', 'X..', 'X..', 'X..', 'XXX'],
    D: ['XX.', 'X.X', 'X.X', 'X.X', 'XX.']
  };
  const LOGO = (() => {
    const W = 56, H = 36, m = [];
    for (let y = 0; y < H; y++) m.push(Array(W).fill('k'));          // cielo nocturno
    [[4, 3], [12, 30], [50, 4], [44, 31], [27, 2], [6, 25], [52, 20], [33, 33]].forEach(([x, y]) => { m[y][x] = 'n'; });   // estrellas
    const letra = new Set();
    function escribe(txt, y0, esc) {
      const ancho = [...txt].reduce((a, ch) => a + LETRAS[ch][0].length * esc + esc, -esc);
      let x0 = Math.round((W - ancho) / 2);
      for (const ch of txt) {
        const g = LETRAS[ch];
        g.forEach((fila, gy) => [...fila].forEach((v, gx) => {
          if (v !== 'X') return;
          for (let dy = 0; dy < esc; dy++) for (let dx = 0; dx < esc; dx++) {
            const y = y0 + gy * esc + dy, x = x0 + gx * esc + dx;
            const t = (gy * esc + dy) / (5 * esc);                   // degradado dorado de arriba hacia abajo
            m[y][x] = t < 0.25 ? '1' : t < 0.5 ? '2' : t < 0.75 ? '3' : '4';
            letra.add(y * W + x);
          }
        }));
        x0 += g[0].length * esc + esc;
      }
    }
    escribe('MATHERIAS', 7, 1);
    escribe('WORLD', 16, 2);
    const sombra = [], borde = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (letra.has(y * W + x)) continue;
      const vec = (dx, dy) => letra.has((y + dy) * W + (x + dx)) && x + dx >= 0 && x + dx < W;
      if (vec(0, -1) && !vec(0, -2) && y > 1) sombra.push([x, y]);   // sombra bajo las letras
      else if (vec(1, 0) || vec(-1, 0) || vec(0, 1) || vec(0, -1)) borde.push([x, y]);   // contorno
    }
    sombra.forEach(([x, y]) => { m[y][x] = 's'; });
    borde.forEach(([x, y]) => { m[y][x] = 'b'; });
    [[9, 4], [47, 13], [8, 27]].forEach(([x, y]) => { m[y][x] = '1'; m[y - 1][x] = m[y + 1][x] = m[y][x - 1] = m[y][x + 1] = '2'; });   // destellos ✦
    const P = [];                                                       // girada 90° a la derecha → 36×56
    for (let r = 0; r < W; r++) { let f = ''; for (let c = 0; c < H; c++) f += m[H - 1 - c][r]; P.push(f); }
    return P;
  })();
  // Pantalla del mural (vertical: notas de colores con líneas de texto)
  const MURAL = (() => {
    const sc = [];
    for (let y = 0; y < 28; y++) {
      let f = '';
      for (let x = 0; x < 18; x++) {
        let c = 'B';                                       // corcho
        const nota = (x >= 1 && x <= 8 && y >= 1 && y <= 9) ? 'Y' : (x >= 10 && x <= 16 && y >= 3 && y <= 11) ? 'G' : (x >= 2 && x <= 15 && y >= 14 && y <= 25) ? 'W' : '';
        if (nota) { c = nota; if (y % 2 === 0 && x % 8 !== 0 && x !== 16 && x !== 15 && x !== 9) c = 'l'; }
        if ((x === 4 && y === 1) || (x === 13 && y === 3) || (x === 8 && y === 14)) c = 'R';   // chinches
        f += c;
      }
      sc.push(f);
    }
    return sc.flatMap(f => { const d = [...f].map(c => c + c).join(''); return [d, d]; });   // al doble: 36×56
  })();
  // Pantalla de chat (vertical): globos del profe (blancos, a la izquierda) y del estudiante (verdes, a la derecha)
  const CHAT = (() => {
    const sc = [];
    const globos = [[1, 2, 11, 'W'], [7, 6, 16, 'G'], [1, 10, 12, 'W'], [5, 15, 16, 'G'], [1, 19, 10, 'W'], [8, 23, 16, 'G']];
    for (let y = 0; y < 28; y++) {
      let f = '';
      for (let x = 0; x < 18; x++) {
        let c = 'c';
        for (const [x0, y0, x1, col] of globos) {
          if (y >= y0 && y <= y0 + 2 && x >= x0 && x <= x1) c = (y === y0 + 1 && x > x0 && x < x1 - 1 && (x + y) % 3 !== 0) ? 'l' : col;
        }
        f += c;
      }
      sc.push(f);
    }
    return sc.flatMap(f => { const d = [...f].map(c => c + c).join(''); return [d, d]; });
  })();
  // Pantalla de biblioteca (vertical): tres repisas de madera con lomos de libros de colores
  const LIBROS = (() => {
    const sc = [], colores = 'RYGBpRGYBpYRBG';
    for (let y = 0; y < 28; y++) {
      let f = '';
      for (let x = 0; x < 18; x++) {
        let c = 'w';                                          // pared
        const repisa = [8, 17, 26].includes(y);
        if (repisa) c = 'M';
        else {
          const nivel = y < 8 ? 0 : y < 17 ? 1 : 2, base = [8, 17, 26][nivel];
          const libro = Math.floor(x / 2), alto = 4 + ((libro * 7 + nivel * 3) % 4);
          if (x % 2 === 0 && y >= base - alto && x < 17) c = colores[(libro + nivel * 5) % colores.length];
          if (x % 2 === 1 && y >= base - alto + 1 && x < 17) c = colores[(libro + nivel * 5) % colores.length];
          if (c !== 'w' && y === base - alto + 2) c = 'l';     // etiqueta del lomo
        }
        f += c;
      }
      sc.push(f);
    }
    return sc.flatMap(f => { const d = [...f].map(c => c + c).join(''); return [d, d]; });
  })();
  const PAL = { c: '#e7f5ff', w: '#f1e3c8', B: '#4dabf7', p: '#9775fa', K: '#0b2545', C: '#1c4f8f', L: '#3d7fd1', Q: '#7ff3ff', S: '#0d1b2a',
    k: '#0b1e3f', n: '#d0ebff', '1': '#fff6c4', '2': '#ffd84a', '3': '#f0a500', '4': '#b86e00', b: '#2a1600', s: '#5a3200',
    A: '#74c0fc', N: '#ffffff', O: '#ffd43b', V: '#51cf66', v: '#2f9e44', T: '#2b8a3e', M: '#8b5a2b', P: '#ffd8a8', H: '#5c3d2e', R: '#e03131', J: '#364fc7',
    B: '#b07a45', Y: '#ffe066', G: '#8ce99a', W: '#f8f9fa', l: '#868e96' };
  // Flecha curva de pixeles (16×9): arco por arriba y punta hacia abajo a la izquierda (giro a la izquierda).
  // Para el giro a la derecha se dibuja en espejo.
  const FLECHA = [
    '.....OOOOOO.....',
    '...OO......OO...',
    '..O..........O..',
    '..O...........O.',
    '..O...........O.',
    'OOOOO.........O.',
    '.OOO............',
    '..O.............',
    '................'];
  const css = document.createElement('style');
  css.textContent = `
  /* fondo: franjas diagonales de azules (de eléctrico a celeste) que avanzan de a poco */
  html body #rot,html body #introRot,html body #mRot,html body #lRot,html body #rotc{background:#0b3d91;background-image:repeating-linear-gradient(135deg,#0b3d91 0 28px,#1565c0 28px 56px,#1e88e5 56px 84px,#29b6f6 84px 112px,#4fc3f7 112px 140px,#29b6f6 140px 168px,#1e88e5 168px 196px,#1565c0 196px 224px);background-size:317px 317px;animation:giraFranjas 6s steps(24) infinite}
  @keyframes giraFranjas{to{background-position:317px 0}}
  html body #introRot{opacity:.97}
  .gira{display:flex;flex-direction:column;align-items:center;gap:14px;max-width:min(92vw,420px);padding:18px 16px 16px;background:linear-gradient(180deg,#f3fbff 0%,#d0ebff 100%);border:6px solid #1c7ed6;outline:3px solid #74c0fc;outline-offset:-9px;border-radius:8px;box-shadow:0 6px 0 #0b3d91,0 12px 28px #0b254588;color:#0b2545;font-family:'Courier New',monospace;font-size:15px;line-height:1.55;font-weight:bold}
  .gira h3{margin:0;font:clamp(13px,3.6vw,16px) "Press Start 2P","Courier New",monospace;color:#1864ab;text-shadow:2px 2px 0 #a5d8ff;letter-spacing:1px;line-height:1.5}
  .gira .esc{position:relative;width:150px;height:150px;display:flex;align-items:center;justify-content:center}
  .gira .tel{width:82px;height:auto;image-rendering:pixelated;filter:drop-shadow(3px 3px 0 #0007)}
  .gira .tel.aHoriz{animation:telH 2.6s steps(1,end) infinite}
  .gira .tel.aVert{animation:telV 2.6s steps(1,end) infinite}
  @keyframes telH{0%,30%{transform:rotate(0)}38%{transform:rotate(-30deg)}46%{transform:rotate(-60deg)}54%,92%{transform:rotate(-90deg)}100%{transform:rotate(0)}}
  @keyframes telV{0%,30%{transform:rotate(-90deg)}38%{transform:rotate(-60deg)}46%{transform:rotate(-30deg)}54%,92%{transform:rotate(0)}100%{transform:rotate(-90deg)}}
  .gira .fle{position:absolute;left:-16px;top:0;width:46px;image-rendering:pixelated;animation:fleP 2.6s steps(1,end) infinite}
  .gira .fle.der{left:auto;right:-16px;transform:scaleX(-1)}
  @keyframes fleP{0%,28%{opacity:1}30%,100%{opacity:.25}}
  .gira .txt{text-align:center}
  .gira .txt b{color:#1c7ed6;background:#ffffffaa;padding:0 3px;border-radius:3px}
  .gira ol{text-align:left;margin:6px 0 0;padding-left:22px}
  .gira button,#rot .gira button,#mRot .gira button{font:clamp(10px,2.7vw,12px) "Press Start 2P","Courier New",monospace;padding:11px 14px;border:3px solid #0b2545;border-radius:6px;background:linear-gradient(180deg,#4dabf7,#1c7ed6);color:#fff;text-shadow:1px 1px 0 #0b2545;box-shadow:0 4px 0 #0b2545;cursor:pointer;line-height:1.4}
  .gira button:active{transform:translateY(3px);box-shadow:0 1px 0 #0b2545}
  #rot .gira #rotSkip{background:#ffffffb0;color:#1864ab;border:2px solid #74c0fc;box-shadow:none;text-shadow:none;font-size:10px}
  #mRot .gira button,#lRot .gira button{background:linear-gradient(180deg,#ff8787,#f03e3e);color:#fff}
  #rotc,#lRot{font-size:15px}
  html body #rotc{z-index:60}   /* sobre los botones de música */
  @media (prefers-reduced-motion:reduce){html body #rot,html body #introRot,html body #mRot,html body #lRot,html body #rotc,.gira .tel,.gira .fle{animation:none}.gira .tel.aHoriz{transform:rotate(-90deg)}}
  `;
  document.head.appendChild(css);

  const TEL_MAPA = pixeles(celular(LOGO), PAL, 'class="tel aHoriz"');
  const TEL_MURAL = pixeles(celular(MURAL), PAL, 'class="tel aVert"');
  const TEL_VERT = pixeles(celular(MURAL.map(f => f.replace(/[YGWlR]/g, 'B'))), PAL, 'class="tel aVert"');
  const fle = (derecha) => pixeles(FLECHA, { O: '#1c7ed6' }, `class="fle${derecha ? ' der' : ''}"`);

  const TEL_CHAT = pixeles(celular(CHAT), PAL, 'class="tel aVert"');
  const TEL_LIBROS = pixeles(celular(LIBROS), PAL, 'class="tel aVert"');

  // Arma el panel nuevo con el título, el celular y el texto (los botones existentes se conservan, con sus funciones).
  // Sirve para los avisos con ícono .ico y para los antiguos (ícono en un <div style> y el texto suelto).
  function rehacer(caja, titulo, telefono, derecha) {
    if (!caja || caja.dataset.gira) return;
    caja.dataset.gira = '1';
    const hijos = [...caja.childNodes];
    const ico = caja.querySelector(':scope > .ico') || hijos.find(n => n.nodeType === 1 && n.tagName === 'DIV' && /📱/.test(n.textContent) && n.textContent.trim().length <= 4);
    const botones = hijos.filter(n => n.nodeType === 1 && n.tagName === 'BUTTON');
    const txt = document.createElement('div'); txt.className = 'txt';
    hijos.forEach(n => { if (n !== ico && !botones.includes(n)) txt.appendChild(n); });
    // sin el «¡Gira tu celular!» repetido (ya está en el título) y con la palabra clave destacada
    let h = txt.innerHTML.replace(/<b>\s*¡?Gira tu celular!?\s*<\/b>\s*(<br\s*\/?>)?/i, '').replace(/^\s*¡?Gira tu celular!?\s*(<br\s*\/?>)?/i, '');
    if (!/<b>\s*modo (vertical|horizontal)/i.test(h)) h = h.replace(/modo (vertical|horizontal)/i, '<b>modo $1</b>');
    txt.innerHTML = h;
    botones.forEach(b => { b.textContent = b.textContent.replace(/^[^0-9A-Za-zÁÉÍÓÚÑáéíóúñ¿]+/, '').trim().toUpperCase(); });
    const panel = document.createElement('div'); panel.className = 'gira';
    panel.innerHTML = `<h3>${titulo}</h3><div class="esc">${telefono}${fle(derecha)}</div>`;
    panel.appendChild(txt);
    botones.forEach(b => panel.appendChild(b));
    if (ico) ico.remove();
    caja.innerHTML = ''; caja.appendChild(panel);
  }
  const AVISOS = [
    ['rot', 'GIRA TU CELULAR', TEL_MAPA, false],   // a horizontal: gira a la izquierda
    ['introRot', 'PONLO VERTICAL', TEL_VERT, true], // a vertical: gira a la derecha
    ['mRot', 'PONLO VERTICAL', TEL_MURAL, true],
    ['lRot', 'PONLO VERTICAL', TEL_LIBROS, true],
    ['rotc', 'PONLO VERTICAL', TEL_CHAT, true]
  ];
  const revisar = () => AVISOS.forEach(([id, t, tel, der]) => rehacer($(id), t, tel, der));
  revisar();
  // algunos avisos los crean otros archivos después (por ejemplo la biblioteca): se revisan cuando aparecen
  if (window.MutationObserver) {
    const mo = new MutationObserver(() => { revisar(); if (AVISOS.every(([id]) => { const e = $(id); return !e || e.dataset.gira; }) && $('lRot')) mo.disconnect(); });
    mo.observe(document.documentElement, { childList: true, subtree: true });
    addEventListener('load', () => { revisar(); setTimeout(() => mo.disconnect(), 4000); });
  }
})();
