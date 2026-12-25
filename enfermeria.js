// ===== ENFERMERÍA DEL COLEGIO · 1.er piso (puerta entre los baños y el mural) · primeros auxilios =====
// Se carga al final de index.html, DESPUÉS de misiones_sectores.js y minijuegos_mapa.js:  <script src="enfermeria.js"></script>
// Usa del juego: MAPS, cur, p, T, ctx, rect, frame, drawPerson, skinOf, dibujarLlaves, toast, say, LOGROS.
//
// La enfermera Carmen entrega las 5 misiones del sector «enfermeria» (las define el servidor en logros.js, como las de los
// otros sectores: cada una paga 1 o 2 📝, se renuevan cada 30 minutos y con las 5 se gana la medalla 14, CORAZÓN VALIENTE ❤️‍🩹).
//   enf_rcp      ¡RCP a un compañero!        (ACTUAR: pedir ayuda, compresiones al ritmo correcto y DEA)
//   enf_atora    Compañera atragantada        (ACTUAR: señal de atragantamiento, golpes en la espalda y maniobra de Heimlich)
//   enf_herida   Heridas y sangrado de nariz  (ACTUAR: presión directa, limpieza y la cabeza hacia ADELANTE)
//   enf_llamada  Llamada al SAMU 131          (ACTUAR: marcar el número y responder a la operadora)
//   enf_casos    ¿Qué hago si…?               (8 emergencias del colegio, hay que acertar 6)
// Las misiones de ACTUAR son escenas por ACTOS: en cada acto el estudiante decide qué hacer (si se equivoca ve por qué y lo
// intenta de nuevo) o actúa con el botón A / ESPACIO (comprimir el pecho, dar golpes, mantener la presión, marcar el teléfono).
(function () {
  'use strict';
  const L = window.LOGROS;
  if (!L || !MAPS.piso2 || MAPS.enfermeria) return;
  const ROOM = 'enfermeria';
  const escT = L.escT, snd = L.snd;
  const $ = id => document.getElementById(id);
  const mezclar = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // =============================================================================================
  //  LA SALA (15 × 11). Los muebles se declaran aquí y bloquean el paso con la casilla 'A' (se dibujan en este archivo).
  // =============================================================================================
  const MUEBLES = [
    { t: 'vitrina',   x: 1,  y: 1, w: 2, h: 1 },     // vitrina con insumos (gasas, vendas, suero…)
    { t: 'lavamanos', x: 4,  y: 1, w: 1, h: 1 },
    { t: 'escritorio', x: 10, y: 1, w: 3, h: 1 },    // escritorio de la enfermera con computador y teléfono
    { t: 'archivero', x: 13, y: 1, w: 1, h: 1 },
    { t: 'camilla',   x: 1,  y: 3, w: 2, h: 1, ocupada: true },   // un compañero descansa aquí
    { t: 'biombo',    x: 3,  y: 4, w: 1, h: 1 },
    { t: 'camilla',   x: 1,  y: 5, w: 2, h: 1 },
    { t: 'ruedas',    x: 1,  y: 8, w: 1, h: 1 },     // silla de ruedas
    { t: 'maniqui',   x: 6,  y: 6, w: 3, h: 1 },     // colchoneta con el maniquí para practicar RCP
    { t: 'sillas',    x: 13, y: 4, w: 1, h: 3 },     // sala de espera
    { t: 'balanza',   x: 11, y: 9, w: 1, h: 1 },
    { t: 'planta',    x: 1,  y: 9, w: 1, h: 1 },
    { t: 'planta',    x: 13, y: 9, w: 1, h: 1 },
    // espacios nuevos de los lados (sala de 23): x negativo = a la izquierda de la medida antigua, 15-17 = a la derecha
    { t: 'vitrina',   x: -3, y: 1, w: 2, h: 1 },
    { t: 'camilla',   x: -3, y: 3, w: 2, h: 1 },
    { t: 'biombo',    x: -1, y: 3, w: 1, h: 1 },
    { t: 'camilla',   x: -3, y: 5, w: 2, h: 1, ocupada: true },
    { t: 'ruedas',    x: -3, y: 7, w: 1, h: 1 },
    { t: 'planta',    x: -3, y: 9, w: 1, h: 1 },
    { t: 'lavamanos', x: 15, y: 1, w: 1, h: 1 },
    { t: 'archivero', x: 16, y: 1, w: 1, h: 1 },
    { t: 'archivero', x: 17, y: 1, w: 1, h: 1 },
    { t: 'sillas',    x: 17, y: 4, w: 1, h: 3 },
    { t: 'balanza',   x: 16, y: 8, w: 1, h: 1 },
    { t: 'planta',    x: 17, y: 9, w: 1, h: 1 }
  ];
  // La sala mide 23 × 11: los muebles están declarados en la medida antigua (15) y se corren O casillas al centro
  // (en el mapa y al dibujarlos); en las cuatro esquinas nuevas van plantas.
  const O = 4, ANCHO = 23;
  window.SALA_ENFER = { MUEBLES, O };   // 🧊 lo usa el 3D (hall3d.js) para armar los muebles como objetos
  const EXTRA = [];   // (las esquinas nuevas ya tienen muebles en MUEBLES)
  const filas = Array.from({ length: 11 }, (_, y) => Array.from({ length: ANCHO }, (_, x) => (y === 0 || y === 10 || x === 0 || x === ANCHO - 1) ? '#' : '.'));
  filas[10][7 + O] = 'E';
  MUEBLES.forEach(m => { for (let dy = 0; dy < m.h; dy++) for (let dx = 0; dx < m.w; dx++) filas[m.y + dy][m.x + O + dx] = 'A'; });
  EXTRA.forEach(([x, y]) => { filas[y][x] = 'A'; });
  MAPS[ROOM] = {
    rows: filas.map(r => r.join('')), fl: ['#eef7f6', '#e1efed'], wall: '#5aa9a0', trim: '#3f857d',
    hint: '🏥 Enfermería · habla con la enfermera Carmen: tiene 5 misiones de primeros auxilios · mira el DEA 💚 y el maniquí de RCP · salida abajo',
    warps: { '11,10': ['piso2', 12, 2, 'down'] }
  };

  // Puerta nueva en el 1.er piso: en la fila de arriba, entre la puerta de los baños (x=3) y el mural (x=10 a 12)
  const PX = 12;   // (1.er piso de 23 de ancho)
  MAPS.piso2.rows[1] = MAPS.piso2.rows[1].slice(0, PX) + 'E' + MAPS.piso2.rows[1].slice(PX + 1);
  MAPS.piso2.warps[PX + ',1'] = [ROOM, 11, 9, 'up'];
  MAPS.piso2.hint += ' · 🏥 enfermería (entre los baños y el mural)';

  // ---------------------------------------------------------------------------------------------
  //  Dibujo de la sala
  // ---------------------------------------------------------------------------------------------
  const rr = (x, y, w, h, r, fill, stroke) => {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke(); }
  };
  const elipse = (cx, cy, rx, ry, fill) => { ctx.fillStyle = fill; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); };
  const cruz = (cx, cy, s, c) => { rect(cx - s / 6, cy - s / 2, s / 3, s, c); rect(cx - s / 2, cy - s / 6, s, s / 3, c); };
  const txt = (t, x, y, size, color, align) => { ctx.save(); ctx.font = 'bold ' + size + 'px Courier New'; ctx.textAlign = align || 'center'; ctx.fillStyle = color; ctx.fillText(t, x, y); ctx.restore(); };
  // persona acostada boca arriba (cabeza a la izquierda) dentro del rectángulo x, y (alto 32·esc)
  function acostada(x, y, body, hair, esc) {
    ctx.save(); ctx.translate(x, y + 32 * esc); ctx.rotate(-Math.PI / 2); ctx.scale(esc, esc);
    try { drawPerson(0, 0, body, hair, 'down', false); } catch (e) {}
    ctx.restore();
  }

  function paredes() {
    // letrero con la cruz roja
    rr(7.5 * T - 60, 4, 120, 20, 6, '#ffffff', '#3f857d');
    cruz(7.5 * T - 46, 14, 12, '#e53935');
    txt('ENFERMERÍA', 7.5 * T + 8, 18, 10, '#2f6f68');
    // afiche de RCP
    rr(T + 4, 3, 2 * T - 8, T - 8, 3, '#fffdf5', '#c0392b');
    txt('RCP', T + 18, 14, 8, '#c0392b');
    ctx.save(); ctx.font = '11px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('❤️', 2 * T + 14, 15); ctx.restore();
    txt('30 x 100-120', 2 * T, 22, 6, '#333');
    // espejo sobre el lavamanos
    rr(4 * T + 7, 4, 18, 18, 3, '#cfe8f0', '#8aa');
    rect(4 * T + 10, 7, 3, 9, 'rgba(255,255,255,.8)');
    // dispensador de alcohol gel
    rr(5 * T + 3, 6, 9, 16, 2, '#f5f5f5', '#9aa'); rect(5 * T + 5, 14, 5, 5, '#7fd3e6');
    // números de emergencia sobre el escritorio
    rr(10 * T + 2, 1, 22, 21, 3, '#fffdf5', '#2c3e50'); rr(12 * T - 2, 1, T + 4, 21, 3, '#fffdf5', '#2c3e50');   // a los lados del monitor
    txt('131', 10 * T + 13, 10, 7, '#c0392b'); txt('🚑', 10 * T + 13, 19, 7, '#c0392b');
    txt('132 🚒', 12.5 * T + 2, 10, 6, '#d35400'); txt('133 🚓', 12.5 * T + 2, 19, 6, '#1e8449');
    // DEA (desfibrilador) en la pared, con su luz que parpadea
    rr(13 * T + 3, 2, T - 6, T - 6, 3, '#1e8449', '#145a32');
    rr(13 * T + 7, 6, T - 14, 13, 2, '#eafaf1');
    ctx.save(); ctx.font = '9px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('⚡', 13.5 * T, 16); ctx.restore();
    txt('DEA', 13.5 * T, 25, 6, '#fff');
    if ((frame >> 5) % 2) rect(13 * T + T - 9, 4, 3, 3, '#7dff9b');
  }

  const DIB = {
    vitrina(m) {
      const X = m.x * T, Y = m.y * T, W = m.w * T;
      rr(X + 1, Y - 6, W - 2, T + 4, 3, '#dfe7ea', '#8fa4aa');
      rect(X + 4, Y - 3, W - 8, T - 3, '#f4fbfd');
      rect(X + 4, Y + 8, W - 8, 2, '#8fa4aa'); rect(X + 4, Y + 18, W - 8, 2, '#8fa4aa');
      [['#ffffff', '#e53935'], ['#e8f6ff', '#2980b9'], ['#ffffff', '#e53935']].forEach(([c, k], i) => { rect(X + 7 + i * 18, Y - 1, 12, 8, c); cruz(X + 13 + i * 18, Y + 3, 6, k); });
      for (let i = 0; i < 6; i++) rect(X + 7 + i * 9, Y + 11, 5, 7, ['#7fd3e6', '#f5f5f5', '#f8c471'][i % 3]);   // frascos de suero y alcohol
      for (let i = 0; i < 4; i++) rr(X + 8 + i * 13, Y + 21, 10, 6, 2, '#ffffff', '#ccc');                    // rollos de venda
      rect(X + W / 2 - 1, Y - 3, 2, T - 3, 'rgba(143,164,170,.6)');
    },
    lavamanos(m) {
      const X = m.x * T, Y = m.y * T;
      rr(X + 4, Y + 4, T - 8, 14, 5, '#ffffff', '#9aa'); elipse(X + 16, Y + 10, 8, 4, '#cfe8f0');
      rect(X + 15, Y + 1, 3, 7, '#9aa'); rect(X + 12, Y + 1, 9, 2, '#9aa');
      rect(X + 13, Y + 18, 6, 10, '#d5dbdb');
    },
    escritorio(m) {
      const X = m.x * T, Y = m.y * T, W = m.w * T;
      rect(X + 1, Y + 6, W - 2, T - 8, '#c49a6c'); rect(X + 1, Y + 6, W - 2, 5, '#dcb88f');
      rect(X + 4, Y + T - 4, 4, 4, '#7a5230'); rect(X + W - 8, Y + T - 4, 4, 4, '#7a5230');
      rr(X + 30, Y - 8, 26, 18, 2, '#2c3e50'); rect(X + 32, Y - 6, 22, 13, '#a9dcf5'); rect(X + 41, Y + 10, 4, 3, '#2c3e50');
      if ((frame >> 4) % 3) { rect(X + 35, Y - 3, 10, 2, '#e74c3c'); rect(X + 35, Y + 1, 15, 1, '#fff'); }       // ficha de atención en la pantalla
      rect(X + 6, Y + 12, 16, 11, '#ffffff'); rect(X + 8, Y + 14, 12, 1, '#999'); rect(X + 8, Y + 17, 10, 1, '#999');   // papeles
      rr(X + W - 26, Y + 12, 14, 9, 2, '#34495e'); rect(X + W - 24, Y + 10, 10, 3, '#2c3e50');              // teléfono
      elipse(X + W - 6, Y + 16, 4, 4, '#ffffff'); rect(X + W - 8, Y + 14, 4, 1, '#e53935');                    // taza
    },
    archivero(m) {
      const X = m.x * T, Y = m.y * T;
      rect(X + 3, Y + 2, T - 6, T - 3, '#95a5a6'); [0, 1, 2].forEach(i => { rect(X + 5, Y + 4 + i * 9, T - 10, 7, '#bdc3c7'); rect(X + 13, Y + 7 + i * 9, 6, 2, '#7f8c8d'); });
    },
    camilla(m) {
      const X = m.x * T, Y = m.y * T, W = m.w * T;
      rect(X + 4, Y + T - 6, 3, 6, '#7f8c8d'); rect(X + W - 7, Y + T - 6, 3, 6, '#7f8c8d');
      rr(X + 2, Y + 6, W - 4, T - 12, 4, '#7fb3d5');
      rr(X + 4, Y + 8, W - 8, T - 16, 3, '#ffffff');
      rr(X + 5, Y + 9, 12, T - 18, 3, '#eaf2f8', 'rgba(0,0,0,.1)');      // almohada
      if (m.ocupada) {
        acostada(X + 6, Y + 1, '#2980b9', '#3b2412', 0.95);
        rr(X + 30, Y + 9, W - 34, T - 18, 3, '#a9cce3');                // frazada
        if ((frame >> 6) % 2) txt('z', X + 16, Y + 4 - ((frame >> 3) % 4), 8, '#2f6f68');
      }
    },
    biombo(m) {
      const X = m.x * T, Y = m.y * T;
      [0, 1, 2].forEach(i => { rect(X + 3 + i * 9, Y + 2, 8, T - 6, '#b8e0d2'); rect(X + 3 + i * 9, Y + 2, 8, 2, '#7fb8a4'); rect(X + 4 + i * 9, Y + T - 4, 2, 4, '#7f8c8d'); });
    },
    ruedas(m) {
      const X = m.x * T, Y = m.y * T;
      ctx.strokeStyle = '#555'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X + 10, Y + 22, 8, 0, Math.PI * 2); ctx.arc(X + 24, Y + 22, 8, 0, Math.PI * 2); ctx.stroke();
      rect(X + 7, Y + 12, 18, 6, '#2e86c1'); rect(X + 7, Y + 3, 4, 13, '#2e86c1'); rect(X + 23, Y + 18, 6, 2, '#555');
    },
    maniqui(m) {
      const X = m.x * T, Y = m.y * T, W = m.w * T;
      rr(X + 2, Y + 4, W - 4, T - 6, 4, '#3d7fc1'); rr(X + 4, Y + 6, W - 8, T - 10, 3, '#4f93d6');
      elipse(X + 22, Y + 16, 8, 8, '#f0c8a0');                                         // cabeza
      rr(X + 30, Y + 7, 40, 18, 6, '#f0c8a0');                                         // torso
      const k = 0.5 + 0.5 * Math.sin(frame / 8);
      elipse(X + 46, Y + 16, 3 + k, 3 + k, '#e74c3c');                                 // marca del centro del pecho
      txt('RCP', X + W - 12, Y + 19, 7, '#fff');
    },
    sillas(m) {
      const X = m.x * T;
      for (let i = 0; i < m.h; i++) { const Y = (m.y + i) * T; rr(X + 6, Y + 6, 20, 18, 4, '#5dade2'); rect(X + 22, Y + 4, 5, 22, '#2e86c1'); rect(X + 8, Y + 24, 3, 5, '#555'); rect(X + 20, Y + 24, 3, 5, '#555'); }
    },
    balanza(m) {
      const X = m.x * T, Y = m.y * T;
      rr(X + 6, Y + 18, 20, 10, 2, '#ecf0f1', '#95a5a6'); rect(X + 14, Y + 2, 4, 17, '#bdc3c7'); rr(X + 10, Y, 12, 6, 2, '#ecf0f1', '#95a5a6');
    },
    planta(m) {
      const X = m.x * T, Y = m.y * T;
      ['#7fb08f', '#5e9c78', '#8cc29f'].forEach((c, i) => elipse(X + 16 + (i - 1) * 7, Y + 11 - (i === 1 ? 4 : 0), 6, 11, c));
      rr(X + 9, Y + 18, 14, 12, 3, '#e0a483');
    }
  };
  function sala() {
    EXTRA.forEach(([x, y]) => { try { DIB.planta({ x, y, w: 1, h: 1 }); } catch (e) {} });
    ctx.save(); ctx.translate(O * T, 0);   // todo lo declarado en la medida antigua, corrido al centro
    try { paredes(); MUEBLES.forEach(m => { try { DIB[m.t](m); } catch (e) {} }); } finally { ctx.restore(); }
  }
  function puertaPiso2() {                               // la puerta en el pasillo del 1.er piso: blanca con cruz roja y letrero
    const X = PX * T, Y = T;
    rect(X + 2, Y + 1, T - 4, T - 1, '#ecf0f1'); rect(X + 5, Y + 4, T - 10, 12, '#bfe9f5'); cruz(X + T / 2, Y + 10, 9, '#e53935');
    rect(X + T - 9, Y + 19, 3, 3, '#7f8c8d');
    ctx.save(); ctx.strokeStyle = 'rgba(229,57,53,' + (0.4 + 0.35 * Math.sin(frame / 12)).toFixed(2) + ')'; ctx.lineWidth = 2; ctx.strokeRect(X + 1.5, Y + 1.5, T - 3, T - 3); ctx.restore();
    rr(X + T / 2 - 42, 6, 84, 15, 4, '#ffffff', '#c0392b'); txt('🏥 ENFERMERÍA', X + T / 2, 17, 8, '#c0392b');
  }
  const _ll = dibujarLlaves;
  dibujarLlaves = function () {
    _ll.apply(this, arguments);
    try { if (cur === ROOM) sala(); else if (cur === 'piso2') puertaPiso2(); } catch (e) { console.error(e); }
  };

  // =============================================================================================
  //  PERSONAJES
  // =============================================================================================
  const carmen = L.npcSector(ROOM, { sector: ROOM, x: 15, y: 2, dir: 'down', name: 'Enfermera Carmen', body: '#f4f7f9', hair: '#3b2412', uniform: 'enfermera',
    intro: 'En una emergencia: calma, lugar seguro, AVISAR a un adulto y llamar al 131. Tus manos pueden salvar una vida. ❤️‍🩹',
    lines: ['...'] });
  if (carmen) {
    const BIENVENIDA = '¡Hola! Soy Carmen, la enfermera del colegio. 🏥 Aquí atendemos golpes, heridas y malestares… ¡y también aprendemos primeros auxilios!';
    const SABER = [
      'En una emergencia, lo primero es mantener la calma, fijarse que el lugar sea seguro y AVISAR a un adulto. 🙋',
      'Apréndete los números: 131 ambulancia (SAMU) 🚑, 132 Bomberos 🚒 y 133 Carabineros 🚓.',
      'Tú también puedes salvar una vida: si alguien no responde y no respira, con RCP y el DEA (el aparato verde de la pared 💚) lo mantienes con vida hasta que llegue la ambulancia.'
    ];
    const MISIONES = [
      'Tengo 5 misiones para ti. Cuatro son para ACTUAR, como en un simulacro de verdad: RCP, atragantamiento, heridas y la llamada al 131. La quinta es de casos: ¿qué hago si…? 🤔',
      'Toca «Ver las misiones» y elige una. ¡Con las 5 ganas la medalla CORAZÓN VALIENTE ❤️‍🩹!'
    ];
    let veces = 0;
    carmen.script = () => {
      carmen.go = true;
      const primera = veces++ === 0;
      return { lines: [BIENVENIDA].concat(primera ? SABER : [SABER[(veces - 1) % SABER.length]], MISIONES) };
    };
  }
  (MAPS[ROOM].npcs = MAPS[ROOM].npcs || []).push(
    { x: 16, y: 5, dir: 'down', name: 'Matías (1°M)', body: '#e67e22', hair: '#2d1b0e', lines: [
      'Me torcí el tobillo jugando a la pelota. 🦶 La enfermera me puso hielo envuelto en un paño y me dijo que dejara el pie en alto.',
      'Nunca pongas el hielo directo sobre la piel: puede quemar. Y si duele mucho o no puedes pisar, hay que ir al médico.',
      'Lo bueno es que avisé altiro. ¡Si te pasa algo, avisa a un adulto aunque parezca poco!'] },
    { x: 13, y: 7, dir: 'up', name: 'Josefa (2°M)', body: '#8e44ad', hair: '#111', lines: [
      '¡Hola! Estoy practicando RCP con el maniquí. 💪 Las manos van en el CENTRO del pecho, una sobre la otra, con los brazos rectos.',
      'Hay que hundir el pecho unos 5 centímetros y apretar rápido: entre 100 y 120 veces por minuto. ¡Es más rápido de lo que crees!',
      'Si no sabes dar respiraciones, igual sirve hacer solo compresiones. Lo peor es no hacer nada.'] }
  );

  // =============================================================================================
  //  MOTOR DE ESCENAS (las misiones de ACTUAR)
  // =============================================================================================
  const W = 480, H = 270;
  function conCtx(g, fn) { const old = ctx; ctx = g; try { fn(); } catch (e) {} finally { ctx = old; } }
  function figura(g, x, y, body, hair, dir, walk, skin, esc) {
    esc = esc || 2; g.save(); g.translate(x, y); g.scale(esc, esc); conCtx(g, () => drawPerson(0, 0, body, hair, dir || 'down', !!walk, skin)); g.restore();
  }
  function yoFig(g, x, y, dir, walk) { let sk = null; try { sk = skinOf(); } catch (e) {} figura(g, x, y, '#e74c3c', '#3b2412', dir, walk, sk); }
  function tendido(g, x, y, body, hair) {             // acostado boca arriba, cabeza a la izquierda (ocupa 64 × 64)
    g.save(); g.translate(x, y + 64); g.rotate(-Math.PI / 2); g.scale(2, 2); conCtx(g, () => drawPerson(0, 0, body, hair, 'down', false)); g.restore();
  }
  const pecho = v => ({ x: v.x + 36, y: v.y + 32 });  // centro del pecho de alguien tendido
  function emo(g, e, x, y, s) { g.save(); g.font = (s || 22) + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, x, y); g.restore(); }
  function letra(g, t, x, y, o) {
    o = o || {}; g.save(); g.font = 'bold ' + (o.size || 12) + 'px "Courier New", monospace'; g.textAlign = o.align || 'center'; g.textBaseline = 'middle';
    if (o.sombra !== false) { g.fillStyle = 'rgba(0,0,0,.6)'; g.fillText(t, x + 1, y + 1); }
    g.fillStyle = o.color || '#fff'; g.fillText(t, x, y); g.restore();
  }
  function burbuja(g, t, cx, by, fondo) {             // globo de diálogo con la punta hacia abajo, en (cx, by)
    g.save(); g.font = 'bold 11px "Courier New", monospace';
    const pal = String(t).split(' '), lin = []; let l = '';
    pal.forEach(w => { const pr = l ? l + ' ' + w : w; if (g.measureText(pr).width > 170 && l) { lin.push(l); l = w; } else l = pr; });
    if (l) lin.push(l);
    const ww = Math.max(...lin.map(s => g.measureText(s).width)) + 14, hh = lin.length * 13 + 8;
    let x = Math.max(4, Math.min(W - ww - 4, cx - ww / 2)); const y = Math.max(26, by - hh - 8);
    g.fillStyle = fondo || '#fffef5'; g.strokeStyle = '#222'; g.lineWidth = 2;
    g.beginPath(); if (g.roundRect) g.roundRect(x, y, ww, hh, 6); else g.rect(x, y, ww, hh); g.fill(); g.stroke();
    const px = Math.max(x + 8, Math.min(x + ww - 8, cx));
    g.beginPath(); g.moveTo(px - 6, y + hh - 1); g.lineTo(px, y + hh + 7); g.lineTo(px + 6, y + hh - 1); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(px - 6, y + hh); g.lineTo(px, y + hh + 7); g.lineTo(px + 6, y + hh); g.stroke();
    g.fillStyle = '#222'; g.textAlign = 'left'; g.textBaseline = 'top';
    lin.forEach((s, i) => g.fillText(s, x + 7, y + 5 + i * 13));
    g.restore();
  }
  function fondo(g, lugar) {
    if (lugar === 'gimnasio') {
      g.fillStyle = '#e3b071'; g.fillRect(0, 0, W, H);
      g.fillStyle = 'rgba(120,70,20,.18)'; for (let y = 50; y < H; y += 18) g.fillRect(0, y, W, 1);
      g.fillStyle = '#c0642a'; g.fillRect(0, 0, W, 46); g.fillStyle = '#a05020'; g.fillRect(0, 40, W, 6);
      g.fillStyle = '#fff'; g.fillRect(W / 2 - 22, 6, 44, 26); g.fillStyle = '#e74c3c'; g.fillRect(W / 2 - 8, 16, 16, 10); g.fillStyle = '#e67e22'; g.fillRect(W / 2 - 14, 32, 28, 4);
      g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; g.strokeRect(20, 60, W - 40, H - 70); g.beginPath(); g.arc(W / 2, H - 10, 50, Math.PI, 0); g.stroke();
      emo(g, '🏀', 420, 238, 18);
    } else if (lugar === 'casino') {
      for (let y = 0; y < H; y += 30) for (let x = 0; x < W; x += 30) { g.fillStyle = ((x + y) / 30) % 2 ? '#f2efe6' : '#e6e1d3'; g.fillRect(x, y, 30, 30); }
      g.fillStyle = '#7fb3d5'; g.fillRect(0, 0, W, 44); g.fillStyle = '#5d8fb0'; g.fillRect(0, 38, W, 6);
      g.fillStyle = '#2c3e50'; g.fillRect(12, 24, 176, 14); letra(g, 'MENÚ: cazuela · postre: manzana', 100, 31, { size: 8 });
      letra(g, 'CASINO', W / 2, 31, { size: 13 });
      [[20, 190], [330, 190], [20, 80], [370, 80]].forEach(([x, y]) => { g.fillStyle = '#b07d4f'; g.fillRect(x, y, 110, 34); g.fillStyle = '#c99567'; g.fillRect(x, y, 110, 6); emo(g, '🍱', x + 28, y + 19, 16); emo(g, '🥤', x + 78, y + 19, 14); });
    } else {   // patio
      g.fillStyle = '#cfcfcf'; g.fillRect(0, 0, W, H);
      g.fillStyle = '#7dbb5b'; g.fillRect(0, 0, W, 50); g.fillStyle = '#6aa84f'; g.fillRect(0, 44, W, 6);
      emo(g, '🌳', 40, 26, 34); emo(g, '🌳', 440, 24, 34); emo(g, '🌼', 300, 30, 14); emo(g, '🌼', 150, 34, 12);
      g.fillStyle = '#8b5a2b'; g.fillRect(370, 210, 90, 10); g.fillRect(376, 220, 6, 14); g.fillRect(448, 220, 6, 14);
      g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 150); g.lineTo(80, 150); g.stroke();
    }
  }

  // def: { id, titulo, icono, lugar, portada (html), inicio() → E, pasos: [...], dibujar(g, E), tick(dt, E), final(E, errores) → { emoji, texto } }
  // pasos: { t: 'elige' | 'ritmo' | 'golpes' | 'mantener' | 'marcar' | 'info', titulo, texto, ops: [[texto, correcta, porqué]], bien, n, seg, prep(E), despues(E), alGolpe(k, E) }
  function registrarEscena(def) {
    L.JUEGOS[def.id] = { tipo: 'pantalla', abrir: () => { const mk = () => Object.assign(crearEscena(def), { reiniciar: mk }); L.abrirMG(mk()); } };
  }
  if (!document.getElementById('enfLatCss')) {   // corazón que late a 110 por minuto junto al botón de RCP
    const st = document.createElement('style'); st.id = 'enfLatCss';
    st.textContent = '.enfLat{display:inline-block;font-size:26px;animation:enfLat 0.5454s infinite}@keyframes enfLat{0%{transform:scale(1.45)}20%{transform:scale(1)}100%{transform:scale(1)}}';
    document.head.appendChild(st);
  }
  function crearEscena(def) {
    let api, i = -1, errores = 0, E = null, P = null, fase = 'portada', sel = 0, R = null, teclaDig = null;
    const panel = () => api.body.querySelector('#enfP');
    function irA(obj, x, y) { obj.tx = x; obj.ty = y; }
    function siguientePaso() {
      i++;
      if (i >= def.pasos.length) return terminar();
      P = def.pasos[i]; sel = 0; R = null; E.burb = E.burb.filter(b => b.fija);
      if (P.prep) P.prep(E);
      E.acto = 'ACTO ' + (i + 1) + ' · ' + P.titulo;
      api.info(def.icono + ' Acto ' + (i + 1) + '/' + def.pasos.length + (errores ? ' · ❌ ' + errores : ''));
      api.msg('');
      fase = P.t;
      ({ elige: pintaElige, ritmo: pintaRitmo, golpes: pintaGolpes, mantener: pintaMantener, marcar: pintaMarcar, info: pintaInfo })[P.t]();
    }
    function logrado(texto) {
      if (P.despues) P.despues(E);
      fase = 'bien'; snd('correct');
      panel().innerHTML = '<div class="mgCard" style="border-color:#2ecc71"><h4>✅ ¡Bien hecho!</h4><p>' + (texto || '') + '</p>' +
        '<button class="mgBtn go" id="enfSig">' + (i + 1 >= def.pasos.length ? '🏁 Terminar' : 'Siguiente acto ▶') + '</button></div>';
      const b = $('enfSig'); b.onclick = siguientePaso; setTimeout(() => { try { b.focus({ preventScroll: true }); } catch (e) {} }, 30);
    }
    function cabecera() { return '<div class="mgCard"><h4>🎬 ' + escT(E.acto) + '</h4><p>' + (P.texto || '') + '</p></div>'; }

    // ---- ELEGIR qué hacer ----
    function pintaElige() {
      const ops = mezclar(P.ops.map((o, k) => k));
      panel().innerHTML = cabecera() + '<div style="display:grid;gap:6px">' +
        ops.map((k, j) => '<button class="mgBtn" data-k="' + k + '" data-j="' + j + '" style="text-align:left;font-size:13px;line-height:1.35">👉 ' + escT(P.ops[k][0]) + '</button>').join('') + '</div><div id="enfX"></div>';
      marcarSel();
      panel().querySelectorAll('[data-k]').forEach(b => {
        b.onclick = () => {
          const o = P.ops[+b.dataset.k];
          if (o[1]) { logrado(escT(o[2] || P.bien || '')); return; }
          errores++; snd('wrong'); b.disabled = true; b.classList.add('warn');
          api.info(def.icono + ' Acto ' + (i + 1) + '/' + def.pasos.length + ' · ❌ ' + errores);
          $('enfX').innerHTML = '<div class="mgCard" style="margin-top:8px;border-color:#e74c3c"><h4>❌ Eso no es lo mejor</h4><p>' + escT(o[2] || '') + '</p><p style="color:#9fe8ff">Inténtalo de nuevo. 💪</p></div>';
          const libres = [...panel().querySelectorAll('[data-k]:not(:disabled)')]; sel = libres.length ? +libres[0].dataset.j : 0; marcarSel();
        };
      });
    }
    function marcarSel() {
      const bs = [...panel().querySelectorAll('[data-k]')];
      bs.forEach(b => { b.style.outline = +b.dataset.j === sel ? '3px solid #9fe8ff' : ''; });
    }
    function moverSel(d) {
      const bs = [...panel().querySelectorAll('[data-k]')].filter(b => !b.disabled).map(b => +b.dataset.j);
      if (!bs.length) return;
      let k = bs.indexOf(sel); k = k < 0 ? 0 : (k + d + bs.length) % bs.length; sel = bs[k]; marcarSel();
    }

    // ---- RITMO de compresiones (RCP) ----
    // Cuenta como "al ritmo" una compresión entre RIT_MIN y RIT_MAX por minuto (algo de margen sobre 100–120, porque
    // apretar un botón con el dedo nunca es perfecto). Se logra con RIT_PCT de las compresiones al ritmo.
    // Junto al botón late un corazón a 110 por minuto para seguirlo sin mirar la escena.
    const RIT_MIN = 90, RIT_MAX = 135, RIT_PCT = 0.5;
    function pintaRitmo() {
      R = { n: 0, bien: 0, last: 0, bpm: 0, intento: 1 };
      const necesita = Math.ceil((P.n - 1) * RIT_PCT);
      panel().innerHTML = cabecera() +
        '<div class="mgCard" style="text-align:center"><div style="font-size:22px;font-weight:bold" id="enfCnt">0 / ' + P.n + '</div>' +
        '<div id="enfBien" style="font-size:13px;color:#7dff9b;margin-top:2px">✅ 0 al ritmo · necesitas ' + necesita + '</div>' +
        '<div id="enfRes"></div>' +
        '<div id="enfBpm" style="font-size:15px;margin:4px 0;color:#ffd84a">Ritmo: —</div>' +
        '<div style="height:14px;background:#000;border:2px solid #555;position:relative;margin:6px 0"><div style="position:absolute;left:' + ((RIT_MIN - 60) / 100 * 100) + '%;width:' + ((RIT_MAX - RIT_MIN) / 100 * 100) + '%;top:0;bottom:0;background:#1e6b45"></div><div id="enfAg" style="position:absolute;top:-3px;bottom:-3px;width:4px;background:#fff;left:0"></div></div>' +
        '<div style="display:flex;justify-content:space-between;font-size:11px;color:#cdbcff"><span>🐢 lento</span><span>✅ 100–120 por minuto</span><span>🐇 rápido</span></div>' +
        '<div style="display:flex;align-items:center;justify-content:center;gap:14px;margin-top:10px"><span class="enfLat">❤️</span>' +
        '<button class="mgBtn go" id="enfPush" style="font-size:18px;padding:14px 26px;touch-action:none">💪 ¡Comprimir! (ESPACIO / A)</button><span class="enfLat">❤️</span></div>' +
        '<div style="font-size:12px;color:#cdbcff;margin-top:6px">Aprieta cada vez que late el corazón ❤️</div></div>';
      $('enfPush').addEventListener('pointerdown', e => { e.preventDefault(); comprimir(); });
    }
    function comprimir() {
      if (fase !== 'ritmo' || !R) return;
      api.msg('');
      const now = performance.now(), necesita = Math.ceil((P.n - 1) * RIT_PCT);
      if (R.last) {
        const bpm = 60000 / (now - R.last); R.bpm = bpm;
        const ok = bpm >= RIT_MIN && bpm <= RIT_MAX;
        if (ok) R.bien++;
        const el = $('enfBpm'); if (el) el.textContent = 'Ritmo: ' + Math.round(bpm) + ' por minuto ' + (bpm < RIT_MIN ? '🐢 ¡más rápido!' : bpm > RIT_MAX ? '🐇 ¡un poco más lento!' : '✅ ¡así!');
        const ag = $('enfAg'); if (ag) ag.style.left = Math.max(0, Math.min(98, (bpm - 60) / (160 - 60) * 100)) + '%';
      }
      R.last = now; R.n++; E.empuje = 1; snd('click');
      const c = $('enfCnt'); if (c) c.textContent = R.n + ' / ' + P.n;
      const bi = $('enfBien'); if (bi) bi.textContent = (R.bien >= necesita ? '🎯 ' : '✅ ') + R.bien + ' al ritmo · necesitas ' + necesita;
      if (R.n === 2) { const r = $('enfRes'); if (r) r.innerHTML = ''; }
      if (R.n >= P.n) {
        if (R.bien >= necesita) { R = null; logrado(P.bien); return; }
        snd('wrong');
        const r = $('enfRes');
        if (r) r.innerHTML = '<div style="margin:4px 0;padding:4px 8px;border:2px solid #f1c40f;border-radius:6px;background:#2e2810;font-size:12px;line-height:1.35">' +
          '🔁 <b>¡Casi!</b> ' + R.bien + ' de ' + (P.n - 1) + ' al ritmo (necesitas ' + necesita + '). Aprieta con el corazón ❤️ y <b>vuelve a intentarlo</b>.</div>';
        R.n = 0; R.bien = 0; R.last = 0; R.intento++;
        if (c) c.textContent = '0 / ' + P.n;
        if (bi) bi.textContent = '✅ 0 al ritmo · necesitas ' + necesita;
      }
    }

    // ---- GOLPES (golpes en la espalda / compresiones abdominales) ----
    function pintaGolpes() {
      R = { k: 0, last: 0 };
      panel().innerHTML = cabecera() + '<div class="mgCard" style="text-align:center"><div style="font-size:22px;font-weight:bold" id="enfCnt">0 / ' + P.n + '</div>' +
        '<button class="mgBtn go" id="enfPush" style="margin-top:8px;font-size:18px;padding:14px 26px;touch-action:none">' + escT(P.boton || '👋 ¡Ahora! (ESPACIO / A)') + '</button></div>';
      $('enfPush').addEventListener('pointerdown', e => { e.preventDefault(); golpe(); });
    }
    function golpe() {
      if (fase !== 'golpes' || !R) return;
      const now = performance.now(); if (now - R.last < 280) return;
      R.last = now; R.k++; E.golpe = 1; snd('click');
      const c = $('enfCnt'); if (c) c.textContent = R.k + ' / ' + P.n;
      if (P.alGolpe) P.alGolpe(R.k, E);
      if (R.k >= P.n) { R = null; setTimeout(() => logrado(P.bien), 450); }
    }

    // ---- MANTENER apretado (presión directa) ----
    function pintaMantener() {
      R = { t: 0, on: false };
      panel().innerHTML = cabecera() + '<div class="mgCard" style="text-align:center"><div id="enfCnt" style="font-size:20px;font-weight:bold">0 / ' + P.seg + ' s</div>' +
        '<div style="height:16px;background:#000;border:2px solid #555;margin:6px 0"><div id="enfBar" style="height:100%;width:0;background:#e74c3c"></div></div>' +
        (P.nota ? '<p style="font-size:12px;color:#cdbcff">' + escT(P.nota) + '</p>' : '') +
        '<button class="mgBtn go" id="enfPush" style="margin-top:6px;font-size:17px;padding:14px 22px;touch-action:none">' + escT(P.boton || '✋ Mantén apretado (ESPACIO / A)') + '</button></div>';
      const b = $('enfPush');
      b.addEventListener('pointerdown', e => { e.preventDefault(); if (R) R.on = true; });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => b.addEventListener(t, () => { if (R) R.on = false; }));
    }

    // ---- MARCAR un número en el teléfono ----
    function pintaMarcar() {
      R = { num: '' };
      const tecla = d => '<button class="mgBtn" data-d="' + d + '" style="font-size:20px;padding:10px 0">' + d + '</button>';
      panel().innerHTML = cabecera() + '<div class="mgCard" style="max-width:260px;margin:0 auto;text-align:center;background:#0d0d1a;border-color:#888;border-radius:18px">' +
        '<div id="enfNum" style="font-size:26px;letter-spacing:4px;min-height:34px;background:#1b2a4a;border-radius:8px;padding:4px;margin-bottom:8px">&nbsp;</div>' +
        '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">' + ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map(tecla).join('') + '</div>' +
        '<div style="display:grid;grid-template-columns:1fr 2fr;gap:6px;margin-top:6px"><button class="mgBtn warn" id="enfBorra">⌫</button><button class="mgBtn go" id="enfLlama">📞 Llamar</button></div>' +
        '<div style="font-size:11px;color:#cdbcff;margin-top:6px">También puedes escribir con el teclado y apretar Enter.</div></div><div id="enfX"></div>';
      const pinta = () => { $('enfNum').innerHTML = R.num ? escT(R.num) : '&nbsp;'; };
      panel().querySelectorAll('[data-d]').forEach(b => { b.onclick = () => { if (R.num.length < 12) { R.num += b.dataset.d; snd('blip'); pinta(); } }; });
      $('enfBorra').onclick = () => { R.num = R.num.slice(0, -1); pinta(); };
      $('enfLlama').onclick = llamar;
      teclaDig = e => {
        if (fase !== 'marcar' || !R) return;
        if (/^[0-9*#]$/.test(e.key)) { e.preventDefault(); if (R.num.length < 12) { R.num += e.key; snd('blip'); pinta(); } }
        else if (e.key === 'Backspace') { e.preventDefault(); R.num = R.num.slice(0, -1); pinta(); }
        else if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); llamar(); }
      };
      addEventListener('keydown', teclaDig, true);
    }
    function llamar() {
      if (fase !== 'marcar' || !R) return;
      const n = R.num, OTROS = { '132': 'Ese es el número de BOMBEROS 🚒 (incendios, rescates, fugas de gas).', '133': 'Ese es el número de CARABINEROS 🚓 (delitos, accidentes de tránsito, peligro).', '': 'Primero marca un número. 😉' };
      if (n === '131') { removeEventListener('keydown', teclaDig, true); teclaDig = null; R = null; logrado(P.bien); return; }
      errores++; snd('wrong');
      $('enfX').innerHTML = '<div class="mgCard" style="margin-top:8px;border-color:#e74c3c"><h4>❌ Ese no es</h4><p>' + escT(OTROS[n] || 'Ese número no es de emergencias.') + ' Para pedir una AMBULANCIA hay que llamar al SAMU. ¿Cuál es su número?</p></div>';
      R.num = ''; $('enfNum').innerHTML = '&nbsp;';
    }

    // ---- INFO: solo se cuenta lo que pasa ----
    function pintaInfo() {
      panel().innerHTML = cabecera() + '<button class="mgBtn go" id="enfSig">' + escT(P.boton || 'Continuar ▶') + '</button>';
      const b = $('enfSig'); b.onclick = () => { if (P.despues) P.despues(E); siguientePaso(); }; setTimeout(() => { try { b.focus({ preventScroll: true }); } catch (e) {} }, 30);
    }

    function terminar() {
      fase = 'fin';
      const f = def.final(E, errores);
      api.fin({ gano: true, mision: def.id, puntaje: Math.max(10, 100 - errores * 10), emoji: f.emoji, html: f.html,
        titulo: errores ? '¡MISIÓN CUMPLIDA!' : '¡PERFECTO, SIN ERRORES!' });
    }

    return {
      titulo: def.icono + ' ' + def.titulo, canvas: [W, H], pad: ['up', 'down', 'A'],
      juego: {
        iniciar(a) {
          api = a; E = Object.assign({ t: 0, burb: [], empuje: 0, golpe: 0 }, def.inicio());
          if (api.canvas) api.canvas.style.maxHeight = 'min(42vh, 300px)';   // la escena más baja, para que los botones de abajo se vean sin bajar
          const d = document.createElement('div'); d.id = 'enfP'; d.style.marginTop = '8px'; api.body.appendChild(d);
          const capa = document.createElement('div'); capa.className = 'mgRes';
          capa.innerHTML = '<div>' + def.portada + '<p style="font-size:13px;color:#9fe8ff">🎬 Es un simulacro: ACTÚA paso a paso. Si te equivocas, te explico por qué y lo intentas de nuevo.</p><div class="bt"><button class="mgBtn go" id="enfGo">▶ ¡Empezar!</button></div></div>';
          api.body.appendChild(capa);
          const go = $('enfGo'); go.onclick = () => { capa.remove(); siguientePaso(); }; setTimeout(() => { try { go.focus({ preventScroll: true }); } catch (e) {} }, 50);
          api.info(def.icono + ' ' + def.pasos.length + ' actos');
        },
        tick(dt) {
          if (!E) return;
          E.t += dt; E.empuje = Math.max(0, E.empuje - dt * 6); E.golpe = Math.max(0, E.golpe - dt * 5);
          ['yo', 'vic', 'ay', 'otro'].forEach(k => {                        // los personajes caminan hacia su destino
            const o = E[k]; if (!o || o.tx === undefined) return;
            const dx = o.tx - o.x, dy = o.ty - o.y, dd = Math.hypot(dx, dy), v = (o.vel || 150) * dt;
            if (dd <= v) { o.x = o.tx; o.y = o.ty; o.mv = false; delete o.tx; delete o.ty; }
            else { o.x += dx / dd * v; o.y += dy / dd * v; o.mv = true; if (!o.fijaDir) o.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); }
          });
          if (fase === 'mantener' && R) {
            E.presion = R.on;
            if (R.on) {
              if (R.t > 0.3) api.msg('');
              R.t += dt;
              const c = $('enfCnt'), b = $('enfBar');
              if (c) c.textContent = Math.floor(R.t) + ' / ' + P.seg + ' s'; if (b) b.style.width = Math.min(100, R.t / P.seg * 100) + '%';
              if (R.t >= P.seg) { R = null; E.presion = false; logrado(P.bien); }
            } else if (R.t > 0.3) api.msg('✋ ¡No sueltes! La presión debe ser continua.');
          } else E.presion = false;
          if (fase === 'ritmo' && R && R.last && R.n < P.n && performance.now() - R.last > 2200) api.msg('⚠️ ¡No te detengas! En la RCP las pausas deben ser mínimas.');
          if (def.tick) def.tick(dt, E);
        },
        dibujar(g) {
          if (!E) return;
          g.clearRect(0, 0, W, H);
          fondo(g, def.lugar);
          try { def.dibujar(g, E, irA); } catch (e) { console.error(e); }
          if (fase === 'ritmo') {                                                   // metrónomo: un corazón que late a 110 por minuto
            const k = (E.t * 110 / 60) % 1, s = k < 0.18 ? 30 : 22;
            g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(W - 92, 26, 88, 44);
            emo(g, '❤️', W - 70, 48, s); letra(g, '110', W - 30, 42, { size: 13 }); letra(g, 'x min', W - 30, 56, { size: 9 });
          }
          E.burb.forEach(b => { const o = b.de && E[b.de]; burbuja(g, b.txt, o ? o.x + 32 : b.x, o ? o.y + (b.dy || 0) : b.y, b.color); });
          if (E.acto) { g.fillStyle = 'rgba(20,12,44,.8)'; g.fillRect(0, 0, W, 22); letra(g, E.acto, 8, 11, { size: 12, align: 'left', color: '#ffd84a' }); }
        },
        key(k, down) {
          if (!api) return;
          const go = $('enfGo');
          if (go && down && k === 'A') { go.click(); return; }
          if (fase === 'ritmo') { if (down && k === 'A') comprimir(); return; }
          if (fase === 'golpes') { if (down && k === 'A') golpe(); return; }
          if (fase === 'mantener') { if (k === 'A' && R) R.on = down; return; }
          if (!down) return;
          if (fase === 'elige') { if (k === 'up') moverSel(-1); else if (k === 'down') moverSel(1); else if (k === 'A') { const b = panel().querySelector('[data-j="' + sel + '"]'); if (b && !b.disabled) b.click(); } return; }
          if (fase === 'marcar') return;                 // el teléfono se usa con sus teclas, el botón 📞 o Enter (ver teclaDig)
          if (k === 'A') { const b = $('enfSig'); if (b) b.click(); }
        },
        salir() { if (teclaDig) removeEventListener('keydown', teclaDig, true); teclaDig = null; }
      }
    };
  }
  const B = (de, txt, extra) => Object.assign({ de, txt, dy: -4 }, extra || {});
  const fin = (emoji, titulo, puntos) => ({ emoji, html: '<b>' + escT(titulo) + '</b><br><span style="font-size:13px;text-align:left;display:block;margin-top:6px">' + puntos.map(t => '• ' + escT(t)).join('<br>') + '</span>' });

  // =============================================================================================
  //  ❤️ ¡RCP A UN COMPAÑERO! (gimnasio)
  // =============================================================================================
  registrarEscena({
    id: 'enf_rcp', titulo: '¡RCP a un compañero!', icono: '❤️', lugar: 'gimnasio',
    portada: '<div class="big">❤️🫁</div><h3>¡RCP A UN COMPAÑERO!</h3><p>Están en el gimnasio jugando básquet. De repente, <b>Tomás se desploma</b> y no se mueve.</p>' +
      '<p>Vas a actuar como <b>primer respondiente</b>: revisar, pedir ayuda, hacer <b>compresiones</b> al ritmo correcto y usar el <b>DEA</b> hasta que llegue la ambulancia.</p>',
    inicio: () => ({ vic: { x: 210, y: 120, dir: 'down', estado: 'pie', caida: 0 }, yo: { x: 70, y: 150, dir: 'right' }, ay: { x: 360, y: 110, dir: 'left' }, dea: 0, amb: -1, manos: false, respira: false }),
    tick(dt, E) {
      if (E.vic.estado === 'cae') { E.vic.caida += dt * 2.5; if (E.vic.caida >= 1) { E.vic.estado = 'tendido'; E.vic.caida = 1; } }
      if (E.amb >= 0 && E.amb < 1) E.amb = Math.min(1, E.amb + dt * 0.6);
    },
    dibujar(g, E) {
      const v = E.vic;
      if (v.estado === 'pie') figura(g, v.x, v.y, '#2980b9', '#3b2412', v.dir);
      else if (v.estado === 'cae') { g.save(); g.translate(v.x + 47, v.y + 47); g.rotate(-v.caida * Math.PI / 2); figura(g, -47, -47, '#2980b9', '#3b2412', 'down'); g.restore(); }   // gira hasta quedar justo donde se dibuja tendido
      else {
        tendido(g, v.x, v.y + 30, '#2980b9', '#3b2412');
        if (E.respira) { const k = Math.sin(E.t * 3) * 2; g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(v.x + 36, v.y + 62, 10 + k, 6 + k, 0, 0, Math.PI * 2); g.fill(); }
      }
      if (E.dea) {                                                                // el DEA en el suelo, con los parches puestos
        const dx = v.x + 92, dy = v.y + 74;
        g.fillStyle = '#1e8449'; g.fillRect(dx, dy, 34, 26); g.fillStyle = '#eafaf1'; g.fillRect(dx + 4, dy + 4, 26, 10); emo(g, '⚡', dx + 17, dy + 9, 10);
        g.fillStyle = (Math.floor(E.t * 3) % 2) ? '#7dff9b' : '#145a32'; g.fillRect(dx + 26, dy + 18, 5, 5);
        if (E.dea >= 2) { g.strokeStyle = '#222'; g.lineWidth = 2; g.beginPath(); g.moveTo(dx, dy + 10); g.lineTo(v.x + 40, v.y + 56); g.moveTo(dx, dy + 16); g.lineTo(v.x + 28, v.y + 70); g.stroke();
          g.fillStyle = '#fff'; g.fillRect(v.x + 34, v.y + 50, 12, 9); g.fillRect(v.x + 22, v.y + 66, 12, 9); }
      }
      if (E.descarga > 0) { g.fillStyle = 'rgba(255,255,200,' + E.descarga + ')'; g.fillRect(0, 0, W, H); E.descarga = Math.max(0, E.descarga - 0.03); }
      const pc = pecho({ x: v.x, y: v.y + 30 });
      if (E.manos) {                                                              // tú, de rodillas junto al pecho, con los brazos rectos
        const e = E.empuje * 5;
        yoFig(g, pc.x - 32, pc.y - 80 + e, 'down');
        g.fillStyle = '#f5cba7'; g.fillRect(pc.x - 9, pc.y - 40 + e, 6, 36); g.fillRect(pc.x + 3, pc.y - 40 + e, 6, 36); g.fillRect(pc.x - 8, pc.y - 5 + e, 16, 7);
        if (E.empuje > 0.2) emo(g, '💥', pc.x + 22, pc.y - 4, 12);
      } else yoFig(g, E.yo.x, E.yo.y, E.yo.dir, E.yo.mv);
      if (E.ay) figura(g, E.ay.x, E.ay.y, '#e84393', '#5a3825', E.ay.dir, E.ay.mv);
      if (E.amb >= 0) {
        const x = W + 40 - E.amb * 150;
        emo(g, '🚑', x, 238, 46);
        if (E.amb >= 1) { figura(g, 370, 96, '#c0392b', '#222', 'left'); figura(g, 410, 150, '#c0392b', '#6b4423', 'left'); }
      }
    },
    pasos: [
      { t: 'elige', titulo: '¡Se desplomó!', texto: 'Tomás cayó al suelo de golpe mientras jugaban y no se mueve. ¿Qué haces <b>primero</b>?',
        prep: E => { E.vic.estado = 'cae'; E.burb.push(B('ay', '¡¡Tomás!! ¡Se cayó!')); },
        ops: [['Miro que el lugar sea seguro (sin balones ni gente corriendo) y me acerco a él.', true, 'Primero, seguridad: si te lesionas tú, ya no puedes ayudar. El lugar está seguro, así que te acercas.'],
          ['Lo levanto rápido y lo siento en una silla.', false, 'No hay que mover a alguien que se desplomó: puede tener una lesión, y además si no respira necesita estar en el suelo boca arriba.'],
          ['Le tiro agua en la cara para que despierte.', false, 'El agua no lo despierta ni lo ayuda, y pierdes tiempo valioso.'],
          ['Grabo un video para mostrárselo al profe.', false, 'Grabar no ayuda y le falta el respeto a tu compañero. ¡Cada segundo cuenta!']],
        despues: E => { E.yo.tx = 140; E.yo.ty = 120; } },
      { t: 'elige', titulo: '¿Responde?', texto: 'Ya estás a su lado. ¿Cómo revisas si está consciente?',
        ops: [['Le toco los hombros con firmeza y le hablo fuerte: «¡Tomás! ¿Estás bien?»', true, 'Así se revisa la conciencia. Tomás NO responde: es una emergencia.'],
          ['Le sacudo la cabeza con fuerza.', false, 'Nunca sacudas la cabeza ni el cuello: podrías lesionarlo. Se tocan los hombros y se habla fuerte.'],
          ['Me quedo mirándolo a ver si se despierta solo.', false, 'Esperar no sirve: hay que revisar rápido si responde para saber qué hacer.']],
        despues: E => { E.burb.push(B('yo', '¡Tomás! ¡¿Estás bien?!')); E.burb.push(B('vic', '…', { dy: 20 })); } },
      { t: 'elige', titulo: '¡Pide ayuda!', texto: 'Tomás no responde. Camila está cerca. ¿Qué haces?',
        ops: [['Le pido a alguien concreto: «¡Camila, llama al 131, avisa a un profe y trae el DEA de la enfermería!»', true, 'Perfecto: cuando le hablas a una persona concreta, esa persona se hace cargo. Camila corre a llamar y a buscar el DEA.'],
          ['Grito «¡Que alguien llame!» sin mirar a nadie.', false, 'Cuando se le pide a «alguien», muchas veces nadie lo hace porque todos creen que otro llamará. Elige a una persona y dile qué hacer.'],
          ['Me voy corriendo a buscar a la enfermera y lo dejo solo.', false, 'Si hay alguien más, mándalo a pedir ayuda y tú te quedas con Tomás. (Si estuvieras solo, llama al 131 con el altavoz y empieza la RCP).'],
          ['Espero un rato a ver si se le pasa.', false, '¡No! Si alguien no responde, hay que pedir ayuda de inmediato.']],
        despues: E => { E.burb = []; E.burb.push(B('yo', '¡Camila! ¡Llama al 131, avisa a un profe y trae el DEA!')); E.ay.tx = 520; E.ay.ty = 90; E.ay.vel = 260; } },
      { t: 'elige', titulo: '¿Respira?', texto: '¿Cómo revisas si Tomás respira normalmente?',
        ops: [['Miro si su pecho sube y baja, como máximo 10 segundos.', true, 'Tomás no respira (o solo da bocanadas raras, que NO es respirar normal). Hay que empezar la RCP ya.'],
          ['Le tomo el pulso durante un minuto.', false, 'Buscar el pulso es difícil y hace perder tiempo. Se mira si respira normal, máximo 10 segundos.'],
          ['Le pongo un espejo frente a la boca por varios minutos.', false, 'Eso tarda demasiado. Mira el pecho: máximo 10 segundos.']],
        despues: E => { E.burb = []; E.burb.push(B('yo', '👀 1… 2… 3… ¡No respira!')); } },
      { t: 'elige', titulo: 'Las manos', texto: '¿Dónde y cómo pones las manos para las compresiones?',
        ops: [['En el centro del pecho: el talón de una mano y la otra encima, con los brazos rectos.', true, '¡Exacto! Arrodillado a su lado, los hombros sobre tus manos y los brazos rectos, para usar el peso de tu cuerpo.'],
          ['En el lado izquierdo del pecho, sobre el corazón.', false, 'Es un error común: las manos van en el CENTRO del pecho (sobre el esternón), no a la izquierda.'],
          ['Sobre la guata (el estómago).', false, 'En el estómago no se comprime el corazón y puedes dañar órganos. Van en el centro del pecho.']],
        despues: E => { E.burb = []; E.manos = true; } },
      { t: 'ritmo', titulo: '¡Compresiones!', n: 30,
        texto: 'Haz <b>30 compresiones</b> apretando ESPACIO / A (o el botón) al ritmo del corazón: <b>100 a 120 por minuto</b>. En la vida real se hunde el pecho unos <b>5 cm</b> y se deja que vuelva a subir.',
        bien: '¡30 compresiones con buen ritmo! Tus manos están bombeando sangre al cerebro de Tomás. 💪' },
      { t: 'elige', titulo: '¡Llegó el DEA!', texto: 'Camila vuelve con el DEA (desfibrilador externo automático). ¿Qué haces?',
        prep: E => { E.ay.x = 520; E.ay.y = 130; E.ay.tx = 330; E.ay.ty = 150; E.ay.vel = 240; E.burb.push(B('ay', '¡Traje el DEA! Ya llamé al 131 y viene el profe.')); },
        ops: [['Lo enciendo y sigo sus instrucciones de voz: pego los parches en el pecho desnudo, como muestra el dibujo.', true, 'El DEA habla y te guía paso a paso: ¡cualquiera puede usarlo! Ahora está analizando el corazón de Tomás.'],
          ['Lo dejo a un lado porque no sé usarlo.', false, 'No necesitas saber: el DEA te dice en voz alta qué hacer y solo da una descarga si de verdad hace falta.'],
          ['Espero a que llegue la ambulancia para que ellos lo usen.', false, 'Cada minuto sin DEA baja mucho la posibilidad de sobrevivir. Úsalo apenas llegue.']],
        despues: E => { E.burb = []; E.dea = 2; E.manos = false; E.yo.x = 120; E.yo.y = 110; E.burb.push({ x: 330, y: 170, txt: '🔊 DEA: «Analizando… No toque al paciente.»', color: '#eafaf1' }); } },
      { t: 'elige', titulo: '¡Descarga!', texto: 'El DEA dice: <b>«Descarga recomendada. Apártese del paciente.»</b> ¿Qué haces?',
        ops: [['Me alejo, grito «¡Nadie lo toque!», miro que nadie lo toque y aprieto el botón de descarga.', true, '¡Descarga hecha! Nadie lo tocaba, así que la descarga fue segura.'],
          ['Le tomo la mano para acompañarlo durante la descarga.', false, 'Si alguien lo toca, la descarga puede pasarle a esa persona. ¡Nadie lo toca durante la descarga!'],
          ['Apago el DEA porque me da miedo.', false, 'El DEA solo descarga si el corazón lo necesita. Es seguro si nadie toca al paciente.']],
        despues: E => { E.burb = []; E.descarga = 1; snd('wrong'); E.burb.push({ x: 330, y: 170, txt: '🔊 DEA: «Descarga administrada. Inicie la RCP.»', color: '#eafaf1' }); } },
      { t: 'ritmo', titulo: 'Sigue la RCP', n: 30, prep: E => { E.manos = true; },
        texto: 'El DEA indica seguir: otras <b>30 compresiones</b> a 100–120 por minuto, sin parar, hasta que llegue la ayuda.',
        bien: '¡Excelente! Sigues bombeando sin pausas. Se escucha una sirena… 🚑' },
      { t: 'info', titulo: '¡Llegó la ambulancia!', boton: '🏁 Terminar',
        texto: 'El equipo del SAMU llega y toma el control. Gracias a la RCP y al DEA, <b>Tomás vuelve a respirar</b>. ¡Le diste la mejor oportunidad! En la vida real, sigue con la RCP hasta que llegue la ayuda o la persona despierte.',
        prep: E => { E.amb = 0; E.respira = true; E.manos = false; E.yo.x = 110; E.yo.y = 110; E.burb = [B('vic', '…cof… cof…', { dy: 26 })]; } }
    ],
    final: () => fin('❤️🫁', '¡Salvaste a Tomás! Recuerda los pasos de la RCP:', [
      'Lugar seguro → ¿responde? (hombros y voz fuerte) → pide a alguien concreto: 131 y el DEA.',
      '¿Respira normal? Mira el pecho, máximo 10 segundos. Si no: ¡RCP!',
      'Manos en el CENTRO del pecho, brazos rectos, 5 cm de profundidad, 100–120 por minuto.',
      'Si no sabes dar respiraciones, haz solo compresiones: es mucho mejor que no hacer nada.',
      'Usa el DEA apenas llegue: sigue su voz y que nadie toque al paciente en la descarga.'])
  });

  // =============================================================================================
  //  🍎 COMPAÑERA ATRAGANTADA (casino)
  // =============================================================================================
  registrarEscena({
    id: 'enf_atora', titulo: 'Compañera atragantada', icono: '🍎', lugar: 'casino',
    portada: '<div class="big">🍎😮</div><h3>COMPAÑERA ATRAGANTADA</h3><p>Es la hora de almuerzo en el casino. <b>Sofía</b> está comiendo su postre… y de repente se lleva las manos al cuello.</p>' +
      '<p>Vas a actuar: reconocer la señal, ver si puede toser, pedir ayuda, dar <b>golpes en la espalda</b> y hacer la <b>maniobra de Heimlich</b>.</p>',
    inicio: () => ({ vic: { x: 220, y: 110, dir: 'down' }, yo: { x: 90, y: 130, dir: 'right' }, ay: { x: 380, y: 150, dir: 'left' }, atora: false, morada: false, pos: 'frente', sale: -1 }),
    tick(dt, E) { if (E.sale >= 0 && E.sale < 1) E.sale = Math.min(1, E.sale + dt * 1.6); },
    dibujar(g, E) {
      const v = E.vic, e = E.golpe;
      if (E.pos === 'detras') {                                                    // tú detrás de Sofía, con los brazos alrededor de su cintura
        yoFig(g, v.x - 18, v.y - 12 - e * 3, 'down');                                   // asomado por detrás, para que se vea
        figura(g, v.x, v.y - e * 4, '#e84393', '#3b2412', 'down');
        g.fillStyle = '#f5cba7'; g.fillRect(v.x + 12, v.y + 40 - e * 6, 40, 6); emo(g, '✊', v.x + 32, v.y + 44 - e * 6, 12);
      } else {
        const inc = E.pos === 'lado' ? 0.18 : 0;
        g.save(); g.translate(v.x + 32, v.y + 60); g.rotate(inc); figura(g, -32, -60, '#e84393', '#3b2412', 'down'); g.restore();
        if (E.pos === 'lado') {
          yoFig(g, v.x - 50, v.y + 4, 'right');
          g.fillStyle = '#f5cba7'; g.fillRect(v.x - 6 + e * 12, v.y + 24, 14, 6);                         // tu mano en su espalda
          if (e > 0.3) emo(g, '💥', v.x + 18, v.y + 22, 14);
        } else yoFig(g, E.yo.x, E.yo.y, E.yo.dir, E.yo.mv);
      }
      if (E.atora && E.sale < 0) { g.fillStyle = '#f5cba7'; g.fillRect(v.x + 20, v.y + 26, 8, 6); g.fillRect(v.x + 36, v.y + 26, 8, 6); }   // manos en el cuello
      if (E.morada && E.sale < 0) { g.fillStyle = 'rgba(120,60,180,.35)'; g.beginPath(); g.ellipse(v.x + 32, v.y + 14, 14, 12, 0, 0, Math.PI * 2); g.fill(); }
      if (E.sale >= 0) emo(g, '🍎', v.x + 32 + E.sale * 90, v.y + 20 - Math.sin(E.sale * Math.PI) * 60, 18);
      if (E.ay) figura(g, E.ay.x, E.ay.y, '#0984e3', '#111', E.ay.dir, E.ay.mv);
    },
    pasos: [
      { t: 'elige', titulo: 'La señal', texto: 'Sofía se lleva las dos manos al cuello y pone cara de susto. ¿Qué significa?',
        prep: E => { E.atora = true; E.burb.push(B('vic', '¡¡…!!')); },
        ops: [['Se está atragantando: las manos en el cuello son la señal universal de atragantamiento.', true, 'Sí: esa es la señal universal. Hay que actuar rápido.'],
          ['Está haciendo una broma.', false, 'Nunca lo asumas: las manos en el cuello son la señal de atragantamiento. Siempre pregunta y actúa.'],
          ['Le dio hipo.', false, 'El hipo no hace que alguien se agarre el cuello asustado. Es la señal de atragantamiento.']],
        despues: E => { E.yo.tx = 140; E.yo.ty = 120; } },
      { t: 'elige', titulo: 'Pregúntale', texto: 'Te acercas a Sofía. ¿Qué le preguntas?',
        ops: [['«¿Te estás atragantando? ¿Puedes toser o hablar?»', true, 'Sofía asiente y TOSE fuerte: todavía le pasa algo de aire.'],
          ['«¿Quieres un vaso de agua?»', false, 'El agua puede empeorar el atragantamiento. Primero hay que saber si puede toser o hablar.'],
          ['No le pregunto nada y la sacudo.', false, 'Sacudirla no saca el trozo de comida. Pregúntale si puede toser o hablar.']],
        despues: E => { E.burb = [B('yo', '¿Te estás atragantando? ¿Puedes toser?'), B('vic', '¡COF! ¡COF!', { dy: 0 })]; } },
      { t: 'elige', titulo: 'Tose fuerte', texto: 'Sofía tose con fuerza. ¿Qué haces?',
        ops: [['La animo a seguir tosiendo y me quedo a su lado, atento.', true, 'Si la tos es fuerte, es lo más eficaz para sacar el trozo… Pero de repente Sofía ya NO puede toser ni hablar y se pone morada. ¡Hay que actuar!'],
          ['Le doy agua para que pase el trozo.', false, 'No se da agua a alguien que se atraganta: puede empeorar.'],
          ['Le pego de inmediato muy fuerte en la espalda, aunque esté tosiendo.', false, 'Si tose con fuerza, no la interrumpas: su tos es lo que mejor funciona. Quédate a su lado y anímala a toser.']],
        despues: E => { E.burb = [B('vic', '…', { dy: 0 })]; E.morada = true; } },
      { t: 'elige', titulo: '¡Ayuda!', texto: 'Sofía no puede toser, ni hablar, ni respirar. Benjamín está cerca. ¿Qué haces?',
        ops: [['«¡Benja, llama al 131 y avisa a un profe!» y empiezo a ayudar a Sofía de inmediato.', true, 'Benjamín corre a pedir ayuda y tú actúas: ¡no hay tiempo que perder!'],
          ['Voy yo a buscar a la enfermera y la dejo sola.', false, 'Sin aire, cada segundo cuenta. Manda a otro a pedir ayuda y tú quédate actuando.'],
          ['La dejo tranquila para que se le pase sola.', false, 'Si no puede respirar, no se le va a pasar sola. ¡Hay que actuar ya!']],
        despues: E => { E.burb = [B('yo', '¡Benja! ¡Llama al 131 y avisa a un profe!')]; E.ay.tx = 520; E.ay.ty = 150; E.ay.vel = 260; } },
      { t: 'elige', titulo: 'Golpes en la espalda', texto: 'Primero, golpes en la espalda. ¿Cómo se dan?',
        ops: [['Me pongo a su lado, la inclino hacia adelante sujetándole el pecho y doy golpes firmes entre los omóplatos con el talón de la mano.', true, 'Así es: inclinada hacia adelante, para que el trozo salga por la boca y no baje más.'],
          ['La acuesto boca arriba y le doy golpes en el pecho.', false, 'Si está consciente, se atiende de pie e inclinada hacia adelante, con golpes en la espalda.'],
          ['Le doy palmaditas suaves en la cabeza.', false, 'Las palmaditas en la cabeza no sirven. Son golpes firmes en la espalda, entre los omóplatos.']],
        despues: E => { E.burb = []; E.pos = 'lado'; } },
      { t: 'golpes', titulo: '¡5 golpes!', n: 5, boton: '👋 ¡Golpe en la espalda! (ESPACIO / A)',
        texto: 'Da <b>5 golpes firmes</b> en la espalda, entre los omóplatos (aprieta ESPACIO / A o el botón).',
        bien: 'Diste los 5 golpes… pero el trozo todavía no sale. ¡Ahora la maniobra de Heimlich!' },
      { t: 'elige', titulo: 'Maniobra de Heimlich', texto: '¿Cómo se hace la maniobra de Heimlich (compresiones abdominales)?',
        ops: [['Me pongo detrás, rodeo su cintura, pongo el puño sobre el ombligo (bajo las costillas), lo tomo con la otra mano y tiro fuerte hacia ADENTRO y ARRIBA.', true, '¡Exacto! El empujón hacia adentro y arriba empuja el aire de los pulmones y saca el trozo.'],
          ['Le aprieto el cuello hacia abajo.', false, '¡Nunca se aprieta el cuello! La maniobra se hace en el abdomen, sobre el ombligo.'],
          ['Le aprieto las costillas hacia los lados.', false, 'No es en las costillas: el puño va sobre el ombligo y se tira hacia adentro y arriba.']],
        despues: E => { E.pos = 'detras'; } },
      { t: 'golpes', titulo: '¡5 compresiones!', n: 5, boton: '✊ ¡Hacia adentro y arriba! (ESPACIO / A)',
        texto: 'Haz hasta <b>5 compresiones abdominales</b>: hacia adentro y hacia arriba (ESPACIO / A o el botón).',
        alGolpe: (k, E) => { if (k === 4) { E.sale = 0; E.morada = false; E.atora = false; E.burb = [B('vic', '¡COF! ¡Ahhh…! ¡Puedo respirar!', { dy: 0 })]; snd('correct'); } },
        bien: '¡Salió el trozo de manzana! 🍎 Sofía vuelve a respirar.' },
      { t: 'info', titulo: '¡Lo lograste!', boton: '🏁 Terminar',
        texto: 'Sofía respira y está más tranquila. Aunque ya esté bien, <b>debe revisarla la enfermería o un médico</b>, porque las compresiones abdominales pueden causar lesiones. Si Sofía se hubiera desmayado, habría que bajarla con cuidado al suelo, llamar al 131 y empezar la RCP.',
        prep: E => { E.pos = 'frente'; E.yo.x = 120; E.yo.y = 120; E.yo.dir = 'right'; E.burb = [B('vic', '¡Gracias! 💗', { dy: 0 })]; } }
    ],
    final: () => fin('🍎💗', '¡Salvaste a Sofía! Recuerda:', [
      'Manos al cuello = señal de atragantamiento. Pregunta: «¿Puedes toser o hablar?».',
      'Si tose fuerte: anímala a seguir tosiendo. No le des agua.',
      'Si no puede toser ni respirar: pide a alguien que llame al 131 y actúa.',
      '5 golpes en la espalda (inclinada hacia adelante) y 5 compresiones abdominales (Heimlich), alternando hasta que salga.',
      'Si pierde el conocimiento: al suelo con cuidado, 131 y RCP.'])
  });

  // =============================================================================================
  //  🩹 HERIDAS Y SANGRADO DE NARIZ (patio)
  // =============================================================================================
  registrarEscena({
    id: 'enf_herida', titulo: 'Heridas y sangrado de nariz', icono: '🩹', lugar: 'patio',
    portada: '<div class="big">🩹🤕</div><h3>HERIDAS Y SANGRADO DE NARIZ</h3><p>En el recreo, <b>Diego</b> se cae corriendo y se raspa la rodilla. Y luego a <b>Valentina</b> le empieza a sangrar la nariz.</p>' +
      '<p>Vas a actuar con el <b>botiquín</b>: protegerte, detener la sangre, limpiar y cubrir.</p>',
    inicio: () => ({ vic: { x: 220, y: 120, dir: 'down', body: '#16a085', hair: '#111' }, yo: { x: 100, y: 120, dir: 'right' }, guantes: false, sangre: 1, gasa: false, parche: false, caso: 'rodilla', inclina: 0 }),
    dibujar(g, E) {
      const v = E.vic;
      g.save(); g.translate(v.x + 32, v.y + 60); g.rotate(E.inclina); figura(g, -32, -60, v.body, v.hair, 'down'); g.restore();
      if (E.caso === 'rodilla') {
        if (E.sangre > 0) { g.fillStyle = '#c0392b'; g.fillRect(v.x + 18, v.y + 48, 10, 6); if ((E.t * 2) % 2 < 1.4) g.fillRect(v.x + 21, v.y + 54, 3, 4 + (E.t * 6) % 5); }
        if (E.gasa || E.presion) { g.fillStyle = '#fff'; g.fillRect(v.x + 15, v.y + 45, 16, 11); }
        if (E.parche) { g.fillStyle = '#f5cba7'; g.fillRect(v.x + 14, v.y + 47, 18, 8); g.fillStyle = '#e8b38a'; g.fillRect(v.x + 20, v.y + 48, 6, 6); }
      } else {
        if (E.sangre > 0) { g.fillStyle = '#c0392b'; g.fillRect(v.x + 30, v.y + 20, 4, 3 + (E.t * 5) % 4); }
        if (E.presion || E.aprieta) { g.fillStyle = '#f5cba7'; g.fillRect(v.x + 26, v.y + 15, 12, 5); }
      }
      yoFig(g, E.yo.x, E.yo.y, E.yo.dir, E.yo.mv);
      if (E.guantes) { g.fillStyle = '#5dade2'; g.fillRect(E.yo.x + 6, E.yo.y + 40, 8, 8); g.fillRect(E.yo.x + 50, E.yo.y + 40, 8, 8); }
      if (E.presion && E.caso === 'rodilla') emo(g, '✋', v.x + 24, v.y + 48, 16);
      emo(g, '🧰', 60, 225, 28); letra(g, 'BOTIQUÍN', 60, 250, { size: 9 });
    },
    pasos: [
      { t: 'elige', titulo: 'Rodilla raspada', texto: 'Diego se cayó y se raspó la rodilla: sangra y tiene tierra. ¿Qué haces primero?',
        prep: E => { E.burb.push(B('vic', '¡Auch! Me duele…', { dy: 0 })); },
        ops: [['Le pido que se siente, aviso a un adulto y me pongo guantes desechables del botiquín.', true, 'Los guantes te protegen a ti y a Diego de infecciones. Un adulto ya viene.'],
          ['Le limpio la sangre con mis manos, sin nada.', false, 'Nunca toques sangre ajena sin protección: usa guantes o, si no hay, una bolsa plástica limpia.'],
          ['Le soplo la herida para que no le arda.', false, 'Soplar llena la herida de gérmenes de la boca. No se sopla.']],
        despues: E => { E.burb = []; E.guantes = true; E.yo.tx = 150; E.yo.ty = 120; } },
      { t: 'elige', titulo: 'Detener la sangre', texto: 'La rodilla sigue sangrando. ¿Cómo detienes la sangre?',
        ops: [['Presiono directamente sobre la herida con una gasa limpia.', true, 'La presión directa es la mejor forma de detener un sangrado.'],
          ['Le pongo algodón encima.', false, 'El algodón se pega en la herida y deja pelusas. Usa gasa.'],
          ['Le amarro un cordón muy apretado en la pierna (torniquete).', false, 'El torniquete es solo para hemorragias muy graves y lo usan personas entrenadas. Aquí basta con presión directa.']],
        despues: E => { E.gasa = true; } },
      { t: 'mantener', titulo: 'Presión directa', seg: 8, nota: 'Mantén la presión sin soltar hasta que deje de sangrar.',
        texto: '<b>Mantén apretado</b> ESPACIO / A (o el botón) para presionar la gasa sobre la herida.',
        bien: '¡Dejó de sangrar! La presión continua ayudó a formar el coágulo.', despues: E => { E.sangre = 0; } },
      { t: 'elige', titulo: 'Limpiar', texto: 'Ya no sangra, pero tiene tierra. ¿Cómo limpias la herida?',
        ops: [['Con agua limpia o suero fisiológico, sacando la tierra con suavidad.', true, 'El agua limpia o el suero fisiológico limpian sin dañar la piel.'],
          ['Le echo alcohol directo en la herida.', false, 'El alcohol arde mucho y daña la piel de la herida. Lo mejor es agua limpia o suero.'],
          ['Le pongo pasta de dientes o un remedio casero.', false, 'Los remedios caseros pueden infectar la herida. Solo agua limpia o suero.']] },
      { t: 'elige', titulo: 'Cubrir', texto: 'La herida está limpia. ¿Y para terminar?',
        ops: [['La cubro con un parche o gasa limpia y lo acompaño a la enfermería para que la revisen.', true, 'Cubrir protege la herida de la suciedad. En la enfermería la revisarán.'],
          ['Le digo que siga jugando con la herida destapada.', false, 'Destapada se ensucia y se puede infectar. Cúbrela y que la revise la enfermería.'],
          ['Le pego cinta adhesiva directo sobre la herida.', false, 'La cinta pegada en la herida duele al sacarla y no la protege. Usa un parche o gasa.']],
        despues: E => { E.gasa = false; E.parche = true; E.burb = [B('vic', '¡Gracias! Ya no duele tanto.', { dy: 0 })]; } },
      { t: 'elige', titulo: 'Sangra la nariz', texto: 'Ahora a <b>Valentina</b> le empezó a sangrar la nariz. ¿Cómo debe poner la cabeza?',
        prep: E => { E.burb = []; E.caso = 'nariz'; E.sangre = 1; E.parche = false; Object.assign(E.vic, { body: '#e84393', hair: '#a0522d' }); E.burb.push(B('vic', '¡Me sale sangre de la nariz!', { dy: 0 })); },
        ops: [['Sentada, con la cabeza levemente inclinada hacia ADELANTE.', true, 'Hacia adelante, para que la sangre salga y no se la trague.'],
          ['Con la cabeza hacia ATRÁS.', false, 'Es un mito: hacia atrás se traga la sangre y puede dar náuseas o vómitos. ¡Siempre hacia adelante!'],
          ['Acostada boca arriba.', false, 'Acostada se traga la sangre. Debe estar sentada e inclinada hacia adelante.']],
        despues: E => { E.burb = []; E.inclina = 0.22; } },
      { t: 'elige', titulo: 'Apretar', texto: '¿Qué más tiene que hacer Valentina?',
        ops: [['Apretar con dos dedos la parte blanda de la nariz y respirar por la boca.', true, 'Apretar la parte blanda (bajo el hueso) cierra el lugar por donde sale la sangre.'],
          ['Meterse papel muy adentro de la nariz.', false, 'El papel muy adentro puede lastimar y al sacarlo vuelve a sangrar. Se aprieta la parte blanda por fuera.'],
          ['Sonarse fuerte la nariz una y otra vez.', false, 'Sonarse fuerte hace que sangre más. Hay que apretar y esperar.']],
        despues: E => { E.aprieta = true; } },
      { t: 'mantener', titulo: '10 minutos', seg: 10, boton: '🤏 Mantén apretada la nariz (ESPACIO / A)', nota: '⏱️ Aquí 10 segundos son como los 10 minutos de verdad.',
        texto: '<b>Mantén apretado</b> sin soltar: en la vida real se aprieta la nariz durante <b>10 minutos seguidos</b>.',
        bien: '¡Paró el sangrado! No hay que soltar antes de tiempo para "ver si paró".', despues: E => { E.sangre = 0; E.aprieta = false; } },
      { t: 'elige', titulo: '¿Cuándo avisar?', texto: '¿En qué caso hay que buscar a un profesional de la salud?',
        ops: [['Si no para en unos 20 minutos, si sangra muchísimo o si fue por un golpe fuerte en la cara.', true, 'Esas son señales de alarma. Y siempre es bueno avisar a un adulto o a la enfermería.'],
          ['Nunca: siempre se pasa sola.', false, 'Casi siempre para sola, pero si dura más de 20 minutos, es mucha sangre o fue por un golpe fuerte, hay que consultar.'],
          ['Solo si se mancha el uniforme.', false, 'El uniforme da lo mismo: importa cuánto dura, cuánta sangre sale y si hubo un golpe fuerte.']],
        despues: E => { E.inclina = 0; E.burb = [B('vic', '¡Uf, ya paró! Gracias. 😊', { dy: 0 })]; } }
    ],
    final: () => fin('🩹✨', '¡Excelente primeros auxilios! Recuerda:', [
      'Avisa a un adulto y usa guantes: nunca toques sangre ajena sin protección.',
      'Para detener la sangre: presión directa con una gasa limpia, sin soltar.',
      'Limpia con agua limpia o suero; nada de alcohol directo, algodón ni remedios caseros.',
      'Sangrado de nariz: sentado, cabeza hacia ADELANTE, apretar la parte blanda 10 minutos.',
      'Si no para en 20 minutos o fue por un golpe fuerte: a un profesional de la salud.'])
  });

  // =============================================================================================
  //  📞 LLAMADA AL SAMU 131 (gimnasio)
  // =============================================================================================
  registrarEscena({
    id: 'enf_llamada', titulo: 'Llamada al SAMU 131', icono: '📞', lugar: 'gimnasio',
    portada: '<div class="big">📞🚑</div><h3>LLAMADA AL SAMU 131</h3><p><b>Martín</b> se desmayó en el gimnasio y la profesora Gianinna ya le está haciendo RCP. Ella te mira y te dice: <b>«¡Llama tú a la ambulancia!»</b></p>' +
      '<p>Vas a actuar: marcar el número correcto y responder bien a la operadora. ¡Una buena llamada hace que la ambulancia llegue antes!</p>',
    inicio: () => ({ vic: { x: 230, y: 120 }, yo: { x: 90, y: 120, dir: 'right' }, ay: { x: 380, y: 120, dir: 'left' }, amb: -1, tel: false }),
    tick(dt, E) { if (E.amb >= 0 && E.amb < 1) E.amb = Math.min(1, E.amb + dt * 0.6); },
    dibujar(g, E) {
      const v = E.vic;
      tendido(g, v.x, v.y + 30, '#16a085', '#111');
      const pc = pecho({ x: v.x, y: v.y + 30 }), e = (Math.sin(E.t * 2 * Math.PI * 110 / 60) + 1) / 2 * 5;   // la profe comprime a 110 por minuto
      figura(g, pc.x - 32, pc.y - 62 + e, '#d35400', '#3b2412', 'down');
      g.fillStyle = '#f5cba7'; g.fillRect(pc.x - 9, pc.y - 26 + e, 6, 22); g.fillRect(pc.x + 3, pc.y - 26 + e, 6, 22);
      yoFig(g, E.yo.x, E.yo.y, E.yo.dir, E.yo.mv);
      if (E.tel) emo(g, '📱', E.yo.x + 52, E.yo.y + 22, 20);
      if (E.ay) figura(g, E.ay.x, E.ay.y, '#f1c40f', '#3b2412', E.ay.dir, E.ay.mv);
      if (E.amb >= 0) { emo(g, '🚑', W + 40 - E.amb * 150, 238, 46); }
    },
    pasos: [
      { t: 'info', titulo: '¡Llama tú!', boton: '📱 Sacar el teléfono',
        texto: 'La profesora Gianinna hace RCP a Martín sin parar. Tú tienes un teléfono. ¡Ella necesita que llames!',
        prep: E => { E.burb.push({ x: 262, y: 100, txt: '¡Llama tú a la ambulancia, rápido!' }); }, despues: E => { E.tel = true; } },
      { t: 'marcar', titulo: 'Marca el número', texto: '¿A qué número llamas para pedir una <b>ambulancia</b>? Márcalo y aprieta 📞 Llamar.',
        bien: '¡Correcto! El <b>131</b> es el SAMU (ambulancias). La llamada es gratis y funciona desde cualquier teléfono, aunque no tenga saldo.',
        despues: E => { E.burb = [B('yo', '📞 Tuuu… tuuu…')]; } },
      { t: 'elige', titulo: 'La operadora', texto: '🎧 Operadora: <b>«SAMU, ¿cuál es su emergencia?»</b>',
        prep: E => { E.burb = [{ x: 120, y: 112, txt: '🎧 «SAMU, ¿cuál es su emergencia?»', color: '#eaf2f8' }]; },
        ops: [['«Un compañero se desmayó, no responde y no respira normal. Una profesora le está haciendo RCP.»', true, 'Clarísimo: la operadora entiende qué pasa y ya sabe que es grave.'],
          ['«¡Vengan rápido!» y corto.', false, 'Si cortas, no saben qué pasó ni a dónde ir. Hay que explicar y no cortar.'],
          ['«Eeeh… hola, ¿cómo está usted?»', false, 'En una emergencia hay que ir directo al grano: qué pasó y qué tan grave es.']] },
      { t: 'elige', titulo: '¿Dónde?', texto: '🎧 Operadora: <b>«¿Cuál es la dirección exacta?»</b>',
        prep: E => { E.burb = [{ x: 120, y: 112, txt: '🎧 «¿Cuál es la dirección exacta?»', color: '#eaf2f8' }]; },
        ops: [['Digo el nombre del colegio, la calle y el número, la comuna (Ñuñoa) y que estamos en el gimnasio.', true, '¡Muy bien! Con la dirección completa la ambulancia no se pierde. (Apréndete la dirección de tu colegio y de tu casa).'],
          ['«En el colegio.»', false, '¡Hay cientos de colegios! Hay que decir el nombre, la calle, el número y la comuna.'],
          ['«Cerca de un supermercado, no sé la calle.»', false, 'Así la ambulancia se puede perder. Si no la sabes, pregúntasela a un adulto o búscala en un cartel. ¡Mejor apréndetela!']] },
      { t: 'elige', titulo: '¿Quién?', texto: '🎧 Operadora: <b>«¿Qué edad tiene y qué pasó antes de desmayarse?»</b>',
        prep: E => { E.burb = [{ x: 120, y: 112, txt: '🎧 «¿Qué edad tiene y qué pasó?»', color: '#eaf2f8' }]; },
        ops: [['«Tiene 15 años. Estaba jugando básquet, se cayó de repente y no despierta.»', true, 'Datos claros y cortos: así el equipo llega preparado.'],
          ['«No importa eso, ¡vengan!»', false, 'Sí importa: esas preguntas ayudan a mandar la ayuda correcta. Responder no atrasa la ambulancia.'],
          ['Invento algo para que se apuren más.', false, 'Nunca inventes: con información falsa pueden mandar la ayuda equivocada.']] },
      { t: 'elige', titulo: 'No cortes', texto: '🎧 Operadora: <b>«No corte. Le voy a dar instrucciones.»</b>',
        prep: E => { E.burb = [{ x: 120, y: 112, txt: '🎧 «No corte. Le daré instrucciones.»', color: '#eaf2f8' }]; },
        ops: [['Pongo el altavoz, no corto y le repito las instrucciones a la profesora.', true, 'Perfecto: la operadora los guía mientras la ambulancia va en camino.'],
          ['Corto para ir a ayudar más rápido.', false, 'No cortes hasta que la operadora te diga. Te puede dar instrucciones muy importantes.'],
          ['Le paso el teléfono a otro y me voy.', false, 'Quédate con la llamada y ayuda a la profe con lo que diga la operadora.']] },
      { t: 'elige', titulo: 'Mientras llega', texto: 'La ambulancia viene en camino. Hay varios compañeros mirando. ¿Qué les pides?',
        ops: [['Que uno espere en la entrada del colegio para guiar a la ambulancia y otro traiga el DEA de la enfermería.', true, '¡Excelente! Así los paramédicos llegan directo al gimnasio y el DEA está listo.'],
          ['Que todos se acerquen a mirar.', false, 'Los curiosos estorban. Mejor dales tareas útiles: guiar a la ambulancia y traer el DEA.'],
          ['Que graben un video para subirlo a redes.', false, 'Nunca: no ayuda y no respeta la privacidad de Martín.']],
        despues: E => { E.burb = [B('yo', '¡Joaquín, espera la ambulancia en la entrada! ¡Ema, trae el DEA!')]; E.ay.tx = 520; E.ay.ty = 100; E.ay.vel = 260; } },
      { t: 'info', titulo: '¡Llegó el SAMU!', boton: '🏁 Terminar',
        texto: 'Gracias a tu llamada clara y a que alguien los esperó en la entrada, la ambulancia llegó directo al gimnasio. ¡Tu llamada fue clave! 🚑',
        prep: E => { E.amb = 0; E.burb = [B('yo', '¡Aquí estamos!')]; } }
    ],
    final: () => fin('📞🚑', '¡Llamada perfecta! Recuerda:', [
      '131 SAMU (ambulancia) · 132 Bomberos · 133 Carabineros. Son gratis y funcionan sin saldo.',
      'Di qué pasó, la dirección COMPLETA (calle, número y comuna) y cuántas personas necesitan ayuda.',
      'Habla claro, responde las preguntas y no inventes nada.',
      'No cortes hasta que te digan: pon el altavoz y sigue las instrucciones.',
      'Manda a alguien a esperar la ambulancia en la entrada.'])
  });

  // =============================================================================================
  //  🤔 ¿QUÉ HAGO SI…? · 8 casos al azar, hay que acertar 6
  // =============================================================================================
  const CASOS = [
    { e: '♨️🍲', s: 'En el casino, a un compañero se le da vuelta la sopa caliente sobre la mano.', o: ['Enfriar la quemadura con agua corriente fría (no helada) entre 10 y 20 minutos y avisar a un adulto.', 'Ponerle pasta de dientes o mantequilla.', 'Ponerle hielo directo sobre la piel.', 'Reventar las ampollas para que se seque.'], c: 0,
      x: 'El agua fría corriendo calma el dolor y evita que la quemadura se haga más profunda. La pasta de dientes, la mantequilla y el hielo directo la empeoran, y las ampollas no se revientan.' },
    { e: '⚡🧍', s: 'Una compañera cae al suelo y empieza a convulsionar (se sacude sin control).', o: ['Alejar los objetos peligrosos, protegerle la cabeza con algo blando, no sujetarla, contar el tiempo y avisar. Cuando pare, ponerla de lado.', 'Meterle un lápiz o una cuchara en la boca para que no se muerda la lengua.', 'Sujetarla con fuerza para que deje de moverse.', 'Darle agua para que se calme.'], c: 0,
      x: 'Nunca se mete nada en la boca ni se sujeta a la persona: puedes lastimarla. Se protege, se cuenta el tiempo (si dura más de 5 minutos, 131) y después va de lado.' },
    { e: '🤕🤢', s: 'Un compañero se golpeó fuerte la cabeza en el recreo. Media hora después vomita y tiene mucho sueño.', o: ['Avisar de inmediato a un adulto o a la enfermería: son señales de alarma y no hay que dejarlo solo.', 'Dejarlo dormir una siesta para que se le pase.', 'Darle un remedio para el dolor que tengo en la mochila.', 'Decirle que no es nada y que siga jugando.'], c: 0,
      x: 'Los vómitos, el sueño excesivo, la confusión o el dolor de cabeza fuerte después de un golpe son señales de alarma: necesita atención médica. Nunca des remedios por tu cuenta.' },
    { e: '🦶⚽', s: 'Jugando a la pelota, un compañero se dobla el tobillo: le duele y se hincha.', o: ['Que deje de jugar, frío envuelto en un paño por 15–20 minutos, el pie en alto y avisar a un adulto.', 'Hacerle un masaje fuerte en el tobillo.', 'Que siga jugando para que "se le enfríe".', 'Ponerle una bolsa de agua bien caliente.'], c: 0,
      x: 'Reposo, frío (nunca directo sobre la piel), compresión suave y elevar el pie. El masaje fuerte y el calor aumentan la hinchazón.' },
    { e: '😵‍💫', s: 'En la formación, una compañera dice que se marea, está pálida y siente que se va a desmayar.', o: ['Ayudarla a acostarse boca arriba, levantarle las piernas, aflojarle la ropa y que tenga aire fresco.', 'Hacerla caminar rápido para que se le pase.', 'Darle palmadas fuertes en la cara.', 'Dejarla de pie para que no se ensucie.'], c: 0,
      x: 'Acostada con las piernas en alto, llega más sangre al cerebro y se recupera. Si no se recupera rápido o no responde, hay que avisar y llamar al 131.' },
    { e: '🌬️😮‍💨', s: 'Un compañero con asma empieza a respirar con dificultad y con un silbido en el pecho.', o: ['Ayudarlo a sentarse derecho, calmarlo, que use SU inhalador como se lo indicó su médico, y avisar a un adulto.', 'Acostarlo boca arriba en el suelo.', 'Prestarle el remedio de otro compañero.', 'Llevarlo a correr para que se le abran los pulmones.'], c: 0,
      x: 'Sentado y derecho respira mejor. Solo debe usar su propio inhalador. Si no mejora o le cuesta mucho hablar, hay que llamar al 131.' },
    { e: '🐝😰', s: 'A una compañera le picó una abeja y se le está hinchando la cara y le cuesta respirar.', o: ['Es una alergia grave: avisar a un adulto y llamar al 131 de inmediato. Si tiene su autoinyector de adrenalina, que un adulto la ayude a usarlo.', 'Ponerle barro en la picadura y esperar.', 'Darle agua y que se acueste a dormir.', 'Esperar a que se le pase sola.'], c: 0,
      x: 'La hinchazón de la cara y la dificultad para respirar después de una picadura o un alimento son señales de anafilaxia, una emergencia: ¡131 de inmediato!' },
    { e: '🍬😓', s: 'Un compañero con diabetes está tembloroso, sudado y un poco confundido, pero despierto.', o: ['Darle algo con azúcar (jugo, caramelos o una bebida con azúcar) y avisar a un adulto.', 'Ponerle insulina.', 'Dejarlo dormir para que descanse.', 'Darle una bebida sin azúcar (light).'], c: 0,
      x: 'Son señales de azúcar baja (hipoglucemia): necesita azúcar rápido. Nunca se pone insulina en ese caso. Si no está despierto, no se le da nada por la boca: 131.' },
    { e: '👁️🧪', s: 'En el laboratorio, a una compañera le salpica un líquido en el ojo.', o: ['Lavar el ojo con abundante agua limpia por unos 15 minutos, sin frotar, y avisar al profesor.', 'Frotarse el ojo fuerte con la mano.', 'Ponerse gotas de cualquier remedio.', 'Taparse el ojo y esperar a que se pase.'], c: 0,
      x: 'El agua abundante arrastra el químico. Frotar puede dañar el ojo. Después, que lo revise un profesional.' },
    { e: '🦷😬', s: 'A un compañero se le cae un diente definitivo por un golpe.', o: ['Tomar el diente por la corona (la parte blanca, no la raíz), guardarlo en leche y avisar para que vaya rápido al dentista.', 'Botarlo porque ya no sirve.', 'Lavarlo con jabón y cepillo.', 'Envolverlo en papel seco.'], c: 0,
      x: 'Un diente definitivo se puede reimplantar si se llega rápido al dentista. No se toca la raíz, no se refriega y se guarda en leche.' },
    { e: '☀️🥵', s: 'En un paseo con mucho calor, un compañero tiene dolor de cabeza, mareo y la piel muy caliente.', o: ['Llevarlo a la sombra, aflojarle la ropa, refrescarlo con agua, darle agua a sorbos si está despierto y avisar.', 'Que siga caminando al sol para acostumbrarse.', 'Darle una bebida energética.', 'Taparlo con una chaqueta.'], c: 0,
      x: 'Puede ser un golpe de calor: hay que bajar la temperatura. Si está confundido o no responde, 131.' },
    { e: '🩸💪', s: 'Un compañero se corta el brazo con un vidrio y sangra mucho.', o: ['Presionar fuerte con un paño limpio; si se empapa, poner otro encima sin sacar el primero, y llamar a un adulto y al 131.', 'Sacar el paño cada rato para ver si paró.', 'Lavarlo con mucha agua mientras sangra sin parar.', 'Pedirle que mueva el brazo para que circule la sangre.'], c: 0,
      x: 'Ante un sangrado abundante: presión directa fuerte y continua. Si sacas el paño, se rompe el coágulo y vuelve a sangrar.' },
    { e: '😴🫁', s: 'Encuentras a un compañero tirado en el baño: no responde, pero SÍ respira normalmente.', o: ['Avisar y llamar al 131, ponerlo en posición lateral de seguridad (de lado) y vigilar que siga respirando.', 'Darle agua para que despierte.', 'Sentarlo apoyado en la pared.', 'Dejarlo ahí y volver a clases.'], c: 0,
      x: 'De lado, la lengua no tapa la vía aérea y si vomita no se ahoga. Si deja de respirar normal: ¡RCP!' }
  ];
  L.JUEGOS.enf_casos = { tipo: 'pantalla', abrir: () => { const mk = () => Object.assign(crearCasos(), { reiniciar: mk }); L.abrirMG(mk()); } };
  function crearCasos() {
    const preg = mezclar(CASOS).slice(0, 8).map(q => { const ord = mezclar(q.o.map((_, k) => k)); return Object.assign({}, q, { ord }); });
    let api, i = 0, bien = 0, sel = 0, resp = false;
    function pinta() {
      if (i >= preg.length) {
        const gano = bien >= 6;
        api.body.innerHTML = '';
        api.fin({ gano, mision: 'enf_casos', puntaje: bien, emoji: gano ? '🏥🧠' : '📖',
          texto: 'Acertaste ' + bien + ' de ' + preg.length + ' casos. ' + (gano ? '¡Sabes cómo actuar en una emergencia del colegio! Y recuerda: siempre avisa a un adulto.' : 'Necesitas 6 aciertos. Lee las explicaciones con calma y vuelve a intentarlo. 💪') });
        return;
      }
      const q = preg[i]; resp = false; sel = 0;
      api.info('🤔 Caso ' + (i + 1) + '/' + preg.length + ' · ✅ ' + bien);
      api.body.innerHTML = '<div class="mgCard" style="text-align:center"><div style="font-size:40px;letter-spacing:4px">' + q.e + '</div>' +
        '<h4 style="margin-top:6px">🚨 Caso ' + (i + 1) + '</h4><p style="font-size:15px">' + escT(q.s) + '</p><p style="color:#9fe8ff">¿Qué haces?</p></div>' +
        '<div style="display:grid;gap:6px">' + q.ord.map((k, j) => '<button class="mgBtn" data-k="' + k + '" data-j="' + j + '" style="text-align:left;font-size:13px;line-height:1.35">👉 ' + escT(q.o[k]) + '</button>').join('') + '</div><div id="enfX"></div>';
      marca();
      api.body.querySelectorAll('[data-k]').forEach(b => {
        b.onclick = () => {
          if (resp) return; resp = true;
          const k = +b.dataset.k, ok = k === q.c;
          if (ok) bien++;
          snd(ok ? 'correct' : 'wrong');
          api.body.querySelectorAll('[data-k]').forEach(x => { x.disabled = true; x.style.outline = ''; if (+x.dataset.k === q.c) x.classList.add('go'); else if (x === b) x.classList.add('warn'); });
          $('enfX').innerHTML = '<div class="mgCard" style="margin-top:8px;border-color:' + (ok ? '#2ecc71' : '#e74c3c') + '"><h4>' + (ok ? '✅ ¡Así se hace!' : '❌ Esa no era') + '</h4><p>🩺 ' + escT(q.x) + '</p>' +
            '<button class="mgBtn go" id="enfSig">Siguiente ▶</button></div>';
          const s = $('enfSig'); s.onclick = () => { i++; pinta(); }; try { s.focus({ preventScroll: true }); } catch (e) {}
        };
      });
    }
    function marca() { api.body.querySelectorAll('[data-j]').forEach(b => { b.style.outline = +b.dataset.j === sel ? '3px solid #9fe8ff' : ''; }); }
    return {
      titulo: '🤔 ¿Qué hago si…?',
      juego: {
        iniciar(a) {
          api = a;
          api.body.innerHTML = '<div class="mgCard"><h4>🏥 Emergencias en el colegio</h4><p>Te contaré <b>8 situaciones</b> que pueden pasar en el colegio. En cada una, elige lo que harías. Necesitas <b>6 aciertos</b>.</p>' +
            '<p>Regla de oro: <b>tú das los primeros auxilios mientras llega la ayuda, pero SIEMPRE avisas a un adulto</b>. 🙋</p>' +
            '<button class="mgBtn go" id="enfSig">🚨 ¡Empezar!</button></div>';
          $('enfSig').onclick = pinta;
        },
        key(k, down) {
          if (!down) return;
          const s = $('enfSig'); if (s && k === 'A') { s.click(); return; }
          const n = api.body.querySelectorAll('[data-j]').length; if (!n || resp) return;
          if (k === 'up') sel = (sel + n - 1) % n; if (k === 'down') sel = (sel + 1) % n; marca();
          if (k === 'A') { const b = api.body.querySelector('[data-j="' + sel + '"]'); if (b) b.click(); }
        }
      }
    };
  }

  window.ENFERMERIA = { ROOM, CASOS };
})();
