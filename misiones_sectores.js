// ===== MISIONES POR SECTOR + LOGROS + MEDALLAS (núcleo) =====
// Se carga al final de index.html, DESPUÉS de mision_jabon.js:
//   <script src="misiones_sectores.js"></script>   ← este archivo (panel de minijuegos, personajes, menú y avisos)
//   <script src="minijuegos.js"></script>          ← minijuegos en pantalla (penales, cuerda, ajedrez…)
//   <script src="minijuegos_mapa.js"></script>     ← minijuegos que se juegan caminando por el mapa (conos, carrera, libros…)
//
// Cada sector del colegio tiene 5 misiones (las define el servidor en logros.js). Al cumplir las 5 se gana una MEDALLA.
//  · Patio ⚽ (profe Tomás) · Jardín 🌳 (guardaparque Lucía) · Baños 🚻 (auxiliar de aseo) · Biblioteca 📚 (secretaria)
//  · Sala de sismos 🦺 (profe Andrés, dentro de la sala) · las salas de chatbots, psicología y convivencia
//    se cumplen jugando en esas salas.
// Usa del juego: MAPS, cur, p, T, V, ctx, rect, frame, me, drawHud, toast, say, isProf, uiLock, keys, DIRS, talking, locked,
//   action, onArrive, showMs, dibujarLlaves, drawPerson, skinOf, JARDIN.
(function () {
  'use strict';
  if (window.LOGROS) return;
  const $ = id => document.getElementById(id);
  const uid = () => localStorage.getItem('rpgUserId') || '';
  const esProfeRol = () => sessionStorage.getItem('rol') === 'profesor';
  const escT = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const snd = n => { try { if (window.SND) SND.play(n); } catch (e) {} };

  // ---------------------------------------------------------------------------------------------
  //  ESTILOS
  // ---------------------------------------------------------------------------------------------
  const css = document.createElement('style');
  css.textContent = `
  #mgx{position:fixed;inset:0;z-index:38;display:none;align-items:center;justify-content:center;background:rgba(10,6,30,.78);padding:8px}
  #mgBox{width:min(820px,100%);max-height:100%;display:flex;flex-direction:column;background:linear-gradient(180deg,#2d1f5c,#1d1440);color:#fff;
    border:4px solid #f5c542;border-radius:6px;box-shadow:0 0 0 4px #4a2a00,8px 10px 0 4px #00000077;font-family:"Courier New",monospace;overflow:hidden}
  #mgHead{display:flex;align-items:center;gap:8px;padding:7px 10px;background:#3c2d7a;border-bottom:3px solid #f5c542;flex:none}
  #mgHead b{font-family:"Press Start 2P",monospace;font-size:10px;color:#ffd84a;text-shadow:2px 2px 0 #000;line-height:1.4}
  #mgInfo{margin-left:auto;font-weight:bold;font-size:14px;color:#9fe8ff;white-space:nowrap}
  #mgX{font:inherit;font-weight:bold;padding:5px 10px;border:2px solid #fff;border-radius:6px;background:#e74c3c;color:#fff;cursor:pointer}
  #mgBody{flex:1;min-height:0;overflow:auto;padding:10px;position:relative}
  #mgBody canvas{display:block;margin:0 auto;max-width:100%;max-height:calc(var(--alto,100dvh) - 190px);image-rendering:pixelated;background:#111;border:3px solid #000;border-radius:4px;touch-action:none}
  #mgPad{display:none;gap:10px;justify-content:center;align-items:center;padding:6px 10px 8px;flex:none;flex-wrap:wrap}
  #mgPad button{font:inherit;font-weight:bold;font-size:22px;width:64px;height:56px;border:3px solid #fff;border-radius:12px;background:#3c2d7a;color:#fff;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none}
  #mgPad button.A{width:96px;border-radius:30px;background:radial-gradient(circle at 35% 30%,#ffe27a,#f0a500 60%,#b86e00);color:#3a2200;font-family:"Press Start 2P",monospace;font-size:16px}
  #mgPad button:active,#mgPad button.on{transform:translateY(2px);filter:brightness(1.2)}
  #mgMsg{min-height:18px;padding:0 12px 8px;font-size:13px;color:#ffeaa7;flex:none}
  .mgCard{background:#120c2c;border:2px solid #4b3b8f;border-radius:4px;padding:10px;margin-bottom:8px}
  .mgCard h4{margin:0 0 6px;font-size:15px;color:#ffd84a}
  .mgCard p{margin:4px 0;font-size:13px;line-height:1.4;color:#e6ddff}
  .mgBtn{font:inherit;font-weight:bold;font-size:14px;color:#fff;background:#3c2d7a;border:2px solid #8e7be0;border-radius:6px;padding:8px 12px;cursor:pointer;box-shadow:0 3px 0 #120c2c}
  .mgBtn.go{background:#1e6b45;border-color:#2ecc71}
  .mgBtn.warn{background:#7a2d2d;border-color:#e74c3c}
  .mgBtn:disabled{opacity:.45;cursor:not-allowed}
  .mgBtn:active{transform:translateY(2px);box-shadow:0 1px 0 #120c2c}
  .mgMis{display:grid;gap:8px}
  .mgMis .mgIt{display:grid;grid-template-columns:34px 1fr auto;gap:8px;align-items:center;background:#120c2c;border:2px solid #4b3b8f;border-radius:4px;padding:8px}
  .mgMis .mgIt.ok{border-color:#2ecc71;background:#10291f}
  .mgMis .mgIc{font-size:24px;text-align:center}
  .mgMis .mgNm{font-weight:bold;font-size:14px}
  .mgMis .mgDs{font-size:12px;color:#cdbcff;line-height:1.35;margin-top:2px}
  .mgMis .mgSt{font-size:12px;color:#ffd84a;margin-top:3px}
  .mgMed{display:flex;gap:12px;align-items:center;background:linear-gradient(90deg,#3a2a00,#120c2c);border:3px solid #f5c542;border-radius:6px;padding:10px;margin-top:10px}
  .mgMed .mi{font-size:44px;line-height:1;filter:drop-shadow(2px 2px 0 #000)}
  .mgMed.lock .mi{filter:grayscale(1) brightness(.6)}
  .mgRes{position:absolute;inset:0;display:flex;background:rgba(10,6,30,.86);padding:12px;overflow:auto}
  .mgRes>div{width:min(520px,100%);margin:auto;text-align:center;background:#120c2c;border:3px solid #f5c542;border-radius:6px;padding:16px}
  .mgRes .big{font-size:64px;line-height:1.1}
  .mgRes h3{margin:6px 0;font-family:"Press Start 2P",monospace;font-size:14px;color:#ffd84a;line-height:1.5}
  .mgRes p{font-size:15px;line-height:1.5;margin:8px 0}
  .mgRes .bt{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:12px}
  #medPop{position:fixed;inset:0;z-index:45;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.6)}
  #medPop>div{background:radial-gradient(circle,#4a3600,#1d1440 70%);border:4px solid #f5c542;border-radius:10px;padding:22px 26px;text-align:center;color:#fff;
    font-family:"Courier New",monospace;box-shadow:0 0 40px #f5c54288;animation:medIn .7s cubic-bezier(.2,1.6,.4,1)}
  #medPop .m{font-size:84px;line-height:1;animation:medSpin 1.6s ease-in-out infinite alternate}
  #medPop h3{font-family:"Press Start 2P",monospace;font-size:13px;color:#ffd84a;line-height:1.6;margin:10px 0 4px}
  @keyframes medIn{from{transform:scale(.2) rotate(-20deg);opacity:0}to{transform:scale(1);opacity:1}}
  @keyframes medSpin{from{transform:rotate(-8deg) scale(1)}to{transform:rotate(8deg) scale(1.08)}}
  /* Menú del jugador: medallas y misiones por sector */
  .lgMeds{display:grid;grid-template-columns:repeat(auto-fill,minmax(86px,1fr));gap:6px;margin-bottom:10px}
  .lgMeds button{font:inherit;color:#fff;background:#2d1f5c;border:2px solid #4b3b8f;border-radius:4px;padding:6px 3px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px;line-height:1.15}
  .lgMeds button .i{font-size:26px;line-height:1}
  .lgMeds button small{font-size:10px;color:#cdbcff}
  .lgMeds button b{font-size:11px}
  .lgMeds button.lock .i{filter:grayscale(1) brightness(.55)}
  .lgMeds button.got{border-color:#f5c542;background:linear-gradient(#4a3600,#2d1f5c)}
  .lgMeds button.sel{box-shadow:0 0 0 2px #9fe8ff}
  .lgTabs{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:8px}
  .lgTabs button{font:inherit;font-weight:bold;font-size:12px;color:#fff;background:#3c2d7a;border:2px solid #8e7be0;border-radius:14px;padding:4px 9px;cursor:pointer}
  .lgTabs button.sel{background:#f0a500;border-color:#fff3c4;color:#3a2200}
  .lgTabs button.ok{border-color:#2ecc71}
  .lgHd{font-size:12px;color:#9fe8ff;margin:2px 0 6px}
  `;
  document.head.appendChild(css);

  // ---------------------------------------------------------------------------------------------
  //  DATOS DE LOGROS (servidor: logros.js)
  // ---------------------------------------------------------------------------------------------
  let datos = null;
  async function cargar() {
    try {
      const r = await fetch('/api/logros?userId=' + encodeURIComponent(esProfeRol() ? '' : uid()), { cache: 'no-store' });
      if (r.ok) datos = await r.json();
    } catch (e) {}
    return datos;
  }
  const sector = id => datos && (datos.sectores || []).find(s => s.id === id);
  const misionDe = id => { if (!datos) return null; for (const s of datos.sectores) { const m = s.misiones.find(x => x.id === id); if (m) return m; } return null; };

  // Al ganar un minijuego: el servidor paga 📝 (una vez cada 30 min) y revisa las medallas
  async function reportar(mision, puntaje, opts) {
    opts = opts || {};
    if (esProfeRol()) return { ok: true, reward: 0, message: '👩‍🏫 Modo profesor: la misión se juega, pero las 📝 son para los estudiantes.' };
    const userId = uid();
    if (!userId) return { ok: false, message: '⚠️ No encontré tu usuario. Recarga el juego.' };
    try {
      const r = await fetch('/api/logros/completar', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, mision, puntaje, menorEsMejor: !!opts.menorEsMejor }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || 'Error de conexión');
      if (d.player) { me = d.player; try { drawHud(); } catch (e) {} }
      if (d.sectores) datos = { sectores: d.sectores, renewMin: datos && datos.renewMin };
      if (d.reward) { snd('mission'); try { sndQuiet = Date.now() + 1500; } catch (e) {} }
      setTimeout(revisarAvisos, 900);
      return d;
    } catch (e) { return { ok: false, message: '⚠️ ' + e.message }; }
  }

  // ---------------------------------------------------------------------------------------------
  //  AVISOS: misiones nuevas cumplidas (también las de los chatbots) y medallas ganadas
  // ---------------------------------------------------------------------------------------------
  const kVistos = () => 'logrosVistos:' + uid(), kMeds = () => 'medallasVistas:' + uid();
  const leer = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  let colaMed = [], medAbierta = false;
  async function revisarAvisos(recargar) {
    if (esProfeRol() || sessionStorage.getItem('rol') !== 'estudiante' || !uid()) return;
    if (recargar || !datos) await cargar();
    if (!datos || !datos.sectores) return;
    const hechas = [], meds = [];
    datos.sectores.forEach(s => { s.misiones.forEach(m => { if (m.hecha) hechas.push(m.id); }); if (s.medallaAt) meds.push(s.id); });
    const vistos = leer(kVistos()), mv = leer(kMeds());
    if (!Array.isArray(vistos)) { guardar(kVistos(), hechas); guardar(kMeds(), meds); return; }   // primera vez: sin avisos de lo anterior
    const nuevasM = hechas.filter(id => !vistos.includes(id));
    if (nuevasM.length) {
      const m = misionDe(nuevasM[0]), s = datos.sectores.find(x => x.misiones.some(y => y.id === nuevasM[0]));
      toast('🎯 ¡Logro cumplido! ' + (s ? s.icono + ' ' : '') + (m ? m.nombre : '') + (nuevasM.length > 1 ? ' (+' + (nuevasM.length - 1) + ' más)' : ''));
      guardar(kVistos(), hechas);
    }
    const nuevasMed = meds.filter(id => !(mv || []).includes(id));
    if (nuevasMed.length) { guardar(kMeds(), meds); nuevasMed.forEach(id => colaMed.push(sector(id))); mostrarMedalla(); }
  }
  function mostrarMedalla() {
    if (medAbierta || !colaMed.length) return;
    const s = colaMed.shift(); if (!s) return;
    medAbierta = true;
    let el = $('medPop');
    if (!el) { el = document.createElement('div'); el.id = 'medPop'; document.body.appendChild(el); }
    el.innerHTML = '<div><div class="m">' + s.medalla.icono + '</div><h3>¡NUEVA MEDALLA!</h3>' +
      '<div style="font-size:22px;font-weight:bold;margin:4px 0">' + escT(s.medalla.nombre) + '</div>' +
      '<div style="color:#9fe8ff;font-size:15px">' + escT(s.medalla.lema) + '</div>' +
      '<p style="font-size:13px;max-width:300px;margin:10px auto">Cumpliste las 5 misiones de ' + escT(s.icono + ' ' + s.nombre) + '. ¡Mírala en el menú ☰!</p>' +
      '<button class="mgBtn go" id="medOk">¡Genial! ✨</button></div>';
    el.style.display = 'flex';
    snd('diamond');
    const cerrar = () => { el.style.display = 'none'; medAbierta = false; setTimeout(mostrarMedalla, 300); };
    $('medOk').onclick = cerrar; el.onclick = e => { if (e.target === el) cerrar(); };
  }
  setTimeout(() => revisarAvisos(true), 2500);
  addEventListener('pageshow', () => setTimeout(() => revisarAvisos(true), 1800));   // al volver de un chatbot
  setInterval(() => { if (document.visibilityState === 'visible') revisarAvisos(true); }, 60000);

  // ---------------------------------------------------------------------------------------------
  //  PANEL DE MINIJUEGOS (MG): pantalla encima del mapa con su canvas o contenido y botones táctiles
  // ---------------------------------------------------------------------------------------------
  const box = document.createElement('div');
  box.id = 'mgx';
  box.innerHTML = '<div id="mgBox"><div id="mgHead"><b id="mgTit"></b><span id="mgInfo"></span><button id="mgX">✖ Salir</button></div>' +
    '<div id="mgBody"></div><div id="mgPad"></div><div id="mgMsg"></div></div>';
  document.body.appendChild(box);

  let G = null, raf = 0, last = 0, cv = null, gx = null;
  const TECLAS = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', a: 'left', d: 'right', w: 'up', s: 'down', ' ': 'A', Enter: 'A' };

  function cerrarMG() {
    if (!G && box.style.display !== 'flex') return;
    const g = G; G = null;
    cancelAnimationFrame(raf);
    try { if (g && g.salir) g.salir(); } catch (e) {}
    box.style.display = 'none'; $('mgBody').innerHTML = ''; $('mgPad').innerHTML = ''; $('mgMsg').textContent = ''; $('mgInfo').textContent = '';
    uiLock = false; try { DIRS.forEach(k => keys[k] = false); Object.keys(keys).forEach(k => keys[k] = false); } catch (e) {}
  }
  $('mgX').onclick = cerrarMG;

  const escribiendo = e => /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '');
  addEventListener('keydown', e => {
    if (box.style.display !== 'flex') return;
    if (e.key === 'Escape') { cerrarMG(); return; }
    if (escribiendo(e)) return;                          // en un buscador se escribe normal (espacio, a, s, d, w…)
    const k = TECLAS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (k && G && G.key) { e.preventDefault(); if (!(k === 'A' && e.repeat)) G.key(k, true); }
    else if (k) e.preventDefault();
  }, true);
  addEventListener('keyup', e => {
    if (box.style.display !== 'flex' || escribiendo(e)) return;
    const k = TECLAS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (k && G && G.key) G.key(k, false);
  }, true);

  // opts: { titulo, canvas:[w,h], pad:['left','right','up','down','A'], juego }
  // juego: { iniciar(api), tick(dt), dibujar(g), key(k, down), tap(x, y), salir() }
  function abrirMG(opts) {
    cerrarMG();
    uiLock = true; try { Object.keys(keys).forEach(k => keys[k] = false); } catch (e) {}
    box.style.display = 'flex';
    $('mgTit').textContent = opts.titulo || '';
    const body = $('mgBody'); body.innerHTML = ''; body.style.minHeight = '';
    cv = null; gx = null;
    if (opts.canvas) {
      cv = document.createElement('canvas'); cv.width = opts.canvas[0]; cv.height = opts.canvas[1]; body.appendChild(cv); gx = cv.getContext('2d');
      cv.addEventListener('pointerdown', e => {
        e.preventDefault();
        if (!G || !G.tap) return;
        const r = cv.getBoundingClientRect();
        G.tap((e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height);
      });
    }
    const pad = $('mgPad'); pad.innerHTML = '';
    const NOM = { left: '◀', right: '▶', up: '▲', down: '▼', A: 'A' };
    (opts.pad || []).forEach(k => {
      const b = document.createElement('button'); b.textContent = NOM[k]; if (k === 'A') b.className = 'A';
      const on = e => { e.preventDefault(); b.classList.add('on'); if (G && G.key) G.key(k, true); };
      const off = () => { b.classList.remove('on'); if (G && G.key) G.key(k, false); };
      b.addEventListener('pointerdown', on); ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => b.addEventListener(t, off));
      b.addEventListener('contextmenu', e => e.preventDefault());
      pad.appendChild(b);
    });
    pad.style.display = (opts.pad || []).length ? 'flex' : 'none';
    G = opts.juego;
    const api = {
      body, canvas: cv, g: gx,
      info: t => { $('mgInfo').textContent = t; },
      msg: t => { $('mgMsg').textContent = t || ''; },
      // fin del juego: { gano, puntaje, titulo, texto, mision, menorEsMejor, emoji, otraVez }
      fin: async r => {
        const jugando = G; if (!jugando) return;
        jugando.terminado = true;
        // si el panel está casi vacío (misiones del mapa, o juegos que ya borraron su contenido), se agranda para que el resultado se vea completo
        body.style.minHeight = Math.max(200, Math.min(440, (window.innerHeight || 600) - 110)) + 'px';
        const capa = document.createElement('div'); capa.className = 'mgRes';
        capa.innerHTML = '<div><div class="big">' + (r.emoji || (r.gano ? '🎉' : '😅')) + '</div><h3>' + escT(r.titulo || (r.gano ? '¡MISIÓN CUMPLIDA!' : '¡CASI!')) + '</h3>' +
          '<p>' + (r.html || escT(r.texto || '')) + '</p><p class="rw" style="color:#7dff9b;font-weight:bold"></p><div class="bt">' +
          '<button class="mgBtn" data-r="1">🔁 Jugar otra vez</button><button class="mgBtn warn" data-r="0">✖ Salir</button></div></div>';
        body.appendChild(capa);
        capa.querySelector('[data-r="1"]').onclick = () => abrirMG(opts.reiniciar ? opts.reiniciar() : opts);
        capa.querySelector('[data-r="0"]').onclick = cerrarMG;
        snd(r.gano ? 'correct' : 'wrong');
        if (r.gano && r.mision) {
          const rw = capa.querySelector('.rw'); rw.textContent = 'Guardando…';
          const d = await reportar(r.mision, r.puntaje, { menorEsMejor: r.menorEsMejor });
          rw.textContent = d.message || '';
        }
      },
      cerrar: cerrarMG
    };
    last = performance.now();
    try { if (G.iniciar) G.iniciar(api); } catch (e) { console.error(e); }
    const loop = t => {
      if (!G) return;
      const dt = Math.min(0.05, Math.max(0, (t - last) / 1000)); last = t;
      try { if (!G.terminado && G.tick) G.tick(dt); if (G.dibujar && gx) G.dibujar(gx); } catch (e) { console.error(e); }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return api;
  }

  // ---------------------------------------------------------------------------------------------
  //  MINIJUEGOS REGISTRADOS (los agregan minijuegos.js y minijuegos_mapa.js)
  //  JUEGOS[id] = { tipo: 'pantalla' | 'mapa', abrir() }
  // ---------------------------------------------------------------------------------------------
  const JUEGOS = {};

  // ---------------------------------------------------------------------------------------------
  //  MINIJUEGOS EN EL MAPA: uno a la vez (MAPA.activo) con ganchos al dibujo, al caminar y a la tecla A
  //  activo = { id, sector, hud(), dibujar(), arriba(), llegar(), accion() → true si usó la tecla, tick(), cancelar() }
  // ---------------------------------------------------------------------------------------------
  const MAPA = { activo: null };
  function iniciarMapa(juego) {
    if (MAPA.activo && MAPA.activo.cancelar) MAPA.activo.cancelar(true);
    MAPA.activo = juego;
    try { showMs(); } catch (e) {}
  }
  function terminarMapa() { MAPA.activo = null; try { showMs(); } catch (e) {} }

  const _llaves = dibujarLlaves;
  dibujarLlaves = function () {                          // capa del mapa (debajo de las personas)
    _llaves.apply(this, arguments);
    try { DECOR.forEach(f => f()); if (MAPA.activo && MAPA.activo.dibujar) MAPA.activo.dibujar(); } catch (e) { console.error(e); }
  };
  const DECOR = [];                                      // dibujos fijos del mapa (letreros, etc.)
  if (window.JARDIN && JARDIN.drawTop) {                 // capa de arriba (encima de las personas)
    const _top = JARDIN.drawTop;
    JARDIN.drawTop = function () { _top.apply(this, arguments); try { if (MAPA.activo && MAPA.activo.arriba) MAPA.activo.arriba(); } catch (e) { console.error(e); } };
  }
  const _arrive = onArrive;
  onArrive = function () { _arrive.apply(this, arguments); try { if (MAPA.activo && MAPA.activo.llegar) MAPA.activo.llegar(); } catch (e) { console.error(e); } };
  const _action = action;
  action = function () {
    if (!talking && !p.moving && !locked && !uiLock && MAPA.activo && MAPA.activo.accion) {
      try { if (MAPA.activo.accion()) return; } catch (e) { console.error(e); }
    }
    return _action.apply(this, arguments);
  };
  const _showMs = showMs;
  showMs = function () {
    _showMs.apply(this, arguments);
    const el = $('ms');
    if (el && MAPA.activo && MAPA.activo.hud) el.textContent = MAPA.activo.hud();
  };
  // Reloj grande arriba de la pantalla mientras hay un minijuego del mapa en curso (se ve en computador, celular y tablet)
  const reloj = document.createElement('div');
  reloj.id = 'mapaReloj';
  reloj.style.cssText = 'position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:30;display:none;pointer-events:none;' +
    'background:#1d1440;color:#fff;border:3px solid #f5c542;border-radius:8px;padding:6px 14px;box-shadow:0 0 0 3px #4a2a00,4px 5px 0 2px #0007;' +
    'font:bold clamp(14px,3vw,22px) "Courier New",monospace;text-align:center;white-space:nowrap;max-width:94vw;overflow:hidden;text-overflow:ellipsis';
  document.body.appendChild(reloj);
  function pintarReloj() {
    const a = MAPA.activo;
    if (!a || !a.hud) { reloj.style.display = 'none'; return; }
    const r = a.reloj ? a.reloj() : null;                       // { txt, urgente } para los juegos contra reloj
    reloj.textContent = r ? r.txt : a.hud();
    reloj.style.borderColor = r && r.urgente ? '#e74c3c' : '#f5c542';
    reloj.style.background = r && r.urgente ? (Math.floor(Date.now() / 400) % 2 ? '#7a1010' : '#1d1440') : '#1d1440';
    reloj.style.display = 'block';
  }
  setInterval(() => {
    if (!MAPA.activo) { reloj.style.display = 'none'; return; }
    try { if (MAPA.activo.tick) MAPA.activo.tick(); } catch (e) { console.error(e); }
    try { showMs(); } catch (e) {}
    pintarReloj();
  }, 200);

  // ---------------------------------------------------------------------------------------------
  //  PANEL DE UN SECTOR: sus 5 misiones, su estado y su medalla
  // ---------------------------------------------------------------------------------------------
  const ICONO_TIPO = { aciertos: '✅', diamantes: '💎', juego: '🎮', ciclo: '🔄', sismo: '🦺', psico: '🧠', conv: '🤝' };
  function estadoTxt(m) {
    if (m.tipo === 'juego') {
      if (!m.hecha) return '🔸 pendiente · premio +' + m.reward + ' 📝';
      return '✅ cumplida' + (m.mejor != null ? ' · récord: ' + m.mejor : '') + (m.renuevaMin ? ' · 📝 de nuevo en ' + m.renuevaMin + ' min' : ' · ¡📝 disponibles otra vez!');
    }
    if (m.tipo === 'aciertos' || m.tipo === 'diamantes') return (m.hecha ? '✅ cumplida' : '🔸 ' + (m.avance || 'pendiente')) + ' · sin 📝 (es un logro)';
    if (m.tipo === 'psico' || m.tipo === 'conv') return m.hecha ? '✅ cumplida' : '🔸 ' + (m.avance || 'pendiente');
    const rc = m.id === 'reciclaje' && window.JARDIN && JARDIN.reciclaje;   // ♻️ reciclaje del jardín (jardin.js)
    if (rc) {
      const e = rc.estado();
      if (e === 'hecha') return '✅ cumplida · basura nueva en ' + rc.minRenovar() + ' min';
      if (e === 'curso') return '⏳ en curso · ' + rc.avance() + ' residuos clasificados';
      if (e === 'lista') return '🎉 ¡todo clasificado! Recibe tu premio 📝';
      return (m.hecha ? '✅ cumplida · ' : '🔸 ') + '¡disponible! · premio 📝';
    }
    return m.hecha ? '✅ cumplida' : '🔸 pendiente';
  }
  async function abrirSector(id, intro) {
    abrirMG({ titulo: 'Misiones', juego: {} });
    const body = $('mgBody');
    body.innerHTML = '<div class="mgCard"><p>Cargando misiones…</p></div>';
    await cargar();
    const s = sector(id);
    if (!s) { body.innerHTML = '<div class="mgCard"><p>No pude cargar las misiones. Revisa tu conexión.</p></div>'; return; }
    $('mgTit').textContent = s.icono + ' ' + s.nombre.toUpperCase();
    const act = MAPA.activo && MAPA.activo.sector === id ? MAPA.activo : null;
    let html = (intro ? '<div class="mgCard"><p>' + escT(intro) + '</p></div>' : '') +
      (act ? '<div class="mgCard" style="border-color:#e67e22"><h4>⏳ En curso: ' + escT(act.nombre || '') + '</h4><p>' + escT(act.hud ? act.hud() : '') + '</p>' +
        '<button class="mgBtn warn" id="mgAband">✖ Abandonar esta misión</button></div>' : '') +
      '<div class="lgHd">Cumple las 5 misiones para ganar la medalla. Las 📝 de los minijuegos se renuevan cada ' + ((datos && datos.renewMin) || 30) + ' minutos.</div><div class="mgMis">';
    s.misiones.forEach((m, i) => {
      const j = JUEGOS[m.id];
      html += '<div class="mgIt' + (m.hecha ? ' ok' : '') + '"><div class="mgIc">' + (m.hecha ? '✅' : (ICONO_TIPO[m.tipo] || '🎯')) + '</div><div><div class="mgNm">' + (i + 1) + '. ' + escT(m.nombre) + '</div>' +
        '<div class="mgDs">' + escT(m.desc) + '</div><div class="mgSt">' + escT(estadoTxt(m)) + '</div></div>' +
        (j && (!j.etiqueta || j.etiqueta()) ? '<button class="mgBtn go" data-j="' + m.id + '">' + (j.etiqueta ? j.etiqueta() : '▶ ' + (j.tipo === 'mapa' ? 'Empezar' : 'Jugar')) + '</button>' : '<span></span>') + '</div>';
    });
    html += '</div><div class="mgMed' + (s.medallaAt ? '' : ' lock') + '"><div class="mi">' + s.medalla.icono + '</div><div><div style="font-size:11px;color:#9fe8ff">MEDALLA DEL SECTOR</div>' +
      '<div style="font-size:18px;font-weight:bold">' + escT(s.medalla.nombre) + ' · ' + escT(s.medalla.lema) + '</div>' +
      '<div style="font-size:13px;margin-top:3px">' + (s.medallaAt ? '🏅 ¡Ganada! Felicitaciones.' : '🔒 ' + s.hechas + ' de ' + s.total + ' misiones cumplidas') + '</div></div></div>';
    body.innerHTML = html;
    body.querySelectorAll('[data-j]').forEach(b => { b.onclick = () => { const j = JUEGOS[b.dataset.j]; if (j) { if (j.tipo === 'mapa' && !j.enCuadro) cerrarMG(); j.abrir({ id, intro }); } }; });
    if ($('mgAband')) $('mgAband').onclick = () => { if (MAPA.activo && MAPA.activo.cancelar) MAPA.activo.cancelar(); terminarMapa(); toast('Misión abandonada.'); abrirSector(id, intro); };
  }

  // ---------------------------------------------------------------------------------------------
  //  PERSONAJES QUE DAN LAS MISIONES
  // ---------------------------------------------------------------------------------------------
  // guion: función que devuelve { lines, onEnd } (para cuando hay una misión del mapa en curso); si no, se usan las líneas fijas
  function npcSector(map, o) {
    if (!MAPS[map]) return null;
    const n = Object.assign({ go: true, btn: '🎯 Ver las misiones', dir: 'down' }, o);
    n.onGo = () => abrirSector(o.sector, o.intro);
    const fijas = o.lines.slice();
    n.script = () => {
      const g = o.guion && o.guion();
      if (g) { n.go = g.go !== false; return g; }
      n.go = true; return { lines: fijas };
    };
    (MAPS[map].npcs = MAPS[map].npcs || []).push(n);
    return n;
  }

  // ⚽ Patio: profe Tomás, junto a la cancha (esquina de arriba a la izquierda)
  npcSector('patio', { sector: 'patio', x: 7, y: 5, name: 'Profe Tomás', body: '#16a085', hair: '#2d1b0e',
    intro: '¡A moverse! Los juegos del patio entrenan tu coordinación, tu velocidad y el trabajo en equipo. 💪',
    guion: () => MAPA.activo && MAPA.activo.guionNpc && MAPA.activo.guionNpc('patio'),
    lines: ['¡Hola! Soy el profe Tomás, de Educación Física. ⚽ El patio es mi sala de clases.',
      'Tengo 5 desafíos para ti: tiro al arco, la ruta de los conos (¡con patines!), saltar la cuerda, la gran carrera y arbitrar un partido de vóleibol. 🏐',
      'Cada desafío te da anotaciones positivas 📝 y, si cumples los 5, ganas la medalla de DEPORTISTA 🏆.'] });

  // 🌳 Jardín: la GUARDAPARQUE LUCÍA entrega las 5 misiones (también la del reciclaje, de jardin.js)
  (function () {
    const M = MAPS.jardin; if (!M) return;
    const lucia = (M.npcs || []).find(n => n.name === 'Guardaparque Lucía');
    if (!lucia) return;
    const guionReciclaje = typeof lucia.script === 'function' ? lucia.script : null;
    // ♻️ El reciclaje se empieza (y se cobra) desde este mismo cuadro de misiones, igual que las otras 4 del jardín
    const RC = window.JARDIN && JARDIN.reciclaje;
    if (RC) JUEGOS.reciclaje = {
      tipo: 'mapa', enCuadro: true,
      etiqueta: () => ({ nueva: '▶ Empezar', curso: '📍 Seguir', lista: '🎁 Recibir premio' })[RC.estado()] || null,
      abrir: async (o) => {
        const e = RC.estado();
        if (e === 'lista') { await RC.entregar(); abrirSector(o.id, o.intro); return; }   // cobra y se queda en el cuadro, actualizado
        cerrarMG();
        if (e === 'nueva') { RC.empezar(); say('Guardaparque Lucía', RC.INSTRUCCIONES); }
        else if (e === 'curso') toast('♻️ Llevas ' + RC.avance() + ' residuos clasificados. ¡Busca los que brillan en el pasto y los caminos!');
      }
    };
    const MAS = ['¡Y tengo más tareas para ti! 🌱 Tengo 5 misiones del jardín: el reciclaje, plantar y regar, el memorice de árboles nativos, el compost y ser guardián del agua. 💧',
      '¿Sabías que las plantas fabrican su alimento con la luz del sol, el agua y el aire? Eso se llama FOTOSÍNTESIS. ☀️',
      'Toca «Ver las misiones» para elegir una (el reciclaje también se empieza ahí). ¡Con las 5 ganas la medalla PLANETARIO 🌍!'];
    Object.assign(lucia, { btn: '🎯 Ver las misiones', onGo: () => abrirSector('jardin', 'Las plantas necesitan agua, luz, buena tierra y nuestro cuidado. ¡Cuidar el jardín es cuidar el planeta! 🌍') });
    lucia.script = () => {
      const sc = guionReciclaje ? guionReciclaje() : { lines: lucia.lines };
      lucia.go = true;
      const extra = lucia._yaConto ? MAS.slice(-1) : MAS;        // la explicación larga, solo la primera vez
      lucia._yaConto = true;
      return { lines: (sc.lines || []).concat(extra), onEnd: sc.onEnd || null };
    };
    M.hint = (M.hint || '') + ' · 🎯 la guardaparque Lucía tiene 5 misiones para ti';
  })();

  // 🚻 Baños: el AUXILIAR DE ASEO de los baños entrega las 5 misiones (también la del jabón, de mision_jabon.js)
  (function () {
    const M = MAPS.banos; if (!M) return;
    let aux = (M.npcs || []).find(n => n.name === 'Auxiliar de aseo');
    if (!aux) { aux = { x: 10, y: 6, roam: 2, name: 'Auxiliar de aseo', body: '#12345a', hair: '#252b33', uniform: 'aseo', lines: ['...'] }; (M.npcs = M.npcs || []).push(aux); }
    const guionJabon = typeof aux.script === 'function' ? aux.script : null;
    // 🧼 El jabón y el papel se empiezan (y se cobran) desde este mismo cuadro de misiones, igual que las otras 4 de los baños
    const JB = window.JABON && JABON.mision;
    if (JB) JUEGOS.jabon = {
      tipo: 'mapa', enCuadro: true,
      etiqueta: () => ({ nueva: '▶ Empezar', curso: '📍 Seguir', lista: '🎁 Recibir premio' })[JB.estado()] || null,
      abrir: async (o) => {
        const e = JB.estado();
        if (e === 'lista') { await JB.entregar(); abrirSector(o.id, o.intro); return; }   // cobra y se queda en el cuadro, actualizado
        cerrarMG();
        if (e === 'nueva') { JB.empezar(); say('Auxiliar de aseo', JB.INSTRUCCIONES); }
        else if (e === 'curso') toast('🧼 Llevas ' + JB.avance() + '. Pista: ' + JB.pista() + ' 🔎');
      }
    };
    // Lo que dice el auxiliar: bienvenida → cuidado de los baños → «¿me ayudas?» → botón «Ver las misiones» (ahí se elige).
    // Ninguna misión empieza sola al hablarle (tampoco la del jabón y el papel).
    const BIENVENIDA = '¡Hola! Bienvenido a los baños del colegio. 👋🚻 Soy el auxiliar de aseo: me encargo de que estén limpios, ordenados y listos para todos.';
    const CUIDADO = [
      'Un baño limpio es un derecho de todos, y cuidarlo es tarea de todos. 💙 Si cada uno pone de su parte, el baño se mantiene lindo todo el día.',
      'Algunas cosas simples: tira la cadena, bota el papel en el basurero, cierra bien la llave del agua y no rayes las puertas ni las paredes. 🚽🗑️🚰',
      'Y lo más importante: lávate las manos con jabón por al menos 20 segundos, sobre todo después de ir al baño y antes de comer. Así evitamos muchas enfermedades. 🧼🙌'
    ];
    const AYUDA = [
      '¿Me puedes ayudar? 🙏 Tengo 5 misiones para cuidar los baños: limpiar contra reloj, evitar que rayen las puertas o tiren tierra, frenar los juegos de agua, el lavado de manos perfecto y traerme el jabón y el papel higiénico que se acabaron.',
      'Toca «Ver las misiones» y elige la que quieras. ¡Con las 5 ganas la medalla GUARDIÁN DE LA HIGIENE 🧼!'
    ];
    let conversaciones = 0;
    Object.assign(aux, { btn: '🎯 Ver las misiones', onGo: () => abrirSector('banos', 'Un baño limpio y cuidado es un derecho de todos. ¡Y lavarse bien las manos evita muchas enfermedades! 🧼') });
    aux.script = () => {
      const g = MAPA.activo && MAPA.activo.guionNpc && MAPA.activo.guionNpc('banos');   // minijuego del mapa en curso (limpieza)
      if (g) { aux.go = g.go !== false; return g; }
      aux.go = true;
      const e = JB ? JB.estado() : '';
      // ya trae el jabón y el papel: se los entrega y recibe el premio (como antes)
      if (e === 'lista' && guionJabon) { const sc = guionJabon(); return { lines: (sc.lines || []).concat(['¿Me ayudas con otra misión? Toca «Ver las misiones». 😊']), onEnd: sc.onEnd || null }; }
      const primera = conversaciones++ === 0;
      const lineas = [BIENVENIDA].concat(primera ? CUIDADO : [CUIDADO[(conversaciones - 1) % CUIDADO.length]]);   // la explicación completa, solo la primera vez
      if (e === 'curso') lineas.push('Por cierto, ¿cómo vas con el jabón y el papel? Llevas ' + JB.avance() + '. Pista: ' + JB.pista() + '. 🔎');
      return { lines: lineas.concat(AYUDA), onEnd: null };
    };
    M.hint = (M.hint || '').replace(' · 🧼 habla con el auxiliar: ¡faltan jabón y papel!', '') + ' · 🧼 habla con el auxiliar de aseo: ¡tiene 5 misiones para ti!';
  })();

  // 📚 Biblioteca: la secretaria entrega las misiones
  (function () {
    const lista = (MAPS.biblioteca && MAPS.biblioteca.npcs) || [];
    const sec = lista.find(n => n.name === 'Secretaria');
    if (!sec) { npcSector('biblioteca', { sector: 'biblioteca', x: 13, y: 7, dir: 'right', name: 'Secretaria', body: '#e17055', hair: '#4a2511', lines: ['¡Bienvenido a la biblioteca! 📚'] }); return; }
    const fijas = sec.lines.concat(['Además, ¡necesito tu ayuda! Tengo 5 misiones de biblioteca. Si las cumples todas, ganas la medalla RATÓN DE BIBLIOTECA 🦉.']);
    Object.assign(sec, { go: true, btn: '🎯 Ver las misiones', onGo: () => abrirSector('biblioteca', 'La biblioteca es un lugar para leer, estudiar y pensar: la cuidamos entre todos. 🤫📚') });
    sec.script = () => {
      const g = MAPA.activo && MAPA.activo.guionNpc && MAPA.activo.guionNpc('biblioteca');
      if (g) { sec.go = g.go !== false; return g; }
      sec.go = true; return { lines: fijas };
    };
  })();

  // 🦺 Brigadista Felipe: pasillo del 3.er piso, junto a la puerta de la sala de sismos. Solo conversa (SIN misiones):
  //    todas las misiones de emergencia las entrega el profe Andrés dentro de la sala de sismos (sismos.js).
  if (MAPS.piso3) (MAPS.piso3.npcs = MAPS.piso3.npcs || []).push({ x: 14, y: 8, dir: 'left', name: 'Brigadista Felipe', body: '#e67e22', hair: '#222',
    lines: ['¡Hola! Soy Felipe, de la brigada de emergencias del colegio. 🦺 Reviso que las vías de evacuación estén despejadas.',
      'Si tiembla fuerte: ¡agáchate, cúbrete y afírmate! Y cuando pare, sal en fila, caminando, sin correr y sin empujar. 🚶',
      '¿Quieres practicar? Entra a la sala de sismos (la puerta de abajo) y habla con el profe Andrés: él tiene los simulacros y la mochila de emergencia. 🎒'] });

  // ---------------------------------------------------------------------------------------------
  //  MENÚ DEL JUGADOR: medallas y misiones divididas por sector (lo llama renderMenu de index.html)
  // ---------------------------------------------------------------------------------------------
  let tabSel = 'general';
  function pintarMenu(el, general) {
    if (!el) return;
    const pinta = () => {
      if (!document.body.contains(el)) return;
      const ss = (datos && datos.sectores) || [];
      const nMed = ss.filter(s => s.medallaAt).length;
      let h = '<h4>🏅 MIS MEDALLAS · ' + nMed + ' DE ' + ss.length + '</h4>';
      if (ss.length) {
        h += '<div class="lgMeds">' + ss.map(s => '<button data-tab="' + s.id + '" class="' + (s.medallaAt ? 'got' : 'lock') + (tabSel === s.id ? ' sel' : '') + '" title="' + escT(s.medalla.nombre + ' · ' + s.medalla.lema) + '">' +
          '<span class="i">' + s.medalla.icono + '</span><b>' + escT(s.medalla.nombre) + '</b><small>' + escT(s.icono + ' ' + s.nombre.replace(/^Sala de /, 'Chatbot ')) + '</small><small>' + (s.medallaAt ? '🏅 ' + escT(s.medalla.lema) : '🔒 ' + (s.hechas || 0) + '/' + s.total) + '</small></button>').join('') + '</div>';
      } else h += '<div style="font-size:12px;margin-bottom:8px">Cargando medallas…</div>';
      h += '<h4>🎯 MIS MISIONES POR SECTOR</h4><div class="lgTabs"><button data-tab="general" class="' + (tabSel === 'general' ? 'sel' : '') + '">🏫 Generales</button>' +
        ss.map(s => '<button data-tab="' + s.id + '" class="' + (tabSel === s.id ? 'sel' : '') + (s.medallaAt ? ' ok' : '') + '">' + s.icono + ' ' + escT((t => t.charAt(0).toUpperCase() + t.slice(1))(s.nombre.replace(/^Sala de /, ''))) + ' ' + (s.hechas || 0) + '/' + s.total + '</button>').join('') + '</div>';
      const s = ss.find(x => x.id === tabSel);
      if (!s) {
        h += '<div class="lgHd">Misiones del hall, la capilla y otras que se repiten.</div><div class="pmMi">' +
          (general || []).map(([n, t, ok]) => '<div><span>' + n + '</span><span class="' + (ok ? 'ok' : 'go') + '">' + t + '</span></div>').join('') + '</div>';
      } else {
        h += '<div class="lgHd">📍 ' + escT(s.lugar) + '</div><div class="pmMi">' +
          s.misiones.map((m, i) => '<div title="' + escT(m.desc) + '"><span>' + (i + 1) + '. ' + escT(m.nombre) + '</span><span class="' + (m.hecha ? 'ok' : 'go') + '">' + escT(estadoTxt(m)) + '</span></div>').join('') + '</div>' +
          '<div class="lgHd" style="margin-top:8px">' + s.medalla.icono + ' Medalla: <b>' + escT(s.medalla.nombre) + '</b> · ' + escT(s.medalla.lema) + (s.medallaAt ? ' · 🏅 ¡ganada!' : ' · 🔒 ' + s.hechas + '/' + s.total) + '</div>';
      }
      el.innerHTML = h;
      el.querySelectorAll('[data-tab]').forEach(b => { b.onclick = () => { tabSel = b.dataset.tab; pinta(); }; });
    };
    pinta();
    cargar().then(pinta);
  }

  window.LOGROS = { cargar, reportar, abrirMG, cerrarMG, abrirSector, pintarMenu, revisarAvisos, JUEGOS, MAPA, iniciarMapa, terminarMapa, DECOR, npcSector, escT, snd,
    get datos() { return datos; } };
})();
