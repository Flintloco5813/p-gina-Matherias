// ===== CONVIVENCIA EN EL MUNDO · SITUACIONES SORPRESA (etapa 1) =====
// Se carga al final de index.html, DESPUÉS de sala_convivencia.js y pasillo_talleres.js:
//   <script src="convivencia_mundo.js"></script>
// Usa del juego: MAPS, MAP, cur, p, T, V, ctx, rect, frame, me, say, toast, talking, uiLock, locked, keys, DIRS, solid,
//   drawHud, drawBubble, PAPELES.
//
// Cómo funciona:
//  · Mientras el estudiante recorre el colegio (hall, 1.er y 3.er piso, baños, patio, pasillo de talleres y pasillo de
//    computación), cada cierto tiempo aparece SOLA una situación cerca de él: alguien solo en el recreo, cosas caídas
//    que nadie recoge, un grupo rayando la pared, un apodo, un video sin permiso, un rumor…
//  · NUNCA aparecen fuera del colegio (laberinto, camping, rincón de calma, nave, pista…) ni dentro de las salas de clase.
//  · Los personajes y los nombres salen al azar, y el lugar también: nunca es igual dos veces.
//  · Al acercarse, se ve la escena y el estudiante decide: intervenir, avisar a un adulto, ignorar o sumarse.
//  · El servidor (convivencia_mundo.js) dice qué tan buena fue la decisión, qué pasó después y si gana 1 📝.
//    Nunca se quitan puntos y nada de esto se muestra a los demás jugadores.
(function () {
  'use strict';
  if (window.CONV_MUNDO) return;

  const LUGARES = ['pasillo', 'piso2', 'piso3', 'banos', 'patio', 'pasillo_talleres', 'pasillo_compu'];   // solo dentro del colegio
  const PRIMERA = [40, 75], SIGUIENTES = [100, 200];   // segundos de juego (en esos lugares) antes de la próxima situación
  const ESPERA_MAX = 120000;                           // si nadie se acerca en 2 minutos, la situación se disuelve sola
  const NOMBRES = [
    ['Bruno', '#3498db', '#2d1b0e'], ['Martina', '#e84393', '#5a2d0c'], ['Tomás', '#16a085', '#111'], ['Josefa', '#9b59b6', '#3b2412'],
    ['Vicente', '#e67e22', '#2d1b0e'], ['Emilia', '#1abc9c', '#a0522d'], ['Diego', '#34495e', '#111'], ['Trinidad', '#c0392b', '#2d1b0e'],
    ['Maximiliano', '#27ae60', '#d4a017'], ['Florencia', '#f39c12', '#111'], ['Gaspar', '#8e44ad', '#5a2d0c'], ['Antonella', '#2980b9', '#3b2412'],
    ['Joaquín', '#d35400', '#111'], ['Amanda', '#00b894', '#2d1b0e'], ['Cristóbal', '#6c5ce7', '#a0522d'], ['Isidora', '#e17055', '#111'],
    ['Lucas', '#0984e3', '#d4a017'], ['Agustina', '#fd79a8', '#2d1b0e'], ['Benjamín', '#2d3436', '#5a2d0c'], ['Renata', '#00cec9', '#3b2412']
  ];

  const $ = id => document.getElementById(id);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const mezclar = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const escT = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const snd = n => { try { if (window.SND) SND.play(n); } catch (e) {} };
  const esEstudiante = () => sessionStorage.getItem('rol') === 'estudiante';
  const hayRol = () => !!sessionStorage.getItem('rol');

  // ---------------------------------------------------------------------------------------------
  //  ESTADO
  // ---------------------------------------------------------------------------------------------
  let SIT = [];                 // situaciones (vienen del servidor, sin las respuestas)
  let A = null;                 // situación activa: { s, map, actores, vic, ags, nom, t0, fase, emo, prop, burla, resultado }
  let acumulado = 0, espera = rnd(...PRIMERA) * 1000, ultimoTick = performance.now();
  let recientes = [];
  try { recientes = JSON.parse(sessionStorage.getItem('cmRecientes') || '[]'); } catch (e) {}

  async function cargar(intento) {
    try {
      const d = await (await fetch('/api/conv-mundo/situaciones')).json();
      SIT = (d && d.situaciones) || [];
    } catch (e) { if ((intento || 0) < 5) setTimeout(() => cargar((intento || 0) + 1), 5000 * ((intento || 0) + 1)); }
  }
  cargar(0);

  const llenar = (t, nom) => String(t || '').replace(/\{v\}/g, nom.v).replace(/\{a2\}/g, nom.a2).replace(/\{a\}/g, nom.a);

  // ---------------------------------------------------------------------------------------------
  //  ¿DÓNDE PUEDE APARECER?
  // ---------------------------------------------------------------------------------------------
  function libre(x, y) {
    if (y < 1 || x < 1 || y >= MAP.length - 1 || x >= MAP[0].length - 1) return false;
    if (MAP[y][x] !== '.' || solid(x, y)) return false;
    if (p.x === x && p.y === y) return false;
    const W = MAPS[cur].warps || {};
    for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const xx = x + dx, yy = y + dy, c = (MAP[yy] || '')[xx];
      if (W[xx + ',' + yy] || c === 'E' || c === 'X' || c === 'S') return false;   // ni frente a puertas ni escaleras
    }
    if (cur === 'pasillo' && typeof PAPELES !== 'undefined' && PAPELES.some(([a, b]) => a === x && b === y)) return false;
    return true;
  }
  const dist = (ax, ay, bx, by) => Math.abs(ax - bx) + Math.abs(ay - by);
  const hacia = (de, a) => Math.abs(a.x - de.x) >= Math.abs(a.y - de.y) ? (a.x > de.x ? 'right' : 'left') : (a.y > de.y ? 'down' : 'up');

  // Busca casillas para todos los personajes de la situación, cerca del jugador y dentro de la pantalla
  function ubicar(s) {
    const nAg = (s.actores && s.actores.agresores) || 0, conVic = !!(s.actores && s.actores.victima);
    const cand = [];
    for (let y = 1; y < MAP.length - 1; y++) for (let x = 1; x < MAP[0].length - 1; x++) {
      const d = dist(x, y, p.x, p.y);
      if (d < 3 || d > 7 || Math.abs(x - p.x) > 6 || Math.abs(y - p.y) > 4) continue;
      if (!libre(x, y)) continue;
      if (s.pared && !'#L'.includes((MAP[y - 1] || '')[x])) continue;   // rayado: hace falta una pared o casilleros arriba
      cand.push([x, y]);
    }
    for (const [x, y] of mezclar(cand)) {
      const usados = [[x, y]], ok = (a, b) => libre(a, b) && !usados.some(u => u[0] === a && u[1] === b) && !(a === p.x && b === p.y);
      let vic = null; const ags = [];
      if (s.pared) {   // todos frente a la pared, uno al lado del otro
        const fila = [[x + 1, y], [x - 1, y], [x + 2, y], [x - 2, y]].filter(([a, b]) => ok(a, b) && '#L'.includes((MAP[b - 1] || '')[a]));
        if (fila.length < nAg - 1) continue;
        ags.push({ x, y, dir: 'up' }); fila.slice(0, nAg - 1).forEach(([a, b]) => { usados.push([a, b]); ags.push({ x: a, y: b, dir: 'up' }); });
      } else {
        if (conVic) vic = { x, y, dir: 'down' };
        const base = conVic ? vic : { x, y };
        if (!conVic) ags.push({ x, y, dir: 'right' });
        const vecinos = mezclar([[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]]).sort((a, b) => (Math.abs(a[0]) + Math.abs(a[1])) - (Math.abs(b[0]) + Math.abs(b[1])));
        for (const [dx, dy] of vecinos) {
          if (ags.length >= nAg) break;
          const a = base.x + dx, b = base.y + dy;
          if (ok(a, b)) { usados.push([a, b]); ags.push({ x: a, y: b, dir: 'down' }); }
        }
        if (ags.length < nAg) continue;
        if (conVic) { ags.forEach(g => { g.dir = hacia(g, vic); }); if (ags[0]) vic.dir = hacia(vic, ags[0]); }
        else if (ags[1]) { ags[0].dir = hacia(ags[0], ags[1]); ags[1].dir = hacia(ags[1], ags[0]); }
      }
      return { vic, ags };
    }
    return null;
  }

  // ---------------------------------------------------------------------------------------------
  //  APARECER Y DESAPARECER
  // ---------------------------------------------------------------------------------------------
  function crear(s, forzado) {
    const pos = ubicar(s);
    if (!pos) return false;
    const nombres = mezclar(NOMBRES);
    const nom = { v: nombres[0][0], a: nombres[1][0], a2: nombres[2][0] };
    const npc = (n, o, rol) => ({
      name: n[0], body: n[1], hair: n[2], x: o.x, y: o.y, dir: o.dir, _cm: rol,
      script: () => guionActor(rol)
    });
    const actores = [];
    const vic = pos.vic ? npc(nombres[0], pos.vic, 'victima') : null;
    if (vic) actores.push(vic);
    const ags = pos.ags.map((o, i) => npc(nombres[1 + i], o, 'agresor'));
    actores.push(...ags);
    (MAPS[cur].npcs = MAPS[cur].npcs || []).push(...actores);
    const ancla = vic || ags[0];
    const prop = s.prop === 'cuadernos' ? { tipo: 'cuadernos', x: ancla.x, y: ancla.y, piezas: Array.from({ length: 6 }, () => [rnd(-18, 34), rnd(-10, 30), Math.floor(rnd(0, 5))]) }
      : s.prop === 'rayado' ? { tipo: 'rayado', tiles: ags.map(g => [g.x, g.y - 1]), trazos: ags.map(() => Array.from({ length: 5 }, () => [rnd(3, 26), rnd(5, 24), rnd(-10, 10), rnd(-6, 6), Math.floor(rnd(0, 4))])) }
      : s.prop === 'celular' ? { tipo: 'celular' } : null;
    const emo = new Map();
    if (vic && s.emotes && s.emotes.victima) emo.set(vic, s.emotes.victima);
    ags.forEach(g => { if (s.emotes && s.emotes.agresor) emo.set(g, s.emotes.agresor); });
    A = { s, map: cur, actores, vic, ags, ancla, nom, t0: Date.now(), fase: 'espera', emo, prop, burla: null, proxBurla: Date.now() + 1200, resultado: null };
    recientes = [s.id].concat(recientes.filter(r => r !== s.id)).slice(0, 4);
    try { sessionStorage.setItem('cmRecientes', JSON.stringify(recientes)); } catch (e) {}
    if (!forzado) { toast('👀 Algo está pasando cerca de ti… ' + s.icono); snd('blip'); }
    return true;
  }
  function quitar() {
    if (!A) return;
    const m = MAPS[A.map]; if (m && m.npcs) m.npcs = m.npcs.filter(n => !A.actores.includes(n));
    A = null;
  }
  function quitarActores(lista) {
    if (!A) return;
    const m = MAPS[A.map]; if (m && m.npcs) m.npcs = m.npcs.filter(n => !lista.includes(n));
    A.actores = A.actores.filter(n => !lista.includes(n));
    lista.forEach(n => A.emo.delete(n));
  }
  function intentar(forzarId) {
    const enLugar = SIT.filter(s => s.lugares.includes(cur));
    if (!enLugar.length) return false;
    let lista = forzarId ? enLugar.filter(s => s.id === forzarId) : enLugar.filter(s => !recientes.includes(s.id));
    if (!lista.length) lista = enLugar;
    for (const s of mezclar(lista)) if (crear(s, !!forzarId)) return true;
    return false;
  }

  // ---------------------------------------------------------------------------------------------
  //  LA ESCENA Y LA DECISIÓN
  // ---------------------------------------------------------------------------------------------
  function guionActor(rol) {
    if (!A) return { lines: ['…'] };
    if (A.fase === 'espera' || A.fase === 'escena' || A.fase === 'pausa') return { lines: A.s.escena.map(t => llenar(t, A.nom)), onEnd: abrirPanel };
    const v = A.resultado && A.resultado.valor;
    if (rol === 'victima') return { lines: [v === 'bien' ? '¡Gracias! De verdad me ayudaste. 😊' : v === 'mal' ? '…' : 'Ah… está bien. No importa.'] };
    return { lines: [v === 'bien' ? 'Ya, ya… entendimos.' : 'Jajaja, ¿qué miras?'] };
  }
  function iniciar() {
    if (!A || A.fase !== 'espera') return;
    A.fase = 'escena';
    p.dir = hacia(p, A.ancla);
    say('👀 ' + A.s.titulo, A.s.escena.map(t => llenar(t, A.nom)), abrirPanel);
  }

  const css = document.createElement('style');
  css.textContent = `
  #cmx{position:fixed;inset:0;z-index:39;display:none;align-items:center;justify-content:center;background:rgba(10,6,30,.72);padding:10px}
  #cmBox{width:min(560px,100%);max-height:100%;overflow:auto;background:linear-gradient(180deg,#2d1f5c,#1d1440);color:#fff;border:4px solid #b388ff;
    border-radius:6px;box-shadow:0 0 0 4px #2a1650,8px 10px 0 4px #00000077;font-family:"Courier New",monospace;padding:12px}
  #cmBox h3{margin:0 0 8px;font-family:"Press Start 2P",monospace;font-size:11px;line-height:1.5;color:#e2d4ff;text-shadow:2px 2px 0 #000;display:flex;gap:8px;align-items:center}
  #cmBox h3 .x{margin-left:auto;font:inherit;font-family:"Courier New",monospace;font-weight:bold;font-size:13px;padding:3px 9px;border:2px solid #fff;border-radius:6px;background:#5b4691;color:#fff;cursor:pointer}
  #cmBox .esc{background:#120c2c;border:2px solid #4b3b8f;border-radius:4px;padding:9px;margin-bottom:8px;font-size:13px;line-height:1.45;color:#e6ddff}
  #cmBox .pr{font-weight:bold;color:#ffd84a;margin:6px 0;font-size:14px}
  #cmBox .ops{display:grid;gap:6px}
  #cmBox .op{font:inherit;font-weight:bold;font-size:13px;line-height:1.35;text-align:left;color:#fff;background:#3c2d7a;border:2px solid #8e7be0;border-radius:6px;padding:8px 10px;cursor:pointer;box-shadow:0 3px 0 #120c2c}
  #cmBox .op:hover,#cmBox .op.sel{background:#5240a0;border-color:#ffd84a}
  #cmBox .op:disabled{opacity:.5;cursor:wait}
  #cmBox .res{border:3px solid #2ecc71;border-radius:6px;padding:10px;background:#10291f;margin-bottom:8px}
  #cmBox .res.regular{border-color:#f1c40f;background:#2e2810}
  #cmBox .res.mal{border-color:#e17055;background:#2e1616}
  #cmBox .res h4{margin:0 0 6px;font-size:15px}
  #cmBox .res p{margin:5px 0;font-size:13px;line-height:1.45}
  #cmBox .res .q{color:#9fe8ff;font-style:italic}
  #cmBox .go{font:inherit;font-weight:bold;font-size:14px;color:#fff;background:#1e6b45;border:2px solid #2ecc71;border-radius:6px;padding:8px 14px;cursor:pointer;box-shadow:0 3px 0 #120c2c}
  #cmBox .nota{font-size:11px;color:#b9a9e8;margin-top:8px;line-height:1.35}`;
  document.head.appendChild(css);
  const cmx = document.createElement('div');
  cmx.id = 'cmx'; cmx.innerHTML = '<div id="cmBox"></div>';
  document.body.appendChild(cmx);
  const box = () => $('cmBox');
  let panelAbierto = false, selOp = 0;

  function abrirPanel() {
    if (!A || panelAbierto) return;
    A.fase = 'panel'; panelAbierto = true;
    uiLock = true; try { DIRS.forEach(k => { keys[k] = false; }); } catch (e) {}
    const ops = mezclar(A.s.opciones);
    box().innerHTML =
      '<h3><span>' + A.s.icono + '</span><span>' + escT(A.s.titulo) + '</span><button class="x" id="cmX" title="Ahora no">✖</button></h3>' +
      '<div class="esc">' + A.s.escena.map(t => escT(llenar(t, A.nom))).join('<br>') + '</div>' +
      '<div class="pr">' + escT(A.s.pregunta || '¿Qué haces?') + '</div>' +
      '<div class="ops">' + ops.map((o, i) => '<button class="op" data-o="' + o.id + '">' + (i + 1) + '. ' + escT(llenar(o.texto, A.nom)) + '</button>').join('') + '</div>' +
      '<div class="nota">Lo que decidas aquí es solo tuyo: nadie más lo ve. 💜</div>';
    cmx.style.display = 'flex';
    selOp = 0; marcar();
    box().querySelectorAll('.op').forEach(b => { b.onclick = () => decidir(b.dataset.o); });
    $('cmX').onclick = () => cerrarPanel(true);
  }
  function marcar() {
    const bs = [...box().querySelectorAll('.op')];
    bs.forEach((b, i) => b.classList.toggle('sel', i === selOp));
    if (bs[selOp]) try { bs[selOp].focus({ preventScroll: true }); } catch (e) {}
  }
  function cerrarPanel(cancelado) {
    cmx.style.display = 'none'; panelAbierto = false; uiLock = false;
    try { DIRS.forEach(k => { keys[k] = false; }); } catch (e) {}
    if (A && cancelado && A.fase === 'panel') A.fase = 'pausa';   // sigue ahí: puedes volver a hablarles con Espacio
  }

  async function decidir(opId) {
    if (!A) return;
    box().querySelectorAll('.op').forEach(b => { b.disabled = true; });
    let d = null;
    try {
      const r = await fetch('/api/conv-mundo/decidir', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: esEstudiante() ? (localStorage.getItem('rpgUserId') || '') : '', situacion: A.s.id, opcion: opId, lugar: A.map, personaje: A.vic ? A.vic.name : (A.s.id === 'rumor' ? A.nom.v : '') })
      });
      d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || 'Error de conexión');
    } catch (e) {
      box().querySelectorAll('.op').forEach(b => { b.disabled = false; });
      toast('⚠️ ' + e.message);
      return;
    }
    A.resultado = d; A.fase = 'resultado';
    try { window.dispatchEvent(new CustomEvent('conv-mundo-decision', { detail: { valor: d.valor } })); } catch (e) {}
    if (d.player) { me = d.player; try { drawHud(); } catch (e) {} }
    const cab = d.valor === 'bien' ? '💚 ¡Buena decisión!' : d.valor === 'regular' ? '🟡 Podías hacer más' : '💭 Detente a pensar';
    const preg = d.reparar ? '' : d.valor === 'mal' ? '<p class="q">¿Cómo crees que se sintió ' + escT(A.s.actores && A.s.actores.victima ? A.nom.v : 'la otra persona') + '? ¿Qué harías distinto la próxima vez?</p>'
      : d.valor === 'regular' ? '<p class="q">La próxima vez, ¿qué podrías hacer para ayudar?</p>' : '';
    box().innerHTML =
      '<h3><span>' + A.s.icono + '</span><span>' + escT(A.s.titulo) + '</span></h3>' +
      '<div class="res ' + escT(d.valor) + '"><h4>' + cab + '</h4>' +
      '<p><b>Lo que pasó:</b> ' + escT(llenar(d.consecuencia, A.nom)) + '</p>' +
      '<p>' + escT(llenar(d.feedback, A.nom)) + '</p>' + preg +
      (d.reward ? '<p style="color:#ffd84a"><b>+' + d.reward + ' 📝 anotación positiva</b></p>' : '') + '</div>' +
      (d.reparar
        ? '<div class="esc">🩹 Aquí no se quitan puntos: <b>lo importante es reparar</b>. Equivocarse es parte de aprender; lo que hacemos después es lo que cuenta.</div>' +
          '<div class="ops"><button class="op" id="cmRep">1. 🩹 Reparar lo que pasó</button><button class="op" id="cmOk">2. Continuar sin reparar</button></div>'
        : '<button class="go" id="cmOk">Continuar ▶</button>');
    snd(d.valor === 'bien' ? (d.reward ? 'mission' : 'correct') : d.valor === 'mal' ? 'wrong' : 'click');
    if (d.reward) toast('📝 +1 anotación positiva por cuidar la convivencia 💚');
    $('cmOk').onclick = () => { cerrarPanel(false); reaccion(); };
    if (d.reparar) { $('cmRep').onclick = menuReparar; selOp = 0; marcar(); }
    else setTimeout(() => { try { $('cmOk').focus({ preventScroll: true }); } catch (e) {} }, 30);
  }

  // ---------------------------------------------------------------------------------------------
  //  REPARAR (etapa 4): disculpa · reparar el daño · reflexionar. No se quita nada: se aprende a reparar.
  // ---------------------------------------------------------------------------------------------
  const afectado = () => llenar(A.resultado.reparar.afectado, A.nom);
  const llenarO = t => llenar(t, A.nom).replace(/\{o\}/g, afectado());
  async function paso(camino, paso, opcion) {
    const r = await fetch('/api/conv-mundo/reparar-paso', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: esEstudiante() ? (localStorage.getItem('rpgUserId') || '') : '', t: A.resultado.t, situacion: A.s.id, camino, paso, opcion })
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || 'Error de conexión');
    return d;
  }
  function cabRep(sub) {
    return '<h3><span>🩹</span><span>Reparar</span></h3>' + (sub ? '<div class="esc">' + sub + '</div>' : '');
  }
  function pintarOps(titulo, ops, alElegir, extra) {
    box().innerHTML = cabRep(extra || '') + '<div class="pr">' + escT(titulo) + '</div>' +
      '<div class="ops">' + ops.map((o, i) => '<button class="op" data-i="' + i + '">' + (i + 1) + '. ' + escT(llenarO(o.texto)) + '</button>').join('') + '</div><div id="cmFb"></div>';
    box().querySelectorAll('.op').forEach(b => { b.onclick = () => alElegir(ops[+b.dataset.i], b); });
    selOp = 0; marcar();
  }
  function fallo(b, texto) {
    snd('wrong'); b.disabled = true; b.classList.remove('sel');
    $('cmFb').innerHTML = '<div class="res regular" style="margin-top:8px"><p>' + escT(texto) + '</p><p class="q">Inténtalo de nuevo. 💪</p></div>';
    const libres = [...box().querySelectorAll('.op')]; selOp = Math.max(0, libres.findIndex(x => !x.disabled)); marcar();
  }
  function menuReparar() {
    const R = A.resultado.reparar;
    box().innerHTML = cabRep('Elige cómo quieres reparar lo que pasó con <b>' + escT(afectado()) + '</b>. Cualquiera de los tres caminos sirve.') +
      '<div class="ops">' +
      '<button class="op" data-c="disculpa">1. 🙏 Pedir disculpas a ' + escT(afectado()) + '</button>' +
      '<button class="op" data-c="accion">2. 🧹 Ayudar a reparar el daño: ' + escT(llenarO(R.accion.texto)) + '</button>' +
      '<button class="op" data-c="reflexion">3. 💭 Reflexionar: ¿qué sintió ' + escT(afectado()) + '?</button></div>';
    box().querySelectorAll('[data-c]').forEach(b => { b.onclick = () => ({ disculpa: repDisculpa, accion: repAccion, reflexion: repReflexion })[b.dataset.c](); });
    selOp = 0; marcar();
  }
  function repDisculpa() {
    const ops = mezclar(A.resultado.reparar.disculpas);
    pintarOps('¿Cómo le pides disculpas?', ops, async (o, b) => {
      try { const d = await paso('disculpa', 1, o.id); if (d.correcta) reparado('disculpa', d); else fallo(b, d.feedback); }
      catch (e) { toast('⚠️ ' + e.message); }
    }, 'Una disculpa de verdad repara. Elige la que sea sincera.');
  }
  async function repAccion() {
    try { const d = await paso('accion', 1); reparado('accion', d); } catch (e) { toast('⚠️ ' + e.message); }
  }
  function repReflexion() {
    const R = A.resultado.reparar;
    pintarOps('¿Cómo crees que se sintió ' + afectado() + '?', mezclar(R.emociones), async (o, b) => {
      try {
        const d = await paso('reflexion', 1, o.id);
        if (!d.correcta) { fallo(b, d.feedback); return; }
        snd('correct');
        pintarOps('Y la próxima vez que pase algo así, ¿qué harás?', mezclar(R.proxima), async o2 => {
          try { reparado('reflexion', await paso('reflexion', 2, o2.id)); } catch (e) { toast('⚠️ ' + e.message); }
        }, '✅ ' + escT(d.feedback));
      } catch (e) { toast('⚠️ ' + e.message); }
    }, 'Ponerse en el lugar del otro también repara.');
  }
  function reparado(camino, d) {
    A.reparado = camino;
    snd('mission');
    const hayVinculo = !!(A.vic || A.s.id === 'rumor');
    box().innerHTML = cabRep() +
      '<div class="res"><h4>💚 ¡Reparaste lo que pasó!</h4>' +
      (d.feedback ? '<p>' + escT(llenarO(d.feedback)) + '</p>' : '') +
      (d.mensaje ? '<p>' + escT(llenarO(d.mensaje)) + '</p>' : '') +
      (hayVinculo ? '<p style="color:#9fe8ff"><b>🤝 Recuperaste el vínculo con ' + escT(afectado()) + '.</b></p>' : '') +
      '<p class="q">Todos nos equivocamos. Reparar es lo que hace a un buen compañero.</p></div>' +
      '<button class="go" id="cmOk">Continuar ▶</button>';
    toast('🩹 ¡Reparaste lo que pasó! 💚');
    const ok = $('cmOk'); ok.onclick = () => { cerrarPanel(false); reaccion(); };
    setTimeout(() => { try { ok.focus({ preventScroll: true }); } catch (e) {} }, 30);
  }

  // Lo que pasa en el mundo después de decidir (y de reparar)
  function reaccion() {
    if (!A) return;
    A.fase = 'reaccion'; A.burla = null;
    const v = A.resultado.valor, yo = A;
    const tras = (ms, f) => setTimeout(() => { if (A === yo) f(); }, ms);
    if (A.reparado) {
      if (A.vic) { A.emo.set(A.vic, '🙂'); A.burla = { n: A.vic, texto: A.reparado === 'disculpa' ? 'Gracias por disculparte 💚' : 'Gracias 💚', hasta: Date.now() + 3000 }; }
      if (A.prop && A.prop.tipo === 'cuadernos' && A.reparado === 'accion') A.prop = null;
      if (A.prop && A.prop.tipo === 'rayado' && A.reparado === 'accion') A.prop = null;   // la pared quedó limpia
      tras(1500, () => quitarActores(A.ags.slice()));
      tras(6000, quitar);
    } else if (v === 'bien') {
      if (A.vic) A.emo.set(A.vic, '😊');
      A.ags.forEach(g => A.emo.set(g, '😶'));
      if (A.prop && A.prop.tipo === 'cuadernos') A.prop = null;   // las cosas ya están recogidas
      if (A.vic) A.burla = { n: A.vic, texto: '¡Gracias!', hasta: Date.now() + 2500 };
      tras(2200, () => quitarActores(A.ags.slice()));
      tras(6000, quitar);
    } else if (v === 'regular') {
      if (A.vic) A.emo.set(A.vic, '😞');
      tras(5000, quitar);
    } else {
      if (A.vic) A.emo.set(A.vic, '😢');
      A.ags.forEach(g => A.emo.set(g, '😂'));
      if (A.vic) tras(1800, () => quitarActores([A.vic]));
      tras(5000, quitar);
    }
  }

  // teclado del panel: flechas / números para elegir, Enter para confirmar, Esc para cerrar
  addEventListener('keydown', e => {
    if (!panelAbierto) return;
    const bs = [...box().querySelectorAll('.op:not(:disabled)')];
    if (e.key === 'Escape') {
      if (A && A.fase === 'panel') cerrarPanel(true);
      else if (A && A.fase === 'resultado') { cerrarPanel(false); reaccion(); }
      e.preventDefault(); return;
    }
    if (!bs.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      const todos = [...box().querySelectorAll('.op')];
      let k = selOp; for (let i = 0; i < todos.length; i++) { k = (k + (e.key === 'ArrowDown' ? 1 : todos.length - 1)) % todos.length; if (!todos[k].disabled) break; }
      selOp = k; marcar(); e.preventDefault();
    }
    const n = parseInt(e.key, 10);
    if (n >= 1) { const b = [...box().querySelectorAll('.op')][n - 1]; if (b && !b.disabled) { b.click(); e.preventDefault(); } }
  }, true);

  // ---------------------------------------------------------------------------------------------
  //  RELOJ: cuenta el tiempo de juego en el colegio y hace aparecer las situaciones
  // ---------------------------------------------------------------------------------------------
  function ocupado() {
    if (talking || uiLock || locked || panelAbierto || !hayRol()) return true;
    if (document.visibilityState !== 'visible') return true;
    if (window.SISMOS && SISMOS._S && SISMOS._S.active) return true;
    if (window.INCENDIO && INCENDIO.activo && INCENDIO.activo()) return true;
    if (window.LOGROS && LOGROS.MAPA && LOGROS.MAPA.activo) return true;   // minijuego en el mapa
    return false;
  }
  setInterval(() => {
    const ahora = performance.now(), dt = Math.min(1000, ahora - ultimoTick); ultimoTick = ahora;
    if (A) {
      if (cur !== A.map) { if (A.fase !== 'panel') quitar(); return; }   // cambiaste de lugar: la situación se disuelve
      if ((A.fase === 'espera' || A.fase === 'pausa') && Date.now() - A.t0 > ESPERA_MAX && !talking) { quitar(); return; }
      if (A.fase === 'espera' && !ocupado() && !p.moving && dist(p.x, p.y, A.ancla.x, A.ancla.y) <= 2) iniciar();
      if ((A.fase === 'espera' || A.fase === 'pausa') && Date.now() > A.proxBurla && A.ags.length && A.s.burlas && A.s.burlas.length) {
        A.burla = { n: pick(A.ags), texto: llenar(pick(A.s.burlas), A.nom), hasta: Date.now() + 2600 };
        A.proxBurla = Date.now() + rnd(5000, 8000);
      }
      return;
    }
    if (!SIT.length || !LUGARES.includes(cur) || ocupado()) return;
    acumulado += dt;
    if (acumulado < espera) return;
    if (intentar()) { acumulado = 0; espera = rnd(...SIGUIENTES) * 1000; }
    else acumulado = espera - 4000;   // no había espacio: vuelve a intentar en unos segundos
  }, 250);

  // ---------------------------------------------------------------------------------------------
  //  DIBUJO (debajo de los personajes: cosas caídas y rayados · encima: emociones, globos y celular)
  // ---------------------------------------------------------------------------------------------
  const COLS = ['#e74c3c', '#3498db', '#f1c40f', '#2ecc71', '#9b59b6'];
  function dibujarPiso() {
    if (!A || cur !== A.map || !A.prop) return;
    const pr = A.prop;
    if (pr.tipo === 'cuadernos') {
      pr.piezas.forEach(([dx, dy, c], i) => {
        const X = pr.x * T + dx, Y = pr.y * T + dy + 8;
        if (i % 3 === 2) { rect(X, Y + 4, 10, 2, '#f1c40f'); rect(X + 10, Y + 4, 2, 2, '#333'); }               // lápiz
        else { rect(X, Y, 12, 9, COLS[c]); rect(X + 1, Y + 1, 10, 1, 'rgba(255,255,255,.5)'); rect(X, Y + 8, 12, 1, 'rgba(0,0,0,.25)'); }   // cuaderno
      });
    }
    if (pr.tipo === 'rayado') {
      ctx.save(); ctx.lineWidth = 2; ctx.lineCap = 'round';
      pr.tiles.forEach(([tx, ty], i) => {
        (pr.trazos[i] || []).forEach(([x, y, dx, dy, c]) => {
          ctx.strokeStyle = ['#111', '#c0392b', '#2471a3', '#1e8449'][c];
          ctx.beginPath(); ctx.moveTo(tx * T + x, ty * T + y); ctx.quadraticCurveTo(tx * T + x + dx, ty * T + y - 6, tx * T + x + dx * 1.4, ty * T + y + dy); ctx.stroke();
        });
      });
      ctx.restore();
    }
  }
  const posN = n => ({ x: n.px === undefined ? n.x * T : n.px, y: n.py === undefined ? n.y * T : n.py });
  function dibujarArriba() {
    if (!A || cur !== A.map) return;
    ctx.save(); ctx.textAlign = 'center'; ctx.font = '16px sans-serif';
    const hablando = A.burla && Date.now() < A.burla.hasta ? A.burla.n : null;
    A.actores.forEach(n => {
      const e = A.emo.get(n); if (!e || n === hablando) return;
      const q = posN(n); ctx.fillText(e, q.x + 16, q.y - 4 + Math.sin(frame / 8 + n.x) * 2);
    });
    if (A.prop && A.prop.tipo === 'celular' && A.ags[0] && A.actores.includes(A.ags[0])) {   // celular grabando
      const q = posN(A.ags[0]);
      rect(q.x + 22, q.y + 10, 7, 11, '#222'); rect(q.x + 23, q.y + 11, 5, 8, '#5dade2');
      if ((frame >> 4) % 2) rect(q.x + 27, q.y + 11, 2, 2, '#e74c3c');
    }
    if (A.fase === 'espera' || A.fase === 'pausa') {   // marca suave en el piso para que se note dónde pasa algo
      const q = posN(A.ancla), k = 0.35 + 0.25 * Math.sin(frame / 10);
      ctx.strokeStyle = 'rgba(179,136,255,' + k.toFixed(2) + ')'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(q.x + 16, q.y + 29, 15, 5, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
    if (hablando && A.actores.includes(hablando)) { const q = posN(hablando); try { drawBubble(A.burla.texto, q.x + 16, q.y - 4); } catch (e) {} }
  }
  const base = window.CONVIVENCIA || (window.CONVIVENCIA = { drawMap() {}, drawTop() {} });
  const _dm = base.drawMap, _dt = base.drawTop;
  base.drawMap = function () { if (_dm) _dm.apply(this, arguments); try { dibujarPiso(); } catch (e) { console.error(e); } };
  base.drawTop = function () { if (_dt) _dt.apply(this, arguments); try { dibujarArriba(); } catch (e) { console.error(e); } };

  // Para pruebas y para que el equipo de convivencia revise cada situación: CONV_MUNDO.forzar('rayado')
  window.CONV_MUNDO = {
    LUGARES,
    situaciones: () => SIT.map(s => ({ id: s.id, titulo: s.titulo, lugares: s.lugares })),
    activa: () => A && { id: A.s.id, map: A.map, fase: A.fase },
    estado: () => A,   // 🧊 lo usa el 3D (hall3d.js) para mostrar las caritas, globos y objetos
    forzar(id) { if (A) quitar(); if (!LUGARES.includes(cur)) return 'Aquí no ocurren situaciones (solo dentro del colegio).'; return intentar(id) ? 'ok' : 'No cabe aquí: prueba en otro lugar.'; },
    quitar
  };
})();
