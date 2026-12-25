// ===== SALA DE SIMULACIÓN DE CONVIVENCIA ESCOLAR (3.er piso) =====
// Se carga DESPUÉS del script principal de index.html (<script src="sala_convivencia.js"></script>, después de sismos.js).
// Usa las variables del juego: MAPS, MAP, cur, p, T, ctx, rect, uiLock, talking, frame, me, drawHud, toast, say, isProf, drawBubble.
//
// Cómo funciona:
//  1. En la sala hay un profesor (Rodrigo) y compañeros. Al hablar con el profesor, él explica por qué es importante la sana convivencia.
//  2. Al final aparece el botón «🎭 ¡Elegir una misión!» con las MISIONES (simulaciones) disponibles:
//       · Misión 1 · El estuche desaparecido: el profesor sale de la sala y los compañeros empiezan a discutir.
//       · Misión 2 · La clase en silencio: el profesor explica una materia y algunos conversan aunque les pide silencio.
//       · Misión 3 · Piensa antes de publicar: ciberbullying, fotos sin permiso y comentarios en redes sociales.
//       · Misión 4 · El rumor: chismes dentro del colegio.
//       · Misión 5 · Nadie queda fuera: inclusión, equipos justos y juego limpio en el recreo.
//  3. Cada misión tiene varios ACTOS. En cada uno los compañeros hablan (globos sobre sus cabezas) y el estudiante elige qué hacer.
//     Si elige bien suma 1 📝 (el servidor paga una sola vez por acto). Si elige mal, ve por qué y lo intenta de nuevo.
//  4. Al terminar vuelve el profesor y se muestra un resumen con las "reglas de oro" de la convivencia.
// Los textos de los actos y las respuestas correctas viven en el servidor (convivencia.js, el de la carpeta del servidor).
(function () {
  const ROOM = 'convivencia';

  // ---------------------------------------------------------------------------------------------
  //  LA SALA Y LA PUERTA EN EL 3.er PISO
  // ---------------------------------------------------------------------------------------------
  const ROWS = [   // 23 × 11: todo corrido 4 casillas al centro
    '###########E###########',
    '#PRR...............RRP#',
    '#R....DD.DD.DD.DD....R#',
    '#R...................R#',
    '#M....DD.DD.DD.DD....M#',
    '#M...................M#',
    '#.....................#',
    '#6...................6#',
    '#6...R...........R...6#',
    '#P.q.P...........P.q.P#',
    '#######BBBBBBBBB#######'
  ];
  MAPS[ROOM] = {
    rows: ROWS, fl: ['#e6dcf7', '#d8cbf0'], wall: '#7d5fb5', trim: '#5f4691',
    hint: 'Sala de convivencia escolar 🤝 · habla con el profesor Rodrigo para empezar · salida arriba',
    warps: { '11,0': ['piso3', 4, 8, 'up'] }
  };
  // puerta nueva en la fila de abajo del 3.er piso (a la izquierda de la sala de sismos)
  const r9 = MAPS.piso3.rows[9];
  MAPS.piso3.rows[9] = r9.slice(0, 4) + 'E' + r9.slice(5);   // (3.er piso de 23 de ancho)
  MAPS.piso3.warps['4,9'] = [ROOM, 11, 1, 'down'];
  MAPS.piso3.hint += ' · 🤝 sala de convivencia (puerta de abajo, a la izquierda)';

  // ---------------------------------------------------------------------------------------------
  //  PERSONAJES
  // ---------------------------------------------------------------------------------------------
  const PROF_HOME = { x: 11, y: 8 };
  const CHAT = (name, body, hair, x, y, dir, lines) => ({ name, body, hair, x, y, dir, roam: 1, home: { x, y }, lines });
  const profesor = {
    name: 'Profesor Rodrigo', body: '#34495e', hair: '#2d1b0e', x: PROF_HOME.x, y: PROF_HOME.y, dir: 'down',
    go: true, btn: '🎭 ¡Elegir una misión!', onGo: () => menu(),
    lines: [
      '¡Hola! Soy el profesor Rodrigo 👨‍🏫. Bienvenido a la sala de convivencia escolar 🤝.',
      'La sana convivencia es aprender a vivir juntos con respeto: escuchar a los demás, hablar sin gritar, cuidar a quien lo pasa mal y resolver los problemas conversando.',
      'Cuando hay buena convivencia todos nos sentimos seguros y felices en el colegio, aprendemos mejor y nadie se siente solo ni agredido. 💛',
      'Los conflictos siempre aparecen, ¡es normal! Lo importante es no responder con gritos, insultos, burlas ni golpes: hay que parar, escuchar, buscar la verdad y pedir ayuda a un adulto cuando haga falta.',
      'Si sufres una agresión o ves que a alguien le hacen daño o se burlan de él o ella, no estás solo/a: avisa a un profesor, al inspector o a la psicóloga. Callar no ayuda. 🙋',
      'Ahora quiero ver cómo actuarías tú. Tengo cinco misiones para ti: un conflicto en la sala cuando yo salgo, el respeto al silencio mientras explico una clase, el ciberbullying (fotos sin permiso y comentarios en redes sociales), los chismes dentro del colegio y la inclusión en el recreo (que nadie quede fuera). ¡Tú eliges con cuál empezar!',
      'Cada decisión correcta te da 1 📝 anotación positiva. Si te equivocas, te explico por qué y puedes volver a intentarlo. ¿Listo/a?'
    ]
  };
  const camila = CHAT('Camila', '#e84393', '#2d1b0e', 8, 3, 'down', ['Aquí practicamos cómo resolver conflictos sin pelear. ¡Es más difícil de lo que parece! 😅']);
  const matias = CHAT('Matías', '#0984e3', '#111111', 14, 3, 'down', ['Dicen que lo más importante es escuchar antes de enojarse. Estoy practicando. 🙂']);
  const sofi = CHAT('Sofi', '#00b894', '#a0522d', 8, 5, 'down', ['Una regla de nuestro curso: pedir la palabra levantando la mano. ✋']);
  const joaquin = CHAT('Joaquín', '#6c5ce7', '#d4a017', 14, 5, 'down', ['Si alguien se burla de ti, avisa a un adulto. No es "acusar", es cuidarte y cuidar a los demás. 💛']);
  const tomas = CHAT('Tomás', '#fdcb6e', '#222222', 17, 3, 'down', ['Antes de grabar o subir un video de alguien hay que pedirle permiso. ¡Y si lo humilla, jamás se sube! 📵']);
  const valentina = CHAT('Valentina', '#a29bfe', '#8b4513', 5, 5, 'down', ['A mí me ayuda respirar hondo y contar hasta diez cuando me enojo. 🌬️']);
  const ALUMNOS = [camila, matias, sofi, joaquin, tomas, valentina];
  const POR_NOMBRE = { Camila: camila, 'Matías': matias, Sofi: sofi, 'Joaquín': joaquin, 'Tomás': tomas, Valentina: valentina, 'Profesor Rodrigo': profesor };
  MAPS[ROOM].npcs = [profesor, ...ALUMNOS];

  // dónde se ubica cada uno durante la discusión (zona de arriba, para que se vean sobre el panel)
  const ESCENA_PELEA = [[camila, 10, 3, 'right'], [matias, 12, 3, 'left'], [sofi, 9, 5, 'right'], [joaquin, 13, 5, 'left'], [tomas, 15, 3, 'left'], [valentina, 7, 3, 'right']];
  const ESCENA_CLASE = [[camila, 8, 3, 'right'], [sofi, 9, 3, 'left'], [matias, 14, 3, 'right'], [joaquin, 15, 3, 'left'], [tomas, 12, 5, 'up'], [valentina, 9, 5, 'up']];
  const ESCENA_REDES = [[camila, 8, 3, 'right'], [sofi, 9, 3, 'left'], [tomas, 13, 3, 'right'], [matias, 14, 3, 'left'], [joaquin, 13, 5, 'up'], [valentina, 7, 5, 'down']];   // celulares en mano
  const ESCENA_CHISME = [[sofi, 9, 3, 'right'], [joaquin, 10, 3, 'left'], [matias, 13, 5, 'right'], [tomas, 14, 5, 'left'], [camila, 16, 3, 'down'], [valentina, 7, 5, 'up']];   // cuchicheos en grupitos
  const ESCENA_RECREO = [[camila, 9, 3, 'right'], [matias, 10, 3, 'left'], [sofi, 13, 3, 'right'], [joaquin, 14, 3, 'left'], [tomas, 12, 5, 'up'], [valentina, 7, 5, 'right']];   // Valentina, la nueva, sola en un rincón
  const RUTA_SALIDA = [[16, 8], [16, 7], [17, 7], [17, 1], [12, 1], [11, 1], [11, 0]];      // por el pasillo de la derecha, sin atravesar muebles
  const RUTA_VUELTA = [[11, 1], [12, 1], [17, 1], [17, 7], [16, 7], [16, 8], [PROF_HOME.x, PROF_HOME.y]];
  // lo que depende de cada misión (los textos de los actos y las respuestas correctas viven en el servidor)
  const FIN_EMOTES = { Camila: '💛', 'Matías': '💛', Sofi: '💛', 'Joaquín': '💛', 'Tomás': '💛', Valentina: '💛', 'Profesor Rodrigo': '😊' };
  const MISIONES_CLI = {
    pelea: { sale: true, puestos: ESCENA_PELEA, yo: [11, 6, 'up'],
      prologo: 'El profesor Rodrigo toma sus cosas: "Vuelvo en unos minutos, ¡pórtense bien!" 👨‍🏫',
      tras: 'Pasan unos segundos de silencio… y de pronto, en la sala, empieza un problema. 😬',
      fin: 'El profesor Rodrigo vuelve a la sala y ve a todos conversando en calma. 😊', reglasDe: 'de la convivencia' },
    clase: { sale: false, ruta: [[16, 8], [16, 7], [17, 7], [17, 1], [12, 1], [11, 1]], puestos: ESCENA_CLASE, yo: [11, 5, 'up'], pizarra: true,
      prologo: 'El profesor Rodrigo se ubica al frente del curso con su pizarra móvil para comenzar la clase de hoy. 👨‍🏫📚',
      tras: 'Todos sacan sus cuadernos y la clase empieza… 📓',
      fin: 'El profesor termina la clase y ve a todo el curso atento y respetuoso. 😊', reglasDe: 'del silencio y el respeto' },
    ciber: { sale: false, ruta: [[16, 8], [16, 7], [17, 7], [17, 1], [12, 1], [11, 1]], puestos: ESCENA_REDES, yo: [11, 6, 'up'],
      prologo: 'Es la hora del recreo en la sala. El profesor Rodrigo ordena sus papeles en su escritorio y varios compañeros sacan sus celulares. 📱',
      tras: 'De pronto, una foto empieza a circular… 😬',
      fin: 'El profesor Rodrigo ve que el curso acordó cuidarse también en internet. 😊', reglasDe: 'del buen uso de las redes' },
    chisme: { sale: false, ruta: [[16, 8], [16, 7], [17, 7], [17, 1], [12, 1], [11, 1]], puestos: ESCENA_CHISME, yo: [11, 6, 'up'],
      prologo: 'El profesor Rodrigo se queda revisando unos cuadernos mientras los compañeros se juntan en grupitos a conversar. 🗣️',
      tras: 'En uno de los grupitos, alguien baja la voz: "Psst… ¿supieron lo que dicen de Camila?" 🤫',
      fin: 'El profesor Rodrigo ve que el curso decidió frenar los chismes y cuidarse entre todos. 😊', reglasDe: 'para frenar los chismes' },
    inclusion: { sale: false, ruta: [[16, 8], [16, 7], [17, 7], [17, 1], [12, 1], [11, 1]], puestos: ESCENA_RECREO, yo: [11, 6, 'up'],
      prologo: 'Suena el timbre del recreo. El profesor Rodrigo se queda en la sala y los compañeros se juntan para jugar. 🌈⚽',
      tras: 'En un rincón, una compañera nueva mira cómo juegan los demás, sin saber a quién acercarse… 😟',
      fin: 'El profesor Rodrigo ve que en el curso nadie queda fuera: todos juegan juntos. 😊', reglasDe: 'para que nadie quede fuera' }
  };
  const MISION_DEFAULT = { sale: false, ruta: [[16, 8], [16, 7], [17, 7], [17, 1], [12, 1], [11, 1]], puestos: ESCENA_PELEA, yo: [11, 6, 'up'],
    prologo: 'El profesor Rodrigo reúne al curso para una nueva situación. 👨‍🏫', tras: 'Comienza la simulación… 🎬',
    fin: 'El profesor Rodrigo ve al curso resolviendo todo con respeto. 😊', reglasDe: 'de la convivencia' };   // por si se agrega una misión en el servidor y falta aquí

  // ---------------------------------------------------------------------------------------------
  //  ESTADO Y MOVIMIENTO DE LOS PERSONAJES
  // ---------------------------------------------------------------------------------------------
  const S = { activo: false, run: 0, bub: null, emotes: {}, actos: [], total: 0, i: 0, ganadasRun: 0, primera: 0, intentosActo: 0, ganadasTotal: null, mid: null, mision: null, cfg: null };
  const dirOf = (dx, dy) => (Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
  function slide(n, tx, ty, ms) {
    return new Promise(res => {
      const x0 = n.px === undefined ? n.x * T : n.px, y0 = n.py === undefined ? n.y * T : n.py;
      const dx = tx * T - x0, dy = ty * T - y0;
      if (!dx && !dy) { n.px = x0; n.py = y0; return res(); }
      n.dir = dirOf(dx, dy); n.x = tx; n.y = ty; n.mv = true;
      const t0 = performance.now();
      const paso = () => {
        const k = Math.min(1, (performance.now() - t0) / ms);
        n.px = x0 + dx * k; n.py = y0 + dy * k;
        if (k < 1) requestAnimationFrame(paso); else { n.mv = false; res(); }
      };
      paso();
    });
  }
  const walk = async (n, puntos, msPorCasilla = 210) => {
    for (const [x, y] of puntos) {
      const d = Math.abs((n.px === undefined ? n.x * T : n.px) - x * T) / T + Math.abs((n.py === undefined ? n.y * T : n.py) - y * T) / T;
      await slide(n, x, y, Math.max(120, d * msPorCasilla));
    }
  };
  const pausa = ms => new Promise(r => setTimeout(r, ms));

  // ---------------------------------------------------------------------------------------------
  //  PANEL (abajo de la pantalla)
  // ---------------------------------------------------------------------------------------------
  const css = document.createElement('style');
  css.textContent = `
  body.cvSim #hud{display:none!important}   /* durante la simulación se oculta el marcador para que el mapa quede más arriba */
  #cvPanel{position:fixed;left:50%;bottom:0;transform:translateX(-50%);width:min(780px,100%);max-height:46vh;overflow-y:auto;z-index:26;display:none;
    background:#1d1530;color:#fff;border:4px solid #f1c40f;border-bottom:0;border-radius:14px 14px 0 0;padding:10px 12px 14px;font:14px/1.4 "Courier New",monospace;
    box-shadow:0 -6px 20px #0008;touch-action:manipulation}
  #cvPanel .cvHead{display:flex;align-items:center;gap:8px;position:sticky;top:-10px;z-index:2;margin:-10px -12px 6px;padding:10px 12px 6px;background:#1d1530}   /* el título y el contador quedan siempre a la vista */
  #cvPanel .cvTitle{flex:1;font-weight:bold;color:#f1c40f;font-size:15px}
  #cvPanel .cvPts{background:#2ecc71;color:#10311b;border-radius:12px;padding:2px 9px;font-weight:bold;font-size:13px}
  #cvPanel .cvPts:empty{display:none}
  #cvPanel .cvX{font:inherit;font-size:12px;padding:4px 8px;border:2px solid #fff;border-radius:8px;background:#7b241c;color:#fff;cursor:pointer}
  #cvPanel .cvLines{background:#2b2147;border-radius:10px;padding:8px 10px;min-height:44px}
  #cvPanel .cvLine{margin:3px 0;animation:cvIn .35s}
  #cvPanel .cvLine b{color:#ffd166}
  #cvPanel .cvNarr{color:#cdb8ff;font-style:italic}
  #cvPanel .cvQ{margin:10px 0 4px;font-weight:bold;color:#fff;font-size:15px}
  #cvPanel .cvOpt{display:block;width:100%;text-align:left;margin:6px 0;padding:10px 12px;font:inherit;font-size:14px;line-height:1.35;border:3px solid #fff;border-radius:10px;background:#3a2c63;color:#fff;cursor:pointer;box-shadow:0 3px #0007}
  #cvPanel .cvOpt:hover:not(:disabled){background:#4b3a80}
  #cvPanel .cvOpt:disabled{cursor:default}
  #cvPanel .cvOpt .let{display:inline-block;min-width:22px;height:22px;line-height:22px;text-align:center;border-radius:50%;background:#f1c40f;color:#222;font-weight:bold;margin-right:8px}
  #cvPanel .cvOpt.ok{background:#1e8449;border-color:#2ecc71}
  #cvPanel .cvOpt.no{background:#5a1f1a;border-color:#e74c3c;opacity:.75}
  #cvPanel .cvFb{margin:8px 0 4px;padding:8px 10px;border-radius:10px;font-size:14px}
  #cvPanel .cvFb.ok{background:#14532d;border:2px solid #2ecc71}
  #cvPanel .cvFb.no{background:#4a1a16;border:2px solid #e74c3c}
  #cvPanel .cvBtn{display:inline-block;margin:8px 6px 0 0;padding:10px 16px;font:inherit;font-size:14px;font-weight:bold;border:3px solid #fff;border-radius:10px;background:#2ecc71;color:#10311b;cursor:pointer;box-shadow:0 3px #0007}
  #cvPanel .cvBtn.sec{background:#34495e;color:#fff}
  #cvPanel .cvFin h3{margin:6px 0;color:#f1c40f}
  #cvPanel .cvFin ol{margin:6px 0 4px 20px;padding:0}
  #cvPanel .cvCard{background:#2b2147;border:3px solid #6c5ce7;border-radius:12px;padding:10px 12px;margin:8px 0}
  #cvPanel .cvCard h4{margin:0 0 4px;color:#ffd166;font-size:15px}
  #cvPanel .cvCard p{margin:0 0 4px;color:#e8e1ff}
  #cvPanel .cvCard small{color:#9be7a8}
  @keyframes cvIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
  @media (max-width:600px){#cvPanel{font-size:13px;max-height:50vh}#cvPanel .cvOpt{font-size:13px;padding:9px 10px}}
  /* celular horizontal: el mapa queda a la izquierda y el panel de la simulación ocupa el costado derecho (sin tapar el mapa) */
  @media (orientation:landscape) and (pointer:coarse) and (max-height:600px){
    body.cvSim #ctl{display:none!important}
    body.cvSim #wrap{grid-template-columns:auto 1fr}
    body.cvSim #game{grid-column:1;justify-self:start}
    #cvPanel{left:auto;right:0;top:0;bottom:0;transform:none;width:calc(100vw - (var(--alto,100dvh) - 8px)*15/11 - 18px);max-height:none;border:4px solid #f1c40f;border-right:0;border-radius:14px 0 0 14px;font-size:12px}
    #cvPanel .cvOpt{font-size:12px;padding:8px 9px;margin:5px 0}
    #cvPanel .cvQ{font-size:13px}
  }`;
  document.head.appendChild(css);
  const panel = document.createElement('div');
  panel.id = 'cvPanel';
  panel.innerHTML = '<div class="cvHead"><span class="cvTitle" id="cvTitle"></span><span class="cvPts" id="cvPts"></span><button class="cvX" id="cvX">✖ Salir</button></div>' +
    '<div class="cvLines" id="cvLines"></div><div id="cvBody"></div>';
  document.body.appendChild(panel);
  const $ = id => document.getElementById(id);
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
  const lineas = $('cvLines'), body = $('cvBody');
  const scrollAbajo = () => { panel.scrollTop = panel.scrollHeight; };
  const userId = () => (isProf() ? null : (localStorage.getItem('rpgUserId') || null));
  const api = async (url, opts) => {
    const r = await fetch(url, opts); const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || 'No pude conectar con el servidor. Intenta de nuevo.');
    return d;
  };
  const addLine = (quien, texto, narr) => {
    const d = el('div', 'cvLine' + (narr ? ' cvNarr' : ''));
    if (quien) { const b = el('b', null, quien + ': '); d.appendChild(b); }
    d.appendChild(document.createTextNode(texto));
    lineas.appendChild(d); scrollAbajo();
  };
  const actualizaPts = () => { $('cvPts').textContent = isProf() ? 'práctica' : ('📝 +' + S.ganadasRun); };

  // ---------------------------------------------------------------------------------------------
  //  LA SIMULACIÓN
  // ---------------------------------------------------------------------------------------------
  // Menú de misiones (se abre desde el botón del profesor)
  async function menu() {
    if (S.activo) return;
    S.activo = true; S.run++; S.bub = null; S.emotes = {}; S.atajos = null;
    uiLock = true; document.body.classList.add('cvSim');
    panel.style.display = 'block'; lineas.innerHTML = ''; body.innerHTML = '';
    $('cvTitle').textContent = '🎭 Elige una misión'; $('cvPts').textContent = '';
    let ms;
    try { ms = (await api('/api/convivencia/misiones?userId=' + encodeURIComponent(userId() || ''))).misiones; }
    catch (e) {
      addLine(null, '⚠️ ' + e.message, true);
      const b = el('button', 'cvBtn sec', 'Cerrar'); b.onclick = () => cerrar(false); body.appendChild(b);
      return;
    }
    addLine('Profesor Rodrigo', 'Elige la misión que quieres practicar. ¡Cada decisión correcta te da 1 📝!');
    const botones = [];
    ms.forEach((m, k) => {
      const c = el('div', 'cvCard');
      c.appendChild(el('h4', null, m.icono + ' ' + m.titulo));
      c.appendChild(el('p', null, m.descripcion));
      if (m.ganadas !== null && m.ganadas !== undefined && !isProf()) c.appendChild(el('small', null, '📝 Llevas ' + m.ganadas + ' de ' + m.total + ' anotaciones en esta misión'));
      const go = el('button', 'cvBtn', '▶ Empezar misión ' + (k + 1)); go.onclick = () => empezar(m.id);
      c.appendChild(document.createElement('br')); c.appendChild(go);
      body.appendChild(c); botones.push(go);
    });
    S.atajos = (k) => { const b = botones[k]; if (b) b.click(); };
  }

  async function empezar(id) {
    const cfg = MISIONES_CLI[id] || MISION_DEFAULT;
    S.run++; S.i = 0; S.ganadasRun = 0; S.primera = 0; S.emotes = {}; S.bub = null; S.mid = id; S.atajos = null;
    const mi = S.run;
    lineas.innerHTML = ''; body.innerHTML = '';
    let g;
    try { g = await api('/api/convivencia/guion?mision=' + encodeURIComponent(id)); }
    catch (e) {
      addLine(null, '⚠️ ' + e.message, true);
      const b = el('button', 'cvBtn sec', 'Cerrar'); b.onclick = () => cerrar(false); body.appendChild(b);
      return;
    }
    S.actos = g.actos; S.total = g.total; S.mision = g; S.cfg = cfg;
    $('cvTitle').textContent = g.icono + ' ' + g.titulo; actualizaPts();
    // los compañeros se quedan quietos y toman sus puestos; el profesor sale o se ubica frente al curso
    ALUMNOS.forEach(n => { if (n.roam0 === undefined) n.roam0 = n.roam; n.roam = 0; n.mv = false; n.px = n.x * T; n.py = n.y * T; });
    p.x = cfg.yo[0]; p.y = cfg.yo[1]; p.px = p.x * T; p.py = p.y * T; p.dir = cfg.yo[2]; p.moving = false;      // te quedas con el curso, en un lugar libre
    addLine(null, cfg.prologo, true);
    const ruta = walk(profesor, cfg.sale ? RUTA_SALIDA : cfg.ruta, 190);
    await Promise.all(cfg.puestos.map(([n, x, y]) => slide(n, x, y, 900)));
    cfg.puestos.forEach(([n, , , d]) => { n.dir = d; });
    await ruta;
    if (cfg.sale) { profesor.x = -5; profesor.y = -5; profesor.px = -5 * T; profesor.py = -5 * T; }      // ya salió
    else profesor.dir = 'down';                                                                         // mira al curso
    if (mi !== S.run) return;
    addLine(null, cfg.tras, true);
    await pausa(1300);
    if (mi === S.run) acto(0);
  }

  async function acto(i) {
    const mi = S.run, a = S.actos[i];
    S.i = i; S.intentosActo = 0; S.emotes = {};
    lineas.innerHTML = ''; body.innerHTML = '';
    $('cvTitle').textContent = '🎭 Acto ' + (i + 1) + ' de ' + S.total + ' · ' + a.titulo;
    // los compañeros hablan, uno por vez (globo sobre su cabeza + registro en el panel)
    let saltar = false;
    const bSaltar = el('button', 'cvBtn sec', '⏩ Saltar'); bSaltar.onclick = () => { saltar = true; };
    body.appendChild(bSaltar);
    Object.keys(a.emotes || {}).forEach(k => { S.emotes[k] = a.emotes[k]; });
    for (const l of a.escena) {
      if (mi !== S.run) return;
      const n = POR_NOMBRE[l.quien];
      const ms = Math.max(1500, 1000 + l.texto.length * 42);
      if (n && n.x >= 0 && !/^\(/.test(l.texto)) S.bub = { n, texto: l.texto, hasta: performance.now() + ms };
      addLine(l.quien, l.texto, /^\(/.test(l.texto));
      const t0 = performance.now();
      while (!saltar && performance.now() - t0 < ms && mi === S.run) await pausa(60);
      if (saltar) await pausa(180);
    }
    if (mi !== S.run) return;
    S.bub = null;
    body.innerHTML = '';
    body.appendChild(el('div', 'cvQ', '❓ ' + a.pregunta));
    // el orden de las alternativas cambia cada vez (así no se memoriza "la de en medio")
    const ops = a.opciones.slice().sort(() => Math.random() - 0.5);
    const cont = el('div'); body.appendChild(cont);
    const fb = el('div'); body.appendChild(fb);
    const botones = [];
    ops.forEach((o, k) => {
      const b = el('button', 'cvOpt'); b.dataset.id = o.id;
      const l = el('span', 'let', String.fromCharCode(65 + k)); b.appendChild(l); b.appendChild(document.createTextNode(o.texto));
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
      d = await api('/api/convivencia/responder', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: userId(), acto: a.id, opcion: o.id }) });
    } catch (e) {
      fb.className = 'cvFb no'; fb.textContent = '⚠️ ' + e.message;
      botones.forEach(b => { if (!b.classList.contains('no')) b.disabled = false; });
      return;
    }
    fb.innerHTML = '';
    if (!d.correcta) {                                  // incorrecta: se explica y se puede intentar de nuevo
      boton.classList.add('no');
      fb.className = 'cvFb no'; fb.textContent = '❌ ' + d.feedback + ' Piénsalo otra vez y elige otra alternativa.';
      botones.forEach(b => { if (!b.classList.contains('no')) b.disabled = false; });
      S.emotes = Object.assign(S.emotes, {});           // los compañeros siguen discutiendo
      scrollAbajo();
      return;
    }
    boton.classList.add('ok');                          // correcta
    fb.className = 'cvFb ok';
    let premio = '';
    if (d.reward) { S.ganadasRun += d.reward; premio = ' 🎉 ¡+1 📝 anotación positiva!'; if (d.player) { me = d.player; drawHud(); } toast('📝 +1 anotación positiva'); }
    else if (d.yaGanada) premio = ' (Esta 📝 ya la habías ganado antes: ¡sigue practicando!)';
    if (S.intentosActo === 1) S.primera++;
    fb.textContent = '✅ ' + d.feedback + premio;
    actualizaPts();
    if (d.ganadas !== null && d.ganadas !== undefined) S.ganadasTotal = d.ganadas;
    // los compañeros se calman
    const calma = { Camila: '🙂', 'Matías': '😐', Sofi: '🙂', 'Joaquín': '🙂', 'Tomás': '😊', Valentina: '😊' };
    S.emotes = calma;
    const res = el('div', 'cvLine cvNarr', d.resultado || ''); body.appendChild(res);
    const sig = el('button', 'cvBtn', (S.i + 1 < S.total) ? 'Continuar ▶' : 'Terminar la simulación ▶');
    sig.onclick = () => { S.atajos = null; (S.i + 1 < S.total) ? acto(S.i + 1) : final(); };
    body.appendChild(sig);
    S.atajos = (k, sig2) => { if (sig2) sig.click(); };
    scrollAbajo();
  }

  async function final() {
    const mi = S.run, cfg = S.cfg;
    lineas.innerHTML = ''; body.innerHTML = '';
    $('cvTitle').textContent = '🏅 ¡Misión terminada!';
    S.emotes = FIN_EMOTES;
    addLine(null, cfg.fin, true);
    ALUMNOS.forEach(n => { n.dir = 'down'; });
    if (cfg.sale) {                                                     // el profesor entra por la puerta
      profesor.x = 11; profesor.y = 1; profesor.px = 11 * T; profesor.py = 0; profesor.dir = 'down';
      await walk(profesor, RUTA_VUELTA, 190);
    }
    if (mi !== S.run) return;
    const f = el('div', 'cvFin');
    const prem = isProf() ? 'Modo práctica (los profesores no ganan anotaciones).' :
      ('Acertaste ' + S.primera + ' de ' + S.total + ' a la primera. Ganaste ' + S.ganadasRun + ' 📝 nueva' + (S.ganadasRun === 1 ? '' : 's') +
       (S.ganadasTotal !== null ? ' (en total llevas ' + S.ganadasTotal + ' de ' + S.total + ' en esta misión).' : '.'));
    f.appendChild(el('h3', null, '¡Muy bien, ' + (isProf() ? 'profe' : 'compañero/a') + '! 🎉'));
    f.appendChild(el('div', null, prem));
    f.appendChild(el('h3', null, '🏅 Las reglas de oro ' + cfg.reglasDe));
    const ol = document.createElement('ol');
    (S.mision.reglas || []).forEach(t => ol.appendChild(el('li', null, t)));
    f.appendChild(ol);
    body.appendChild(f);
    const fin = el('button', 'cvBtn', '✔ Terminar'); fin.onclick = () => cerrar(true);
    const otra = el('button', 'cvBtn sec', '🔁 Repetir esta misión'); otra.onclick = () => { const id = S.mid; reiniciaSala(); empezar(id); };
    const otraM = el('button', 'cvBtn sec', '🎭 Elegir otra misión'); otraM.onclick = () => { reiniciaSala(); S.activo = false; menu(); };
    body.appendChild(fin); body.appendChild(otra); body.appendChild(otraM);
    S.atajos = (k, sig2) => { if (sig2) fin.click(); };
    scrollAbajo();
  }

  // deja la sala como al principio (profesor en su lugar, compañeros en sus puestos y caminando)
  function reiniciaSala() {
    S.run++; S.bub = null; S.emotes = {}; S.atajos = null; S.cfg = null; S.mision = null;
    profesor.x = PROF_HOME.x; profesor.y = PROF_HOME.y; profesor.px = PROF_HOME.x * T; profesor.py = PROF_HOME.y * T; profesor.dir = 'down'; profesor.mv = false;
    ALUMNOS.forEach(n => { n.x = n.home.x; n.y = n.home.y; n.px = n.x * T; n.py = n.y * T; n.mv = false; n.dir = 'down'; n.roam = n.roam0 === undefined ? n.roam : n.roam0; n.hx = n.x; n.hy = n.y; n.wait = 80; });
  }
  function cerrar(conDespedida) {
    const eraPractica = isProf();
    reiniciaSala(); S.activo = false;
    panel.style.display = 'none'; uiLock = false; document.body.classList.remove('cvSim');
    p.dir = 'up';
    if (conDespedida) setTimeout(() => say('Profesor Rodrigo', [
      '¡Buen trabajo! Lo que hiciste hoy se puede hacer todos los días en el colegio: escuchar, respetar, pedir ayuda y reparar. 🤝',
      eraPractica ? 'Gracias por probar la simulación, profe. ¡Los estudiantes ganan 1 📝 por cada decisión correcta!' : 'Cuando quieras, vuelve a practicar. Recuerda: una sana convivencia la construimos entre todos. 💛'
    ]), 250);
  }
  $('cvX').onclick = () => { if (S.activo) cerrar(false); };
  addEventListener('keydown', e => {
    if (!S.activo || panel.style.display === 'none') return;
    if (e.key === '1' || e.key === '2' || e.key === '3' || e.key === '4') { if (S.atajos) S.atajos(Number(e.key) - 1, false); e.preventDefault(); }
    else if ((e.key === 'Enter' || e.key === ' ') && S.atajos) { S.atajos(-1, true); e.preventDefault(); }
    else if (e.key === 'Escape') cerrar(false);
  });

  // ---------------------------------------------------------------------------------------------
  //  DIBUJO (el juego llama a estos dos métodos)
  // ---------------------------------------------------------------------------------------------
  // pizarra móvil con el ciclo del agua (misión 2): el profesor explica frente al curso
  function pizarraMovil() {
    const bx = 13 * T + 2, by = T + 2, w = 2 * T - 4, h = T + 6;
    rect(bx + 6, by + h - 2, 3, 10, '#6d4c2f'); rect(bx + w - 9, by + h - 2, 3, 10, '#6d4c2f');
    rect(bx, by, w, h, '#6d4c2f'); rect(bx + 3, by + 3, w - 6, h - 6, '#ffffff');
    ctx.save();
    ctx.fillStyle = '#f1c40f'; ctx.beginPath(); ctx.arc(bx + 14, by + 13, 5, 0, 7); ctx.fill();            // sol
    ctx.fillStyle = '#cfd8dc'; [[bx + 40, by + 13, 6], [bx + 47, by + 11, 7], [bx + 34, by + 14, 5]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); });   // nube
    ctx.fillStyle = '#3498db'; for (let i = 0; i < 4; i++) rect(bx + 8 + i * 4, by + 25 + (i % 2), 3, 2, '#3498db');  // agua
    ctx.fillStyle = '#3498db'; for (let i = 0; i < 3; i++) rect(bx + 40 + i * 5, by + 24 + ((frame >> 3) + i) % 3 * 2, 1, 3, '#3498db'); // lluvia
    ctx.fillStyle = '#333'; ctx.font = 'bold 6px Courier New'; ctx.textAlign = 'center'; ctx.fillText('CICLO DEL AGUA', bx + w / 2, by + h - 5);
    ctx.restore();
  }
  // globo de diálogo: arriba de la cabeza (o debajo si el personaje está pegado al borde de arriba)
  function burbuja(texto, cx, py) {
    ctx.save(); ctx.font = 'bold 11px Courier New'; ctx.textAlign = 'center';
    const lineasT = []; let cur2 = '';
    texto.split(' ').forEach(w => { const t = cur2 ? cur2 + ' ' + w : w; if (ctx.measureText(t).width > 150 && cur2) { lineasT.push(cur2); cur2 = w; } else cur2 = t; });
    if (cur2) lineasT.push(cur2);
    const w = Math.max(...lineasT.map(l => ctx.measureText(l).width)) + 14, h = lineasT.length * 14 + 8;
    const abajo = py - h - 12 < 2;                                   // si no cabe arriba, va debajo del personaje
    const x = Math.max(4, Math.min(MAP[0].length * T - w - 4, cx - w / 2)), y = abajo ? py + 36 : py - h - 8;
    rect(x - 2, y - 2, w + 4, h + 4, '#333'); rect(x, y, w, h, '#fff');
    if (abajo) { rect(cx - 4, y - 5, 8, 3, '#333'); rect(cx - 2, y - 4, 4, 3, '#fff'); } else { rect(cx - 4, y + h, 8, 3, '#333'); rect(cx - 2, y + h, 4, 2, '#fff'); }
    ctx.fillStyle = '#222'; lineasT.forEach((l, i) => ctx.fillText(l, x + w / 2, y + 13 + i * 14));
    ctx.restore();
  }

  window.CONVIVENCIA = {
    drawMap() {
      if (cur === ROOM && S.activo && S.cfg && S.cfg.pizarra) pizarraMovil();
      if (cur === 'piso3') {
        ctx.fillStyle = '#fff'; ctx.font = 'bold 8px Courier New'; ctx.textAlign = 'center';
        ctx.fillText('CONVIVENCIA', 4 * T + 16, 10 * T + 19); ctx.textAlign = 'left';
        ctx.save(); ctx.strokeStyle = 'rgba(190,150,255,' + (0.5 + 0.4 * Math.sin(frame / 12)).toFixed(2) + ')'; ctx.lineWidth = 3;
        ctx.strokeRect(4 * T + 1.5, 9 * T + 1.5, T - 3, T - 3); ctx.restore();
        return;
      }
      if (cur !== ROOM) return;
      ctx.save(); ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = 'bold 9px Courier New';
      ctx.fillText('CONVIVENCIA ESCOLAR', 11.5 * T, 10 * T + T * 0.66);
      // dos carteles en la pared de arriba
      rect(5 * T + 2, 6, 4 * T - 8, 20, '#fffdf5'); rect(5 * T + 2, 6, 4 * T - 8, 2, '#999');
      rect(13 * T + 6, 6, 5 * T - 12, 20, '#fffdf5'); rect(13 * T + 6, 6, 5 * T - 12, 2, '#999');
      ctx.fillStyle = '#5f4691'; ctx.font = 'bold 8px Courier New';
      ctx.fillText('RESPETO · ESCUCHA', 7 * T - 2, 20); ctx.fillText('DIÁLOGO · AYUDA', 15.5 * T, 20);
      ctx.restore();
    },
    drawTop() {
      if (cur !== ROOM || !S.activo) return;
      ctx.save(); ctx.textAlign = 'center'; ctx.font = '16px sans-serif';
      const ahora = performance.now();
      const habla = S.bub && ahora < S.bub.hasta ? S.bub.n : null;
      [profesor, ...ALUMNOS].forEach(n => {
        const e = n.x >= 0 && S.emotes[n.name];
        if (e && n !== habla) {
          const x = (n.px === undefined ? n.x * T : n.px) + 16, y = (n.py === undefined ? n.y * T : n.py) - 2 + Math.sin(frame / 8 + n.x) * 2;
          ctx.fillText(e, x, y);
        }
      });
      ctx.restore();
      if (S.bub && ahora < S.bub.hasta) {
        const n = S.bub.n;
        burbuja(S.bub.texto, (n.px === undefined ? n.x * T : n.px) + 16, n.py === undefined ? n.y * T : n.py);
      }
    }
  };
})();
