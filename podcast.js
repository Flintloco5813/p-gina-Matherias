// ===== SALA AUDIOVISUAL 🎙️🎬 (podcasts y videos) · 2.º piso › Pasillo de Medios =====
// Se carga al final de index.html (después de misiones_sectores.js): <script src="podcast.js"></script>
//
// Camino: en el HALL DEL 2.º PISO, en los casilleros de abajo, JUSTO FRENTE A LA PUERTA DE MATEMÁTICA, se abre un pasillo
// nuevo, el PASILLO DE MEDIOS. Al fondo está la SALA AUDIOVISUAL: podcasts (Valentina entrevista a Mateo) y contenido
// audiovisual (videos y audios que suben los profesores con enlaces de YouTube, Spotify, Drive…).
// Letreros verticales pegados a la pared: junto a la abertura del hall y junto a la puerta de la sala en el pasillo.
//
// Cómo funciona un episodio (parte del servidor: podcast.js):
//  · Es una ENTREVISTA: Valentina (presentadora, voz de mujer) pregunta y MATEO (experto en todas las asignaturas, voz de
//    hombre) responde. Mateo es el mismo en todos los episodios y también está sentado en el estudio.
//  · VOCES DE ESTUDIO: si el servidor tiene GOOGLE_TTS_KEY, cada frase se reproduce con voces de Google (mujer y hombre,
//    también en Android) que el servidor genera una sola vez y guarda.
//  · Si no, la voz la pone el NAVEGADOR (Web Speech API, speechSynthesis): gratis. Si el dispositivo no trae una voz de
//    hombre en español (Chrome en Android), la voz de Mateo se hace más grave para que se distinga.
//  · Mientras suena se resalta la frase en la transcripción (y el letrero AL AIRE del estudio se enciende).
//  · Al final hay 3 preguntas: con 2 correctas se gana 1 📝 (una sola vez por episodio).
//  · Las profesoras crean episodios: pegan el material de su asignatura y Groq escribe el guion UNA vez (se puede revisar
//    antes de publicar), o suben el enlace de un audio propio.
// Usa del juego: MAPS, cur, MAP, p, V, T, ctx, rect, frame, talking, locked, uiLock, action, dibujarLlaves, toast, say, me, drawHud, LOGROS, SND.
(function () {
  'use strict';
  if (!MAPS.pasillo || MAPS.podcast) return;
  const HALL_X = 3, HALL_Y = 9;           // abertura en los casilleros de abajo del hall, frente a la puerta de Matemática (3,1)

  // ---------------------------------------------------------------------------------------------
  //  MAPAS
  // ---------------------------------------------------------------------------------------------
  // Pasillo de Medios · # pared · E puertas · P planta · b banca
  MAPS.medios = {
    rows: [
      '##E#####################',
      '#P..bb.....bb.....bb..P#',
      '#......................#',
      '#......................#',
      '#......................#',
      '#......................E',
      '#......................#',
      '#......................#',
      '#......................#',
      '#P..bb.....bb.....bb..P#',
      '########################'
    ],
    fl: ['#2f3b52', '#2a3549'], wall: '#1f2a3d', trim: '#15202f',
    hint: '🎬 Pasillo de Medios · sigue las flechas hasta la SALA AUDIOVISUAL (puerta de la derecha) · salida al hall arriba',
    warps: { '2,0': ['pasillo', HALL_X, HALL_Y - 1, 'up'], '23,5': ['podcast', 1, 5, 'right'] },
    npcs: []
  };
  // Sala Audiovisual · k estante de episodios · h audífonos · m mesa de grabación · s sofá · n parlantes · P planta
  MAPS.podcast = {
    rows: [   // 23 × 11: todo corrido 4 casillas al centro (la puerta sigue en la pared izquierda)
      '#######################',
      '#PRR.kkkk....hhh.P.RRP#',
      '#.....................#',
      '#R......mmmmmmm......R#',
      '#R......mmmmmmm......R#',
      'E.....................#',
      '#.....................#',
      '#6...................6#',
      '#6....ss.......nn....6#',
      '#P.q.P...........P.q.P#',
      '#######################'
    ],
    fl: ['#3a3152', '#342c4a'], wall: '#251d38', trim: '#181227',
    hint: '🎬 Sala Audiovisual · podcasts y videos para aprender · habla con Valentina o con Mateo (o mira el estante) y pulsa Espacio · salida a la izquierda',
    warps: { '0,5': ['medios', 22, 5, 'left'] },
    npcs: [{
      x: 11, y: 6, name: 'Valentina (presentadora)', body: '#e84393', hair: '#2d1b0e', dir: 'down', go: true, btn: '🎬 Ver y escuchar',
      lines: [
        '¡Hola! Soy Valentina, la presentadora de la Sala Audiovisual del colegio. 🎙️🎬 ¡Bienvenido al estudio!',
        'Aquí hay PODCASTS, donde entrevisto a Mateo, nuestro experto en todas las asignaturas, y también CONTENIDO AUDIOVISUAL: videos y audios que suben tus profesores.',
        'Puedes escuchar mientras estudias, mirar un video, repasar una parte o leer la transcripción. Al final hay preguntas: con 2 buenas ganas 1 anotación positiva 📝.',
        '¿Qué quieres ver o escuchar hoy? Y si quieres, habla con Mateo: ¡ahora te cuenta lo que le pidas con su voz! 🎤'
      ],
      onGo: () => abrirSala()
    }, {
      x: 13, y: 2, name: 'Mateo (experto)', body: '#2c7fb8', hair: '#3b2412', dir: 'down', go: true, btn: '🎬 Ver y escuchar',
      lines: [
        '¡Hola! Soy Mateo, el experto del podcast. 🎓 Matemática, Lenguaje, Historia, Ciencias… ¡me encantan todas las asignaturas!',
        'En cada podcast Valentina me hace preguntas y yo intento explicarlo de la forma más simple posible, con ejemplos de la vida diaria.',
        'Y en esta sala también hay contenido audiovisual: videos y audios de tus profesores. 🎬 Escuchar y mirar son grandes formas de estudiar. ¿Vemos algo?'
      ],
      onGo: () => abrirSala()
    }]
  };
  // abrir el camino en el hall del 2.º piso
  {
    const r = MAPS.pasillo.rows[HALL_Y];
    MAPS.pasillo.rows[HALL_Y] = r.slice(0, HALL_X) + 'E' + r.slice(HALL_X + 1);
    MAPS.pasillo.warps[HALL_X + ',' + HALL_Y] = ['medios', 2, 1, 'down'];
    MAPS.pasillo.hint += ' · 🎬 Sala Audiovisual (frente a Matemática)';
  }

  // ---------------------------------------------------------------------------------------------
  //  DIBUJO
  // ---------------------------------------------------------------------------------------------
  let alAire = false;                                   // el letrero AL AIRE se enciende mientras suena un episodio
  let datos = null, vista = 'lista', filtro = '', ep = null, idx = 0, sonando = false, token = 0, vel = 1;   // estado del panel
  let musicaAntes = false, respuestas = [], resultado = null, borrador = null, tabProfe = 'guion';
  function texto(t, x, y, o) {
    o = o || {}; ctx.save(); ctx.font = (o.bold === false ? '' : 'bold ') + (o.size || 10) + 'px "Courier New", monospace'; ctx.textAlign = o.align || 'center';
    if (o.sombra !== false) { ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillText(t, x + 1, y + 1); }
    ctx.fillStyle = o.color || '#fff'; ctx.fillText(t, x, y); ctx.restore();
  }
  function emo(e, x, y, s) { ctx.save(); ctx.font = (s || 16) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(e, x, y); ctx.restore(); }
  const brillo = (vel) => 0.5 + 0.5 * Math.sin(frame / (vel || 12));
  function onda(x, y, w, h, color, n) {                // ondas de sonido (barras que suben y bajan)
    n = n || 9; const bw = w / n;
    for (let i = 0; i < n; i++) { const a = (Math.sin(frame / 6 + i * 1.3) + 1) / 2, bh = Math.max(2, h * (0.25 + 0.75 * a)); rect(x + i * bw + 1, y + (h - bh) / 2, Math.max(1, bw - 2), bh, color); }
  }
  // letrero vertical pegado a la pared: íconos arriba y las letras una debajo de otra
  function letreroVertical(x, y, w, h, iconos, palabra) {
    rect(x, y, w, h, '#1d1440'); ctx.save(); ctx.strokeStyle = '#ff5c8a'; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, w - 2, h - 2); ctx.restore();
    rect(x + 3, y + 3, w - 6, 2, '#ff5c8a');
    let yy = y + 10;
    iconos.forEach(ic => { emo(ic, x + w / 2, yy + 3, Math.min(13, w - 6)); yy += 15; });
    const letras = palabra.split(''), paso = Math.min(11, (y + h - 6 - yy) / Math.max(1, letras.length));
    letras.forEach((l, i) => texto(l, x + w / 2, yy + 6 + i * paso, { size: Math.max(6, Math.min(11, paso)), color: '#ffd1e0', bold: true }));
  }
  function aberturaHall() {                            // el camino nuevo en el hall del 2.º piso (frente a Matemática)
    const X = HALL_X * T, Y = HALL_Y * T;
    rect(X, Y, T, T, '#2f3b52'); rect(X, Y, T, 4, '#1f2a3d'); rect(X + 2, Y + T - 6, T - 4, 2, '#f5c542');
    rect(X + 4, Y + 10, 3, 3, '#f5c542'); rect(X + T - 7, Y + 10, 3, 3, '#f5c542');
    const g = brillo(); ctx.save(); ctx.strokeStyle = 'rgba(255,92,138,' + (0.35 + 0.45 * g).toFixed(2) + ')'; ctx.lineWidth = 3; ctx.strokeRect(X + 1.5, Y + 1.5, T - 3, T - 3); ctx.restore();
  }
  function pasilloMedios() {
    const W = MAP[0].length;
    // ventanas y afiches en la pared de arriba
    for (let x = 4; x < W - 2; x += 6) { rect(x * T + 4, 4, T * 2 - 8, T - 10, '#7fb8e0'); rect(x * T + 4, 4, T * 2 - 8, 3, '#bfe0f5'); rect(x * T + T - 1, 4, 2, T - 10, '#1f2a3d'); }
    rect(7 * T + 4, 5, T * 2 - 8, T - 12, '#fff'); texto('ESCUCHA', 8 * T, 14, { size: 6, color: '#c0392b', sombra: false }); texto('Y APRENDE', 8 * T, 22, { size: 6, color: '#1d1440', sombra: false });
    rect(13 * T + 4, 5, T * 2 - 8, T - 12, '#1d1440'); onda(13 * T + 8, 9, T * 2 - 16, 18, '#ff5c8a', 8);
    rect(19 * T + 4, 5, T * 2 - 8, T - 12, '#ffeaa7'); texto('🎧 🎬', 20 * T, 18, { size: 12, sombra: false });
    // flechas pintadas en el piso hacia la sala
    for (let x = 4; x <= 21; x += 3) { const X = x * T, Y = 5 * T, a = 0.35 + 0.4 * ((Math.sin(frame / 8 - x / 2) + 1) / 2);
      ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#f5c542'; ctx.beginPath(); ctx.moveTo(X + 6, Y + 10); ctx.lineTo(X + 18, Y + 10); ctx.lineTo(X + 18, Y + 5); ctx.lineTo(X + 27, Y + 16); ctx.lineTo(X + 18, Y + 27); ctx.lineTo(X + 18, Y + 22); ctx.lineTo(X + 6, Y + 22); ctx.closePath(); ctx.fill(); ctx.restore(); }
    // bancas
    MAP.forEach((row, y) => { for (let x = 0; x < row.length; x++) if (row[x] === 'b') { rect(x * T + 1, y * T + 12, T - 2, 10, '#8d6e4a'); rect(x * T + 1, y * T + 12, T - 2, 3, '#a98761'); rect(x * T + 4, y * T + 22, 4, 7, '#5d4632'); rect(x * T + T - 8, y * T + 22, 4, 7, '#5d4632'); } });
    // puerta de la sala audiovisual (pared derecha) con letrero vertical en la pared, encima de la puerta
    const X = 23 * T, Y = 5 * T;
    rect(X, Y, T, T, '#1d1440'); rect(X + 3, Y + 3, T - 6, T - 3, '#e84393'); rect(X + 6, Y + 7, T - 12, 9, '#ffd1e0'); rect(X + 7, Y + 19, 3, 3, '#ffd700');
    const g = brillo(); ctx.save(); ctx.strokeStyle = 'rgba(255,92,138,' + (0.4 + 0.45 * g).toFixed(2) + ')'; ctx.lineWidth = 3; ctx.strokeRect(X + 1.5, Y + 1.5, T - 3, T - 3); ctx.restore();
    letreroVertical(X + 5, 1 * T + 4, T - 10, 4 * T - 8, ['🎙️', '🎬'], 'AUDIOVISUAL');
  }
  const COL_ASIG = ['#e74c3c', '#8e44ad', '#d35400', '#16a085', '#2c7fb8', '#2980b9', '#d4ac0d', '#e67e22'];
  function salaPodcast() {   // 🎬 estudio de grabación (coordenadas del mapa de 23 × 11)
    const W = MAP[0].length, on = alAire;
    const S = (window.ESTETICA && ESTETICA.capa && ESTETICA.g) ? ESTETICA.g : ctx;   // piso (sin contorno)
    const rr = (c, x, y, w, h, r, col) => { c.fillStyle = col; c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); c.fill(); };
    const circ = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
    const limpiar = (tx, ty) => {                         // borra lo que el juego dibujó en esa casilla (estante o banco genérico)
      if (window.ESTETICA && ESTETICA.capa && ctx === ESTETICA.capa) ctx.clearRect(tx * T, ty * T, T, T);
      else rect(tx * T, ty * T, T, T, (tx + ty) % 2 ? MAPS[cur].fl[0] : MAPS[cur].fl[1]);
    };
    // ---------- PISO: tarima de madera bajo la mesa, luz de los focos y alfombra redonda del living ----------
    S.save();
    { const x0 = 7.3 * T, y0 = 2.15 * T, w = 8.4 * T, h = 3.55 * T;
      rr(S, x0, y0 + 4, w, h, 6, '#2a1d14');                                   // canto de la tarima
      rr(S, x0, y0, w, h, 6, '#7a5638');
      S.fillStyle = '#6a4a30'; for (let y = y0 + 8; y < y0 + h - 2; y += 8) S.fillRect(x0 + 3, y, w - 6, 1);
      S.fillStyle = '#5c3f29'; for (let j = 0, y = y0; y < y0 + h - 4; y += 8, j++) for (let x = x0 + 18 + (j % 2) * 24; x < x0 + w - 4; x += 48) S.fillRect(x, y + 1, 1, 7);
      S.fillStyle = '#9a7048'; S.fillRect(x0 + 4, y0 + 1, w - 8, 2);
      [9.5, 13.5].forEach(cx => { const g = S.createRadialGradient(cx * T, 3.7 * T, 4, cx * T, 3.7 * T, 2.2 * T);
        g.addColorStop(0, on ? 'rgba(255,214,150,.34)' : 'rgba(255,214,150,.2)'); g.addColorStop(1, 'rgba(255,214,150,0)');
        S.fillStyle = g; S.fillRect(cx * T - 2.3 * T, 1.4 * T, 4.6 * T, 4.6 * T); });
    }
    { const cx = 11.5 * T, cy = 8.35 * T;
      const an = (rx, ry, col) => { S.fillStyle = col; S.beginPath(); S.ellipse(cx, cy, rx, ry, 0, 0, 7); S.fill(); };
      an(3.35 * T, 1.32 * T, '#2a1f40'); an(3.2 * T, 1.22 * T, '#e84393'); an(2.95 * T, 1.06 * T, '#5b3f8c');
      an(2.3 * T, 0.8 * T, '#7b5bb5'); an(1.6 * T, 0.54 * T, '#5b3f8c'); an(0.8 * T, 0.27 * T, '#ffd1e0');
      S.fillStyle = '#ffd1e0'; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; S.fillRect(cx + Math.cos(a) * 2.62 * T - 1, cy + Math.sin(a) * 0.93 * T - 1, 3, 3); }
    }
    S.restore();
    // ---------- PARED: cinta de cine, paneles acústicos, tira LED ----------
    rect(T, 0, (W - 2) * T, 5, '#120c1e'); for (let x = T + 3; x < (W - 1) * T - 4; x += 8) rect(x, 1, 4, 3, '#6a5596');
    for (let x = 1; x < W - 1; x++) {
      const X = x * T, c1 = x % 2 ? '#3d2d60' : '#4a2f66';
      rect(X + 2, 7, T - 4, 18, '#1a1229'); rect(X + 3, 8, T - 6, 16, c1);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { rect(X + 4 + i * 6, 9 + j * 5, 5, 4, (i + j) % 2 ? '#2e2148' : c1); rect(X + 4 + i * 6, 9 + j * 5, 5, 1, 'rgba(255,255,255,.10)'); }
    }
    for (let x = T; x < (W - 1) * T; x += 8) { const h = 300 + 40 * Math.sin(frame / 30 + x / 70); rect(x, 26, 8, 2, 'hsl(' + h.toFixed(0) + ',90%,' + (on ? 66 : 58) + '%)'); }
    // focos colgados del techo, apuntando a la tarima
    [9.5, 13.5].forEach(cx => { const X = cx * T; rect(X - 1, 0, 2, 4, '#555'); rr(ctx, X - 6, 3, 12, 8, 3, '#1b1b1b'); rect(X - 4, 10, 8, 2, on ? '#ffe9b0' : '#c9b27a'); });
    // letrero AL AIRE con ampolletas
    { const ax = 9.6 * T, aw = 3.8 * T, ay = 13;
      if (on) { ctx.save(); ctx.globalAlpha = 0.25 + 0.3 * brillo(6); ctx.fillStyle = '#ff4d6d'; ctx.fillRect(ax - 5, ay - 5, aw + 10, 26); ctx.restore(); }
      rr(ctx, ax, ay, aw, 16, 3, '#120c1e'); rr(ctx, ax + 2, ay + 2, aw - 4, 12, 2, on ? '#d0102c' : '#4a1520');
      for (let i = 0; i < 11; i++) { const bx = ax + 6 + i * (aw - 12) / 10; circ(ctx, bx, ay + 1, 1.3, on && (i + (frame >> 4)) % 2 ? '#fff3b0' : '#6b4a2a'); circ(ctx, bx, ay + 15, 1.3, on && (i + (frame >> 4)) % 2 ? '#fff3b0' : '#6b4a2a'); }
      texto(on ? '● AL AIRE' : 'AL AIRE', ax + aw / 2, ay + 12, { size: 9, color: on ? '#fff' : '#a87884', sombra: on });
    }
    // afiches: PODCAST (izquierda) y VIDEOS (derecha)
    [[1.25, '#e84393', '#ffd1e0', '🎙️', 'PODCAST'], [19.35, '#2c7fb8', '#d6f0ff', '🎬', 'VIDEOS']].forEach(([px, c1, c2, ic, t]) => {
      const X = px * T; rr(ctx, X, 4, 2.4 * T, 22, 2, '#f1e6d0'); rr(ctx, X + 2, 6, 2.4 * T - 4, 18, 1, c1);
      emo(ic, X + 11, 15, 11); texto(t, X + 2.4 * T / 2 + 8, 19, { size: 8, color: c2, sombra: false });
    });
    // TV en la pared con un video
    { const X = 15.65 * T, w = 3.3 * T;
      rr(ctx, X, 3, w, 23, 2, '#0d0d12'); const g = ctx.createLinearGradient(0, 5, 0, 24); g.addColorStop(0, '#1e3a6e'); g.addColorStop(1, '#0f1d3a');
      ctx.fillStyle = g; ctx.fillRect(X + 2, 5, w - 4, 17);
      circ(ctx, X + w / 2, 12, 5, 'rgba(255,255,255,.85)'); ctx.fillStyle = '#e84393'; ctx.beginPath(); ctx.moveTo(X + w / 2 - 2, 9); ctx.lineTo(X + w / 2 + 3, 12); ctx.lineTo(X + w / 2 - 2, 15); ctx.fill();
      rect(X + 5, 19, w - 10, 1, '#3a4d7a'); rect(X + 5, 19, ((frame / 4) % (w - 10)), 1, '#ff5c8a');
      if (on && (frame >> 4) % 2) { circ(ctx, X + 7, 8, 1.5, '#ff2d55'); texto('REC', X + 17, 10, { size: 6, color: '#ff8fa8', sombra: false }); }
    }
    // ---------- MUEBLES DE LA FILA DE ARRIBA ----------
    // estante de episodios (k: x 5–8)
    { const X = 5 * T + 2, w = 4 * T - 4, Y = T - 8;
      rr(ctx, X + 30, Y - 12, w - 60, 10, 2, '#1d1440'); texto('EPISODIOS', X + w / 2, Y - 4, { size: 7, color: '#ffd1e0', sombra: false });
      rr(ctx, X, Y, w, T + 6, 2, '#6d4c33'); rect(X + 3, Y + 3, w - 6, T, '#3e2a22');
      rect(X + 3, Y + 18, w - 6, 3, '#8a6344'); rect(X, Y, w, 2, '#8a6344');
      let xx = X + 5; for (let i = 0; xx < X + w - 10; i++) { const h = 12 + (i * 7) % 4, bw = 6 + (i % 3 === 0 ? 1 : 0), c = COL_ASIG[i % COL_ASIG.length];
        if (i === 9) { rect(xx, Y + 18 - 12, 13, 3, COL_ASIG[2]); rect(xx + 1, Y + 18 - 9, 13, 3, COL_ASIG[4]); xx += 17; continue; }
        rect(xx, Y + 18 - h, bw, h, c); rect(xx, Y + 18 - h + 3, bw, 2, 'rgba(255,255,255,.55)'); xx += bw + 1; }
      for (let i = 0; i < 4; i++) { const cx = X + 12 + i * 11; circ(ctx, cx, Y + 29, 6, '#151515'); circ(ctx, cx, Y + 29, 2.2, COL_ASIG[(i * 3) % 8]); }
      rect(X + w - 26, Y + 31, 12, 3, '#b8860b'); rect(X + w - 22, Y + 26, 4, 5, '#d4ac0d'); rr(ctx, X + w - 26, Y + 21, 12, 6, 2, '#f5c542');
      rr(ctx, X + w - 54, Y + 23, 18, 12, 1, '#ecf0f1'); rect(X + w - 52, Y + 26, 14, 1, '#95a5a6'); rect(X + w - 52, Y + 29, 10, 1, '#95a5a6');
    }
    // percha de audífonos (h: x 13–15)
    { rr(ctx, 13 * T + 2, T + 1, 3 * T - 4, 6, 2, '#8a6344'); rect(13 * T + 2, T + 1, 3 * T - 4, 2, '#a98761');
      ['#ff5c8a', '#4fc3ff', '#f5c542'].forEach((col, i) => { const cx = 13.5 * T + i * T;
        rect(cx - 1, T + 5, 2, 4, '#c8c8c8');
        ctx.save(); ctx.strokeStyle = '#222'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, T + 18, 9, Math.PI, 0); ctx.stroke();
        ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, T + 18, 9, Math.PI, 0); ctx.stroke();
        ctx.strokeStyle = '#2b2b2b'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(cx + 9, T + 26); ctx.quadraticCurveTo(cx + 13, 2 * T - 4, cx + 4, 2 * T - 2); ctx.stroke(); ctx.restore();
        rr(ctx, cx - 13, T + 15, 8, 12, 3, '#1b1b1b'); rr(ctx, cx + 5, T + 15, 8, 12, 3, '#1b1b1b');
        rect(cx - 12, T + 17, 2, 8, col); rect(cx + 10, T + 17, 2, 8, col); });
    }
    // muebles bajos con objetos (estantes R de la fila de arriba)
    [[2, 'camara'], [3, 'claqueta'], [19, 'tocadiscos'], [20, 'trofeo']].forEach(([x, o]) => {
      limpiar(x, 1); const X = x * T, Y = T;
      rr(ctx, X + 1, Y + 12, T - 2, 19, 2, '#2b2140'); rect(X + 1, Y + 12, T - 2, 3, '#5b4a80'); rect(X + 15, Y + 16, 1, 13, '#1a1229');
      rect(X + 11, Y + 21, 2, 3, '#ffd700'); rect(X + 18, Y + 21, 2, 3, '#ffd700');
      if (o === 'camara') { circ(ctx, X + 11, Y - 1, 5, '#333'); circ(ctx, X + 21, Y - 1, 5, '#333'); circ(ctx, X + 11, Y - 1, 1.5, '#777'); circ(ctx, X + 21, Y - 1, 1.5, '#777');
        rr(ctx, X + 6, Y + 3, 18, 9, 2, '#222'); rect(X + 24, Y + 5, 5, 5, '#444'); circ(ctx, X + 28, Y + 7, 2, '#7fb8e0'); }
      if (o === 'claqueta') { rect(X + 7, Y + 4, 18, 8, '#151515'); rect(X + 9, Y + 6, 14, 1, '#ddd'); rect(X + 9, Y + 9, 9, 1, '#ddd');
        for (let i = 0; i < 6; i++) rect(X + 7 + i * 3, Y, 3, 3, i % 2 ? '#fff' : '#151515'); }
      if (o === 'tocadiscos') { rr(ctx, X + 4, Y + 3, 24, 9, 2, '#6d4c33'); ctx.save(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.ellipse(X + 14, Y + 7, 8, 3, 0, 0, 7); ctx.fill(); ctx.restore();
        circ(ctx, X + 14, Y + 7, 1.5, '#e84393'); rect(X + 23, Y + 4, 1, 6, '#ccc'); }
      if (o === 'trofeo') { rect(X + 11, Y + 10, 10, 2, '#7a5c12'); rect(X + 14, Y + 6, 4, 4, '#b8860b'); rr(ctx, X + 10, Y - 4, 12, 10, 3, '#f5c542'); rect(X + 12, Y - 3, 2, 6, '#fff3b0');
        rect(X + 7, Y - 2, 3, 2, '#f5c542'); rect(X + 22, Y - 2, 3, 2, '#f5c542'); }
    });
    // ---------- EQUIPOS A LOS LADOS: luz softbox (izq.) y cámara de video en trípode (der.) ----------
    [1, 21].forEach(x => { limpiar(x, 3); limpiar(x, 4); });
    const tripode = (cx, y) => { ctx.save(); ctx.strokeStyle = '#2b2b2b'; ctx.lineWidth = 2; ctx.beginPath();
      ctx.moveTo(cx, y); ctx.lineTo(cx - 10, 5 * T - 2); ctx.moveTo(cx, y); ctx.lineTo(cx + 10, 5 * T - 2); ctx.moveTo(cx, y); ctx.lineTo(cx, 5 * T - 2); ctx.stroke(); ctx.restore(); };
    { const cx = 1.5 * T; rect(cx - 1, 3 * T + 18, 2, T + 4, '#3a3a3a'); tripode(cx, 4 * T + 14);
      ctx.save(); ctx.fillStyle = '#1b1b1b'; ctx.beginPath(); ctx.moveTo(cx - 9, 3 * T + 2); ctx.lineTo(cx + 13, 3 * T - 4); ctx.lineTo(cx + 13, 3 * T + 26); ctx.lineTo(cx - 9, 3 * T + 20); ctx.closePath(); ctx.fill();
      ctx.fillStyle = on ? '#fffdf0' : '#f3ecd6'; ctx.beginPath(); ctx.moveTo(cx + 9, 3 * T - 1); ctx.lineTo(cx + 12, 3 * T - 2); ctx.lineTo(cx + 12, 3 * T + 24); ctx.lineTo(cx + 9, 3 * T + 23); ctx.closePath(); ctx.fill(); ctx.restore();
      ctx.save(); S.save(); const g = S.createRadialGradient(cx + 20, 3.5 * T, 2, cx + 20, 3.5 * T, 2.2 * T); g.addColorStop(0, 'rgba(255,250,225,.22)'); g.addColorStop(1, 'rgba(255,250,225,0)');
      S.fillStyle = g; S.fillRect(cx, 2 * T, 3 * T, 3 * T); S.restore(); ctx.restore(); }
    { const cx = 21.5 * T; tripode(cx, 4 * T + 6);
      rect(cx - 2, 3 * T + 24, 4, T - 18, '#3a3a3a');
      rr(ctx, cx - 9, 3 * T + 10, 20, 13, 3, '#222'); rr(ctx, cx - 17, 3 * T + 12, 9, 9, 2, '#333'); circ(ctx, cx - 17, 3 * T + 16.5, 3.5, '#111'); circ(ctx, cx - 17, 3 * T + 15.5, 1.4, '#7fb8e0');
      rect(cx + 2, 3 * T + 6, 8, 5, '#333'); rect(cx + 3, 3 * T + 7, 6, 3, '#4fc3ff');
      circ(ctx, cx + 7, 3 * T + 14, 1.6, on && (frame >> 4) % 2 ? '#ff2d55' : '#5a1a24'); }
    // ---------- MESA DE GRABACIÓN ----------
    // sillas de estudio detrás de la mesa
    [[9, '#e84393'], [13, '#2c7fb8']].forEach(([x, col]) => { const X = x * T;
      rr(ctx, X + 4, 2 * T - 6, 24, 24, 6, '#1d1440'); rr(ctx, X + 7, 2 * T - 3, 18, 15, 4, col); rect(X + 9, 2 * T - 1, 14, 2, 'rgba(255,255,255,.3)');
      rr(ctx, X + 1, 2 * T + 10, 5, 12, 2, '#2a1f45'); rr(ctx, X + 26, 2 * T + 10, 5, 12, 2, '#2a1f45'); rr(ctx, X + 4, 2 * T + 16, 24, 10, 3, '#2a1f45'); });
    { const x0 = 8 * T, w = 7 * T, y0 = 3 * T + 6;
      rr(ctx, x0 + 6, y0 + 24, w - 12, T + 6, 3, '#241a38');                                    // panel frontal
      rect(x0 + 10, y0 + 28, w - 20, 2, 'hsl(' + (320 + 25 * Math.sin(frame / 25)).toFixed(0) + ',90%,' + (on ? 65 : 55) + '%)');
      texto('MATHERIAS PODCAST', x0 + w / 2, y0 + 44, { size: 8, color: '#ffd1e0' });
      rect(x0 + 10, y0 + 50, w - 20, 1, '#3a2c55');
      rr(ctx, x0, y0, w, 26, 3, '#5b3b28'); rect(x0 + 2, y0, w - 4, 3, '#86603f'); rect(x0, y0 + 23, w, 3, '#3e271a');   // cubierta
      // laptop
      const lx = 11.5 * T; rr(ctx, lx - 17, y0 - 14, 34, 21, 2, '#b0bec5'); rect(lx - 15, y0 - 12, 30, 17, '#1d1440');
      if (on) onda(lx - 13, y0 - 10, 26, 13, '#ff5c8a', 7); else { rect(lx - 11, y0 - 4, 22, 2, '#4fc3ff'); circ(ctx, lx, y0 - 8, 2, '#e84393'); }
      rr(ctx, lx - 20, y0 + 6, 40, 6, 2, '#cfd8dc'); rect(lx - 16, y0 + 7, 32, 3, '#90a4ae');
      // consola de audio (izquierda de la laptop)
      { const cx = 10.05 * T; rr(ctx, cx, y0 + 5, 30, 15, 2, '#263238');
        for (let k = 0; k < 4; k++) { rect(cx + 4 + k * 7, y0 + 11, 1, 7, '#111'); rect(cx + 2 + k * 7, y0 + 12 + ((k * 3 + (on ? frame >> 3 : 0)) % 5), 5, 2, ['#ff5c8a', '#4fc3ff', '#f5c542', '#2ecc71'][k]); }
        for (let k = 0; k < 4; k++) circ(ctx, cx + 4.5 + k * 7, y0 + 8, 1.5, '#b0bec5'); }
      // guion y tazón (derecha de la laptop)
      { const cx = 12.15 * T; rect(cx, y0 + 7, 15, 13, '#f5f5f5'); for (let k = 0; k < 4; k++) rect(cx + 2, y0 + 9 + k * 3, k === 3 ? 7 : 11, 1, '#9aa5ab');
        rr(ctx, cx + 19, y0 + 7, 8, 9, 2, '#e84393'); rect(cx + 20, y0 + 8, 6, 2, '#5d3a1a'); ctx.save(); ctx.strokeStyle = '#e84393'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx + 28, y0 + 11.5, 2.5, -1.5, 1.5); ctx.stroke(); ctx.restore(); }
      // micrófonos con brazo y filtro antipop
      [9.5, 13.5].forEach((mx, i) => { const X = mx * T, s = i ? -1 : 1;
        ctx.save(); ctx.strokeStyle = '#3b3b3b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X - 12 * s, y0 + 3); ctx.lineTo(X - 14 * s, y0 - 14); ctx.lineTo(X - 2 * s, y0 - 20); ctx.stroke();
        ctx.lineWidth = 1; ctx.strokeStyle = '#999'; ctx.beginPath(); ctx.moveTo(X - 12 * s, y0 + 3); ctx.lineTo(X - 14 * s, y0 - 14); ctx.stroke(); ctx.restore();
        rr(ctx, X - 13 * s - 3, y0 + 1, 6, 5, 1, '#222');
        rr(ctx, X - 4, y0 - 22, 9, 16, 3, '#2b2b2b'); rect(X - 3, y0 - 20, 7, 9, on ? '#7a7a7a' : '#5a5a5a'); for (let k = 0; k < 3; k++) rect(X - 3, y0 - 19 + k * 3, 7, 1, '#2b2b2b');
        circ(ctx, X + 1, y0 - 4, 1.4, on ? '#ff2d55' : '#4a1520');
        ctx.save(); ctx.strokeStyle = '#111'; ctx.lineWidth = 2; ctx.fillStyle = 'rgba(30,30,40,.45)'; ctx.beginPath(); ctx.ellipse(X + 1, y0 - 27, 7, 4, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); });
    }
    // ---------- LIVING: sofá, parlantes y puffs ----------
    { const X = 6 * T, Y = 8 * T;
      rect(X + 4, Y + 25, 3, 5, '#2a1640'); rect(X + 2 * T - 7, Y + 25, 3, 5, '#2a1640');
      rr(ctx, X + 2, Y - 10, 2 * T - 4, 20, 7, '#5f3596'); rect(X + 8, Y - 7, 2 * T - 16, 2, 'rgba(255,255,255,.18)'); rect(X + T - 1, Y - 6, 2, 13, '#4e2a80');
      rr(ctx, X + 2, Y + 14, 2 * T - 4, 12, 3, '#4a2878');
      rr(ctx, X + 6, Y + 5, T - 6, 13, 4, '#8e5cc8'); rr(ctx, X + T, Y + 5, T - 6, 13, 4, '#8e5cc8');
      rect(X + 8, Y + 6, T - 10, 2, 'rgba(255,255,255,.25)'); rect(X + T + 2, Y + 6, T - 10, 2, 'rgba(255,255,255,.25)');
      rr(ctx, X - 1, Y - 2, 9, 27, 4, '#6c3fa0'); rr(ctx, X + 2 * T - 8, Y - 2, 9, 27, 4, '#6c3fa0'); rect(X, Y, 7, 2, 'rgba(255,255,255,.2)'); rect(X + 2 * T - 7, Y, 7, 2, 'rgba(255,255,255,.2)');
      ctx.save(); ctx.translate(X + 15, Y + 3); ctx.rotate(-0.25); rr(ctx, -6, -6, 12, 11, 3, '#ffd166'); rect(-4, -4, 8, 1, '#fff3c4'); ctx.restore();
      ctx.save(); ctx.translate(X + 2 * T - 15, Y + 3); ctx.rotate(0.22); rr(ctx, -6, -6, 12, 11, 3, '#4fc3ff'); rect(-4, -4, 8, 1, '#d6f0ff'); ctx.restore(); }
    [15, 16].forEach(x => { const X = x * T, Y = 8 * T, pulso = on ? Math.sin(frame / 2.5 + x) * 0.9 : 0;
      rect(X + 7, Y + 28, 4, 2, '#111'); rect(X + 21, Y + 28, 4, 2, '#111');
      rr(ctx, X + 5, Y - 10, 22, 38, 3, '#5d4030'); rect(X + 6, Y - 9, 20, 2, '#7a5640'); rr(ctx, X + 7, Y - 6, 18, 32, 2, '#1b1b1b');
      circ(ctx, X + 16, Y + 1, 4, '#333'); circ(ctx, X + 16, Y + 1, 2, '#888');
      circ(ctx, X + 16, Y + 15, 8 + pulso, '#2e2e2e'); circ(ctx, X + 16, Y + 15, 6 + pulso, '#151515'); circ(ctx, X + 16, Y + 15, 2.5, '#444');
      circ(ctx, X + 16, Y + 23, 1, on ? '#4fc3ff' : '#1d4f6a'); });
    [[1, 7, '#e84393'], [1, 8, '#4fc3ff'], [21, 7, '#f5c542'], [21, 8, '#2ecc71']].forEach(([x, y, col]) => {
      limpiar(x, y); const cx = x * T + 16, cy = y * T + 19;
      ctx.save(); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(cx, cy, 13, 10, 0, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(cx, cy + 3, 8, 4, 0, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(cx - 5, cy - 5, 4, 2.5, -0.4, 0, 7); ctx.fill(); ctx.restore(); });
    // notas musicales flotando cuando está al aire
    if (on) for (let i = 0; i < 3; i++) { const t = (frame / 50 + i / 3) % 1; ctx.save(); ctx.globalAlpha = 1 - t; emo(['🎵', '🎶', '🎙️'][i], (9.5 + i * 2) * T, (3 - t * 2.2) * T, 12); ctx.restore(); }
  }
  const _ll = dibujarLlaves;
  dibujarLlaves = function () {
    _ll.apply(this, arguments);
    try { if (cur === 'podcast') salaPodcast(); else if (cur === 'medios') pasilloMedios(); else if (cur === 'pasillo') aberturaHall(); } catch (e) { console.error(e); }
  };
  // mirar el estante (k) o la mesa (m) y pulsar ESPACIO / A
  const _action = action;
  action = function () {
    if (cur === 'podcast' && !talking && !p.moving && !locked && !uiLock) {
      const [dx, dy] = V[p.dir], row = MAP[p.y + dy], c = row && row[p.x + dx];
      if (c === 'k' || c === 'm' || c === 'h') { abrirSala(); return; }
    }
    return _action.apply(this, arguments);
  };

  // ---------------------------------------------------------------------------------------------
  //  VOCES (Web Speech API)
  // ---------------------------------------------------------------------------------------------
  const SS = window.speechSynthesis;
  const hayVoz = !!(SS && window.SpeechSynthesisUtterance);
  const FEM = /(m[oó]nica|paulina|helena|laura|sabina|elvira|dalia|camila|paloma|luc[ií]a|marisol|esperanza|ximena|francisca|catalina|elena|isabela|soledad|female|mujer|femenin)/i;
  const MAS = /(jorge|diego|pablo|juan|carlos|enrique|ra[uú]l|[aá]lvaro|gerardo|andr[eé]s|tom[aá]s|jorge|alonso|mat[ií]as|male|hombre|masculin)/i;
  const ORDEN_REG = ['es-CL', 'es-419', 'es-MX', 'es-US', 'es-AR', 'es-CO', 'es-ES'];
  let voces = [];
  function cargarVoces() {
    if (!hayVoz) return;
    voces = SS.getVoices().filter(v => /^es([-_]|$)/i.test(v.lang))
      .sort((a, b) => { const ia = ORDEN_REG.indexOf(a.lang.replace('_', '-')), ib = ORDEN_REG.indexOf(b.lang.replace('_', '-')); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || (b.localService - a.localService); });
    if (vista === 'episodio' && document.getElementById('pcVoces')) pintarVoces();
  }
  if (hayVoz) { cargarVoces(); SS.addEventListener ? SS.addEventListener('voiceschanged', cargarVoces) : (SS.onvoiceschanged = cargarVoces); }
  const pref = { get(k, d) { try { return localStorage.getItem('pc_' + k) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('pc_' + k, v); } catch (e) {} } };
  vel = +pref.get('vel', '1') || 1;
  function vozPara(rol) {                               // rol: 'P' presentadora · 'E' experto
    const elegida = pref.get('voz' + rol, '');
    let v = voces.find(x => x.voiceURI === elegida);
    if (!v) {
      if (rol === 'P') v = voces.find(x => FEM.test(x.name)) || voces[0];
      else v = voces.find(x => MAS.test(x.name)) || voces.find(x => x !== vozPara('P')) || voces[0];
    }
    return v || null;
  }
  const mismaVoz = () => { const a = vozPara('P'), b = vozPara('E'); return !a || !b || a.voiceURI === b.voiceURI; };
  const esHombre = v => !!(v && MAS.test(v.name));
  // Voces: 'edge' (Microsoft Edge, gratis) · 'google' (si el servidor tiene llave) · 'dispositivo' (las del navegador)
  const VOCES_SRV = { edge: ['🎙️ Voces Edge', 'Voces de Microsoft Edge, gratis: Valentina (mujer) y Mateo (hombre) con acento latino, iguales en todos los celulares y computadores.'],
    google: ['🎧 Voces Google', 'Voces de Google: Valentina (mujer) y Mateo (hombre), iguales en todos los celulares y computadores.'] };
  const vocesSrv = () => ((datos && datos.voces) || []).filter(v => VOCES_SRV[v]);
  function modoVoz() {
    const disp = vocesSrv(), m = pref.get('modo', '');
    if (m === 'dispositivo' || disp.includes(m)) return m;
    return disp[0] || 'dispositivo';                   // por defecto: la primera voz del servidor (Edge)
  }
  const modoEstudio = () => modoVoz() !== 'dispositivo' && !!ep && ep.id !== 'borrador';
  function trozos(t) {                                  // frases cortas: Chrome corta las lecturas muy largas
    const partes = String(t).match(/[^.!?;:]+[.!?;:]*\s*/g) || [t], out = [];
    partes.forEach(s => { s = s.trim(); if (!s) return; if (out.length && (out[out.length - 1] + ' ' + s).length < 160) out[out.length - 1] += ' ' + s; else out.push(s); });
    return out;
  }

  // ---------------------------------------------------------------------------------------------
  //  PANEL
  // ---------------------------------------------------------------------------------------------
  const FUENTES = { spotify: '🟢 Spotify', youtube: '▶️ YouTube', soundcloud: '☁️ SoundCloud', drive: '📁 Google Drive', dropbox: '📦 Dropbox', directo: '🔊 Audio' };
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const isProf = () => sessionStorage.getItem('rol') === 'profesor';
  const tHeaders = () => ({ 'Content-Type': 'application/json', 'x-teacher-token': sessionStorage.getItem('teacherToken') || '' });
  const css = document.createElement('style');
  css.textContent = `
    .pcTop{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:8px}
    .pcFil{display:flex;gap:4px;flex-wrap:wrap;margin-bottom:8px}
    .pcFil button{font:inherit;font-size:12px;font-weight:bold;color:#fff;background:#3c2d7a;border:2px solid #8e7be0;border-radius:14px;padding:4px 10px;cursor:pointer}
    .pcFil button.sel{background:#e84393;border-color:#ffd1e0}
    .pcList{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px}
    .pcEp{display:flex;flex-direction:column;gap:6px;text-align:left;font:inherit;color:#fff;background:#120c2c;border:2px solid #4b3b8f;border-radius:6px;padding:10px;cursor:pointer;position:relative}
    .pcEp:hover,.pcEp:focus-visible{border-color:#ff5c8a;outline:none}
    .pcEp.hecho{border-color:#2ecc71}
    .pcAsig{align-self:flex-start;font-size:11px;font-weight:bold;padding:2px 8px;border-radius:10px;background:#e84393;color:#fff}
    .pcEp h5{margin:0;font-size:15px;line-height:1.25;color:#ffd84a}
    .pcEp p{margin:0;font-size:12px;line-height:1.35;color:#e6ddff}
    .pcMeta{font-size:11px;color:#cdbcff}
    .pcMeta a,#mgBody .mgCard a{color:#ffd84a;font-weight:bold}
    .pcOk{position:absolute;top:8px;right:8px;font-size:11px;font-weight:bold;color:#7dff9b}
    .pcDel{position:absolute;bottom:8px;right:8px;font:inherit;font-size:11px;color:#fff;background:#922b21;border:1px solid #e6837a;border-radius:4px;padding:2px 6px;cursor:pointer}
    .pcHead{display:flex;gap:12px;align-items:center;flex-wrap:wrap}
    .pcHost{display:flex;align-items:center;gap:8px;padding:6px 10px;border-radius:20px;background:#1d1440;border:2px solid #4b3b8f;font-size:13px;font-weight:bold}
    .pcHost i{font-style:normal;width:26px;height:26px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:14px}
    .pcHost.P i{background:#e84393}.pcHost.E i{background:#2c7fb8}
    .pcHost.hab{border-color:#ffd84a;box-shadow:0 0 0 2px #ffd84a55}
    .pcCtl{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:8px 0}
    .pcCtl .mgBtn{min-width:44px;min-height:44px}
    .pcPlay{background:#e84393!important;border-color:#ffd1e0!important;font-size:16px!important;min-width:120px}
    .pcVel button{font:inherit;font-size:12px;font-weight:bold;color:#fff;background:#3c2d7a;border:2px solid #8e7be0;border-radius:6px;padding:6px 8px;cursor:pointer;min-height:36px}
    .pcVel button.sel{background:#f0a500;color:#3a2200;border-color:#fff3c4}
    .pcBar{height:8px;background:#0d0826;border-radius:4px;overflow:hidden;margin:4px 0 8px}
    .pcBar i{display:block;height:100%;background:linear-gradient(90deg,#e84393,#ffd84a);transition:width .3s}
    .pcTr{display:flex;flex-direction:column;gap:6px;max-height:min(42vh,380px);overflow:auto;padding-right:4px}
    .pcL{display:grid;grid-template-columns:auto 1fr;gap:8px;align-items:start;text-align:left;font:inherit;color:#e6ddff;background:#120c2c;border:2px solid transparent;border-radius:6px;padding:7px 9px;cursor:pointer;font-size:14px;line-height:1.4}
    .pcL b{font-size:12px;white-space:nowrap}
    .pcL.P b{color:#ff8fb5}.pcL.E b{color:#7fc4ff}
    .pcL.act{border-color:#ffd84a;background:#2a1f55;color:#fff}
    .pcVoces{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;font-size:13px}
    .pcVoces label{display:flex;flex-direction:column;gap:4px}
    .pcVoces select,.pcForm input,.pcForm select,.pcForm textarea{font:inherit;font-size:14px;padding:7px 9px;border:2px solid #8e7be0;border-radius:6px;background:#120c2c;color:#fff}
    .pcQ{margin-bottom:10px}
    .pcQ p{margin:0 0 6px;font-weight:bold}
    .pcOpts{display:grid;gap:5px}
    .pcOpts button{font:inherit;font-size:14px;text-align:left;color:#fff;background:#1d1440;border:2px solid #4b3b8f;border-radius:6px;padding:8px 10px;cursor:pointer;min-height:44px}
    .pcOpts button.sel{border-color:#ffd84a;background:#3a2f12}
    .pcOpts button.ok{border-color:#2ecc71;background:#10291f}
    .pcOpts button.mal{border-color:#e74c3c;background:#3a1212}
    .pcExp{font-size:12px;color:#cdbcff;margin-top:4px}
    .pcForm{display:grid;gap:8px}
    .pcForm label{display:flex;flex-direction:column;gap:4px;font-size:13px;font-weight:bold}
    .pcForm textarea{min-height:170px;resize:vertical;font-size:13px;line-height:1.4}
    .pcTabs{display:flex;gap:6px;margin-bottom:8px;flex-wrap:wrap}
    .pcTabs button{font:inherit;font-weight:bold;font-size:13px;color:#fff;background:#3c2d7a;border:2px solid #8e7be0;border-radius:6px;padding:7px 10px;cursor:pointer}
    .pcTabs button.sel{background:#e84393;border-color:#ffd1e0}
    .pcEd{display:grid;gap:6px}
    .pcEd .row{display:grid;grid-template-columns:110px 1fr auto;gap:6px;align-items:start}
    .pcEd select,.pcEd textarea{font:inherit;font-size:13px;padding:6px;border:2px solid #4b3b8f;border-radius:6px;background:#120c2c;color:#fff}
    .pcEd textarea{min-height:52px;resize:vertical}
    .pcMsg{font-size:13px;margin-top:6px}
    @media (max-width:560px){.pcEd .row{grid-template-columns:1fr}.pcTr{max-height:38vh}}
  `;
  document.head.appendChild(css);

  const body = () => document.getElementById('mgBody');
  const visible = () => { const m = document.getElementById('mgx'); return m && m.style.display === 'flex'; };
  const uid = () => localStorage.getItem('rpgUserId') || '';

  async function cargarLista() {
    try {
      const r = await fetch('/api/podcast/episodios?userId=' + encodeURIComponent(isProf() ? '' : uid()), { cache: 'no-store', headers: tHeaders() });
      datos = r.ok ? await r.json() : null;
    } catch (e) { datos = null; }
    return datos;
  }
  async function abrirSala() {
    if (!window.LOGROS) return;
    LOGROS.abrirMG({ titulo: '🎬 SALA AUDIOVISUAL', juego: { salir: detener } });
    vista = 'lista'; body().innerHTML = '<div class="mgCard"><p>Buscando episodios… 🎧</p></div>';
    if (window.SND) try { SND.play('coin'); } catch (e) {}
    await cargarLista();
    if (visible()) pintar();
  }
  function pintar() {
    const b = body(); if (!b) return;
    if (vista === 'lista') pintarLista(b);
    else if (vista === 'episodio') pintarEpisodio(b);
    else if (vista === 'quiz') pintarQuiz(b);
    else if (vista === 'crear') pintarCrear(b);
  }

  // ---- Lista de episodios ----
  function pintarLista(b) {
    if (!datos) { b.innerHTML = '<div class="mgCard"><p>No pude cargar los episodios. Revisa tu conexión e inténtalo de nuevo.</p><button class="mgBtn" id="pcRe">🔄 Reintentar</button></div>'; document.getElementById('pcRe').onclick = () => cargarLista().then(pintar); return; }
    const eps = datos.episodios || [];
    const asigs = [...new Set(eps.map(e => e.asignatura))];
    const lista = eps.filter(e => !filtro || e.asignatura === filtro);
    const hechos = eps.filter(e => e.hecho).length;
    b.innerHTML =
      '<div class="mgCard"><h4>🎬 Escucha y mira para aprender</h4><p>Hay <b>podcasts</b>, donde Valentina entrevista a <b>Mateo</b>, nuestro experto en todas las asignaturas, y <b>contenido audiovisual</b>: videos y audios de tus profesores. ' +
      'Puedes pausar, volver a una frase o leer la transcripción. Al final, 3 preguntas: con 2 buenas ganas <b>1 📝</b> (una vez por episodio).</p>' +
      (window.MATEO_IA ? '<button class="mgBtn" id="pcMateo" style="background:#2c7fb8;border-color:#9fd3ff;margin-bottom:6px">🎤 Conversar con Mateo: ¡te habla con su voz!</button>' : '') +
      (!hayVoz ? '<p style="color:#ffb3a6">⚠️ Tu navegador no puede leer en voz alta. Igual puedes leer la transcripción y responder las preguntas.</p>' : '') +
      (isProf() ? '<p style="color:#9fe8ff">👩‍🏫 Modo profesor: crea episodios con el material de tu asignatura, o borra los que no te gusten (🗑️).</p><button class="mgBtn" id="pcNuevo">➕ Crear un episodio</button>' +
        (datos.ocultos ? ' <button class="mgBtn" id="pcRest">♻️ Restaurar los episodios iniciales borrados (' + datos.ocultos + ')</button>' : '') : '<p class="pcMeta">Escuchaste y aprobaste ' + hechos + ' de ' + eps.length + ' episodios.</p>') + '</div>' +
      '<div class="pcFil"><button data-f="" class="' + (filtro ? '' : 'sel') + '">Todas</button>' + asigs.map(a => '<button data-f="' + esc(a) + '" class="' + (filtro === a ? 'sel' : '') + '">' + esc(a) + '</button>').join('') + '</div>' +
      '<div class="pcList">' + (lista.length ? lista.map(e =>
        '<div class="pcEp' + (e.hecho ? ' hecho' : '') + '" role="button" tabindex="0" data-id="' + esc(e.id) + '">' +
        '<span class="pcAsig">' + esc(e.asignatura) + '</span>' + (e.hecho ? '<span class="pcOk">✅ Aprobado</span>' : '') +
        '<h5>' + esc(e.titulo) + '</h5>' + (e.resumen ? '<p>' + esc(e.resumen) + '</p>' : '') +
        '<span class="pcMeta">' + (e.tipo === 'audio' ? (FUENTES[e.fuente] || '🔊 Audio') + ' · ' + esc(e.experto) : '🎙️ Valentina + ' + esc(e.experto) + (e.minutos ? ' · ~' + e.minutos + ' min' : '')) + (e.preguntas ? ' · ' + e.preguntas + (e.preguntas === 1 ? ' pregunta' : ' preguntas') : '') + '</span>' +
        (isProf() ? '<button class="pcDel" data-del="' + esc(e.id) + '">🗑️ Borrar</button>' : '') + '</div>').join('')
        : '<div class="mgCard"><p>Todavía no hay episodios de esta asignatura.</p></div>') + '</div>';
    b.querySelectorAll('[data-f]').forEach(x => { x.onclick = () => { filtro = x.dataset.f; pintar(); }; });
    b.querySelectorAll('.pcEp').forEach(x => {
      const abrir = () => abrirEpisodio(x.dataset.id);
      x.onclick = e => { if (!e.target.closest('[data-del]')) abrir(); };
      x.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); abrir(); } };
    });
    b.querySelectorAll('[data-del]').forEach(x => { x.onclick = async e => { e.stopPropagation(); if (!confirmar(x, '¿Borrar?')) return; toast('🗑️ Episodio borrado'); await fetch('/api/podcast/episodio/' + encodeURIComponent(x.dataset.del), { method: 'DELETE', headers: tHeaders() }); await cargarLista(); pintar(); }; });
    const n = document.getElementById('pcNuevo'); if (n) n.onclick = () => { vista = 'crear'; pintar(); };
    const mt = document.getElementById('pcMateo'); if (mt) mt.onclick = () => window.MATEO_IA.abrir();
    const rs = document.getElementById('pcRest'); if (rs) rs.onclick = async () => { rs.disabled = true; await fetch('/api/podcast/restaurar', { method: 'POST', headers: tHeaders() }); toast('♻️ Episodios iniciales restaurados'); await cargarLista(); pintar(); };
  }
  function confirmar(btn, txt) {                        // sin diálogos del navegador: el primer toque arma, el segundo confirma
    if (btn.dataset.armado) return true;
    btn.dataset.armado = '1'; const t = btn.textContent; btn.textContent = txt + ' (toca de nuevo)';
    setTimeout(() => { if (btn.isConnected) { delete btn.dataset.armado; btn.textContent = t; } }, 3000);
    return false;
  }

  // ---- Reproductor ----
  async function abrirEpisodio(id) {
    detener();
    body().innerHTML = '<div class="mgCard"><p>Preparando el episodio… 🎙️</p></div>';
    try { const r = await fetch('/api/podcast/episodio/' + encodeURIComponent(id), { cache: 'no-store' }); ep = r.ok ? await r.json() : null; } catch (e) { ep = null; }
    if (!ep) { body().innerHTML = '<div class="mgCard"><p>No pude abrir el episodio.</p><button class="mgBtn" id="pcVolver">↩ Volver</button></div>'; document.getElementById('pcVolver').onclick = () => { vista = 'lista'; pintar(); }; return; }
    idx = 0; respuestas = []; resultado = null; vista = 'episodio'; pintar();
    try {                                                        // panel del profesor: cuántos podcasts y videos ve (estadisticas.js)
      if (sessionStorage.getItem('rol') === 'estudiante') fetch('/api/stats/evento', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: localStorage.getItem('rpgUserId') || '', tipo: ep.tipo === 'video' ? 'video' : 'podcast', id: String(id), titulo: ep.titulo || ep.title || '' }) }).catch(() => {});
    } catch (e) {}
  }
  const nombre = q => q === 'P' ? (ep.presentadora || 'Valentina') : (ep.experto || 'Experto');
  function pintarEpisodio(b) {
    const audio = ep.tipo === 'audio';
    const g = ep.guion || [];
    b.innerHTML =
      '<div class="mgCard"><div class="pcHead"><button class="mgBtn" id="pcVolver">↩ Episodios</button><span class="pcAsig">' + esc(ep.asignatura) + '</span></div>' +
      '<h4 style="margin:8px 0 4px">' + esc(ep.titulo) + '</h4>' + (ep.resumen ? '<p style="margin:0 0 6px">' + esc(ep.resumen) + '</p>' : '') +
      (audio
        ? (ep.descripcion ? '<p>' + esc(ep.descripcion) + '</p>' : '') + reproductorExterno(ep) +
          '<p class="pcMeta">' + (FUENTES[(ep.reproductor || {}).fuente] || '🔊 Audio') + ' · ' + esc(ep.experto) + '. Si no se reproduce, <a href="' + esc(ep.audioUrl) + '" target="_blank" rel="noopener">ábrelo aquí</a>.</p>'
        : '<div class="pcHead"><span class="pcHost P" id="pcHP"><i>🎙️</i>' + esc(nombre('P')) + '</span><span class="pcHost E" id="pcHE"><i>🎓</i>' + esc(nombre('E')) + '</span></div>' +
          '<div class="pcCtl"><button class="mgBtn" id="pcAnt" aria-label="Frase anterior">⏮</button><button class="mgBtn pcPlay" id="pcPlay">' + (sonando ? '⏸ Pausar' : (idx > 0 ? '▶ Seguir' : '▶ Escuchar')) + '</button><button class="mgBtn" id="pcSig" aria-label="Frase siguiente">⏭</button>' +
          '<span class="pcVel">' + [0.8, 1, 1.25, 1.5].map(v => '<button data-v="' + v + '" class="' + (vel === v ? 'sel' : '') + '">' + (v === 1 ? 'x1' : 'x' + String(v).replace('.', ',')) + '</button>').join(' ') + '</span></div>' +
          '<div class="pcBar"><i id="pcProg" style="width:' + Math.round(idx / Math.max(1, g.length) * 100) + '%"></i></div>') +
      '</div>' +
      (audio ? '' : '<div class="mgCard"><h4>📜 Transcripción <span class="pcMeta">(toca una frase para escucharla desde ahí)</span></h4><div class="pcTr" id="pcTr">' +
        g.map((l, i) => '<button class="pcL ' + l.q + (i === idx ? ' act' : '') + '" data-i="' + i + '"><b>' + esc(nombre(l.q)) + '</b><span>' + esc(l.t) + '</span></button>').join('') + '</div></div>') +
      ((ep.preguntas || []).length ? '<div class="mgCard"><p style="margin:0 0 6px">' + (audio ? 'Cuando termines de escuchar, responde las preguntas.' : 'Al terminar el episodio aparecen las preguntas. ¿Ya lo escuchaste?') + '</p><button class="mgBtn" id="pcIrQuiz">' + (ep.preguntas.length === 1 ? '📝 Responder la pregunta' : '📝 Responder las ' + ep.preguntas.length + ' preguntas') + '</button></div>' : '') +
      (audio || (!hayVoz && !vocesSrv().length) ? '' : '<details class="mgCard"><summary style="cursor:pointer;font-weight:bold">🗣️ Elegir las voces</summary><div id="pcVoces" style="margin-top:8px"></div></details>');
    document.getElementById('pcVolver').onclick = () => { detener(); if (ep.id === 'borrador') { vista = 'crear'; pintar(); return; } vista = 'lista'; cargarLista().then(pintar); };
    const q = document.getElementById('pcIrQuiz'); if (q) q.onclick = () => { detener(); vista = 'quiz'; pintar(); };
    if (audio) { const a = document.getElementById('pcAudio'); if (!a) return; a.onplay = () => { alAire = true; pausarMusica(); }; a.onpause = a.onended = () => { alAire = false; reanudarMusica(); }; return; }
    document.getElementById('pcPlay').onclick = () => { if (sonando) pausar(); else reproducir(idx); };
    document.getElementById('pcAnt').onclick = () => saltar(idx - 1);
    document.getElementById('pcSig').onclick = () => saltar(idx + 1);
    b.querySelectorAll('[data-v]').forEach(x => { x.onclick = () => { vel = +x.dataset.v; pref.set('vel', vel); b.querySelectorAll('[data-v]').forEach(y => y.classList.toggle('sel', y === x)); if (sonando && modoEstudio()) audioEl.playbackRate = vel; else if (sonando) reproducir(idx); }; });
    b.querySelectorAll('.pcL').forEach(x => { x.onclick = () => saltar(+x.dataset.i, true); });
    pintarVoces();
    marcar();
  }
  // reproductor de un episodio con enlace externo: el oficial de Spotify / YouTube / SoundCloud / Drive, o un <audio>
  function reproductorExterno(e) {
    const r = e.reproductor || { fuente: 'directo', directo: e.audioUrl };
    if (r.embed && /^https:\/\/(open\.spotify\.com|www\.youtube-nocookie\.com|w\.soundcloud\.com|drive\.google\.com)\//.test(r.embed)) {
      const alto = r.alto ? 'height:' + r.alto + 'px' : 'aspect-ratio:16/9;height:auto';
      return '<iframe src="' + esc(r.embed) + '" title="' + esc(e.titulo) + '" style="width:100%;' + alto + ';border:0;border-radius:12px;background:#0d0826" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>';
    }
    return '<audio id="pcAudio" controls preload="none" style="width:100%" src="' + esc(r.directo || e.audioUrl) + '"></audio>';
  }
  function pintarVoces() {
    const box = document.getElementById('pcVoces'); if (!box) return;
    let modo = '';
    if (vocesSrv().length && ep && ep.id !== 'borrador') {
      const m = modoVoz();
      modo = '<div class="pcTabs">' + vocesSrv().map(v => '<button data-modo="' + v + '" class="' + (m === v ? 'sel' : '') + '">' + VOCES_SRV[v][0] + (v === vocesSrv()[0] ? ' (recomendado)' : '') + '</button>').join('') +
        '<button data-modo="dispositivo" class="' + (m === 'dispositivo' ? 'sel' : '') + '">📱 Voces de mi dispositivo</button></div>';
      if (m !== 'dispositivo') {
        box.innerHTML = modo + '<p class="pcMeta" style="margin:0">' + VOCES_SRV[m][1] + '</p><button class="mgBtn" id="pcProbar" style="margin-top:6px">🔊 Probar las voces</button>';
        enlazarModo(box);
        document.getElementById('pcProbar').onclick = () => reproducir(0);
        return;
      }
    }
    if (!hayVoz) { box.innerHTML = modo + '<p class="pcMeta">Tu navegador no puede leer en voz alta.</p>'; enlazarModo(box); return; }
    if (!voces.length) { box.innerHTML = modo + '<p class="pcMeta">Tu dispositivo no tiene voces en español instaladas (o aún se están cargando). Puedes agregarlas en la configuración de idioma o voz de tu sistema.</p>'; enlazarModo(box); return; }
    box.innerHTML = '';
    const opt = rol => voces.map(v => '<option value="' + esc(v.voiceURI) + '"' + (vozPara(rol) === v ? ' selected' : '') + '>' + esc(v.name) + ' (' + esc(v.lang) + ')</option>').join('');
    box.innerHTML = modo + '<div class="pcVoces"><label>🎙️ Voz de ' + esc(nombre('P')) + '<select id="pcVP">' + opt('P') + '</select></label><label>🎓 Voz de ' + esc(nombre('E')) + '<select id="pcVE">' + opt('E') + '</select></label></div>' +
      '<p class="pcMeta" style="margin:6px 0 0">' + (!voces.some(esHombre) ? 'Tu dispositivo no trae una voz de hombre en español: para que se distingan, la voz de Mateo suena más grave.' : 'Tienes ' + voces.length + ' voces en español. Si eliges la misma para los dos, cambiamos el tono para que se distingan.') + '</p>' +
      '<button class="mgBtn" id="pcProbar" style="margin-top:6px">🔊 Probar las voces</button>';
    const cambio = () => { pref.set('vozP', document.getElementById('pcVP').value); pref.set('vozE', document.getElementById('pcVE').value); };
    document.getElementById('pcVP').onchange = cambio; document.getElementById('pcVE').onchange = cambio;
    ['pcVP', 'pcVE'].forEach(id => { document.getElementById(id).onkeydown = e => e.stopPropagation(); });
    enlazarModo(box);
    document.getElementById('pcProbar').onclick = () => {
      detener(); const t = ++token;
      decir('P', '¡Hola! Soy ' + nombre('P') + ', la presentadora.', t, () => decir('E', 'Y yo soy ' + nombre('E') + '. ¡Así sueno!', t, () => {}));
    };
  }
  function enlazarModo(box) {
    box.querySelectorAll('[data-modo]').forEach(x => { x.onclick = () => { const s2 = sonando, i = idx; detener(); pref.set('modo', x.dataset.modo); pintarVoces(); if (s2) reproducir(i); }; });
  }
  function decir(rol, texto, t, fin) {                // lee un texto (en frases cortas) con la voz del personaje
    const partes = trozos(texto); let k = 0;
    const voz = vozPara(rol), igual = mismaVoz();
    const sig = () => {
      if (t !== token) return;
      if (k >= partes.length) { fin(); return; }
      const u = new SpeechSynthesisUtterance(partes[k++]);
      if (voz) { u.voice = voz; u.lang = voz.lang; } else u.lang = 'es-CL';
      const grave = rol === 'E' && !esHombre(voz);       // sin voz de hombre (ej. Chrome en Android): Mateo suena más grave
      u.rate = vel * (rol === 'E' ? (grave ? 0.92 : 0.97) : (igual ? 1.05 : 1));
      u.pitch = rol === 'E' ? (grave ? 0.5 : 0.95) : (igual ? 1.2 : 1.05);
      let empezo = false;
      u.onstart = () => { empezo = true; };
      setTimeout(() => { if (!empezo && t === token && !SS.speaking) falloVoz(); }, 5000);   // si el dispositivo no logra hablar, no se queda pegado
      u.onend = () => { empezo = true; if (t === token) setTimeout(sig, 60); };
      u.onerror = ev => { if (t === token && ev.error !== 'interrupted' && ev.error !== 'canceled') setTimeout(sig, 60); };
      SS.speak(u);
    };
    sig();
  }
  // ---- voces de estudio (MP3 generados por el servidor) ----
  const audioEl = new Audio(), siguienteEl = new Audio();
  audioEl.preload = 'auto'; siguienteEl.preload = 'auto';
  const urlVoz = i => '/api/podcast/voz?ep=' + encodeURIComponent(ep.id) + '&i=' + i + '&v=' + modoVoz();
  function lineaEstudio(i, t, fin) {
    let listo = false;
    const respaldo = () => {                           // si el audio no llega, esa frase se lee con la voz del dispositivo
      if (listo || t !== token) return; listo = true; audioEl.pause();
      if (hayVoz) decir(ep.guion[i].q, ep.guion[i].t, t, fin); else fin();
    };
    audioEl.onended = () => { if (!listo && t === token) { listo = true; fin(); } };
    audioEl.onerror = respaldo;
    audioEl.src = urlVoz(i); audioEl.playbackRate = vel;
    const pr = audioEl.play(); if (pr && pr.catch) pr.catch(e => { if (e && e.name !== 'AbortError') respaldo(); });
    setTimeout(() => { if (t === token && !listo && audioEl.currentTime === 0 && audioEl.paused) respaldo(); }, 15000);
    if (i + 1 < ep.guion.length) siguienteEl.src = urlVoz(i + 1);   // precarga la siguiente frase
  }
  function reproducir(i) {
    if (!ep || !ep.guion || (!hayVoz && !modoEstudio())) return;
    const g = ep.guion;
    if (i >= g.length) i = 0;
    if (hayVoz) SS.cancel(); audioEl.pause(); const t = ++token;
    idx = Math.max(0, i); sonando = true; alAire = true; pausarMusica(); marcar();
    const una = () => {
      if (t !== token) return;
      if (idx >= g.length) { terminar(); return; }
      marcar();
      const sig = () => { if (t !== token) return; idx++; setTimeout(una, modoEstudio() ? 180 : 320); };
      if (modoEstudio()) lineaEstudio(idx, t, sig); else decir(g[idx].q, g[idx].t, t, sig);
    };
    una();
  }
  function falloVoz() {
    pausar();
    const tr = document.getElementById('pcTr');
    if (tr && !document.getElementById('pcFallo')) tr.insertAdjacentHTML('beforebegin', '<p id="pcFallo" style="color:#ffb3a6">⚠️ Este dispositivo no logró leer en voz alta (puede que no tenga voces en español instaladas). Puedes leer la transcripción y responder las preguntas igual.</p>');
  }
  function pausar() { token++; if (hayVoz) SS.cancel(); try { audioEl.pause(); } catch (e) {} sonando = false; alAire = false; reanudarMusica(); marcar(); }
  function detener() { pausar(); }
  function saltar(i, tocar) {
    if (!ep || !ep.guion) return;
    i = Math.max(0, Math.min(ep.guion.length - 1, i));
    if (sonando || tocar) reproducir(i); else { idx = i; marcar(); }
  }
  function terminar() {
    sonando = false; alAire = false; reanudarMusica(); idx = 0; marcar();
    if ((ep.preguntas || []).length && visible()) { toast('🎧 ¡Terminó el episodio! Ahora, las preguntas.'); vista = 'quiz'; pintar(); }
  }
  function marcar() {                                   // resalta la frase actual, quién habla y el progreso
    const tr = document.getElementById('pcTr'); if (!tr || !ep) return;
    tr.querySelectorAll('.pcL').forEach(x => x.classList.toggle('act', +x.dataset.i === idx));
    const act = tr.querySelector('.pcL.act');
    if (act && sonando) { const top = act.offsetTop - tr.offsetTop - 40; tr.scrollTo({ top, behavior: 'smooth' }); }
    const habla = sonando && ep.guion[idx] ? ep.guion[idx].q : '';
    const hp = document.getElementById('pcHP'), he = document.getElementById('pcHE');
    if (hp) hp.classList.toggle('hab', habla === 'P'); if (he) he.classList.toggle('hab', habla === 'E');
    const bt = document.getElementById('pcPlay'); if (bt) bt.textContent = sonando ? '⏸ Pausar' : (idx > 0 ? '▶ Seguir' : '▶ Escuchar');
    const pr = document.getElementById('pcProg'); if (pr) pr.style.width = Math.round(idx / Math.max(1, ep.guion.length) * 100) + '%';
  }
  function pausarMusica() { if (!window.SND || musicaAntes) return; musicaAntes = true; try { SND.stopMusic(); } catch (e) {} }
  function reanudarMusica() { if (!window.SND || !musicaAntes) return; musicaAntes = false; try { SND.startMusic(); } catch (e) {} }
  setInterval(() => { if ((sonando || alAire) && !visible()) { detener(); const a = document.getElementById('pcAudio'); if (a) a.pause(); alAire = false; } }, 400);   // al cerrar el panel se calla

  // ---- Preguntas ----
  function pintarQuiz(b) {
    const qs = ep.preguntas || [];
    b.innerHTML = '<div class="mgCard"><div class="pcHead"><button class="mgBtn" id="pcVolverEp">↩ Volver al episodio</button><span class="pcAsig">' + esc(ep.asignatura) + '</span></div><h4 style="margin:8px 0 2px">📝 ' + esc(ep.titulo) + '</h4><p class="pcMeta" style="margin:0">Con ' + Math.min(2, qs.length) + ' respuestas correctas ganas 1 📝 (una vez por episodio).</p></div>' +
      qs.map((x, i) => '<div class="mgCard pcQ"><p>' + (i + 1) + '. ' + esc(x.q) + '</p><div class="pcOpts">' + x.o.map((o, j) => {
        let cl = respuestas[i] === j ? 'sel' : '';
        if (resultado) { const d = resultado.detalle[i]; cl = j === d.correcta ? 'ok' : (respuestas[i] === j ? 'mal' : ''); }
        return '<button data-q="' + i + '" data-o="' + j + '" class="' + cl + '"' + (resultado ? ' disabled' : '') + '>' + String.fromCharCode(65 + j) + ') ' + esc(o) + '</button>';
      }).join('') + '</div>' + (resultado && resultado.detalle[i].explicacion ? '<div class="pcExp">' + (resultado.detalle[i].ok ? '✅ ' : '💡 ') + esc(resultado.detalle[i].explicacion) + '</div>' : '') + '</div>').join('') +
      '<div class="mgCard">' + (resultado ? '<p><b>' + esc(resultado.message) + '</b></p><button class="mgBtn" id="pcOtra">🎧 Escuchar otro episodio</button> <button class="mgBtn" id="pcRep">🔁 Intentar de nuevo</button>'
        : '<button class="mgBtn" id="pcEnviar"' + (respuestas.filter(v => v != null).length < qs.length ? ' disabled style="opacity:.6"' : '') + '>✅ Revisar mis respuestas</button>') + '<div class="pcMsg" id="pcMsg"></div></div>';
    document.getElementById('pcVolverEp').onclick = () => { vista = 'episodio'; pintar(); };
    b.querySelectorAll('[data-q]').forEach(x => { x.onclick = () => { respuestas[+x.dataset.q] = +x.dataset.o; pintar(); }; });
    const env = document.getElementById('pcEnviar'); if (env) env.onclick = enviarQuiz;
    const o = document.getElementById('pcOtra'); if (o) o.onclick = () => { vista = 'lista'; cargarLista().then(pintar); };
    const r = document.getElementById('pcRep'); if (r) r.onclick = () => { respuestas = []; resultado = null; pintar(); };
  }
  async function enviarQuiz() {
    const msg = document.getElementById('pcMsg');
    if (isProf()) {                                     // la profesora puede probar el quiz, pero no se guarda nada
      msg.textContent = 'Modo profesor: las respuestas no se guardan ni dan 📝.'; return;
    }
    try {
      const r = await fetch('/api/podcast/quiz', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId: uid(), id: ep.id, respuestas }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || 'Error de conexión');
      resultado = d;
      if (d.player) { me = d.player; try { drawHud(); } catch (e) {} }
      if (d.reward > 0) { toast('📝 +' + d.reward + ' anotación positiva'); if (window.SND) try { SND.play('coin'); } catch (e) {} }
      pintar();
    } catch (e) { msg.textContent = '⚠️ ' + e.message; }
  }

  // ---- Crear episodios (profesores) ----
  function pintarCrear(b) {
    const asigs = (datos && datos.asignaturas) || ['Matemática', 'Lenguaje', 'Historia', 'Ciencias'];
    const optA = sel => asigs.map(a => '<option' + (a === sel ? ' selected' : '') + '>' + esc(a) + '</option>').join('');
    let h = '<div class="mgCard"><div class="pcHead"><button class="mgBtn" id="pcVolver">↩ Episodios</button></div><h4 style="margin:8px 0 4px">➕ Crear un episodio</h4>' +
      '<div class="pcTabs"><button data-t="guion" class="' + (tabProfe === 'guion' ? 'sel' : '') + '">🤖 Desde mi material (con IA)</button><button data-t="audio" class="' + (tabProfe === 'audio' ? 'sel' : '') + '">🔗 Subir un audio propio</button></div>';
    if (tabProfe === 'guion' && !borrador) {
      h += '<p style="margin:0 0 8px">Pega el texto de tu material (guía, apunte o capítulo). La IA lo convierte en una entrevista entre Valentina y el experto, con 3 preguntas. ' +
        'Se usa <b>una sola llamada</b> a la IA: después lo escuchan todos sin gastar más. El experto siempre es <b>Mateo</b>. Antes de publicar podrás revisar y corregir el guion.</p>' +
        '<div class="pcForm"><label>Asignatura<select id="pcA">' + optA('') + '</select></label>' +
        '<label>Título (opcional)<input id="pcT" maxlength="90" placeholder="Ej: Las leyes de Newton"></label>' +
        '<label>Material (texto)<textarea id="pcTx" placeholder="Pega aquí el contenido… (también puedes cargar un archivo .txt)"></textarea></label>' +
        '<label style="font-weight:normal">📄 Cargar un archivo de texto (.txt)<input id="pcFile" type="file" accept=".txt,text/plain"></label>' +
        '<p class="pcMeta" style="margin:0">Desde un PDF o Word: selecciona el texto, cópialo y pégalo arriba. Se usan hasta ~3.000 palabras.</p>' +
        '<button class="mgBtn" id="pcGen" style="background:#e84393;border-color:#ffd1e0">🎙️ Generar el guion</button><div class="pcMsg" id="pcMsg"></div></div>';
    } else if (tabProfe === 'guion') {
      const e = borrador;
      h += '<p style="margin:0 0 8px">✏️ Revisa el guion: puedes corregir cualquier frase, cambiar quién habla o borrar turnos. Cuando esté listo, publícalo.</p>' +
        '<div class="pcForm"><label>Título<input id="pcT" maxlength="90" value="' + esc(e.titulo) + '"></label><label>Resumen<input id="pcR" maxlength="220" value="' + esc(e.resumen) + '"></label></div>' +
        '<h4 style="margin:10px 0 6px">Guion (' + e.guion.length + ' turnos)</h4><div class="pcEd">' + e.guion.map((l, i) =>
          '<div class="row"><select data-gq="' + i + '"><option value="P"' + (l.q === 'P' ? ' selected' : '') + '>Valentina</option><option value="E"' + (l.q === 'E' ? ' selected' : '') + '>' + esc(e.experto) + '</option></select>' +
          '<textarea data-gt="' + i + '">' + esc(l.t) + '</textarea><button class="mgBtn" data-gx="' + i + '" aria-label="Borrar turno">🗑️</button></div>').join('') + '</div>' +
        '<h4 style="margin:10px 0 6px">Preguntas</h4>' + e.preguntas.map((x, i) => '<div class="mgCard" style="margin-bottom:6px"><b>' + (i + 1) + '. ' + esc(x.q) + '</b><br>' + x.o.map((o, j) => (j === x.c ? '✅ ' : '▫️ ') + esc(o)).join('<br>') + '</div>').join('') +
        '<div class="pcTop"><button class="mgBtn" id="pcPub" style="background:#27ae60;border-color:#7dcea0">✅ Publicar el episodio</button><button class="mgBtn" id="pcProbarEp">▶ Escuchar el borrador</button><button class="mgBtn" id="pcDesc">✖ Descartar</button></div><div class="pcMsg" id="pcMsg"></div>';
    } else {
      h += '<p style="margin:0 0 8px">¿Tienes tu audio en otra página? Pega el enlace y se escuchará con su reproductor oficial, sin ocupar espacio del juego. ' +
        'Sirven: <b>Spotify</b> (episodio o podcast), <b>YouTube</b> (video o lista), <b>SoundCloud</b>, <b>Google Drive</b> (compartido con «cualquier persona con el enlace»), <b>Dropbox</b> o un enlace directo a un MP3.</p>' +
        '<div class="pcForm"><label>Asignatura<select id="pcA">' + optA('') + '</select></label><label>Título<input id="pcT" maxlength="90"></label>' +
        '<label>Tu nombre<input id="pcX" maxlength="40" placeholder="Ej: Profesora Sole"></label>' +
        '<label>Enlace del audio<input id="pcU" maxlength="600" placeholder="https://open.spotify.com/episode/…  ·  https://youtu.be/…  ·  https://drive.google.com/file/d/…"></label>' +
        '<div id="pcPrev"></div>' +
        '<label>Descripción (opcional)<textarea id="pcD" style="min-height:70px" maxlength="600"></textarea></label>' +
        '<details class="mgCard" style="margin:0"><summary style="cursor:pointer;font-weight:bold">📝 Preguntas para ganar la 📝 (opcional)</summary>' +
        '<p class="pcMeta" style="margin:6px 0">Escribe hasta 3 preguntas sobre el audio, con 4 alternativas, y marca la correcta. Con 2 buenas el estudiante gana 1 📝. Si las dejas vacías, el episodio no tiene preguntas.</p>' +
        [0, 1, 2].map(i => '<div class="mgCard" style="margin-bottom:6px"><label>Pregunta ' + (i + 1) + '<input data-pq="' + i + '" maxlength="300"></label>' +
          [0, 1, 2, 3].map(j => '<label style="flex-direction:row;align-items:center;gap:6px;font-weight:normal"><input type="radio" name="pc' + i + '" data-pc="' + i + '" value="' + j + '"' + (j === 0 ? ' checked' : '') + ' aria-label="Marcar como correcta"><input data-po="' + i + '-' + j + '" maxlength="160" placeholder="Alternativa ' + String.fromCharCode(65 + j) + (j === 0 ? ' (marca con el círculo la correcta)' : '') + '" style="flex:1"></label>').join('') +
          '<label style="font-weight:normal">Explicación (opcional)<input data-pe="' + i + '" maxlength="300"></label></div>').join('') + '</details>' +
        '<button class="mgBtn" id="pcGuardarAudio" style="background:#27ae60;border-color:#7dcea0">✅ Publicar el audio</button><div class="pcMsg" id="pcMsg"></div></div>';
    }
    b.innerHTML = h + '</div>';
    b.querySelectorAll('input,textarea,select').forEach(x => { x.onkeydown = e => e.stopPropagation(); });   // escribir no mueve al personaje
    document.getElementById('pcVolver').onclick = () => { detener(); vista = 'lista'; cargarLista().then(pintar); };
    b.querySelectorAll('[data-t]').forEach(x => { x.onclick = () => { tabProfe = x.dataset.t; pintar(); }; });
    const msg = t => { const m = document.getElementById('pcMsg'); if (m) m.textContent = t; };
    const f = document.getElementById('pcFile');
    if (f) f.onchange = () => { const file = f.files[0]; if (!file) return; const rd = new FileReader(); rd.onload = () => { document.getElementById('pcTx').value = String(rd.result || '').slice(0, 40000); }; rd.readAsText(file); };
    const gen = document.getElementById('pcGen');
    if (gen) gen.onclick = async () => {
      gen.disabled = true; msg('⏳ Escribiendo el guion con la IA… (puede tardar hasta un minuto)');
      try {
        const r = await fetch('/api/podcast/generar', { method: 'POST', headers: tHeaders(), body: JSON.stringify({ asignatura: document.getElementById('pcA').value, titulo: document.getElementById('pcT').value, texto: document.getElementById('pcTx').value }) });
        const d = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(d.error || 'No se pudo generar.');
        borrador = d.episodio; if (d.recortado) toast('El material era muy largo: se usó la primera parte.');
        pintar();
      } catch (e) { msg('⚠️ ' + e.message); gen.disabled = false; }
    };
    if (borrador && tabProfe === 'guion') {
      const leer = () => {                              // toma lo que la profesora corrigió
        borrador.titulo = document.getElementById('pcT').value; borrador.resumen = document.getElementById('pcR').value;
        b.querySelectorAll('[data-gq]').forEach(x => { borrador.guion[+x.dataset.gq].q = x.value; });
        b.querySelectorAll('[data-gt]').forEach(x => { borrador.guion[+x.dataset.gt].t = x.value; });
      };
      b.querySelectorAll('[data-gx]').forEach(x => { x.onclick = () => { leer(); borrador.guion.splice(+x.dataset.gx, 1); pintar(); }; });
      document.getElementById('pcDesc').onclick = e => { if (!confirmar(e.target, '¿Descartar?')) return; borrador = null; pintar(); };
      document.getElementById('pcProbarEp').onclick = () => { leer(); ep = Object.assign({ id: 'borrador', preguntas: [] }, borrador, { preguntas: [] }); idx = 0; vista = 'episodio'; pintar(); setTimeout(() => reproducir(0), 50); };
      document.getElementById('pcPub').onclick = async ev => {
        leer(); ev.target.disabled = true; msg('Publicando…');
        try {
          const r = await fetch('/api/podcast/guardar', { method: 'POST', headers: tHeaders(), body: JSON.stringify(Object.assign({ tipo: 'guion' }, borrador)) });
          const d = await r.json().catch(() => ({}));
          if (!r.ok) throw new Error(d.error || 'No se pudo publicar.');
          borrador = null; toast('🎙️ ¡Episodio publicado!'); vista = 'lista'; await cargarLista(); pintar();
        } catch (e) { msg('⚠️ ' + e.message); ev.target.disabled = false; }
      };
    }
    const pu = document.getElementById('pcU');
    if (pu) {                                            // al pegar el enlace se muestra cómo se va a reproducir
      let tm = null;
      const revisar = async () => {
        const prev = document.getElementById('pcPrev'), url = pu.value.trim();
        if (!prev) return;                               // ya se publicó o se cerró el formulario
        if (!url) { prev.innerHTML = ''; return; }
        try {
          const r = await fetch('/api/podcast/enlace', { method: 'POST', headers: tHeaders(), body: JSON.stringify({ url }) });
          const d = await r.json();
          if (!prev.isConnected) return;
          prev.innerHTML = d.ok ? '<p class="pcMeta" style="color:#7dff9b;margin:0 0 6px">✅ Reconocido: ' + (FUENTES[d.reproductor.fuente] || '🔊 Audio') + '. Así se verá:</p>' + reproductorExterno({ reproductor: d.reproductor, audioUrl: url, titulo: 'Vista previa' })
            : '<p class="pcMeta" style="color:#ffb3a6;margin:0">⚠️ No reconocí ese enlace. En Spotify usa el enlace de un <b>episodio</b> o <b>podcast</b> (⋯ › Compartir › Copiar enlace). Apple Podcasts, Instagram o TikTok no se pueden reproducir aquí.</p>';
        } catch (e) { prev.innerHTML = ''; }
      };
      pu.oninput = () => { clearTimeout(tm); tm = setTimeout(revisar, 500); };
    }
    const preguntasForm = () => [0, 1, 2].map(i => {
      const q = (b.querySelector('[data-pq="' + i + '"]').value || '').trim();
      const o = [0, 1, 2, 3].map(j => (b.querySelector('[data-po="' + i + '-' + j + '"]').value || '').trim());
      const marcada = +((b.querySelector('[data-pc="' + i + '"]:checked') || {}).value || 0);
      if (!q) return null;
      const op = o.map((t, j) => ({ t, j })).filter(x => x.t);   // las alternativas vacías se quitan
      return { q, o: op.map(x => x.t), c: Math.max(0, op.findIndex(x => x.j === marcada)), e: (b.querySelector('[data-pe="' + i + '"]').value || '').trim(), ok: op.some(x => x.j === marcada) && op.length >= 2 };
    }).filter(Boolean);
    const ga = document.getElementById('pcGuardarAudio');
    if (ga) ga.onclick = async () => {
      const pqs = preguntasForm();
      if (pqs.some(x => !x.ok)) { msg('⚠️ Cada pregunta necesita al menos 2 alternativas, y la marcada como correcta no puede estar vacía.'); return; }
      ga.disabled = true; msg('Publicando…');
      try {
        const r = await fetch('/api/podcast/guardar', { method: 'POST', headers: tHeaders(), body: JSON.stringify({ tipo: 'audio', asignatura: document.getElementById('pcA').value, titulo: document.getElementById('pcT').value, experto: document.getElementById('pcX').value, autor: document.getElementById('pcX').value, audioUrl: document.getElementById('pcU').value, descripcion: document.getElementById('pcD').value, preguntas: pqs.map(({ ok, ...x }) => x) }) });
        const d = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(d.error || 'No se pudo publicar.');
        toast('🔊 ¡Audio publicado!'); vista = 'lista'; await cargarLista(); pintar();
      } catch (e) { msg('⚠️ ' + e.message); ga.disabled = false; }
    };
  }

  window.PODCAST = { abrir: abrirSala, alAire: () => alAire, setAlAire: v => { alAire = !!v; } };   // setAlAire: lo usa «Hablar con Mateo» (mateo_ia.js)
})();
