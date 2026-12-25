// ===== SIMULACRO DE INCENDIO · ACTUACIÓN EN EL MAPA 🔥 =====
// Se carga DESPUÉS de sismos.js (<script src="incendio.js"></script>). Lo empieza el profe Andrés desde el menú de simulacros.
// Usa el motor del juego (MAPS, cur, MAP, p, T, ctx, rect, frame, say, toast, warp, locked, uiLock, talking, solid…)
// y los personajes y utilidades de la sala de sismos (SISMOS._api).
//
// Cómo funciona (igual que el sismo, es una actuación: nadie corre peligro):
//  · Suena la alarma y el colegio se empieza a INCENDIAR: aparece fuego que se propaga y humo que se va esparciendo.
//  · Hay que escapar por los pisos: sala de sismos → 3.er piso → hall del 2.º piso → 1.er piso → patio → zona de seguridad.
//  · 🫁 AIRE: en el humo se pierde aire. Agachado (botón 🧎 o Espacio / A) se pierde muy poco: el aire limpio está abajo.
//    Si el aire llega a 0, te desmayas, "te rescatan los bomberos" y vuelves a la entrada del piso.
//  · 🔥 No se puede atravesar el fuego. Si te quedas pegado a las llamas se te PRENDE LA ROPA:
//    hay que DETENERSE, TIRARSE AL SUELO Y RODAR (apretar el botón 6 veces).
//  · Tentaciones (cuentan como errores): volver por la mochila, usar el ASCENSOR, devolverse o meterse a otras salas.
//  · En el hall, Martín quiere devolverse por su celular: hay que convencerlo (no se puede bajar sin hacerlo).
//  · En el patio: ir a la zona de seguridad y responder PRESENTE cuando el profe pasa lista.
// Al terminar se guarda el intento como el simulacro 'incendio' (sismos_servidor.js: 1 📝 cada 5 min y la misión del sector).
(function () {
  'use strict';
  if (!window.SISMOS || !SISMOS._api) { console.warn('incendio.js necesita sismos.js'); return; }
  const A = SISMOS._api;
  const { T1, KIDS } = A;
  const CLASE = [T1, ...KIDS, A.T2];
  const now = () => performance.now();
  const SOLIDOS = '#BDLXPNGTbHKMRCUVAWJZtmqarsdlkyhnvwzx1234567%@9^';
  const k = (x, y) => y * 100 + x;
  const kx = c => c % 100, ky = c => Math.floor(c / 100);
  const ADJ4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  // ---------------------------------------------------------------------------------------------
  //  CONFIGURACIÓN DE CADA PISO: salida, focos de fuego iniciales, dónde se puede propagar y cuánto
  // ---------------------------------------------------------------------------------------------
  const cerca = (focos, r) => (x, y) => focos.some(([fx, fy]) => Math.abs(fx - x) + Math.abs(fy - y) <= r);
  const PISOS = {
    sismos: { nombre: 'Sala de sismos', salida: [11, 10], focos: [[17, 2], [17, 3], [16, 2]], zona: (x, y) => x >= 13 && y <= 7, max: 18, humo0: 0,
      tarea: 'Sal de la sala por la puerta de abajo 🚪', hint: '🔥 ¡INCENDIO! Sal por la puerta de abajo · agáchate si hay humo · no vuelvas por tus cosas' },
    piso3: { nombre: '3.er piso', salida: [21, 5], focos: [[9, 2], [10, 2], [11, 2], [12, 2]], zona: (x, y) => x <= 14 && y <= 5, max: 16, humo0: 0.45,
      tarea: 'Baja por la ESCALERA de la derecha ➜ (nunca el ascensor)', hint: '🔥 ¡INCENDIO! El fuego sale de la sala de profesores · baja por la escalera → · NUNCA el ascensor' },
    pasillo: { nombre: 'Hall del 2.º piso', salida: [38, 5], focos: [[20, 2], [21, 2], [22, 2], [20, 8], [21, 8], [22, 8], [19, 4], [21, 4], [31, 6], [33, 6], [32, 7], [32, 5]],
      max: 34, humo0: 0.35, tarea: 'Cruza el hall hasta la escalera del fondo ➜ y baja al 1.er piso', hint: '🔥 ¡INCENDIO! Cruza el hall agachado hasta la escalera de la derecha →' },
    piso2: { nombre: '1.er piso', salida: [22, 5], focos: [[14, 2], [15, 2], [16, 2]], zona: (x, y) => x >= 10 && y <= 4, max: 12, humo0: 0.25,
      tarea: '¡Ya casi! Sal al patio por la puerta de la derecha ➜', hint: '🔥 ¡INCENDIO! Sal al patio por la puerta de la derecha →' }
  };
  PISOS.pasillo.zona = cerca(PISOS.pasillo.focos, 3);
  // salidas permitidas durante el incendio (cualquier otra puerta: "no te devuelvas ni entres a otras salas")
  const salidaOk = (m, x, y) => (m === 'sismos' && x === 11 && y === 10) || (m === 'piso3' && x === 21) || (m === 'pasillo' && x === 38) || (m === 'piso2' && x === 22 && y === 5);
  const MARTIN = KIDS[3];                    // el compañero que quiere devolverse por su celular
  const ASCENSOR = [1, 1];                   // 3.er piso, en la pared de arriba

  // ---------------------------------------------------------------------------------------------
  //  ESTADO
  // ---------------------------------------------------------------------------------------------
  const F = { activo: false };
  function nuevoEstado() {
    Object.assign(F, {
      activo: true, fase: 'alarma', t0: now(), salioMs: null, errores: 0, aire: 100, agachado: false, calor: 0,
      fuego: {}, humo: {}, prot: {}, entrada: {}, mochila: null, desmayos: 0, lastCur: cur, nextFuego: 0, nextHumo: 0,
      f: { mochila: false, ascensor: false, humoParado: 0, ropa: 0, rodo: false, martin: 'pendiente', devolverse: 0, lista: false },
      avisoHumo: 0, avisoCalor: 0, ropaN: 0, ropaHasta: 0, prevFase: '', seq: [], si: 0, llamando: null, sigLlamada: 0, plazo: 0, intentosLlamada: 0,
      npcsGuardados: {}, chispas: [], yoDigo: 0
    });
  }

  // ---------------------------------------------------------------------------------------------
  //  INTERFAZ: barra con la tarea y el aire, botón grande (agacharse / rodar / presente) y ✖ Salir
  // ---------------------------------------------------------------------------------------------
  const css = document.createElement('style');
  css.textContent = `
  #fireBar{position:absolute;left:2%;right:2%;top:2%;z-index:6;display:none;background:#2b1408;color:#fff;border:3px solid #ff7b00;border-radius:8px;padding:6px 10px;box-shadow:3px 3px #0007;font-weight:bold;font-size:clamp(10px,2.3vw,15px);line-height:1.35}
  #fireBar.warn{background:#7a1a05;border-color:#ffd43b}
  #fireTxt{font-size:clamp(11px,2.6vw,17px);padding-right:60px}
  #fireSub{font-weight:normal;font-size:clamp(9px,2vw,13px);margin-top:2px}
  #fireAire{display:flex;align-items:center;gap:6px;margin-top:4px;font-size:clamp(9px,2vw,13px)}
  #fireAire .tr{flex:1;max-width:260px;height:10px;background:#0008;border:2px solid #fff;border-radius:6px;overflow:hidden}
  #fireAire i{display:block;height:100%;background:#2ecc71;transition:width .2s}
  #fireExit{position:absolute;right:6px;top:4px;font:inherit;font-size:11px;padding:1px 6px;border:2px solid #fff;border-radius:6px;background:#c0392b;color:#fff;cursor:pointer}
  #fireBtn{position:absolute;left:50%;bottom:9%;transform:translateX(-50%);z-index:6;display:none;font:inherit;font-weight:bold;font-size:clamp(11px,2.4vw,16px);padding:8px 16px;color:#fff;background:#2980b9;border:4px solid #fff;border-radius:14px;box-shadow:0 5px #1b4f72;touch-action:none;user-select:none;-webkit-user-select:none;cursor:pointer}
  #fireBtn.on{background:#27ae60;box-shadow:0 5px #145a32}
  #fireBtn.rodar{background:#e74c3c;box-shadow:0 5px #7b241c;animation:fireLat .35s infinite alternate}
  #fireBtn.pres{background:#e67e22;box-shadow:0 5px #935116}
  @keyframes fireLat{from{transform:translateX(-50%) scale(1)}to{transform:translateX(-50%) scale(1.08)}}
  @media (orientation:landscape) and (pointer:coarse) and (max-height:600px){
    #fireBar{padding:3px 8px;border-width:2px;font-size:10px;line-height:1.25}
    #fireTxt{font-size:11px}#fireSub,#fireAire{font-size:9px}
    #fireBtn{font-size:13px;padding:7px 14px;border-width:3px}
  }`;
  document.head.appendChild(css);
  const gameEl = document.getElementById('game');
  const bar = document.createElement('div'); bar.id = 'fireBar';
  bar.innerHTML = '<button id="fireExit" title="Salir del simulacro">✖ Salir</button><div id="fireTxt"></div><div id="fireSub"></div>' +
    '<div id="fireAire">🫁 Aire <span class="tr"><i></i></span> <b id="fireAireN">100%</b></div>';
  const btn = document.createElement('button'); btn.id = 'fireBtn';
  gameEl.appendChild(bar); gameEl.appendChild(btn);
  const $f = id => document.getElementById(id);
  let flashT = null, baseSub = '';
  function setBar(txt, sub) {
    bar.style.display = 'block'; $f('fireTxt').textContent = txt; baseSub = sub || ''; $f('fireSub').textContent = baseSub;
    ubicar();
  }
  // En la sala de sismos la barra va arriba (la salida está abajo); en los demás pisos va abajo para no tapar
  // el ascensor, el fuego de arriba ni la zona de seguridad. El botón queda justo encima de la barra.
  function ubicar() {
    const abajo = cur !== 'sismos';
    bar.style.top = abajo ? 'auto' : '2%'; bar.style.bottom = abajo ? '2%' : 'auto';
    btn.style.bottom = abajo && bar.style.display !== 'none' ? (bar.offsetHeight + 14) + 'px' : '';
  }
  function flash(msg, ms) {
    clearTimeout(flashT); bar.classList.add('warn'); $f('fireSub').textContent = msg;
    flashT = setTimeout(() => { bar.classList.remove('warn'); $f('fireSub').textContent = baseSub; }, ms || 5000);
  }
  function pintarBoton() {
    if (!F.activo || F.fase === 'alarma' || F.fase === 'fin' || F.fase === 'zona') { btn.style.display = 'none'; return; }
    btn.style.display = 'block';
    if (F.fase === 'ropa') { btn.className = 'rodar'; btn.textContent = '🔥 ¡DETENTE, TÍRATE Y RUEDA! ' + F.ropaN + '/6'; }
    else if (F.fase === 'lista') { btn.className = 'pres'; btn.textContent = '✋ PRESENTE'; }
    else { btn.className = F.agachado ? 'on' : ''; btn.textContent = F.agachado ? '🧍 Pararme' : '🧎 Agacharme y taparme la boca'; }
    ubicar();
  }
  function pintarAire() {
    const a = Math.max(0, Math.round(F.aire));
    const i = bar.querySelector('#fireAire i'); i.style.width = a + '%';
    i.style.background = a > 60 ? '#2ecc71' : a > 30 ? '#f1c40f' : '#e74c3c';
    $f('fireAireN').textContent = a + '%';
    $f('fireAire').style.display = ['zona', 'lista', 'fin'].includes(F.fase) ? 'none' : 'flex';
  }

  // ---------------------------------------------------------------------------------------------
  //  SONIDO: alarma de incendio (Web Audio, sin archivos)
  // ---------------------------------------------------------------------------------------------
  let ac = null;
  function alarma(seg) {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      const g = ac.createGain(); g.gain.value = 0.06; g.connect(ac.destination);
      const o = ac.createOscillator(); o.type = 'square'; o.connect(g);
      const t = ac.currentTime;
      for (let i = 0; i < seg * 2; i++) { o.frequency.setValueAtTime(880, t + i * 0.5); o.frequency.setValueAtTime(660, t + i * 0.5 + 0.25); }
      o.start(t); o.stop(t + seg);
    } catch (e) { /* sin sonido */ }
  }

  // ---------------------------------------------------------------------------------------------
  //  FUEGO Y HUMO
  // ---------------------------------------------------------------------------------------------
  const filas = m => MAPS[m].rows;
  const esPiso = (m, x, y) => { const r = filas(m)[y]; return !!r && r[x] === '.'; };
  const transitable = (m, x, y) => { const r = filas(m)[y]; return !!r && r[x] !== undefined && !SOLIDOS.includes(r[x]); };
  const hayFuego = (m, x, y) => !!(F.fuego[m] && F.fuego[m].has(k(x, y)));
  const humoEn = (m, x, y) => (F.humo[m] && F.humo[m].get(k(x, y))) || 0;
  function prepararPisos() {
    Object.keys(PISOS).forEach(m => {
      const c = PISOS[m];
      F.fuego[m] = new Set(c.focos.filter(([x, y]) => esPiso(m, x, y)).map(([x, y]) => k(x, y)));
      F.humo[m] = new Map();
      F.fuego[m].forEach(c2 => ADJ4.forEach(([dx, dy]) => { const x = kx(c2) + dx, y = ky(c2) + dy; if (transitable(m, x, y)) F.humo[m].set(k(x, y), 0.6); }));
      if (c.humo0) filas(m).forEach((r, y) => { for (let x = 0; x < r.length; x++) if (transitable(m, x, y) && Math.random() < 0.7) F.humo[m].set(k(x, y), Math.max(humoEn(m, x, y), c.humo0 * (0.6 + Math.random() * 0.6))); });
    });
  }
  // Camino protegido: el fuego nunca tapa por completo la ruta desde donde entraste hasta la salida
  function protegerRuta(m, sx, sy) {
    const [gx, gy] = PISOS[m].salida, W = filas(m)[0].length, H = filas(m).length;
    const buscar = conFuego => {
      const prev = new Map([[k(sx, sy), -1]]), q = [[sx, sy]];
      for (let i = 0; i < q.length; i++) {
        const [x, y] = q[i];
        if (x === gx && y === gy) { const ruta = []; let c = k(x, y); while (c !== -1) { ruta.push(c); c = prev.get(c); } return ruta; }
        for (const [dx, dy] of ADJ4) {
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= W || ny >= H || prev.has(k(nx, ny))) continue;
          if (!transitable(m, nx, ny) && !(nx === gx && ny === gy)) continue;
          if (conFuego && hayFuego(m, nx, ny)) continue;
          prev.set(k(nx, ny), k(x, y)); q.push([nx, ny]);
        }
      }
      return null;
    };
    let ruta = buscar(true);
    if (!ruta) { ruta = buscar(false) || []; ruta.forEach(c => F.fuego[m].delete(c)); }
    F.prot[m] = new Set(ruta);
  }
  function propagarFuego() {
    const m = cur, c = PISOS[m], set = F.fuego[m];
    if (!c || !set || set.size >= c.max || !set.size) return;
    const lista = [...set];
    for (let intento = 0; intento < 8; intento++) {
      const o = lista[Math.floor(Math.random() * lista.length)], [dx, dy] = ADJ4[Math.floor(Math.random() * 4)];
      const x = kx(o) + dx, y = ky(o) + dy;
      if (!esPiso(m, x, y) || !c.zona(x, y) || set.has(k(x, y)) || (F.prot[m] && F.prot[m].has(k(x, y)))) continue;
      if ((p.x === x && p.y === y) || (MAPS[m].npcs || []).some(n => n.x === x && n.y === y)) continue;
      set.add(k(x, y)); return;
    }
  }
  function esparcirHumo() {
    const m = cur, h = F.humo[m]; if (!h) return;
    const sumar = (x, y, v) => { if (transitable(m, x, y) || (MAPS[m].warps || {})[x + ',' + y]) h.set(k(x, y), Math.min(1, (h.get(k(x, y)) || 0) + v)); };
    (F.fuego[m] || new Set()).forEach(c => { const [dx, dy] = ADJ4[Math.floor(Math.random() * 4)]; sumar(kx(c) + dx, ky(c) + dy, 0.12); });
    const densos = [...h.entries()].filter(([, d]) => d > 0.3);
    for (let i = 0; i < 10 && densos.length; i++) {
      const [c] = densos[Math.floor(Math.random() * densos.length)], [dx, dy] = ADJ4[Math.floor(Math.random() * 4)];
      sumar(kx(c) + dx, ky(c) + dy, 0.07);
    }
  }
  const pegadoAlFuego = () => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && hayFuego(cur, p.x + dx, p.y + dy)) return true; return false; };

  // El fuego es "sólido": se engancha a las puertas con llave del juego (solid → llaveCerrada). En la emergencia, además,
  // las puertas de evacuación están abiertas (las llaves no cierran el paso durante el simulacro).
  const FUEGO_L = { id: '__fuego', _fuego: true };
  const _llaveCerrada = llaveCerrada, _avisoLlave = avisoLlave;
  llaveCerrada = function (x, y) {
    if (F.activo && F.fase !== 'fin') { if (hayFuego(cur, x, y)) return FUEGO_L; return null; }
    return _llaveCerrada(x, y);
  };
  avisoLlave = function (l, forzar) {
    if (l && l._fuego) { tocarFuego(); return; }
    return _avisoLlave(l, forzar);
  };
  let ultToque = 0;
  function tocarFuego() {                                  // empujar contra las llamas (se llama en cada cuadro mientras empujas)
    if (now() - ultToque < 600) return; ultToque = now();
    F.calor += 0.6;
    if (now() - F.avisoCalor > 2500) { F.avisoCalor = now(); flash('🔥 ¡No atravieses el fuego! Aléjate de las llamas y busca otro camino.', 3500); }
  }

  // ---------------------------------------------------------------------------------------------
  //  INICIO
  // ---------------------------------------------------------------------------------------------
  function start() {
    if (F.activo || (A.S && A.S.active)) return;
    A.closePanel(); A.resetNpcs(); nuevoEstado(); prepararPisos();
    ['piso3', 'pasillo', 'piso2'].forEach(m => { F.npcsGuardados[m] = MAPS[m].npcs; MAPS[m].npcs = []; });
    // la mochila del jugador queda en el escritorio más cercano
    let best = null, bd = 1e9;
    filas('sismos').forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] === 'D') { const d = Math.abs(x - p.x) + Math.abs(y - p.y); if (d < bd) { bd = d; best = [x, y]; } } });
    F.mochila = best;
    F.entrada.sismos = [p.x, p.y]; protegerRuta('sismos', p.x, p.y);
    setBar('🔔 ¡ALARMA DE INCENDIO!', 'Es una actuación: nadie corre peligro. Escucha al profe Andrés.');
    pintarBoton(); pintarAire();
    alarma(3);
    A.sayNpc(T1, '¡FUEGO! ¡Todos atentos!', 3000);
    CLASE.forEach((n, i) => setTimeout(() => { if (F.activo) A.sayNpc(n, ['¡Hay humo!', '¡Fuego!', '😱', '¡Huele a quemado!', '¡Profe!', '¡Ay no!'][i % 6], 1800); }, 400 + i * 250));
    const decir = (nombre, lineas, fin) => {               // si hay otro diálogo abierto, espera a que se cierre
      if (!F.activo) return;
      if (talking) { setTimeout(() => decir(nombre, lineas, fin), 300); return; }
      say(nombre, lineas, fin);
    };
    setTimeout(() => {
      if (!F.activo) return;
      decir('Profesor Andrés', [
        '🔥 ¡INCENDIO! Empezó un fuego en el estante del fondo y en la sala de profesores. Esto es una ACTUACIÓN: nadie corre peligro, pero hagámoslo como si fuera real.',
        '1) DEJA TODO: tu mochila se queda. Las cosas se reemplazan; tú no. 🎒❌',
        '2) Bajamos por la ESCALERA, caminando. ¡Nunca por el ascensor! 🛗❌',
        '3) Si hay HUMO: AGÁCHATE y tápate la nariz y la boca (botón 🧎, o Espacio / A). El humo sube: el aire limpio está abajo. Mira tu barra de 🫁 AIRE.',
        '4) No te acerques al fuego. Si se te prende la ropa: ¡DETENTE, TÍRATE AL SUELO Y RUEDA! 🔥',
        '5) Salimos al patio y nos juntamos en la ZONA DE SEGURIDAD. Yo voy adelante abriendo camino. ¡Vamos! 🚪'
      ], () => {
        if (!F.activo) return;
        F.fase = 'escape'; F.tEscape = now();
        setBar('🔥 ' + PISOS.sismos.tarea, 'Si hay humo: 🧎 agáchate. No vuelvas por tu mochila.');
        document.getElementById('hint').textContent = PISOS.sismos.hint;
        pintarBoton();
        CLASE.forEach((n, i) => A.walk(n, 11, 9, 300 + i * 500, 380, 'down'));
      });
    }, 1700);
  }

  // ---------------------------------------------------------------------------------------------
  //  CAMBIO DE PISO
  // ---------------------------------------------------------------------------------------------
  function alEntrar(m) {
    if (F.lastCur === 'sismos' && F.salioMs == null) F.salioMs = Math.round(now() - (F.tEscape || F.t0));
    if (F.lastCur === 'sismos') CLASE.forEach(n => { n.gone = true; n.goal = null; });      // la clase ya salió adelante
    F.lastCur = m;
    if (PISOS[m]) {
      F.entrada[m] = [p.x, p.y]; protegerRuta(m, p.x, p.y);
      setBar('🔥 ' + PISOS[m].nombre + ' · ' + PISOS[m].tarea, m === 'piso3' ? '¡Hay humo! Agáchate 🧎 y busca la escalera.' : 'Agáchate en el humo 🧎 y aléjate del fuego.');
      document.getElementById('hint').textContent = PISOS[m].hint;
      if (m === 'pasillo' && F.f.martin === 'pendiente') {
        A.place(MARTIN, 25, 5, 'left'); MARTIN.gone = false;
        if (!MAPS.pasillo.npcs.includes(MARTIN)) MAPS.pasillo.npcs.push(MARTIN);
        A.sayNpc(MARTIN, '¡Mi celular! Voy a buscarlo…', 4000);
      }
    } else if (m === 'patio') {
      llegarPatio();
    }
  }
  function llegarPatio() {
    F.fase = 'zona'; F.agachado = false; locked = false;
    CLASE.filter(n => n !== A.T2).forEach(n => { n.gone = false; if (!MAPS.patio.npcs.includes(n)) MAPS.patio.npcs.push(n); });
    const Z = A.ZONE_SLOTS;
    A.place(T1, ...Z.T, 'down'); A.place(KIDS[0], ...Z.K1, 'down'); A.place(KIDS[1], ...Z.K2, 'down'); A.place(KIDS[2], ...Z.K3, 'down'); A.place(KIDS[3], ...Z.K4, 'down');
    A.sayNpc(T1, '¡Aquí! ¡A la zona de seguridad!', 4000);
    setBar('🟩 ¡Saliste del edificio! Ve a la ZONA DE SEGURIDAD con tu curso', '🚒 Llegaron los bomberos: ellos apagan el fuego. Tú ubícate en el lugar marcado 👇');
    document.getElementById('hint').textContent = '🚒 Los bomberos están apagando el incendio · ve a la zona de seguridad (arriba a la derecha)';
    toast('🚒 ¡Llegaron los bomberos! (132)');
    pintarBoton(); pintarAire();
  }

  // ---------------------------------------------------------------------------------------------
  //  ACCIONES DEL JUGADOR
  // ---------------------------------------------------------------------------------------------
  function frente() { const [dx, dy] = V[p.dir]; return [p.x + dx, p.y + dy]; }
  function accion() {
    if (F.fase === 'lista') { presente(); return; }
    if (F.fase === 'ropa') { rodar(); return; }
    if (F.fase !== 'escape') return;
    const [fx, fy] = frente();
    if (cur === 'sismos' && F.mochila && fx === F.mochila[0] && fy === F.mochila[1]) {
      if (!F.f.mochila) { F.f.mochila = true; F.errores++; }
      flash('🎒 ¡Déjala! Devolverse por las cosas hace perder tiempo y el humo avanza. Las cosas se reemplazan; tú no.', 5500);
      return;
    }
    if (cur === 'piso3' && fx === ASCENSOR[0] && fy === ASCENSOR[1]) {
      if (!F.f.ascensor) { F.f.ascensor = true; F.errores++; }
      flash('🛗 ¡NUNCA el ascensor en un incendio! Se puede cortar la luz y quedarías atrapado con humo. Usa la ESCALERA ➜', 6500);
      return;
    }
    if (cur === 'pasillo' && F.f.martin === 'pendiente' && fx === MARTIN.x && fy === MARTIN.y) { hablarMartin(); return; }
    agachar();
  }
  function agachar() {
    if (F.fase !== 'escape') return;
    F.agachado = !F.agachado; pintarBoton();
    if (window.SND) SND.play('click');
  }
  function hablarMartin() {
    MARTIN.dir = OPP[p.dir];
    const opts = [
      { t: '«¡No vuelvas! Las cosas se reemplazan. Vamos juntos a la salida y le avisamos al profe.»', ok: 1, why: '¡Muy bien! Cuidar a un compañero es no dejar que se devuelva y avisar a un adulto.' },
      { t: '«Te acompaño a buscarlo, vamos rápido.»', why: 'Volver es muy peligroso para los dos: el fuego y el humo avanzan rápido. Convéncelo de salir contigo.' },
      { t: 'No digo nada, es su problema.', why: 'Entre compañeros nos cuidamos. Dile que no vuelva y avisen al profesor.' }
    ].sort(() => Math.random() - 0.5);
    A.openPanel('📱 Martín quiere devolverse', `
      <div class="sisScene">📱🔥</div>
      <div class="sisCard"><b>Martín:</b> «¡Mi celular quedó en la sala de sismos! Voy a buscarlo, me demoro un segundo…» ¿Qué le dices?</div>
      <div id="fireOpts"></div><div class="sisFb" id="fireFb">Elige la mejor opción 💛</div>`);
    opts.forEach(o => {
      const b = document.createElement('button'); b.className = 'sisBtn opt'; b.textContent = o.t;
      b.onclick = () => {
        if (o.ok) {
          b.className = 'sisBtn good'; $f('fireFb').textContent = '✅ ' + o.why;
          document.querySelectorAll('#fireOpts button').forEach(x => { x.disabled = true; });
          setTimeout(() => {
            A.closePanel(); F.f.martin = 'ok';
            A.sayNpc(MARTIN, '¡Tienes razón! Vamos, agachados 🙏', 3000);
            A.walk(MARTIN, 37, 6, 600, 300, 'right');
            setBar('🔥 Hall del 2.º piso · ' + PISOS.pasillo.tarea, '¡Bien! Martín sale contigo. Sigue agachado hasta la escalera ➜');
          }, 1400);
        } else { F.errores++; b.className = 'sisBtn soft'; b.disabled = true; $f('fireFb').textContent = '💛 ' + o.why; }
      };
      $f('fireOpts').appendChild(b);
    });
  }
  function rodar() {
    if (F.fase !== 'ropa') return;
    F.ropaN++; if (window.SND) SND.play('blip');
    if (F.ropaN >= 6) {
      F.fase = F.prevFase || 'escape'; locked = false; F.calor = 0; F.f.rodo = true; F.agachado = true;
      flash('✅ ¡Así se apaga! Detenerse, tirarse al suelo y rodar le quita el aire a las llamas. Ahora aléjate del fuego.', 6000);
    }
    pintarBoton();
  }
  function prenderRopa() {
    F.prevFase = F.fase; F.fase = 'ropa'; F.ropaN = 0; F.ropaHasta = now() + 9000; F.f.ropa++; F.errores++;
    locked = true; F.agachado = false;
    flash('🔥 ¡SE TE PRENDIÓ LA ROPA por acercarte al fuego! NO CORRAS: DETENTE, TÍRATE AL SUELO Y RUEDA (aprieta el botón rojo 6 veces)', 9000);
    if (navigator.vibrate) try { navigator.vibrate([200, 80, 200]); } catch (e) { /* ok */ }
    pintarBoton();
  }
  function desmayo() {
    F.errores++; F.desmayos++;
    const e = F.entrada[cur] || [p.x, p.y];
    locked = false; F.fase = 'escape'; F.aire = 100; F.calor = 0; F.agachado = false;
    p.x = e[0]; p.y = e[1]; p.px = e[0] * T; p.py = e[1] * T; p.moving = false;
    const f = document.getElementById('fade'); if (f) { f.style.opacity = 1; setTimeout(() => { f.style.opacity = 0; }, 600); }
    flash('😵 Respiraste mucho humo y te desmayaste. Los bomberos te rescataron… En la vida real el humo es lo más peligroso: ¡AGÁCHATE 🧎 y tápate la boca!', 8000);
    pintarBoton();
  }
  function presente() {
    if (F.llamando === 'P') {
      F.f.lista = true; F.llamando = null; F.si++; F.sigLlamada = now() + 1800;
      F.yoDigo = now() + 1800;
    } else { F.errores++; flash('Espera a que el profe diga tu nombre 😊', 2500); }
  }

  // ---------------------------------------------------------------------------------------------
  //  BUCLE
  // ---------------------------------------------------------------------------------------------
  let ult = 0;
  function loop(t) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.1, (t - (ult || t)) / 1000); ult = t;
    if (!F.activo) return;
    if (cur !== F.lastCur && !locked) alEntrar(cur);
    // la clase sale por la puerta de la sala de sismos
    if (cur === 'sismos') CLASE.forEach(n => { if (!n.gone && F.fase !== 'alarma' && n.x === 11 && n.y === 9 && n.done) { n.gone = true; n.x = n.y = n.fx = n.fy = -9; } });
    if (cur === 'pasillo' && MARTIN.done && MARTIN.x === 37 && !MARTIN.gone) { MARTIN.gone = true; MARTIN.x = MARTIN.y = MARTIN.fx = MARTIN.fy = -9; }
    if (cur === 'pasillo' && F.f.martin === 'pendiente' && Math.random() < dt / 5) A.sayNpc(MARTIN, ['Voy por mi celular…', '¡Me devuelvo un segundo!', '¿Me acompañas a buscarlo?'][Math.floor(Math.random() * 3)], 2800);
    const pausa = talking || uiLock;
    if (PISOS[cur] && !pausa && ['escape', 'ropa'].includes(F.fase)) {
      if (t > F.nextFuego) { F.nextFuego = t + 1700; propagarFuego(); }
      if (t > F.nextHumo) { F.nextHumo = t + 450; esparcirHumo(); }
      // 🫁 aire
      const d = humoEn(cur, p.x, p.y);
      if (F.fase === 'ropa') F.aire -= 5 * dt;
      else if (d > 0.3) {
        F.aire -= (F.agachado ? 1.6 : 11) * d * dt;
        if (!F.agachado) {
          F.f.humoParado += dt;
          if (t - F.avisoHumo > 4500) { F.avisoHumo = t; F.errores++; flash('🌫️ ¡Estás de pie en el humo! AGÁCHATE 🧎 y tápate la boca: el aire limpio está cerca del suelo.', 4000); }
        }
      } else F.aire = Math.min(100, F.aire + 7 * dt);
      // 🔥 calor
      if (F.fase === 'escape') {
        if (pegadoAlFuego()) {
          F.calor += dt; F.aire -= 2 * dt;
          if (t - F.avisoCalor > 3000) { F.avisoCalor = t; flash('🥵 ¡Mucho calor! Estás demasiado cerca del fuego: aléjate.', 3000); }
        } else F.calor = Math.max(0, F.calor - 1.5 * dt);
        if (F.calor >= 2.4) prenderRopa();
      }
      if (F.fase === 'ropa' && t > F.ropaHasta) desmayo();
      if (F.aire <= 0) desmayo();
      pintarAire();
    }
    if (F.fase === 'zona' && cur === 'patio' && !p.moving && p.x === A.ZONE_SLOTS.P[0] && p.y === A.ZONE_SLOTS.P[1]) empezarLista();
    if (F.fase === 'lista') tickLista(t);
    // chispas que suben del fuego
    if (PISOS[cur] && F.fuego[cur] && Math.random() < 0.6) {
      const l = [...F.fuego[cur]]; const c = l[Math.floor(Math.random() * l.length)];
      if (c != null) F.chispas.push({ x: kx(c) * T + 6 + Math.random() * 20, y: ky(c) * T + 10, v: 0, vx: (Math.random() - 0.5) * 20 });
    }
    F.chispas.forEach(s => { s.v += dt; s.y -= 34 * dt; s.x += s.vx * dt; }); F.chispas = F.chispas.filter(s => s.v < 0.9 && s.y > 0);
  }
  requestAnimationFrame(loop);

  function empezarLista() {
    F.fase = 'lista'; F.seq = [KIDS[0], KIDS[1], 'P', KIDS[2], KIDS[3]]; F.si = 0; F.llamando = null; F.sigLlamada = now() + 2200;
    setBar('🟩 ¡Estás a salvo en la zona de seguridad! Pasando lista…', 'Cuando el profe diga tu nombre, aprieta ✋ PRESENTE (o Espacio / A).');
    A.sayNpc(T1, '¡Muy bien! Voy a pasar lista.', 2500);
    pintarBoton();
  }
  function tickLista(t) {
    const nombre = (me && me.name) || 'Estudiante';
    if (F.llamando === 'P') {
      if (t > F.plazo) {
        F.errores++; F.intentosLlamada++;
        if (F.intentosLlamada >= 3) { F.llamando = null; F.si++; F.sigLlamada = t + 1500; flash('Se pasó el momento… ¡La próxima vez responde fuerte! 💛', 4000); }
        else { A.sayNpc(T1, '«' + nombre + '»', 2500); F.plazo = t + 8000; flash('¡El profe te llamó otra vez: aprieta PRESENTE!', 3500); }
      }
      return;
    }
    if (t < F.sigLlamada) return;
    if (F.si >= F.seq.length) { terminar(); return; }
    const w = F.seq[F.si];
    if (w === 'P') { F.llamando = 'P'; F.plazo = t + 8000; F.intentosLlamada = 1; A.sayNpc(T1, '«' + nombre + '»', 2800); setBar('¡Te llamó el profe! Aprieta ✋ PRESENTE', 'Así los adultos y los bomberos saben que estás a salvo.'); }
    else { A.sayNpc(T1, '«' + w.name + '»', 1500); setTimeout(() => A.sayNpc(w, '¡Presente!', 1400), 800); F.si++; F.sigLlamada = t + 2500; }
  }

  // ---------------------------------------------------------------------------------------------
  //  FIN
  // ---------------------------------------------------------------------------------------------
  async function terminar() {
    F.fase = 'fin'; pintarBoton(); bar.style.display = 'none';
    A.sayNpc(T1, '¡Todos a salvo! 👏', 4000);
    const total = Math.round(now() - F.t0);
    const res = await A.postAttempt({ sim: 'incendio', completed: true, errors: F.errores, reactionMs: F.salioMs, totalMs: total });
    const chk = (ok, txt) => `<div>${ok ? '✅' : '⬜'} ${txt}</div>`;
    A.openPanel('🔥 ¡Sobreviviste al incendio!', `
      <div class="sisCard"><div class="sisScene">🚒🎉</div>
        ${chk(!F.f.mochila, 'Saliste sin volver por tu mochila 🎒')}
        ${chk(!F.f.ascensor, 'Bajaste por la escalera, no por el ascensor 🛗')}
        ${chk(F.f.humoParado < 1.5, 'Te agachaste y te tapaste la boca en el humo 🧎')}
        ${chk(!F.f.ropa, 'Te mantuviste lejos del fuego 🔥')}
        ${F.f.ropa ? chk(F.f.rodo, 'Cuando se te prendió la ropa: te detuviste, te tiraste al suelo y rodaste') : ''}
        ${chk(F.f.martin === 'ok', 'Convenciste a Martín de no devolverse por su celular 📱')}
        ${chk(F.f.lista, 'Respondiste ¡presente! en la zona de seguridad ✋')}
      </div>
      <div class="sisCard">
        ${F.salioMs != null ? `⏱️ Saliste de la sala en <b>${(F.salioMs / 1000).toFixed(1)} s</b>.<br>` : ''}
        ${F.desmayos ? `😵 Te desmayaste por el humo <b>${F.desmayos}</b> ${F.desmayos === 1 ? 'vez' : 'veces'}.<br>` : ''}
        ${F.errores ? `💡 Cosas por mejorar: <b>${F.errores}</b>. ¡Practicar te ayuda a hacerlo cada vez mejor!` : '💯 ¡Sin errores! Eres un ejemplo para tu curso.'}
      </div>
      <div class="sisCard">🧯 Recuerda: el humo es lo más peligroso. Agáchate, tápate nariz y boca, nunca uses el ascensor, no te devuelvas por nada y, si se te prende la ropa: ¡detente, tírate al suelo y rueda! Los adultos llaman a bomberos: 132.</div>
      <div class="sisCard">${esc(res.message || '')}</div>
      <button class="sisBtn" id="fireBack">↩ Volver a la sala de sismos</button>`);
    document.getElementById('fireBack').onclick = volver;
  }
  function limpiar() {
    F.activo = false; F.fase = ''; locked = false; F.agachado = false;
    Object.keys(F.npcsGuardados || {}).forEach(m => { MAPS[m].npcs = F.npcsGuardados[m]; });
    MAPS.pasillo.npcs = (MAPS.pasillo.npcs || []).filter(n => n !== MARTIN);
    bar.style.display = 'none'; btn.style.display = 'none'; bar.classList.remove('warn');
    setTimeout(A.resetNpcs, 300);
  }
  function volver() {
    A.closePanel(); const fuera = cur !== 'sismos'; limpiar();
    if (fuera) warp('sismos', 11, 8, 'up'); else document.getElementById('hint').textContent = MAPS[cur].hint;
  }
  function abortar() {
    if (!F.activo || F.fase === 'fin') return;
    volver(); toast('Simulacro de incendio cancelado. ¡Puedes intentarlo cuando quieras! 💛');
  }
  $f('fireExit').onclick = abortar;

  // ---------------------------------------------------------------------------------------------
  //  CONTROLES
  // ---------------------------------------------------------------------------------------------
  btn.addEventListener('pointerdown', e => {
    e.preventDefault(); e.stopPropagation();
    if (F.fase === 'ropa') rodar(); else if (F.fase === 'lista') presente(); else agachar();
  });
  addEventListener('keydown', e => {                       // con la ropa prendida el jugador está quieto (locked): Espacio rueda
    if (F.activo && F.fase === 'ropa' && (e.key === ' ' || e.key === 'Enter') && !e.repeat) { rodar(); e.preventDefault(); }
  });
  const act = document.getElementById('act');
  if (act) act.addEventListener('pointerdown', () => { if (F.activo && F.fase === 'ropa') rodar(); });

  // ---------------------------------------------------------------------------------------------
  //  DIBUJO
  // ---------------------------------------------------------------------------------------------
  function llama(x, y, s) {
    const X = x * T, Y = y * T;
    for (let i = 0; i < 4; i++) {
      const h = 12 + (Math.sin(frame / 4 + i * 1.7 + s) + 1) * 8, cx = X + 2 + i * 7;
      rect(cx, Y + T - h, 8, h, '#e2401c'); rect(cx + 1, Y + T - h * 0.75, 6, h * 0.75, '#ff9f1a'); rect(cx + 2, Y + T - h * 0.42, 4, h * 0.42, '#ffe066');
    }
  }
  function cartelSalida(x, y, flecha) {
    const X = x * T, Y = y * T;
    rect(X + 2, Y + 4, T - 4, 14, '#0b6e3a'); rect(X + 3, Y + 5, T - 6, 12, '#18a558');
    ctx.save(); ctx.fillStyle = '#fff'; ctx.font = 'bold 7px Courier New'; ctx.textAlign = 'center'; ctx.fillText('SALIDA', X + 16, Y + 11); ctx.fillText(flecha, X + 16, Y + 17); ctx.restore();
  }
  function dibujarAscensor() {
    const X = ASCENSOR[0] * T, Y = ASCENSOR[1] * T;
    rect(X + 1, Y + 1, T - 2, T - 2, '#7f8c8d'); rect(X + 3, Y + 5, 12, T - 6, '#bdc3c7'); rect(X + 17, Y + 5, 12, T - 6, '#bdc3c7'); rect(X + 15, Y + 5, 2, T - 6, '#555');
    rect(X + 12, Y + 1, 8, 4, '#222'); ctx.save(); ctx.fillStyle = '#f39c12'; ctx.font = 'bold 6px Courier New'; ctx.textAlign = 'center'; ctx.fillText('▲▼', X + 16, Y + 5);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 7px Courier New'; ctx.fillText('ASCENSOR', X + 16, Y - 3); ctx.restore();
  }
  function agachado(X, Y) {                               // en cuclillas, más bajo, con el brazo tapando nariz y boca
    rect(X + 5, Y + 28, 22, 3, 'rgba(0,0,0,.28)');
    rect(X + 6, Y + 24, 9, 5, '#2d3436'); rect(X + 17, Y + 24, 9, 5, '#2d3436');           // rodillas dobladas
    rect(X + 5, Y + 28, 8, 2, '#111'); rect(X + 19, Y + 28, 8, 2, '#111');                 // zapatos
    rect(X + 8, Y + 16, 16, 10, '#e74c3c');                                                 // cuerpo inclinado
    rect(X + 10, Y + 9, 12, 9, '#f5cba7'); rect(X + 9, Y + 7, 14, 4, '#3b2412');           // cabeza baja
    rect(X + 12, Y + 11, 2, 2, '#222'); rect(X + 18, Y + 11, 2, 2, '#222');
    rect(X + 9, Y + 14, 14, 4, '#e74c3c'); rect(X + 11, Y + 14, 10, 3, '#dfe6e9');        // brazo y manga sobre nariz y boca
  }
  function rodando(X, Y) {
    ctx.save(); ctx.translate(X + 16, Y + 22); ctx.rotate((frame / 4) % (Math.PI * 2));
    rect(-12, -6, 24, 12, '#e74c3c'); rect(8, -6, 8, 12, '#f5cba7'); rect(14, -6, 3, 12, '#3b2412'); rect(-16, -5, 5, 10, '#2d3436');
    ctx.restore();
    const resto = Math.max(0, 6 - F.ropaN);
    for (let i = 0; i < resto; i++) { const h = 6 + Math.random() * 8; rect(X + 4 + i * 4, Y + 18 - h, 4, h, i % 2 ? '#ff9f1a' : '#e2401c'); }
  }

  const _drawMap = SISMOS.drawMap, _drawTop = SISMOS.drawTop, _drawPlayer = SISMOS.drawPlayer, _onAction = SISMOS.onAction, _blockWarp = SISMOS.blockWarp;
  SISMOS.drawMap = function () {
    _drawMap.apply(this, arguments);
    if (cur === 'piso3') dibujarAscensor();                // el ascensor siempre está (en una emergencia no se usa)
    if (!F.activo) return;
    if (PISOS[cur]) {
      (F.fuego[cur] || []).forEach(c => {                   // resplandor del fuego en el piso
        ctx.fillStyle = 'rgba(255,110,0,' + (0.22 + 0.08 * Math.sin(frame / 5 + c)).toFixed(2) + ')';
        ctx.fillRect(kx(c) * T - 6, ky(c) * T - 6, T + 12, T + 12);
        rect(kx(c) * T + 2, ky(c) * T + T - 6, T - 4, 5, '#3a2a20');
      });
      if (cur === 'sismos') cartelSalida(10, 9, '⬇');
      if (cur === 'piso3') cartelSalida(20, 2, '➜');
      if (cur === 'pasillo') { cartelSalida(10, 9, '➜'); cartelSalida(24, 9, '➜'); cartelSalida(37, 2, '➜'); }
      if (cur === 'piso2') cartelSalida(21, 4, '➜');
      if (cur === 'sismos' && F.mochila) {                  // tu mochila sobre el escritorio
        const X = F.mochila[0] * T, Y = F.mochila[1] * T;
        rect(X + 9, Y + 4, 14, 16, '#2c5aa0'); rect(X + 11, Y + 2, 10, 4, '#1d3d6e'); rect(X + 11, Y + 12, 10, 6, '#3d72c4');
      }
    }
    if (cur === 'patio' && ['zona', 'lista', 'fin'].includes(F.fase)) {
      const Z = A.ZONE, X = Z.x1 * T, Y = Z.y1 * T, W = (Z.x2 - Z.x1 + 1) * T, H = (Z.y2 - Z.y1 + 1) * T;
      ctx.fillStyle = 'rgba(46,204,113,.35)'; ctx.fillRect(X, Y, W, H);
      ctx.strokeStyle = '#1e8449'; ctx.lineWidth = 3; ctx.setLineDash([8, 5]); ctx.strokeRect(X + 1.5, Y + 1.5, W - 3, H - 3); ctx.setLineDash([]);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 9px Courier New'; ctx.textAlign = 'center'; ctx.fillText('ZONA DE SEGURIDAD', X + W / 2, T * 0.65); ctx.textAlign = 'left';
    }
  };
  SISMOS.drawPlayer = function () {
    if (F.activo && F.fase === 'ropa') { rodando(p.px, p.py); return true; }
    if (F.activo && F.agachado && F.fase === 'escape') { agachado(p.px, p.py); return true; }
    return _drawPlayer.apply(this, arguments);
  };
  SISMOS.drawTop = function () {
    _drawTop.apply(this, arguments);
    if (!F.activo) return;
    const W = MAP[0].length * T, H = MAP.length * T;
    if (PISOS[cur]) {
      (F.fuego[cur] || []).forEach(c => llama(kx(c), ky(c), c % 7));
      ctx.fillStyle = '#ffd43b'; F.chispas.forEach(s => ctx.fillRect(s.x, s.y, 2, 2));
      (F.humo[cur] || new Map()).forEach((d, c) => {            // humo: nubes suaves, más densas arriba de cada casilla
        if (d < 0.08) return;
        const X = kx(c) * T + 16 + Math.sin(frame / 40 + c) * 4, Y = ky(c) * T + 10 + Math.cos(frame / 50 + c * 1.3) * 3;
        const g = ctx.createRadialGradient(X, Y, 2, X, Y, T * 0.95);
        g.addColorStop(0, 'rgba(55,55,62,' + (d * 0.78).toFixed(2) + ')'); g.addColorStop(1, 'rgba(55,55,62,0)');
        ctx.fillStyle = g; ctx.fillRect(X - T, Y - T, T * 2, T * 2);
      });
      if (F.fase === 'escape' || F.fase === 'ropa') { const [sx, sy] = PISOS[cur].salida; A.arrow(sx, sy); }
      if (cur === 'pasillo' && F.f.martin === 'pendiente' && !MARTIN.gone) A.glow(MARTIN.x, MARTIN.y);
      // luz roja de la alarma
      const a = F.fase === 'alarma' ? 0.16 + 0.12 * Math.sin(frame / 4) : 0.05 + 0.04 * Math.sin(frame / 10);
      ctx.fillStyle = 'rgba(255,40,0,' + a.toFixed(3) + ')'; ctx.fillRect(0, 0, W, H);
      if (F.aire < 35 && F.fase !== 'alarma') { ctx.fillStyle = 'rgba(0,0,0,' + ((35 - F.aire) / 35 * 0.45).toFixed(2) + ')'; ctx.fillRect(0, 0, W, H); }   // se nubla la vista
    } else if (cur === 'patio') {
      for (let x = 0; x < 15; x++) {                              // el edificio humea detrás de la reja
        const o = Math.sin(frame / 25 + x) * 4;
        ctx.fillStyle = 'rgba(80,80,88,.45)'; ctx.beginPath(); ctx.arc(x * T + 16 + o, 6 + Math.sin(frame / 18 + x * 2) * 3, 14, 0, 7); ctx.fill();
        if (x % 4 === 1) llama(x, -0.4, x);
      }
      if (F.fase === 'zona') { A.arrow(...A.ZONE_SLOTS.P); A.glow(...A.ZONE_SLOTS.P); }
      if (F.yoDigo && now() < F.yoDigo) A.bubble(p.px, p.py, '¡Presente!');
    }
  };
  SISMOS.onAction = function () {
    if (F.activo) { accion(); return true; }
    if (cur === 'piso3') {
      const [fx, fy] = frente();
      if (fx === ASCENSOR[0] && fy === ASCENSOR[1]) { say('🛗 Ascensor', ['Ascensor del colegio: es para personas con movilidad reducida y para subir materiales pesados.', '⚠️ En un incendio o un sismo NUNCA se usa: se puede cortar la luz y quedarías atrapado. En una emergencia, siempre por la escalera.']); return true; }
    }
    return _onAction.apply(this, arguments);
  };
  SISMOS.blockWarp = function () {
    if (!F.activo || F.fase === 'fin') return _blockWarp.apply(this, arguments);
    if (F.fase === 'ropa' || F.fase === 'alarma') return true;
    if (!PISOS[cur]) { toast('Quédate con tu curso en la zona de seguridad 🟩'); return true; }
    if (!salidaOk(cur, p.x, p.y)) {
      F.f.devolverse++; F.errores++;
      flash('🚫 ¡No te devuelvas ni entres a otras salas! Sigue los carteles verdes de SALIDA hacia el patio.', 5000);
      return true;
    }
    if (cur === 'pasillo' && F.f.martin === 'pendiente') {
      flash('📱 ¡Espera! Martín quiere devolverse por su celular. Ve a hablar con él (el que brilla) antes de bajar.', 5000);
      return true;
    }
    return false;
  };

  window.INCENDIO = { start, activo: () => !!F.activo, _F: F };
})();
