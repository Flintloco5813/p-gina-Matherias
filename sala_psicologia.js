// ===== SALA DE PSICOLOGÍA · MISIONES DE BIENESTAR EMOCIONAL =====
// Se carga DESPUÉS del script principal de index.html (<script src="sala_psicologia.js"></script>, después de sala_convivencia.js).
// Usa las variables del juego: MAPS, cur, p, T, ctx, rect, uiLock, frame, me, drawHud, toast, say, isProf.
//
// Cómo funciona:
//  1. Al hablar con la psicóloga del colegio, ella explica que cuidar las emociones también se practica y aparece el botón «🧠 ¡Elegir una misión!».
//  2. Misiones: Mi termómetro de emociones (autorregulación emocional) · Todavía no me sale (tolerancia a la frustración) · Nervios antes de una prueba.
//  3. Cada misión tiene ACTOS: se cuenta una situación (con globos sobre la psicóloga y el panel) y el estudiante elige qué hacer.
//     Si elige bien suma 1 📝 (el servidor paga una sola vez por acto). Si elige mal, ve por qué y lo intenta de nuevo.
//  4. Al terminar se muestra un resumen con las "herramientas" que aprendió.
// Los textos de los actos y las respuestas correctas viven en el servidor (psicologia.js, el de la carpeta del servidor).
(function () {
  const ROOM = 'psicologia';
  const psico = MAPS[ROOM] && MAPS[ROOM].npcs && MAPS[ROOM].npcs[0];
  if (!psico) return;
  const NOMBRE = psico.name;
  const HOME = { x: psico.x, y: psico.y };      // su lugar de siempre; durante las misiones se sube a la zona visible (el panel tapa la parte de abajo del mapa)
  const ARRIBA = { x: 11, y: 2 };
  const ponerPsico = (pos, dir) => { psico.x = pos.x; psico.y = pos.y; psico.px = pos.x * T; psico.py = pos.y * T; psico.dir = dir; psico.mv = false; };

  Object.assign(psico, {
    go: true, btn: '🧠 ¡Elegir una misión!', onGo: () => menu(),
    lines: [
      '¡Hola! Soy la psicóloga del colegio. Me alegra que hayas venido. 🌿',
      'Este es un espacio tranquilo para conversar y sentirte escuchada o escuchado.',
      'Así como entrenamos el cuerpo, también podemos entrenar las emociones: reconocer lo que sentimos, calmarnos, tolerar cuando algo no sale y pedir ayuda cuando la necesitamos. 💚',
      'Todas las emociones son normales: la rabia, la pena, el miedo y la frustración también. Lo importante es qué hacemos con ellas.',
      'Si sientes que algo te pesa mucho, no estás solo/a: puedes acercarte a conversar conmigo o con un adulto de confianza. 💚',
      'Tengo cinco misiones para ti: Mi termómetro de emociones, Todavía no me sale, Nervios antes de una prueba, Me quiero y me cuido, y Pedir ayuda y dar apoyo. ¡Tú eliges con cuál empezar!',
      'Cada decisión correcta te da 1 📝 anotación positiva. Si te equivocas, te explico por qué y puedes volver a intentarlo.',
      '⏱️ Las anotaciones 📝 de mis misiones se renuevan cada 5 minutos: si ya ganaste una, vuelve en 5 minutos y puedes ganarla otra vez. ¿Listo/a?'
    ]
  });
  const POR_NOMBRE = { 'Psicóloga': psico };

  // ---------------------------------------------------------------------------------------------
  //  LA SALA: acogedora y tranquila (colores suaves, sofás, una cama, una televisión, plantas y luz cálida)
  //  Los muebles se declaran en esta lista; el mapa (qué casillas bloquean el paso) se arma solo a partir de ella.
  //  Todos los muebles bloquean con la casilla 'A' (que no tiene dibujo propio en index.html); aquí se dibujan.
  // ---------------------------------------------------------------------------------------------
  const MUEBLES = [
    { t: 'libro',  x: 1,  y: 1, w: 2, h: 1 },                    // librero con cuentos y libros de emociones
    { t: 'planta', x: 4,  y: 1, w: 1, h: 1, v: 0 },
    { t: 'pecera', x: 5,  y: 1, w: 2, h: 1 },                    // pecera con peces que se mueven
    { t: 'tv',     x: 10, y: 1, w: 3, h: 1 },                    // televisión en la pared sobre un mueble bajo
    { t: 'puf',    x: 2,  y: 3, w: 1, h: 1, c: '#f6c3a8' },
    { t: 'lampara', x: 4, y: 3, w: 1, h: 1 },
    { t: 'mesita', x: 11, y: 3, w: 1, h: 1, v: 'flores' },
    { t: 'puf',    x: 9,  y: 3, w: 1, h: 1, c: '#c9b8e8' },
    { t: 'sofa',   x: 10, y: 4, w: 3, h: 1, c: '#9fc9b8' },      // sofá frente a la tele
    { t: 'lampara', x: 13, y: 5, w: 1, h: 1 },
    { t: 'cama',   x: 1,  y: 5, w: 2, h: 3 },
    { t: 'velador', x: 3, y: 5, w: 1, h: 1 },
    { t: 'sillon', x: 5,  y: 6, w: 1, h: 1, d: 'right', c: '#f2b5c4' },
    { t: 'sillon', x: 9,  y: 6, w: 1, h: 1, d: 'left',  c: '#f8d98a' },
    { t: 'planta', x: 13, y: 6, w: 1, h: 1, v: 1 },
    { t: 'puf',    x: 3,  y: 8, w: 1, h: 1, c: '#8fd3c8' },
    { t: 'mesita', x: 10, y: 8, w: 1, h: 1, v: 'taza' },
    { t: 'sofa',   x: 11, y: 8, w: 3, h: 1, c: '#c9b8e8' },      // rincón de lectura
    { t: 'planta', x: 1,  y: 9, w: 1, h: 1, v: 1 },
    { t: 'puf',    x: 5,  y: 9, w: 1, h: 1, c: '#f8e3a3' },
    // espacios nuevos de los lados (sala de 23): x negativo = izquierda de la medida antigua, 15-17 = derecha
    { t: 'libro',  x: -3, y: 1, w: 2, h: 1 },
    { t: 'planta', x: -1, y: 1, w: 1, h: 1, v: 1 },
    { t: 'puf',    x: -2, y: 3, w: 1, h: 1, c: '#f8e3a3' },
    { t: 'sillon', x: -3, y: 5, w: 1, h: 1, d: 'right', c: '#9fc9b8' },
    { t: 'mesita', x: -2, y: 5, w: 1, h: 1, v: 'flores' },
    { t: 'lampara', x: -3, y: 7, w: 1, h: 1 },
    { t: 'planta', x: -3, y: 9, w: 1, h: 1, v: 0 },
    { t: 'libro',  x: 15, y: 1, w: 2, h: 1 },
    { t: 'planta', x: 17, y: 1, w: 1, h: 1, v: 0 },
    { t: 'puf',    x: 16, y: 3, w: 1, h: 1, c: '#f6c3a8' },
    { t: 'sillon', x: 17, y: 5, w: 1, h: 1, d: 'left', c: '#f2b5c4' },
    { t: 'mesita', x: 16, y: 5, w: 1, h: 1, v: 'taza' },
    { t: 'lampara', x: 17, y: 7, w: 1, h: 1 },
    { t: 'planta', x: 17, y: 9, w: 1, h: 1, v: 1 }
  ];
  // La sala mide 23 × 11: los muebles están en la medida antigua (15) y se corren O casillas al centro (en el mapa y
  // al dibujarlos, con un translate); en las cuatro esquinas nuevas van plantas.
  const O = 4, ANCHO = 23, EXTRA = [];   // (las esquinas nuevas ya tienen muebles en MUEBLES)
  window.SALA_PSICO = { MUEBLES, O, VENTANAS: [2, 11] };   // 🧊 lo usa el 3D (hall3d.js) para armar los muebles como objetos
  const filas = Array.from({ length: 11 }, (_, y) => Array.from({ length: ANCHO }, (_, x) => (y === 0 || y === 10 || x === 0 || x === ANCHO - 1) ? '#' : '.'));
  filas[10][7 + O] = 'E';
  MUEBLES.forEach(m => { for (let dy = 0; dy < m.h; dy++) for (let dx = 0; dx < m.w; dx++) filas[m.y + dy][m.x + O + dx] = 'A'; });
  EXTRA.forEach(([x, y]) => { filas[y][x] = 'A'; });
  Object.assign(MAPS[ROOM], {
    rows: filas.map(r => r.join('')), fl: ['#f6ecdb', '#f0e3cd'], wall: '#9dbfae', trim: '#7fa593',
    hint: 'Espacio de bienestar 🌿 · siéntate a descansar en los sofás, mira la tele 📺 o la pecera 🐠 · habla con la psicóloga y pulsa Espacio · salida abajo'
  });

  const rr = (x, y, w, h, r, fill, stroke) => {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke(); }
  };
  const elipse = (cx, cy, rx, ry, fill) => { ctx.fillStyle = fill; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); };
  const luz = (cx, cy, r, a) => {          // halo cálido de una lámpara
    const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, r);
    g.addColorStop(0, 'rgba(255,226,150,' + a + ')'); g.addColorStop(1, 'rgba(255,226,150,0)');
    ctx.fillStyle = g; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  };

  function ventana(x) {
    const X = x * T, w = 2 * T;
    rr(X + 2, 3, w - 4, T - 9, 4, '#ffffff');
    const g = ctx.createLinearGradient(0, 5, 0, T - 8); g.addColorStop(0, '#9fd6f2'); g.addColorStop(1, '#dff3fb');
    ctx.fillStyle = g; ctx.fillRect(X + 6, 6, w - 12, T - 15);
    ctx.save(); ctx.beginPath(); ctx.rect(X + 6, 6, w - 12, T - 15); ctx.clip();
    const nx = X + 6 + ((frame / 14 + x * 17) % (w + 20)) - 10;
    elipse(nx, 14, 9, 4, 'rgba(255,255,255,.95)'); elipse(nx + 7, 12, 6, 4, 'rgba(255,255,255,.95)');
    ctx.restore();
    rect(X + w / 2 - 1, 6, 2, T - 15, '#ffffff');                                         // marco central
    rr(X + 3, 4, 7, T - 12, 3, '#f7c6d4'); rr(X + w - 10, 4, 7, T - 12, 3, '#f7c6d4');   // cortinas rosadas
    rect(X, T - 8, w, 3, '#fdf6e3');                                                       // repisa
  }
  function rayos(x) {                       // luz del sol que entra por la ventana (suave, respira)
    const a = 0.10 + 0.03 * Math.sin(frame / 40);
    ctx.fillStyle = 'rgba(255,240,190,' + a.toFixed(3) + ')';
    ctx.beginPath();
    ctx.moveTo(x * T + 6, T - 4); ctx.lineTo((x + 2) * T - 6, T - 4); ctx.lineTo((x + 2) * T + 36, 5.4 * T); ctx.lineTo(x * T - 14, 5.4 * T);
    ctx.closePath(); ctx.fill();
  }
  function letrero() {
    const cx = 7.5 * T;
    rr(cx - 62, 5, 124, 19, 6, '#fdf6e3', '#7fa593');
    ctx.save(); ctx.textAlign = 'center'; ctx.fillStyle = '#4f7a68'; ctx.font = 'bold 9px Courier New';
    ctx.fillText('ESPACIO DE BIENESTAR', cx, 18); ctx.restore();
    elipse(cx - 70, 14, 5, 2.5, '#7fb08f'); elipse(cx + 70, 14, 5, 2.5, '#7fb08f');
  }
  function alfombra() {
    const cx = 7.5 * T, cy = 6.5 * T;
    elipse(cx, cy, 3.1 * T, 2.55 * T, '#d9cdef');
    elipse(cx, cy, 2.75 * T, 2.2 * T, '#e9e1f7');
    ctx.strokeStyle = '#c3b3e6'; ctx.lineWidth = 2; ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.ellipse(cx, cy, 2.45 * T, 1.9 * T, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    [[-1.4, -0.7], [1.5, -0.8], [-1.5, 0.9], [1.4, 0.9]].forEach(([dx, dy]) => elipse(cx + dx * T, cy + dy * T, 4, 4, '#f4bfd0'));   // florecitas
  }

  const DIB = {
    libro(m) {
      const X = m.x * T, Y = m.y * T - 8, W = m.w * T;
      rr(X + 1, Y, W - 2, T + 7, 3, '#b98e68'); rect(X + 4, Y + 4, W - 8, 13, '#8d6a4a'); rect(X + 4, Y + 20, W - 8, 13, '#8d6a4a');
      const col = ['#f2b5c4', '#9fc9b8', '#f8d98a', '#9fc3e8', '#c9b8e8', '#f6c3a8'];
      for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) rect(X + 6 + i * 8, Y + 6 + r * 16 + (i % 3), 6, 10 - (i % 3), col[(i + r * 2) % col.length]);
    },
    planta(m) {
      const X = m.x * T, Y = m.y * T;
      ['#7fb08f', '#5e9c78', '#8cc29f'].forEach((c, i) => elipse(X + 16 + (i - 1) * 7, Y + 11 - (i === 1 ? 4 : 0), 6, 11, c));
      rr(X + 9, Y + 18, 14, 12, 3, '#e0a483'); rect(X + 9, Y + 18, 14, 3, '#c98a69');
    },
    pecera(m) {
      const X = m.x * T, Y = m.y * T, W = m.w * T;
      rr(X + 3, Y + 20, W - 6, 11, 3, '#b98e68');
      rr(X + 4, Y - 2, W - 8, 24, 4, '#a8e0f0'); rect(X + 6, Y + 14, W - 12, 6, '#f0dcab');
      ctx.strokeStyle = '#6fbf9a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X + 12, Y + 14); ctx.lineTo(X + 12 + Math.sin(frame / 15) * 2, Y + 4); ctx.moveTo(X + W - 14, Y + 14); ctx.lineTo(X + W - 14 + Math.sin(frame / 15 + 1) * 2, Y + 6); ctx.stroke();
      [['#f59e6b', 0, 6], ['#f8d85c', 2, 11], ['#f48fb1', 4, 4]].forEach(([c, o, yy], i) => {
        const fx = X + 10 + ((frame * (0.35 + i * 0.12) + o * 20) % (W - 26));
        elipse(fx, Y + yy + 2 * Math.sin(frame / 18 + i), 4, 2.6, c); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(fx - 3, Y + yy + 2 * Math.sin(frame / 18 + i)); ctx.lineTo(fx - 7, Y + yy - 2); ctx.lineTo(fx - 7, Y + yy + 4); ctx.fill();
      });
      for (let i = 0; i < 2; i++) { const by = Y + 16 - ((frame / 3 + i * 14) % 14); elipse(X + 24 + i * 16, by, 1.5, 1.5, 'rgba(255,255,255,.8)'); }
      rr(X + 4, Y - 2, W - 8, 24, 4, null, '#ffffff');
    },
    tv(m) {
      const X = m.x * T, Y = m.y * T, W = m.w * T;
      rr(X + 2, Y + 14, W - 4, 17, 3, '#c9a27a'); rect(X + W / 2 - 1, Y + 16, 2, 13, '#a98458');
      rr(X + 6, Y + 18, 8, 8, 2, '#a98458'); rr(X + W - 14, Y + 18, 8, 8, 2, '#a98458');
      rr(X + 14, Y - 14, W - 28, 28, 3, '#2c2f36');                                        // televisión (pegada a la pared)
      const sx = X + 17, sy = Y - 11, sw = W - 34, sh = 22;
      const g = ctx.createLinearGradient(0, sy, 0, sy + sh); g.addColorStop(0, '#2b3a67'); g.addColorStop(1, '#7a8fd0');
      ctx.fillStyle = g; ctx.fillRect(sx, sy, sw, sh);
      elipse(sx + sw - 12, sy + 6, 4, 4, '#fff3c4');                                        // luna
      for (let i = 0; i < 4; i++) if ((frame >> 5) % 4 !== i) rect(sx + 6 + i * 11, sy + 3 + (i % 2) * 4, 1, 1, '#fff');   // estrellas que titilan
      ctx.fillStyle = '#4e6bb0'; ctx.beginPath(); ctx.moveTo(sx, sy + sh);
      for (let i = 0; i <= sw; i += 2) ctx.lineTo(sx + i, sy + sh - 6 + Math.sin((i + frame * 0.8) / 7) * 2);   // olas tranquilas
      ctx.lineTo(sx + sw, sy + sh); ctx.fill();
      rect(X + W / 2 - 1, Y + 14, 2, 1, '#555');
    },
    puf(m) {
      const X = m.x * T, Y = m.y * T;
      elipse(X + 16, Y + 26, 12, 3, 'rgba(0,0,0,.10)'); elipse(X + 16, Y + 18, 13, 11, m.c); elipse(X + 12, Y + 14, 6, 4, 'rgba(255,255,255,.35)');
    },
    lampara(m) {
      const X = m.x * T, Y = m.y * T;
      rect(X + 15, Y + 11, 2, 18, '#8d6a4a'); elipse(X + 16, Y + 29, 7, 2, '#8d6a4a');
      ctx.fillStyle = '#f8e3a3'; ctx.beginPath(); ctx.moveTo(X + 8, Y + 11); ctx.lineTo(X + 24, Y + 11); ctx.lineTo(X + 20, Y + 2); ctx.lineTo(X + 12, Y + 2); ctx.fill();
    },
    mesita(m) {
      const X = m.x * T, Y = m.y * T;
      elipse(X + 16, Y + 27, 11, 3, 'rgba(0,0,0,.10)'); elipse(X + 16, Y + 18, 12, 9, '#c9a27a'); elipse(X + 16, Y + 16, 12, 8, '#e3c39c');
      if (m.v === 'flores') { rr(X + 13, Y + 14, 6, 6, 2, '#ffffff'); elipse(X + 14, Y + 11, 3, 3, '#f4a6b8'); elipse(X + 19, Y + 10, 3, 3, '#f8d85c'); }
      else { rr(X + 12, Y + 13, 7, 6, 2, '#ffffff'); rect(X + 19, Y + 14, 2, 3, '#ffffff'); rect(X + 13, Y + 14, 5, 1, '#c98a69'); }
    },
    sofa(m) {
      const X = m.x * T, Y = m.y * T, W = m.w * T;
      rect(X + 3, Y + T - 2, W - 6, 3, 'rgba(0,0,0,.10)');
      rr(X + 2, Y + 6, W - 4, T - 6, 7, m.c);
      rr(X + 9, Y + 9, W - 18, T - 20, 5, 'rgba(255,255,255,.38)');
      for (let i = 1; i < m.w; i++) rect(X + i * T - 1, Y + 10, 2, T - 22, 'rgba(0,0,0,.10)');
      rr(X + 1, Y + 13, 9, T - 12, 5, m.c, 'rgba(0,0,0,.12)'); rr(X + W - 10, Y + 13, 9, T - 12, 5, m.c, 'rgba(0,0,0,.12)');
      rr(X + 2, Y + T - 12, W - 4, 11, 5, m.c, 'rgba(0,0,0,.12)');
      elipse(X + 17, Y + 14, 5, 4, '#ffe9a8'); elipse(X + W - 17, Y + 14, 5, 4, '#f7c6d4');    // cojines
    },
    sillon(m) {
      const X = m.x * T, Y = m.y * T, dr = m.d === 'right';
      elipse(X + 16, Y + 28, 12, 3, 'rgba(0,0,0,.10)');
      rr(X + 4, Y + 6, 24, 22, 7, m.c); rr(X + 8, Y + 10, 16, 14, 5, 'rgba(255,255,255,.38)');
      rr(dr ? X + 2 : X + 22, Y + 6, 8, 22, 5, m.c, 'rgba(0,0,0,.12)');        // respaldo hacia el lado contrario a la mirada
      rr(X + 6, Y + 3, 20, 6, 4, m.c, 'rgba(0,0,0,.12)');
    },
    cama(m) {
      const X = m.x * T, Y = m.y * T, W = m.w * T, H = m.h * T;
      rr(X + 1, Y + 1, W - 2, H - 2, 6, '#a9825c'); rect(X + 1, Y + 1, W - 2, 10, '#8d6a4a');
      rr(X + 5, Y + 9, W - 10, H - 14, 5, '#fbf7ef');
      rr(X + 8, Y + 12, 22, 15, 6, '#ffffff', 'rgba(0,0,0,.10)'); rr(X + W - 30, Y + 12, 22, 15, 6, '#ffffff', 'rgba(0,0,0,.10)');
      rr(X + 5, Y + 34, W - 10, H - 39, 6, '#b9a7e3'); rect(X + 5, Y + 34, W - 10, 8, '#d9ccf5');
      for (let i = 0; i < 5; i++) elipse(X + 14 + i * 9, Y + 58 + (i % 2) * 14, 2, 2, '#e9e1f7');
      elipse(X + W - 18, Y + 46, 5, 5, '#c98a69'); elipse(X + W - 21, Y + 42, 2, 2, '#c98a69'); elipse(X + W - 15, Y + 42, 2, 2, '#c98a69');   // osito de peluche
    },
    velador(m) {
      const X = m.x * T, Y = m.y * T;
      rr(X + 4, Y + 12, 24, 17, 3, '#c9a27a'); rect(X + 6, Y + 19, 20, 2, '#a98458');
      rect(X + 15, Y + 6, 2, 7, '#8d6a4a'); ctx.fillStyle = '#f8e3a3'; ctx.beginPath(); ctx.moveTo(X + 9, Y + 8); ctx.lineTo(X + 23, Y + 8); ctx.lineTo(X + 20, Y + 0); ctx.lineTo(X + 12, Y + 0); ctx.fill();
    }
  };
  const LUCES = [[3.5, 5.3], [4.5, 3.4], [13.5, 5.4]];
  window.PSICO_MISIONES_SALA = true;

  const S = { activo: false, run: 0, bub: null, emotes: {}, actos: [], total: 0, i: 0, ganadasRun: 0, primera: 0, intentosActo: 0, ganadasTotal: null, mid: null, mision: null, atajos: null };
  const pausa = ms => new Promise(r => setTimeout(r, ms));

  const css = document.createElement('style');
  css.textContent = `
  body.psSim #hud{display:none!important}   /* durante la simulación se oculta el marcador para que el mapa quede más arriba */
  #psPanel{position:fixed;left:50%;bottom:0;transform:translateX(-50%);width:min(780px,100%);max-height:46vh;overflow-y:auto;z-index:26;display:none;
    background:#13302b;color:#fff;border:4px solid #f4d35e;border-bottom:0;border-radius:14px 14px 0 0;padding:10px 12px 14px;font:14px/1.4 "Courier New",monospace;
    box-shadow:0 -6px 20px #0008;touch-action:manipulation}
  #psPanel .psHead{display:flex;align-items:center;gap:8px;position:sticky;top:-10px;z-index:2;margin:-10px -12px 6px;padding:10px 12px 6px;background:#13302b}   /* el título y el contador quedan siempre a la vista */
  #psPanel .psTitle{flex:1;font-weight:bold;color:#f4d35e;font-size:15px}
  #psPanel .psPts{background:#2ecc71;color:#10311b;border-radius:12px;padding:2px 9px;font-weight:bold;font-size:13px}
  #psPanel .psPts:empty{display:none}
  #psPanel .psX{font:inherit;font-size:12px;padding:4px 8px;border:2px solid #fff;border-radius:8px;background:#7b241c;color:#fff;cursor:pointer}
  #psPanel .psLines{background:#1d4038;border-radius:10px;padding:8px 10px;min-height:44px}
  #psPanel .psLine{margin:3px 0;animation:psIn .35s}
  #psPanel .psLine b{color:#ffd166}
  #psPanel .psNarr{color:#bfeadb;font-style:italic}
  #psPanel .psQ{margin:10px 0 4px;font-weight:bold;color:#fff;font-size:15px}
  #psPanel .psOpt{display:block;width:100%;text-align:left;margin:6px 0;padding:10px 12px;font:inherit;font-size:14px;line-height:1.35;border:3px solid #fff;border-radius:10px;background:#2a5a50;color:#fff;cursor:pointer;box-shadow:0 3px #0007}
  #psPanel .psOpt:hover:not(:disabled){background:#37756a}
  #psPanel .psOpt:disabled{cursor:default}
  #psPanel .psOpt .let{display:inline-block;min-width:22px;height:22px;line-height:22px;text-align:center;border-radius:50%;background:#f4d35e;color:#222;font-weight:bold;margin-right:8px}
  #psPanel .psOpt.ok{background:#1e8449;border-color:#2ecc71}
  #psPanel .psOpt.no{background:#5a1f1a;border-color:#e74c3c;opacity:.75}
  #psPanel .psFb{margin:8px 0 4px;padding:8px 10px;border-radius:10px;font-size:14px}
  #psPanel .psFb.ok{background:#14532d;border:2px solid #2ecc71}
  #psPanel .psFb.no{background:#4a1a16;border:2px solid #e74c3c}
  #psPanel .psBtn{display:inline-block;margin:8px 6px 0 0;padding:10px 16px;font:inherit;font-size:14px;font-weight:bold;border:3px solid #fff;border-radius:10px;background:#2ecc71;color:#10311b;cursor:pointer;box-shadow:0 3px #0007}
  #psPanel .psBtn.sec{background:#34495e;color:#fff}
  #psPanel .psFin h3{margin:6px 0;color:#f4d35e}
  #psPanel .psFin ol{margin:6px 0 4px 20px;padding:0}
  #psPanel .psCard{background:#24403a;border:3px solid #4fb89a;border-radius:12px;padding:10px 12px;margin:8px 0}
  #psPanel .psCard h4{margin:0 0 4px;color:#ffd166;font-size:15px}
  #psPanel .psCard p{margin:0 0 4px;color:#e3f8f0}
  #psPanel .psCard small{color:#9be7a8}
  @keyframes psIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
  @media (max-width:600px){#psPanel{font-size:13px;max-height:50vh}#psPanel .psOpt{font-size:13px;padding:9px 10px}}
  /* celular horizontal: el mapa queda a la izquierda y el panel de la simulación ocupa el costado derecho (sin tapar el mapa) */
  @media (orientation:landscape) and (pointer:coarse) and (max-height:600px){
    body.psSim #ctl{display:none!important}
    body.psSim #wrap{grid-template-columns:auto 1fr}
    body.psSim #game{grid-column:1;justify-self:start}
    #psPanel{left:auto;right:0;top:0;bottom:0;transform:none;width:calc(100vw - (var(--alto,100dvh) - 8px)*15/11 - 18px);max-height:none;border:4px solid #f4d35e;border-right:0;border-radius:14px 0 0 14px;font-size:12px}
    #psPanel .psOpt{font-size:12px;padding:8px 9px;margin:5px 0}
    #psPanel .psQ{font-size:13px}
  }`;
  document.head.appendChild(css);
  const panel = document.createElement('div');
  panel.id = 'psPanel';
  panel.innerHTML = '<div class="psHead"><span class="psTitle" id="psTitle"></span><span class="psPts" id="psPts"></span><button class="psX" id="psX">✖ Salir</button></div>' +
    '<div class="psLines" id="psLines"></div><div id="psBody"></div>';
  document.body.appendChild(panel);
  const $ = id => document.getElementById(id);
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
  const lineas = $('psLines'), body = $('psBody');
  const scrollAbajo = () => { panel.scrollTop = panel.scrollHeight; };
  const userId = () => (isProf() ? null : (localStorage.getItem('rpgUserId') || null));
  const api = async (url, opts) => {
    const r = await fetch(url, opts); const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || 'No pude conectar con el servidor. Intenta de nuevo.');
    return d;
  };
  const addLine = (quien, texto, narr) => {
    const d = el('div', 'psLine' + (narr ? ' psNarr' : ''));
    if (quien) d.appendChild(el('b', null, quien + ': '));
    d.appendChild(document.createTextNode(texto));
    lineas.appendChild(d); scrollAbajo();
  };
  const actualizaPts = () => { $('psPts').textContent = isProf() ? 'práctica' : ('📝 +' + S.ganadasRun); };

  // Menú de misiones (se abre desde el botón de la psicóloga)
  async function menu() {
    if (S.activo) return;
    S.activo = true; S.run++; S.bub = null; S.emotes = {}; S.atajos = null;
    uiLock = true; document.body.classList.add('psSim');
    ponerPsico(ARRIBA, 'down');
    panel.style.display = 'block'; lineas.innerHTML = ''; body.innerHTML = '';
    $('psTitle').textContent = '🧠 Elige una misión'; $('psPts').textContent = '';
    let ms;
    try { ms = (await api('/api/psicologia/misiones?userId=' + encodeURIComponent(userId() || ''))).misiones; }
    catch (e) {
      addLine(null, '⚠️ ' + e.message, true);
      const b = el('button', 'psBtn sec', 'Cerrar'); b.onclick = () => cerrar(false); body.appendChild(b);
      return;
    }
    S.emotes = { 'Psicóloga': '😊' };
    addLine('Psicóloga', 'Elige la misión que quieres practicar. ¡Cada decisión correcta te da 1 📝! ⏱️ Las 📝 se renuevan cada 5 minutos.');
    const botones = [];
    ms.forEach((m, k) => {
      const c = el('div', 'psCard');
      c.appendChild(el('h4', null, m.icono + ' ' + m.titulo));
      c.appendChild(el('p', null, m.descripcion));
      if (m.ganadas !== null && m.ganadas !== undefined && !isProf()) c.appendChild(el('small', null, '📝 Llevas ' + m.ganadas + ' de ' + m.total + ' anotaciones en esta misión (se renuevan cada 5 minutos)'));
      const go = el('button', 'psBtn', '▶ Empezar misión ' + (k + 1)); go.onclick = () => empezar(m.id);
      c.appendChild(document.createElement('br')); c.appendChild(go);
      body.appendChild(c); botones.push(go);
    });
    S.atajos = (k) => { const b = botones[k]; if (b) b.click(); };
  }

  async function empezar(id) {
    S.run++; S.i = 0; S.ganadasRun = 0; S.primera = 0; S.emotes = {}; S.bub = null; S.mid = id; S.atajos = null;
    const mi = S.run;
    lineas.innerHTML = ''; body.innerHTML = '';
    let g;
    try { g = await api('/api/psicologia/guion?mision=' + encodeURIComponent(id)); }
    catch (e) {
      addLine(null, '⚠️ ' + e.message, true);
      const b = el('button', 'psBtn sec', 'Cerrar'); b.onclick = () => cerrar(false); body.appendChild(b);
      return;
    }
    S.actos = g.actos; S.total = g.total; S.mision = g;
    $('psTitle').textContent = g.icono + ' ' + g.titulo; actualizaPts();
    addLine(null, 'La psicóloga te invita a sentarte en el sillón y te cuenta la primera situación. 🛋️', true);
    await pausa(1100);
    if (mi === S.run) acto(0);
  }

  async function acto(i) {
    const mi = S.run, a = S.actos[i];
    S.i = i; S.intentosActo = 0; S.emotes = {};
    lineas.innerHTML = ''; body.innerHTML = '';
    $('psTitle').textContent = '🧠 Acto ' + (i + 1) + ' de ' + S.total + ' · ' + a.titulo;
    let saltar = false;
    const bSaltar = el('button', 'psBtn sec', '⏩ Saltar'); bSaltar.onclick = () => { saltar = true; };
    body.appendChild(bSaltar);
    Object.keys(a.emotes || {}).forEach(k => { S.emotes[k] = a.emotes[k]; });
    for (const l of a.escena) {
      if (mi !== S.run) return;
      const n = POR_NOMBRE[l.quien];
      const ms = Math.max(1500, 1000 + l.texto.length * 42);
      if (n && l.quien) S.bub = { n, texto: l.texto, hasta: performance.now() + ms };
      addLine(l.quien, l.texto, !l.quien);
      const t0 = performance.now();
      while (!saltar && performance.now() - t0 < ms && mi === S.run) await pausa(60);
      if (saltar) await pausa(180);
    }
    if (mi !== S.run) return;
    S.bub = null;
    body.innerHTML = '';
    body.appendChild(el('div', 'psQ', '❓ ' + a.pregunta));
    const ops = a.opciones.slice().sort(() => Math.random() - 0.5);       // el orden cambia cada vez
    const cont = el('div'); body.appendChild(cont);
    const fb = el('div'); body.appendChild(fb);
    const botones = [];
    ops.forEach((o, k) => {
      const b = el('button', 'psOpt'); b.dataset.id = o.id;
      b.appendChild(el('span', 'let', String.fromCharCode(65 + k))); b.appendChild(document.createTextNode(o.texto));
      b.onclick = () => elegir(a, o, b, botones, fb);
      cont.appendChild(b); botones.push(b);
    });
    S.atajos = (k) => { const b = botones[k]; if (b && !b.disabled) b.click(); };
    scrollAbajo();
  }

  async function elegir(a, o, boton, botones, fb) {
    botones.forEach(b => { b.disabled = true; });
    S.intentosActo++;
    let d;
    try {
      d = await api('/api/psicologia/responder', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: userId(), acto: a.id, opcion: o.id }) });
    } catch (e) {
      fb.className = 'psFb no'; fb.textContent = '⚠️ ' + e.message;
      botones.forEach(b => { if (!b.classList.contains('no')) b.disabled = false; });
      return;
    }
    fb.innerHTML = '';
    if (!d.correcta) {
      boton.classList.add('no');
      fb.className = 'psFb no'; fb.textContent = '❌ ' + d.feedback + ' Piénsalo otra vez y elige otra alternativa.';
      botones.forEach(b => { if (!b.classList.contains('no')) b.disabled = false; });
      scrollAbajo();
      return;
    }
    boton.classList.add('ok');
    fb.className = 'psFb ok';
    let premio = '';
    if (d.reward) { S.ganadasRun += d.reward; premio = ' 🎉 ¡+1 📝 anotación positiva!'; if (d.player) { me = d.player; drawHud(); } toast('📝 +1 anotación positiva'); }
    else if (d.yaGanada) premio = ' (Esta 📝 ya la ganaste hace poco. Se renueva cada 5 minutos: vuelve en ' + Math.max(1, Math.ceil((d.renewIn || 0) / 60)) + ' min para ganarla otra vez. ¡Sigue practicando!)';
    if (S.intentosActo === 1) S.primera++;
    fb.textContent = '✅ ' + d.feedback + premio;
    actualizaPts();
    if (d.ganadas !== null && d.ganadas !== undefined) S.ganadasTotal = d.ganadas;
    S.emotes = { 'Psicóloga': '😊' };
    body.appendChild(el('div', 'psLine psNarr', d.resultado || ''));
    const sig = el('button', 'psBtn', (S.i + 1 < S.total) ? 'Continuar ▶' : 'Terminar la misión ▶');
    sig.onclick = () => { S.atajos = null; (S.i + 1 < S.total) ? acto(S.i + 1) : final(); };
    body.appendChild(sig);
    S.atajos = (k, sig2) => { if (sig2) sig.click(); };
    scrollAbajo();
  }

  function final() {
    lineas.innerHTML = ''; body.innerHTML = '';
    $('psTitle').textContent = '🏅 ¡Misión terminada!';
    S.emotes = { 'Psicóloga': '💚' };
    addLine(null, 'La psicóloga sonríe y te felicita por cuidar tus emociones. 💚', true);
    const f = el('div', 'psFin');
    const prem = isProf() ? 'Modo práctica (los profesores no ganan anotaciones).' :
      ('Acertaste ' + S.primera + ' de ' + S.total + ' a la primera. Ganaste ' + S.ganadasRun + ' 📝 nueva' + (S.ganadasRun === 1 ? '' : 's') +
       (S.ganadasTotal !== null ? ' (en total llevas ' + S.ganadasTotal + ' de ' + S.total + ' en esta misión).' : '.') + ' ⏱️ Las 📝 se renuevan cada 5 minutos: vuelve a jugar para ganar más.');
    f.appendChild(el('h3', null, '¡Muy bien, ' + (isProf() ? 'profe' : 'compañero/a') + '! 🎉'));
    f.appendChild(el('div', null, prem));
    f.appendChild(el('h3', null, '🧰 Mis herramientas'));
    const ol = document.createElement('ol');
    (S.mision.reglas || []).forEach(t => ol.appendChild(el('li', null, t)));
    f.appendChild(ol);
    body.appendChild(f);
    const fin = el('button', 'psBtn', '✔ Terminar'); fin.onclick = () => cerrar(true);
    const otra = el('button', 'psBtn sec', '🔁 Repetir esta misión'); otra.onclick = () => { const id = S.mid; S.run++; empezar(id); };
    const otraM = el('button', 'psBtn sec', '🧠 Elegir otra misión'); otraM.onclick = () => { S.run++; S.activo = false; menu(); };
    body.appendChild(fin); body.appendChild(otra); body.appendChild(otraM);
    S.atajos = (k, sig2) => { if (sig2) fin.click(); };
    scrollAbajo();
  }

  function cerrar(conDespedida) {
    const eraPractica = isProf();
    S.run++; S.bub = null; S.emotes = {}; S.atajos = null; S.mision = null; S.activo = false;
    panel.style.display = 'none'; uiLock = false; document.body.classList.remove('psSim');
    ponerPsico(HOME, 'down');
    if (conDespedida) setTimeout(() => say(NOMBRE, [
      '¡Buen trabajo! Lo que practicaste hoy se puede usar todos los días: notar lo que sientes, respirar, pensar y pedir ayuda. 🌿',
      eraPractica ? 'Gracias por probar las misiones, profe. ¡Los estudiantes ganan 1 📝 por cada decisión correcta!' : 'Cuando quieras, vuelve a practicar. Y recuerda: si algo te pesa, puedes venir a conversar conmigo. 💚'
    ]), 250);
  }
  $('psX').onclick = () => { if (S.activo) cerrar(false); };
  addEventListener('keydown', e => {
    if (!S.activo || panel.style.display === 'none') return;
    if (e.key === '1' || e.key === '2' || e.key === '3' || e.key === '4') { if (S.atajos) S.atajos(Number(e.key) - 1, false); e.preventDefault(); }
    else if ((e.key === 'Enter' || e.key === ' ') && S.atajos) { S.atajos(-1, true); e.preventDefault(); }
    else if (e.key === 'Escape') cerrar(false);
  });

  // globo de diálogo sobre la psicóloga
  function burbuja(texto, cx, py) {
    ctx.save(); ctx.font = 'bold 11px Courier New'; ctx.textAlign = 'center';
    const lineasT = []; let cur2 = '';
    texto.split(' ').forEach(w => { const t = cur2 ? cur2 + ' ' + w : w; if (ctx.measureText(t).width > 150 && cur2) { lineasT.push(cur2); cur2 = w; } else cur2 = t; });
    if (cur2) lineasT.push(cur2);
    const w = Math.max(...lineasT.map(l => ctx.measureText(l).width)) + 14, h = lineasT.length * 14 + 8;
    const abajo = py - h - 12 < 2;
    const x = Math.max(4, Math.min(MAP[0].length * T - w - 4, cx - w / 2)), y = abajo ? py + 36 : py - h - 8;
    rect(x - 2, y - 2, w + 4, h + 4, '#333'); rect(x, y, w, h, '#fff');
    if (abajo) { rect(cx - 4, y - 5, 8, 3, '#333'); rect(cx - 2, y - 4, 4, 3, '#fff'); } else { rect(cx - 4, y + h, 8, 3, '#333'); rect(cx - 2, y + h, 4, 2, '#fff'); }
    ctx.fillStyle = '#222'; lineasT.forEach((l, i) => ctx.fillText(l, x + w / 2, y + 13 + i * 14));
    ctx.restore();
  }
  const dibujarSala = () => window.PSICO_MISIONES._sala();
  window.PSICO_MISIONES = {
    drawMap() {
      if (cur !== ROOM) return;
      EXTRA.forEach(([x, y], i) => { try { DIB.planta({ x, y, w: 1, h: 1, v: i % 2 }); } catch (e) {} });
      ctx.save(); ctx.translate(O * T, 0);
      try { dibujarSala(); } finally { ctx.restore(); }
    },
    _sala() {
      rayos(2); rayos(11);
      alfombra();
      ventana(2); ventana(11); letrero();
      MUEBLES.slice().sort((a, b) => (a.y + a.h) - (b.y + b.h)).forEach(m => DIB[m.t](m));
      LUCES.forEach(([x, y]) => luz(x * T, y * T, 54, 0.30 + 0.04 * Math.sin(frame / 25 + x)));    // luz cálida de las lámparas
    },
    drawTop() {
      if (cur !== ROOM || !S.activo) return;
      const ahora = performance.now();
      const habla = S.bub && ahora < S.bub.hasta;
      const e = S.emotes['Psicóloga'];
      if (e && !habla) {
        ctx.save(); ctx.textAlign = 'center'; ctx.font = '16px sans-serif';
        ctx.fillText(e, (psico.px === undefined ? psico.x * T : psico.px) + 16, (psico.py === undefined ? psico.y * T : psico.py) - 2 + Math.sin(frame / 8) * 2);
        ctx.restore();
      }
      if (habla) burbuja(S.bub.texto, (psico.px === undefined ? psico.x * T : psico.px) + 16, psico.py === undefined ? psico.y * T : psico.py);
    }
  };
})();
