// ===== 🗺️ MAPA DEL COLEGIO (jugador y profesor) =====
// Se carga AL FINAL de index.html, después de todos los módulos: <script src="mapa.js"></script>
// · Alumnos: botón en el ☰ Menú · Profesores: en su ☰ Menú (menu_profe.js) · todos: tecla M.
// · El mapa se arma SOLO leyendo MAPS y sus warps (las puertas del juego): si se agrega una sala nueva aparece sola.
// · Marca dónde estás (📍 con tu personaje), y al tocar un lugar muestra el camino paso a paso.
// · "🧭 Guiarme" cierra el mapa y pone una flecha en el juego que apunta a la próxima puerta hasta que llegas.
// · Las salas de la nave (nave_com, nave_oxi…) se muestran como un solo lugar: 🚀 Nave espacial.
// · 🚀 PROFESORES: «Ir con un clic» (botón arriba del mapa): tocar un lugar del mapa o escribirlo en el buscador + Enter
//   los lleva directo a ese lugar (también hay un botón «🚀 Ir ahora» en el camino).
// · 🌀 ESTUDIANTES con el TRANSPORTADOR puesto (skin especial, ver transportador.js): en el camino aparece
//   «🌀 Teletransportarme» (gasta 1 de sus 10 cargas). No lleva a lugares que tienen cerrados con 🔒.
(function () {
  'use strict';
  if (typeof MAPS === 'undefined' || typeof warp !== 'function') return;

  // ---------- Datos de cada lugar: emoji, nombre, zona y posición en el mapa (en casillas del dibujo) ----------
  const INFO = {
    pasillo_talleres: ['🚪', 'Pasillo de talleres', 'talleres', 4, 1.1],
    sala_estudio:     ['📝', 'Sala de estudio',     'talleres', 3.4, 0],
    tienda_disenos:   ['👗', 'Tienda de Diseño',    'talleres', 4.6, 0],
    taller_economia:  ['🏦', 'Taller de Economía',  'talleres', 5.8, 0],
    pasillo:   ['🏫', 'Hall 2.º piso', 'piso2', 4, 3.5],
    sala:      ['🔢', 'Matemática',    'piso2', 1.3, 2.4],
    ingles:    ['🗣️', 'Inglés',        'piso2', 2.5, 2.4],
    lenguaje:  ['📖', 'Lenguaje',      'piso2', 5.5, 2.4],
    ciencias:  ['🔬', 'Ciencias',      'piso2', 6.7, 2.4],
    fisica:    ['🌎', 'Física',        'piso2', 7.9, 2.4],
    artes:     ['🎨', 'Artes',         'piso2', 2.0, 4.6],
    edfisica:  ['🏃', 'Gimnasio',      'piso2', 3.2, 4.6],
    medios:    ['🎬', 'Pasillo de medios', 'piso2', 5.2, 4.6],
    podcast:   ['🎙️', 'Sala audiovisual',  'piso2', 6.4, 4.6],
    piso3:       ['🪜', 'Hall 3.er piso',     'piso3', -0.6, 3.5],
    profes:      ['🥼', 'Sala de profesores', 'piso3', -1.9, 2.4],
    sismos:      ['🌋', 'Sala de sismos',     'piso3', -1.9, 3.5],
    convivencia: ['🤝', 'Convivencia',        'piso3', -1.9, 4.6],
    piso2:      ['🚪', 'Hall 1.er piso',        'piso1', 9.6, 3.5],
    banos:      ['🚻', 'Baños',                 'piso1', 10.9, 2.0],
    biblioteca: ['📚', 'Biblioteca',            'piso1', 10.9, 3.0],
    enfermeria: ['🏥', 'Enfermería',            'piso1', 10.9, 4.0],
    centro:     ['🏛️', 'Centro de Estudiantes', 'piso1', 10.9, 5.0],
    patio:          ['⚽', 'Patio y kiosko',     'patio', 9.6, 7.0],
    pasillo_compu:  ['💻', 'Pasillo de computación', 'patio', 8.2, 6.3],
    computacion:    ['🖥️', 'Computación',        'patio', 6.9, 6.3],
    capilla:        ['⛪', 'Capilla',            'patio', 11.1, 6.2],
    jardin:         ['🌳', 'Jardín',             'patio', 11.1, 7.0],
    pista:          ['🏟️', 'Pista de carreras',  'patio', 11.1, 7.8],
    psicologia:     ['🌿', 'Psicología',         'patio', 11.1, 8.6],
    psicopedagogia: ['🧩', 'Psicopedagogía',     'patio', 11.1, 9.4],
    campo:      ['🌾', 'Campo',           'natura', 8.2, 8.4],
    laberinto:  ['🌿', 'Laberinto',       'natura', 6.8, 8.4],
    camping:    ['🏕️', 'Camping',         'natura', 6.8, 7.4],
    granja:     ['🐾', 'Granja de mascotas', 'natura', 5.4, 7.4],
    meditacion: ['🧘', 'Rincón de calma', 'natura', 6.8, 9.4],
    puente:     ['🌉', 'Puente del río',  'natura', 5.4, 8.4],
    nave_exterior: ['🛰️', 'Base espacial',    'espacio', 4.0, 8.4],
    nave_acceso:   ['🌀', 'Acceso a la nave', 'espacio', 2.6, 8.4],
    nave:          ['🚀', 'Nave espacial',    'espacio', 1.2, 8.4],
    recepcion:  ['🛎️', 'Recepción',        'afuera', 9.6, 10.0],
    antejardin: ['🌷', 'Antejardín',       'afuera', 9.6, 11.0],
    calle:      ['🚗', 'La calle',         'afuera', 9.6, 12.0],
    poblacion:  ['🏘️', 'Villa Los Aromos', 'afuera', 9.6, 13.0],
    iim:        ['🏛️', 'IIM · Impuestos',  'afuera', 11.0, 12.0],   // solo existe en los cursos con public/iim.js
    banco:      ['🏦', 'Banco Matherias',  'afuera', 12.2, 12.0],
    corredora:  ['🏢', 'Corredora de Propiedades', 'afuera', 13.4, 12.0],
    torre:      ['🏢', 'Edificio Los Aromos', 'afuera', 10.8, 13.0],
    muebleria:  ['🛋️', 'Mueblería', 'afuera', 14.6, 12.0],
    carpinteria: ['🪚', 'Taller de Carpintería', 'talleres', 5.8, 0]
  };
  const ZONAS = {
    talleres: ['🚪 Talleres', '#d0579a'],
    piso3:    ['🪜 3.er piso', '#5b7be0'],
    piso2:    ['🏫 2.º piso', '#9a62e0'],
    piso1:    ['🚻 1.er piso', '#2fb0a4'],
    patio:    ['⚽ Patio', '#52b043'],
    natura:   ['🌿 Naturaleza', '#2f9a5c'],
    espacio:  ['🚀 Espacio', '#4a6fd0'],
    afuera:   ['🏘️ Afuera del colegio', '#d08a3a']
  };
  const NIVEL = { piso3: 3, pasillo: 2, piso2: 1 };   // para decir "sube" o "baja" la escalera
  const UX = 140, UY = 95, NW = 120, NH = 64;         // tamaño de cada casilla del dibujo y de cada lugar

  const norm = id => (/^nave(_|$)/.test(id) && id !== 'nave_acceso' && id !== 'nave_exterior') ? 'nave' : /^(torre_|depto_)/.test(id) ? 'torre' : id;
  const profe = () => sessionStorage.getItem('rol') === 'profesor';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tam = id => { const m = MAPS[id]; const r = (m && m.rows) || []; return [(r[0] || '').length, r.length]; };

  // ---------- Grafo de puertas (se lee del juego cada vez, así siempre está al día) ----------
  function grafo() {
    const ady = {};   // mapa crudo → [{to, x, y}]
    Object.keys(MAPS).forEach(a => {
      const W = MAPS[a].warps || {};
      ady[a] = [];
      Object.keys(W).forEach(k => {
        const w = W[k], b = w && w[0]; if (!b || !MAPS[b] || b === a) return;
        const [x, y] = k.split(',').map(Number);
        ady[a].push({ to: b, x, y });
      });
    });
    // 🌀 la plataforma del acceso teletransporta a la nave (no es un warp normal: ver nave_espacial.js)
    if (MAPS.nave_acceso && MAPS.nave && ady.nave_acceso && !ady.nave_acceso.some(e => e.to === 'nave')) {
      const [w] = tam('nave_acceso');
      ady.nave_acceso.push({ to: 'nave', x: Math.min(23, w - 3), y: 5, plataforma: true });
    }
    return ady;
  }
  // ¿Esta puerta está cerrada para mí? Devuelve el motivo (texto) o ''.
  function cerrada(a, e) {
    try {
      if (typeof LLAVES !== 'undefined') {
        const l = LLAVES.find(k => k.map === a && k.tiles.some(t => t[0] === e.x && t[1] === e.y));
        if (l && !llaveAbierta(l)) return 'Necesitas ' + llaveReq(l);
      }
      if (a === 'pasillo' && typeof puertaEn === 'function') {
        const d = puertaEn(e.x, e.y);
        if (d && typeof puertaAbierta === 'function' && !puertaAbierta(d)) return 'Por ahora solo pueden entrar los profesores';
      }
    } catch (err) {}
    return '';
  }
  // Para el profesor: ¿esta puerta la tienen cerrada los estudiantes? (se mira como si fuera estudiante, solo un instante)
  function cerradaAlumnos(a, e) {
    if (!profe()) return '';
    let txt = '';
    try {
      if (typeof LLAVES !== 'undefined') {
        const l = LLAVES.find(k => k.map === a && k.tiles.some(t => t[0] === e.x && t[1] === e.y));
        if (l) return 'Los estudiantes necesitan ' + llaveReq(l);
      }
      if (a === 'pasillo' && typeof puertaEn === 'function') {
        const d = puertaEn(e.x, e.y); if (!d) return '';
        const rol = sessionStorage.getItem('rol');
        sessionStorage.setItem('rol', 'estudiante');
        try { if (!puertaAbierta(d)) txt = 'Cerrada para los estudiantes (solo profesores)'; }
        finally { sessionStorage.setItem('rol', rol); }
      }
    } catch (err) {}
    return txt;
  }

  // Lugares a los que se puede llegar caminando desde el hall (las salas sin puerta no salen en el mapa)
  function alcanzables(ady) {
    const vis = new Set(['pasillo']), q = ['pasillo'];
    if (MAPS[cur]) { vis.add(cur); q.push(cur); }
    while (q.length) { const a = q.shift(); (ady[a] || []).forEach(e => { if (!vis.has(e.to)) { vis.add(e.to); q.push(e.to); } }); }
    return vis;
  }

  // Camino más corto (por puertas) de un mapa crudo a un lugar (normalizado). Evita puertas cerradas si hay otro camino.
  function ruta(desde, destino, ady) {
    const dist = { [desde]: 0 }, prev = {}, hecho = new Set();
    while (true) {
      let a = null, best = Infinity;
      for (const k in dist) if (!hecho.has(k) && dist[k] < best) { best = dist[k]; a = k; }
      if (a === null) return null;
      if (norm(a) === destino) {
        const pasos = []; let k = a;
        while (prev[k]) { pasos.unshift(prev[k]); k = prev[k].from; }
        return pasos;
      }
      hecho.add(a);
      (ady[a] || []).forEach(e => {
        const lock = cerrada(a, e);
        const d = best + (norm(e.to) === norm(a) ? 0.2 : 1) + (lock ? 60 : 0);
        if (dist[e.to] === undefined || d < dist[e.to]) { dist[e.to] = d; prev[e.to] = { from: a, to: e.to, x: e.x, y: e.y, lock, plataforma: e.plataforma }; }
      });
    }
  }

  // ---------- Nombres ----------
  function info(id) {
    if (INFO[id]) return INFO[id];
    const h = String((MAPS[id] && MAPS[id].hint) || id);
    const curso = h.match(/Sala del ([0-9°ºA-Za-z]+)/);
    if (/^sala_/.test(id) && curso) return ['🏫', 'Sala del ' + curso[1], 'talleres', 2.2, 0];
    let n = h.split(' · ')[0].replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '').trim();
    if (!n || n.length > 26) n = id.replace(/_/g, ' ');
    const emo = (h.match(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u) || ['📍'])[0];
    return [emo, n.charAt(0).toUpperCase() + n.slice(1), null];
  }
  const nombre = id => info(norm(id))[1];
  const emoji = id => info(norm(id))[0];

  // Texto de un paso: hacia qué lado está la puerta
  function lado(a, x, y, to) {
    const [w, h] = tam(a); if (!w) return '';
    // si la puerta tiene varias casillas (una escalera de 5), se usa la del medio
    if (to) {
      const ts = (((G && G.ady) || grafo())[a] || []).filter(e => e.to === to);
      if (ts.length > 1) { x = ts.reduce((m, e) => m + e.x, 0) / ts.length; y = ts.reduce((m, e) => m + e.y, 0) / ts.length; }
    }
    const d = { arriba: y, abajo: h - 1 - y, izquierda: x, derecha: w - 1 - x };
    const lad = Object.keys(d).reduce((m, k) => d[k] < d[m] ? k : m, 'arriba');
    const fl = { arriba: '⬆️', abajo: '⬇️', izquierda: '⬅️', derecha: '➡️' };
    if (d[lad] <= 1.5) {
      let t = fl[lad] + (lad === 'arriba' || lad === 'abajo' ? ' de ' : ' de la ') + lad;
      if ((lad === 'arriba' || lad === 'abajo') && w > 18) t += x < w / 3 ? ', a la izquierda' : x > 2 * w / 3 ? ', a la derecha' : ', al centro';
      if ((lad === 'izquierda' || lad === 'derecha') && h > 14) t += y < h / 3 ? ', arriba' : y > 2 * h / 3 ? ', abajo' : '';
      return t;
    }
    const v = y < h / 3 ? 'arriba' : y > 2 * h / 3 ? 'abajo' : '';
    const hz = x < w / 3 ? 'izquierda' : x > 2 * w / 3 ? 'derecha' : '';
    if (v && hz) return fl[v] + ' de ' + v + ', a la ' + hz;
    if (v) return fl[v] + ' de ' + v;
    if (hz) return fl[hz] + ' de la ' + hz;
    return 'del centro';
  }
  function textoPaso(s) {
    if (s.plataforma) return 'Párate en la 🌀 plataforma del fondo → te teletransporta a la ' + emoji(s.to) + ' <b>' + esc(nombre(s.to)) + '</b>';
    const ld = lado(s.from, s.x, s.y, s.to);
    if (NIVEL[s.from] && NIVEL[s.to]) {
      return (NIVEL[s.to] > NIVEL[s.from] ? 'Sube' : 'Baja') + ' por la escalera ' + ld + ' → ' + emoji(s.to) + ' <b>' + esc(nombre(s.to)) + '</b>';
    }
    return 'Ve a la puerta ' + ld + ' → ' + emoji(s.to) + ' <b>' + esc(nombre(s.to)) + '</b>';
  }
  // Agrupa los pasos dentro de la nave (para el panel: un paso por lugar del mapa)
  function pasosVisibles(pasos) {
    return (pasos || []).filter(s => norm(s.from) !== norm(s.to));
  }

  // ---------- Estilos ----------
  const css = document.createElement('style');
  css.textContent = `
  #mpBtn{position:absolute;top:calc(8.8% + 2px);right:6px;z-index:4;font:bold 11px "Press Start 2P",monospace;color:#3a2200;background:linear-gradient(#ffe27a,#f0a500);
    border:2px solid #fff3c4;border-radius:5px;padding:6px 7px;cursor:pointer;box-shadow:0 3px 0 #7a4b00,0 0 0 2px #4a2a00;touch-action:manipulation;line-height:1}
  #mpBtn:active{transform:translateY(2px);box-shadow:0 1px 0 #7a4b00,0 0 0 2px #4a2a00}
  #mpBtn .k{font-size:8px;opacity:.7;margin-left:4px}
  @media (pointer:coarse){#mpBtn .k{display:none}}
  #mpGuide{position:absolute;top:6px;left:6px;z-index:4;max-width:calc(100% - 120px);display:none;align-items:center;gap:6px;
    background:rgba(29,20,64,.92);color:#fff;border:2px solid #f5c542;border-radius:6px;padding:4px 6px 4px 9px;font:bold clamp(9px,1.5vw,13px) "Courier New",monospace;box-shadow:0 2px 0 #0007}
  #mpGuide .t{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  #mpGuide .t small{color:#ffd84a}
  #mpGuide button{font:inherit;border:1px solid #fff;border-radius:4px;background:#3c2d7a;color:#fff;cursor:pointer;padding:2px 6px;flex:none}
  #mpGuide button.x{background:#e74c3c}
  #mpCv{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3;image-rendering:auto}
  #mp{position:fixed;inset:0;z-index:37;display:none;background:rgba(10,6,30,.78);padding:10px;align-items:center;justify-content:center}
  #mpBox{width:min(1180px,100%);height:min(760px,100%);display:flex;flex-direction:column;background:linear-gradient(180deg,#2d1f5c,#1d1440);color:#fff;
    border:4px solid #f5c542;border-radius:6px;box-shadow:0 0 0 4px #4a2a00,8px 10px 0 4px #00000077;font-family:"Courier New",monospace;overflow:hidden}
  #mpHead{display:flex;align-items:center;gap:8px;padding:7px 10px;background:#3c2d7a;border-bottom:3px solid #f5c542;flex:none}
  #mpHead b{font-family:"Press Start 2P",monospace;font-size:11px;color:#ffd84a;text-shadow:2px 2px 0 #000}
  #mpHead .sp{flex:1}
  #mpHead button{font:inherit;font-weight:bold;padding:5px 10px;border:2px solid #fff;border-radius:6px;color:#fff;cursor:pointer;background:#3c2d7a}
  #mpHead #mpX{background:#e74c3c}
  #mpHead #mpIrT{background:#1e7a46}
  #mpTpB{font-weight:bold;font-size:12px;color:#7df9ff;background:#14324a;border:2px solid #00e5ff;border-radius:6px;padding:5px 8px;white-space:nowrap}
  .mpBt button.tp{background:#7df9ff;box-shadow:0 3px 0 #00707f}
  .mpBt button.tp:disabled{opacity:.55;cursor:not-allowed}
  #mpHead #mpIrT.off{background:#3c2d7a;opacity:.85}
  .mpBt button.ir{background:#ffd84a;box-shadow:0 3px 0 #7a4b00}
  .mpIrQ{display:flex;gap:6px;margin-top:6px}
  .mpIrQ button{font:inherit;font-weight:bold;font-size:13px;border:2px solid #fff;border-radius:5px;background:#ffd84a;color:#3a2200;cursor:pointer;padding:0 10px}
  #mpMain{flex:1;display:flex;min-height:0}
  #mpView{position:relative;flex:1;min-width:0;background:radial-gradient(#2a3a5e 1px,transparent 1.5px) 0 0/22px 22px,#18233f;touch-action:none;cursor:grab;overflow:hidden}
  #mpView.drag{cursor:grabbing}
  #mpSvg{width:100%;height:100%;display:block;user-select:none;-webkit-user-select:none}
  #mpZoom{position:absolute;right:8px;bottom:8px;display:flex;flex-direction:column;gap:6px}
  #mpZoom button{width:38px;height:38px;font:bold 18px sans-serif;border:2px solid #fff3c4;border-radius:6px;background:#3c2d7a;color:#fff;cursor:pointer;box-shadow:0 2px 0 #0008}
  #mpLeg{position:absolute;left:8px;bottom:8px;font-size:11px;background:rgba(18,12,44,.85);border:2px solid #4b3b8f;border-radius:4px;padding:5px 7px;line-height:1.5;pointer-events:none}
  #mpSide{width:310px;flex:none;border-left:3px solid #4b3b8f;background:#120c2c;overflow-y:auto;padding:10px;display:flex;flex-direction:column;gap:10px}
  .mpCard{background:#2d1f5c;border:2px solid #4b3b8f;border-radius:4px;padding:8px}
  .mpCard h4{margin:0 0 6px;font:9px "Press Start 2P",monospace;color:#9fe8ff}
  .mpAqui{display:flex;align-items:center;gap:8px;font-weight:bold;font-size:15px}
  .mpAqui .e{font-size:28px}
  .mpAqui small{display:block;font-size:11px;color:#cdbcff;font-weight:bold}
  #mpQ{width:100%;box-sizing:border-box;font:inherit;font-size:15px;padding:7px 8px;border:2px solid #8e7be0;border-radius:4px;background:#fff;color:#111}
  .mpZ{margin-top:8px;font-size:11px;font-weight:bold;color:#cdbcff}
  .mpL{display:flex;flex-wrap:wrap;gap:5px;margin-top:4px}
  .mpL button{font:inherit;font-size:12px;font-weight:bold;color:#fff;background:#3c2d7a;border:2px solid #8e7be0;border-radius:4px;padding:5px 7px;cursor:pointer;text-align:left}
  .mpL button:hover{background:#4d3c99}
  .mpL button.aqui{border-color:#f5c542;background:#5a4300}
  .mpPasos{margin:0;padding-left:0;list-style:none;display:grid;gap:6px;counter-reset:p}
  .mpPasos li{counter-increment:p;display:flex;gap:7px;align-items:flex-start;font-size:13px;line-height:1.35;background:#1d1440;border-radius:4px;padding:6px}
  .mpPasos li::before{content:counter(p);flex:none;width:20px;height:20px;border-radius:50%;background:#f5c542;color:#3a2200;font-weight:bold;display:flex;align-items:center;justify-content:center;font-size:12px}
  .mpPasos li.lock{background:#4a1d2a}
  .mpPasos li .lk{display:block;color:#ffb3b3;font-size:12px;margin-top:2px}
  .mpPasos li.fin{background:#1e5b3b}
  .mpPasos li.fin::before{content:"🎯";background:none;font-size:15px}
  .mpBt{display:flex;gap:6px;margin-top:8px}
  .mpBt button{flex:1;font:inherit;font-weight:bold;font-size:13px;color:#111;background:#2ecc71;border:2px solid #fff;border-radius:5px;padding:9px 6px;cursor:pointer;box-shadow:0 3px 0 #0a5c2e}
  .mpBt button.sec{background:#3c2d7a;color:#fff;box-shadow:0 3px 0 #120c2c}
  .mpBt button:active{transform:translateY(2px)}
  .mpNota{font-size:12px;color:#ffeaa7;line-height:1.4}
  #mpSvg .nd{cursor:pointer}
  #mpSvg .nd:hover rect.b{stroke:#fff}
  @keyframes mpPulse{0%{r:44;opacity:.9}100%{r:80;opacity:0}}
  #mpSvg .pulse{animation:mpPulse 1.6s ease-out infinite}
  @keyframes mpDash{to{stroke-dashoffset:-40}}
  #mpSvg .rt{animation:mpDash 1s linear infinite}
  @keyframes mpBob{50%{transform:translateY(-6px)}}
  #mpSvg .bob{animation:mpBob 1s ease-in-out infinite}
  @media (max-width:760px),(max-height:520px){
    #mp{padding:4px} #mpSide{width:230px;padding:6px;gap:6px} #mpHead{padding:4px 8px} #mpHead b{font-size:9px}
    .mpAqui{font-size:13px} .mpAqui .e{font-size:22px} .mpL button{font-size:11px;padding:4px 5px} .mpPasos li{font-size:12px}
    #mpLeg{display:none} #mpZoom button{width:32px;height:32px;font-size:15px}
  }
  @media (orientation:portrait) and (max-width:700px){ #mpMain{flex-direction:column} #mpSide{width:auto;height:42%;border-left:0;border-top:3px solid #4b3b8f} }
  `;
  document.head.appendChild(css);

  // ---------- Elementos ----------
  const game = document.getElementById('game');
  const guia = document.createElement('div'); guia.id = 'mpGuide'; game.appendChild(guia);
  const cv = document.createElement('canvas'); cv.id = 'mpCv'; cv.width = 480; cv.height = 352; game.appendChild(cv);
  const g = cv.getContext('2d');

  const ov = document.createElement('div'); ov.id = 'mp'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Mapa del colegio');
  ov.innerHTML = '<div id="mpBox"><div id="mpHead"><b>🗺️ MAPA DEL COLEGIO</b><span class="sp"></span><span id="mpTpB" style="display:none"></span><button id="mpIrT" type="button" style="display:none"></button><button id="mpX" type="button">✖ Cerrar</button></div>' +
    '<div id="mpMain"><div id="mpView"><svg id="mpSvg" xmlns="http://www.w3.org/2000/svg"></svg>' +
    '<div id="mpZoom"><button id="mpZi" type="button" title="Acercar">＋</button><button id="mpZo" type="button" title="Alejar">－</button><button id="mpYo" type="button" title="Ir a donde estoy">📍</button></div>' +
    '<div id="mpLeg">📍 estás aquí · 🎯 destino · 🔒 cerrada<br>Toca un lugar para ver cómo llegar · arrastra para moverte</div></div>' +
    '<div id="mpSide"></div></div></div>';
  document.body.appendChild(ov);
  const svg = ov.querySelector('#mpSvg'), side = ov.querySelector('#mpSide'), view = ov.querySelector('#mpView');

  // ---------- Estado ----------
  let abierto = false, lockPrevio = false, sel = null, filtro = '';
  let destino = sessionStorage.getItem('mpDestino') || null;   // 🧭 guía activa (sigue al volver de un chatbot)
  let G = null;   // {ady, nodos:{id:{x,y,z}}, aristas}
  let vb = { x: 0, y: 0, s: 1 };

  function construir() {
    const ady = grafo(), ok = alcanzables(ady);
    const nodos = {}, ocupado = [];
    const libre = (x, y) => !ocupado.some(([a, b]) => Math.abs(a - x) < 1.0 && Math.abs(b - y) < 0.8);
    const ids = [...new Set([...ok].map(norm))];
    ids.forEach(id => { const f = INFO[id] || (info(id)[3] !== undefined ? info(id) : null); if (f) { nodos[id] = { x: f[3], y: f[4], z: f[2] }; ocupado.push([f[3], f[4]]); } });
    // lugares nuevos (sin posición): al lado de un vecino que ya esté en el mapa
    let falta = ids.filter(id => !nodos[id]), vueltas = 0;
    while (falta.length && vueltas++ < 20) {
      falta = falta.filter(id => {
        const vec = [...ok].filter(a => norm(a) === id).flatMap(a => (ady[a] || []).map(e => norm(e.to)))
          .concat([...ok].filter(a => (ady[a] || []).some(e => norm(e.to) === id)).map(norm))
          .find(v => nodos[v]);
        if (!vec) return true;
        const p = nodos[vec], z = info(id)[2] || p.z;
        for (let r = 1; r < 6; r++) for (let k = 0; k < 8 * r; k++) {
          const ang = k / (8 * r) * Math.PI * 2 - Math.PI / 2, x = +(p.x + Math.cos(ang) * 1.25 * r).toFixed(2), y = +(p.y + Math.sin(ang) * 1.0 * r).toFixed(2);
          if (libre(x, y)) { nodos[id] = { x, y, z }; ocupado.push([x, y]); return false; }
        }
        return true;
      });
    }
    const aristas = {}, cierres = {};
    [...ok].forEach(a => (ady[a] || []).forEach(e => {
      const A = norm(a), B = norm(e.to); if (A === B || !nodos[A] || !nodos[B]) return;
      const k = A < B ? A + '|' + B : B + '|' + A; aristas[k] = [A, B];
      const lk = cerrada(a, e), la = cerradaAlumnos(a, e);
      cierres[B] = cierres[B] || { todas: true, alum: '' };
      if (!lk) cierres[B].todas = false; else cierres[B].motivo = lk;
      if (la) cierres[B].alum = la;
    }));
    G = { ady, nodos, aristas: Object.values(aristas), cierres };
  }

  // Imagen del personaje (la misma de la tarjeta)
  function avatarURL() {
    try {
      const c = document.createElement('canvas'); c.width = 48; c.height = 52;
      const old = ctx; ctx = c.getContext('2d');
      try { drawPerson(8, 14, '#e74c3c', '#3b2412', 'down', false, typeof skinOf === 'function' ? skinOf() : null); } finally { ctx = old; }
      return c.toDataURL();
    } catch (e) { return ''; }
  }

  function wrap(t, max) {
    const out = []; let l = '';
    String(t).split(' ').forEach(w => { if ((l + ' ' + w).trim().length > max && l) { out.push(l); l = w; } else l = (l + ' ' + w).trim(); });
    if (l) out.push(l); return out.slice(0, 2);
  }

  function dibujar() {
    const { nodos, aristas, cierres } = G, aqui = norm(cur);
    const pasos = sel && sel !== aqui ? ruta(cur, sel, G.ady) : null;
    const enRuta = new Set();
    if (pasos) { const pv = pasosVisibles(pasos); pv.forEach(s => { const a = norm(s.from), b = norm(s.to); enRuta.add(a < b ? a + '|' + b : b + '|' + a); }); }
    const P = id => [nodos[id].x * UX, nodos[id].y * UY];
    let h = '<defs><filter id="mpSh" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="3" stdDeviation="0" flood-color="#000" flood-opacity=".45"/></filter></defs>';
    // zonas: manchas suaves que unen los lugares de cada zona
    Object.keys(ZONAS).forEach(z => {
      const ids = Object.keys(nodos).filter(id => nodos[id].z === z); if (!ids.length) return;
      h += '<g opacity=".2" fill="' + ZONAS[z][1] + '" stroke="' + ZONAS[z][1] + '" stroke-linecap="round" stroke-width="' + (NH + 34) + '">';
      aristas.forEach(([a, b]) => { if (nodos[a].z === z && nodos[b].z === z) { const [x1, y1] = P(a), [x2, y2] = P(b); h += '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"/>'; } });
      ids.forEach(id => { const [x, y] = P(id); h += '<rect x="' + (x - NW / 2 - 17) + '" y="' + (y - NH / 2 - 17) + '" width="' + (NW + 34) + '" height="' + (NH + 34) + '" rx="26" stroke="none"/>'; });
      h += '</g>';
      // nombre de la zona arriba del lugar más alto
      const top = ids.reduce((m, id) => (nodos[id].y < nodos[m].y || (nodos[id].y === nodos[m].y && nodos[id].x < nodos[m].x)) ? id : m, ids[0]);
      const [tx, ty] = P(top);
      h += '<text x="' + (tx - NW / 2 - 8) + '" y="' + (ty - NH / 2 - 22) + '" fill="' + ZONAS[z][1] + '" font-family="Press Start 2P,monospace" font-size="11" style="paint-order:stroke" stroke="#0d1328" stroke-width="4">' + esc(ZONAS[z][0]) + '</text>';
    });
    // caminos
    aristas.forEach(([a, b]) => {
      const [x1, y1] = P(a), [x2, y2] = P(b), k = a < b ? a + '|' + b : b + '|' + a;
      h += '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#0b1022" stroke-width="9" stroke-linecap="round"/>' +
           '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#8d9bc4" stroke-width="4" stroke-linecap="round"/>';
      if (enRuta.has(k)) h += '<line class="rt" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#ffd84a" stroke-width="8" stroke-linecap="round" stroke-dasharray="14 6"/>';
    });
    // lugares
    Object.keys(nodos).forEach(id => {
      const [x, y] = P(id), f = info(id), col = (ZONAS[nodos[id].z] || ['', '#7f8fb0'])[1];
      const esAqui = id === aqui, esSel = id === sel, ci = cierres[id];
      const lock = !profe() && ci && ci.todas, lockAl = profe() && ci && ci.alum;
      const lines = wrap(f[1], 13);
      h += '<g class="nd" data-id="' + id + '">';
      if (esAqui) h += '<circle class="pulse" cx="' + x + '" cy="' + y + '" r="44" fill="none" stroke="#ffd84a" stroke-width="4"/>';
      h += '<rect class="b" x="' + (x - NW / 2) + '" y="' + (y - NH / 2) + '" width="' + NW + '" height="' + NH + '" rx="9" fill="' + (esAqui ? '#5a4300' : '#1d1440') + '" stroke="' + (esAqui ? '#ffd84a' : esSel ? '#ff6b6b' : col) + '" stroke-width="' + (esAqui || esSel ? 4 : 3) + '" filter="url(#mpSh)"' + (lock ? ' opacity=".75"' : '') + '/>';
      h += '<rect x="' + (x - NW / 2 + 3) + '" y="' + (y - NH / 2 + 3) + '" width="' + (NW - 6) + '" height="5" rx="2" fill="' + col + '" opacity=".9"/>';
      h += '<text x="' + x + '" y="' + (y - 6) + '" text-anchor="middle" font-size="22">' + f[0] + '</text>';
      lines.forEach((t, i) => { h += '<text x="' + x + '" y="' + (y + (lines.length === 1 ? 19 : 13 + i * 12)) + '" text-anchor="middle" fill="#fff" font-family="Courier New,monospace" font-weight="bold" font-size="11.5">' + esc(t) + '</text>'; });
      if (lock) h += '<text x="' + (x + NW / 2 - 4) + '" y="' + (y - NH / 2 + 6) + '" text-anchor="middle" font-size="18">🔒</text>';
      if (lockAl) h += '<text x="' + (x + NW / 2 - 4) + '" y="' + (y - NH / 2 + 6) + '" text-anchor="middle" font-size="16">🔑</text>';
      h += '</g>';
    });
    // destino 🎯
    if (sel && nodos[sel] && sel !== aqui) {
      const [x, y] = P(sel);
      h += '<g class="bob" pointer-events="none"><text x="' + (x - NW / 2 + 2) + '" y="' + (y - NH / 2 + 2) + '" text-anchor="middle" font-size="26">🎯</text></g>';
    }
    // 📍 tú
    if (nodos[aqui]) {
      const [x, y] = P(aqui), av = avatarURL(), et = profe() ? 'TÚ · PROFE' : 'TÚ ESTÁS AQUÍ';
      h += '<g pointer-events="none"><g class="bob">' +
        '<path d="M' + x + ' ' + (y - NH / 2 - 4) + ' l-10 -14 h20 z" fill="#ffd84a"/>' +
        '<rect x="' + (x - 24) + '" y="' + (y - NH / 2 - 70) + '" width="48" height="52" rx="8" fill="#fff8d6" stroke="#ffd84a" stroke-width="4"/>' +
        (av ? '<image href="' + av + '" x="' + (x - 22) + '" y="' + (y - NH / 2 - 68) + '" width="44" height="48" style="image-rendering:pixelated"/>' : '<text x="' + x + '" y="' + (y - NH / 2 - 34) + '" text-anchor="middle" font-size="28">🧍</text>') +
        '</g>' +
        '<text x="' + x + '" y="' + (y - NH / 2 - 78) + '" text-anchor="middle" fill="#ffd84a" font-family="Press Start 2P,monospace" font-size="9" style="paint-order:stroke" stroke="#000" stroke-width="4">' + et + '</text></g>';
    }
    svg.innerHTML = h;
    aplicarVB();
  }

  // ---------- Vista (mover y acercar) ----------
  function caja() {
    const xs = Object.values(G.nodos).map(n => n.x * UX), ys = Object.values(G.nodos).map(n => n.y * UY);
    return [Math.min(...xs) - NW, Math.min(...ys) - NH - 70, Math.max(...xs) + NW, Math.max(...ys) + NH];
  }
  function aplicarVB() {
    const r = view.getBoundingClientRect(), W = r.width || 800, H = r.height || 500;
    svg.setAttribute('viewBox', vb.x + ' ' + vb.y + ' ' + (W / vb.s) + ' ' + (H / vb.s));
  }
  function centrar(id, s) {
    const r = view.getBoundingClientRect(), W = r.width || 800, H = r.height || 500, n = G.nodos[id]; if (!n) return;
    if (s) vb.s = s;
    vb.x = n.x * UX - W / vb.s / 2; vb.y = n.y * UY - H / vb.s / 2 + 20 / vb.s; aplicarVB();
  }
  // Al abrir: se ve todo el colegio un momento y después se acerca solo hasta donde estás 📍
  let anim = 0;
  function animarA(dest, ms) {
    cancelAnimationFrame(anim);
    const ini = Object.assign({}, vb), t0 = performance.now();
    const paso = t => {
      const k = Math.min(1, (t - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      vb.s = ini.s + (dest.s - ini.s) * e; vb.x = ini.x + (dest.x - ini.x) * e; vb.y = ini.y + (dest.y - ini.y) * e; aplicarVB();
      if (k < 1) anim = requestAnimationFrame(paso);
    };
    anim = requestAnimationFrame(paso);
  }
  function encuadrar() {
    const r = view.getBoundingClientRect(), W = r.width || 800, H = r.height || 500, [x0, y0, x1, y1] = caja();
    const s = Math.min(W / (x1 - x0), H / (y1 - y0));
    vb.s = s; vb.x = (x0 + x1) / 2 - W / s / 2; vb.y = (y0 + y1) / 2 - H / s / 2; aplicarVB();
    if (s >= 0.6) return;                                   // pantalla grande: se ve todo bien
    const id = norm(cur), n = G.nodos[id]; if (!n) return;
    const ns = Math.max(0.6, Math.min(0.85, W / 1000));
    setTimeout(() => { if (abierto) animarA({ s: ns, x: n.x * UX - W / ns / 2, y: n.y * UY - H / ns / 2 + 20 / ns }, 900); }, 700);
  }
  function zoom(f, cx, cy) {
    const r = view.getBoundingClientRect();
    if (cx === undefined) { cx = r.width / 2; cy = r.height / 2; }
    const ns = Math.max(0.3, Math.min(2.2, vb.s * f));
    const wx = vb.x + cx / vb.s, wy = vb.y + cy / vb.s;
    vb.s = ns; vb.x = wx - cx / ns; vb.y = wy - cy / ns; aplicarVB();
  }
  const ptr = new Map(); let arrastre = null;
  view.addEventListener('pointerdown', e => {
    if (e.target.closest('#mpZoom')) return;
    cancelAnimationFrame(anim); view.setPointerCapture(e.pointerId);
    const nd = e.target.closest && e.target.closest('.nd');
    ptr.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ptr.size === 1) arrastre = { x: e.clientX, y: e.clientY, vx: vb.x, vy: vb.y, mov: 0, nd: nd ? nd.getAttribute('data-id') : null };
    else arrastre = null;
  });
  view.addEventListener('pointermove', e => {
    if (!ptr.has(e.pointerId)) return;
    const prevP = ptr.get(e.pointerId);
    if (ptr.size === 2) {
      const [a, b] = [...ptr.values()], d0 = Math.hypot(a.x - b.x, a.y - b.y);
      ptr.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const [c, d] = [...ptr.values()], d1 = Math.hypot(c.x - d.x, c.y - d.y), r = view.getBoundingClientRect();
      if (d0 > 0) zoom(d1 / d0, (c.x + d.x) / 2 - r.left, (c.y + d.y) / 2 - r.top);
      return;
    }
    ptr.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (!arrastre) return;
    arrastre.mov += Math.abs(e.clientX - prevP.x) + Math.abs(e.clientY - prevP.y);
    if (arrastre.mov > 6) view.classList.add('drag');
    vb.x = arrastre.vx - (e.clientX - arrastre.x) / vb.s; vb.y = arrastre.vy - (e.clientY - arrastre.y) / vb.s; aplicarVB();
  });
  const fin = e => {
    if (!ptr.has(e.pointerId)) return;
    ptr.delete(e.pointerId); view.classList.remove('drag');
    if (arrastre && arrastre.mov <= 8 && arrastre.nd) elegir(arrastre.nd);
    arrastre = null;
  };
  view.addEventListener('pointerup', fin); view.addEventListener('pointercancel', fin);
  view.addEventListener('wheel', e => { e.preventDefault(); cancelAnimationFrame(anim); const r = view.getBoundingClientRect(); zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  ov.querySelector('#mpZi').onclick = () => zoom(1.25);
  ov.querySelector('#mpZo').onclick = () => zoom(0.8);
  ov.querySelector('#mpYo').onclick = () => centrar(norm(cur), Math.max(vb.s, 0.8));
  addEventListener('resize', () => { if (abierto) aplicarVB(); });

  // ---------- 🚀 Ir directo (solo profesores) ----------
  let modoIr = sessionStorage.getItem('mpIr') !== '0';            // por defecto: activado
  const irActivo = () => profe() && modoIr;
  const irT = ov.querySelector('#mpIrT');
  function pintarIrT() {
    irT.style.display = profe() ? '' : 'none';
    irT.textContent = '🚀 Ir con un clic: ' + (modoIr ? 'SÍ' : 'NO');
    irT.className = modoIr ? '' : 'off';
    irT.title = modoIr ? 'Tocar un lugar te lleva directo. Toca para ver caminos en vez de ir.' : 'Tocar un lugar muestra el camino. Toca para ir directo con un clic.';
    const leg = ov.querySelector('#mpLeg');
    if (leg) leg.innerHTML = '📍 estás aquí · 🎯 destino · 🔒 cerrada<br>' + (irActivo() ? '🚀 Toca un lugar para ir directo' : 'Toca un lugar para ver cómo llegar') + ' · arrastra para moverte';
  }
  irT.onclick = () => { modoIr = !modoIr; sessionStorage.setItem('mpIr', modoIr ? '1' : '0'); pintarIrT(); panel(); };
  // casilla donde aparecer al llegar: la misma donde deja una puerta que entra a ese lugar
  function llegadaA(id) {
    const raw = MAPS[id] ? id : Object.keys(MAPS).find(k => norm(k) === id);
    if (!raw) return null;
    const cand = [];
    Object.keys(MAPS).forEach(a => { if (a === raw) return; const W = MAPS[a].warps || {};
      Object.keys(W).forEach(k => { const w = W[k]; if (w && w[0] === raw && Number.isFinite(w[1]) && Number.isFinite(w[2])) cand.push({ from: a, x: w[1], y: w[2], dir: w[3] || 'down' }); }); });
    // se prefiere una entrada desde un lugar que se ve en el mapa (no una sala interna)
    const c = cand.find(e => G && G.nodos[norm(e.from)] && norm(e.from) !== norm(raw)) || cand[0];
    if (c) return { map: raw, x: c.x, y: c.y, dir: c.dir };
    const rows = MAPS[raw].rows || [];                               // sin puertas de entrada: la primera casilla libre del centro
    for (let r = 0; r < rows.length; r++) { const y = (Math.floor(rows.length / 2) + r) % rows.length, x = rows[y].indexOf('.'); if (x >= 0) return { map: raw, x, y, dir: 'down' }; }
    return null;
  }
  // 🌀 estado del transportador del estudiante (null si no tiene uno)
  const tpE = () => { const t = window.TRANSPORTADOR; const e = t && t.estado(); return !profe() && e && e.tiene ? e : null; };
  function pintarTp() {
    const b = ov.querySelector('#mpTpB'), e = tpE();
    if (!e) { b.style.display = 'none'; return; }
    b.style.display = '';
    b.textContent = e.enCaja ? '🌀 ☀️ cargando en el camping' : '🌀 Transportador ⚡ ' + e.cargas + '/' + e.max + (e.puesto ? '' : ' (no puesto)');
  }
  // por qué no se puede usar ahora (o '' si se puede)
  function tpMotivo(e, id) {
    if (e.enCaja) return '☀️ Está cargándose en la caja solar del 🏕️ camping.';
    if (!e.puesto) return 'Ponte el 🌀 transportador para usarlo (☰ Menú → Mis skins).';
    if (e.cargas <= 0) return '🪫 Sin batería: déjalo en la ☀️ caja solar del 🏕️ camping (1 hora).';
    // cerrado para el estudiante: el mejor camino igual pasa por una puerta con 🔒 (ej. la escalera al 1.er piso)
    const r = G && ruta(cur, id, G.ady), lk = r && r.find(x => x.lock);
    if (lk) return '🔒 Ese lugar todavía está cerrado para ti (' + lk.lock.replace(/^Necesitas/, 'necesitas') + ').';
    return '';
  }
  async function teletransportar(id) {
    const e = tpE(); if (!e || tpMotivo(e, id)) return;
    const l = llegadaA(id); if (!l) return;
    if (destino === norm(id)) guiar(null);
    cerrar();
    await window.TRANSPORTADOR.usar(id, l);
  }
  function irA(id) {
    if (!profe()) return;
    const l = llegadaA(id);
    if (!l) { if (typeof toast === 'function') toast('No pude ir a ese lugar 🤔'); return; }
    if (destino === norm(id)) guiar(null);
    cerrar();
    try { warp(l.map, l.x, l.y, l.dir); } catch (e) { return; }
    if (typeof toast === 'function') setTimeout(() => toast('🚀 Llegaste a ' + emoji(id) + ' ' + nombre(id)), 300);
  }

  // ---------- Panel del costado ----------
  function elegir(id) {
    if (irActivo() && id !== norm(cur)) { irA(id); return; }      // 🚀 profesor con «Ir con un clic»
    sel = id === norm(cur) ? null : id;
    dibujar(); panel();
  }
  function panel() {
    const aqui = norm(cur), fa = info(aqui), z = G.nodos[aqui] && ZONAS[G.nodos[aqui].z];
    let h = '<div class="mpCard"><h4>📍 ESTÁS EN</h4><div class="mpAqui"><span class="e">' + fa[0] + '</span><div>' + esc(fa[1]) +
      '<small>' + (z ? esc(z[0]) : '') + (profe() ? ' · 👩‍🏫 modo profesor' : '') + '</small></div></div></div>';
    if (sel) {
      const pasos = ruta(cur, sel, G.ady), fs = info(sel);
      h += '<div class="mpCard"><h4>🎯 CÓMO LLEGAR A</h4><div class="mpAqui" style="margin-bottom:8px"><span class="e">' + fs[0] + '</span><div>' + esc(fs[1]) + '</div></div>';
      if (!pasos) h += '<div class="mpNota">No encontré un camino desde aquí. 🤔</div>';
      else {
        const pv = pasosVisibles(pasos), bloq = pv.find(s => s.lock);
        h += '<div class="mpNota" style="margin-bottom:6px">' + (pv.length === 1 ? '¡Está al lado! Solo 1 puerta. 🚪' : 'Son ' + pv.length + ' puertas. 🚶') + '</div><ol class="mpPasos">';
        pv.forEach(s => { h += '<li class="' + (s.lock ? 'lock' : '') + '"><div>' + textoPaso(s) + (s.lock ? '<span class="lk">🔒 ' + esc(s.lock) + '</span>' : '') + '</div></li>'; });
        h += '<li class="fin"><div>¡Llegaste a ' + fs[0] + ' <b>' + esc(fs[1]) + '</b>! 🎉</div></li></ol>';
        if (profe() && G.cierres[sel] && G.cierres[sel].alum) h += '<div class="mpNota" style="margin-top:6px">🔑 ' + esc(G.cierres[sel].alum) + '.</div>';
        if (bloq) h += '<div class="mpNota" style="margin-top:6px">Puedes ir igual hasta la puerta: cuando tengas lo necesario se abre sola. 💪</div>';
        const tp = tpE(), mot = tp ? tpMotivo(tp, sel) : '';
        if (tp) h += '<div class="mpBt"><button class="tp" id="mpTp" type="button"' + (mot ? ' disabled' : '') + '>🌀 Teletransportarme (⚡ ' + tp.cargas + '/' + tp.max + ')</button></div>' + (mot ? '<div class="mpNota" style="margin-top:4px">' + esc(mot) + '</div>' : '');
        h += '<div class="mpBt">' + (profe() ? '<button class="ir" id="mpIrYa" type="button">🚀 Ir ahora</button>' : '') + '<button id="mpGo" type="button">🧭 Guiarme</button><button class="sec" id="mpOtro" type="button">↩ Otro lugar</button></div>';
      }
      h += '</div>';
    } else {
      h += '<div class="mpCard"><h4>¿A DÓNDE QUIERES IR?</h4>' + (irActivo()
        ? '<div class="mpIrQ"><input id="mpQ" type="search" placeholder="🚀 Escribe el lugar y Enter" value="' + esc(filtro) + '" autocomplete="off"><button id="mpIrQ" type="button">Ir</button></div><div class="mpNota" style="margin-top:4px">Escribe el lugar y presiona Enter, o toca un lugar del mapa o de la lista: vas directo. 🚀</div>'
        : '<input id="mpQ" type="search" placeholder="🔎 Buscar: biblioteca, baños… (Enter)" value="' + esc(filtro) + '" autocomplete="off">');
      const q = filtro.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
      let hay = false;
      Object.keys(ZONAS).concat([null]).forEach(zk => {
        const ids = Object.keys(G.nodos).filter(id => (G.nodos[id].z || null) === zk && (!q || info(id)[1].toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').includes(q)));
        if (!ids.length) return; hay = true;
        ids.sort((a, b) => G.nodos[a].y - G.nodos[b].y || G.nodos[a].x - G.nodos[b].x);
        h += '<div class="mpZ">' + (zk ? esc(ZONAS[zk][0]) : '📍 Otros') + '</div><div class="mpL">' +
          ids.map(id => { const c = G.cierres[id], lk = !profe() && c && c.todas; return '<button type="button" data-ir="' + id + '" class="' + (id === aqui ? 'aqui' : '') + '">' + info(id)[0] + ' ' + esc(info(id)[1]) + (id === aqui ? ' 📍' : lk ? ' 🔒' : '') + '</button>'; }).join('') + '</div>';
      });
      if (!hay) h += '<div class="mpNota" style="margin-top:8px">No encontré ese lugar. Prueba con otra palabra. 🔎</div>';
      if (destino) h += '<div class="mpBt"><button class="sec" id="mpStop" type="button">✖ Quitar guía hacia ' + esc(nombre(destino)) + '</button></div>';
      h += '</div>';
    }
    side.innerHTML = h; side.scrollTop = 0;
    const q = side.querySelector('#mpQ');
    if (q) {
      q.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') cerrar(); if (e.key === 'Enter') { e.preventDefault(); primero(); } });
      q.addEventListener('input', () => { filtro = q.value; const pos = q.selectionStart; panel(); const n = side.querySelector('#mpQ'); n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} });
    }
    side.querySelectorAll('[data-ir]').forEach(b => b.onclick = () => { elegir(b.getAttribute('data-ir')); if (sel) centrar(sel); });
    const go = side.querySelector('#mpGo'); if (go) go.onclick = () => { guiar(sel); cerrar(); };
    const iy = side.querySelector('#mpIrYa'); if (iy) iy.onclick = () => irA(sel);
    const tpb = side.querySelector('#mpTp'); if (tpb) tpb.onclick = () => teletransportar(sel);
    const iq = side.querySelector('#mpIrQ'); if (iq) iq.onclick = () => primero();
    // Enter en el buscador: el primer lugar que coincide (profesor con «Ir con un clic»: va directo; si no, muestra el camino)
    function primero() {
      const b = side.querySelector('[data-ir]:not(.aqui)') || side.querySelector('[data-ir]');
      if (!b || !filtro.trim()) return;
      const id = b.getAttribute('data-ir');
      if (irActivo()) irA(id); else { elegir(id); if (sel) centrar(sel); }
    }
    const ot = side.querySelector('#mpOtro'); if (ot) ot.onclick = () => { sel = null; dibujar(); panel(); };
    const st = side.querySelector('#mpStop'); if (st) st.onclick = () => { guiar(null); panel(); };
  }

  // ---------- Abrir / cerrar ----------
  function abrir() {
    if (abierto) return;
    if (typeof talking !== 'undefined' && talking) return;
    lockPrevio = uiLock;
    if (lockPrevio && !cerrarMenuSiEsta()) return;     // hay otra ventana abierta (kiosko, mural…): no se encima
    abierto = true; uiLock = true;
    try { Object.keys(keys).forEach(k => keys[k] = false); } catch (e) {}
    construir();
    sel = destino && G.nodos[destino] && destino !== norm(cur) ? destino : null;
    filtro = '';
    ov.style.display = 'flex';
    pintarIrT(); pintarTp();
    if (window.TRANSPORTADOR && !profe()) window.TRANSPORTADOR.refrescar().then(() => { if (abierto) { pintarTp(); panel(); } });
    dibujar(); panel();
    requestAnimationFrame(() => { encuadrar(); if (sel) dibujar(); });
    try { if (window.SND) SND.play('door'); } catch (e) {}
  }
  function cerrarMenuSiEsta() {   // desde el ☰ Menú: se cierra el menú y se abre el mapa
    const pm = document.getElementById('pm');
    if (pm && pm.style.display === 'flex' && typeof closeMenu === 'function') { closeMenu(); lockPrevio = false; return true; }
    return false;
  }
  function cerrar() {
    if (!abierto) return;
    abierto = false; ov.style.display = 'none'; uiLock = lockPrevio;
    try { Object.keys(keys).forEach(k => keys[k] = false); } catch (e) {}
  }
  window.MAPA = { abrir, cerrar, guiar: id => guiar(id), ir: id => irA(id), nombre: id => { const i = INFO[norm(id)]; return i ? i[0] + ' ' + i[1] : id; } };
  ov.querySelector('#mpX').onclick = cerrar;
  ov.addEventListener('click', e => { if (e.target === ov) cerrar(); });
  addEventListener('keydown', e => {
    if (abierto && e.key === 'Escape') { cerrar(); return; }
    if (abierto && (e.key === 'm' || e.key === 'M') && !(e.target && /INPUT|TEXTAREA/.test(e.target.tagName))) { cerrar(); return; }
    if (!abierto && (e.key === 'm' || e.key === 'M') && !e.repeat && !uiLock && !(e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) && !e.target.isContentEditable) abrir();
  });
  // Profesores: el mapa se abre desde su ☰ Menú (public/menu_profe.js)

  // Botón en el ☰ Menú del jugador
  if (typeof renderMenu === 'function') {
    const _renderMenu = renderMenu;
    renderMenu = function () {
      _renderMenu.apply(this, arguments);
      try {
        const body = document.getElementById('pmBody'); if (!body || document.getElementById('pmMapa')) return;
        const sec = document.createElement('div'); sec.className = 'pmSec'; sec.id = 'pmMapa';
        sec.innerHTML = '<h4>🗺️ MAPA DEL COLEGIO</h4><div class="pmBt"><button type="button" id="pmMapaB">🗺️ Ver mapa · ¿dónde estoy?</button>' +
          (destino ? '<button type="button" id="pmMapaS">✖ Quitar guía 🧭</button>' : '') + '</div>';
        const first = body.querySelector('.pmSec'); if (first) first.after(sec); else body.prepend(sec);
        sec.querySelector('#pmMapaB').onclick = () => abrir();
        const s = sec.querySelector('#pmMapaS'); if (s) s.onclick = () => { guiar(null); renderMenu(); };
      } catch (e) {}
    };
  }

  // ---------- 🧭 Guía en el juego ----------
  let llegadaAviso = '';
  function guiar(id) {
    destino = id || null;
    if (destino) sessionStorage.setItem('mpDestino', destino); else sessionStorage.removeItem('mpDestino');
    if (destino && typeof toast === 'function') toast('🧭 ¡Sigue la flecha dorada hasta ' + emoji(destino) + ' ' + nombre(destino) + '!');
    actualizarGuia(true);
  }
  let rutaCache = null, rutaDe = '', tilesCache = [];
  function actualizarGuia(forzar) {
    if (!destino) { guia.style.display = 'none'; rutaCache = null; return; }
    if (norm(cur) === destino) {
      const n = nombre(destino), e = emoji(destino);
      guiar(null);
      if (typeof toast === 'function') toast('🎉 ¡Llegaste a ' + e + ' ' + n + '!');
      try { if (window.SND) SND.play('mission'); } catch (err) {}
      return;
    }
    if (forzar || rutaDe !== cur || !rutaCache) {
      const ady = grafo(); rutaCache = ruta(cur, destino, ady); rutaDe = cur;
      tilesCache = rutaCache && rutaCache.length ? (ady[cur] || []).filter(e => e.to === rutaCache[0].to) : [];
      if (!rutaCache) { guia.style.display = 'none'; return; }
      const pv = pasosVisibles(rutaCache), s = rutaCache[0];
      const sig = s.plataforma ? '🌀 plataforma' : (NIVEL[s.from] && NIVEL[s.to]) ? 'escalera ' + lado(s.from, s.x, s.y, s.to).split(' ')[0] : 'puerta ' + lado(s.from, s.x, s.y, s.to).split(' ')[0] + ' → ' + emoji(s.to) + ' ' + nombre(s.to);
      guia.innerHTML = '<span class="t">🧭 ' + emoji(destino) + ' ' + esc(nombre(destino)) + ' <small>· ' + pv.length + (pv.length === 1 ? ' puerta' : ' puertas') + ' · ' + esc(sig) + (s.lock ? ' 🔒' : '') + '</small></span>' +
        '<button type="button" class="m" title="Ver en el mapa">🗺️</button><button type="button" class="x" title="Quitar guía">✖</button>';
      guia.querySelector('.m').onclick = e => { e.stopPropagation(); abrir(); };
      guia.querySelector('.x').onclick = e => { e.stopPropagation(); guiar(null); };
      guia.style.display = 'flex';
    }
  }
  // flecha dorada sobre la próxima puerta (o en el borde de la pantalla si está lejos)
  function flecha(t) {
    g.clearRect(0, 0, 480, 352);
    if (!destino || !rutaCache || !rutaCache.length || abierto || uiLock || (typeof talking !== 'undefined' && talking)) return;   // no tapa conversaciones ni ventanas
    // de las casillas de esa puerta (ej. una escalera de 5) se apunta a la más cercana
    const s0 = rutaCache[0], tiles = tilesCache;
    let best = tiles[0] || s0, bd = Infinity;
    tiles.forEach(e => { const d = Math.abs(e.x - p.x) + Math.abs(e.y - p.y); if (d < bd) { bd = d; best = e; } });
    if (!MAP || !MAP[0]) return;
    const camX = Math.max(0, Math.min(MAP[0].length * T - 480, p.px + T / 2 - 240));
    const camY = Math.max(0, Math.min(MAP.length * T - 352, p.py + T / 2 - 176));
    const tx = best.x * T - camX, ty = best.y * T - camY, cx = tx + T / 2, cy = ty + T / 2;
    const dentro = cx > 6 && cx < 474 && cy > 6 && cy < 346;
    const pul = (Math.sin(t / 180) + 1) / 2;
    if (dentro) {
      g.save();
      g.strokeStyle = 'rgba(255,216,74,' + (0.55 + pul * 0.45) + ')'; g.lineWidth = 3;
      g.strokeRect(tx + 1.5 - pul * 2, ty + 1.5 - pul * 2, T - 3 + pul * 4, T - 3 + pul * 4);
      g.fillStyle = 'rgba(255,216,74,' + (0.12 + pul * 0.15) + ')'; g.fillRect(tx, ty, T, T);
      // la flecha va del lado de adentro del mapa (si la puerta está en el borde de arriba, la flecha va abajo apuntando hacia arriba)
      const [w, h] = [MAP[0].length, MAP.length];
      let ang = Math.PI / 2, ox = cx, oy = ty - 14 - pul * 6;                           // por defecto: arriba, apuntando hacia abajo
      if (best.y <= 1) { ang = -Math.PI / 2; oy = ty + T + 14 + pul * 6; }
      else if (best.x <= 0) { ang = Math.PI; ox = tx + T + 14 + pul * 6; oy = cy; }
      else if (best.x >= w - 1) { ang = 0; ox = tx - 14 - pul * 6; oy = cy; }
      else if (best.y >= h - 1) { ang = Math.PI / 2; oy = ty - 14 - pul * 6; }
      dibFlecha(ox, oy, ang, 1);
      g.restore();
    } else {
      const ccx = p.px + T / 2 - camX, ccy = p.py + T / 2 - camY;
      const ang = Math.atan2(cy - ccy, cx - ccx);
      const m = 26, ex = Math.max(m, Math.min(480 - m, cx)), ey = Math.max(m + 18, Math.min(352 - m, cy));
      dibFlecha(ex - Math.cos(ang) * pul * 5, ey - Math.sin(ang) * pul * 5, ang, 1.1);
    }
    // flechita chica junto al jugador que indica hacia dónde ir
    const px = p.px + T / 2 - camX, py = p.py - camY - 4;
    if (bd > 2) { const a2 = Math.atan2(cy - (py + 20), cx - px); dibFlecha(px + Math.cos(a2) * 22, py + 20 + Math.sin(a2) * 22, a2, 0.45); }
  }
  function dibFlecha(x, y, ang, sc) {
    g.save(); g.translate(x, y); g.rotate(ang); g.scale(sc, sc);
    g.beginPath(); g.moveTo(14, 0); g.lineTo(-2, -12); g.lineTo(-2, -5); g.lineTo(-14, -5); g.lineTo(-14, 5); g.lineTo(-2, 5); g.lineTo(-2, 12); g.closePath();
    g.fillStyle = '#ffd84a'; g.strokeStyle = '#3a2200'; g.lineWidth = 3; g.lineJoin = 'round'; g.stroke(); g.fill();
    g.fillStyle = '#fff3c4'; g.fillRect(-12, -3, 10, 2);
    g.restore();
  }
  let ultimo = '';
  (function bucle(t) {
    try {
      if (destino && cur !== ultimo) { ultimo = cur; actualizarGuia(true); }
      flecha(t || 0);
    } catch (e) {}
    requestAnimationFrame(bucle);
  })();
  if (destino) setTimeout(() => actualizarGuia(true), 600);
})();
