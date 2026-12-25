// ===== JARDÍN DEL COLEGIO 🌳 (se entra por el portón de la derecha del patio) =====
// Se carga DESPUÉS del script principal de index.html (<script src="jardin.js"></script>, después de sala_convivencia.js).
// Usa las variables del juego: MAPS, cur, p, T, ctx, rect, V, frame, me, toast, say, mulberry, completeMission,
// cicloDe, hechaEsteCiclo, minParaRenovar, showMs.
//
// Qué hay:
//  · Un parque con árboles, flores, un estanque con patos, bancas y caminos.
//  · Fauna: aves que saltan y salen volando si te acercas, aves que cantan en los árboles, patos y mariposas.
//  · Un PUNTO LIMPIO con 5 contenedores de reciclaje (🔵 papel y cartón · 🟡 plásticos y latas · 🟢 vidrio · 🟤 orgánicos · ⚪ basura común).
//  · MISIÓN DE RECICLAJE (se empieza desde el cuadro «Ver las misiones» de la guardaparque Lucía, junto a las otras 4 del jardín):
//    hay 8 residuos botados por el jardín. Se recogen caminando sobre ellos
//    (de a uno), y se depositan mirando el contenedor correcto y pulsando Espacio (o el botón A). Al clasificar todos, Lucía
//    entrega las anotaciones positivas (o se cobran en el mismo cuadro). La misión se RENUEVA cada 30 minutos con residuos nuevos en otros lugares (renewMin en juego.js).
(function () {
  const ROOM = 'jardin', W = 28, H = 18;

  // ---------------------------------------------------------------------------------------------
  //  MAPA   % seto · . pasto · 0 camino · T árbol · b banca · @ estanque · 9 cantero de flores · ^ contenedor · E portón
  // ---------------------------------------------------------------------------------------------
  const A = [];
  for (let y = 0; y < H; y++) { const r = []; for (let x = 0; x < W; x++) r.push((y === 0 || y === H - 1 || x === 0 || x === W - 1) ? '%' : '.'); A.push(r); }
  A[9][0] = 'E';
  const set = (x, y, c) => { if (A[y] && A[y][x] !== undefined && A[y][x] !== '%' && A[y][x] !== 'E') A[y][x] = c; };
  for (let x = 1; x <= 26; x++) set(x, 9, '0');                       // camino principal (desde el portón)
  for (let y = 2; y <= 15; y++) set(13, y, '0');                      // camino de norte a sur
  for (let x = 13; x <= 24; x++) set(x, 4, '0');                      // camino hacia el punto limpio
  for (let x = 2; x <= 13; x++) set(x, 14, '0');                      // camino del sur
  // estanque: forma orgánica (la misma que se dibuja en estanque()); son agua las casillas cuyo centro queda dentro
  const POZA = { x1: 3, y1: 3, x2: 9, y2: 7, fase: [1.3, 4.1, 2.2] };
  POZA.cx = (POZA.x1 + POZA.x2 + 1) / 2 * T; POZA.cy = (POZA.y1 + POZA.y2 + 1) / 2 * T; POZA.rx = (POZA.x2 - POZA.x1 + 1) / 2 * T - 2; POZA.ry = (POZA.y2 - POZA.y1 + 1) / 2 * T - 2;
  POZA.r = (px, py) => { const dx = (px - POZA.cx) / POZA.rx, dy = (py - POZA.cy) / POZA.ry, a = Math.atan2(dy, dx), f = POZA.fase;
    return Math.hypot(dx, dy) / (1 + .05 * Math.sin(3 * a + f[0]) + .035 * Math.sin(5 * a + f[1]) + .025 * Math.sin(7 * a + f[2])); };
  for (let y = POZA.y1; y <= POZA.y2; y++) for (let x = POZA.x1; x <= POZA.x2; x++) if (POZA.r(x * T + 16, y * T + 16) < 0.97) set(x, y, '@');
  [[2, 11, 4, 12], [9, 11, 11, 12], [17, 11, 20, 12], [22, 13, 25, 14], [15, 6, 17, 7]].forEach(([x1, y1, x2, y2]) => { for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) set(x, y, '9'); });
  [[3, 2], [10, 2], [16, 2], [26, 2], [2, 7], [11, 6], [25, 7], [2, 16], [8, 16], [17, 16], [22, 16], [26, 12], [6, 12], [24, 10], [20, 7]].forEach(([x, y]) => { if (A[y][x] === '.') A[y][x] = 'T'; });
  [[11, 10], [15, 10], [11, 8], [15, 8]].forEach(([x, y]) => { if (A[y][x] === '.') A[y][x] = 'b'; });
  const BINES = [
    { x: 19, y: 3, tipo: 'azul',     nombre: 'Papel y cartón',      corto: 'PAPEL',    color: '#2e86de', oscuro: '#1b4f8a', emoji: '📰', info: 'Contenedor AZUL: papel y cartón limpios (diarios, hojas, cajas).' },
    { x: 20, y: 3, tipo: 'amarillo', nombre: 'Plásticos y latas',   corto: 'PLÁSTICO', color: '#f1c40f', oscuro: '#a07d05', emoji: '🧴', info: 'Contenedor AMARILLO: botellas y envases de plástico, latas y cajas de jugo.' },
    { x: 21, y: 3, tipo: 'verde',    nombre: 'Vidrio',              corto: 'VIDRIO',   color: '#27ae60', oscuro: '#176b3a', emoji: '🍾', info: 'Contenedor VERDE: botellas y frascos de vidrio.' },
    { x: 22, y: 3, tipo: 'cafe',     nombre: 'Orgánicos (compost)', corto: 'ORGÁNICO', color: '#8d5524', oscuro: '#573213', emoji: '🍎', info: 'Contenedor CAFÉ: restos de comida y cáscaras. Se convierten en compost, ¡abono para las plantas!' },
    { x: 23, y: 3, tipo: 'gris',     nombre: 'Basura común',        corto: 'COMÚN',    color: '#7f8c8d', oscuro: '#4d5656', emoji: '🗑️', info: 'Contenedor GRIS: lo que no se puede reciclar (papel sucio, envoltorios sucios).' }
  ];
  BINES.forEach(b => { A[b.y][b.x] = '^'; });
  const ROWS = A.map(r => r.join(''));

  MAPS[ROOM] = {
    rows: ROWS, fl: ['#8fd694', '#84cc8a'],
    hint: 'Jardín 🌳 · aves, flores y el punto limpio ♻️ · habla con la guardaparque Lucía · el portón de la izquierda vuelve al patio',
    warps: { '0,9': ['patio', 28, 10, 'left'] }
  };
  // portón en el patio (cerca derecha) que lleva al jardín
  const pr = MAPS.patio.rows[10];
  MAPS.patio.rows[10] = pr.slice(0, 29) + 'E' + pr.slice(30);
  MAPS.patio.warps['29,10'] = [ROOM, 1, 9, 'right'];
  MAPS.patio.hint += ' · 🌳 el portón de la derecha lleva al jardín';

  // ---------------------------------------------------------------------------------------------
  //  RESIDUOS DE LA MISIÓN
  // ---------------------------------------------------------------------------------------------
  const POOL = [
    { id: 'botella',  emoji: '🧴', nombre: 'botella de plástico',   tipo: 'amarillo', porque: 'Los envases de plástico van al contenedor amarillo.' },
    { id: 'lata',     emoji: '🥫', nombre: 'lata de conserva',      tipo: 'amarillo', porque: 'Las latas de metal van al contenedor amarillo, junto con los plásticos.' },
    { id: 'jugo',     emoji: '🧃', nombre: 'caja de jugo',          tipo: 'amarillo', porque: 'Los envases como las cajas de jugo, vacíos, van al contenedor amarillo.' },
    { id: 'diario',   emoji: '📰', nombre: 'diario viejo',          tipo: 'azul',     porque: 'El papel va al contenedor azul. ¡Reciclarlo ayuda a cuidar los árboles!' },
    { id: 'caja',     emoji: '📦', nombre: 'caja de cartón',        tipo: 'azul',     porque: 'El cartón limpio va al contenedor azul. ¡Aplástalo para que ocupe menos espacio!' },
    { id: 'cuaderno', emoji: '📓', nombre: 'hojas de cuaderno',     tipo: 'azul',     porque: 'Las hojas de papel van al contenedor azul. ¡Antes puedes usarlas por los dos lados!' },
    { id: 'vidrio',   emoji: '🍾', nombre: 'botella de vidrio',     tipo: 'verde',    porque: 'El vidrio va al contenedor verde, y se puede reciclar muchas veces.' },
    { id: 'frasco',   emoji: '🍶', nombre: 'frasco de vidrio',      tipo: 'verde',    porque: 'Los frascos de vidrio, bien vaciados, van al contenedor verde.' },
    { id: 'manzana',  emoji: '🍎', nombre: 'cáscara de manzana',    tipo: 'cafe',     porque: 'Los restos de comida son orgánicos: van al contenedor café y se transforman en compost.' },
    { id: 'platano',  emoji: '🍌', nombre: 'cáscara de plátano',    tipo: 'cafe',     porque: 'Las cáscaras son orgánicas: van al contenedor café para hacer compost.' },
    { id: 'servilleta', emoji: '🧻', nombre: 'servilleta sucia',    tipo: 'gris',     porque: 'El papel sucio con comida no se puede reciclar: va a la basura común (gris).' },
    { id: 'envoltorio', emoji: '🍬', nombre: 'envoltorio sucio',    tipo: 'gris',     porque: 'Los envoltorios sucios o mezclados no se reciclan: van a la basura común (gris).' }
  ];
  const defDe = id => POOL.find(q => q.id === id);

  // Estado de la misión (se guarda en la pestaña para no perderlo al recargar)
  const VACIO = () => ({ accepted: false, ciclo: 0, items: [], carrying: null });
  let M = VACIO();
  try { const r = JSON.parse(sessionStorage.getItem('reciclajeState') || 'null'); if (r && Array.isArray(r.items)) M = r; } catch (e) {}
  const guardar = () => { try { sessionStorage.setItem('reciclajeState', JSON.stringify(M)); } catch (e) {} };
  const hecha = () => hechaEsteCiclo('reciclaje');
  const todosListos = () => M.items.length > 0 && M.items.every(i => i.estado === 'listo');
  const activa = () => M.accepted && !hecha();

  // 8 residuos (al menos uno de cada contenedor) en lugares al azar; con la misma semilla quedan en los mismos lugares
  function generar(ciclo) {
    const rnd = mulberry((ciclo * 1597334677) ^ 0x1b873593);
    const porTipo = {}; POOL.forEach(q => (porTipo[q.tipo] = porTipo[q.tipo] || []).push(q));
    const elegidos = Object.keys(porTipo).map(t => porTipo[t][Math.floor(rnd() * porTipo[t].length)]);
    const resto = POOL.filter(q => !elegidos.includes(q));
    while (elegidos.length < 8) elegidos.push(resto.splice(Math.floor(rnd() * resto.length), 1)[0]);
    const ocupadas = NPCS.map(n => [n.x, n.y]);
    const cand = [];
    for (let y = 2; y <= H - 3; y++) for (let x = 2; x <= W - 3; x++) {
      const c = ROWS[y][x];
      if (c !== '.' && c !== '0') continue;
      if (y <= 5 && x >= 17) continue;                                   // no encima del punto limpio
      if (x <= 3 && y >= 8 && y <= 10) continue;                         // ni en la entrada
      if (ocupadas.some(([ox, oy]) => Math.abs(ox - x) + Math.abs(oy - y) <= 1)) continue;
      cand.push([x, y]);
    }
    const pos = []; let g = 0;
    while (pos.length < elegidos.length && g++ < 800) { const c = cand[Math.floor(rnd() * cand.length)]; if (pos.every(o => Math.abs(o[0] - c[0]) + Math.abs(o[1] - c[1]) >= 5)) pos.push(c); }
    while (pos.length < elegidos.length) pos.push(cand[Math.floor(rnd() * cand.length)]);
    for (let i = elegidos.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [elegidos[i], elegidos[j]] = [elegidos[j], elegidos[i]]; }
    return elegidos.map((q, i) => ({ k: q.id, x: pos[i][0], y: pos[i][1], estado: 'suelo' }));
  }

  // ---------------------------------------------------------------------------------------------
  //  PERSONAJES
  // ---------------------------------------------------------------------------------------------
  const lucia = {
    name: 'Guardaparque Lucía', body: '#2d6a4f', hair: '#8b4513', x: 16, y: 5, dir: 'down', lines: [],
    script: () => guionLucia()
  };
  const daniela = { name: 'Daniela', body: '#e84393', hair: '#2d1b0e', x: 7, y: 8, dir: 'up', roam: 2,
    lines: ['¡Mira, un pajarito! 🐦 Si te acercas despacito, no se asusta… si vas rápido, ¡sale volando!', 'Me encanta venir a mirar los patos del estanque. 🦆'] };
  const benjamin = { name: 'Benjamín', body: '#0984e3', hair: '#111111', x: 14, y: 11, dir: 'left', roam: 2,
    lines: ['Mi mamá hace compost con las cáscaras de la cocina. ¡Después lo usamos de abono para las plantas! 🌱', 'Las 3 R son: Reducir, Reutilizar y Reciclar. ♻️'] };
  const NPCS = [lucia, daniela, benjamin];
  MAPS[ROOM].npcs = NPCS;

  function guionLucia() {
    if (hecha()) return { lines: [
      '¡Gracias! El jardín quedó limpio y las aves están felices. 🐦✨',
      'Pero ya sabes cómo son los visitantes… en unos ' + minParaRenovar('reciclaje') + ' minutos habrá basura nueva y te voy a necesitar de nuevo. ⏰',
      'Mientras tanto, disfruta del parque: mira las flores 🌸, los patos 🦆 y las mariposas 🦋.'] };
    if (!M.accepted) return { lines: [      // la misión ya NO empieza aquí: se elige en el cuadro de misiones del jardín
      '¡Hola! Soy la guardaparque Lucía 🌳. Cuido este jardín: las flores, los árboles y las aves que viven aquí. 🐦',
      'Pero algunas personas dejan basura botada, ¡y eso daña a los animales y a las plantas! 😟 Hoy encontré residuos botados por el jardín.'] };
    if (!todosListos()) {
      const listos = M.items.filter(i => i.estado === 'listo').length;
      return { lines: [
        'Llevas ' + listos + ' de ' + M.items.length + ' residuos clasificados. ♻️',
        'Recuerda: 🔵 azul = papel y cartón · 🟡 amarillo = plásticos y latas · 🟢 verde = vidrio · 🟤 café = restos de comida · ⚪ gris = lo que no se recicla.',
        'Los residuos están en el pasto y los caminos. ¡Camina sobre ellos para recogerlos! 👀'] };
    }
    return { lines: [
      '¡Clasificaste los ' + M.items.length + ' residuos de forma correcta! 🎉 ¡Qué buen ciudadano del planeta!',
      'Cuando separamos la basura, el papel, el plástico y el vidrio pueden transformarse en cosas nuevas, y los restos de comida se vuelven abono. 🌍',
      'Aquí está tu recompensa: ¡anotaciones positivas 📝! Pásate por el kiosko del patio para canjearlas. 😎'],
      onEnd: entregar };
  }

  // Instrucciones y acciones de la misión (las usa el cuadro de misiones del jardín, en misiones_sectores.js)
  const INSTRUCCIONES = [
    'Para cuidar el planeta existen las 3 R: REDUCIR (usar menos cosas), REUTILIZAR (darles otro uso) y RECICLAR (separarlas para que se transformen en algo nuevo). ♻️',
    'En el punto limpio (arriba a la derecha) hay 5 contenedores: 🔵 azul = papel y cartón · 🟡 amarillo = plásticos y latas · 🟢 verde = vidrio · 🟤 café = restos de comida (compost) · ⚪ gris = basura común, lo que no se puede reciclar.',
    'Hay 8 residuos botados por el jardín. Camina sobre cada uno para recogerlo (puedes llevar uno a la vez) y deposítalo mirando el contenedor correcto y pulsando Espacio (o el botón A). 🧤',
    'Si te equivocas no pasa nada: te explico por qué. Cuando termines, vuelve a «Ver las misiones» (o habla conmigo) para recibir tus anotaciones positivas 📝'];
  function empezar() {
    if (hecha() || activa()) return;
    const c = cicloDe('reciclaje');
    M = { accepted: true, ciclo: c, items: generar(c), carrying: null }; guardar(); showMs();
    toast('♻️ Misión: clasifica los ' + M.items.length + ' residuos del jardín');
  }
  function entregar() { const pr = completeMission('reciclaje'); M = VACIO(); guardar(); showMs(); return pr; }
  const RECICLAJE = {
    estado() { if (hecha()) return 'hecha'; if (!activa()) return 'nueva'; return todosListos() ? 'lista' : 'curso'; },
    avance() { return M.items.filter(i => i.estado === 'listo').length + '/' + M.items.length; },
    minRenovar() { return minParaRenovar('reciclaje'); },
    INSTRUCCIONES, empezar, entregar
  };

  // ---------------------------------------------------------------------------------------------
  //  DIBUJO DEL MAPA
  // ---------------------------------------------------------------------------------------------
  const COLORES_FLOR = ['#e74c3c', '#f1c40f', '#ff9ff3', '#ffffff', '#9b59b6', '#ff7f50', '#74b9ff'];
  const hash = (x, y) => ((x * 73856093) ^ (y * 19349663)) >>> 0;
  const FLORES = [];                                                  // flores sueltas sobre el pasto (decoración)
  (function () {
    const r = mulberry(777);
    for (let i = 0; i < 70; i++) {
      const x = 1 + Math.floor(r() * (W - 2)), y = 1 + Math.floor(r() * (H - 2));
      if (ROWS[y][x] === '.') FLORES.push({ x: x * T + 4 + Math.floor(r() * 24), y: y * T + 6 + Math.floor(r() * 22), c: COLORES_FLOR[Math.floor(r() * COLORES_FLOR.length)], f: r() * 6 });
    }
  })();

  function flor(x, y, c, f) {
    const sw = Math.round(Math.sin(frame / 22 + f) * 1);
    rect(x, y, 1, 5, '#2e8b3e');                                        // tallo
    rect(x - 2 + sw, y - 3, 5, 1, c); rect(x - 1 + sw, y - 4, 3, 3, c); rect(x - 1 + sw, y - 2, 3, 1, '#f9ca24');   // pétalos y centro
  }

  function tiles() {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = ROWS[y][x], X = x * T, Y = y * T, h = hash(x, y);
      if (c === '%') {                                                  // seto
        rect(X, Y, T, T, '#2f7d3a'); rect(X, Y, T, 7, '#3f9b4b');
        for (let i = 0; i < 6; i++) rect(X + ((h >> (i * 3)) & 15) * 2, Y + 8 + ((h >> (i * 2)) & 7) * 3, 3, 2, (i % 2) ? '#256b30' : '#52b45f');
        if (h % 7 === 0) { rect(X + 10, Y + 14, 3, 3, '#ff6b81'); rect(X + 21, Y + 22, 3, 3, '#ffeaa7'); }
      } else if (c === '0') {                                           // camino de baldosas
        rect(X, Y, T, T, '#e8d9b5');
        rect(X + 1 + (h & 3), Y + 2, 12, 8, '#dcc9a0'); rect(X + 17, Y + 4 + (h & 3), 11, 9, '#d6c59c');
        rect(X + 3, Y + 16 + ((h >> 3) & 3), 13, 10, '#d6c59c'); rect(X + 19, Y + 19, 10, 9, '#dcc9a0');
      } else if (c === '@') {                                           // estanque: se dibuja entero en estanque()
      } else if (c === '9') {                                           // cantero de flores
        rect(X, Y, T, T, '#6b4a2b'); rect(X, Y, T, 2, '#7d5a37');
        [[6, 9], [20, 8], [10, 21], [24, 22]].forEach(([dx, dy], i) => flor(X + dx, Y + dy + 5, COLORES_FLOR[(h + i * 3) % COLORES_FLOR.length], i + (h & 7)));
      } else if (c === '^') {
        const b = BINES.find(q => q.x === x && q.y === y); if (b) contenedor(b);
      }
    }
    estanque();
  }

  // ---------------------------------------------------------------------------------------------
  //  🦆 ESTANQUE: orilla de piedras con juncos, agua con profundidad, espuma, lotos y destellos
  // ---------------------------------------------------------------------------------------------
  const EST = (function () {
    const { cx, cy, rx, ry, r } = POZA, M = 16, ox = POZA.x1 * T - M, oy = POZA.y1 * T - M, w = (POZA.x2 - POZA.x1 + 1) * T + 2 * M, h = (POZA.y2 - POZA.y1 + 1) * T + 2 * M;
    const rnd = (a, b) => { let n = (a * 374761393 + b * 668265263) | 0; n = (n ^ (n >>> 13)) * 1274126177 | 0; return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
    return { cx, cy, rx, ry, ox, oy, w, h, r, rnd, cv: null };
  })();
  function hexRGB(c) { return [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16)); }
  function prepararEstanque() {
    const { ox, oy, w, h, r, rnd } = EST, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const g = cv.getContext('2d'), img = g.createImageData(w, h), D = img.data;
    const AG = ['#8fe0f0', '#5fc0e6', '#3c9bd8', '#2f7fc4', '#2668a8'].map(hexRGB);   // de la orilla al centro
    const PI = ['#cfc6b4', '#b8ae9a', '#a39884', '#d9d1c1'].map(hexRGB), BORDE = hexRGB('#3a3042'), ESP = hexRGB('#d8f6ff');
    const put = (i, c, a) => { D[i] = c[0]; D[i + 1] = c[1]; D[i + 2] = c[2]; D[i + 3] = a == null ? 255 : a; };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const px = ox + x + .5, py = oy + y + .5, k = r(px, py), i = (y * w + x) * 4;
      const ancho = 7 / Math.min(EST.rx, EST.ry);                       // ancho de la orilla de piedras
      if (k < 1) {
        if (k > 1 - 2.2 / Math.min(EST.rx, EST.ry)) { put(i, ESP); continue; }   // espuma en la orilla
        let b = Math.min(4, Math.floor((1 - k) * 6.2));                  // bandas de profundidad (con tramado entre ellas)
        const f = (1 - k) * 6.2 - b; if (b < 4 && f > .8 && ((x + y) & 1)) b++;
        put(i, AG[b]);
        if (rnd(x, y) < .012 && b >= 2) put(i, AG[Math.max(0, b - 2)]);  // reflejos sueltos
      } else if (k < 1 + ancho) {                                        // piedras redondeadas de la orilla
        const ang = Math.atan2((py - EST.cy) / EST.ry, (px - EST.cx) / EST.rx), piedra = Math.floor((ang + Math.PI) / (Math.PI * 2) * 46);
        const t = (k - 1) / ancho, tono = PI[piedra % PI.length];
        const filo = Math.abs(((ang + Math.PI) / (Math.PI * 2) * 46) % 1 - .5) > .44;   // junta entre piedras
        if (filo) put(i, [tono[0] * .72, tono[1] * .72, tono[2] * .74]);
        else if (t < .25) put(i, [Math.min(255, tono[0] + 26), Math.min(255, tono[1] + 26), Math.min(255, tono[2] + 22)]);
        else if (t > .78) put(i, [tono[0] * .8, tono[1] * .8, tono[2] * .82]);
        else put(i, tono);
      } else if (k < 1 + ancho + 1.4 / Math.min(EST.rx, EST.ry)) put(i, BORDE);
    }
    g.putImageData(img, 0, 0);
    // hojas de loto (algunas con flor)
    const lotos = [[-.45, -.25, 1], [.35, .3, 0], [.55, -.35, 1], [-.2, .45, 0], [.05, -.55, 0]];
    lotos.forEach(([u, v, flor], n) => {
      const X = EST.cx + u * EST.rx - ox, Y = EST.cy + v * EST.ry - oy, R = 6 + (n % 2);
      g.fillStyle = '#2f8f45'; g.beginPath(); g.ellipse(X, Y + 1, R, R * .62, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#49b35a'; g.beginPath(); g.ellipse(X, Y, R, R * .62, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#7fd36f'; g.fillRect(Math.round(X - R / 2), Math.round(Y - 2), 3, 1);
      g.fillStyle = AG[3] ? 'rgb(' + AG[3].join(',') + ')' : '#2f7fc4'; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + R, Y - 2); g.lineTo(X + R, Y + 2); g.closePath(); g.fill();   // corte de la hoja
      if (flor) { g.fillStyle = '#ff9ec7'; g.fillRect(Math.round(X - 3), Math.round(Y - 4), 6, 3); g.fillRect(Math.round(X - 1), Math.round(Y - 6), 2, 6); g.fillStyle = '#fff1f7'; g.fillRect(Math.round(X - 1), Math.round(Y - 5), 2, 2); g.fillStyle = '#ffd34d'; g.fillRect(Math.round(X), Math.round(Y - 3), 1, 1); }
    });
    EST.cv = cv;
  }
  function juncos(x, y, n, alto) {                                      // totoras y juncos en la orilla
    for (let i = 0; i < n; i++) {
      const dx = x + i * 3 - n, sw = Math.round(Math.sin(frame / 30 + x + i) * 1), hh = alto - (i % 2) * 4;
      rect(dx + sw, y - hh, 2, hh, i % 2 ? '#3f8f3a' : '#56a947');
      if (i % 2 === 0) { rect(dx + sw, y - hh - 6, 2, 6, '#7a4a28'); rect(dx + sw, y - hh - 7, 1, 1, '#a8774f'); }   // espiga de totora
    }
  }
  function estanque() {
    if (!EST.cv) prepararEstanque();
    ctx.drawImage(EST.cv, EST.ox, EST.oy);
    // destellos que se mueven con el agua
    const t = performance.now() / 1000;
    for (let i = 0; i < 14; i++) {
      const u = EST.rnd(i, 7) * 2 - 1, v = EST.rnd(i, 9) * 2 - 1, X = EST.cx + u * EST.rx * .78 + Math.sin(t * .6 + i) * 6, Y = EST.cy + v * EST.ry * .7;
      if (EST.r(X, Y) > .86) continue;
      const brillo = (Math.sin(t * 1.8 + i * 1.7) + 1) / 2; if (brillo < .35) continue;
      ctx.fillStyle = 'rgba(235,252,255,' + (brillo * .9).toFixed(2) + ')';
      ctx.fillRect(Math.round(X), Math.round(Y), 4 + (i % 3) * 2, 1); if (i % 4 === 0) ctx.fillRect(Math.round(X) + 2, Math.round(Y) - 1, 2, 1);
    }
    // juncos en tres puntos de la orilla
    [[-.92, .35, 4, 14], [.88, -.4, 5, 16], [.3, .97, 4, 12]].forEach(([u, v, n, a]) => juncos(Math.round(EST.cx + u * EST.rx), Math.round(EST.cy + v * EST.ry), n, a));
  }

  function contenedor(b) {
    const X = b.x * T, Y = b.y * T;
    rect(X + 5, Y + 10, 22, 20, b.oscuro); rect(X + 6, Y + 11, 20, 18, b.color);                   // cuerpo
    rect(X + 3, Y + 6, 26, 6, b.oscuro); rect(X + 4, Y + 7, 24, 3, b.color);                       // tapa
    rect(X + 8, Y + 30, 4, 2, '#222'); rect(X + 20, Y + 30, 4, 2, '#222');                         // ruedas
    ctx.save(); ctx.textAlign = 'center'; ctx.font = '13px sans-serif'; ctx.fillText(b.emoji, X + 16, Y + 26); ctx.restore();
  }

  function puntoLimpio() {                                              // letrero y nombres del punto limpio
    ctx.save(); ctx.textAlign = 'center';
    rect(18.6 * T, 1.45 * T, 5.8 * T, 0.62 * T, '#6b4423'); rect(18.6 * T + 3, 1.45 * T + 3, 5.8 * T - 6, 0.62 * T - 6, '#8b5a2b');
    ctx.fillStyle = '#fff'; ctx.font = 'bold 10px Courier New'; ctx.fillText('♻ PUNTO LIMPIO ♻', 21.5 * T, 1.45 * T + 17);
    ctx.fillStyle = '#4a3a22'; ctx.font = 'bold 7px Courier New';
    BINES.forEach(b => ctx.fillText(b.corto, b.x * T + 16, 4 * T + 8));
    ctx.restore();
  }

  function residuos() {                                                 // basura botada en el jardín
    if (!activa()) return;
    ctx.save(); ctx.textAlign = 'center'; ctx.font = '18px sans-serif';
    M.items.forEach((it, i) => {
      if (it.estado !== 'suelo') return;
      const d = defDe(it.k), X = it.x * T, Y = it.y * T, bob = Math.round(Math.sin(frame / 10 + i) * 2);
      ctx.globalAlpha = 0.25 + 0.2 * Math.sin(frame / 8 + i); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(X + 16, Y + 22, 13, 0, 7); ctx.fill();   // halo para encontrarlos
      ctx.globalAlpha = 1; ctx.fillText(d.emoji, X + 16, Y + 24 + bob);
    });
    ctx.restore();
  }

  // ---------------------------------------------------------------------------------------------
  //  FAUNA: aves, patos y mariposas
  // ---------------------------------------------------------------------------------------------
  const libre = (tx, ty) => { const r = ROWS[ty]; if (!r) return false; const c = r[tx]; return c === '.' || c === '0'; };
  const oscuro = c => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * 0.72).toString(16).padStart(2, '0')).join('');
  const fauna = { aves: [], arboles: [], patos: [], mariposas: [], notas: [], fx: [], t0: 0 };
  (function () {
    const r = mulberry(4242), cols = ['#e74c3c', '#3498db', '#f1c40f', '#a1887f', '#ecf0f1', '#e67e22', '#9b59b6', '#16a085'];
    let n = 0, guard = 0;
    while (n < 9 && guard++ < 500) { const x = 2 + Math.floor(r() * (W - 4)), y = 2 + Math.floor(r() * (H - 4)); if (libre(x, y)) { fauna.aves.push({ x: x * T + 16, y: y * T + 16, estado: 'pos', t: r() * 2, col: cols[n % cols.length], z: 0, dir: r() < .5 ? 1 : -1, tx: 0, ty: 0, hop: 0 }); n++; } }
    const arbs = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (ROWS[y][x] === 'T') arbs.push([x, y]);
    for (let i = 0; i < 5 && arbs.length; i++) { const [x, y] = arbs.splice(Math.floor(r() * arbs.length), 1)[0]; fauna.arboles.push({ x: x * T + 18, y: y * T + 5, col: cols[(i + 3) % cols.length], t: 1 + r() * 4, canta: 0, dir: r() < .5 ? 1 : -1 }); }
    const agua = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (ROWS[y][x] === '@') agua.push([x, y]);
    for (let i = 0; i < 3; i++) { const [x, y] = agua[Math.floor(r() * agua.length)]; fauna.patos.push({ x: x * T + 16, y: y * T + 16, tx: x * T + 16, ty: y * T + 16, dir: 1, marron: i === 2 }); }
    for (let i = 0; i < 7; i++) fauna.mariposas.push({ x: (2 + r() * (W - 4)) * T, y: (2 + r() * (H - 4)) * T, a: r() * 6.28, v: 14 + r() * 12, c: COLORES_FLOR[i % COLORES_FLOR.length], f: r() * 6 });
  })();

  function actualiza(dt) {
    const px = p.px + 16, py = p.py + 16;
    fauna.aves.forEach(b => {
      const d = Math.hypot(b.x - px, b.y - py);
      if (b.estado !== 'vuelo' && d < 58) {                             // se asusta y sale volando
        for (let k = 0; k < 14; k++) { const a = Math.random() * 6.28, tx = Math.round((b.x + Math.cos(a) * (110 + Math.random() * 90)) / T), ty = Math.round((b.y + Math.sin(a) * (110 + Math.random() * 90)) / T); if (libre(tx, ty)) { b.tx = tx * T + 16; b.ty = ty * T + 16; b.estado = 'vuelo'; b.dir = b.tx > b.x ? 1 : -1; break; } }
      }
      if (b.estado === 'pos') {
        b.z = 0; b.t -= dt;
        if (b.t <= 0) { b.t = 0.8 + Math.random() * 2.2; const a = Math.random() * 6.28, dd = 16 + Math.random() * 28, nx = b.x + Math.cos(a) * dd, ny = b.y + Math.sin(a) * dd; if (libre(Math.floor(nx / T), Math.floor(ny / T))) { b.tx = nx; b.ty = ny; b.estado = 'salto'; b.hop = 0; b.dir = nx > b.x ? 1 : -1; } }
      } else if (b.estado === 'salto') {
        const dx = b.tx - b.x, dy = b.ty - b.y, dist = Math.hypot(dx, dy), st = 70 * dt; b.hop += dt;
        b.z = Math.abs(Math.sin(b.hop * 11)) * 4;
        if (dist <= st) { b.x = b.tx; b.y = b.ty; b.estado = 'pos'; b.z = 0; } else { b.x += dx / dist * st; b.y += dy / dist * st; }
      } else {                                                          // vuelo
        const dx = b.tx - b.x, dy = b.ty - b.y, dist = Math.hypot(dx, dy), st = 130 * dt; b.hop += dt;
        b.z = 10 + Math.sin(b.hop * 8) * 2;
        if (dist <= st) { b.x = b.tx; b.y = b.ty; b.estado = 'pos'; b.z = 0; b.t = 1 + Math.random() * 2; } else { b.x += dx / dist * st; b.y += dy / dist * st; }
      }
    });
    fauna.arboles.forEach(b => {
      b.t -= dt; if (b.canta > 0) b.canta -= dt;
      if (b.t <= 0) { b.t = 3 + Math.random() * 6; b.canta = 1.4; }
      if (b.canta > 0 && Math.hypot(b.x - px, b.y - py) < 6 * T && Math.random() < dt * 4) fauna.notas.push({ x: b.x, y: b.y - 6, v: 0, vx: (Math.random() - .5) * 14, c: '♪' });
    });
    fauna.notas.forEach(n => { n.v += dt; n.y -= 18 * dt; n.x += n.vx * dt; }); fauna.notas = fauna.notas.filter(n => n.v < 1.3);
    fauna.patos.forEach(d => {
      const dx = d.tx - d.x, dy = d.ty - d.y, dist = Math.hypot(dx, dy);
      if (dist < 2) {                                                   // nuevo destino dentro del estanque
        for (let k = 0; k < 10; k++) { const a = Math.random() * 6.28, tx = d.x + Math.cos(a) * 34, ty = d.y + Math.sin(a) * 26; const c = ROWS[Math.floor(ty / T)] && ROWS[Math.floor(ty / T)][Math.floor(tx / T)]; if (c === '@') { d.tx = tx; d.ty = ty; break; } }
      } else { d.x += dx / dist * 14 * dt; d.y += dy / dist * 14 * dt; d.dir = dx > 0 ? 1 : -1; }
    });
    fauna.mariposas.forEach(m => {
      m.a += (Math.random() - .5) * 6 * dt; m.x += Math.cos(m.a) * m.v * dt; m.y += Math.sin(m.a) * m.v * dt * 0.8;
      if (m.x < T || m.x > (W - 1) * T) { m.a = Math.PI - m.a; m.x = Math.max(T, Math.min((W - 1) * T, m.x)); }
      if (m.y < T || m.y > (H - 1) * T) { m.a = -m.a; m.y = Math.max(T, Math.min((H - 1) * T, m.y)); }
    });
    fauna.fx.forEach(f => { f.t += dt; }); fauna.fx = fauna.fx.filter(f => f.t < 1.1);
  }

  function ave(x, y, z, col, dir, vuela) {
    x = Math.round(x); y = Math.round(y); z = Math.round(z);
    ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(x - 4, y + 1, 8, 2);
    rect(x - 4, y - 5 - z, 8, 6, col); rect(x - (dir > 0 ? -2 : 6), y - 8 - z, 4, 4, col);
    rect(x + (dir > 0 ? 6 : -8), y - 7 - z, 2, 1, '#f39c12'); rect(x + (dir > 0 ? 4 : -5), y - 7 - z, 1, 1, '#222');
    rect(x - (dir > 0 ? 7 : -4), y - 4 - z, 3, 2, oscuro(col));
    const aleta = vuela ? (((Date.now() >> 6) % 2) ? -6 : -2) : -3;
    rect(x - 2, y + aleta - z, 5, 2, oscuro(col));
  }
  function pato(d) {
    const x = Math.round(d.x), y = Math.round(d.y), c = d.marron ? '#a1887f' : '#fafafa';
    const fa = (performance.now() / 900 + (d.marron ? .5 : 0)) % 1;                                  // ondas que se abren alrededor del pato
    ctx.strokeStyle = 'rgba(225,248,255,' + (0.55 * (1 - fa)).toFixed(2) + ')'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(x, y + 3, 8 + fa * 10, 3 + fa * 4, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(20,60,110,.25)'; ctx.fillRect(x - 6, y + 3, 12, 2);                          // sombra bajo el pato
    rect(x - 6, y - 3, 11, 6, c); rect(x - (d.dir > 0 ? -3 : 7), y - 7, 5, 5, d.marron ? '#2e7d5b' : '#2e8b57');
    rect(x + (d.dir > 0 ? 7 : -10), y - 5, 3, 2, '#f39c12'); rect(x + (d.dir > 0 ? 5 : -6), y - 6, 1, 1, '#111');
    rect(x - (d.dir > 0 ? 8 : -5), y - 4, 3, 2, c);
  }
  function mariposa(m) {
    const ab = ((Date.now() >> 7) + Math.floor(m.f)) % 2, x = Math.round(m.x), y = Math.round(m.y);
    rect(x, y - 2, 1, 5, '#333');
    if (ab) { rect(x - 4, y - 3, 4, 4, m.c); rect(x + 1, y - 3, 4, 4, m.c); } else { rect(x - 2, y - 3, 2, 5, m.c); rect(x + 1, y - 3, 2, 5, m.c); }
  }

  // ---------------------------------------------------------------------------------------------
  //  GANCHOS QUE USA EL JUEGO
  // ---------------------------------------------------------------------------------------------
  // Letrero VERTICAL pegado a la pared (el texto va de arriba hacia abajo, sin salirse de la casilla): x,y en casillas de la pared; alto en casillas
  function letreroVertical(x, y, alto, letras, flecha) {
    const X = x * T + 4, Y = y * T, W = T - 8, H = alto * T;
    rect(X, Y, W, H, '#5a3a1c'); rect(X + 2, Y + 2, W - 4, H - 4, '#8b5a2b');          // tablón de madera con borde
    rect(X + 3, Y + 3, 2, H - 6, 'rgba(255,255,255,.12)');
    ctx.save(); ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = 'bold 10px Courier New';
    const paso = Math.min(13, (H - 14) / (letras.length + (flecha ? 1 : 0)));
    letras.split('').forEach((c, i) => ctx.fillText(c, X + W / 2, Y + 14 + i * paso));
    if (flecha) { ctx.fillStyle = '#ffe28a'; ctx.fillText('▼', X + W / 2, Y + 14 + letras.length * paso + 1); }
    ctx.restore();
  }
  let ultimaCasilla = '';
  window.JARDIN = {
    fauna,                                                             // (solo para pruebas)
    reciclaje: RECICLAJE,                                              // misión del reciclaje para el cuadro de misiones
    hudText() {
      if (!activa()) return '';
      return '♻️ ' + M.items.filter(i => i.estado === 'listo').length + '/' + M.items.length;
    },
    drawMap() {
      if (cur === 'patio') {                                            // letrero y borde del portón del jardín
        const gx = 29 * T, gy = 10 * T;
        letreroVertical(29, 6.8, 3.1, 'JARDÍN', true);                    // vertical sobre la reja, justo encima del portón
        ctx.save(); ctx.strokeStyle = 'rgba(80,220,110,' + (0.5 + 0.4 * Math.sin(frame / 12)).toFixed(2) + ')'; ctx.lineWidth = 3; ctx.strokeRect(gx + 1.5, gy + 1.5, T - 3, T - 3); ctx.restore();
        return;
      }
      if (cur !== ROOM) return;
      tiles();
      FLORES.forEach(f => flor(f.x, f.y, f.c, f.f));
      puntoLimpio();
      residuos();
      letreroVertical(0, 7.0, 2.9, 'PATIO', true);                       // vertical sobre el seto, justo encima del portón
    },
    drawTop() {
      if (cur !== ROOM) return;
      const ahora = performance.now(), dt = Math.min(0.05, (ahora - (fauna.t0 || ahora)) / 1000); fauna.t0 = ahora;
      actualiza(dt);
      fauna.patos.forEach(pato);
      fauna.mariposas.forEach(mariposa);
      fauna.aves.slice().sort((a, b) => a.y - b.y).forEach(b => ave(b.x, b.y, b.z, b.col, b.dir, b.estado === 'vuelo'));
      fauna.arboles.forEach(b => ave(b.x, b.y, 0, b.col, b.dir, false));
      ctx.save(); ctx.textAlign = 'center'; ctx.font = 'bold 12px sans-serif'; ctx.fillStyle = '#6c5ce7';
      fauna.notas.forEach(n => { ctx.globalAlpha = Math.max(0, 1 - n.v / 1.3); ctx.fillText(n.c, n.x, n.y); }); ctx.globalAlpha = 1;
      if (M.carrying) {                                                 // el residuo que llevas en las manos
        const d = defDe(M.carrying); ctx.font = '18px sans-serif'; ctx.fillText(d.emoji, p.px + 16, p.py - 6 + Math.round(Math.sin(frame / 8) * 1.5));
      }
      fauna.fx.forEach(f => { ctx.globalAlpha = Math.max(0, 1 - f.t / 1.1); ctx.fillStyle = f.c; ctx.font = 'bold 16px sans-serif'; ctx.fillText(f.txt, f.x, f.y - f.t * 26); }); ctx.globalAlpha = 1;
      ctx.restore();
    },
    onArrive() {                                                        // al caminar sobre un residuo, lo recoges
      if (cur !== ROOM || !activa()) return;
      const k = p.x + ',' + p.y; if (k === ultimaCasilla) return; ultimaCasilla = k;
      const it = M.items.find(i => i.estado === 'suelo' && i.x === p.x && i.y === p.y);
      if (!it) return;
      if (M.carrying) { toast('🧤 Ya llevas algo en las manos: deposítalo primero en su contenedor'); return; }
      it.estado = 'llevado'; M.carrying = it.k; guardar();
      const d = defDe(it.k); toast(d.emoji + ' Recogiste: ' + d.nombre + '. ¡Llévalo al contenedor correcto!');
    },
    onAction() {                                                        // mirando un contenedor: depositar (o leer para qué sirve)
      if (cur !== ROOM) return false;
      const [dx, dy] = V[p.dir], tx = p.x + dx, ty = p.y + dy;
      const b = BINES.find(q => q.x === tx && q.y === ty);
      if (!b) return false;
      if (!activa() || !M.carrying) { say('Contenedor ' + b.nombre, [b.info]); return true; }
      const d = defDe(M.carrying), it = M.items.find(i => i.k === M.carrying);
      try {                                                    // panel del profesor: residuos bien o mal clasificados (estadisticas.js)
        if (sessionStorage.getItem('rol') === 'estudiante') fetch('/api/stats/evento', { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: localStorage.getItem('rpgUserId') || '', tipo: 'reciclaje', ok: d.tipo === b.tipo, item: d.nombre }) }).catch(() => {});
      } catch (e) {}
      if (d.tipo === b.tipo) {
        it.estado = 'listo'; M.carrying = null; guardar(); showMs();
        fauna.fx.push({ x: b.x * T + 16, y: b.y * T, t: 0, txt: '✔ ¡Bien!', c: '#27ae60' });
        const faltan = M.items.filter(i => i.estado !== 'listo').length;
        toast('✅ ¡Correcto! ' + d.porque + (faltan === 0 ? ' · ♻️ ¡Todo clasificado! Habla con la guardaparque Lucía.' : ''));
      } else {
        fauna.fx.push({ x: b.x * T + 16, y: b.y * T, t: 0, txt: '✖', c: '#e74c3c' });
        toast('❌ ' + d.nombre + ' no va en el contenedor de ' + b.nombre.toLowerCase() + '. ' + d.porque);
      }
      return true;
    }
  };
})();
