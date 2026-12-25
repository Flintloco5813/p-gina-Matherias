// ===== MODO ESTUDIO 📘 y MODO DESAFÍO 💎 · pestañas en cada chat de profesor =====
// Se carga al final de cada chat:  <script src="modo_clase.js" data-materia="mate"></script>
// (materias: mate, fisica, lenguaje, ciencias, ingles, artes, edfisica — ver clase.js en el servidor).
//
// Arriba del chat hay dos pestañas, con colores distintos para que no se confundan:
//   📘 ESTUDIAR (verde)  → se entra por un portal pixel art y el estudio ocupa toda la pantalla; Pixel, un robot
//                           guía en la esquina, da consejos. El profe explica el tema como un tutor particular. Dentro hay dos opciones:
//                           «📖 Explicación» y «📝 Práctica» (5 preguntas con corrección). No se ganan diamantes.
//   💎 DESAFÍO (dorado)  → el chat de siempre: 7 respuestas buenas = 1 diamante.
// Tocar la pizarra también abre el modo estudio. Usa las funciones de la página html(texto) y math(elemento), si existen.
(function () {
  'use strict';
  const MATERIA = (document.currentScript && document.currentScript.dataset.materia) || 'mate';
  const $ = id => document.getElementById(id);
  const board = $('board'), app = $('app');
  if (!board || !app) return;
  const escH = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const fmt = t => (typeof window.html === 'function' ? window.html(t) : escH(t).replace(/\n/g, '<br>'));
  const conMath = el => { try { if (typeof window.math === 'function') window.math(el); } catch (e) {} };

  const VERDE = '#2d6a4f', DORADO = '#f59f00';
  const css = document.createElement('style');
  css.textContent = `
  #board{cursor:pointer;transition:box-shadow .2s}
  #board:hover{box-shadow:inset 0 0 14px #0006,0 0 0 3px #b2f2bb}
  body.enClase #board .bdeco{color:#ffffffd9;font-size:clamp(8px,2vw,13px)}

  /* ── pestañas ESTUDIAR / DESAFÍO ── */
  #modoTabs{display:flex;gap:6px;margin:6px 6px 0;flex-shrink:0}
  #modoTabs button{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;padding:7px 4px;border:3px solid #333;border-radius:10px 10px 4px 4px;cursor:pointer;font:bold clamp(9px,2.4vw,13px) "Press Start 2P","Courier New",monospace;color:#555;background:#d9d9d9;box-shadow:0 3px #333;line-height:1.3}
  #modoTabs button small{font:bold clamp(9px,2.2vw,12px) "Courier New",monospace;opacity:.85}
  #modoTabs #tabEst.on{background:${VERDE};color:#fff;border-color:#1b4332}
  #modoTabs #tabDes.on{background:linear-gradient(#ffd43b,${DORADO});color:#3b2300;border-color:#8a5a00}
  #modoTabs button:not(.on):hover{filter:brightness(1.07)}
  body:not(.enClase) #msg{border-color:${DORADO};box-shadow:inset 0 0 0 2px #ffe8a1}

  /* ── modo estudio a pantalla completa: la escena del desafío se guarda ── */
  body.enClase #field,body.enClase #sndFloat{display:none!important}
  #clase{position:relative}

  /* ── 🌀 portal (pixel art) al cambiar de modo ── */
  #portal{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;pointer-events:none;background:#0000}
  #portal svg{width:min(150vmin,1300px);height:auto;image-rendering:pixelated;shape-rendering:crispEdges;transform:scale(0) rotate(0deg)}
  #portal.va{animation:ptFondo .95s steps(1,end) forwards}
  #portal.va svg{animation:ptAbre .95s steps(12,end) forwards}
  @keyframes ptAbre{0%{transform:scale(0) rotate(0deg)}45%{transform:scale(1.15) rotate(180deg)}55%{transform:scale(1.15) rotate(200deg)}100%{transform:scale(0) rotate(360deg)}}
  @keyframes ptFondo{0%{background:#0000}40%{background:#000a}60%{background:#000a}100%{background:#0000}}
  #portal .flash{position:absolute;inset:0;background:#fff;opacity:0}
  #portal.va .flash{animation:ptFlash .95s steps(1,end) forwards}
  @keyframes ptFlash{0%,46%{opacity:0}50%{opacity:.85}56%,100%{opacity:0}}
  @media (prefers-reduced-motion:reduce){#portal{display:none}}

  /* ── 🤖 Pixel, el robot guía (esquina del modo estudio) ── */
  #robot{position:absolute;right:6px;top:4px;z-index:5;width:56px;height:52px;cursor:pointer;filter:drop-shadow(2px 2px 0 #0005);animation:rbFlota 2.4s steps(4) infinite}
  #robot svg{width:100%;height:100%;image-rendering:pixelated;shape-rendering:crispEdges;display:block}
  #robot.habla{animation:rbHabla .5s steps(2) 4}
  @keyframes rbFlota{50%{transform:translateY(-3px)}}
  @keyframes rbHabla{50%{transform:translateY(-4px) rotate(-6deg)}}
  #robot .ojo{transform-box:fill-box;transform-origin:center}
  #robot.parpadea .ojo{transform:scaleY(.2)}
  #robot.piensa .ojo{fill:#ffd43b}
  #robotDice{position:absolute;right:66px;top:12px;z-index:5;max-width:min(260px,70%);background:#fff;border:3px solid #333;border-radius:10px 10px 2px 10px;padding:7px 9px;font:bold clamp(12px,3vw,14px) "Courier New",monospace;color:#1b4332;box-shadow:3px 3px #0003;opacity:0;transform:translateY(-4px);transition:opacity .25s,transform .25s;pointer-events:none}
  #robotDice.ver{opacity:1;transform:none}
  #robotDice::after{content:"";position:absolute;right:-11px;top:9px;border:6px solid transparent;border-left-color:#333}
  #claseTop{padding-right:68px}

  /* ── teclado del celular abierto (clase «kb» de iphone.js): se esconde la escena para que el chat tenga espacio sobre el teclado ── */
  html.kb body.enClase #field,html.kb body.enClase #sndFloat{display:none!important}
  html.kb body.enClase #modoTabs small{display:none}
  html.kb body.enClase #modoTabs button{padding:5px 4px}

  /* ── panel del modo estudio (reemplaza el cuadro de texto y los botones mientras dura) ── */
  body.enClase #msg,body.enClase #menu,body.enClase #ans{display:none!important}
  #clase{display:none;flex:1;min-height:0;flex-direction:column;background:#fff;border:5px double ${VERDE};margin:0 6px 6px;border-radius:4px 4px 10px 10px;overflow:hidden}
  body.enClase #clase{display:flex}
  #claseTop{display:flex;align-items:center;gap:6px;padding:7px 9px;background:${VERDE};color:#fff;font:bold clamp(8px,2.2vw,12px) "Press Start 2P",monospace}
  #claseTop span{flex:1;min-width:0;line-height:1.5}
  #claseBadge{display:none;background:#ffe066;color:#222;border-radius:6px;padding:4px 6px;white-space:nowrap}
  body.practica #claseBadge{display:inline-block}
  body.conTema #claseNota{display:none}
  #claseNota{background:#d3f9d8;color:#1b4332;font:bold clamp(11px,2.6vw,14px) "Courier New",monospace;padding:4px 9px;border-bottom:2px solid #8ce99a}
  #claseSub{display:none;gap:6px;padding:6px;background:#ebfbee;border-bottom:2px solid #8ce99a}
  body.conTema #claseSub{display:flex}
  #claseSub button{flex:1;font:bold clamp(8px,2.2vw,11px) "Press Start 2P",monospace;padding:8px 4px;border:2px solid #333;border-radius:8px;background:#fff;cursor:pointer;box-shadow:0 3px #333;color:#333}
  #claseSub button.on{background:${VERDE};color:#fff}
  #claseLog{flex:1;min-height:0;overflow-y:auto;padding:10px;display:flex;flex-direction:column;gap:10px;font-family:"Courier New",monospace;
    background:#fbfff9 repeating-linear-gradient(#fbfff9 0 27px,#dbeee2 27px 28px)}
  body.practica #claseLog{background:#fffdf3 repeating-linear-gradient(#fffdf3 0 27px,#f3e8c8 27px 28px)}
  .cb-p,.cb-e{max-width:92%;padding:10px 12px;border:3px solid #333;font-weight:bold;font-size:clamp(15px,3.6vw,19px);line-height:1.5;box-shadow:3px 3px #0002;word-wrap:break-word}
  .cb-p{align-self:flex-start;background:#fff;border-radius:4px 14px 14px 14px;border-left:8px solid ${VERDE}}
  body.practica .cb-p{border-left-color:#f08c00}
  .cb-e{align-self:flex-end;background:#d4f5e2;border-radius:14px 4px 14px 14px}
  .cb-p .who{display:block;color:${VERDE};font:clamp(8px,2vw,11px) "Press Start 2P",monospace;margin-bottom:6px}
  .cb-p .katex-display{margin:.5em 0;overflow-x:auto;overflow-y:hidden}
  .ctemas{display:flex;flex-direction:column;gap:7px;align-self:stretch}
  .ctemas button,.cchips button,#claseSend{font:bold clamp(9px,2.4vw,13px) "Press Start 2P","Courier New",monospace;padding:10px 8px;background:#fff;border:3px solid #333;border-radius:8px;cursor:pointer;box-shadow:0 4px #333;color:#222;line-height:1.5;text-align:left}
  .ctemas button:hover,.cchips button:hover{background:#d3f9d8}
  .ctemas button.todo{background:#d0e8ff}
  .cchips{display:flex;gap:5px;padding:6px;overflow-x:auto;background:#e8ece9;border-top:2px solid #333;flex-shrink:0}
  .cchips button{flex-shrink:0;padding:6px 8px;font-size:clamp(8px,2.1vw,11px);border-width:2px;box-shadow:0 3px #333;white-space:nowrap}
  .cchips button:active,.ctemas button:active,#claseSend:active{transform:translateY(3px);box-shadow:0 1px #333}
  #claseAns{display:flex;gap:6px;padding:6px;background:#e8ece9;flex-shrink:0}
  #claseInp{flex:1;min-width:0;font:bold 17px "Courier New",monospace;padding:10px;border:3px solid #333;border-radius:8px}
  #claseSend{background:#2ecc71;padding:0 14px;text-align:center}
  #clase button:disabled{opacity:.5;cursor:wait}
  .cdots::after{content:"";animation:cdd 1s steps(4) infinite}
  @keyframes cdd{0%{content:""}25%{content:"."}50%{content:".."}75%{content:"..."}}
  `;
  document.head.appendChild(css);

  // Pizarra: su texto se guarda para mostrar el tema mientras se estudia (tocarla también abre el modo estudio)
  const deco = document.createElement('span'); deco.className = 'bdeco';
  while (board.firstChild) deco.appendChild(board.firstChild);
  board.appendChild(deco);
  const decoOriginal = deco.innerHTML;

  // Pestañas y panel (van justo antes del cuadro de mensajes del desafío)
  const ref = $('msg');
  const tabs = document.createElement('div');
  tabs.id = 'modoTabs';
  tabs.innerHTML = '<button id="tabEst" type="button">📘 ESTUDIAR<small>aprende con el profe</small></button>' +
    '<button id="tabDes" type="button" class="on">💎 DESAFÍO<small>7 buenas = 1 diamante</small></button>';
  app.insertBefore(tabs, ref);
  const panel = document.createElement('div');
  panel.id = 'clase';
  panel.innerHTML = '<div id="claseTop"><span id="claseTit">📘 MODO ESTUDIO</span><b id="claseBadge"></b></div>' +
    '<div id="claseNota">Aquí aprendes sin presión: no hay puntaje ni diamantes 🙂</div>' +
    '<div id="claseSub"><button id="subExp" class="on" type="button">📖 EXPLICACIÓN</button><button id="subPra" type="button">📝 PRÁCTICA (5)</button></div>' +
    '<div id="claseLog"></div><div class="cchips" id="claseChips"></div>' +
    '<div id="claseAns"><input id="claseInp" type="text" maxlength="800" autocomplete="off" placeholder="Escribe tu duda o respuesta..."><button id="claseSend">▶</button></div>';
  app.insertBefore(panel, ref);
  const log = $('claseLog'), inp = $('claseInp'), chips = $('claseChips');

  // 🌀 Portal pixel art: anillos de cuadraditos dibujados en una grilla de 33×33 (verde para estudiar, dorado para el desafío)
  function svgPortal(colores) {
    let r = '';
    const c = 16;
    for (let y = 0; y < 33; y++) for (let x = 0; x < 33; x++) {
      const d = Math.round(Math.hypot(x - c, y - c));
      if (d > 16) continue;
      const ang = Math.atan2(y - c, x - c), espiral = Math.floor((d + ang * 2.5 + 20) / 2) % colores.length;
      const col = d <= 2 ? '#ffffff' : colores[espiral];
      r += `<rect x="${x}" y="${y}" width="1" height="1" fill="${col}"/>`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 33 33">${r}</svg>`;
  }
  const PORTAL_ESTUDIO = svgPortal(['#1b4332', '#2d6a4f', '#52b788', '#95d5b2', '#d8f3dc', '#74c0fc']);
  const PORTAL_DESAFIO = svgPortal(['#7f4f00', '#f59f00', '#ffd43b', '#fff3bf', '#e8590c', '#9c36b5']);
  const portal = document.createElement('div'); portal.id = 'portal';
  document.body.appendChild(portal);
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // abre el portal y hace el cambio justo cuando cubre la pantalla
  function porPortal(estudio, cambio) {
    if (quieto) { cambio(); return; }
    portal.innerHTML = (estudio ? PORTAL_ESTUDIO : PORTAL_DESAFIO) + '<div class="flash"></div>';
    portal.classList.remove('va'); void portal.offsetWidth; portal.classList.add('va');
    if (window.SND) try { SND.play(estudio ? 'door' : 'coin'); } catch (e) {}
    setTimeout(cambio, 470);
    setTimeout(() => { portal.classList.remove('va'); portal.innerHTML = ''; }, 1000);
  }

  // 🤖 Pixel, el robot guía: cara amigable en pixel art (14×13) con antena, visor, ojos que parpadean y sonrisa
  const ROBOT = [
    '......RR......',
    '......KK......',
    '..KKKKKKKKKK..',
    '.KWWWWWWWWWWK.',
    'KKWDDDDDDDDWKK',
    'GKWDHEDDHEDWKG',
    'GKWDEEDDEEDWKG',
    'KKWDDDDDDDDWKK',
    '.KWDSDDDDSDWK.',
    '.KWPDSSSSDPWK.',
    '.KWWWWWWWWWWK.',
    '..KKKKKKKKKK..',
    '....KWWWWK....'];
  const PAL = { H: '#ffffff', K: '#222', W: '#dee2e6', D: '#1c2a3a', E: '#63e6be', S: '#63e6be', R: '#ff6b6b', G: '#adb5bd', P: '#ffa8c5' };
  let rsvg = '';
  ROBOT.forEach((fila, y) => [...fila].forEach((ch, x) => { if (PAL[ch]) rsvg += `<rect${ch === 'E' || ch === 'H' ? ' class="ojo"' : ''} x="${x}" y="${y}" width="1" height="1" fill="${PAL[ch]}"/>`; }));
  const robot = document.createElement('div'); robot.id = 'robot'; robot.title = 'Pixel, tu guía (tócalo para un consejo)';
  robot.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 14 13">${rsvg}</svg>`;
  const dice = document.createElement('div'); dice.id = 'robotDice';
  panel.appendChild(robot); panel.appendChild(dice);
  setInterval(() => { robot.classList.add('parpadea'); setTimeout(() => robot.classList.remove('parpadea'), 160); }, 3800);
  let tDice = null, ultimoConsejo = '', respuestas = 0;
  function robotDice(t, ms = 6500) {
    if (!t) return;
    ultimoConsejo = t; dice.textContent = t; dice.classList.add('ver');
    robot.classList.remove('habla'); void robot.offsetWidth; robot.classList.add('habla');
    clearTimeout(tDice); tDice = setTimeout(() => dice.classList.remove('ver'), ms);
  }
  const CONSEJOS = {
    tema: '¡Hola! Soy Pixel 🤖 Elige un tema y el profe te lo explica paso a paso.',
    explica: 'Lee con calma 📖 Si algo no se entiende, toca «🧸 Más simple» o «💡 Un ejemplo».',
    animo: '¿Lo vas entendiendo? Cuando quieras, prueba con «📝 PRÁCTICA» 💪',
    practica: 'Responde con tus palabras o con un número. ¡Equivocarse también enseña! ✨',
    pista: '¿Te trabaste? Toca «💡 Una pista»: te ayuda sin darte la respuesta.',
    fin: '¡Terminaste la práctica! 🎉 Si quieres ganar diamantes, ve a 💎 DESAFÍO.',
    piensa: 'El profe está pensando… ⏳'
  };
  robot.addEventListener('click', e => { e.stopPropagation(); robotDice(ultimoConsejo || CONSEJOS.tema); });

  const S = { profe: 'Profe', temas: null, tema: null, busy: false, modo: 'explica' };
  const uid = () => localStorage.getItem('rpgUserId') || '';
  function burbuja(cls, htmlTxt) {
    const d = document.createElement('div'); d.className = cls; d.innerHTML = htmlTxt;
    log.appendChild(d); log.scrollTop = log.scrollHeight; return d;
  }
  function profe(t) {
    const d = burbuja('cb-p', '<span class="who">' + escH(S.profe.toUpperCase()) + '</span><div></div>');
    d.lastChild.innerHTML = fmt(t); conMath(d);
    log.scrollTop = Math.max(0, d.offsetTop - log.offsetTop - 6);   // se lee desde el comienzo del mensaje (solo se mueve el chat, no la página)
    return d;
  }
  function setBusy(b) { S.busy = b; panel.querySelectorAll('#claseAns button,.cchips button,.ctemas button,#claseSub button').forEach(x => x.disabled = b); inp.disabled = b; }
  function pizarra(t) { deco.innerHTML = t ? '📘 ' + escH(t) : decoOriginal; }

  const CHIPS = {
    explica: [['🧸 Más simple', 'No entendí bien, ¿me lo explicas más simple, de otra forma?'], ['💡 Un ejemplo', 'Dame un ejemplo resuelto paso a paso, por favor'], ['➡️ Sigamos', 'Entendí, sigamos con lo siguiente'], ['📝 Resumen', 'Hazme un resumen para copiar en mi cuaderno'], ['🔄 Otro tema', null]],
    practica: [['💡 Una pista', 'Dame una pista, sin decirme la respuesta'], ['🤔 No sé', 'No sé cómo hacerla. Explícame paso a paso cómo se resuelve'], ['⏭️ Otra pregunta', 'Sáltate esta pregunta y hazme otra'], ['🔄 Otro tema', null]]
  };
  function ponerChips(si) {
    chips.innerHTML = '';
    if (!si) { chips.style.display = 'none'; return; }
    chips.style.display = 'flex';
    CHIPS[S.modo].forEach(([txt, m]) => { const b = document.createElement('button'); b.textContent = txt; b.onclick = () => m ? enviar(m) : elegirTema(); chips.appendChild(b); });
  }
  function pintarModo(pregunta, total) {
    document.body.classList.toggle('practica', S.modo === 'practica');
    $('subExp').classList.toggle('on', S.modo === 'explica');
    $('subPra').classList.toggle('on', S.modo === 'practica');
    $('claseBadge').textContent = S.modo === 'practica' ? '📝 ' + (pregunta || 1) + ' / ' + (total || 5) : '';
    inp.placeholder = S.modo === 'practica' ? 'Escribe tu respuesta...' : 'Escribe tu duda o respuesta...';
    ponerChips(!!S.tema);
  }

  async function api(url, body) {
    const r = await fetch(url, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {});
    const d = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(d.error || 'Error de conexión'); e.reiniciar = d.reiniciar; throw e; }
    return d;
  }

  function marcarTab(estudio) {
    $('tabEst').classList.toggle('on', estudio);
    $('tabDes').classList.toggle('on', !estudio);
  }
  async function abrir() {
    if (document.body.classList.contains('enClase')) return;
    await new Promise(ok => porPortal(true, () => { marcarTab(true); document.body.classList.add('enClase'); ok(); }));
    if (!S.temas) {
      log.innerHTML = ''; burbuja('cb-p', '<span class="cdots">Llamando al profe</span>');
      try { const d = await api('/api/clase/temas?materia=' + encodeURIComponent(MATERIA)); S.profe = d.profe; S.temas = d.temas; S.asignatura = d.asignatura; }
      catch (e) { log.innerHTML = ''; burbuja('cb-p', '⚠️ ' + escH(e.message)); return; }
    }
    if (!S.tema) elegirTema();
    else setTimeout(() => inp.focus(), 50);
  }
  function cerrar() {
    if (!document.body.classList.contains('enClase')) return;
    porPortal(false, () => { marcarTab(false); document.body.classList.remove('enClase', 'practica'); dice.classList.remove('ver'); });
  }
  function elegirTema() {
    S.tema = null; S.modo = 'explica'; pizarra(null);
    document.body.classList.remove('conTema'); pintarModo();
    $('claseTit').textContent = '📘 MODO ESTUDIO · ' + S.asignatura;
    log.innerHTML = '';
    burbuja('cb-p', '<span class="who">' + escH(S.profe.toUpperCase()) + '</span>¡Hola! 👋 Bienvenido/a al modo estudio 📘<br>¿Qué tema quieres aprender? Te lo explico paso a paso, con ejemplos, y después puedes practicar con preguntas ✨');
    const t = document.createElement('div'); t.className = 'ctemas';
    S.temas.forEach(x => { const b = document.createElement('button'); b.textContent = '📌 ' + x.titulo; b.onclick = () => empezar(x.id, x.titulo); t.appendChild(b); });
    const todo = document.createElement('button'); todo.className = 'todo'; todo.textContent = '📚 Todo lo que estamos viendo'; todo.onclick = () => empezar('todo', 'Lo que estamos viendo'); t.appendChild(todo);
    log.appendChild(t); log.scrollTop = 0;
    setTimeout(() => robotDice(CONSEJOS.tema), 600);
  }
  async function empezar(id, titulo) {
    if (S.busy) return;
    S.tema = id; S.titulo = titulo; S.modo = 'explica';
    log.innerHTML = '';
    $('claseTit').textContent = '📘 ' + titulo.toUpperCase();
    pizarra(titulo);
    document.body.classList.add('conTema'); pintarModo();
    respuestas = 0;
    await pedir({ inicio: true, tema: id });
    robotDice(CONSEJOS.explica);
  }
  async function cambiarModo(modo) {
    if (S.busy || !S.tema || S.modo === modo) return;
    S.modo = modo; pintarModo();
    burbuja('cb-e', modo === 'practica' ? '📝 Quiero practicar con preguntas' : '📖 Quiero volver a la explicación');
    await pedir({ modo });
    robotDice(modo === 'practica' ? CONSEJOS.practica : CONSEJOS.explica);
  }
  async function enviar(texto) {
    texto = String(texto || '').trim();
    if (!texto || S.busy || !S.tema) return;
    burbuja('cb-e', escH(texto));
    await pedir({ mensaje: texto, modo: S.modo });
  }
  async function pedir(extra) {
    setBusy(true);
    robot.classList.add('piensa');
    const espera = burbuja('cb-p', '<span class="who">' + escH(S.profe.toUpperCase()) + '</span><span class="cdots">' + escH(S.profe) + ' está escribiendo</span>');
    try {
      const d = await api('/api/clase', Object.assign({ materia: MATERIA, userId: uid() }, extra));
      espera.remove(); profe(d.reply);
      const antes = S.pregunta || 0;
      if (d.modo) { S.modo = d.modo; S.pregunta = d.pregunta || 0; pintarModo(d.pregunta, d.total); }
      if (extra.mensaje) respuestas++;
      if (S.modo === 'practica' && antes >= (d.total || 5) - 1 && !d.pregunta) robotDice(CONSEJOS.fin, 9000);
      else if (S.modo === 'practica' && extra.mensaje && d.pregunta === 3) robotDice(CONSEJOS.pista);
      else if (S.modo === 'explica' && extra.mensaje && respuestas === 3) robotDice(CONSEJOS.animo);
    } catch (e) {
      espera.remove(); burbuja('cb-p', '⚠️ ' + escH(e.message));
      if (e.reiniciar) { S.tema = null; setTimeout(elegirTema, 1500); }
    }
    setBusy(false);
    robot.classList.remove('piensa');
    if (matchMedia('(pointer:fine)').matches) inp.focus();
  }

  board.addEventListener('click', abrir);
  $('tabEst').onclick = abrir;
  $('tabDes').onclick = cerrar;
  $('subExp').onclick = () => cambiarModo('explica');
  $('subPra').onclick = () => cambiarModo('practica');
  $('claseSend').onclick = () => { const t = inp.value; inp.value = ''; enviar(t); };
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') $('claseSend').click(); });
  // En el celular, al abrir el teclado el navegador corre la página hacia arriba y al cerrarlo quedaba un espacio vacío:
  // la página se devuelve a su lugar (el alto visible lo ajusta iphone.js con visualViewport)
  const volver = () => { if (window.scrollY || document.documentElement.scrollTop) window.scrollTo(0, 0); };
  inp.addEventListener('blur', () => { setTimeout(volver, 60); setTimeout(volver, 350); });
  inp.addEventListener('focus', () => setTimeout(() => { volver(); log.scrollTop = log.scrollHeight; }, 350));
  // (la escena se esconde solo mientras el teclado está abierto: lo detecta iphone.js con la clase «kb» en <html>)
})();
