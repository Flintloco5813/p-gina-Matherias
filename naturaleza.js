// ===== NATURALEZA 🌲 · CAMPING del colegio y RINCÓN DE CALMA (para relajarse y meditar) =====
// Se carga en index.html DESPUÉS de nave_espacial.js (usa el mapa del laberinto que crea ese archivo):
//   <script src="naturaleza.js"></script>
// Antes del laberinto: la puerta de la reja izquierda del patio lleva al 🌳 CAMPO DEL COLEGIO, una transición suave:
//   primero pavimento como el del patio (bancas, bebedero, bicicletero), luego pavimento mezclado con pasto y el huerto
//   escolar, después solo pasto y árboles, y al final una MURALLA VERDE de arbustos con el portón «🌿 LABERINTO».
// Al salir del 🌿 laberinto, en el sendero:
//   · AL FINAL del sendero (antes de la 🛰️ base espacial) está el 🌉 PUENTE DEL RÍO: un río con un puente de madera para
//     cruzarlo, peces que saltan y animales (ciervos, garza, tortuga, rana, conejos, ardilla, patos y pájaros).
//   · ARRIBA, una abertura entre los árboles lleva al 🏕️ CAMPING (grande): río con puente,
//     lago con muelle, carpas, mesas de picnic, fogata con troncos para sentarse, hamaca, leña y faroles.
//   · ABAJO sale otro sendero hacia el 🧘 RINCÓN DE CALMA: solo naturaleza, con cascada, río con piedras para cruzar,
//     laguna con flores de loto y peces koi, árboles y bambú. En la TERRAZA de madera junto a la laguna puedes
//     MEDITAR: pulsa ESPACIO mirando un cojín y sigue la respiración guiada (inhala · sostén · exhala).
// Pulsa ESPACIO mirando la fogata, el agua, una carpa, una mesa… para ver qué pasa.
// Usa del juego: MAPS, cur, p, V, MAP, T, ctx, talking, locked, uiLock, action, dibujarLlaves, toast.
(function () {
  'use strict';
  if (window.NATURALEZA || typeof MAPS === 'undefined' || !MAPS.laberinto) return;

  const DECO = 'Ꞧ';                                           // casilla sólida que dibuja este archivo (ya está en la lista de sólidos)
  const hashT = (x, y) => { let h = x * 374761393 + y * 668265263; h = (h ^ (h >> 13)) * 1274126177; return ((h ^ (h >> 16)) >>> 0) / 4294967295; };
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  function etiqueta(g, txt, x, y, color, fondo, size) {
    g.font = 'bold ' + (size || 7) + 'px "Courier New", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const w = g.measureText(txt).width + 6, h = (size || 7) + 4;
    g.fillStyle = fondo || 'rgba(0,0,0,.6)'; rr(g, x - w / 2, y - h / 2, w, h, 3); g.fill();
    g.fillStyle = color || '#fff'; g.fillText(txt, x, y + 0.5);
  }

  // ---------------------------------------------------------------------------------------------
  //  Constructor de mapas: rejilla con borde de árboles, casillas sólidas con TIPO (para dibujar e interactuar)
  //  y casillas caminables con tipo (puente, muelle, piedras, terraza)
  // ---------------------------------------------------------------------------------------------
  function nuevoMapa(w, h) {
    const A = [];
    for (let y = 0; y < h; y++) { const r = []; for (let x = 0; x < w; x++) r.push(y === 0 || y === h - 1 || x === 0 || x === w - 1 ? 'T' : '.'); A.push(r); }
    return { w, h, A, tipo: {}, piso: {} };
  }
  const k = (x, y) => x + ',' + y;
  function solido(m, x, y, tipo, extra) { if (x < 0 || y < 0 || x >= m.w || y >= m.h) return; m.A[y][x] = DECO; m.tipo[k(x, y)] = Object.assign({ t: tipo }, extra || {}); delete m.piso[k(x, y)]; }
  function caminable(m, x, y, tipo) { m.A[y][x] = '.'; delete m.tipo[k(x, y)]; m.piso[k(x, y)] = tipo; }
  const libre = (m, x, y) => m.A[y] && m.A[y][x] === '.' && !m.piso[k(x, y)];
  function arbol(m, x, y) { if (libre(m, x, y)) m.A[y][x] = 'T'; }

  // =============================================================================================
  //  🏕️ CAMPING (44 × 28)
  // =============================================================================================
  const CA = nuevoMapa(44, 28);
  const CA_PUERTA = [21, 27];                                    // abajo: vuelve al sendero del laberinto
  const rioX = y => 33 + Math.round(2 * Math.sin(y / 3.5));      // el río baja serpenteando por el lado derecho
  for (let y = 0; y < CA.h; y++) for (let d = 0; d < 3; d++) solido(CA, rioX(y) + d, y, 'rio');
  for (let y = 12; y <= 13; y++) for (let d = 0; d < 3; d++) caminable(CA, rioX(y) + d, y, 'puente');
  // lago con muelle (al otro lado del puente)
  for (let y = 17; y <= 25; y++) for (let x = 35; x <= 42; x++) if (((x + 0.5 - 39.5) / 2.9) ** 2 + ((y + 0.5 - 21.5) / 2.4) ** 2 <= 1) solido(CA, x, y, 'lago');
  for (let y = 19; y <= 21; y++) caminable(CA, 38, y, 'muelle');
  // fogata con troncos para sentarse
  const FOGATA = [20, 13];
  solido(CA, FOGATA[0], FOGATA[1], 'fogata');
  solido(CA, 18, 13, 'tronco', { v: true }); solido(CA, 22, 13, 'tronco', { v: true }); solido(CA, 20, 11, 'tronco'); solido(CA, 20, 15, 'tronco');
  // carpas (2 × 2)
  const CARPAS = [[4, 3, '#e74c3c'], [9, 2, '#3498db'], [14, 4, '#f1c40f'], [4, 9, '#27ae60'], [5, 20, '#e67e22'], [11, 22, '#9b59b6']];
  CARPAS.forEach(([x, y, c], i) => { for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) solido(CA, x + dx, y + dy, 'carpa', { i, c, o: dx === 0 && dy === 0 }); });
  // mesas de picnic (2 × 1)
  const MESAS = [[24, 4], [28, 4], [24, 19], [28, 19], [24, 22], [28, 22]];
  MESAS.forEach(([x, y], i) => { solido(CA, x, y, 'mesa', { i, o: true }); solido(CA, x + 1, y, 'mesa', { i }); });
  solido(CA, 39, 7, 'hamaca', { o: true }); solido(CA, 40, 7, 'hamaca');
  solido(CA, 16, 10, 'lena'); solido(CA, 23, 10, 'farol'); solido(CA, 17, 17, 'farol'); solido(CA, 23, 25, 'letrero');
  CA.A[CA_PUERTA[1]][CA_PUERTA[0]] = '.';
  [[38, 7], [41, 7], [2, 14], [8, 15], [13, 17], [2, 24], [16, 25], [27, 13], [26, 26], [17, 6], [30, 2], [30, 25], [8, 6], [37, 2], [41, 3], [36, 26], [41, 26], [42, 14], [40, 12],
    [12, 12], [7, 25], [19, 3], [25, 15], [3, 17], [14, 20], [38, 15], [29, 9], [10, 18]].forEach(([x, y]) => arbol(CA, x, y));
  const CA_CAMINO = [[CA_PUERTA[0], CA.h - 1], [21, 16], [26, 16], [26, 12], [37, 12], [37, 16], [38, 16], [38, 19]];
  const CA_CAMINO2 = [[21, 16], [10, 16], [10, 7], [7, 7]];

  // =============================================================================================
  //  🧘 RINCÓN DE CALMA (36 × 24) · solo naturaleza
  // =============================================================================================
  const ME = nuevoMapa(36, 24);
  const ME_PUERTA = [18, 0];                                     // arriba: vuelve al sendero del laberinto
  // acantilado con cascada (arriba a la derecha)
  for (let y = 0; y <= 2; y++) for (let x = 25; x <= 32; x++) solido(ME, x, y, x === 28 || x === 29 ? 'cascada' : 'acantilado');
  // río que baja de la cascada hasta la laguna
  const rioME = y => 28 - Math.round((y - 3) * 0.55) + Math.round(Math.sin(y / 1.8));
  for (let y = 3; y <= 15; y++) for (let d = 0; d < 2; d++) solido(ME, rioME(y) + d, y, 'rio');
  // laguna con lotos y peces koi
  for (let y = 13; y <= 22; y++) for (let x = 8; x <= 27; x++) if (((x + 0.5 - 17.5) / 7.6) ** 2 + ((y + 0.5 - 18.5) / 3.7) ** 2 <= 1) solido(ME, x, y, 'laguna');
  // piedras para cruzar el río
  const PIEDRAS_Y = 8;
  for (let d = 0; d < 2; d++) caminable(ME, rioME(PIEDRAS_Y) + d, PIEDRAS_Y, 'piedras');
  // terraza de madera para meditar (a la orilla de la laguna)
  for (let y = 11; y <= 14; y++) for (let x = 13; x <= 22; x++) if (ME.A[y][x] === '.') caminable(ME, x, y, 'terraza');
  // bambú, linterna de piedra y árboles
  for (let y = 5; y <= 11; y++) for (let x = 30; x <= 33; x++) if (hashT(x, y) < 0.45 && ME.A[y][x] === '.') solido(ME, x, y, 'bambu');
  solido(ME, 29, 16, 'linterna'); solido(ME, 6, 11, 'linterna'); solido(ME, 20, 2, 'letrero');
  ME.A[ME_PUERTA[1]][ME_PUERTA[0]] = '.';
  [[3, 13], [7, 15], [13, 5], [24, 5], [3, 19], [29, 20], [23, 9], [12, 9], [5, 5], [8, 3], [4, 8]].forEach(([x, y]) => arbol(ME, x, y));
  [[2, 9], [33, 14], [32, 19], [33, 3], [5, 21], [30, 22], [22, 21], [11, 21]].forEach(([x, y]) => arbol(ME, x, y));
  const ME_CAMINO = [[ME_PUERTA[0], 0], [18, 11]];
  const ME_CAMINO3 = [[18, 8], [rioME(PIEDRAS_Y) - 1, 8]];
  const ME_CAMINO4 = [[rioME(PIEDRAS_Y) + 2, 8], [29, 8], [29, 14]];

  // =============================================================================================
  //  🌉 PUENTE DEL RÍO (32 × 17) · entre el sendero del laberinto y la base espacial
  // =============================================================================================
  const PU = nuevoMapa(32, 17), PU_FILA = 8;                     // fila del puente (misma que la salida del sendero)
  const rioPU = y => 14 + Math.round(1.5 * Math.sin(y / 2.6));    // el río baja de arriba a abajo
  for (let y = 0; y < PU.h; y++) for (let d = 0; d < 4; d++) solido(PU, rioPU(y) + d, y, 'rio');
  for (let y = 11; y <= 14; y++) for (let x = 10; x <= 21; x++) if (((x + 0.5 - 15.5) / 6) ** 2 + ((y + 0.5 - 13) / 2.3) ** 2 <= 1) solido(PU, x, y, 'rio', { remanso: true });   // remanso más ancho
  for (let d = 0; d < 4; d++) caminable(PU, rioPU(PU_FILA) + d, PU_FILA, 'puente');
  PU.A[PU_FILA][0] = '.'; PU.A[PU_FILA][PU.w - 1] = '.';          // entrada (sendero) y salida (base espacial)
  const PU_PUENTE = [rioPU(PU_FILA), rioPU(PU_FILA) + 3];
  // animales (no se mueven de su casilla; se les puede hablar con ESPACIO)
  solido(PU, 5, 3, 'ciervo'); solido(PU, 7, 4, 'cervatillo');
  solido(PU, 25, 12, 'zorro');
  [[rioPU(4) + 1, 4, 'tortuga'], [rioPU(6) + 3, 6, 'garza'], [12, 12, 'rana']].forEach(([x, y, a]) => { PU.tipo[k(x, y)] = { t: 'rio', animal: a }; });
  solido(PU, 22, 5, 'banca'); solido(PU, 2, 6, 'letrero');
  [[3, 11], [6, 13], [2, 2], [9, 2], [24, 2], [28, 4], [29, 13], [22, 14], [27, 9], [9, 6], [20, 2], [3, 14], [26, 15]].forEach(([x, y]) => arbol(PU, x, y));
  const PU_CAMINO = [[0, PU_FILA], [4, PU_FILA], [6, 9], [9, 9], [11, PU_FILA], [PU_PUENTE[0] - 1, PU_FILA], [PU_PUENTE[1] + 1, PU_FILA], [21, PU_FILA], [23, 7], [26, 7], [28, PU_FILA], [PU.w - 1, PU_FILA]];
  const PU_CAMINO2 = [[21, PU_FILA], [22, 6]];
  // agua donde pueden saltar los peces
  const SALTOS = [];
  for (let y = 1; y < PU.h - 1; y++) for (let x = 1; x < PU.w - 1; x++) { const o = PU.tipo[k(x, y)]; if (o && o.t === 'rio' && !o.animal && Math.abs(y - PU_FILA) > 1) SALTOS.push([x, y]); }

  // =============================================================================================
  //  🌳 CAMPO DEL COLEGIO (30 × 17) · entre el patio y el laberinto: del pavimento al pasto
  // =============================================================================================
  const CP = nuevoMapa(30, 17), CP_FILA = 8, CP_MURO = 2;        // CP_MURO: columna del portón en la muralla verde
  const pavimento = (x, y) => x >= 22 ? true : x >= 13 ? hashT(x * 3, y * 5) < (x - 12) / 10 : false;   // cada vez menos pavimento hacia el oeste
  for (let y = 0; y < CP.h; y++) for (let x = 0; x < CP.w; x++) {
    if (y === 0 || y === CP.h - 1) CP.A[y][x] = x >= 16 ? 'N' : 'T';   // reja del colegio en la parte pavimentada, árboles en el pasto
    if (x === CP.w - 1) CP.A[y][x] = 'N';
    if (x <= CP_MURO) solido(CP, x, y, 'muro');                      // la muralla verde del laberinto
  }
  CP.A[CP_FILA][CP.w - 1] = '.';                                      // puerta de vuelta al patio
  caminable(CP, CP_MURO, CP_FILA, 'porton');                          // portón del laberinto
  for (let x = 13; x < CP.w; x++) caminable(CP, x, CP_FILA, 'vereda');   // vereda pavimentada desde la reja
  for (let y = 1; y < CP.h - 1; y++) for (let x = CP_MURO + 1; x < CP.w - 1; x++) if (CP.A[y][x] === '.' && !CP.piso[k(x, y)] && pavimento(x, y)) CP.piso[k(x, y)] = 'pav';
  // zona pavimentada: bancas, bebedero, basurero, bicicletero y faroles
  solido(CP, 23, 5, 'asiento'); solido(CP, 26, 11, 'asiento'); solido(CP, 27, 5, 'bebedero'); solido(CP, 25, 5, 'basurero');
  solido(CP, 22, 12, 'bicis', { o: true }); solido(CP, 23, 12, 'bicis');
  solido(CP, 21, 7, 'farol'); solido(CP, 21, 9, 'farol'); solido(CP, 14, 7, 'farol');
  // zona mezclada: huerto escolar, carretilla y maceteros
  for (let x = 15; x <= 18; x++) { solido(CP, x, 3, 'huerto', { i: 0, o: x === 15 }); solido(CP, x, 5, 'huerto', { i: 1, o: x === 15 }); }
  solido(CP, 19, 4, 'carretilla'); solido(CP, 14, 11, 'macetero'); solido(CP, 17, 12, 'macetero'); solido(CP, 19, 11, 'macetero');
  // zona de pasto: árboles y el letrero del laberinto
  solido(CP, 7, 6, 'letrero');
  [[5, 2], [9, 3], [4, 13], [10, 14], [6, 10], [12, 2], [11, 12], [8, 15], [4, 4]].forEach(([x, y]) => arbol(CP, x, y));
  // bajo las cosas de la zona pavimentada también va pavimento (si no, quedarían cuadrados de pasto)
  Object.keys(CP.tipo).forEach(key => { const [x, y] = key.split(',').map(Number), o = CP.tipo[key]; if (o.t !== 'muro' && o.t !== 'huerto' && (x >= 20 || pavimento(x, y))) o.pav = true; });
  const CP_CAMINO = [[CP_MURO, CP_FILA], [5, CP_FILA], [7, 9], [10, 9], [12, CP_FILA], [14, CP_FILA]];

  // ---------------------------------------------------------------------------------------------
  //  CONEXIÓN CON EL SENDERO DEL LABERINTO
  //  arriba (32,0): árbol gigante → camping · abajo (32,16): arco de madera → rincón de calma
  // ---------------------------------------------------------------------------------------------
  const LB = MAPS.laberinto, LBR = LB.rows.map(r => r.split(''));
  const ARBOL_X = 32, BAJO_X = 32, LB_H = LBR.length;
  LBR[0][ARBOL_X] = '.';                                                   // abertura entre los árboles → camping
  LBR[1][ARBOL_X + 1] = DECO;                                              // letrero del camping
  LBR[LB_H - 1][BAJO_X] = '.';
  if (LBR[2][ARBOL_X - 1] === 'T') LBR[2][ARBOL_X - 1] = '.';                       // despeja el desvío del sendero
  LB.rows = LBR.map(r => r.join(''));
  if (typeof cur !== 'undefined' && cur === 'laberinto') MAP = LB.rows;
  LB.warps[ARBOL_X + ',0'] = ['camping', CA_PUERTA[0], CA.h - 2, 'up'];
  LB.warps[BAJO_X + ',' + (LB_H - 1)] = ['meditacion', ME_PUERTA[0], 1, 'down'];
  LB.hint = LB.hint.replace('sigue el sendero hasta la 🛰️ BASE ESPACIAL', 'sigue el sendero, cruza el 🌉 PUENTE DEL RÍO y llegas a la 🛰️ BASE ESPACIAL') +
    ' · arriba, el sendero sube al 🏕️ CAMPING · abajo, baja al 🧘 RINCÓN DE CALMA';
  const LB_RAMAS = [[[31, 9], [31, 6], [32, 6], [32, 0]], [[32, 11], [32, LB_H - 1]]];
  LB.caminosExtra = LB_RAMAS;                                              // nave_espacial.js los pinta junto al sendero principal
  // el final del sendero ya no va directo a la base: pasa por el 🌉 PUENTE DEL RÍO
  const finSendero = Object.keys(LB.warps).find(w => LB.warps[w][0] === 'nave_exterior');
  const aBase = finSendero ? LB.warps[finSendero].slice() : ['nave_exterior', 1, 8, 'right'];
  const [finX, finY] = finSendero ? finSendero.split(',').map(Number) : [LBR[0].length - 1, PU_FILA];
  if (finSendero) LB.warps[finSendero] = ['puente', 1, PU_FILA, 'right'];
  if (MAPS.nave_exterior) {
    const deBase = Object.keys(MAPS.nave_exterior.warps).find(w => MAPS.nave_exterior.warps[w][0] === 'laberinto');
    if (deBase) MAPS.nave_exterior.warps[deBase] = ['puente', PU.w - 2, PU_FILA, 'left'];
    MAPS.nave_exterior.hint = MAPS.nave_exterior.hint.replace('vuelve al sendero y al laberinto', 'vuelve al 🌉 puente del río (y al laberinto)');
  }

  // el patio ya no lleva directo al laberinto: primero pasa por el 🌳 CAMPO DEL COLEGIO
  const entradaLab = Object.keys(LB.warps).find(w => LB.warps[w][0] === 'patio');
  const aPatio = entradaLab ? LB.warps[entradaLab].slice() : ['patio', 1, 5, 'right'];
  const [entX, entY] = entradaLab ? entradaLab.split(',').map(Number) : [0, 7];
  if (entradaLab) LB.warps[entradaLab] = ['campo', CP_MURO + 1, CP_FILA, 'right'];
  if (MAPS.patio) {
    const puertaPatio = Object.keys(MAPS.patio.warps).find(w => MAPS.patio.warps[w][0] === 'laberinto');
    if (puertaPatio) MAPS.patio.warps[puertaPatio] = ['campo', CP.w - 2, CP_FILA, 'left'];
    MAPS.patio.hint = MAPS.patio.hint.replace('lleva al 🌿 LABERINTO de arbustos', 'lleva al 🌳 CAMPO del colegio, al 🌿 LABERINTO');
  }
  LB.hint = LB.hint.replace('la puerta de la izquierda vuelve al patio', 'la puerta de la izquierda vuelve al campo y al patio');
  MAPS.campo = {
    rows: CP.A.map(r => r.join('')), fl: ['#6cbd4e', '#66b548'],
    hint: '🌳 Campo del colegio · sigue la vereda hacia la izquierda: al final, la 🌿 MURALLA VERDE tiene el portón del LABERINTO · a la derecha vuelves al patio',
    warps: { [k(CP.w - 1, CP_FILA)]: aPatio, [k(CP_MURO, CP_FILA)]: ['laberinto', entX + 1, entY, 'right'] }
  };
  MAPS.camping = {
    rows: CA.A.map(r => r.join('')), fl: ['#6fbf4f', '#68b748'],
    hint: '🏕️ Camping del colegio · río, lago con muelle, carpas, mesas y fogata · pulsa ESPACIO frente a las cosas · abajo vuelves al laberinto',
    warps: { [k(CA_PUERTA[0], CA_PUERTA[1])]: ['laberinto', ARBOL_X, 1, 'down'] }
  };
  MAPS.meditacion = {
    rows: ME.A.map(r => r.join('')), fl: ['#4fb33f', '#4aab3b'],
    hint: '🧘 Rincón de calma · solo naturaleza · párate en la TERRAZA de madera y pulsa ESPACIO para meditar · arriba vuelves al laberinto',
    warps: { [k(ME_PUERTA[0], ME_PUERTA[1])]: ['laberinto', BAJO_X, LB_H - 2, 'up'] }
  };
  MAPS.puente = {
    rows: PU.A.map(r => r.join('')), fl: ['#74c25a', '#6dba53'],
    hint: '🌉 Puente del río · cruza el puente, mira los peces que saltan y los animales (pulsa ESPACIO frente a ellos) · a la derecha la 🛰️ BASE ESPACIAL · a la izquierda el laberinto',
    warps: { [k(0, PU_FILA)]: ['laberinto', finX - 1, finY, 'left'], [k(PU.w - 1, PU_FILA)]: aBase }
  };
  const DATOS = { camping: CA, meditacion: ME, puente: PU, campo: CP };

  // =============================================================================================
  //  DIBUJO
  // =============================================================================================
  // todos los caminos de un mapa se pintan juntos (por capas) para que los cruces se fundan bien
  function caminos(g, lineas, ancho) {
    if (window.CAMINO_NATURAL) { window.CAMINO_NATURAL(g, lineas, ancho); return; }
    g.lineCap = 'round'; g.lineJoin = 'round';
    [['#a9824f', ancho + 6], ['#c8a26b', ancho]].forEach(([c, w]) => lineas.forEach(pts => {
      g.beginPath(); pts.forEach(([x, y], i) => { const X = x * 32 + 16, Y = y * 32 + 16; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.strokeStyle = c; g.lineWidth = w; g.stroke();
    }));
  }
  function pasto(g, m, t) {                                       // matas de pasto y flores
    for (let y = 1; y < m.h - 1; y++) for (let x = 1; x < m.w - 1; x++) {
      if (m.A[y][x] !== '.' || m.piso[k(x, y)]) continue;
      const h = hashT(x, y), X = x * 32, Y = y * 32;
      if (h < 0.18) { const c = ['#ff6b9d', '#ffd84a', '#ffffff', '#b38cff', '#ff9f43'][Math.floor(hashT(x, y + 3) * 5)], fx = X + 4 + hashT(y, x) * 22, fy = Y + 6 + hashT(x + 7, y) * 18;
        g.fillStyle = '#3e8e2f'; g.fillRect(fx + 1, fy + 3, 1, 4); g.fillStyle = c; g.fillRect(fx, fy, 3, 3); g.fillStyle = '#f39c12'; g.fillRect(fx + 1, fy + 1, 1, 1); }
      else if (h < 0.4) { const sx = X + 6 + hashT(y + 1, x) * 18, sy = Y + 12 + hashT(x, y + 9) * 12, s = Math.sin(t / 700 + x) * 1.2;
        g.strokeStyle = '#4f9c3a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(sx, sy + 6); g.lineTo(sx - 2 + s, sy); g.moveTo(sx + 3, sy + 6); g.lineTo(sx + 3 + s, sy - 2); g.moveTo(sx + 6, sy + 6); g.lineTo(sx + 8 + s, sy + 1); g.stroke(); }
    }
  }
  // 🌊 AGUA (río, lago, laguna, cascada) con la estética del juego: orilla de piedras redondeada, espuma, profundidad
  //    (más clara en la orilla y más oscura lejos de ella) y destellos que siguen la corriente.
  //    La forma se calcula una sola vez por lugar (distancia de cada píxel a la orilla) y se guarda pintada por cada color de agua.
  const ES_AGUA = ['rio', 'lago', 'laguna', 'cascada'];
  const esAguaT = (m, x, y) => {
    if (y < 0 || y >= m.h) return true;                                  // el río sigue fuera del mapa
    if (x < 0 || x >= m.w) return false;
    const o = m.tipo[k(x, y)], pz = m.piso[k(x, y)];
    return !!(o && ES_AGUA.includes(o.t)) || pz === 'puente' || pz === 'piedras' || pz === 'muelle';
  };
  const FORMA = new WeakMap();
  function formaAgua(m) {                                                // distancia (en píxeles) de cada píxel de agua a la orilla
    let f = FORMA.get(m); if (f) return f;
    const W = m.w * 32, H = m.h * 32, R = 11, PW = W + 2 * R, PH = H + 2 * R, INF = 1e6;
    // 1) agua por casillas, con un margen alrededor (el río sigue fuera del mapa)
    const S = new Float64Array((PW + 1) * (PH + 1));                   // suma acumulada para suavizar las esquinas
    for (let y = 0; y < PH; y++) { let fila = 0; for (let x = 0; x < PW; x++) {
      fila += esAguaT(m, Math.floor((x - R) / 32), Math.floor((y - R) / 32)) ? 1 : 0;
      S[(y + 1) * (PW + 1) + x + 1] = S[y * (PW + 1) + x + 1] + fila; } }
    // 2) se redondean las esquinas: es agua donde más de la mitad de los alrededores es agua
    const caja = (x, y) => { const a = Math.max(0, x - R), b = Math.max(0, y - R), c = Math.min(PW, x + R + 1), d = Math.min(PH, y + R + 1);
      return (S[d * (PW + 1) + c] - S[b * (PW + 1) + c] - S[d * (PW + 1) + a] + S[b * (PW + 1) + a]) / ((c - a) * (d - b)); };
    const D = new Float32Array(PW * PH);
    for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++)   // solo se recorta agua (esquinas redondeadas); nunca se mete en casillas de tierra
      D[y * PW + x] = caja(x, y) > 0.5 && esAguaT(m, Math.floor((x - R) / 32), Math.floor((y - R) / 32)) ? INF : 0;
    // 3) distancia a la orilla (chamfer, ida y vuelta)
    const r2 = Math.SQRT2;
    for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
      const i = y * PW + x; if (!D[i]) continue; let v = D[i];
      if (x > 0) v = Math.min(v, D[i - 1] + 1);
      if (y > 0) { v = Math.min(v, D[i - PW] + 1); if (x > 0) v = Math.min(v, D[i - PW - 1] + r2); if (x < PW - 1) v = Math.min(v, D[i - PW + 1] + r2); }
      D[i] = v;
    }
    for (let y = PH - 1; y >= 0; y--) for (let x = PW - 1; x >= 0; x--) {
      const i = y * PW + x; if (!D[i]) continue; let v = D[i];
      if (x < PW - 1) v = Math.min(v, D[i + 1] + 1);
      if (y < PH - 1) { v = Math.min(v, D[i + PW] + 1); if (x < PW - 1) v = Math.min(v, D[i + PW + 1] + r2); if (x > 0) v = Math.min(v, D[i + PW - 1] + r2); }
      D[i] = v;
    }
    const DD = new Float32Array(W * H);                                  // sin el margen
    for (let y = 0; y < H; y++) DD.set(D.subarray((y + R) * PW + R, (y + R) * PW + R + W), y * W);
    f = { W, H, D: DD, pint: {} }; FORMA.set(m, f); return f;
  }
  const rgbH = c => [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16));
  const mezH = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  function aguaPintada(m, base) {                                        // la forma pintada con un color de agua (se guarda)
    const f = formaAgua(m); if (f.pint[base]) return f.pint[base];
    const { W, H, D } = f, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d'), img = g.createImageData(W, H), P = img.data, B = rgbH(base);
    const BAND = [mezH(B, [255, 255, 255], .45), mezH(B, [255, 255, 255], .22), B, mezH(B, [10, 30, 70], .18), mezH(B, [10, 30, 70], .32)];
    const ESP = mezH(B, [255, 255, 255], .78), BOR = [58, 48, 66], PIE = [[207, 198, 180], [184, 174, 154], [163, 152, 132], [217, 209, 193]];
    const ruido = (x, y) => { let n = (x * 374761393 + y * 668265263) | 0; n = (n ^ (n >>> 13)) * 1274126177 | 0; return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, d = D[i]; if (!d) continue;
      const j = i * 4, orilla = 5.5 + ruido(x >> 3, y >> 3) * 2.5;      // ancho de la orilla de piedras (un poco irregular)
      let c;
      if (d <= 1.2) c = BOR;
      else if (d <= orilla) {                                            // piedras redondeadas
        const p = PIE[Math.floor(ruido(x >> 2, y >> 2) * 4)], t = (d - 1) / (orilla - 1);
        c = (((x >> 2) + (y >> 2)) & 3) === 0 && ruido(x, y) < .5 ? p.map(v => v * .78) : t < .3 ? p.map(v => Math.min(255, v + 22)) : t > .8 ? p.map(v => v * .82) : p;
      } else if (d <= orilla + 2) c = ESP;                               // espuma junto a la orilla
      else {
        const z = (d - orilla - 2) / 7; let b = Math.min(4, Math.floor(z)); if (b < 4 && z - b > .75 && ((x + y) & 1)) b++;
        c = BAND[b]; if (b >= 2 && ruido(x, y) < .01) c = BAND[0];       // reflejos sueltos
      }
      P[j] = c[0]; P[j + 1] = c[1]; P[j + 2] = c[2]; P[j + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    f.pint[base] = cv; return cv;
  }
  function agua(g, m, x, y, t, color) {
    const X = x * 32, Y = y * 32, f = formaAgua(m);
    g.drawImage(aguaPintada(m, color[0]), X, Y, 32, 32, X, Y, 32, 32);
    // destellos que se mueven con la corriente (solo en el agua abierta, lejos de la orilla)
    const o0 = m.tipo[k(x, y)], vel = !o0 || o0.t === 'rio' || o0.t === 'cascada' ? 40 : 170;
    for (let i = 0; i < 3; i++) {
      const fy = Y + ((t / vel + hashT(x, y + i) * 32 + i * 11) % 32), fx = X + 3 + hashT(x + i, y) * 22, d = f.D[(Math.floor(fy) * f.W) + Math.floor(fx)];
      if (!(d > 10)) continue;
      const b = (Math.sin(t / 380 + x * 1.7 + y + i * 2.1) + 1) / 2; if (b < .3) continue;
      g.fillStyle = 'rgba(235,252,255,' + (.35 + b * .55).toFixed(2) + ')'; g.fillRect(Math.round(fx), Math.round(fy), 5 + (i % 2) * 3, 1);
      if (i === 0) g.fillRect(Math.round(fx) + 2, Math.round(fy) - 1, 2, 1);
    }
  }

  // 🌉 PUENTE DE MADERA DETALLADO (se cruza de izquierda a derecha): estribos de piedra, tablones con veta y clavos,
  //    vigas, barandas con postes, musgo y faroles cálidos en las puntas
  function puenteBonito(g, X, Y, W, H, t) {
    const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
    const rh = (a, b) => hashT(a * 13 + 7, b * 17 + 3);
    R(X + 4, Y + H + 1, W - 8, 6, 'rgba(10,30,60,.28)');                                           // sombra sobre el agua
    [[X - 10, 1], [X + W - 6, -1]].forEach(([ex], n) => {                                          // estribos de piedra
      R(ex, Y - 4, 16, H + 8, '#6f6878');
      for (let j = 0; j < Math.ceil((H + 8) / 7); j++) for (let i = 0; i < 2; i++) {
        const sx = ex + 1 + i * 7 + (j % 2) * 3, sy = Y - 3 + j * 7; if (sx > ex + 13) continue;
        R(sx, sy, 6, 6, ['#b7b0c0', '#a39cad', '#c5bfcd'][(i + j + n) % 3]); R(sx, sy, 6, 1, '#d9d4df'); R(sx, sy + 5, 6, 1, '#857e90');
      }
      if (rh(n, 1) > .2) { R(ex + 2, Y + H + 1, 5, 2, '#5aa646'); R(ex + 9, Y - 4, 4, 2, '#5aa646'); }   // musgo
    });
    R(X, Y - 1, W, H + 2, '#4a2c17');                                                               // separaciones entre tablones
    for (let i = 0, x = X; x < X + W; i++, x += 7) {                                               // tablones
      const w = Math.min(6, X + W - x), tono = ['#b98149', '#a9743c', '#c48d55', '#9e6a35'][Math.floor(rh(i, 2) * 4)], dy = Math.round(rh(i, 3) * 2) - 1;
      R(x, Y + dy, w, H, tono); R(x, Y + dy, w, 1, '#d9a36b'); R(x + w - 1, Y + dy, 1, H, 'rgba(60,30,10,.35)');
      for (let k = 0; k < 3; k++) R(x + 1 + Math.floor(rh(i, k + 5) * (w - 2)), Y + 4 + Math.floor(rh(k, i) * (H - 10)), 1, 3 + Math.floor(rh(i + k, 9) * 4), 'rgba(90,50,20,.45)');   // veta
      if (rh(i, 8) > .85) { R(x + 2, Y + H / 2, 2, 2, '#7a4a26'); R(x + 2, Y + H / 2, 1, 1, '#5e3519'); }   // nudo
      R(x + 2, Y + 3, 1, 1, '#3d3d46'); R(x + 2, Y + H - 4, 1, 1, '#3d3d46');                        // clavos
    }
    R(X, Y - 2, W, 3, '#6b4123'); R(X, Y - 2, W, 1, '#8c5a32');                                     // vigas
    R(X, Y + H - 1, W, 3, '#5a3519'); R(X, Y + H + 1, W, 1, '#3e2410');
    const postes = Math.max(2, Math.round(W / 34)) + 1;
    for (const lado of [0, 1]) {                                                                    // barandas
      const ry = lado ? Y + H - 4 : Y - 12;
      for (let p = 0; p < postes; p++) {
        const px = X + (W - 5) * p / (postes - 1);
        R(px, ry, 5, lado ? 11 : 13, '#6b4123'); R(px, ry, 1, lado ? 11 : 13, '#8c5a32'); R(px + 4, ry, 1, lado ? 11 : 13, '#4a2c17');
        R(px - 1, ry - 2, 7, 3, '#8c5a32'); R(px - 1, ry - 2, 7, 1, '#b07a48');                    // gorro del poste
      }
      R(X, ry + 2, W, 3, '#7a4a28'); R(X, ry + 2, W, 1, '#a46f42'); R(X, ry + 4, W, 1, '#4a2c17');  // pasamanos
      for (let k = 0; k < W; k += 9) if (rh(k, lado + 11) > .72) { R(X + k, ry + 5, 2, 3 + Math.floor(rh(k, lado) * 4), '#4f9a3f'); R(X + k + 1, ry + 7, 2, 2, '#6cc25a'); }   // enredadera
    }
    const luz = .5 + .5 * Math.sin(t / 900);                                                        // faroles en las puntas
    [[X - 3, Y - 26], [X + W - 4, Y - 26]].forEach(([fx, fy]) => {
      g.fillStyle = 'rgba(255,214,120,' + (0.10 + 0.06 * luz).toFixed(2) + ')'; g.beginPath(); g.arc(fx + 3.5, fy + 6, 14, 0, Math.PI * 2); g.fill();
      R(fx + 3, fy + 10, 1, 6, '#3d3d46'); R(fx, fy + 2, 7, 9, '#3d3d46'); R(fx + 1, fy + 3, 5, 7, '#ffe29a'); R(fx + 1, fy + 3, 2, 3, '#fff6d6'); R(fx - 1, fy, 9, 2, '#2d2d36');
    });
  }

  // 🧺 MESA DE PICNIC DETALLADA (2 casillas de ancho): bancas y cubierta de tablones, patas en A, mantel con pliegues, canasta y comida
  function mesaBonita(g, X, Y, i, t) {
    const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
    R(X + 4, Y + 27, 58, 4, 'rgba(20,40,10,.22)');                                                 // sombra
    const banca = by => { R(X + 2, by, 60, 5, '#8b5a2b'); for (let k = 0; k < 60; k += 12) R(X + 2 + k, by, 1, 5, '#6b4123'); R(X + 2, by, 60, 1, '#b07a48'); R(X + 2, by + 4, 60, 1, '#5a3519'); R(X + 6, by + 5, 3, 2, '#5a3519'); R(X + 55, by + 5, 3, 2, '#5a3519'); };
    banca(Y + 1); banca(Y + 24);
    R(X + 8, Y + 21, 3, 4, '#5a3519'); R(X + 53, Y + 21, 3, 4, '#5a3519');                        // patas en A
    R(X + 4, Y + 7, 56, 15, '#6b4123');                                                             // cubierta: tablones
    for (let k = 0; k < 4; k++) { const tono = ['#b98149', '#a9743c', '#c48d55', '#a9743c'][k]; R(X + 4, Y + 8 + k * 3.5, 56, 3, tono); R(X + 4, Y + 8 + k * 3.5, 56, 1, '#d9a36b'); }
    R(X + 4, Y + 21, 56, 1, '#4a2c17');
    // mantel cuadrillé rojo y blanco con pliegues que caen por los lados
    const mx = X + 17, my = Y + 7, mw = 30, mh = 15;
    for (let a = 0; a < mw; a += 5) for (let b = 0; b < mh; b += 5) R(mx + a, my + b, 5, 5, ((a + b) / 5) % 2 ? '#e74c3c' : '#ffffff');
    R(mx, my, mw, 1, 'rgba(255,255,255,.6)'); R(mx, my + mh - 1, mw, 1, 'rgba(120,20,20,.35)');
    R(mx - 2, my + 3, 2, 12, '#c0392b'); R(mx + mw, my + 3, 2, 12, '#c0392b');                      // caída del mantel
    // canasta de mimbre
    R(X + 6, Y + 9, 9, 7, '#c8915a'); R(X + 6, Y + 9, 9, 1, '#e0b07a'); for (let k = 0; k < 9; k += 2) R(X + 6 + k, Y + 10, 1, 6, '#9e6a35');
    g.strokeStyle = '#8b5a2b'; g.lineWidth = 1; g.beginPath(); g.arc(X + 10.5, Y + 9, 4, Math.PI, 0); g.stroke();
    if (i % 2 === 0) {                                                                              // sandía, platos y jugo
      R(mx + 4, my + 4, 8, 4, '#2e8b3e'); R(mx + 5, my + 4, 6, 3, '#ff5d6c'); R(mx + 7, my + 5, 1, 1, '#222'); R(mx + 9, my + 5, 1, 1, '#222');
      R(mx + 17, my + 6, 7, 5, '#f4f4f8'); R(mx + 18, my + 7, 5, 3, '#ffd34d');
      R(X + 50, Y + 9, 6, 9, '#f39c12'); R(X + 50, Y + 9, 6, 2, '#ffe6a8'); R(X + 50, Y + 9, 1, 9, '#ffbf5e');
    } else {                                                                                        // sándwiches, manzanas y termo
      R(mx + 3, my + 5, 8, 5, '#f2d29b'); R(mx + 3, my + 7, 8, 1, '#6fbf4a'); R(mx + 15, my + 4, 4, 4, '#d63c3c'); R(mx + 20, my + 7, 4, 4, '#7ec850');
      R(X + 51, Y + 8, 5, 11, '#2e86de'); R(X + 51, Y + 8, 5, 2, '#d9e8f7'); R(X + 51, Y + 8, 1, 11, '#6fb1f0');
    }
    if (Math.sin(t / 500 + i) > .6) R(mx + 22, my + 2, 1, 1, '#222');                               // una hormiguita de visita 🐜
  }

  // 💦 ACANTILADO Y CASCADA del rincón de calma: roca en capas con musgo y helechos (se pinta una vez) y una cascada animada
  //    con franjas de agua, borde curvo arriba, bruma, gotas, ondas en el río y un arcoíris suave
  let ACANT = null;
  function pintarAcantilado(m, x1, x2, y2, cx1, cx2) {
    const W = (x2 - x1 + 1) * 32, H = (y2 + 1) * 32 + 6, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d'), img = g.createImageData(W, H), P = img.data;
    const rnd = (a, b) => { let n = (a * 374761393 + b * 668265263) | 0; n = (n ^ (n >>> 13)) * 1274126177 | 0; return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
    const ROCA = [[138, 132, 120], [122, 116, 104], [149, 143, 130], [112, 106, 96]];
    const put = (i, c, a) => { P[i] = c[0]; P[i + 1] = c[1]; P[i + 2] = c[2]; P[i + 3] = a == null ? 255 : a; };
    const fx1 = (cx1 - x1) * 32, fx2 = (cx2 - x1 + 1) * 32;                        // hueco de la cascada
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      if (x >= fx1 - 2 && x < fx2 + 2) continue;                                   // ahí va el agua
      if (y >= H - 6) { if (rnd(x >> 2, 9) < .6 && y < H - 6 + 3 + rnd(x, 3) * 3) put(i, [20, 40, 20], 70); continue; }   // sombra al pie
      const ond = Math.sin(x / 11) * 3 + Math.sin(x / 5.3) * 1.2, capa = Math.floor((y + ond) / 11);
      let c = ROCA[(((capa + (x > fx2 ? 1 : 0)) % 4) + 4) % 4].slice();
      const dentro = (((y + ond) % 11) + 11) % 11;
      if (dentro < 1.2) c = c.map(v => v * .7);                                     // grieta entre capas
      else if (dentro < 3) c = c.map(v => Math.min(255, v + 18));                   // canto iluminado de la capa
      else if (dentro > 9.5) c = c.map(v => v * .85);
      if (rnd(x, y) < .08) c = c.map(v => v * (rnd(y, x) < .5 ? .88 : 1.1));        // textura
      if (((x * 7 + capa * 13) % 37) === 0 && dentro > 2) c = c.map(v => v * .75);  // grietas verticales
      const cerca = Math.min(Math.abs(x - fx1), Math.abs(x - fx2));                // roca mojada junto al agua
      if (cerca < 10) c = c.map((v, k) => v * (.72 + cerca * .025) + (k === 2 ? 8 : 0));
      put(i, c);
    }
    g.putImageData(img, 0, 0);
    // piedras sueltas con luz y sombra
    for (let n = 0; n < 14; n++) {
      let bx = rnd(n, 1) * W, by = 18 + rnd(n, 2) * (H - 34); if (bx > fx1 - 12 && bx < fx2 + 12) continue;
      const r = 4 + rnd(n, 3) * 4;
      g.fillStyle = '#5e594f'; g.beginPath(); g.ellipse(bx, by + 1, r + 1, r * .75 + 1, 0, 0, 7); g.fill();
      g.fillStyle = '#a19b8d'; g.beginPath(); g.ellipse(bx, by, r, r * .75, 0, 0, 7); g.fill();
      g.fillStyle = '#c4beb0'; g.beginPath(); g.ellipse(bx - r * .3, by - r * .3, r * .45, r * .3, 0, 0, 7); g.fill();
    }
    // pasto y musgo arriba, con matas que cuelgan
    for (let x = 0; x < W; x++) {
      if (x >= fx1 - 2 && x < fx2 + 2) continue;
      const cuelga = 5 + Math.floor(rnd(x >> 2, 4) * 5) + ((x % 9 === 0) ? 6 : 0);
      g.fillStyle = '#3f8f3a'; g.fillRect(x, 0, 1, cuelga); g.fillStyle = '#5cb04b'; g.fillRect(x, 0, 1, Math.max(2, cuelga - 3));
      if (rnd(x, 7) < .25) { g.fillStyle = '#8fd36f'; g.fillRect(x, 1, 1, 1); }
    }
    // musgo en las capas y helechos
    for (let n = 0; n < 26; n++) {
      const mx = Math.floor(rnd(n, 11) * W), my = 10 + Math.floor(rnd(n, 12) * (H - 24)); if (mx > fx1 - 6 && mx < fx2 + 6) continue;
      g.fillStyle = '#4f9a3f'; g.fillRect(mx, my, 3 + Math.floor(rnd(n, 13) * 5), 2); g.fillStyle = '#6cc25a'; g.fillRect(mx + 1, my, 2, 1);
    }
    [[fx1 - 14, H - 22], [fx2 + 6, H - 26], [12, H - 18], [W - 20, H - 20]].forEach(([hx, hy], n) => {   // helechos
      for (let k = -3; k <= 3; k++) { g.fillStyle = k % 2 ? '#3f8f3a' : '#5cb04b'; for (let j = 0; j < 8; j++) g.fillRect(hx + k * 2 + Math.round(k * j * .35), hy - j, 2, 1); }
    });
    // enredaderas que bajan por la roca
    [[fx1 - 22, 4], [fx2 + 14, 3], [30, 5]].forEach(([vx, n]) => { for (let j = 0; j < 40 + n * 6; j++) { const xx = vx + Math.round(Math.sin(j / 5) * 2); g.fillStyle = j % 4 ? '#3f8f3a' : '#6cc25a'; g.fillRect(xx, 4 + j, 1, 1); if (j % 6 === 0) g.fillRect(xx + 1, 4 + j, 2, 1); } });
    // piedras mojadas al pie de la cascada
    [[fx1 - 8, H - 12, 7], [fx2 + 6, H - 13, 8], [fx1 - 18, H - 9, 5], [fx2 + 16, H - 10, 5]].forEach(([bx, by, r]) => {
      g.fillStyle = '#3e4a52'; g.beginPath(); g.ellipse(bx, by + 1, r + 1, r * .7 + 1, 0, 0, 7); g.fill();
      g.fillStyle = '#6c7a84'; g.beginPath(); g.ellipse(bx, by, r, r * .7, 0, 0, 7); g.fill();
      g.fillStyle = '#b8d4e2'; g.fillRect(bx - r * .4, by - r * .4, Math.max(2, r * .5), 1);
    });
    return { cv, x1, fx1, fx2 };
  }
  function cascadaBonita(g, m, t) {
    let x1 = 1e9, x2 = -1, y2 = -1, cx1 = 1e9, cx2 = -1;
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const o = m.tipo[k(x, y)]; if (!o) continue;
      if (o.t === 'acantilado' || o.t === 'cascada') { x1 = Math.min(x1, x); x2 = Math.max(x2, x); y2 = Math.max(y2, y); }
      if (o.t === 'cascada') { cx1 = Math.min(cx1, x); cx2 = Math.max(cx2, x); } }
    if (x2 < 0) return;
    if (!ACANT) ACANT = pintarAcantilado(m, x1, x2, y2, cx1, cx2);
    const X0 = x1 * 32, A = cx1 * 32, B = (cx2 + 1) * 32, Hc = (y2 + 1) * 32;
    // agua que cae: franjas claras y oscuras que bajan
    const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
    R(A - 2, 0, B - A + 4, Hc, '#4aa8de');
    for (let x = A - 2; x < B + 2; x += 2) {
      const vel = .09 + hashT(x, 3) * .05, ph = hashT(x, 7) * 60;
      for (let n = 0; n < 4; n++) {
        const yy = ((t * vel + ph + n * 26) % (Hc + 20)) - 20, largo = 8 + hashT(x, n) * 14;
        R(x, yy, 2, largo, n % 2 ? 'rgba(180,232,255,.75)' : 'rgba(255,255,255,.85)');
      }
      if (hashT(x, 11) > .7) R(x, 0, 1, Hc, 'rgba(30,100,170,.35)');               // vetas más profundas
    }
    R(A - 2, 0, 2, Hc, 'rgba(230,248,255,.8)'); R(B, 0, 2, Hc, 'rgba(230,248,255,.8)');   // bordes con espuma
    // borde de arriba: el agua pasa curva por la roca
    for (let x = A - 4; x < B + 4; x++) { const c = Math.sin((x - A) / (B - A) * Math.PI); R(x, 0, 1, 3 + c * 3, '#9fe0ff'); R(x, 0, 1, 1 + c * 2, '#ffffff'); }
    g.drawImage(ACANT.cv, X0, 0);
    // bruma y espuma al pie (nubes blancas que respiran)
    for (let n = 0; n < 9; n++) {
      const bx = A - 10 + n * ((B - A + 20) / 8), r = 7 + Math.sin(t / 260 + n * 1.7) * 2.5 + (n % 2) * 2;
      g.fillStyle = 'rgba(255,255,255,' + (0.55 + 0.25 * Math.sin(t / 330 + n)).toFixed(2) + ')';
      g.beginPath(); g.arc(Math.round(bx), Hc - 2 + Math.sin(t / 200 + n) * 1.5, r, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = 'rgba(235,250,255,.22)'; g.beginPath(); g.ellipse((A + B) / 2, Hc - 10, (B - A) * .9, 18, 0, 0, Math.PI * 2); g.fill();   // velo de bruma
    // gotas que saltan
    for (let n = 0; n < 12; n++) {
      const u = ((t / 900) + n / 12) % 1, lado = n % 2 ? 1 : -1, dx = lado * (6 + hashT(n, 2) * 22) * u, dy = -Math.sin(u * Math.PI) * (10 + hashT(n, 4) * 12);
      R((A + B) / 2 + (hashT(n, 6) - .5) * (B - A) + dx, Hc - 4 + dy, 2, 2, 'rgba(225,248,255,' + (1 - u).toFixed(2) + ')');
    }
    // ondas en el río al llegar el agua
    for (let n = 0; n < 2; n++) {
      const o = ((t / 1400) + n / 2) % 1;
      g.strokeStyle = 'rgba(235,252,255,' + (0.6 * (1 - o)).toFixed(2) + ')'; g.lineWidth = 1;
      g.beginPath(); g.ellipse((A + B) / 2, Hc + 8, (B - A) * .45 + o * 18, 5 + o * 6, 0, 0, Math.PI * 2); g.stroke();
    }
    // arcoíris suave que aparece y se va
    const ai = Math.max(0, Math.sin(t / 6000)) * .28;
    if (ai > .02) ['#ff6b6b', '#ffb347', '#fff275', '#7ee081', '#6ec6ff', '#b28dff'].forEach((c, n) => {
      g.strokeStyle = c; g.globalAlpha = ai; g.lineWidth = 2; g.beginPath(); g.arc((A + B) / 2, Hc + 6, 34 - n * 2, Math.PI * 1.08, Math.PI * 1.92); g.stroke(); g.globalAlpha = 1;
    });
  }

  function dibujarCamping(g) {
    const t = performance.now(), m = CA;
    pasto(g, m, t);
    caminos(g, [CA_CAMINO, CA_CAMINO2].concat(window.GRANJA_CAMINO ? [window.GRANJA_CAMINO] : []), 22);   // + sendero a la 🏡 granja (public/granja.js)
    // círculo de tierra alrededor de la fogata
    g.fillStyle = 'rgba(169,130,79,.55)'; g.beginPath(); g.ellipse(FOGATA[0] * 32 + 16, FOGATA[1] * 32 + 16, 80, 64, 0, 0, Math.PI * 2); g.fill();
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
      const o = m.tipo[k(x, y)], pz = m.piso[k(x, y)], X = x * 32, Y = y * 32;
      if (pz === 'puente') { agua(g, m, x, y, t, ['#3a8fd1', '#8fd3ff']); continue; }   // el puente se dibuja entero después (puenteBonito)
      if (pz === 'muelle') { agua(g, m, x, y, t, ['#2f7fbf', '#7cc8f5']); g.fillStyle = '#8b5a2b'; g.fillRect(X + 3, Y, 26, 32); g.fillStyle = '#a9743c'; for (let i = 0; i < 4; i++) g.fillRect(X + 4, Y + 1 + i * 8, 24, 6); g.fillStyle = '#5c3a1a'; g.fillRect(X + 2, Y + 26, 4, 6); g.fillRect(X + 26, Y + 26, 4, 6); continue; }
      if (!o) continue;
      if (o.t === 'rio') agua(g, m, x, y, t, ['#3a8fd1', '#8fd3ff']);
      else if (o.t === 'lago') agua(g, m, x, y, t, ['#2f7fbf', '#7cc8f5']);
      else if (o.t === 'fogata') {
        g.fillStyle = '#7f8c8d'; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.beginPath(); g.arc(X + 16 + Math.cos(a) * 12, Y + 20 + Math.sin(a) * 7, 4, 0, Math.PI * 2); g.fill(); }
        g.fillStyle = '#5c3a1a'; g.save(); g.translate(X + 16, Y + 21); g.rotate(0.5); g.fillRect(-11, -2, 22, 5); g.rotate(-1); g.fillRect(-11, -2, 22, 5); g.restore();
        for (let i = 0; i < 3; i++) {                            // llamas
          const f = Math.sin(t / 90 + i * 2) * 3, hgt = 14 + Math.sin(t / 130 + i) * 4;
          g.fillStyle = ['#ff6b1a', '#ffb02e', '#ffe36b'][i];
          g.beginPath(); g.moveTo(X + 8 + i * 2, Y + 21); g.quadraticCurveTo(X + 16 + f, Y + 21 - hgt * (1 - i * 0.22) - 6, X + 24 - i * 2, Y + 21); g.fill();
        }
        g.fillStyle = 'rgba(255,170,60,' + (0.12 + 0.05 * Math.sin(t / 120)) + ')'; g.beginPath(); g.arc(X + 16, Y + 14, 46, 0, Math.PI * 2); g.fill();
        for (let i = 0; i < 4; i++) {                            // chispas y humo
          const a = ((t / 1400 + i / 4) % 1), sx = X + 16 + Math.sin(t / 300 + i * 3) * 6;
          g.fillStyle = 'rgba(255,200,80,' + (1 - a) + ')'; g.fillRect(sx, Y + 6 - a * 30, 2, 2);
          g.fillStyle = 'rgba(200,200,200,' + (0.35 * (1 - a)) + ')'; g.beginPath(); g.arc(X + 16 + Math.sin(t / 900 + i) * 8, Y - a * 60, 4 + a * 8, 0, Math.PI * 2); g.fill();
        }
      } else if (o.t === 'tronco') {
        g.fillStyle = '#7a4f2a';
        if (o.v) { rr(g, X + 9, Y + 2, 14, 28, 6); g.fill(); g.fillStyle = '#c49a6c'; g.beginPath(); g.ellipse(X + 16, Y + 6, 6, 3, 0, 0, Math.PI * 2); g.fill(); }
        else { rr(g, X + 1, Y + 10, 30, 14, 6); g.fill(); g.fillStyle = '#c49a6c'; g.beginPath(); g.ellipse(X + 5, Y + 17, 3, 6, 0, 0, Math.PI * 2); g.fill(); }
      } else if (o.t === 'carpa' && o.o) {
        const W2 = 64, H2 = 64;
        g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(X + 4, Y + H2 - 6, W2 - 4, 6);
        g.fillStyle = o.c; g.beginPath(); g.moveTo(X + 2, Y + H2 - 4); g.lineTo(X + W2 / 2, Y + 4); g.lineTo(X + W2 - 2, Y + H2 - 4); g.closePath(); g.fill();
        g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.moveTo(X + W2 / 2, Y + 4); g.lineTo(X + W2 - 2, Y + H2 - 4); g.lineTo(X + W2 / 2, Y + H2 - 4); g.closePath(); g.fill();
        g.fillStyle = '#2c2c2c'; g.beginPath(); g.moveTo(X + W2 / 2 - 10, Y + H2 - 4); g.lineTo(X + W2 / 2, Y + 30); g.lineTo(X + W2 / 2 + 10, Y + H2 - 4); g.closePath(); g.fill();
        g.strokeStyle = '#5c3a1a'; g.lineWidth = 2; g.beginPath(); g.moveTo(X + W2 / 2, Y + 4); g.lineTo(X + W2 / 2, Y - 4); g.stroke();
        g.fillStyle = '#fff'; g.fillRect(X + W2 / 2, Y - 4, 8, 5);
      } else if (o.t === 'mesa' && o.o) {
        mesaBonita(g, X, Y, o.i, t);
      } else if (o.t === 'hamaca' && o.o) {
        const s = Math.sin(t / 700) * 3;
        g.strokeStyle = '#5c3a1a'; g.lineWidth = 2; g.beginPath(); g.moveTo(X - 6, Y + 8); g.lineTo(X + 70, Y + 8); g.stroke();
        g.fillStyle = '#e67e22'; g.beginPath(); g.moveTo(X - 4, Y + 10); g.quadraticCurveTo(X + 32 + s, Y + 34, X + 68, Y + 10); g.quadraticCurveTo(X + 32 + s, Y + 22, X - 4, Y + 10); g.fill();
        g.fillStyle = '#f5cba7'; for (let i = 0; i < 5; i++) g.fillRect(X + 8 + i * 11 + s / 2, Y + 16 + Math.sin(i) * 2, 4, 3);
      } else if (o.t === 'lena') {
        g.fillStyle = '#7a4f2a'; for (let i = 0; i < 3; i++) for (let j = 0; j < 3 - i; j++) { g.beginPath(); g.arc(X + 9 + j * 8 + i * 4, Y + 25 - i * 7, 4, 0, Math.PI * 2); g.fill(); }
        g.fillStyle = '#c49a6c'; for (let i = 0; i < 3; i++) for (let j = 0; j < 3 - i; j++) { g.beginPath(); g.arc(X + 9 + j * 8 + i * 4, Y + 25 - i * 7, 2, 0, Math.PI * 2); g.fill(); }
        g.fillStyle = '#95a5a6'; g.fillRect(X + 24, Y + 4, 2, 12); g.fillStyle = '#7f8c8d'; g.fillRect(X + 21, Y + 3, 8, 4);   // hacha
      } else if (o.t === 'farol') {
        g.fillStyle = '#3d3d3d'; g.fillRect(X + 15, Y + 6, 3, 24); g.fillRect(X + 10, Y + 28, 13, 3);
        const b = 0.6 + 0.4 * Math.sin(t / 400 + x);
        g.fillStyle = 'rgba(255,214,102,' + (0.25 * b) + ')'; g.beginPath(); g.arc(X + 16, Y + 6, 12, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#2c2c2c'; g.fillRect(X + 11, Y, 11, 3); g.fillStyle = 'rgba(255,224,130,' + b + ')'; g.fillRect(X + 12, Y + 3, 9, 7);
      } else if (o.t === 'letrero') {
        g.fillStyle = '#7a4f2a'; g.fillRect(X + 14, Y + 10, 4, 20); g.fillStyle = '#a0703f'; g.fillRect(X - 10, Y, 52, 13); g.fillStyle = '#5c3b1e'; g.fillRect(X - 10, Y + 12, 52, 1);
        g.fillStyle = '#fff3d6'; g.font = 'bold 6px "Courier New", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('⬇ LABERINTO', X + 16, Y + 7);
      }
    }
    { // 🌉 puente del camping, entero y detallado
      let x1 = 1e9, x2 = -1, y1 = 1e9, y2 = -1;
      for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (m.piso[k(x, y)] === 'puente') { x1 = Math.min(x1, x); x2 = Math.max(x2, x); y1 = Math.min(y1, y); y2 = Math.max(y2, y); }
      if (x2 >= 0) puenteBonito(g, x1 * 32 - 6, y1 * 32 + 2, (x2 - x1 + 1) * 32 + 12, (y2 - y1 + 1) * 32 - 4, t);
    }
    // patos en el lago y canoa
    for (let i = 0; i < 3; i++) {
      const a = t / 6000 + i * 2.1, dx = 39.5 * 32 + Math.cos(a) * 52, dy = 21.5 * 32 + Math.sin(a) * 34;
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(dx, dy, 7, 4, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(dx + (Math.sin(a) > 0 ? -5 : 5), dy - 4, 3, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#f39c12'; g.fillRect(dx + (Math.sin(a) > 0 ? -10 : 7), dy - 5, 3, 2);
    }
    const cx = 41 * 32, cy = 23 * 32 + Math.sin(t / 800) * 2;
    g.fillStyle = '#c0392b'; g.beginPath(); g.ellipse(cx, cy, 16, 5, 0.2, 0, Math.PI * 2); g.fill(); g.fillStyle = '#7b241c'; g.beginPath(); g.ellipse(cx, cy - 1, 11, 2.5, 0.2, 0, Math.PI * 2); g.fill();
    // carteles
    etiqueta(g, '🏕️ CAMPING ILC', CA_PUERTA[0] * 32 + 16, (CA.h - 4) * 32, '#ffe9a8', 'rgba(60,35,10,.85)', 8);
    etiqueta(g, '🔥 FOGATA', FOGATA[0] * 32 + 16, (FOGATA[1] - 3) * 32 + 20, '#ffd84a', 'rgba(60,35,10,.75)', 7);
    etiqueta(g, '🎣 MUELLE', 38 * 32 + 16, 17 * 32 + 26, '#d6f0ff', 'rgba(10,40,70,.75)', 7);
    luciernagas(g, m, t, 8);
  }

  function dibujarMeditacion(g) {
    const t = performance.now(), m = ME;
    // los árboles del juego traen su propio cuadrado de pasto más claro: se repintan sobre el pasto verde de este lugar
    const fl = MAPS.meditacion.fl, est = window.ESTETICA && ESTETICA.enMundo();   // 🎨 con la estética nueva, los árboles ya vienen redondeados y sin cuadrado
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
      if (m.A[y][x] !== 'T' || est) continue;
      const X = x * 32, Y = y * 32;
      g.fillStyle = (x + y) % 2 ? fl[0] : fl[1]; g.fillRect(X, Y, 32, 32);
    }
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
      if (m.A[y][x] !== 'T') continue;
      const X = x * 32, Y = y * 32;
      if (est && ESTETICA.arbol(X, Y, x, y)) continue;
      g.fillStyle = '#6b4423'; g.fillRect(X + 13, Y + 18, 6, 12); g.fillStyle = '#2e8b57'; g.fillRect(X + 4, Y + 2, 24, 20); g.fillStyle = '#3cb371'; g.fillRect(X + 8, Y - 4, 16, 10);
    }
    pasto(g, m, t);
    caminos(g, [ME_CAMINO, ME_CAMINO3, ME_CAMINO4], 20);
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
      const o = m.tipo[k(x, y)], pz = m.piso[k(x, y)], X = x * 32, Y = y * 32;
      if (pz === 'terraza') { g.fillStyle = '#b07d4f'; g.fillRect(X, Y, 32, 32); g.fillStyle = '#c4915e'; for (let i = 0; i < 4; i++) g.fillRect(X, Y + 1 + i * 8, 32, 6); g.fillStyle = '#8a5d36'; g.fillRect(X + (y % 2 ? 10 : 22), Y, 1, 32); continue; }
      if (pz === 'piedras') { agua(g, m, x, y, t, ['#4aa3d8', '#a8e0ff']); g.fillStyle = '#95a5a6'; g.beginPath(); g.ellipse(X + 16, Y + 17, 11, 8, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#bdc3c7'; g.beginPath(); g.ellipse(X + 14, Y + 14, 7, 4, 0, 0, Math.PI * 2); g.fill(); continue; }
      if (!o) continue;
      if (o.t === 'rio') agua(g, m, x, y, t, ['#4aa3d8', '#a8e0ff']);
      else if (o.t === 'laguna') agua(g, m, x, y, t, ['#3d8fc0', '#9bd8f5']);
      else if (o.t === 'acantilado' || o.t === 'cascada') { /* se dibujan enteros en cascadaBonita() */
      } else if (o.t === 'bambu') {
        g.fillStyle = 'rgba(46,94,30,.35)'; g.beginPath(); g.ellipse(X + 16, Y + 28, 15, 5, 0, 0, Math.PI * 2); g.fill();
        for (let i = 0; i < 3; i++) {
          const bx = X + 5 + i * 10 + Math.sin(t / 1000 + x + i) * 1.5;
          g.fillStyle = '#6aa84f'; g.fillRect(bx, Y - 14, 4, 46); g.fillStyle = '#4e7d3a'; for (let j = 0; j < 4; j++) g.fillRect(bx - 1, Y - 12 + j * 12, 6, 2);
          g.fillStyle = '#8fce00'; g.beginPath(); g.ellipse(bx + 7, Y - 10 + i * 6, 6, 2, 0.5, 0, Math.PI * 2); g.fill();
        }
      } else if (o.t === 'linterna') {
        g.fillStyle = '#9e9e9e'; g.fillRect(X + 12, Y + 18, 8, 12); g.fillRect(X + 8, Y + 27, 16, 4);
        g.fillStyle = '#bdbdbd'; g.fillRect(X + 9, Y + 8, 14, 11); g.fillStyle = '#8d8d8d'; g.beginPath(); g.moveTo(X + 4, Y + 9); g.lineTo(X + 16, Y); g.lineTo(X + 28, Y + 9); g.closePath(); g.fill();
        g.fillStyle = 'rgba(255,220,130,' + (0.6 + 0.3 * Math.sin(t / 600 + x)) + ')'; g.fillRect(X + 13, Y + 11, 6, 6);
      } else if (o.t === 'letrero') {
        g.fillStyle = '#7a4f2a'; g.fillRect(X + 14, Y + 10, 4, 20); g.fillStyle = '#a0703f'; g.fillRect(X - 14, Y, 60, 13); g.fillStyle = '#5c3b1e'; g.fillRect(X - 14, Y + 12, 60, 1);
        g.fillStyle = '#fff3d6'; g.font = 'bold 6px "Courier New", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🧘 RESPIRA', X + 16, Y + 7);
      }
    }
    cascadaBonita(g, m, t);   // 💦 acantilado y cascada
    // lotos y peces koi en la laguna
    [[11, 17], [14, 20], [21, 16], [24, 19], [17, 21], [19, 18]].forEach(([x, y], i) => {
      const X = x * 32 + 10, Y = y * 32 + 12 + Math.sin(t / 900 + i) * 1.5;
      g.fillStyle = '#2e7d32'; g.beginPath(); g.arc(X, Y, 9, 0.3, Math.PI * 2 - 0.3); g.lineTo(X, Y); g.fill();
      if (i % 2 === 0) { g.fillStyle = '#f8bbd0'; for (let a = 0; a < 5; a++) { g.beginPath(); g.ellipse(X + Math.cos(a * 1.26) * 3, Y - 2 + Math.sin(a * 1.26) * 3, 2.5, 4, a * 1.26, 0, Math.PI * 2); g.fill(); } g.fillStyle = '#ffd54f'; g.fillRect(X - 1, Y - 3, 2, 2); }
    });
    for (let i = 0; i < 4; i++) {
      const a = t / (4000 + i * 900) + i * 1.6, fx = 17.5 * 32 + Math.cos(a) * (130 - i * 18), fy = 18.5 * 32 + Math.sin(a) * (48 - i * 6), dir = -Math.sin(a) > 0 ? 1 : -1;
      g.fillStyle = i % 2 ? '#ff8a3d' : '#ffffff'; g.beginPath(); g.ellipse(fx, fy, 7, 3, Math.atan2(Math.cos(a), -Math.sin(a)), 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ff5722'; g.fillRect(fx - 2 * dir, fy - 1, 3, 2);
    }
    etiqueta(g, '🧘 RINCÓN DE CALMA', ME_PUERTA[0] * 32 + 16, 2 * 32 + 6, '#e8fff0', 'rgba(20,60,40,.8)', 8);
    etiqueta(g, '🧘 Párate en la terraza y pulsa ESPACIO', 17.5 * 32, 10 * 32 + 14, '#fff', 'rgba(20,60,40,.7)', 7);
    luciernagas(g, m, t, 14);
    if (MED) dibujarMeditacionGuiada(g);
  }
  // ---- animales dibujados en pixel art ----
  const ANIMAL = {
    ciervo(g, X, Y, t, chico) {
      const s = chico ? 0.7 : 1, cab = Math.sin(t / 1500) > 0.6 ? 6 : 0;   // de vez en cuando baja la cabeza a comer pasto
      g.save(); g.translate(X + 16, Y + 30); g.scale(s, s);
      g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(0, 0, 14, 3, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#6d4a2b'; [-9, -5, 6, 10].forEach(lx => g.fillRect(lx, -12, 3, 12));
      g.fillStyle = '#a0683a'; rr(g, -12, -22, 26, 12, 5); g.fill();
      g.fillStyle = '#f3e3c8'; g.fillRect(-12, -14, 3, 3); g.fillRect(-4, -20, 2, 2); g.fillRect(2, -19, 2, 2);
      g.fillStyle = '#a0683a'; g.fillRect(9, -30 + cab, 5, 12); rr(g, 10, -34 + cab, 10, 7, 3); g.fill();
      g.fillStyle = '#222'; g.fillRect(17, -32 + cab, 2, 2); g.fillRect(19, -30 + cab, 2, 2);
      if (!chico) { g.strokeStyle = '#d7c4a3'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(12, -34 + cab); g.lineTo(9, -42 + cab); g.lineTo(6, -45 + cab); g.moveTo(10, -39 + cab); g.lineTo(13, -43 + cab); g.moveTo(15, -34 + cab); g.lineTo(17, -42 + cab); g.lineTo(20, -45 + cab); g.stroke(); }
      g.fillStyle = '#fff'; g.fillRect(-14, -21, 3, 4);
      g.restore();
    },
    zorro(g, X, Y, t) {
      const c = Math.sin(t / 400) * 3;
      g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(X + 16, Y + 28, 12, 3, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#e67e22'; g.beginPath(); g.ellipse(X + 14, Y + 20, 10, 6, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.moveTo(X + 4, Y + 20); g.quadraticCurveTo(X - 6 + c, Y + 14, X - 2 + c, Y + 26); g.fill(); g.fillStyle = '#fff'; g.fillRect(X - 3 + c, Y + 22, 4, 4);
      g.fillStyle = '#e67e22'; g.beginPath(); g.moveTo(X + 20, Y + 10); g.lineTo(X + 30, Y + 16); g.lineTo(X + 20, Y + 20); g.fill();
      g.beginPath(); g.moveTo(X + 20, Y + 10); g.lineTo(X + 21, Y + 4); g.lineTo(X + 24, Y + 11); g.fill();
      g.fillStyle = '#fff'; g.fillRect(X + 22, Y + 16, 6, 3); g.fillStyle = '#222'; g.fillRect(X + 24, Y + 13, 2, 2); g.fillRect(X + 29, Y + 15, 2, 2);
      g.fillStyle = '#5c3a1a'; g.fillRect(X + 8, Y + 24, 3, 5); g.fillRect(X + 18, Y + 24, 3, 5);
    },
    tortuga(g, X, Y, t) {
      g.fillStyle = '#7f8c8d'; g.beginPath(); g.ellipse(X + 16, Y + 20, 13, 7, 0, 0, Math.PI * 2); g.fill();   // roca
      const c = Math.sin(t / 900) * 1.5;
      g.fillStyle = '#6aa84f'; g.fillRect(X + 24 + c, Y + 12, 5, 4);
      g.fillStyle = '#2e7d32'; g.beginPath(); g.ellipse(X + 16, Y + 14, 9, 6, 0, Math.PI, 0); g.fill();
      g.fillStyle = '#4caf50'; g.fillRect(X + 12, Y + 10, 3, 2); g.fillRect(X + 18, Y + 10, 3, 2);
    },
    garza(g, X, Y, t) {
      const pico = Math.sin(t / 2000) > 0.85 ? 6 : 0;
      g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(X + 16, Y + 28, 10, 3, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#e67e22'; g.fillRect(X + 14, Y + 14, 1, 14); g.fillRect(X + 18, Y + 14, 1, 14);
      g.fillStyle = '#eceff1'; g.beginPath(); g.ellipse(X + 16, Y + 10, 8, 6, -0.3, 0, Math.PI * 2); g.fill();
      g.fillRect(X + 20, Y - 6 + pico, 3, 14); g.beginPath(); g.arc(X + 22, Y - 7 + pico, 4, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#f39c12'; g.fillRect(X + 25, Y - 8 + pico, 8, 2); g.fillStyle = '#222'; g.fillRect(X + 22, Y - 9 + pico, 2, 2);
      g.fillStyle = '#90a4ae'; g.fillRect(X + 9, Y + 8, 8, 4);
    },
    rana(g, X, Y, t) {
      g.fillStyle = '#2e7d32'; g.beginPath(); g.arc(X + 16, Y + 18, 11, 0.3, Math.PI * 2 - 0.3); g.lineTo(X + 16, Y + 18); g.fill();   // hoja de nenúfar
      const salto = (t % 5000) < 400 ? Math.sin((t % 5000) / 400 * Math.PI) * 8 : 0;
      g.fillStyle = '#7cb342'; g.beginPath(); g.ellipse(X + 16, Y + 15 - salto, 6, 4, 0, 0, Math.PI * 2); g.fill();
      g.fillRect(X + 11, Y + 10 - salto, 3, 3); g.fillRect(X + 18, Y + 10 - salto, 3, 3);
      g.fillStyle = '#222'; g.fillRect(X + 12, Y + 10 - salto, 1, 1); g.fillRect(X + 19, Y + 10 - salto, 1, 1);
      if ((t % 7000) < 600) etiqueta(g, 'croac', X + 16, Y - 2, '#e8ffd6', 'rgba(20,60,20,.7)', 6);
    }
  };
  function dibujarPuente(g) {
    const t = performance.now(), m = PU;
    pasto(g, m, t);
    caminos(g, [PU_CAMINO, PU_CAMINO2], 22);
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
      const o = m.tipo[k(x, y)], pz = m.piso[k(x, y)], X = x * 32, Y = y * 32;
      if (pz === 'puente') { agua(g, m, x, y, t, ['#3a8fd1', '#8fd3ff']); continue; }
      if (!o) continue;
      if (o.t === 'rio') {
        agua(g, m, x, y, t, o.remanso ? ['#2f7fbf', '#7cc8f5'] : ['#3a8fd1', '#8fd3ff']);
        if (!o.remanso && !o.animal && hashT(x, y) > 0.8) { g.fillStyle = '#8d9193'; g.beginPath(); g.ellipse(X + 10 + hashT(y, x) * 12, Y + 16, 5, 3, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(X + 6 + hashT(y, x) * 12, Y + 12, 8, 1); }   // piedras con espuma
        if (o.animal) ANIMAL[o.animal](g, X, Y, t);
        continue;
      }
      if (o.t === 'ciervo' || o.t === 'cervatillo') ANIMAL.ciervo(g, X, Y, t + (o.t === 'cervatillo' ? 900 : 0), o.t === 'cervatillo');
      else if (o.t === 'zorro') ANIMAL.zorro(g, X, Y, t);
      else if (o.t === 'banca') { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(X + 2, Y + 26, 28, 4); g.fillStyle = '#8b5a2b'; g.fillRect(X + 2, Y + 8, 28, 4); g.fillRect(X + 2, Y + 16, 28, 6); g.fillStyle = '#5c3a1a'; g.fillRect(X + 4, Y + 22, 3, 7); g.fillRect(X + 25, Y + 22, 3, 7); }
      else if (o.t === 'letrero') {
        g.fillStyle = '#7a4f2a'; g.fillRect(X + 14, Y + 10, 4, 20); g.fillStyle = '#a0703f'; g.fillRect(X - 6, Y, 44, 13); g.fillStyle = '#5c3b1e'; g.fillRect(X - 6, Y + 12, 44, 1);
        g.fillStyle = '#fff3d6'; g.font = 'bold 6px "Courier New", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BASE ➜', X + 16, Y + 7);
      }
    }
    // juncos y totoras en las orillas
    for (let y = 1; y < m.h - 1; y++) for (let x = 1; x < m.w - 1; x++) {
      if (m.A[y][x] !== '.' || m.piso[k(x, y)] || hashT(x + 3, y) > 0.55) continue;
      const vecino = [[1, 0], [-1, 0]].find(([dx]) => { const o = m.tipo[k(x + dx, y)]; return o && o.t === 'rio'; });
      if (!vecino) continue;
      const bx = x * 32 + (vecino[0] > 0 ? 22 : 4), by = y * 32 + 8 + hashT(x, y) * 10, s = Math.sin(t / 800 + y) * 1.5;
      for (let i = 0; i < 3; i++) { g.strokeStyle = '#4f7d2a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(bx + i * 3, by + 18); g.lineTo(bx + i * 3 + s, by + 2 - i * 2); g.stroke(); }
      g.fillStyle = '#6d4c2b'; g.fillRect(bx + 3 + s, by - 2, 3, 6);
    }
    // el puente de madera: plano y recto, cubre toda la fila por la que camina el personaje (así nunca pisa el agua)
    const PX = PU_PUENTE[0] * 32 - 10, PW = (PU_PUENTE[1] - PU_PUENTE[0] + 1) * 32 + 20, PY = PU_FILA * 32;
    puenteBonito(g, PX, PY - 2, PW, 36, t);
    // peces que saltan (con salpicaduras)
    for (let i = 0; i < 4; i++) {
      const P = 2600 + i * 650, fase = (t + i * 1300) / P, n = Math.floor(fase), f = fase - n;
      const [sx, sy] = SALTOS[Math.floor(hashT(n, i) * SALTOS.length)] || [15, 3];
      // salta hacia el lado donde hay agua (así nunca cae en la tierra); si no hay agua a ningún lado, salta casi en el lugar
      const agua = (x, y) => { const o = PU.tipo[k(x, y)]; return !!(o && o.t === 'rio') && Math.abs(y - PU_FILA) > 1; };
      let dir = hashT(i, n) > 0.5 ? 1 : -1, dist = 26;
      if (!agua(sx + dir, sy)) { if (agua(sx - dir, sy)) dir = -dir; else dist = 8; }
      const x0 = sx * 32 + 16 - dir * (dist === 26 ? 4 : 0), y0 = sy * 32 + 18;
      const ondas = (cx, cy, e) => { g.strokeStyle = 'rgba(255,255,255,' + (1 - e) + ')'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(cx, cy, 4 + e * 12, 2 + e * 5, 0, 0, Math.PI * 2); g.stroke(); };
      if (f < 0.12) ondas(x0, y0, f / 0.12);
      if (f < 0.32) {
        const u = f / 0.32, fx = x0 + dir * dist * u, fy = y0 - Math.sin(u * Math.PI) * 30, ang = Math.atan2(-Math.cos(u * Math.PI) * 30 * Math.PI, dir * dist);
        g.save(); g.translate(fx, fy); g.rotate(ang); if (dir < 0) g.scale(1, -1);   // la nariz sigue la curva del salto y el lomo queda arriba
        g.fillStyle = i % 2 ? '#c0c9d4' : '#ff9f43'; g.beginPath(); g.ellipse(0, 0, 8, 3.5, 0, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.moveTo(-7, 0); g.lineTo(-12, -4); g.lineTo(-12, 4); g.fill(); g.fillStyle = '#222'; g.fillRect(4, -1, 2, 2);
        g.restore();
        if (u > 0.1) { g.fillStyle = 'rgba(200,235,255,.8)'; for (let gota = 0; gota < 3; gota++) g.fillRect(x0 + dir * (4 + gota * 4), y0 - 6 - gota * 5 * (1 - u), 2, 2); }
      } else if (f < 0.5) ondas(x0 + dir * dist, y0, (f - 0.32) / 0.18);
    }
    // patos en el remanso
    for (let i = 0; i < 3; i++) {
      const a = t / 7000 + i * 2.1, dx = 15.5 * 32 + Math.cos(a) * 120, dy = 13 * 32 + Math.sin(a) * 30;
      g.fillStyle = i === 0 ? '#8d6e63' : '#fff'; g.beginPath(); g.ellipse(dx, dy, 7, 4, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = i === 0 ? '#2e7d32' : '#fff'; g.beginPath(); g.arc(dx + (Math.sin(a) > 0 ? -5 : 5), dy - 4, 3, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#f39c12'; g.fillRect(dx + (Math.sin(a) > 0 ? -10 : 7), dy - 5, 3, 2);
    }
    // conejos que saltan por el pasto
    [[25, 3, 0], [27, 11, 1], [5, 10, 2]].forEach(([cx, cy, i]) => {
      const ciclo = (t / 2200 + i * 0.37) % 1, salto = ciclo < 0.25 ? Math.sin(ciclo / 0.25 * Math.PI) * 7 : 0, desp = Math.sin(t / 5000 + i * 2) * 40;
      const X = cx * 32 + 16 + desp, Y = cy * 32 + 22 - salto, mira = Math.cos(t / 5000 + i * 2) > 0 ? 1 : -1;
      g.fillStyle = 'rgba(0,0,0,.15)'; g.beginPath(); g.ellipse(X, cy * 32 + 26, 6, 2, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = i === 1 ? '#d7ccc8' : '#a1887f'; g.beginPath(); g.ellipse(X, Y, 6, 4.5, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(X + mira * 5, Y - 3, 3.5, 0, Math.PI * 2); g.fill();
      g.fillRect(X + mira * 4 - 1, Y - 12, 2, 7); g.fillRect(X + mira * 6 - 1, Y - 11, 2, 6);
      g.fillStyle = '#fff'; g.beginPath(); g.arc(X - mira * 6, Y - 1, 2, 0, Math.PI * 2); g.fill(); g.fillStyle = '#222'; g.fillRect(X + mira * 6, Y - 4, 1, 1);
    });
    // ardilla que sube y baja por un árbol
    { const ax = 27 * 32 + 18, h = (Math.sin(t / 1600) + 1) / 2, ay = 9 * 32 + 24 - h * 20;
      g.fillStyle = '#a0522d'; g.beginPath(); g.ellipse(ax, ay, 3, 5, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(ax + 4, ay + 2, 3, 6, 0.4, 0, Math.PI * 2); g.fill(); g.fillStyle = '#222'; g.fillRect(ax - 1, ay - 4, 1, 1); }
    // pájaros volando
    for (let i = 0; i < 4; i++) {
      const bx = ((t / (30 + i * 6) + i * 260) % (m.w * 32 + 120)) - 60, by = 24 + i * 22 + Math.sin(t / 500 + i) * 6, ala = Math.sin(t / 120 + i) * 4;
      g.strokeStyle = '#37474f'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(bx - 6, by - ala); g.lineTo(bx, by); g.lineTo(bx + 6, by - ala); g.stroke();
    }
    luciernagas(g, m, t, 6);
    etiqueta(g, '🌉 PUENTE DEL RÍO', (PU_PUENTE[0] + 2) * 32, (PU_FILA - 2) * 32 + 8, '#d6f0ff', 'rgba(10,40,70,.8)', 8);
  }
  function dibujarCampo(g) {
    const t = performance.now(), m = CP;
    // pavimento gris como el del patio, que se va rompiendo y dejando pasar el pasto
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
      const o = m.tipo[k(x, y)], pz = o && o.pav ? 'pav' : m.piso[k(x, y)];
      if (pz !== 'pav' && pz !== 'vereda') continue;
      const X = x * 32, Y = y * 32, roto = x < 22 && pz === 'pav';
      g.fillStyle = (x + y) % 2 ? '#c9c9c9' : '#bdbdbd'; g.fillRect(X, Y, 32, 32);
      g.fillStyle = '#a9a9a9'; g.fillRect(X, Y, 32, 1); g.fillRect(X, Y, 1, 32);                 // junturas
      if (pz === 'vereda') { g.fillStyle = '#d6d6d6'; g.fillRect(X, Y + 2, 32, 2); g.fillRect(X, Y + 28, 32, 2); }
      if (roto) {                                                                                 // grietas con pasto
        g.strokeStyle = '#8f8f8f'; g.lineWidth = 1; g.beginPath(); g.moveTo(X + hashT(x, y) * 32, Y); g.lineTo(X + 14, Y + 16); g.lineTo(X + 32, Y + hashT(y, x) * 32); g.stroke();
        g.fillStyle = '#5aa83e'; for (let i = 0; i < 4; i++) g.fillRect(X + 12 + i * 2, Y + 14 - (i % 2) * 2, 1, 4);
      }
    }
    // bordes donde termina el pavimento: matas de pasto que lo invaden
    for (let y = 1; y < m.h - 1; y++) for (let x = 3; x < m.w - 1; x++) {
      if (m.piso[k(x, y)] !== 'pav' && m.piso[k(x, y)] !== 'vereda') continue;
      [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([dx, dy]) => {
        const pz = m.piso[k(x + dx, y + dy)];
        if (pz === 'pav' || pz === 'vereda' || m.A[y + dy][x + dx] !== '.') return;
        const bx = x * 32 + (dx > 0 ? 28 : dx < 0 ? 0 : 6), by = y * 32 + (dy > 0 ? 26 : dy < 0 ? 0 : 6);
        g.fillStyle = '#5aa83e'; for (let i = 0; i < 5; i++) g.fillRect(bx + (dy ? i * 5 : 0) + hashT(x, i) * 3, by + (dx ? i * 5 : 0), dy ? 2 : 4, dy ? 5 : 2);
      });
    }
    pasto(g, m, t);
    caminos(g, [CP_CAMINO], 22);
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
      const o = m.tipo[k(x, y)], X = x * 32, Y = y * 32;
      if (!o) continue;
      if (o.t === 'muro') {                                                                       // muralla verde de arbustos (alta)
        g.fillStyle = '#2f6b25'; g.fillRect(X, Y, 32, 32);
        g.fillStyle = '#3d8a30'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(X + 4 + hashT(x, y + i) * 24, Y + 4 + hashT(y + i, x) * 24, 6, 0, Math.PI * 2); g.fill(); }
        g.fillStyle = '#58b046'; for (let i = 0; i < 6; i++) g.fillRect(X + hashT(i, x + y) * 28, Y + hashT(x + y, i) * 28, 4, 3);
        if (x === CP_MURO) { g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(X + 28, Y, 4, 32); g.fillStyle = '#6cc256'; g.fillRect(X + 26, Y, 2, 32); }
      } else if (o.t === 'asiento') { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(X + 2, Y + 26, 28, 4); g.fillStyle = '#8b5a2b'; g.fillRect(X + 2, Y + 8, 28, 4); g.fillRect(X + 2, Y + 16, 28, 6); g.fillStyle = '#4a4a4a'; g.fillRect(X + 4, Y + 22, 3, 7); g.fillRect(X + 25, Y + 22, 3, 7); }
      else if (o.t === 'bebedero') { g.fillStyle = '#95a5a6'; g.fillRect(X + 11, Y + 12, 10, 18); g.fillStyle = '#bdc3c7'; rr(g, X + 6, Y + 6, 20, 9, 3); g.fill(); g.fillStyle = '#5dade2'; g.fillRect(X + 13, Y + 8, 6, 4); g.fillStyle = 'rgba(160,220,255,.9)'; g.fillRect(X + 15, Y + 2 + Math.sin(t / 200) * 1, 2, 6); }
      else if (o.t === 'basurero') { g.fillStyle = '#27ae60'; rr(g, X + 9, Y + 8, 14, 22, 3); g.fill(); g.fillStyle = '#1e8449'; g.fillRect(X + 8, Y + 6, 16, 4); g.fillStyle = '#fff'; g.font = 'bold 9px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('♻', X + 16, Y + 20); }
      else if (o.t === 'bicis' && o.o) {
        g.fillStyle = '#7f8c8d'; g.fillRect(X + 2, Y + 24, 60, 3);
        [[14, '#e74c3c'], [44, '#3498db']].forEach(([bx, c]) => { g.strokeStyle = '#2c3e50'; g.lineWidth = 2; g.beginPath(); g.arc(X + bx - 7, Y + 20, 6, 0, Math.PI * 2); g.arc(X + bx + 9, Y + 20, 6, 0, Math.PI * 2); g.stroke(); g.strokeStyle = c; g.beginPath(); g.moveTo(X + bx - 7, Y + 20); g.lineTo(X + bx, Y + 12); g.lineTo(X + bx + 9, Y + 20); g.moveTo(X + bx, Y + 12); g.lineTo(X + bx + 6, Y + 11); g.stroke(); });
      } else if (o.t === 'farol') {
        g.fillStyle = '#3d3d3d'; g.fillRect(X + 15, Y + 4, 3, 26); g.fillRect(X + 11, Y + 28, 11, 3);
        g.fillStyle = '#2c2c2c'; g.fillRect(X + 10, Y - 2, 13, 3); g.fillStyle = 'rgba(255,236,170,.9)'; g.fillRect(X + 11, Y + 1, 11, 6);
      } else if (o.t === 'huerto') {
        g.fillStyle = '#6d4c2b'; g.fillRect(X, Y + 4, 32, 24); g.fillStyle = '#8b6a43'; g.fillRect(X, Y + 4, 32, 3); g.fillRect(X, Y + 25, 32, 3);
        for (let i = 0; i < 3; i++) {
          const px = X + 5 + i * 10, sway = Math.sin(t / 900 + x + i);
          if (o.i === 0) { g.fillStyle = '#58b046'; g.beginPath(); g.arc(px + 1, Y + 15, 5, 0, Math.PI * 2); g.fill(); g.fillStyle = '#7ed36a'; g.beginPath(); g.arc(px, Y + 14, 3, 0, Math.PI * 2); g.fill(); }   // lechugas
          else { g.fillStyle = '#4caf50'; g.fillRect(px + sway, Y + 8, 2, 8); g.fillRect(px + 3 + sway, Y + 9, 2, 7); g.fillStyle = '#e67e22'; g.fillRect(px, Y + 16, 5, 4); }                    // zanahorias
        }
      } else if (o.t === 'carretilla') { g.fillStyle = '#2c3e50'; g.beginPath(); g.arc(X + 8, Y + 24, 5, 0, Math.PI * 2); g.fill(); g.fillStyle = '#c0392b'; g.beginPath(); g.moveTo(X + 4, Y + 10); g.lineTo(X + 24, Y + 10); g.lineTo(X + 20, Y + 22); g.lineTo(X + 8, Y + 22); g.closePath(); g.fill(); g.fillStyle = '#6d4c2b'; g.fillRect(X + 7, Y + 7, 14, 4); g.strokeStyle = '#7f8c8d'; g.lineWidth = 2; g.beginPath(); g.moveTo(X + 22, Y + 14); g.lineTo(X + 31, Y + 24); g.stroke(); }
      else if (o.t === 'macetero') { g.fillStyle = '#b5651d'; g.beginPath(); g.moveTo(X + 7, Y + 16); g.lineTo(X + 25, Y + 16); g.lineTo(X + 22, Y + 30); g.lineTo(X + 10, Y + 30); g.closePath(); g.fill(); g.fillStyle = '#3d8a30'; g.beginPath(); g.arc(X + 16, Y + 12, 8, 0, Math.PI * 2); g.fill(); ['#ff6b9d', '#ffd84a', '#ffffff'].forEach((c, i) => { g.fillStyle = c; g.fillRect(X + 10 + i * 5, Y + 7 + (i % 2) * 4, 4, 4); }); }
      else if (o.t === 'letrero') {
        g.fillStyle = '#7a4f2a'; g.fillRect(X + 14, Y + 10, 4, 20); g.fillStyle = '#a0703f'; g.fillRect(X - 8, Y, 48, 13); g.fillStyle = '#5c3b1e'; g.fillRect(X - 8, Y + 12, 48, 1);
        g.fillStyle = '#fff3d6'; g.font = 'bold 6px "Courier New", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('⬅ LABERINTO', X + 16, Y + 7);
      }
    }
    // portón de la muralla verde: arco de madera con el letrero LABERINTO
    const GX = CP_MURO * 32, GY = CP_FILA * 32;
    g.fillStyle = '#1d4a17'; g.fillRect(GX, GY, 32, 32);                                         // pasillo oscuro hacia dentro
    g.fillStyle = '#c9a46c'; g.fillRect(GX + 4, GY + 8, 28, 16);
    g.fillStyle = '#5c3a1a'; g.fillRect(GX - 2, GY - 34, 6, 70); g.fillRect(GX + 28, GY - 34, 6, 70); g.fillRect(GX - 8, GY - 40, 48, 9);
    g.fillStyle = '#7a4f2a'; g.fillRect(GX - 6, GY - 38, 44, 5);
    g.fillStyle = '#58b046'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(GX - 6 + i * 5.5, GY - 41 + Math.sin(i * 1.7) * 2, 3.5, 0, Math.PI * 2); g.fill(); }   // enredadera
    etiqueta(g, '🌿 LABERINTO', GX + 16, GY - 54, '#d4ffb0', 'rgba(20,40,10,.9)', 9);
    // mariposas sobre el pasto
    for (let i = 0; i < 4; i++) {
      const bx = (4 + i * 3) * 32 + Math.sin(t / 900 + i * 2) * 50, by = (3 + i * 3) * 32 + Math.cos(t / 1300 + i) * 30, ala = Math.abs(Math.sin(t / 90 + i)) * 4;
      g.fillStyle = ['#ffd84a', '#ff9ff3', '#ffffff', '#74b9ff'][i]; g.fillRect(bx - ala - 1, by - 2, ala, 4); g.fillRect(bx + 1, by - 2, ala, 4); g.fillStyle = '#333'; g.fillRect(bx, by - 2, 1, 4);
    }
    etiqueta(g, '🌱 HUERTO ESCOLAR', 17 * 32, 2 * 32 + 12, '#eaffd6', 'rgba(40,70,20,.8)', 7);
  }
  function luciernagas(g, m, t, n) {
    for (let i = 0; i < n; i++) {
      const X = (hashT(i, 7) * (m.w - 2) + 1) * 32 + Math.sin(t / 1300 + i) * 40, Y = (hashT(7, i) * (m.h - 2) + 1) * 32 + Math.cos(t / 1700 + i * 2) * 30, a = 0.35 + 0.35 * Math.sin(t / 300 + i * 5);
      g.fillStyle = 'rgba(255,250,170,' + a * 0.35 + ')'; g.beginPath(); g.arc(X, Y, 5, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255,250,170,' + a + ')'; g.fillRect(X - 1, Y - 1, 2, 2);
    }
  }

  // en el sendero del laberinto: el árbol gigante (arriba) y el arco hacia el rincón de calma (abajo)
  function dibujarSendero(g) {
    const X = (ARBOL_X + 1) * 32, Y = 32;                              // letrero de madera hacia el camping
    g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(X + 16, Y + 29, 9, 3, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#7a4f2a'; g.fillRect(X + 14, Y + 8, 4, 22); g.fillStyle = '#a0703f'; g.fillRect(X - 6, Y, 44, 13); g.fillStyle = '#5c3b1e'; g.fillRect(X - 6, Y + 12, 44, 1);
    g.fillStyle = '#fff3d6'; g.font = 'bold 6px "Courier New", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('⬆ CAMPING', X + 16, Y + 7);
    const BX = BAJO_X * 32, BY = (LB_H - 1) * 32;                      // arco de madera hacia el rincón de calma
    g.fillStyle = '#7a4f2a'; g.fillRect(BX - 6, BY - 22, 5, 54); g.fillRect(BX + 33, BY - 22, 5, 54); g.fillRect(BX - 10, BY - 26, 52, 6);
    g.fillStyle = '#f8bbd0'; for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(BX - 8 + i * 7, BY - 26 + Math.sin(i * 2) * 3, 4, 0, Math.PI * 2); g.fill(); }
    etiqueta(g, '🧘 RINCÓN DE CALMA', BX + 16, BY - 40, '#e8fff0', 'rgba(20,60,40,.85)', 7);
  }

  const _ll = dibujarLlaves;
  dibujarLlaves = function () {
    _ll.apply(this, arguments);
    try {
      if (cur === 'camping') dibujarCamping(ctx);
      else if (cur === 'meditacion') dibujarMeditacion(ctx);
      else if (cur === 'puente') dibujarPuente(ctx);
      else if (cur === 'campo') dibujarCampo(ctx);
      else if (cur === 'laberinto') dibujarSendero(ctx);
    } catch (e) { console.error(e); }
  };

  // =============================================================================================
  //  🧘 MEDITACIÓN GUIADA · inhala 4 s · sostén 2 s · exhala 6 s · 4 respiraciones
  // =============================================================================================
  const FASES = [['Inhala…', 4000], ['Sostén…', 2000], ['Exhala…', 6000]], CICLO = 12000, CICLOS = 4;
  let MED = null;
  function meditar() {
    MED = { t0: performance.now(), x: p.x, y: p.y, dir: p.dir };
    toast('🧘 Respira con el círculo · muévete o pulsa ESPACIO para terminar');
    try { if (window.SND) SND.play('blip'); } catch (e) {}
  }
  function terminarMeditacion(completa) {
    MED = null;
    if (completa) { toast('🌿 ¡Muy bien! Hiciste ' + CICLOS + ' respiraciones profundas. Tu mente está más tranquila 💚'); try { if (window.SND) SND.play('pickup'); } catch (e) {} }
  }
  function dibujarMeditacionGuiada(g) {
    if (cur !== 'meditacion' || p.x !== MED.x || p.y !== MED.y || p.moving) { MED = null; return; }
    const dt = performance.now() - MED.t0;
    if (dt >= CICLO * CICLOS) { terminarMeditacion(true); return; }
    const camX = Math.max(0, Math.min(MAP[0].length * T - 480, p.px + T / 2 - 240)), camY = Math.max(0, Math.min(MAP.length * T - 352, p.py + T / 2 - 176));
    const cx = camX + 240, cy = camY + 150, en = dt % CICLO;
    let fase = 0, f = 0;
    if (en < 4000) { fase = 0; f = en / 4000; } else if (en < 6000) { fase = 1; f = 1; } else { fase = 2; f = 1 - (en - 6000) / 6000; }
    const suave = 0.5 - 0.5 * Math.cos(f * Math.PI), r = 26 + suave * 46;
    g.fillStyle = 'rgba(10,30,25,' + Math.min(0.45, dt / 4000) + ')'; g.fillRect(camX - 2000, camY - 2000, 4480, 4352);   // (cubre también la pantalla completa del mapa extendido)
    g.fillStyle = 'rgba(160,230,200,.18)'; g.beginPath(); g.arc(cx, cy, r + 14, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(180,240,215,.45)'; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#ffffff'; g.font = 'bold 16px "Courier New", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(FASES[fase][0], cx, cy);
    const ciclo = Math.floor(dt / CICLO) + 1;
    etiqueta(g, '🧘 Respiración ' + ciclo + ' de ' + CICLOS + ' · muévete para salir', cx, camY + 300, '#e8fff0', 'rgba(20,60,40,.85)', 8);
  }

  // =============================================================================================
  //  INTERACCIÓN (ESPACIO mirando algo)
  // =============================================================================================
  const MENSAJES = {
    fogata: ['🔥 Te calientas junto a la fogata… ¡y asas un malvavisco! 🍡', '🔥 La fogata cruje. Alguien empieza a contar una historia de campamento… 🌙', '🔥 ¡Qué rico el calorcito! Cuidado con las chispas ✨'],
    tronco: ['🪵 Te sientas en el tronco junto a la fogata. ¡Qué buen lugar para conversar!'],
    carpa: ['⛺ Una carpa lista para dormir bajo las estrellas ✨', '⛺ Adentro hay sacos de dormir y una linterna 🔦', '⛺ ¡Shhh! Alguien está durmiendo siesta 😴'],
    mesa: ['🧺 ¡Picnic! Hay sándwiches, fruta y jugo 🍉🥪', '🧺 Una mesa perfecta para almorzar con tus compañeros'],
    hamaca: ['😌 Te balanceas en la hamaca… qué tranquilidad'],
    lena: ['🪓 Leña ordenada para la fogata. ¡Nunca se deja el fuego solo!'],
    farol: ['🏮 Un farol para cuando oscurece'],
    rio: ['🌊 El río corre fresquito. Se escucha el agua entre las piedras 🪨', '🐟 ¡Viste pasar un pez plateado!'],
    lago: ['🎣 Lanzas el anzuelo… ¡pica algo! 🐟 (lo devuelves al agua)', '🦆 Los patos nadan tranquilos por el lago'],
    laguna: ['🪷 Los peces koi nadan entre las flores de loto', '💧 El agua está tan quieta que refleja el cielo'],
    cascada: ['💦 El sonido de la cascada te relaja… respira hondo'],
    acantilado: ['🪨 Rocas cubiertas de musgo'],
    bambu: ['🎋 El bambú se mece con el viento'],
    linterna: ['🏮 Una linterna de piedra ilumina el camino'],
    letrero: ['🪧 Sigue el sendero: por aquí se llega a otro lugar'],
    ciervo: ['🦌 El ciervo levanta la cabeza, te mira tranquilo y sigue comiendo pasto', '🦌 ¡Shhh! Si te mueves despacio no se asusta'],
    cervatillo: ['🦌 El cervatillo no se separa de su mamá 💕'],
    zorro: ['🦊 El zorro mueve la cola y se esconde un poquito detrás del árbol'],
    tortuga: ['🐢 La tortuga toma sol sobre la roca… sin ningún apuro'],
    garza: ['🪶 La garza espera muy quieta… ¡está pescando!'],
    rana: ['🐸 ¡Croac! La rana salta sobre su hoja de nenúfar'],
    banca: ['🪑 Te sientas a mirar el río. ¡Mira cómo saltan los peces! 🐟'],
    asiento: ['🪑 Te sientas un ratito a descansar. 🌤️'],
    muro: ['🌿 Una muralla de arbustos altísima… el LABERINTO está al otro lado. ¡Entra por el portón!'],
    bebedero: ['💧 Tomas agua fresquita del bebedero'],
    basurero: ['♻️ ¡Bien! Los papeles van al basurero de reciclaje'],
    bicis: ['🚲 El bicicletero del colegio'],
    huerto: ['🥬 El huerto escolar: lechugas y zanahorias que cuidan los cursos', '🥕 ¡Las zanahorias ya casi están listas para cosechar!'],
    carretilla: ['🛞 Una carretilla con tierra para el huerto'],
    macetero: ['🌼 Flores plantadas por los estudiantes']
  };
  const _action = action;
  action = function () {
    if (DATOS[cur] && !talking && !p.moving && !locked && !uiLock) {
      if (MED) { terminarMeditacion(false); toast('🧘 Terminaste la meditación'); return; }
      const [dx, dy] = V[p.dir], o = DATOS[cur].tipo[k(p.x + dx, p.y + dy)];
      if (o) {
        const l = MENSAJES[o.animal || o.t];
        if (l) { toast(l[Math.floor(Math.random() * l.length)]); try { if (window.SND) SND.play(o.t === 'fogata' ? 'pickup' : 'blip'); } catch (e) {} return; }
      }
      if (cur === 'meditacion' && ME.piso[k(p.x, p.y)] === 'terraza') { meditar(); return; }   // en la terraza: meditación guiada
    }
    return _action.apply(this, arguments);
  };

  window.NATURALEZA = { camping: CA, meditacion: ME, puente: PU, campo: CP };
})();
