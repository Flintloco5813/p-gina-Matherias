// ===== PISTA DE CARRERAS 🏟️ · lugar al aire libre donde se corren las carreras de conocimiento =====
// Se carga en index.html ANTES de mision_colab.js:  <script src="pista_carrera.js"></script>
// Un estadio con pista atlética de 8 carriles, árboles, bancas y banderines. Se entra por la reja derecha del patio
// (o con el botón «🏟️ Ir a la pista» de la misión colaborativa). Durante una 🏁 carrera de conocimiento, cada grupo
// es un ANIMAL que corre por su carril según cuánto ha avanzado su equipo (todo el curso = el huemul 🦌).
// El mismo dibujo se usa dentro del panel de la misión (window.PISTA.dibujar), así se ve igual en el celular.
// Servidor: GET /api/colab/pista (mision_colab.js). Usa del juego: MAPS, cur, p, T, ctx, rect, frame, dibujarLlaves, warp.
(function () {
  'use strict';
  if (window.PISTA || typeof MAPS === 'undefined') return;

  // ---------------------------------------------------------------------------------------------
  //  EL LUGAR (42 × 27 casillas: más grande que todo el patio): T árboles · b bancas · E puerta al patio
  //  Cada carril mide 34 px, un poco más ancho que el personaje (32 px), así que se puede caminar por la pista.
  // ---------------------------------------------------------------------------------------------
  const W = 42, H = 27, PX = 21;                                           // PX: columna de la puerta (abajo al centro)
  const filas = [];
  for (let y = 0; y < H; y++) {
    let r = '';
    for (let x = 0; x < W; x++) r += (y === 0 || y === H - 1 || x === 0 || x === W - 1) ? 'T' : '.';
    filas.push(r);
  }
  const pon = (x, y, c) => { filas[y] = filas[y].slice(0, x) + c + filas[y].slice(x + 1); };
  pon(PX, H - 1, 'E');                                                     // puerta (abajo al centro) → patio
  [[2, 1], [3, 1], [4, 1], [37, 1], [38, 1], [39, 1], [2, 25], [3, 25], [4, 25], [37, 25], [38, 25], [39, 25]].forEach(([x, y]) => pon(x, y, 'b'));   // bancas para el público
  [[2, 3], [5, 2], [1, 6], [36, 2], [39, 3], [40, 6], [1, 20], [2, 23], [5, 24], [36, 24], [39, 23], [40, 20]].forEach(([x, y]) => pon(x, y, 'T'));  // árboles en las esquinas
  MAPS.pista = {
    rows: filas, fl: ['#6fbf4f', '#67b648'],
    hint: 'Pista de carreras 🏟️ · aquí corren los animales de las 🏁 carreras de conocimiento · 🤝 el dispositivo abre tu misión · salida abajo al patio',
    warps: { [PX + ',' + (H - 1)]: ['patio', 28, 10, 'left'] }
  };
  // puerta en la reja derecha del patio (la primera libre: el portón del medio ya es del jardín 🌳)
  if (MAPS.patio) {
    const P = MAPS.patio;
    const fila = [5, 4, 6, 3, 13, 14, 15].find(y => P.rows[y] && P.rows[y][29] === 'N' && P.rows[y][28] === '.');
    if (fila != null) {
      P.rows[fila] = P.rows[fila].slice(0, 29) + 'E' + P.rows[fila].slice(30);
      P.warps['29,' + fila] = ['pista', PX, H - 2, 'up'];
      MAPS.pista.warps[PX + ',' + (H - 1)] = ['patio', 28, fila, 'left'];
      P.hint += ' · 🏟️ una puerta de la reja derecha lleva a la PISTA DE CARRERAS';
    }
  }

  // ---------------------------------------------------------------------------------------------
  //  GEOMETRÍA DE LA PISTA (coordenadas del mapa, en píxeles)
  // ---------------------------------------------------------------------------------------------
  const CX = W * 16, CY = 432, S = 256, R_IN = 96, LANES = 8, LW = 34, R_OUT = R_IN + LANES * LW;   // R_OUT = 368 · carril de 34 px
  function camino(g, r) {                                   // contorno de estadio (rectas + curvas) a una distancia r del centro
    g.beginPath();
    g.moveTo(CX - S, CY - r); g.lineTo(CX + S, CY - r);
    g.arc(CX + S, CY, r, -Math.PI / 2, Math.PI / 2);
    g.lineTo(CX - S, CY + r);
    g.arc(CX - S, CY, r, Math.PI / 2, Math.PI * 1.5);
    g.closePath();
  }
  // punto del carril de radio r a una fracción t (0..1) de la vuelta. Parte en la META (abajo al centro) y corre hacia la
  // derecha, sube por la curva derecha, vuelve por arriba y baja por la izquierda (como en el atletismo, contra el reloj)
  function punto(r, t) {
    const L = 4 * S + 2 * Math.PI * r;
    let d = ((t % 1) + 1) % 1 * L;
    if (d < S) return { x: CX + d, y: CY + r, dx: 1 };
    d -= S;
    if (d < Math.PI * r) { const a = Math.PI / 2 - d / r; return { x: CX + S + r * Math.cos(a), y: CY + r * Math.sin(a), dx: Math.sin(a) >= 0 ? 1 : -1 }; }
    d -= Math.PI * r;
    if (d < 2 * S) return { x: CX + S - d, y: CY - r, dx: -1 };
    d -= 2 * S;
    if (d < Math.PI * r) { const a = Math.PI * 1.5 - d / r; return { x: CX - S + r * Math.cos(a), y: CY + r * Math.sin(a), dx: Math.sin(a) <= 0 ? -1 : 1 }; }
    d -= Math.PI * r;
    return { x: CX - S + d, y: CY + r, dx: 1 };
  }
  const radioCarril = i => R_IN + LW * (i + 0.5);
  // en qué carril corre cada grupo: repartidos por la pista (con 1 grupo, al centro)
  const carriles = n => n <= 1 ? [3] : n === 2 ? [2, 5] : n === 3 ? [1, 3, 5] : n === 4 ? [1, 3, 5, 7] : Array.from({ length: n }, (_, i) => Math.min(7, i));

  // ---------------------------------------------------------------------------------------------
  //  DIBUJO
  // ---------------------------------------------------------------------------------------------
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function arbol(g, x, y, s) {
    g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(x + 2, y + 14 * s, 12 * s, 4 * s, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#6b4423'; g.fillRect(x - 3 * s, y, 6 * s, 14 * s);
    g.fillStyle = '#2e8b57'; g.beginPath(); g.arc(x, y - 4 * s, 13 * s, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#3cb371'; g.beginPath(); g.arc(x - 4 * s, y - 9 * s, 8 * s, 0, Math.PI * 2); g.fill();
  }
  function estadio(g, t) {
    // pasto alrededor con franjas de corte
    camino(g, R_OUT + 14); g.fillStyle = '#e8dcc0'; g.fill();                          // borde de maicillo
    camino(g, R_OUT); g.fillStyle = '#c4553a'; g.fill();                               // pista de tartán
    g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2;
    for (let i = 0; i <= LANES; i++) { camino(g, R_IN + i * LW); g.stroke(); }          // líneas de carril
    // cancha interior con pasto a franjas
    g.save(); camino(g, R_IN); g.clip();
    for (let x = CX - S - R_IN; x < CX + S + R_IN; x += 40) { g.fillStyle = (((x - CX) / 40) | 0) % 2 ? '#4fae4a' : '#47a243'; g.fillRect(x, CY - R_IN, 40, R_IN * 2); }
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3;
    g.beginPath(); g.arc(CX, CY, 50, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(CX, CY - R_IN); g.lineTo(CX, CY + R_IN); g.stroke();
    g.restore();
    // meta a cuadros (abajo al centro) y números de carril
    const q = LW / 4;                                                                   // cuadros de la meta
    for (let i = 0; i < LANES; i++) for (let k = 0; k < 2; k++) for (let j = 0; j < 4; j++) {
      g.fillStyle = (i * 4 + j + k) % 2 ? '#111' : '#fff'; g.fillRect(CX - q + k * q, CY + R_IN + i * LW + j * q, q, q);
    }
    g.fillStyle = 'rgba(255,255,255,.85)'; g.font = 'bold 15px "Courier New", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 0; i < LANES; i++) g.fillText(String(i + 1), CX - 34, CY + R_IN + LW * (i + 0.5) + 1);
    // arco de META
    g.fillStyle = '#f5f5f5'; g.fillRect(CX - 3, CY + R_IN - 14, 6, 14); g.fillRect(CX - 3, CY + R_OUT, 6, 14);
    g.fillStyle = '#1d1440'; rr(g, CX + 12, CY + R_OUT + 2, 70, 22, 4); g.fill(); g.strokeStyle = '#ffd84a'; g.lineWidth = 2; g.stroke();
    g.fillStyle = '#ffd84a'; g.font = 'bold 11px "Press Start 2P", monospace'; g.fillText('META', CX + 47, CY + R_OUT + 14);
    // banderines en la recta de arriba
    const cols = ['#e74c3c', '#f1c40f', '#2ecc71', '#3498db', '#9b59b6'];
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.5;
    const by = CY - R_OUT - 20;
    g.beginPath(); g.moveTo(CX - S - 40, by); g.quadraticCurveTo(CX, by + 24, CX + S + 40, by); g.stroke();
    for (let i = 0; i <= 36; i++) {
      const u = i / 36, x = CX - S - 40 + u * (2 * S + 80), y = by + 12 * 4 * u * (1 - u), s = Math.sin(t / 300 + i) * 2;
      g.fillStyle = cols[i % cols.length]; g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x + 6, y); g.lineTo(x + s, y + 13); g.closePath(); g.fill();
    }
  }

  // posiciones animadas (cada animal avanza suave hacia su progreso real)
  const vista = {};          // clave → { prog, run }
  let ultimoT = 0;
  function avanzar(c, t) {
    const dt = Math.min(0.1, Math.max(0, (t - (ultimoT || t)) / 1000)); ultimoT = t;
    (c.grupos || []).forEach(gr => {
      const k = c.id + gr.id, objetivo = Math.min(1, gr.prog || 0);
      const v = vista[k] || (vista[k] = { prog: objetivo * 0.6, run: 0 });
      const dif = objetivo - v.prog;
      v.run = Math.abs(dif) > 0.002 ? 1 : Math.max(0, v.run - dt * 2);
      v.prog += Math.sign(dif) * Math.min(Math.abs(dif), Math.max(0.03, Math.abs(dif) * 1.6) * dt);
    });
  }
  function animal(g, gr, i, n, c, t, escala, panel) {
    const k = c.id + gr.id, v = vista[k] || { prog: gr.prog || 0, run: 0 };
    const lane = carriles(n)[i] != null ? carriles(n)[i] : i % LANES;
    const fin = gr.fin, prog = fin ? 1 : v.prog;
    const pt = punto(radioCarril(lane), prog);
    const corre = !fin && (v.run > 0.05 || (c.estado === 'jugando' && Math.sin(t / 900 + i) > 0.92));
    const salto = corre ? -Math.abs(Math.sin(t / 70 + i)) * 7 : fin ? -Math.abs(Math.sin(t / 160 + i)) * 10 : Math.sin(t / 500 + i) * 1.2;
    const sz = 30 * (escala || 1);
    g.save();
    g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(pt.x, pt.y + 11, 13, 4, 0, 0, Math.PI * 2); g.fill();
    if (corre) { g.fillStyle = 'rgba(255,255,255,.55)'; for (let d = 1; d <= 3; d++) { g.beginPath(); g.arc(pt.x - pt.dx * (12 + d * 8), pt.y + 9 - d * 1.5, 2.5 + (d % 2), 0, Math.PI * 2); g.fill(); } }
    g.translate(pt.x, pt.y - 4 + salto);
    if (pt.dx > 0) g.scale(-1, 1);                                     // los emojis de animales miran a la izquierda
    g.font = sz + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#000'; g.globalAlpha = 1; g.fillText(gr.emoji, 0, 0);     // (con un color transparente el emoji sale desteñido)
    g.restore();
    // cinta con el nombre (color del grupo)
    const fs = panel ? 30 : 11, nombre = gr.nombre + (c.mio === gr.id ? ' ★' : '');
    g.font = 'bold ' + fs + 'px "Courier New", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const izq = n > 1 && i % 2 === 1;                                    // nombre al lado del animal, alternando izquierda/derecha (no se tapan)
    const w = g.measureText(nombre).width + 6, h = fs * 1.5, lx = izq ? pt.x - sz * 0.55 - w / 2 : pt.x + sz * 0.55 + w / 2, ty = pt.y - 4 + salto;
    g.fillStyle = gr.color; rr(g, lx - w / 2, ty - h / 2, w, h, 3); g.fill();
    if (c.mio === gr.id) { g.strokeStyle = '#ffd84a'; g.lineWidth = 1.5; g.stroke(); }
    g.fillStyle = '#fff'; g.fillText(nombre, lx, ty + 0.5);
    if (fin && gr.puesto) { g.fillStyle = '#000'; g.font = Math.round(20 * (escala || 1)) + 'px sans-serif'; g.fillText(['🥇', '🥈', '🥉'][gr.puesto - 1] || '🏁', pt.x, pt.y - sz * 0.95 + salto); }
  }
  function tablero(g, c, t, ahoraS) {
    const x = CX - S + 8, y = CY - R_IN + 6, w = 2 * S - 16, h = 2 * R_IN - 12;
    g.fillStyle = 'rgba(20,14,46,.82)'; rr(g, x, y, w, h, 6); g.fill(); g.strokeStyle = '#f5c542'; g.lineWidth = 2; g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'middle';
    if (!c) {
      g.fillStyle = '#ffd84a'; g.font = 'bold 13px "Press Start 2P", monospace'; g.fillText('PISTA DEL COLEGIO', CX, y + 26);
      g.fillStyle = '#e6ddff'; g.font = 'bold 14px "Courier New", monospace';
      ['Aquí corren los animales de las 🏁 carreras', 'de conocimiento. Cuando tu profe active una,', '¡los verás correr por su carril!', '🦊 🐇 🐎 🦁 🐢 🐅 🐧 🐕'].forEach((l, i) => g.fillText(l, CX, y + 62 + i * 24));
      return;
    }
    g.fillStyle = '#ffd84a'; g.font = 'bold 11px "Press Start 2P", monospace';
    g.fillText('CARRERA · ' + String(c.asignatura || '').toUpperCase(), CX, y + 18);
    g.font = 'bold 16px "Courier New", monospace'; g.fillStyle = '#7dff9b';
    const resto = Math.max(0, (c.finAt || 0) - ahoraS), mm = Math.floor(Math.ceil(resto / 1000) / 60), ss = String(Math.ceil(resto / 1000) % 60).padStart(2, '0');
    g.fillText(c.estado === 'lobby' ? '⏳ Esperando la partida…' : c.estado === 'fin' ? '🏆 ¡Terminó la carrera!' : '⏱️ ' + mm + ':' + ss, CX, y + 40);
    const orden = (c.ranking || []).map(id => c.grupos.find(gg => gg.id === id)).filter(Boolean);
    const lista = (orden.length ? orden : c.grupos).slice(0, 5);
    g.textAlign = 'left'; g.font = 'bold 14px "Courier New", monospace';
    lista.forEach((gr, i) => {
      const yy = y + 64 + i * 19;
      g.fillStyle = gr.color; g.fillRect(x + 12, yy - 7, 6, 14);
      g.fillStyle = c.mio === gr.id ? '#ffd84a' : '#fff';
      g.fillText((i + 1) + '. ' + gr.emoji + ' ' + gr.nombre, x + 24, yy);
      g.textAlign = 'right'; g.fillText(gr.fin ? '✅' : Math.round((gr.prog || 0) * 100) + '%', x + w - 14, yy); g.textAlign = 'left';
    });
    if (c.grupos.length > 5) { g.fillStyle = '#cdbcff'; g.fillText('+ ' + (c.grupos.length - 5) + ' equipos más', x + 24, y + 64 + 5 * 19); }
  }
  // dibuja la pista con la carrera c (o sin carrera). En el mapa: coordenadas del mapa. En el panel: { panel: true } (con fondo y árboles)
  function dibujar(g, c, opts) {
    const t = performance.now(), o = opts || {};
    if (o.panel) {
      g.fillStyle = '#6fbf4f'; g.fillRect(0, 0, W * 32, H * 32);
      for (let x = 0; x < W * 32; x += 32) for (let y = 0; y < H * 32; y += 32) if (((x + y) / 32) % 2) { g.fillStyle = '#67b648'; g.fillRect(x, y, 32, 32); }
      [[60, 70], [W * 32 - 60, 70], [60, H * 32 - 90], [W * 32 - 60, H * 32 - 90], [40, CY], [W * 32 - 40, CY], [200, 40], [W * 32 - 200, 40], [200, H * 32 - 50], [W * 32 - 200, H * 32 - 50]].forEach(([x, y]) => arbol(g, x, y, 2));
    }
    estadio(g, t);
    if (c) {
      avanzar(c, t);
      if (o.panel) tableroMini(g, c); else tablero(g, c, t, o.ahora || Date.now());
      const n = c.grupos.length;
      // primero los que van más atrás (así los de adelante quedan encima)
      c.grupos.map((gr, i) => ({ gr, i })).sort((a, b) => (a.gr.prog || 0) - (b.gr.prog || 0)).forEach(({ gr, i }) => animal(g, gr, i, n, c, t, o.panel ? 2 : 1, o.panel));
    } else {
      tablero(g, null, t);
      const pt = punto(radioCarril(4), (t / 90000) % 1);                 // el huemul del colegio trota solo
      g.save(); g.translate(pt.x, pt.y - 4 - Math.abs(Math.sin(t / 120)) * 4); if (pt.dx > 0) g.scale(-1, 1);
      g.font = '30px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#000'; g.fillText('🦌', 0, 0); g.restore();
    }
  }
  function tableroMini(g, c) {
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = 'rgba(20,14,46,.8)'; rr(g, CX - 220, CY - 62, 440, 124, 14); g.fill();
    g.fillStyle = '#ffd84a'; g.font = 'bold 40px "Courier New", monospace';
    g.fillText(c.estado === 'lobby' ? '⏳ ¡En sus marcas!' : c.estado === 'fin' ? '🏆 ¡Terminó!' : '🏁 ¡A correr!', CX, CY - 20);
    g.fillStyle = '#fff'; g.font = 'bold 30px "Courier New", monospace';
    g.fillText((c.asignatura || '') + ' · ' + c.grupos.length + (c.grupos.length === 1 ? ' equipo' : ' equipos'), CX, CY + 30);
  }

  // ---------------------------------------------------------------------------------------------
  //  EN EL MAPA: consulta la carrera mientras estás en la pista
  // ---------------------------------------------------------------------------------------------
  let carrera = null, off = 0, consultando = false, ultima = 0;
  async function consultar() {
    if (consultando) return;
    consultando = true; ultima = Date.now();
    try {
      const r = await fetch('/api/colab/pista?userId=' + encodeURIComponent(localStorage.getItem('rpgUserId') || ''), { cache: 'no-store' });
      const d = await r.json();
      off = (d.now || Date.now()) - Date.now();
      const antes = carrera;
      carrera = d.carrera || null;
      if (cur === 'pista' && carrera && (!antes || antes.id !== carrera.id) && typeof toast === 'function')
        toast('🏟️ ' + (carrera.estado === 'jugando' ? '¡Carrera en curso!' : carrera.estado === 'lobby' ? 'Los animales esperan la partida…' : 'Resultados de la última carrera') + ' · ' + carrera.asignatura);
    } catch (e) {}
    consultando = false;
  }
  setInterval(() => {
    if (cur !== 'pista' || document.visibilityState !== 'visible') return;
    if (Date.now() - ultima > 2500) consultar();
  }, 500);
  const _ll = dibujarLlaves;
  dibujarLlaves = function () {
    _ll.apply(this, arguments);
    if (cur !== 'pista') return;
    try { dibujar(ctx, carrera, { ahora: Date.now() + off }); } catch (e) { console.error(e); }
  };

  function ir() {
    if (cur === 'pista') return;
    try { if (window.LOGROS) LOGROS.cerrarMG(); } catch (e) {}
    carrera = null; consultar();
    warp('pista', PX, H - 2, 'up');
  }

  window.PISTA = { dibujar, ir, sala: () => (carrera ? carrera.sala : null), activa: () => !!(carrera && carrera.estado !== 'fin'), W: W * 32, H: H * 32 };
})();
