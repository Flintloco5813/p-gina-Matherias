// ===== 👗 TIENDA DE DISEÑO (pasillo de talleres, puerta de abajo «DISEÑO») =====
// Se carga al final de index.html, DESPUÉS de pasillo_talleres.js: <script src="tienda_disenos.js"></script>
// Usa del juego: MAPS, MAP, cur, p, V, T, ctx, rect, frame, talking, locked, uiLock, action, onArrive, dibujarLlaves, toast,
//                drawPerson, skinOf, me, drawHud, LOGROS (panel de pantalla completa).
//
// Qué hay en la sala:
//  · MESAS DE DISEÑO (abajo): el estudiante elige qué crear — 👕 traje, 👖 pantalón o falda (modelos: pantalón, jeans, shorts,
//    falda, falda larga…), 🎩 sombrero (con modelos para partir: gorra, copa,
//    vaquero, gorro de lana, boina, chef), 👟 zapatos, 🕶️ lentes, 🎭 máscara o 🧤 guantes —, lo pinta píxel a píxel sobre su
//    avatar, le pone nombre y precio (1 a 5 💎) y lo envía al profesor.
//  · PERCHEROS (arriba): la tienda con los diseños aprobados de los compañeros. Se compran SOLO con diamantes 💎,
//    que van completos al creador. Cada pieza se usa por separado y se pueden combinar.
//  · 📦 POR SEPARADO o 🎁 TODO JUNTO: cada pieza se puede subir sola, o varias juntas como un CONJUNTO (una sola revisión, un
//    precio de 1 a 10 💎 y una compra que trae todas las piezas puestas).
//  · Un PROFESOR que entra a la sala ve en las mesas y percheros el panel de REVISIÓN: aprueba o rechaza cada diseño (con motivo).
//  · El creador puede usar gratis su diseño cuando el profesor lo aprueba; quien lo compra también lo usa (no se revende).
// Las piezas se dibujan ENCIMA del avatar (envoltura de drawPerson) y reemplazan a la pieza del kiosko del mismo lugar.
// Servidor: tienda_disenos.js (rutas /api/disenos/...).
(function () {
  'use strict';
  if (!MAPS.pasillo_talleres || MAPS.tienda_disenos) return;
  const ROOM = 'tienda_disenos';
  const escT = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const $ = id => document.getElementById(id);
  const uid = () => localStorage.getItem('rpgUserId') || '';
  const esProfe = () => sessionStorage.getItem('rol') === 'profesor';
  const tHeaders = extra => Object.assign({ 'x-teacher-token': sessionStorage.getItem('teacherToken') || '' }, extra || {});
  const snd = n => { try { if (window.SND) SND.play(n); } catch (e) {} };
  // Avisos: el «toast» del juego queda DETRÁS del panel de la tienda, así que con el panel abierto se muestra un letrero arriba
  // del panel (✅ verde o ⚠️ rojo) que dura unos segundos; con el panel cerrado se usa el toast de siempre.
  let aviso = null, avisoT = 0;
  function mostrarAviso() {
    const b = document.getElementById('mgBody'); if (!b || !abierto) return;
    let el = b.querySelector('.tdAviso');
    if (!aviso || Date.now() - aviso.at > 7000) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('div'); el.className = 'tdAviso'; b.prepend(el); }
    el.className = 'tdAviso' + (aviso.error ? ' err' : '');
    el.textContent = aviso.texto;
  }
  function avisar(texto, error) {
    if (!abierto) { toast(texto); return; }
    aviso = { texto, error: !!error, at: Date.now() };
    mostrarAviso();
    const b = document.getElementById('mgBody'); if (b) b.scrollTop = 0;
    clearTimeout(avisoT); avisoT = setTimeout(mostrarAviso, 7100);
  }

  // ---------------------------------------------------------------------------------------------
  //  TIPOS DE PIEZA (los manda el servidor; esto es solo el valor inicial, idéntico al del servidor)
  // ---------------------------------------------------------------------------------------------
  const ORDEN = ['traje', 'abajo', 'sombrero', 'zapatos', 'lentes', 'mascara', 'guantes'];   // orden de las pestañas
  const CAPAS = ['traje', 'abajo', 'zapatos', 'guantes', 'mascara', 'lentes', 'sombrero'];   // orden de dibujo (lo último queda encima)
  const ZONAS = {
    traje:    [5, 12, 22, 17, (ax, ay) => (ax >= 8 && ax <= 23 && ay >= 14 && ay <= 22) || ((ax === 8 || ax === 23) && ay >= 12 && ay <= 13) || (((ax >= 5 && ax <= 8) || (ax >= 23 && ax <= 26)) && ay >= 13 && ay <= 20) || (((ax >= 9 && ax <= 13) || (ax >= 18 && ax <= 22)) && ay >= 23 && ay <= 28), '👕', 'Traje', 'diseno'],
    // 👖 pantalón o falda: cintura (y 20..22) y desde la cintura hasta los pies, con espacio a los lados para que la falda se abra
    abajo:    [6, 20, 20, 9, (ax, ay) => ay <= 22 ? (ax >= 8 && ax <= 23) : (ax >= 6 && ax <= 25), '👖', 'Pantalón o falda', 'diseno_abajo'],
    sombrero: [2, -10, 28, 16, () => true, '🎩', 'Sombrero', 'diseno_sombrero'],
    zapatos:  [8, 25, 16, 5, ax => ax <= 14 || ax >= 17, '👟', 'Zapatos', 'diseno_zapatos'],
    lentes:   [7, 5, 18, 6, () => true, '🕶️', 'Lentes', 'diseno_lentes'],
    mascara:  [8, 1, 16, 14, () => true, '🎭', 'Máscara', 'diseno_mascara'],
    guantes:  [4, 17, 24, 6, ax => ax <= 9 || ax >= 22, '🧤', 'Guantes', 'diseno_guantes']
  };
  let CFG = { tipos: {}, paleta: ['#111111', '#ffffff', '#95a5a6', '#4d5656', '#e74c3c', '#922b21', '#e67e22', '#f1c40f',
    '#2ecc71', '#1e8449', '#5dade2', '#2155a5', '#8e44ad', '#ff6fb5', '#8b5a2b', '#f0d9b5'], precioMin: 1, precioMax: 5, maxPendientes: 5 };
  Object.keys(ZONAS).forEach(k => {
    const [x0, y0, W, H, en, emoji, nombre, slot] = ZONAS[k];
    let mask = '';
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) mask += en(x + x0, y + y0) ? '1' : '0';
    CFG.tipos[k] = { x0, y0, W, H, mask, emoji, nombre, slot, minPintado: 0 };
  });
  const COLORES = '0123456789abcdef';
  // 🔹 100 cristales = 1 💎 (economia.js): «2 💎 43 🔹»
  const fmtC = cr => { cr = Math.max(0, Math.round(cr || 0)); const d = Math.floor(cr / 100), c = cr % 100; return d && c ? d + ' 💎 ' + c + ' 🔹' : d ? d + ' 💎' : c + ' 🔹'; };
  const netoDe = precio => precio * 100 - Math.round(precio * 100 * (CFG.iva || 0) / (100 + (CFG.iva || 0)));   // lo que recibe el vendedor: el IVA va incluido en el precio (IVA = precio × 19 / 119), en cristales
  const TT = k => CFG.tipos[k] || CFG.tipos.traje;
  // 🎁 conjunto = varias piezas en un solo diseño. piezasDe(diseño) → { tipo: cuadrícula } (una sola pieza si no es conjunto)
  // con vistas (espalda/lados) cada pieza es { down, up, left, right }; si no, la cuadrícula de frente sola
  const piezasDe = t => {
    const base = t.tipo === 'conjunto' ? (t.piezas || {}) : { [t.tipo || 'traje']: t.grid }, V = t.vistas || {}, out = {};
    Object.keys(base).forEach(k => { out[k] = V[k] && Object.keys(V[k]).length ? Object.assign({ down: base[k] }, V[k]) : base[k]; });
    return out;
  };
  const emojisDe = t => t.tipo === 'conjunto' ? '🎁 ' + ORDEN.filter(k => (t.piezas || {})[k]).map(k => TT(k).emoji).join('') : TT(t.tipo || 'traje').emoji;

  // ---------------------------------------------------------------------------------------------
  //  DIBUJO DE LAS PIEZAS SOBRE EL AVATAR
  // ---------------------------------------------------------------------------------------------
  const GRIDS = {};                                      // id -> { tipo, grid } (piezas propias aprobadas y compradas)
  const RUNS = new Map();                                // tipo|cuadrícula -> tramos horizontales del mismo color
  // Trajes creados antes de que los hombros se pudieran pintar: los hombros toman el color de la polera justo debajo (fila 14)
  function conHombros(grid) {
    const t = TT('traje'); let g = grid;
    for (let ay = 12; ay <= 13; ay++) for (let x = 0; x < t.W; x++) {
      const i = (ay - t.y0) * t.W + x;
      if (t.mask[i] === '1' && g[i] === '.') { const c = g[(14 - t.y0) * t.W + x]; if (c && c !== '.') g = g.slice(0, i) + c + g.slice(i + 1); }
    }
    return g;
  }
  // 👖 una fila es de FALDA si está pintado el espacio entre las piernas (x 15-16): esa fila no se separa al caminar
  const filaFalda = (grid, t, y) => [15, 16].some(ax => (grid[y * t.W + ax - t.x0] || '.') !== '.');
  function tramos(tipo, grid) {
    const key = tipo + '|' + grid;
    let r = RUNS.get(key); if (r) return r;
    const t = TT(tipo); r = [];
    if (tipo === 'traje') grid = conHombros(grid);
    for (let y = 0; y < t.H; y++) {
      let x = 0;
      while (x < t.W) {
        const c = grid[y * t.W + x];
        if (!c || c === '.') { x++; continue; }
        let x2 = x + 1;
        while (x2 < t.W && grid[y * t.W + x2] === c && !(tipo === 'zapatos' && x2 + t.x0 === 16)) x2++;
        const ax = x + t.x0, ay = y + t.y0;
        // al caminar la pierna izquierda baja y la derecha sube: el pantalón y los zapatos las acompañan
        const lado = (tipo === 'traje' && ay >= 23) || tipo === 'zapatos' || (tipo === 'abajo' && ay >= 23 && !filaFalda(grid, t, y)) ? (ax <= 15 ? 1 : -1) : 0;
        r.push([ax, ay, x2 - x, CFG.paleta[COLORES.indexOf(c)] || '#000', lado]);
        // 🎭 la máscara empieza en la fila 1: si su fila de arriba está pintada, tapa también la primera fila del pelo (si no, queda una línea café)
        if (tipo === 'mascara' && ay === t.y0 && t.y0 === 1) r.push([ax, 0, x2 - x, CFG.paleta[COLORES.indexOf(c)] || '#000', 0]);
        x = x2;
      }
    }
    if (RUNS.size > 300) RUNS.clear();
    RUNS.set(key, r);
    return r;
  }
  const _drawPerson = drawPerson;
  drawPerson = function (x, y, body, hair, dir, walk, skin) {
    const D = skin && skin.disenos;
    if (!D || !Object.keys(D).length) return _drawPerson.apply(this, arguments);
    // cada pieza reemplaza a lo del kiosko que va en el mismo lugar; el resto (pelo, ruedas, instrumentos…) se mantiene
    const base = Object.assign({}, skin, { disenos: null });
    if (D.traje) Object.assign(base, { suit: null, shirt: null, shirtStyle: null, pants: false, jacket: false });   // 🦸 la capa se mantiene: va en la espalda, encima del traje
    if (D.abajo) Object.assign(base, { pants: false });
    if (D.sombrero) base.hat = null;
    if (D.zapatos) base.shoes = false;
    if (D.lentes) base.glasses = false;
    if (D.guantes) base.glove = false;
    _drawPerson.call(this, x, y, body, hair, dir, walk, base);
    const o = walk ? (frame >> 3 & 1) * 2 : 0;
    // 👖 con pantalón o falda diseñados, las piernas se ven color piel (bajo una falda corta se ven las piernas)
    if (D.abajo) { rect(x + 9, y + 23 + o / 2, 5, 5, '#f5cba7'); rect(x + 18, y + 23 - o / 2, 5, 5, '#f5cba7'); }
    CAPAS.forEach(tipo => {
      if (!D[tipo]) return;
      if (tipo === 'lentes' && dir === 'up') return;   // de espaldas no se ven los lentes
      const v = D[tipo];
      // 👀 dibujo de esa vista (o el de frente). La máscara de espaldas solo se ve si se pintó su espalda (casco, cabeza de disfraz…)
      const g = tipo === 'mascara' && dir === 'up' ? (v && typeof v === 'object' ? v.up : null) : typeof v === 'string' ? v : (v && (v[dir] || v.down));
      if (!g) return;
      tramos(tipo, g).forEach(([ax, ay, w, col, lado]) => rect(x + ax, y + ay + lado * o / 2, w, 1, col));
    });
    // 🦸 de espaldas la capa va ENCIMA del traje diseñado (si no, el traje la tapa)
    if (base.cape && dir === 'up' && (D.traje || D.abajo)) { rect(x + 6, y + 12, 20, 16, base.cape); rect(x + 6, y + 12, 20, 2, '#ffd700'); }
    if (base.hand && window.SKINS_ESP) try { SKINS_ESP.encima(x, y, dir, walk, base, null); } catch (e) {}   // la guitarra va delante
  };
  function disenosPuestos(eq) {
    const D = {};
    ORDEN.forEach(tipo => {
      const g = GRIDS[(eq || {})[TT(tipo).slot]]; if (!g) return;
      const pieza = piezasDe(g)[tipo];
      if (pieza) D[tipo] = pieza;
    });
    return D;
  }
  const _skinOf = skinOf;
  skinOf = function () {
    const s = _skinOf.apply(this, arguments);
    const D = disenosPuestos(me && me.skinsEquipped);
    return Object.keys(D).length ? Object.assign(s || {}, { disenos: D }) : s;
  };
  const tuPiel = () => { try { const p = window.PIEL && PIEL.mia(); return p ? { piel: p } : {}; } catch (e) { return {}; } };   // 🎨 tu color de piel (piel.js)
  const vistaAvatar = (cv, disenos, dir, esc) => {        // avatar en un canvas aparte (tarjetas, vista previa)
    const g = cv.getContext('2d'), old = ctx; esc = esc || 1;
    ctx = g;
    try { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.imageSmoothingEnabled = false; g.scale(esc, esc);
      drawPerson(8, 14, '#e74c3c', '#3b2412', dir || 'down', false, Object.assign(disenos ? { disenos } : {}, tuPiel())); }
    catch (e) {} finally { ctx = old; g.setTransform(1, 0, 0, 1, 0, 0); }
  };

  // ---------------------------------------------------------------------------------------------
  //  MODELOS PARA PARTIR (el estudiante los cambia como quiera). f(ax, ay) -> color o null, en coordenadas del avatar
  // ---------------------------------------------------------------------------------------------
  const esquina = (ax, ay, x1, x2, y1, r) => ay - y1 < r && (ax - x1 < r - (ay - y1) || x2 - ax < r - (ay - y1));   // redondea arriba
  const MODELOS = {
    traje: [
      ['Polera y pantalón', (ax, ay) => ay >= 23 ? 'b' : '4'],
      ['Buzo deportivo', (ax, ay) => (ax === 6 || ax === 25 || ax === 10 || ax === 21) && ay >= 14 ? '1' : '9'],
      ['Uniforme', (ax, ay) => ay >= 23 ? '3' : (ay === 14 && ax >= 13 && ax <= 18) ? '1' : (ax >= 15 && ax <= 16 && ay <= 20) ? '5' : '1'],
      ['Solo polera (para usar con 👖 pantalón o falda)', (ax, ay) => ay >= 23 ? null : '9'],
      ['En blanco', () => null]
    ],
    // 👖 y 20-22 = cintura (sobre la polera) · las piernas van en x 9-13 y 18-22 · el centro (x 15-16) solo lo pinta la falda
    abajo: [
      ['Pantalón', (ax, ay) => ay <= 22 ? (ay === 21 ? '0' : null) : ((ax >= 9 && ax <= 13) || (ax >= 18 && ax <= 22)) && ay <= 27 ? '3' : null],
      ['Jeans', (ax, ay) => ay <= 22 ? (ay === 21 ? (ax === 15 || ax === 16 ? '7' : 'e') : null)
        : ((ax >= 9 && ax <= 13) || (ax >= 18 && ax <= 22)) && ay <= 27 ? ((ax === 9 || ax === 22) ? 'a' : 'b') : null],
      ['Shorts', (ax, ay) => ay <= 22 ? (ay === 21 ? '0' : ay === 22 ? 'b' : null) : ((ax >= 9 && ax <= 13) || (ax >= 18 && ax <= 22)) && ay <= 25 ? (ay === 25 ? 'a' : 'b') : null],
      ['Falda', (ax, ay) => { if (ay <= 22) return ay >= 21 ? 'd' : null;
        const ab = ay - 23; return ay <= 25 && ax >= 8 - ab && ax <= 23 + ab ? (ay === 25 ? '1' : 'd') : null; }],
      ['Falda larga', (ax, ay) => { if (ay <= 22) return ay >= 21 ? '6' : null;
        const ab = Math.min(2, (ay - 23) >> 1); return ay <= 27 && ax >= 8 - ab && ax <= 23 + ab ? ((ay === 26 && (ax + ay) % 3 === 0) ? '7' : '6') : null; }],
      ['Falda escocesa', (ax, ay) => { if (ay <= 22) return ay >= 21 ? '5' : null;
        const ab = ay - 23; return ay <= 25 && ax >= 8 - ab && ax <= 23 + ab ? ((ax % 3 === 0 || ay === 24) ? '0' : '5') : null; }],
      ['En blanco', () => null]
    ],
    sombrero: [
      ['Gorra', (ax, ay) => (ay >= 3 && ay <= 4 && ax >= 7 && ax <= 24) ? '3' : (ay >= -3 && ay <= 2 && ax >= 8 && ax <= 23 && !esquina(ax, ay, 8, 23, -3, 3)) ? 'b'
        : (ay === -4 && ax >= 15 && ax <= 16) ? 'b' : null],
      ['Sombrero de copa', (ax, ay) => (ay >= 3 && ay <= 4 && ax >= 5 && ax <= 26) ? '0' : (ay >= -9 && ay <= 2 && ax >= 9 && ax <= 22) ? (ay >= 0 && ay <= 1 ? '4' : '0') : null],
      ['Vaquero', (ax, ay) => (ay >= 2 && ay <= 3 && ax >= 2 && ax <= 29) || (ay === 1 && (ax <= 4 || ax >= 27)) ? 'e'
        : (ay >= -5 && ay <= 1 && ax >= 9 && ax <= 22 && !(ay === -5 && ax >= 14 && ax <= 17)) ? (ay === 0 ? '0' : 'e') : null],
      ['Gorro de lana', (ax, ay) => (ay >= -6 && ay <= -4 && ax >= 14 && ax <= 17) ? '1' : (ay >= -3 && ay <= 4 && ax >= 8 && ax <= 23 && !esquina(ax, ay, 8, 23, -3, 3))
        ? (ay >= 3 ? '1' : ay === -1 ? '7' : '4') : null],
      ['Boina', (ax, ay) => (ay === -3 && ax >= 15 && ax <= 16) ? '5' : (ay >= -2 && ay <= 2 && ax >= 6 && ax <= 24 && !esquina(ax, ay, 6, 24, -2, 2)) ? '5' : null],
      ['Gorro de chef', (ax, ay) => (ay >= -9 && ay <= -5 && ax >= 7 && ax <= 24 && !esquina(ax, ay, 7, 24, -9, 3)) || (ay >= -4 && ay <= 2 && ax >= 9 && ax <= 22) ? '1'
        : (ay >= 3 && ay <= 4 && ax >= 9 && ax <= 22) ? '2' : null],
      ['En blanco', () => null]
    ],
    zapatos: [
      ['Zapatillas', (ax, ay) => ay < 27 ? null : ay === 29 ? '2' : (ay === 28 && (ax === 10 || ax === 11 || ax === 20 || ax === 21)) ? '4' : '1'],
      ['Botas', (ax, ay) => (ax < 9 || ax > 22) ? null : ay === 29 ? '0' : 'e'],
      ['Zapatos de vestir', (ax, ay) => ay < 27 ? null : (ay === 27 && (ax === 10 || ax === 21)) ? '2' : '0'],
      ['En blanco', () => null]
    ],
    lentes: [
      ['Marco redondo', (ax, ay) => { const L = ax <= 15, x1 = L ? 10 : 17, x2 = x1 + 4;
        if (ay === 7 && ((ax >= 7 && ax <= 9) || (ax >= 22 && ax <= 24) || ax === 15 || ax === 16)) return '0';
        if (ax < x1 || ax > x2 || ay < 6 || ay > 10) return null;
        const borde = ax === x1 || ax === x2 || ay === 6 || ay === 10; const punta = (ax === x1 || ax === x2) && (ay === 6 || ay === 10);
        return punta ? null : borde ? '0' : null; }],
      ['De sol', (ax, ay) => (ay === 7 && ((ax >= 7 && ax <= 9) || (ax >= 22 && ax <= 24) || ax === 15 || ax === 16)) ? '0'
        : (ay >= 6 && ay <= 10 && ((ax >= 10 && ax <= 14) || (ax >= 17 && ax <= 21))) ? ((ay === 7 && (ax === 11 || ax === 18)) ? '3' : '0') : null],
      ['Futuristas', (ax, ay) => (ay >= 7 && ay <= 9 && ax >= 8 && ax <= 23) ? (ay === 8 ? 'a' : '0') : null],
      ['En blanco', () => null]
    ],
    mascara: [
      ['Antifaz', (ax, ay) => (ay >= 6 && ay <= 10 && ax >= 8 && ax <= 23) && !(ay >= 7 && ay <= 9 && ((ax >= 11 && ax <= 14) || (ax >= 17 && ax <= 20))) ? '0' : null],
      ['Mascarilla', (ax, ay) => (ay >= 10 && ay <= 13 && ax >= 9 && ax <= 22) || (ay === 10 && (ax === 8 || ax === 23)) ? (ay === 11 && ax >= 11 && ax <= 20 ? 'a' : '1') : null],
      ['Zorro', (ax, ay) => {
        if (ay <= 3) return ((ax >= 9 && ax <= 11) || (ax >= 20 && ax <= 22)) ? (ay === 1 ? '0' : '6') : null;
        if (ax < 9 || ax > 22) return null;
        if (ay >= 7 && ay <= 9 && ((ax >= 11 && ax <= 14) || (ax >= 17 && ax <= 20))) return (ax === 12 || ax === 13 || ax === 18 || ax === 19) && ay >= 8 ? null : '0';
        if (ay === 10 && ax >= 15 && ax <= 16) return '0';
        return ay >= 10 && ax >= 12 && ax <= 19 ? '1' : '6'; }],
      ['En blanco', () => null]
    ],
    guantes: [
      ['De lana', (ax, ay) => (ay >= 18 && ay <= 21 && ((ax >= 5 && ax <= 8) || (ax >= 23 && ax <= 26))) ? (ay === 18 ? '1' : '7') : null],
      ['De boxeo', (ax, ay) => { const L = ax <= 9, x1 = L ? 4 : 22, x2 = x1 + 5;
        if (ax < x1 || ax > x2 || ay < 17) return null;
        if ((ax === x1 || ax === x2) && (ay === 17 || ay === 22)) return null;
        return ay >= 21 ? '1' : 'b'; }],
      ['De mago', (ax, ay) => (ay >= 18 && ay <= 21 && ((ax >= 5 && ax <= 8) || (ax >= 23 && ax <= 26))) ? (ay === 18 ? '2' : '1') : null],
      ['En blanco', () => null]
    ]
  };
  function desdeModelo(tipo, f) {
    const t = TT(tipo); let g = '';
    for (let y = 0; y < t.H; y++) for (let x = 0; x < t.W; x++) {
      const i = y * t.W + x, c = t.mask[i] === '1' ? f(x + t.x0, y + t.y0) : null;
      g += c && COLORES.includes(c) ? c : '.';
    }
    return g;
  }

  // ---------------------------------------------------------------------------------------------
  //  DATOS DEL SERVIDOR
  // ---------------------------------------------------------------------------------------------
  let E = null;                                          // estado del estudiante (tienda, mis diseños, comprados)
  function absorber(d) {
    if (d.config) {
      const tipos = Object.assign({}, CFG.tipos);
      Object.keys(d.config.tipos || {}).forEach(k => { tipos[k] = Object.assign({}, CFG.tipos[k] || {}, d.config.tipos[k]); });
      CFG = Object.assign(CFG, d.config, { tipos }); RUNS.clear();
    }
    (d.mios || []).forEach(t => { if (t.estado === 'aprobado' || t.estado === 'retirado') GRIDS[t.id] = { tipo: t.tipo || 'traje', grid: t.grid, piezas: t.piezas, vistas: t.vistas }; });
    (d.comprados || []).forEach(t => { GRIDS[t.id] = { tipo: t.tipo || 'traje', grid: t.grid, piezas: t.piezas, vistas: t.vistas }; });
    if (d.equipados && me && !esProfe()) me.skinsEquipped = d.equipados;   // 🔄 piezas puestas al día (ej: un diseño comprado que ganó una pieza nueva)
  }
  async function cargar(leerAvisos) {
    try {
      const r = await fetch('/api/disenos/estado?userId=' + encodeURIComponent(esProfe() ? '' : uid()) + (leerAvisos ? '&leer=1' : ''), { cache: 'no-store' });
      if (!r.ok) return E;
      E = await r.json(); absorber(E);
      if (leerAvisos && (E.avisos || []).length) avisos(E.avisos);
    } catch (e) {}
    return E;
  }
  function avisos(lista) {                               // ventas, aprobaciones y rechazos: uno detrás de otro
    lista.slice(0, 6).forEach((t, i) => setTimeout(() => { avisar(t, /^❌/.test(t)); if (/💰|✅/.test(t)) snd('diamond'); }, 600 + i * 3100));
  }
  async function post(url, body, profe) {
    const r = await fetch(url, { method: 'POST', headers: profe ? tHeaders({ 'Content-Type': 'application/json' }) : { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || 'No se pudo conectar. Inténtalo otra vez.');
    if (d.player) { me = d.player; try { drawHud(); } catch (e) {} }
    return d;
  }

  // ---------------------------------------------------------------------------------------------
  //  ESTILOS DEL PANEL
  // ---------------------------------------------------------------------------------------------
  const css = document.createElement('style');
  css.textContent = `
    .tdTabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px}
    .tdTabs button{flex:1;min-width:110px}
    .tdTabs button.sel,.tdTipos button.sel,.tdMods button.sel{background:#c0392b;border-color:#f5b7b1}
    .tdTipos,.tdMods{display:flex;gap:5px;flex-wrap:wrap;margin-bottom:8px}
    .tdTipos .mgBtn{padding:6px 9px;font-size:13px}
    .tdMods .mgBtn{padding:4px 8px;font-size:12px}
    .tdModo{display:flex;gap:6px;flex-wrap:wrap;align-items:center;background:#120c2c;border:2px solid #ffd84a;border-radius:4px;padding:8px;margin-bottom:8px}
    .tdModo b{color:#ffd84a;font-size:14px;margin-right:4px}
    .tdModo .mgBtn{display:flex;flex-direction:column;align-items:flex-start;padding:6px 10px;font-size:14px}
    .tdModo .mgBtn small{font-size:10px;font-weight:normal;opacity:.85}
    .tdModo .mgBtn.sel{background:#1e6b45;border-color:#7dff9b}
    .tdIncl{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;background:#2a1f55;border-radius:4px;padding:6px 10px;margin-bottom:8px;font-size:13px;color:#e6ddff}
    .tdIncl label{font-weight:bold;color:#7dff9b;cursor:pointer}
    .tdVistas{display:flex;gap:5px;flex-wrap:wrap;align-items:center;margin-bottom:8px}
    .tdVistas b{color:#9fe8ff;font-size:13px}
    .tdVistas .mgBtn{padding:5px 9px;font-size:13px}
    .tdVistas .mgBtn.sel{background:#2155a5;border-color:#9fe8ff}
    .tdVistas small{font-size:11px;color:#cdbcff;flex-basis:100%}
    .tdPvC{display:flex;flex-direction:column;align-items:center;cursor:pointer;border-radius:4px;padding:2px}
    .tdPvC small{font-size:10px;color:#3a2a00;font-weight:bold}
    .tdPvC.on{outline:3px solid #2155a5}
    .tdNomL{font-size:13px;color:#ffd84a;font-weight:bold}
    .tdNomL b{color:#ff8a8a}
    .tdForm input.falta{border-color:#e74c3c!important;background:#fff0f0!important}
    .tdEditando{border-color:#ffd84a!important;background:#2a2200!important}
    .tdPrecio{display:flex;gap:4px;width:100%}
    .tdPrecio select{font:inherit;font-size:12px;border-radius:4px;border:2px solid #4b3b8f;padding:2px}
    .tdPrecio .mgBtn{flex:1;width:auto!important}
    .tdAD{display:flex;gap:4px}.tdAD>div{display:flex;flex-direction:column;align-items:center}
    .tdAD canvas{width:66px!important;height:72px!important}
    .tdAD small{font-size:10px;font-weight:bold;color:#ffd84a}
    .tdBal{display:inline-block;background:#fff;color:#222;border-radius:12px;padding:2px 10px;font-weight:bold;font-size:13px}
    .tdEd{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-start}
    .tdEd canvas.lienzo{max-width:100%!important;height:auto!important;max-height:none!important;margin:0!important;background:#e8d9b5!important;border:2px solid #4b3b8f!important;border-radius:4px;touch-action:none;cursor:crosshair;image-rendering:pixelated}
    .tdSide{flex:1;min-width:220px;display:flex;flex-direction:column;gap:8px}
    .tdPal{display:grid;grid-template-columns:repeat(8,1fr);gap:4px}
    .tdPal button{height:28px;border:2px solid #120c2c;border-radius:4px;cursor:pointer;padding:0}
    .tdPal button.sel{outline:3px solid #ffd84a;outline-offset:1px}
    .tdTools{display:flex;gap:4px;flex-wrap:wrap}
    .tdTools .mgBtn{padding:6px 8px;font-size:13px}
    .tdTools .mgBtn.sel{background:#1e6b45;border-color:#2ecc71}
    .tdPrev{display:flex;gap:6px;align-items:flex-end;justify-content:center;background:#e8d9b5;border-radius:4px;padding:4px}
    .tdPrev canvas{width:84px!important;height:91px!important;margin:0!important;background:transparent!important;border:0!important;image-rendering:pixelated}
    .tdForm{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
    .tdForm input,.tdForm select,.tdRev select,.tdRev input{font:inherit;font-size:14px;padding:6px;border-radius:4px;border:2px solid #4b3b8f;background:#fff;color:#222}
    .tdForm input{flex:1;min-width:140px}
    .tdGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}
    .tdCard{background:#120c2c;border:2px solid #4b3b8f;border-radius:4px;padding:8px;display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center}
    .tdCard.mio{border-color:#ffd84a}
    .tdCard canvas{width:96px!important;height:104px!important;background:#e8d9b5!important;border:2px solid #120c2c!important;border-radius:4px;image-rendering:pixelated}
    .tdCard canvas.big{width:144px!important;height:156px!important}
    .tdCard b{color:#ffd84a;font-size:14px;word-break:break-word}
    .tdCard small{font-size:11px;color:#cdbcff;line-height:1.35}
    .tdCard .mgBtn{padding:5px 8px;font-size:12px;width:100%}
    .tdTipo{font-size:11px;font-weight:bold;color:#120c2c;background:#9fe8ff;border-radius:10px;padding:1px 8px}
    .tdEst{font-size:11px;font-weight:bold;border-radius:10px;padding:1px 8px}
    .tdEst.pendiente{background:#f1c40f;color:#3a2a00}.tdEst.aprobado{background:#2ecc71;color:#06301a}
    .tdEst.rechazado{background:#e74c3c;color:#fff}.tdEst.retirado{background:#95a5a6;color:#1a1a1a}
    .tdRev{display:flex;flex-direction:column;gap:4px;width:100%}
    .tdAviso{position:sticky;top:-10px;z-index:3;margin:-10px -10px 10px;padding:10px 14px;font-weight:bold;font-size:15px;line-height:1.35;color:#06301a;background:#7dff9b;border-bottom:3px solid #1e8449;box-shadow:0 3px 8px #0008;animation:tdAv .25s ease-out}
    .tdAviso.err{color:#fff;background:#c0392b;border-color:#7b241c}
    @keyframes tdAv{from{transform:translateY(-8px);opacity:0}}
    .tdRev select,.tdRev input{width:100%;box-sizing:border-box;font-size:12px}
  `;
  document.head.appendChild(css);

  // ---------------------------------------------------------------------------------------------
  //  PANEL DEL ESTUDIANTE: crear · tienda · mis diseños
  // ---------------------------------------------------------------------------------------------
  let tab = 'crear', body = null, abierto = false, filtro = '';
  let tipoEd = 'traje';                                  // qué pieza se está diseñando
  let modo = sessionStorage.getItem('disenoModo') === 'junto' ? 'junto' : 'separado';   // 📦 por separado · 🎁 todo junto
  const incluidas = new Set((() => { try { return JSON.parse(sessionStorage.getItem('disenoIncluidas') || '["traje"]'); } catch (e) { return ['traje']; } })());
  let editando = null;                                   // ✏️ diseño propio que se está editando ({ id, tipo, nombre, estado, cambio }) o null
  let respaldoEd = null;                                 // el borrador que había antes de editar (se devuelve al terminar)
  const guardarIncluidas = () => { if (editando) return; try { sessionStorage.setItem('disenoIncluidas', JSON.stringify([...incluidas])); } catch (e) {} };
  const juntas = () => ORDEN.filter(k => incluidas.has(k));   // piezas del conjunto, en orden
  const lienzos = {};                                    // tipo -> cuadrícula que se está pintando (borrador)
  let color = '4', herr = 'pintar', espejo = true, confirmar = '';
  const kBorr = tipo => 'disenoBorrador:' + tipo + ':' + uid();
  function cargarBorrador(tipo) {
    const t = TT(tipo);
    try {
      const g = localStorage.getItem(kBorr(tipo)) || (tipo === 'traje' ? localStorage.getItem('disenoBorrador:' + uid()) : null);   // borrador antiguo
      if (g && g.length === t.W * t.H) return g;
    } catch (e) {}
    return desdeModelo(tipo, MODELOS[tipo][0][1]);
  }
  const lienzoDe = tipo => lienzos[tipo] || (lienzos[tipo] = cargarBorrador(tipo));
  // 👀 vistas de espalda y de los lados: null = igual que el frente (se guardan aparte, en el mismo navegador)
  let vistaEd = 'down';
  const SIN_ESP = { lentes: 1 };                                                // de espaldas no se ven los lentes
  const ESP_VACIA = { mascara: 1 };   // la espalda de la máscara parte en blanco (si no se pinta, de espaldas no se ve)
  const VISTAS_ED = [['down', '👀 Frente'], ['up', '🔙 Espalda'], ['left', '◀️ Izquierda'], ['right', '▶️ Derecha']];
  const vistasEd = {};
  const kVis = tipo => kBorr(tipo) + ':vistas';
  function vistasDeEd(tipo) {
    if (!vistasEd[tipo]) { let v = {}; try { v = JSON.parse(localStorage.getItem(kVis(tipo)) || '{}') || {}; } catch (e) {} vistasEd[tipo] = v; }
    return vistasEd[tipo];
  }
  const gridDe = (tipo, dir) => dir === 'down' ? lienzoDe(tipo) : (vistasDeEd(tipo)[dir] || (dir === 'up' && ESP_VACIA[tipo] ? desdeModelo(tipo, () => null) : lienzoDe(tipo)));
  const piezaEd = tipo => { const V = vistasDeEd(tipo), ks = Object.keys(V).filter(k => V[k] && !(k === 'up' && SIN_ESP[tipo])); return ks.length ? Object.assign({ down: lienzoDe(tipo) }, ...ks.map(k => ({ [k]: V[k] }))) : lienzoDe(tipo); };
  const vistasParaEnviar = tipo => { const V = vistasDeEd(tipo), out = {}; Object.keys(V).forEach(k => { if (V[k] && !(k === 'up' && SIN_ESP[tipo])) out[k] = V[k]; }); return out; };
  // ✏️ EDITAR: carga el diseño en el editor (sin tocar el borrador, que se guarda aparte y vuelve al terminar)
  function entrarEdicion(t) {
    if (!editando) respaldoEd = { lienzos: Object.assign({}, lienzos), vistas: JSON.parse(JSON.stringify(vistasEd)), incluidas: [...incluidas], modo, tipoEd, vistaEd };
    const fuente = t.cambio || t, P = piezasDe(fuente);
    editando = { id: t.id, tipo: t.tipo || 'traje', nombre: fuente.nombre, estado: t.estado, cambio: !!t.cambio };
    Object.keys(P).forEach(k => { const v = P[k]; lienzos[k] = typeof v === 'string' ? v : v.down; vistasEd[k] = typeof v === 'string' ? {} : Object.fromEntries(['up', 'left', 'right'].filter(d => v[d]).map(d => [d, v[d]])); });
    if (editando.tipo === 'conjunto') { modo = 'junto'; incluidas.clear(); Object.keys(P).forEach(k => incluidas.add(k)); tipoEd = ORDEN.find(k => P[k]); }
    else { modo = 'separado'; tipoEd = editando.tipo; }
    vistaEd = 'down'; tab = 'crear'; pintar();
  }
  function salirEdicion() {
    if (!editando) return;
    editando = null;
    if (respaldoEd) {
      Object.keys(lienzos).forEach(k => delete lienzos[k]); Object.assign(lienzos, respaldoEd.lienzos);
      Object.keys(vistasEd).forEach(k => delete vistasEd[k]); Object.assign(vistasEd, respaldoEd.vistas);
      incluidas.clear(); respaldoEd.incluidas.forEach(k => incluidas.add(k));
      modo = respaldoEd.modo; tipoEd = respaldoEd.tipoEd; vistaEd = respaldoEd.vistaEd; respaldoEd = null;
    }
  }
  const guardarBorrador = () => { if (editando) return; try { localStorage.setItem(kBorr(tipoEd), lienzos[tipoEd]); localStorage.setItem(kVis(tipoEd), JSON.stringify(vistasEd[tipoEd] || {})); } catch (e) {} };
  const etiqueta = (tipo, t) => tipo === 'conjunto' ? '<span class="tdTipo" style="background:#ffd84a">' + escT(emojisDe(t || { tipo, piezas: {} })) + ' Conjunto</span>'
    : '<span class="tdTipo">' + TT(tipo).emoji + ' ' + escT(TT(tipo).nombre) + '</span>';

  async function abrir(t) {
    if (!window.LOGROS) return;
    if (esProfe()) return abrirRevision();
    tab = t || tab; confirmar = '';
    LOGROS.abrirMG({ titulo: '👗 TIENDA DE DISEÑO', juego: { salir() { abierto = false; salirEdicion(); } } });
    abierto = true;                                      // después de abrirMG: si ya había un panel abierto, al cerrarlo se marca «cerrado»
    body = $('mgBody');
    body.innerHTML = '<div class="mgCard"><p>Abriendo la tienda… 👗</p></div>';
    snd('coin');
    await cargar(true);
    if (!abierto) return;
    pintar();
  }
  function pintar() {
    if (!abierto || !body) return;
    if (!E) { body.innerHTML = '<div class="mgCard"><p>No pude abrir la tienda. Revisa tu conexión e inténtalo de nuevo.</p></div>'; return; }
    const top = body.scrollTop;
    body.innerHTML =
      '<div class="tdTabs">' +
        [['crear', '🎨 Crear'], ['tienda', '🛍️ Tienda (' + E.tienda.filter(t => !t.mio).length + ')'], ['mios', '👕 Mis diseños']].map(([k, n]) =>
          '<button class="mgBtn' + (tab === k ? ' sel' : '') + '" data-tab="' + k + '">' + n + '</button>').join('') +
      '</div><div style="margin-bottom:8px"><span class="tdBal">💰 ' + fmtC((E.diamantes || 0) * 100 + (E.cristales || 0)) + '</span>' + (CFG.iva ? ' <small style="color:#cdbcff">(100 🔹 cristales = 1 💎)</small>' : '') + '</div>' +
      '<div id="tdCont"></div>';
    body.querySelectorAll('[data-tab]').forEach(b => { b.onclick = () => { tab = b.dataset.tab; confirmar = ''; pintar(); }; });
    const cont = $('tdCont');
    if (tab === 'crear') pintarEditor(cont);
    else if (tab === 'tienda') pintarTienda(cont);
    else pintarMios(cont);
    body.scrollTop = top;
    mostrarAviso();
  }

  // ---------- 🎨 Editor de píxeles (se pinta sobre el avatar) ----------
  function pintarEditor(cont) {
    const t = TT(tipoEd), lz = lienzoDe(tipoEd);
    if (vistaEd === 'up' && SIN_ESP[tipoEd]) vistaEd = 'down';
    const VE = vistasDeEd(tipoEd), propia = vistaEd !== 'down' && !!VE[vistaEd];
    const G = () => gridDe(tipoEd, vistaEd);                                         // dibujo de la vista que se está pintando
    const S = g => { if (vistaEd === 'down') lienzos[tipoEd] = g; else VE[vistaEd] = g; };
    const pend = (E.mios || []).filter(x => x.estado === 'pendiente').length, maxP = CFG.maxPendientes || 5;
    // ventana visible del avatar: la zona de la pieza con un poco de contexto alrededor (el avatar va de y -12 a 31)
    const vx0 = Math.max(0, t.x0 - 2), vx1 = Math.min(32, t.x0 + t.W + 2), vy0 = Math.max(-12, t.y0 - 3), vy1 = Math.min(32, t.y0 + t.H + 3);
    const vw = vx1 - vx0, vh = vy1 - vy0, CS = Math.max(8, Math.min(18, Math.floor(330 / vw), Math.floor(340 / vh)));
    const modelos = MODELOS[tipoEd] || [];
    const junto = modo === 'junto', J = juntas();
    const pMax = junto ? (CFG.precioMaxConjunto || 10) : CFG.precioMax;
    const ED = editando;
    cont.innerHTML =
      (ED ? '<div class="mgCard tdEditando"><h4>✏️ Editando ' + escT(emojisDe({ tipo: ED.tipo, piezas: Object.fromEntries(J.map(k => [k, 1])) })) + ' «' + escT(ED.nombre) + '»</h4><p>' +
          (ED.estado === 'aprobado' || ED.estado === 'retirado' ? 'Cuando envíes los cambios, <b>un profesor los revisará</b>. Mientras tanto se sigue vendiendo la versión aprobada, y cuando los apruebe, todos los que lo tienen verán la versión nueva.'
            : ED.estado === 'rechazado' ? 'Arregla lo que dijo el profesor y vuelve a enviarlo: quedará esperando revisión otra vez.' : 'Todavía no se revisa: tus cambios reemplazan lo que enviaste.') +
          ' El precio se cambia en <b>👕 Mis diseños</b>.</p><button class="mgBtn warn" id="tdSalirEd">✖ Cancelar edición</button></div>'
      : '<div class="mgCard"><h4>🎨 ¿Qué quieres diseñar?</h4><p>Elige la pieza, parte de un modelo y píntala a tu manera. Un <b>profesor la revisará</b>: si respeta a todos ' +
        '(sin burlas ni nada inapropiado) saldrá a la venta. <b>Cada diamante que paguen es para ti</b> 💎, y tú también podrás usarla gratis.</p></div>') +
      (ED ? '' : '<div class="tdModo"><b>¿Cómo lo quieres subir?</b><button class="mgBtn' + (junto ? '' : ' sel') + '" data-modo="separado">📦 Por separado<small>cada pieza se vende sola</small></button>' +
        '<button class="mgBtn' + (junto ? ' sel' : '') + '" data-modo="junto">🎁 Todo junto<small>un conjunto con varias piezas</small></button></div>') +
      '<div class="tdTipos">' + ORDEN.filter(k => !(ED && ED.tipo !== 'conjunto' && k !== ED.tipo)).map(k => '<button class="mgBtn' + (k === tipoEd ? ' sel' : '') + '" data-tipo="' + k + '">' + (junto && incluidas.has(k) ? '✅ ' : '') + TT(k).emoji + ' ' + escT(TT(k).nombre) + '</button>').join('') + '</div>' +
      (junto ? '<div class="tdIncl"><label><input type="checkbox" id="tdInc"' + (incluidas.has(tipoEd) ? ' checked' : '') + '> Incluir ' + t.emoji + ' ' + escT(t.nombre.toLowerCase()) + ' en el conjunto</label>' +
        '<span>🎁 Tu conjunto: ' + (J.length ? J.map(k => TT(k).emoji + ' ' + escT(TT(k).nombre)).join(' + ') : 'todavía sin piezas') + (J.length < 2 ? ' · <b>elige al menos 2 piezas</b>' : '') + '</span></div>' : '') +
      '<div class="tdVistas"><b>Vista:</b>' + VISTAS_ED.filter(([k]) => !(k === 'up' && SIN_ESP[tipoEd])).map(([k, n]) =>
          '<button class="mgBtn' + (vistaEd === k ? ' sel' : '') + '" data-vista="' + k + '">' + n + (k !== 'down' && VE[k] ? ' ✏️' : '') + '</button>').join('') +
        (vistaEd === 'down' ? '<small>Pinta el frente. Con los otros botones dibujas la espalda y los lados (si no, se usa el frente).</small>'
          : propia ? '<button class="mgBtn warn" id="tdIgual">' + (vistaEd === 'up' && ESP_VACIA[tipoEd] ? '🗑️ Quitar la espalda' : '↺ Igual que el frente') + '</button>'
          : vistaEd === 'up' && ESP_VACIA[tipoEd] ? '<small>De espaldas la máscara no se ve. Si pintas aquí (un casco, la parte de atrás de una cabeza de disfraz…), se verá cuando camines hacia arriba.</small>'
          : '<small>Por ahora se ve igual que el frente. Si pintas aquí, esta vista tendrá su propio dibujo.</small>') + '</div>' +
      (modelos.length ? '<div class="tdMods"><small style="color:#cdbcff;align-self:center">Modelos para partir:</small>' +
        modelos.map((m, i) => '<button class="mgBtn" data-mod="' + i + '">' + escT(m[0]) + '</button>').join('') + '</div>' : '') +
      '<div class="tdEd"><canvas class="lienzo" id="tdLz" width="' + vw * CS + '" height="' + vh * CS + '" style="width:' + vw * CS + 'px"></canvas>' +
      '<div class="tdSide">' +
        '<div class="tdPal">' + CFG.paleta.map((c, i) => '<button style="background:' + c + '" data-c="' + COLORES[i] + '" class="' + (color === COLORES[i] ? 'sel' : '') + '" title="Color"></button>').join('') + '</div>' +
        '<div class="tdTools">' +
          [['pintar', '✏️ Pintar'], ['rellenar', '🪣 Rellenar'], ['borrar', '🧽 Borrar']].map(([k, n]) => '<button class="mgBtn' + (herr === k ? ' sel' : '') + '" data-h="' + k + '">' + n + '</button>').join('') +
          '<button class="mgBtn' + (espejo ? ' sel' : '') + '" id="tdEsp" title="Pinta igual los dos lados">🪞 Espejo</button>' +
          '<button class="mgBtn warn" id="tdLim">🗑️ Limpiar</button>' +
        '</div>' +
        '<div class="tdPrev">' + VISTAS_ED.map(([k, n]) => '<div class="tdPvC' + (vistaEd === k ? ' on' : '') + '" data-vista="' + k + '"><canvas data-pv="' + k + '" width="96" height="104"></canvas><small>' + n.split(' ').slice(1).join(' ') + '</small></div>').join('') + '</div>' +
        '<small style="text-align:center;color:#cdbcff">' + (junto ? 'Así se verá el conjunto completo' : 'Así se verá') + ' (toca una vista para pintarla)</small>' +
        '<label for="tdNom" class="tdNomL">✏️ Nombre del diseño <b>(obligatorio)</b></label>' +
        '<div class="tdForm"><input id="tdNom" maxlength="24" placeholder="Escribe el nombre (ej: ' + escT(junto ? 'Pirata Espacial' : ({ traje: 'Rayo Azul', abajo: 'Falda Galaxia', sombrero: 'Vaquero Estelar', zapatos: 'Turbo Zapas', lentes: 'Visión Láser', mascara: 'Zorro Veloz', guantes: 'Puños de Fuego' }[tipoEd] || 'Mi diseño')) + ')" value="' + escT(ED ? ED.nombre : (sessionStorage.getItem('disenoNombre:' + (junto ? 'conjunto' : tipoEd)) || '')) + '">' +
          '<select id="tdPre"' + (ED ? ' style="display:none"' : '') + '>' + Array.from({ length: pMax - CFG.precioMin + 1 }, (_, i) => CFG.precioMin + i).map(n =>
            '<option value="' + n + '"' + (String(n) === (sessionStorage.getItem('disenoPrecio') || '2') ? ' selected' : '') + '>' + n + ' 💎</option>').join('') + '</select></div>' +
        (CFG.iva && !ED ? '<small id="tdIva" style="color:#9fe8ff"></small>' : '') +
        (ED ? '<button class="mgBtn go" id="tdEnv"' + (junto && J.length < 2 ? ' disabled' : '') + '>' + (ED.estado === 'pendiente' ? '💾 Guardar los cambios' : '📤 Enviar los cambios al profesor') + '</button>'
        : junto ? '<button class="mgBtn go" id="tdEnv"' + (pend >= maxP || J.length < 2 ? ' disabled' : '') + '>📤 Enviar el conjunto 🎁 (' + J.length + ' pieza' + (J.length === 1 ? '' : 's') + ') al profesor</button>'
               : '<button class="mgBtn go" id="tdEnv"' + (pend >= maxP ? ' disabled' : '') + '>📤 Enviar ' + t.emoji + ' ' + escT(t.nombre.toLowerCase()) + ' al profesor</button>') +
        (pend ? '<small style="color:#ffd84a">⏳ Tienes ' + pend + ' diseño' + (pend === 1 ? '' : 's') + ' esperando revisión (máximo ' + maxP + ').</small>' : '') +
        '<small style="color:#cdbcff">📏 Reglas: nada de burlas, groserías ni dibujos inapropiados, y no copies el diseño de otro compañero.</small>' +
      '</div></div>';
    const cv = $('tdLz'), g = cv.getContext('2d');
    const av = document.createElement('canvas'); av.width = 32; av.height = 44;   // el avatar a tamaño real (y -12 .. 31)
    const dibujar = () => {
      const L = G();
      const ag = av.getContext('2d'), old = ctx; ctx = ag;
      try { ag.clearRect(0, 0, 32, 44); drawPerson(0, 12, '#e74c3c', '#3b2412', vistaEd, false, Object.assign({ disenos: conjuntoVisto() }, tuPiel())); } catch (e) {} finally { ctx = old; }
      g.imageSmoothingEnabled = false;
      g.fillStyle = '#e8d9b5'; g.fillRect(0, 0, cv.width, cv.height);
      g.drawImage(av, vx0, vy0 + 12, vw, vh, 0, 0, vw * CS, vh * CS);
      for (let y = 0; y < t.H; y++) for (let x = 0; x < t.W; x++) {
        const i = y * t.W + x; if (t.mask[i] !== '1') continue;
        const X = (x + t.x0 - vx0) * CS, Y = (y + t.y0 - vy0) * CS;
        if (X < 0 || Y < 0 || X >= cv.width || Y >= cv.height) continue;
        if (L[i] === '.') { g.fillStyle = (x + y) % 2 ? 'rgba(255,255,255,.38)' : 'rgba(170,160,220,.38)'; g.fillRect(X, Y, CS, CS); }
        g.strokeStyle = 'rgba(40,20,90,.18)'; g.strokeRect(X + .5, Y + .5, CS - 1, CS - 1);
      }
      const D = conjuntoVisto();
      cont.querySelectorAll('canvas[data-pv]').forEach(c => vistaAvatar(c, D, c.dataset.pv, 2));
    };
    // en modo «todo junto» se ven también las otras piezas incluidas (así se arma el conjunto completo)
    function conjuntoVisto() { const D = {}; if (junto) J.forEach(k => { D[k] = piezaEd(k); }); D[tipoEd] = piezaEd(tipoEd); return D; }
    const set = (i, c) => { if (i >= 0 && t.mask[i] === '1') { const g0 = G(); S(g0.slice(0, i) + c + g0.slice(i + 1)); } };
    const espejoDe = i => { const y = Math.floor(i / t.W), x = i % t.W; return y * t.W + (t.W - 1 - x); };   // las zonas son simétricas
    function rellenar(i0, c) {
      const viejo = G()[i0]; if (viejo === c) return;
      const pila = [i0], vis = new Set();
      while (pila.length) {
        const i = pila.pop(); if (vis.has(i)) continue; vis.add(i);
        if (t.mask[i] !== '1' || G()[i] !== viejo) continue;
        set(i, c);
        const x = i % t.W;
        if (x > 0) pila.push(i - 1); if (x < t.W - 1) pila.push(i + 1);
        if (i >= t.W) pila.push(i - t.W); if (i + t.W < t.W * t.H) pila.push(i + t.W);
      }
    }
    const celda = e => {
      const r = cv.getBoundingClientRect();
      const ax = vx0 + Math.floor((e.clientX - r.left) * cv.width / r.width / CS), ay = vy0 + Math.floor((e.clientY - r.top) * cv.height / r.height / CS);
      const x = ax - t.x0, y = ay - t.y0;
      return x >= 0 && x < t.W && y >= 0 && y < t.H ? y * t.W + x : -1;
    };
    const incluir = () => { if (junto && !incluidas.has(tipoEd)) { incluidas.add(tipoEd); guardarIncluidas(); pintarLuego = true; } };
    let pintarLuego = false;
    const aplicar = i => {
      if (i < 0 || t.mask[i] !== '1') return;
      incluir();
      if (vistaEd !== 'down' && !VE[vistaEd]) { VE[vistaEd] = gridDe(tipoEd, vistaEd); pintarLuego = true; }   // 1.ª vez en esta vista: parte desde el frente (la espalda de la máscara, en blanco)
      const c = herr === 'borrar' ? '.' : color;
      if (herr === 'rellenar') { rellenar(i, c); if (espejo) rellenar(espejoDe(i), c); }
      else { set(i, c); if (espejo) set(espejoDe(i), c); }
      dibujar();
    };
    let pintando = false;
    cv.onpointerdown = e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} pintando = herr !== 'rellenar'; aplicar(celda(e)); };
    cv.onpointermove = e => { if (pintando) aplicar(celda(e)); };
    cv.onpointerup = cv.onpointercancel = () => { if (pintando || herr === 'rellenar') guardarBorrador(); pintando = false; if (pintarLuego) { pintarLuego = false; pintar(); } };
    cont.querySelectorAll('[data-modo]').forEach(b => { b.onclick = () => { modo = b.dataset.modo; try { sessionStorage.setItem('disenoModo', modo); } catch (e) {} pintar(); }; });
    const inc = $('tdInc'); if (inc) inc.onchange = () => { if (inc.checked) incluidas.add(tipoEd); else incluidas.delete(tipoEd); guardarIncluidas(); pintar(); };
    cont.querySelectorAll('[data-tipo]').forEach(b => { b.onclick = () => { tipoEd = b.dataset.tipo; pintar(); }; });
    cont.querySelectorAll('[data-vista]').forEach(b => { b.onclick = () => { vistaEd = b.dataset.vista; pintar(); }; });
    const igual = $('tdIgual'); if (igual) igual.onclick = () => { delete VE[vistaEd]; guardarBorrador(); pintar(); };
    cont.querySelectorAll('[data-mod]').forEach(b => { b.onclick = () => { lienzos[tipoEd] = desdeModelo(tipoEd, modelos[+b.dataset.mod][1]); vistasEd[tipoEd] = {}; vistaEd = 'down'; if (junto) { incluidas.add(tipoEd); guardarIncluidas(); } guardarBorrador(); pintar(); }; });   // un modelo nuevo vale para todas las vistas
    cont.querySelectorAll('[data-c]').forEach(b => { b.onclick = () => { color = b.dataset.c; if (herr === 'borrar') herr = 'pintar'; pintar(); }; });
    cont.querySelectorAll('[data-h]').forEach(b => { b.onclick = () => { herr = b.dataset.h; pintar(); }; });
    $('tdEsp').onclick = () => { espejo = !espejo; pintar(); };
    $('tdLim').onclick = () => { S(desdeModelo(tipoEd, () => null)); guardarBorrador(); pintar(); };
    const nom = $('tdNom'), pre = $('tdPre');
    nom.onkeydown = e => e.stopPropagation();
    const env = $('tdEnv'), bloqueado = env.disabled;
    // el botón verde siempre se ve (antes se apagaba sin nombre y los jugadores nuevos no lo encontraban): si falta el nombre, se avisa abajo y al tocarlo
    const avisoNom = document.createElement('small'); avisoNom.id = 'tdFaltaNom'; avisoNom.style.cssText = 'color:#ffd84a;text-align:center;font-weight:bold';
    env.after(avisoNom);
    const revisarNombre = () => { const falta = nom.value.trim().length < 3; nom.classList.toggle('falta', falta); env.disabled = bloqueado; env.title = falta ? 'Primero escribe el nombre del diseño' : '';
      avisoNom.textContent = falta && !bloqueado ? '✏️ Para enviarlo, escribe arriba el nombre de tu diseño (mínimo 3 letras).' : ''; };
    nom.oninput = () => { if (!ED) sessionStorage.setItem('disenoNombre:' + (junto ? 'conjunto' : tipoEd), nom.value); revisarNombre(); };
    const salirEd = $('tdSalirEd'); if (salirEd) salirEd.onclick = () => { salirEdicion(); pintar(); };
    revisarNombre();
    // 🧾 IVA: cuánto recibe el vendedor por cada venta
    const ivaTxt = () => { const el = $('tdIva'); if (!el) return; const pr = Number(pre.value); el.textContent = '🧾 El IVA (' + CFG.iva + ' %) va incluido en el precio: por cada venta ' + fmtC(pr * 100 - netoDe(pr)) + ' van a la Caja de Impuestos y tú recibes ' + fmtC(netoDe(pr)) + '.'; };
    pre.onchange = () => { sessionStorage.setItem('disenoPrecio', pre.value); ivaTxt(); };
    ivaTxt();
    $('tdEnv').onclick = async () => {
      const btn = $('tdEnv'); btn.disabled = true;
      try {
        if (nom.value.trim().length < 3) { avisar('✏️ Escribe el nombre de tu diseño (mínimo 3 letras).', true); nom.focus(); nom.scrollIntoView({ block: 'center', behavior: 'smooth' }); btn.disabled = false; return; }
        if (ED) {                                         // ✏️ guardar o enviar los cambios
          const piezas = junto ? Object.fromEntries(J.map(k => [k, lienzoDe(k)])) : null;
          const d = await post('/api/disenos/editar', { userId: uid(), id: ED.id, nombre: nom.value, piezas, grid: junto ? '' : lienzos[tipoEd],
            vistas: Object.fromEntries((junto ? J : [tipoEd]).map(k => [k, vistasParaEnviar(k)])) });
          avisar(d.message); snd('mission');
          salirEdicion(); await cargar(); tab = 'mios'; pintar();
          return;
        }
        const cuerpo = junto ? { tipo: 'conjunto', piezas: Object.fromEntries(J.map(k => [k, lienzoDe(k)])), vistas: Object.fromEntries(J.map(k => [k, vistasParaEnviar(k)])) }
                             : { tipo: tipoEd, grid: lienzos[tipoEd], vistas: { [tipoEd]: vistasParaEnviar(tipoEd) } };
        const d = await post('/api/disenos/crear', Object.assign({ userId: uid(), nombre: nom.value, precio: Number(pre.value) }, cuerpo));
        avisar(d.message); snd('mission');
        sessionStorage.removeItem('disenoNombre:' + (junto ? 'conjunto' : tipoEd));
        (junto ? J : [tipoEd]).forEach(k => { lienzos[k] = desdeModelo(k, MODELOS[k][0][1]); vistasEd[k] = {}; try { localStorage.setItem(kBorr(k), lienzos[k]); localStorage.removeItem(kVis(k)); } catch (e) {} });
        vistaEd = 'down';
        await cargar(); tab = 'mios'; pintar();
      } catch (e) { avisar('⚠️ ' + e.message, true); btn.disabled = false; }
    };
    dibujar();
  }

  // ---------- 🛍️ Tienda ----------
  function tarjeta(t, extra, clase) {
    return '<div class="tdCard ' + (clase || '') + '"><canvas width="96" height="104" data-p="' + escT(JSON.stringify(piezasDe(t))) + '"></canvas>' +
      etiqueta(t.tipo || 'traje', t) + '<b>' + escT(t.nombre) + '</b>' + extra + '</div>';
  }
  function dibujarTarjetas(cont, big) {
    cont.querySelectorAll('canvas[data-p]').forEach(c => {
      if (big) { c.width = 144; c.height = 156; c.classList.add('big'); }
      let D = {}; try { D = JSON.parse(c.dataset.p); } catch (e) {}
      vistaAvatar(c, D, 'down', big ? 3 : 2);
    });
  }
  function filtros(lista) {
    const hay = [...ORDEN, 'conjunto'].filter(k => lista.some(t => (t.tipo || 'traje') === k));
    if (hay.length < 2) return '';
    return '<div class="tdTipos"><button class="mgBtn' + (filtro ? '' : ' sel') + '" data-f="">Todo</button>' +
      hay.map(k => '<button class="mgBtn' + (filtro === k ? ' sel' : '') + '" data-f="' + k + '">' + (k === 'conjunto' ? '🎁 Conjuntos' : TT(k).emoji + ' ' + escT(TT(k).nombre)) + '</button>').join('') + '</div>';
  }
  function pintarTienda(cont) {
    const todos = E.tienda.filter(t => !t.mio), lista = todos.filter(t => !filtro || (t.tipo || 'traje') === filtro);
    cont.innerHTML = '<div class="mgCard"><h4>🛍️ Diseños de tus compañeros</h4><p>Trajes, pantalones, faldas, sombreros, zapatos, lentes, máscaras y guantes, todos aprobados por un profesor. ' +
      'Se pagan <b>solo con diamantes 💎</b> y el creador recibe todo lo que pagas. Puedes combinar piezas: ¡un sombrero de uno con los zapatos de otro!</p></div>' +
      filtros(todos) +
      (lista.length ? '<div class="tdGrid">' + lista.map(t => {
        const btn = t.comprado ? '<button class="mgBtn" disabled>✅ Ya lo tienes</button>'
          : confirmar === t.id ? '<button class="mgBtn go" data-buy="' + t.id + '">¿Seguro? Pagar ' + t.precio + ' 💎</button>'
          : '<button class="mgBtn" data-buy="' + t.id + '">Comprar · ' + t.precio + ' 💎</button>';
        return tarjeta(t, '<small>por ' + escT(t.autor) + (t.ventas ? ' · 🔥 ' + t.ventas + ' vendido' + (t.ventas === 1 ? '' : 's') : '') + '</small>' + btn);
      }).join('') + '</div>' : '<div class="mgCard"><p>Todavía no hay diseños a la venta. ¡Sé el primero en crear uno en la pestaña 🎨 Crear!</p></div>');
    dibujarTarjetas(cont);
    cont.querySelectorAll('[data-f]').forEach(b => { b.onclick = () => { filtro = b.dataset.f; pintar(); }; });
    cont.querySelectorAll('[data-buy]').forEach(b => {
      b.onclick = async () => {
        const id = b.dataset.buy;
        if (confirmar !== id) { confirmar = id; pintar(); return; }
        b.disabled = true;
        try { const d = await post('/api/disenos/comprar', { userId: uid(), id }); avisar(d.message); snd('diamond'); confirmar = ''; await cargar(); pintar(); }
        catch (e) { avisar('⚠️ ' + e.message, true); confirmar = ''; pintar(); }
      };
    });
  }

  // ---------- 👕 Mis diseños ----------
  const ESTADO = { pendiente: '⏳ Esperando revisión', aprobado: '✅ A la venta', rechazado: '❌ No aprobado', retirado: '📦 Fuera de la venta' };
  function pintarMios(cont) {
    const eq = me.skinsEquipped || {};
    const usar = t => Object.keys(eq).some(k => eq[k] === t.id) ? '<button class="mgBtn warn" data-off="' + t.id + '">Sacármelo</button>' : '<button class="mgBtn go" data-on="' + t.id + '">✨ Ponérmelo</button>';
    const mios = E.mios || [], comp = E.comprados || [];
    cont.innerHTML =
      '<div class="mgCard"><h4>🎨 Lo que diseñaste</h4>' + (mios.length ? '' : '<p>Aún no diseñas nada. ¡Ve a 🎨 Crear!</p>') + '</div>' +
      (mios.length ? '<div class="tdGrid">' + mios.map(t => {
        let extra = '<span class="tdEst ' + t.estado + '">' + ESTADO[t.estado] + '</span><small>' + t.precio + ' 💎' +
          (t.ventas ? ' · vendido ' + t.ventas + ' ' + (t.ventas === 1 ? 'vez' : 'veces') + ' · ganaste ' + fmtC(t.ganadoC || 0) + (CFG.iva ? ' (después del IVA)' : '') : '') + '</small>';
        if (t.estado === 'rechazado' && t.motivo) extra += '<small style="color:#ffb3b3">Motivo: ' + escT(t.motivo) + '</small>';
        if (t.estado === 'pendiente') extra += '<small>Un profesor lo revisará pronto.</small>';
        if (t.cambio) extra += '<span class="tdEst pendiente">' + (t.cambio.soloPrecio ? '💎 Precio esperando revisión' : '✏️ Cambios esperando revisión') + '</span>' + (t.cambio.nombre !== t.nombre ? '<small>Nuevo nombre: «' + escT(t.cambio.nombre) + '»</small>' : '') +
          (t.cambio.precio != null ? '<small>💎 Precio pedido: ' + t.cambio.precio + ' 💎 (se sigue vendiendo a ' + t.precio + ' 💎 hasta que el profesor lo apruebe)</small>' : '') +
          '<button class="mgBtn warn" data-cancel="' + t.id + '">↩️ Cancelar los cambios</button>';
        extra += '<button class="mgBtn" data-edit="' + t.id + '">✏️ ' + (t.estado === 'rechazado' ? 'Arreglar y reenviar' : t.cambio ? 'Seguir editando' : 'Editar dibujo o nombre') + '</button>';
        if (t.estado !== 'rechazado') {
          const max = t.tipo === 'conjunto' ? (CFG.precioMaxConjunto || 10) : CFG.precioMax;
          extra += '<div class="tdPrecio"><select data-prsel="' + t.id + '">' + Array.from({ length: max - CFG.precioMin + 1 }, (_, i) => CFG.precioMin + i).map(n => '<option value="' + n + '"' + (n === t.precio ? ' selected' : '') + '>' + n + ' 💎</option>').join('') +
            '</select><button class="mgBtn" data-pr="' + t.id + '">💎 Cambiar precio</button></div>';
        }
        if (t.estado === 'aprobado' || t.estado === 'retirado') extra += usar(t);
        if (t.estado === 'aprobado') extra += '<button class="mgBtn" data-ret="' + t.id + '">📦 Sacar de la venta</button>';
        if (t.estado === 'retirado') extra += '<button class="mgBtn" data-ret="' + t.id + '">🛍️ Volver a vender</button>';
        if (t.estado === 'pendiente' || t.estado === 'rechazado' || (t.estado === 'retirado' && !t.ventas)) extra += '<button class="mgBtn warn" data-del="' + t.id + '">🗑️ Borrar</button>';
        return tarjeta(t, extra, 'mio');
      }).join('') + '</div>' : '') +
      '<div class="mgCard" style="margin-top:8px"><h4>🛍️ Lo que compraste</h4>' + (comp.length ? '' : '<p>Todavía no compras nada.</p>') + '</div>' +
      (comp.length ? '<div class="tdGrid">' + comp.map(t => tarjeta(t, '<small>por ' + escT(t.autor) + '</small>' + usar(t))).join('') + '</div>' : '');
    dibujarTarjetas(cont);
    const accion = async (url, data) => {
      try { const d = await post(url, Object.assign({ userId: uid() }, data)); avisar(d.message); await cargar(); pintar(); }
      catch (e) { avisar('⚠️ ' + e.message, true); }
    };
    cont.querySelectorAll('[data-on]').forEach(b => { b.onclick = () => accion('/api/disenos/equipar', { id: b.dataset.on, on: true }); });
    cont.querySelectorAll('[data-off]').forEach(b => { b.onclick = () => accion('/api/disenos/equipar', { on: false, id: b.dataset.off }); });
    cont.querySelectorAll('[data-ret]').forEach(b => { b.onclick = () => accion('/api/disenos/retirar', { id: b.dataset.ret }); });
    cont.querySelectorAll('[data-edit]').forEach(b => { b.onclick = () => { const t = mios.find(x => x.id === b.dataset.edit); if (t) entrarEdicion(t); }; });
    cont.querySelectorAll('[data-cancel]').forEach(b => { b.onclick = () => accion('/api/disenos/cancelar-cambio', { id: b.dataset.cancel }); });
    cont.querySelectorAll('[data-pr]').forEach(b => { b.onclick = () => { const sel = cont.querySelector('[data-prsel="' + b.dataset.pr + '"]'); accion('/api/disenos/precio', { id: b.dataset.pr, precio: Number(sel.value) }); }; });
    cont.querySelectorAll('[data-del]').forEach(b => {
      b.onclick = () => {
        if (b.dataset.ok) return accion('/api/disenos/retirar', { id: b.dataset.del, borrar: true });
        b.dataset.ok = '1'; b.textContent = '¿Seguro? Toca otra vez';
      };
    });
  }

  // ---------------------------------------------------------------------------------------------
  //  PANEL DEL PROFESOR: revisar los diseños
  // ---------------------------------------------------------------------------------------------
  let R = null;
  async function abrirRevision() {
    LOGROS.abrirMG({ titulo: '👩‍🏫 REVISIÓN DE DISEÑOS', juego: { salir() { abierto = false; } } });
    abierto = true;
    body = $('mgBody');
    body.innerHTML = '<div class="mgCard"><p>Cargando los diseños… 👗</p></div>';
    await cargarRevision();
    pintarRevision();
  }
  async function cargarRevision() {
    try {
      const r = await fetch('/api/disenos/revision', { cache: 'no-store', headers: tHeaders() });
      const d = await r.json().catch(() => ({}));
      R = r.ok ? d : { error: d.error || 'No se pudo cargar.' };
      if (r.ok) absorber({ config: d.config });
    } catch (e) { R = { error: 'No se pudo conectar.' }; }
  }
  function pintarRevision() {
    if (!abierto || !body) return;
    if (!R || R.error) { body.innerHTML = '<div class="mgCard"><p>⚠️ ' + escT((R && R.error) || 'Error') + '</p></div>'; return; }
    const fecha = t => t ? new Date(t).toLocaleString('es-CL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
    const opciones = '<option value="">— Motivo —</option>' + Object.keys(R.motivos).map(k => '<option value="' + k + '">' + escT(R.motivos[k]) + '</option>').join('') + '<option value="otro">Otro (escribir)…</option>';
    const rev = (t, accion) => '<div class="tdRev">' +
      (accion === 'pend' ? '<button class="mgBtn go" data-ap="' + t.id + '">✅ Aprobar</button>' : '') +
      '<select data-mot>' + opciones + '</select><input data-txt maxlength="140" placeholder="Escribe el motivo" style="display:none">' +
      '<button class="mgBtn warn" data-' + (accion === 'pend' ? 'rech' : 'quit') + '="' + t.id + '">' + (accion === 'pend' ? '❌ Rechazar' : '🚫 Quitar de la tienda') + '</button></div>';
    body.innerHTML =
      '<div class="mgCard"><h4>👩‍🏫 Revisión de la Tienda de Diseño</h4><p>Los estudiantes diseñan trajes, pantalones, faldas, sombreros, zapatos, lentes, máscaras y guantes, y los venden con diamantes 💎. ' +
        'Apruébalos si respetan a todos. Si tienen burlas, algo inapropiado o un nombre ofensivo, recházalos con un motivo: el estudiante lo verá y podrá crear otro.</p></div>' +
      '<div class="mgCard"><h4>⏳ Esperando revisión (' + R.pendientes.length + ')</h4>' + (R.pendientes.length ? '' : '<p>No hay diseños pendientes. 🎉</p>') + '</div>' +
      (R.pendientes.length ? '<div class="tdGrid" id="tdPend">' + R.pendientes.map(t => tarjeta(t, '<small>por <b style="font-size:12px">' + escT(t.autor) + '</b> · ' + t.precio + ' 💎<br>' + fecha(t.creado) + '</small>' + rev(t, 'pend'))).join('') + '</div>' : '') +
      ((R.cambios || []).length ? '<div class="mgCard" style="margin-top:8px;border-color:#ffd84a"><h4>✏️ Cambios para revisar (' + R.cambios.length + ')</h4><p>Estos diseños ya están a la venta y su creador les hizo cambios. Mientras no los apruebes, se sigue usando la versión anterior.</p></div>' +
        '<div class="tdGrid">' + R.cambios.map(t => '<div class="tdCard" style="border-color:#ffd84a"><div class="tdAD"><div><canvas data-pc="' + escT(JSON.stringify(piezasDe(t))) + '" width="96" height="104"></canvas><small>Antes</small></div>' +
          '<div><canvas data-pc="' + escT(JSON.stringify(piezasDe(t.cambio))) + '" width="96" height="104"></canvas><small>Después</small></div></div>' + etiqueta(t.tipo, t) +
          '<b>' + escT(t.nombre) + (t.cambio.nombre !== t.nombre ? ' → ' + escT(t.cambio.nombre) : '') + '</b><small>por ' + escT(t.autor) + ' · ' + fecha(t.cambio.at) + '</small>' +
          (t.cambio.precio != null ? '<small style="color:#ffd84a;font-weight:bold">💎 Cambio de precio: ' + t.precio + ' → ' + t.cambio.precio + ' 💎</small>' : '') + (t.cambio.soloPrecio ? '<small>(el dibujo no cambia)</small>' : '') +
          '<div class="tdRev"><button class="mgBtn go" data-apc="' + t.id + '">✅ Aprobar los cambios</button><select data-mot>' + opciones + '</select><input data-txt maxlength="140" placeholder="Escribe el motivo" style="display:none">' +
          '<button class="mgBtn warn" data-rechc="' + t.id + '">❌ Rechazar los cambios</button></div></div>').join('') + '</div>' : '') +
      '<div class="mgCard" style="margin-top:8px"><h4>🛍️ A la venta (' + R.enVenta.length + ')</h4><p>Si algo se te pasó, puedes quitarlo de la tienda: nadie podrá seguir usándolo.</p></div>' +
      (R.enVenta.length ? '<div class="tdGrid">' + R.enVenta.map(t => tarjeta(t, '<small>por ' + escT(t.autor) + ' · ' + t.precio + ' 💎 · ' + t.ventas + ' venta' + (t.ventas === 1 ? '' : 's') + (t.estado === 'retirado' ? ' · 📦 el creador lo sacó de la venta' : '') + '</small>' + rev(t, 'venta'))).join('') + '</div>' : '') +
      (R.rechazados.length ? '<div class="mgCard" style="margin-top:8px"><h4>❌ Rechazados recientemente</h4><p>' +
        R.rechazados.map(t => emojisDe(t) + ' «' + escT(t.nombre) + '» de ' + escT(t.autor) + ' — ' + escT(t.motivo)).join('<br>') + '</p></div>' : '');
    dibujarTarjetas(body, true);                         // más grandes, para revisarlos bien
    body.querySelectorAll('canvas[data-pc]').forEach(c => { let D = {}; try { D = JSON.parse(c.dataset.pc); } catch (e) {} vistaAvatar(c, D, 'down', 2); });   // antes / después
    body.querySelectorAll('[data-mot]').forEach(s => { s.onchange = () => { s.nextElementSibling.style.display = s.value === 'otro' ? '' : 'none'; }; });
    body.querySelectorAll('[data-txt]').forEach(i => { i.onkeydown = e => e.stopPropagation(); });
    const enviar = async (id, accion, caja) => {
      const sel = caja && caja.querySelector('[data-mot]'), txt = caja && caja.querySelector('[data-txt]');
      const data = { id, accion };
      if (accion !== 'aprobar' && accion !== 'aprobarCambio') {
        if (!sel.value || (sel.value === 'otro' && !txt.value.trim())) { avisar('⚠️ Elige el motivo para que el estudiante sepa qué mejorar.', true); return; }
        if (sel.value === 'otro') data.motivoTexto = txt.value; else data.motivo = sel.value;
      }
      try { const d = await post('/api/disenos/revisar', data, true); avisar(d.message); snd(/^aprobar/.test(accion) ? 'correct' : 'coin'); await cargarRevision(); pintarRevision(); }
      catch (e) { avisar('⚠️ ' + e.message, true); }
    };
    body.querySelectorAll('[data-ap]').forEach(b => { b.onclick = () => enviar(b.dataset.ap, 'aprobar'); });
    body.querySelectorAll('[data-apc]').forEach(b => { b.onclick = () => enviar(b.dataset.apc, 'aprobarCambio'); });
    body.querySelectorAll('[data-rechc]').forEach(b => { b.onclick = () => enviar(b.dataset.rechc, 'rechazarCambio', b.closest('.tdRev')); });
    body.querySelectorAll('[data-rech]').forEach(b => { b.onclick = () => enviar(b.dataset.rech, 'rechazar', b.closest('.tdRev')); });
    body.querySelectorAll('[data-quit]').forEach(b => { b.onclick = () => enviar(b.dataset.quit, 'quitar', b.closest('.tdRev')); });

    mostrarAviso();
  }
  // aviso a los profesores cuando hay diseños esperando
  async function avisoProfe() {
    if (!esProfe()) return;
    try {
      const r = await fetch('/api/disenos/pendientes', { cache: 'no-store', headers: tHeaders() });
      const d = await r.json();
      if (d.pendientes > 0) toast('👗 Hay ' + d.pendientes + ' diseño' + (d.pendientes === 1 ? '' : 's') + ' de estudiantes esperando tu revisión en la Tienda de Diseño (pasillo de talleres).');
    } catch (e) {}
  }

  // ---------------------------------------------------------------------------------------------
  //  LA SALA
  // ---------------------------------------------------------------------------------------------
  // # pared · E puerta · R percheros (tienda) · M mesas de diseño · P plantas
  MAPS[ROOM] = {
    rows: [   // 23 × 11: todo corrido 4 casillas al centro
      '###########E###########',
      '#P.M.P...........P.M.P#',
      '#.....................#',
      '#R....RRR.....RRR....R#',
      '#R...................R#',
      '#.....................#',
      '#6...................6#',
      '#6....MMM.....MMM....6#',
      '#.....................#',
      '#PMM.P...........P.MMP#',
      '#######################'
    ],
    fl: ['#fbeee6', '#f5e1d5'], wall: '#a93226', trim: '#7b241c',
    hint: '👗 Tienda de Diseño · MESAS (abajo): diseña trajes, pantalones, faldas, sombreros, zapatos, lentes, máscaras y guantes · PERCHEROS (arriba): compra con 💎 · un profesor aprueba cada diseño · salida arriba',
    warps: { '11,0': ['pasillo_talleres', 34, 8, 'up'] },
    npcs: [
      { name: 'Valentina (diseñadora)', body: '#c0392b', hair: '#2d1b0e', x: 11, y: 5, dir: 'down', roam: 1, lines: [], script: () => ({ lines: esProfe() ? [
        '¡Hola, profe! 👩‍🏫 Aquí los estudiantes diseñan su propia ropa y accesorios, y los venden con diamantes.',
        'Nada sale a la venta sin que un profesor lo apruebe. Acérquese a una mesa o a un perchero y pulse ESPACIO para revisarlos. ✅'
      ] : [
        '¡Bienvenido a la Tienda de Diseño! 👗 Aquí tú eres el diseñador.',
        'En las MESAS de abajo puedes crear trajes 👕, pantalones y faldas 👖, sombreros 🎩, zapatos 👟, lentes 🕶️, máscaras 🎭 y guantes 🧤.',
        'Para los sombreros hay modelos para partir: gorra, copa, vaquero, gorro de lana, boina y chef. ¡Después los pintas a tu manera!',
        'Le pones precio (de 1 a 5 diamantes 💎) y lo revisa un profesor. Si respeta a todos, sale a la venta en los PERCHEROS de arriba.',
        'Cada diamante que paguen… ¡es para ti! 💰 Y cuando lo aprueben, tú también puedes usarlo gratis. ✨'
      ] }) }
    ]
  };

  // ---------- Dibujo ----------
  function perchero(X, Y, k) {                           // barra con ropa colgada (colores de diseños reales a la venta)
    const cols = ((E && E.tienda) || []).map(t => { const cs = (t.grid || Object.values(t.piezas || {})[0] || '').match(/[0-9a-f]/g) || []; const c = cs[(k * 7) % Math.max(1, cs.length)] || '4'; return CFG.paleta[COLORES.indexOf(c)]; });
    const def = ['#e74c3c', '#2155a5', '#f1c40f', '#2ecc71', '#8e44ad', '#ff6fb5'];
    rect(X, Y + 4, T, 3, '#7f8c8d'); rect(X + (k % 3 === 0 ? 2 : 0), Y + 4, 2, T - 6, '#566573');
    for (let i = 0; i < 2; i++) {
      const c = cols.length ? cols[(k * 2 + i) % cols.length] : def[(k * 2 + i) % def.length], x = X + 4 + i * 14;
      rect(x + 4, Y + 6, 2, 3, '#566573'); rect(x, Y + 9, 10, 4, c); rect(x - 2, Y + 9, 3, 6, c); rect(x + 9, Y + 9, 3, 6, c); rect(x + 1, Y + 12, 8, 10, c);
    }
    rect(X + 2, Y + T - 3, T - 4, 3, '#566573');
  }
  function mesa(X, Y, k) {                               // mesa de dibujo con papel y lápices
    rect(X, Y + 6, T, T - 10, '#d5a253'); rect(X, Y + 6, T, 4, '#e8c07d'); rect(X + 2, Y + T - 4, 4, 4, '#8b5a2b'); rect(X + T - 6, Y + T - 4, 4, 4, '#8b5a2b');
    rect(X + 5, Y + 9, 14, 10, '#fff');
    const c = ['#e74c3c', '#2155a5', '#2ecc71'][k % 3];
    if (k % 3 === 1) { rect(X + 7, Y + 14, 10, 2, c); rect(X + 9, Y + 10, 6, 4, c); }      // dibujo de un sombrero
    else { rect(X + 8, Y + 11, 8, 2, c); rect(X + 9, Y + 13, 6, 4, c); }                     // dibujo de una polera
    rect(X + 22, Y + 10, 2, 9, '#f1c40f'); rect(X + 25, Y + 11, 2, 8, '#e74c3c');
  }
  function letrero(texto, cx, cy, fondo) {
    ctx.save(); ctx.font = 'bold 9px Courier New'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const w = Math.ceil(ctx.measureText(texto).width) + 14;
    ctx.fillStyle = fondo || '#1d1440'; ctx.fillRect(cx - w / 2, cy - 8, w, 16);
    ctx.strokeStyle = '#f5c542'; ctx.lineWidth = 2; ctx.strokeRect(cx - w / 2 + 1, cy - 7, w - 2, 14);
    ctx.fillStyle = '#fff'; ctx.fillText(texto, cx, cy + 1); ctx.restore();
  }
  function sala() {
    const fl = MAPS[ROOM].fl;
    for (let y = 0; y < MAP.length; y++) for (let x = 0; x < MAP[0].length; x++) {
      const c = MAP[y][x]; if (c !== 'R' && c !== 'M') continue;
      const X = x * T, Y = y * T;
      rect(X, Y, T, T, (x + y) % 2 ? fl[0] : fl[1]);
      if (c === 'R') perchero(X, Y, x); else mesa(X, Y, x);
    }
    ctx.save(); ctx.translate(4 * T, 0);   // letreros en la medida antigua, corridos al centro de la sala de 23
    letrero('👗 TIENDA DE DISEÑO', 3.5 * T, 0.5 * T);
    letrero('💎 SOLO DIAMANTES', 11.5 * T, 0.5 * T);
    letrero('🛍️ TIENDA', 3.5 * T, 2.45 * T, '#7b241c'); letrero('🛍️ TIENDA', 11.5 * T, 2.45 * T, '#7b241c');
    letrero('🎨 DISEÑA', 3.5 * T, 8.55 * T, '#1e6b45'); letrero('🎨 DISEÑA', 11.5 * T, 8.55 * T, '#1e6b45');
    ctx.restore();
  }
  const _ll = dibujarLlaves;
  dibujarLlaves = function () {
    _ll.apply(this, arguments);
    try { if (cur === ROOM) sala(); } catch (e) { console.error(e); }
  };

  // ---------- Interacción: mirar una mesa o un perchero y pulsar ESPACIO / A ----------
  const _action = action;
  action = function () {
    if (cur === ROOM && !talking && !p.moving && !locked && !uiLock) {
      const [dx, dy] = V[p.dir], row = MAP[p.y + dy], c = row && row[p.x + dx];
      if (c === 'M') { abrir(esProfe() ? null : (tab === 'tienda' ? 'crear' : tab)); return; }
      if (c === 'R') { abrir('tienda'); return; }
    }
    return _action.apply(this, arguments);
  };
  // al entrar a la sala se recargan los colores de los percheros (y el profesor ve cuántos diseños esperan)
  let antes = '';
  const _arr = onArrive;
  onArrive = function () {
    _arr.apply(this, arguments);
    if (cur === ROOM && antes !== ROOM) { cargar(); if (esProfe()) avisoProfe(); }
    antes = cur;
  };

  // ---------------------------------------------------------------------------------------------
  //  AL CARGAR EL JUEGO: piezas para dibujar el avatar, avisos de ventas y aviso a los profesores
  // ---------------------------------------------------------------------------------------------
  setTimeout(() => { if (esProfe()) avisoProfe(); else if (uid()) cargar(true); }, 3500);
  addEventListener('pageshow', e => { if (e.persisted && !esProfe() && uid()) setTimeout(() => cargar(true), 2000); });   // al volver de un chatbot
  setInterval(() => { if (document.visibilityState !== 'visible') return; if (esProfe()) avisoProfe(); else if (uid()) cargar(true); }, 5 * 60000);
  // 🔄 cuando un profesor aprueba un diseño o sus cambios, los que ya lo tienen lo ven actualizado sin recargar (se revisa cada 20 s)
  let verDis = null;
  setInterval(async () => {
    if (document.visibilityState !== 'visible' || esProfe() || !uid()) return;
    try {
      const r = await fetch('/api/disenos/version', { cache: 'no-store' }); if (!r.ok) return;
      const { v } = await r.json();
      if (verDis !== null && v !== verDis) { await cargar(true); if (abierto && !editando) pintar(); }
      verDis = v;
    } catch (e) {}
  }, 20000);

  // ---------------------------------------------------------------------------------------------
  //  MENÚ ☰ › «👗 MIS DISEÑOS»: lo que compraste y lo que creaste (aprobado), para ponértelo o sacártelo desde cualquier lugar
  // ---------------------------------------------------------------------------------------------
  const cssM = document.createElement('style');
  cssM.textContent = '.pmDis{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:6px}' +
    '.pmDis>div{background:#ffffff10;border:2px solid #ffffff33;border-radius:8px;padding:5px;display:flex;flex-direction:column;align-items:center;gap:3px;text-align:center}' +
    '.pmDis>div.on{border-color:#7dff9b;background:#1e6b4555}' +
    '.pmDis canvas{width:48px!important;height:52px!important;image-rendering:pixelated;background:#e8d9b5;border-radius:4px}' +
    '.pmDis b{font-size:12px;word-break:break-word}.pmDis small{font-size:10px;color:#cdbcff}' +
    '.pmDis button{font:inherit;font-size:11px;font-weight:bold;padding:3px 8px;border:2px solid #fff;border-radius:8px;background:#2ecc71;color:#111;cursor:pointer;width:100%}' +
    '.pmDis button.off{background:#c0392b;color:#fff}';
  document.head.appendChild(cssM);
  let cargandoMenu = false;
  const _renderMenu = renderMenu;
  renderMenu = function () {
    _renderMenu.apply(this, arguments);
    try { menuDisenos(); } catch (e) { console.error(e); }
  };
  function menuDisenos() {
    if (esProfe()) return;
    const body = document.getElementById('pmBody'); if (!body || document.getElementById('pmDisenos')) return;
    const skins = [...body.querySelectorAll('.pmSec')].find(x => /MIS SKINS/.test(x.textContent)); if (!skins) return;
    const sec = document.createElement('div'); sec.className = 'pmSec'; sec.id = 'pmDisenos';
    skins.after(sec);
    if (!E) {                                             // todavía no se cargan: se piden y se vuelve a pintar el menú
      sec.innerHTML = '<h4>👗 MIS DISEÑOS · TIENDA DE DISEÑO</h4><div style="font-size:12px">Cargando… 👗</div>';
      if (!cargandoMenu) { cargandoMenu = true; cargar().then(() => { cargandoMenu = false; const pm = document.getElementById('pm'); if (pm && pm.style.display !== 'none' && pm.style.display !== '') renderMenu(); }); }
      return;
    }
    const lista = [...(E.comprados || []).map(t => Object.assign({ de: 'por ' + t.autor }, t)),
                   ...(E.mios || []).filter(t => t.estado === 'aprobado' || t.estado === 'retirado').map(t => Object.assign({ de: '🎨 tu diseño' }, t))];
    const eq = (me && me.skinsEquipped) || {};
    const puesto = t => Object.keys(eq).some(k => eq[k] === t.id);
    sec.innerHTML = '<h4>👗 MIS DISEÑOS · TOCA PARA PONER O QUITAR</h4>' +
      (lista.length ? '<div class="pmDis">' + lista.map(t =>
        '<div class="' + (puesto(t) ? 'on' : '') + '"><canvas width="48" height="52" data-p="' + escT(JSON.stringify(piezasDe(t))) + '"></canvas>' +
        '<b>' + escT(emojisDe(t)) + ' ' + escT(t.nombre) + '</b><small>' + escT(t.de) + '</small>' +
        (puesto(t) ? '<button class="off" data-off="' + t.id + '">Sacármelo</button>' : '<button data-on="' + t.id + '">✨ Ponérmelo</button>') + '</div>').join('') + '</div>'
        : '<div style="font-size:13px">Aún no tienes diseños. Cómpralos o créalos en la <b>👗 Tienda de Diseño</b> (pasillo de talleres, puerta de abajo).</div>') +
      '<div id="pmDisMsg" style="font-size:12px;color:#ffeaa7;min-height:16px;margin-top:4px"></div>';
    sec.querySelectorAll('canvas[data-p]').forEach(c => { let D = {}; try { D = JSON.parse(c.dataset.p); } catch (e) {} vistaAvatar(c, D, 'down', 1); });
    const usar = async (data) => {
      sec.querySelectorAll('button').forEach(b => { b.disabled = true; });
      let texto = '';
      try { const d = await post('/api/disenos/equipar', Object.assign({ userId: uid() }, data)); texto = d.message || ''; snd('click'); }
      catch (e) { texto = '⚠️ ' + e.message; }
      renderMenu();
      const m = document.getElementById('pmDisMsg'); if (m) m.textContent = texto;
    };
    sec.querySelectorAll('[data-on]').forEach(b => { b.onclick = () => usar({ id: b.dataset.on, on: true }); });
    sec.querySelectorAll('[data-off]').forEach(b => { b.onclick = () => usar({ id: b.dataset.off, on: false }); });
  }

  window.TIENDA_DISENOS = { abrir, abrirRevision, recargar: cargar, GRIDS, MODELOS };
})();
