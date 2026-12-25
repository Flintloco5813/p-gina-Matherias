// ===== 🪜 ESCALERAS DEL COLEGIO (hall del 2.º piso, 1.er piso y 3.er piso) =====
// Se carga en index.html después de los módulos del colegio:  <script src="escaleras.js"></script>
// Las casillas 'S' de cada piso se dibujan como una ESCALERA RECTA, metida en un hueco del muro (no pegada a él):
//   · peldaños parejos de arriba a abajo, con nariz clara, contrahuella en sombra y la primera con franja amarilla;
//   · muros laterales rectos y barandas horizontales (pasamanos de madera sobre barrotes), sin nada en diagonal;
//   · 🔼 si SUBE, los peldaños se aclaran hacia el fondo (llega luz del piso de arriba);
//     🔽 si BAJA, se oscurecen hacia el fondo (como si bajaran a la sombra);
//   · un letrero con flecha y el piso al que lleva (⬆ 3.er PISO, ⬇ 1.er PISO, ⬇ HALL 2.º PISO…).
// Nada cambia en el mapa: las mismas casillas 'S' siguen llevando a los mismos lugares.
// Usa del juego: MAPS, cur, MAP, ctx, dibujarLlaves.
(function () {
  'use strict';
  if (window.ESCALERAS || typeof MAPS === 'undefined' || typeof dibujarLlaves !== 'function') return;
  const T = 32;
  const NIVEL = { piso2: 1, pasillo: 2, piso3: 3 };                       // piso de cada lugar
  const NOMBRE = { piso2: '1.er PISO', pasillo: 'HALL 2.º PISO', piso3: '3.er PISO' };
  const LUGARES = Object.keys(NIVEL);

  // grupos de casillas 'S' (columnas seguidas) con su lado de muro y a dónde llevan
  const cache = {};
  function escaleras(m) {
    const M = MAPS[m]; if (!M || !M.rows) return [];
    const clave = M.rows.join('|'); if (cache[m] && cache[m].clave === clave) return cache[m].lista;
    const R = M.rows, lista = [], vistos = {};
    for (let y = 0; y < R.length; y++) for (let x = 0; x < R[y].length; x++) {
      if (R[y][x] !== 'S' || vistos[x + ',' + y]) continue;
      let y2 = y; while (R[y2 + 1] && R[y2 + 1][x] === 'S') y2++;
      for (let k = y; k <= y2; k++) vistos[x + ',' + k] = 1;
      const lado = R[y][x - 1] === '#' ? -1 : R[y][x + 1] === '#' ? 1 : 0;   // dónde está el muro
      const w = (M.warps || {})[x + ',' + (y + y2 >> 1)] || (M.warps || {})[x + ',' + y];
      const destino = w && w[0];
      const sube = destino && NIVEL[destino] ? NIVEL[destino] > NIVEL[m] : true;
      lista.push({ x, y1: y, y2, lado, destino, sube });
    }
    cache[m] = { clave, lista };
    return lista;
  }

  const rgb = c => [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16));
  const hex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mezcla = (a, b, t) => hex(rgb(a).map((v, i) => v + (rgb(b)[i] - v) * t));
  const suelo = () => (window.ESTETICA && ESTETICA.capa && ESTETICA.g) ? ESTETICA.g : ctx;

  function dibujar(e, t) {
    const M = MAPS[cur], muro = M.wall || '#6d7f99', zocalo = M.trim || '#52627a';
    // el hueco ocupa la casilla del muro y la de la escalera: 2 casillas de ancho
    const xa = e.lado < 0 ? e.x - 1 : e.lado > 0 ? e.x : e.x, X0 = xa * T, W = e.lado ? 2 * T : T;
    const Y0 = e.y1 * T, H = (e.y2 - e.y1 + 1) * T;
    const N = 5, paso = W / N;                                                   // peldaños
    const hacia = i => e.lado < 0 ? X0 + W - (i + 1) * paso : X0 + i * paso;   // i = 0: el peldaño junto al hall
    let g = ctx;                                                              // encima de las casillas 'S' y del muro del juego
    const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h)); };

    // ESCALERA RECTA: peldaños parejos de arriba a abajo, muros laterales y barandas horizontales (nada en diagonal)
    const LAT = 7;                                                               // ancho de cada muro lateral (arriba y abajo)
    const yA = Y0 + LAT, hP = H - LAT * 2;                                       // zona de los peldaños
    // 1) muros laterales del hueco (bandas rectas con el color del muro y su borde con luz)
    [[Y0 - 2, LAT + 2], [Y0 + H - LAT, LAT + 2]].forEach(([yy, hh]) => {
      R(X0, yy, W, hh, zocalo); R(X0, yy, W, 2, mezcla(muro, '#ffffff', .25)); R(X0, yy + hh - 2, W, 2, mezcla(zocalo, '#000000', .3));
    });
    // 2) peldaños: huella, nariz con luz (el borde que pisas) y contrahuella en sombra
    for (let i = 0; i < N; i++) {
      const f = i / (N - 1), x = hacia(i);
      const huella = e.sube ? mezcla('#cdc6b8', '#ece6da', f) : mezcla('#cdc6b8', '#8f8898', f);
      R(x, yA, paso, hP, huella);
      const nariz = e.lado < 0 ? x + paso - 3 : x, contra = e.lado < 0 ? x : x + paso - 3;
      R(contra, yA, 3, hP, e.sube ? mezcla('#7f786c', '#a39c8f', f) : mezcla('#6a6372', '#3a3542', f));   // contrahuella
      R(e.lado < 0 ? contra + 3 : contra - 1, yA, 1, hP, 'rgba(40,30,30,.35)');                         // sombra bajo la nariz
      R(nariz, yA, 3, hP, i === 0 ? '#f1c40f' : mezcla(huella, '#ffffff', .45));                       // nariz (la primera, amarilla)
      if (i === 0) for (let yy = yA + 2; yy < yA + hP - 2; yy += 8) R(nariz, yy, 3, 4, '#2b2b2b');      // franja de seguridad
      for (let yy = yA + 10; yy < yA + hP - 6; yy += 22) R(x + paso / 2 - 1, yy, 2, 1, 'rgba(90,80,70,.35)');   // juntas de baldosa
    }
    // 3) descanso al fondo: luz del piso de arriba (sube) o sombra del de abajo (baja)
    const fx = e.lado < 0 ? X0 : X0 + W - 8;
    R(fx, yA, 8, hP, e.sube ? 'rgba(255,246,214,.55)' : 'rgba(20,16,32,.6)');
    // 4) barandas horizontales: pasamanos de madera sobre barrotes metálicos rectos, con poste grande en la entrada
    [Y0 + 2, Y0 + H - 4].forEach(yr => {
      for (let xx = X0 + 4; xx < X0 + W - 2; xx += 8) { R(xx, yr - 8, 2, 9, '#9aa5b1'); R(xx, yr - 8, 1, 9, '#d5dde5'); }
      R(X0, yr - 11, W, 4, '#8b5a2b'); R(X0, yr - 11, W, 1, '#b07a48'); R(X0, yr - 8, W, 1, '#5a3519');
      const px = e.lado < 0 ? X0 + W - 3 : X0 - 3;
      R(px, yr - 15, 6, 16, '#6b4123'); R(px, yr - 15, 2, 16, '#8b5a2b'); R(px - 1, yr - 17, 8, 3, '#a9743c');
    });

    // 🔒 si la escalera todavía está cerrada (llave del juego), se ve el candado encima
    try {
      const l = typeof LLAVES !== 'undefined' && LLAVES.find(k => k.map === cur && k.tiles.some(([tx, ty]) => tx === e.x && ty >= e.y1 && ty <= e.y2));
      if (l && typeof llaveAbierta === 'function' && !llaveAbierta(l)) {
        const lx = X0 + W / 2 - 9, ly = Y0 + H / 2 - 10;
        R(lx - 3, ly - 3, 24, 26, 'rgba(20,16,30,.55)');
        g.strokeStyle = '#c9a227'; g.lineWidth = 3; g.beginPath(); g.arc(lx + 9, ly + 7, 5, Math.PI, 0); g.stroke();
        R(lx + 2, ly + 7, 14, 11, '#f1c40f'); R(lx + 2, ly + 7, 14, 2, '#ffe27a'); R(lx + 8, ly + 11, 2, 4, '#7a5a00');
      }
    } catch (err) {}
    // 4) letrero con flecha y el piso al que lleva (abajo de la escalera: arriba va el precio de las que tienen candado)
    const txt = (e.sube ? '⬆ ' : '⬇ ') + (NOMBRE[e.destino] || (e.sube ? 'SUBE' : 'BAJA'));
    const cx = X0 + W / 2 + (e.lado < 0 ? 10 : e.lado > 0 ? -10 : 0), cy = Y0 + H + 18;
    g.font = 'bold 8px "Courier New", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const tw = Math.ceil(g.measureText(txt).width) + 14, sx = Math.round(cx - tw / 2);
    R(sx + 3, cy + 6, 2, 8, '#5a5560'); R(sx + tw - 5, cy + 6, 2, 8, '#5a5560'); R(sx + 1, cy + 13, tw - 2, 2, 'rgba(0,0,0,.18)');   // patitas
    R(sx, cy - 8, tw, 16, e.sube ? '#2e7d4f' : '#2d5d8a'); R(sx, cy - 8, tw, 2, e.sube ? '#4caf73' : '#4a86c0'); R(sx, cy + 6, tw, 2, 'rgba(0,0,0,.35)');
    R(sx + 2, cy - 6, tw - 4, 1, 'rgba(255,255,255,.25)');
    g.fillStyle = '#ffffff'; g.fillText(txt, cx, cy + 1);
    // 5) flechas en el piso del hall, frente a la escalera (se mueven hacia ella)
    g = suelo();
    const hx = e.lado < 0 ? e.x + 1 : e.lado > 0 ? e.x - 1 : e.x, fy = Y0 + H / 2;
    for (let k = 0; k < 2; k++) {
      const u = ((t / 900) + k / 2) % 1, a = Math.sin(u * Math.PI) * .55;
      const ax = hx * T + 16 + (e.lado < 0 ? 8 - u * 16 : -8 + u * 16);
      g.strokeStyle = 'rgba(241,196,15,' + a.toFixed(2) + ')'; g.lineWidth = 3; g.beginPath();
      if (e.lado < 0) { g.moveTo(ax + 5, fy - 7); g.lineTo(ax - 2, fy); g.lineTo(ax + 5, fy + 7); } else { g.moveTo(ax - 5, fy - 7); g.lineTo(ax + 2, fy); g.lineTo(ax - 5, fy + 7); }
      g.stroke();
    }
  }

  const _ll = dibujarLlaves;
  dibujarLlaves = function () {
    _ll.apply(this, arguments);
    if (!LUGARES.includes(cur)) return;
    try { const t = performance.now(); escaleras(cur).forEach(e => dibujar(e, t)); } catch (err) { console.error(err); }
  };
  window.ESCALERAS = { de: escaleras };
})();
