// ===== Sala de Sismos (3.er piso) · simulacros de seguridad =====
// Se carga al final de index.html:  <script src="sismos.js"></script>  (después de libro_editor.js)
// Usa el motor del juego (MAPS, NPCs, say, toast, warp...) y el servidor sismos.js para recompensas y métricas.
(function () {
  'use strict';
  const pj = (x, y, fn) => window.PJ ? PJ.envolver(x, y, fn) : fn();   // 🧍 tamaño de personajes (personajes_escala.js)
  // Si este archivo se carga dos veces (por ejemplo, pegado dos veces), la segunda copia no hace nada:
  // dos copias crean dos paneles con los mismos ids y el panel se ve vacío y el botón Cerrar no responde.
  if (window.__sismosCargado) { console.warn('sismos.js ya estaba cargado: se ignora la copia repetida.'); return; }
  window.__sismosCargado = true;

  // =====================================================================
  //  MAPA DE LA SALA  (# pared · B pizarra · D escritorio · x escritorio del profesor · R estante · P planta · E puerta)
  // =====================================================================
  const ROWS = [   // 23 × 11: todo corrido 4 casillas al centro
    "#######BBBBBBBBB#######",
    "#PRR.RR...xxx...RR.RRP#",
    "#.....................#",
    "#2...................2#",
    "#2....DD.DD.DD.DD....2#",
    "#.....................#",
    "#M....DD.DD.DD.DD....M#",
    "#M...................M#",
    "#.....................#",
    "#P.q.P...........P.q.P#",
    "###########E###########"
  ];
  MAPS.sismos = {
    rows: ROWS, fl: ['#e9d8b8', '#dfc9a4'],
    hint: 'Sala de Sismos 🌎 · habla con el profe Andrés (simulacros), con la profesora Carolina (¿qué es un sismo?) o mira el computador 💻 · salida abajo',
    warps: { '11,10': ['piso3', 11, 8, 'up'] }
  };
  MAPS.piso3.warps['11,9'] = ['sismos', 11, 9, 'up'];           // la puerta nueva está en la fila de abajo del 3.er piso
  MAPS.piso3.hint = 'Tercer piso · sala de profesores 🥼 (puerta de vidrio arriba) · sala de sismos 🌎 (puerta de abajo) · escalera → baja al hall';

  // =====================================================================
  //  PERSONAJES
  // =====================================================================
  const mk = o => Object.assign({ _sis: true, fx: o.x, fy: o.y, home: { x: o.x, y: o.y }, dir: 'down' }, o);

  const INFO_LINES = [
    "¡Hola! Soy la profesora Carolina, de Ciencias. Hoy hablamos de los SISMOS. 🌎 Un sismo (o temblor) es un movimiento de la tierra que ocurre cuando las placas de la corteza se acomodan y liberan energía.",
    "Cuando un sismo es muy grande y causa daños, le decimos TERREMOTO. El punto bajo tierra donde nace se llama hipocentro, y el lugar de la superficie justo encima es el epicentro. 📍",
    "Los sismos se miden de dos formas. La MAGNITUD mide la energía liberada: hoy se usa la magnitud de momento (Mw), que reemplazó a la antigua escala de Richter. La INTENSIDAD mide cuánto se siente y qué efectos causa: es la escala de Mercalli, de I a XII.",
    "Dato curioso: cada punto más de magnitud libera unas 32 veces más energía. ¡Un sismo de magnitud 7 es muchísimo más fuerte que uno de 6! 🔬",
    "Chile es un país SÍSMICO. 🇨🇱 Está en el Cinturón de Fuego del Pacífico: la placa de Nazca se mete bajo la placa Sudamericana, a unos 6 o 7 centímetros por año. Por eso hay tantos sismos y volcanes.",
    "Aquí ocurrió el terremoto más grande registrado en el mundo: Valdivia, 1960, de magnitud 9,5. También recordamos Maule 2010 (8,8) e Illapel 2015 (cerca de 8,3).",
    "Por eso en Chile se construye con normas sismorresistentes y hacemos simulacros: prepararse nos ayuda a mantener la calma y a cuidarnos entre todos. 💪",
    "En el computador de la sala tienes una tabla con las magnitudes, y con el profe Andrés puedes practicar un simulacro. ¡Anímate!",
    "¿Quieres aprender más? Baja al hall del 2.º piso y entra al aula de Física 🌎: el profesor Albert tiene una trivia de sismos (placas, fallas, ondas P y S, Richter y Mercalli) y ¡puedes ganar un diamante! 💎"
  ];

  const T1 = mk({ x: 7, y: 2, name: 'Profesor Andrés', body: '#2f7d5b', hair: '#222', role: 'sim', vest: true,
    lines: ["Soy el profe Andrés, encargado de seguridad. Te enseño qué hacer en un sismo. 🦺", "⏱️ Las anotaciones positivas 📝 de los simulacros se renuevan cada 5 minutos: ¡si ya las ganaste, vuelve en 5 minutos y practica otra vez!"] });
  const T2 = mk({ x: 15, y: 2, name: 'Profesora Carolina', body: '#d9692f', hair: '#3b2412', role: 'info', lines: INFO_LINES });
  const KIDS = [
    mk({ x: 7, y: 5, name: 'Lucía', body: '#e84393', hair: '#3b2412', desk: { x: 7, y: 4 }, lines: [
      "Mi truco: cuando tiembla, ¡agacharse, cubrirse la cabeza y afirmarse del escritorio! 🛡️",
      "Y no salir corriendo: primero esperamos a que pare el movimiento y el profe nos dé la instrucción."] }),
    mk({ x: 10, y: 5, name: 'Benjamín', body: '#0984e3', hair: '#111', desk: { x: 10, y: 4 }, lines: [
      "¿Sabías que Chile tiene el terremoto más grande de la historia? Fue en Valdivia en 1960. 🌋",
      "Por eso hacemos simulacros: para saber qué hacer sin asustarnos."] }),
    mk({ x: 13, y: 5, name: 'Antonia', body: '#00b894', hair: '#a0522d', desk: { x: 13, y: 4 }, lines: [
      "Cuando evacuamos vamos en fila, caminando y sin empujar. 🚶 Si corremos, alguien se puede caer.",
      "En la zona de seguridad el profe pasa lista y respondemos «presente». ✋"] }),
    mk({ x: 16, y: 5, name: 'Martín', body: '#fdcb6e', hair: '#222', desk: { x: 16, y: 4 }, lines: [
      "Los números de emergencia los llaman los adultos: 131 ambulancia, 132 bomberos y 133 Carabineros. 📞",
      "Si pasa algo, yo aviso rápido a un adulto. ¡Eso es lo más importante!"] })
  ];
  const NPCS = [T1, T2, ...KIDS];
  MAPS.sismos.npcs = NPCS.slice();

  // =====================================================================
  //  SIMULACROS POR ELECCIÓN (compañero herido, incendio, ayudar a un compañero)
  //  Para agregar otro (p. ej. tsunami): añade una entrada aquí y un botón en el menú, y en sismos.js (servidor) en SIMS.
  // =====================================================================
  const SCEN = {
    herido: {
      title: '🤕 Compañero herido', icon: '🧒',
      intro: 'Terminó el temblor. Tu compañero Tomás está en el suelo y dice que le duele la pierna. 😟 Tu misión no es hacer primeros auxilios: es pedir ayuda rápido y bien.',
      steps: [
        { q: '¿Qué haces primero?', scene: '🧒🩹', opts: [
          { t: 'Mantengo la calma y no lo muevo', ok: 1, why: '¡Eso es! Si lo mueves podrías empeorar la lesión. Con calma ayudas mucho más.' },
          { t: 'Lo levanto rápido para llevarlo a la salida', why: 'Mejor no. Moverlo puede hacerle más daño, sobre todo si se golpeó la espalda, el cuello o la pierna.' },
          { t: 'Le doy agua para que se sienta mejor', why: 'Mejor no darle agua ni comida: si necesita atención médica, podría hacerle daño. Eso lo deciden los adultos.' },
          { t: 'Toco la herida para ver cómo está', why: 'Mejor no tocarla: podrías lastimarlo más. Puedes mirar de lejos y avisar.' }] },
        { q: 'Ahora que estás tranquilo, ¿qué haces?', scene: '🏃‍♀️🧑‍🏫', opts: [
          { t: 'Aviso de inmediato a un adulto (profesor o encargado) y le digo dónde está Tomás', ok: 1, why: '¡Perfecto! Avisar rápido y decir dónde está es lo más importante.' },
          { t: 'Salgo corriendo a la zona de seguridad sin decirle a nadie', why: 'Si no avisas, nadie sabe que Tomás necesita ayuda. Primero avisa a un adulto y dile dónde está.' },
          { t: 'Espero a ver si se le pasa solo', why: 'Pedir ayuda a tiempo es lo mejor. Avisa a un adulto ahora.' }] },
        { q: 'Mientras llega el adulto…', scene: '🗣️💛', opts: [
          { t: 'Hago lo que el adulto me indique; si me pide quedarme cerca, lo acompaño y le hablo con voz tranquila', ok: 1, why: '¡Muy bien! Una voz tranquila ayuda a calmarse, y los adultos saben cómo organizar la ayuda.' },
          { t: 'Le grito que se levante rápido', why: 'Los gritos asustan más. Hablar bajito y con calma ayuda mucho más.' },
          { t: 'Lo dejo solo y me voy a jugar', why: 'Los compañeros se cuidan. Si el adulto lo permite, quédate cerca y acompáñalo.' }] },
        { q: '¿Quién llama a emergencias?', scene: '📞🚑', opts: [
          { t: 'Los adultos: ellos llaman al 131 (ambulancia), 132 (bomberos) o 133 (Carabineros)', ok: 1, why: '¡Correcto! Así la ayuda llega rápido y con los datos correctos. Tú ya hiciste lo más importante: avisar.' },
          { t: 'Yo, llamando a cualquier número que se me ocurra', why: 'Mejor que lo hagan los adultos. Los números son el 131 (ambulancia), 132 (bomberos) y 133 (Carabineros).' },
          { t: 'Nadie, seguro se arregla solo', why: 'Cuando alguien está herido siempre hay que pedir ayuda. Los adultos llaman a emergencias.' }] }
      ],
      end: '¡Bien hecho! Aprendiste lo principal: mantener la calma, no mover al compañero, avisar rápido a un adulto y dejar que los adultos llamen a emergencias.'
    },
    incendio: {
      title: '🔥 Incendio', icon: '🔔',
      intro: 'Suena la alarma de incendio. 🔔 Es solo una práctica, pero hay que salir del edificio con calma y en orden.',
      steps: [
        { q: 'La alarma sonó. ¿Qué haces con tu mochila?', scene: '🎒🔔', opts: [
          { t: 'La dejo y salgo en fila con mi curso', ok: 1, why: '¡Eso es! Las cosas se pueden reemplazar; tú no. Lo importante es salir.' },
          { t: 'Vuelvo corriendo a buscar mi mochila', why: 'Devolverse por objetos es peligroso: el humo y el fuego avanzan rápido.' }] },
        { q: '¿Cómo bajas al patio?', scene: '⬇️🚶', opts: [
          { t: 'Por la escalera, caminando y sin empujar', ok: 1, why: '¡Muy bien! En una emergencia solo se usan las escaleras, con calma y por el lado de la pared.' },
          { t: 'Por el ascensor, que es más rápido', why: 'El ascensor puede quedar detenido si se corta la luz. En emergencias nunca se usa.' },
          { t: 'Corriendo y empujando para llegar primero', why: 'Correr y empujar hace que la gente se caiga. Caminando llegamos todos más seguros.' }] },
        { q: 'Hay humo en el pasillo. ¿Qué haces?', scene: '🌫️🧣', opts: [
          { t: 'Me agacho, me cubro la nariz y la boca con ropa o un pañuelo, y sigo a mi profesor', ok: 1, why: '¡Correcto! El humo sube, así que el aire más limpio está cerca del suelo.' },
          { t: 'Camino de pie y respiro profundo', why: 'Mejor agacharse y taparse nariz y boca: el humo es peligroso al respirarlo.' },
          { t: 'Me escondo en un rincón del pasillo', why: 'No te escondas: si te quedas, nadie sabe dónde estás. Sigue a tu profesor hacia la salida.' }] },
        { q: 'Un compañero quiere devolverse a buscar su celular. ¿Qué haces?', scene: '📱🙅', opts: [
          { t: 'Le digo que no se devuelva y aviso de inmediato al profesor', ok: 1, why: '¡Muy bien! Cuidar a un compañero también es avisar a un adulto.' },
          { t: 'Lo acompaño a buscarlo', why: 'Es muy peligroso volver. Mejor avisa al profesor.' },
          { t: 'No digo nada, es su problema', why: 'Entre compañeros nos cuidamos. Avisa rápido a un adulto.' }] },
        { q: 'Ya estás en la zona de seguridad. ¿Qué haces?', scene: '🟢✋', opts: [
          { t: 'Me quedo con mi curso y respondo «presente» cuando pasan lista', ok: 1, why: '¡Perfecto! Así los adultos saben que estás a salvo.' },
          { t: 'Me voy a casa sin avisar', why: 'Si te vas sin avisar, pensarán que sigues dentro y te buscarán. Quédate con tu curso.' }] }
      ],
      end: '¡Excelente! Salir en fila, por la escalera, agachado bajo el humo y sin devolverse por objetos te mantiene a salvo.'
    },
    apoyo: {
      title: '🤝 Ayudar a un compañero', icon: '🤝',
      intro: 'Durante la evacuación, Valentina está muy asustada y llora, y Mateo camina con muletas, más lento que los demás. ¿Cómo ayudas?',
      steps: [
        { q: 'Valentina está muy asustada. ¿Qué haces?', scene: '😢💛', opts: [
          { t: 'Me acerco con calma, le digo que estamos juntas y juntos, y la acompaño en la fila', ok: 1, why: '¡Muy bien! Todos sentimos miedo a veces. Acompañar con cariño ayuda mucho.' },
          { t: 'Le digo que deje de llorar', why: 'Sentir miedo es normal. Mejor decirle con cariño que no está sola.' },
          { t: 'La dejo atrás, tengo que apurarme', why: 'No dejamos a nadie atrás. Camina a su lado.' }] },
        { q: 'Mateo camina más lento con sus muletas. ¿Qué haces?', scene: '🦯🚶', opts: [
          { t: 'Aviso a un adulto para que lo ayude y camino a su ritmo, sin empujar', ok: 1, why: '¡Eso es! Respetar su ritmo y avisar a un adulto lo ayuda a evacuar con seguridad.' },
          { t: 'Me adelanto: si no, no llego a tiempo', why: 'Mejor no dejarlo solo. Avisa a un adulto y camina junto a él.' },
          { t: 'Lo empujo suavemente para que vaya más rápido', why: 'Empujar puede hacer que se caiga. Cada persona avanza a su ritmo.' }] },
        { q: '¿Y si no sabes cómo ayudar?', scene: '🤔❓', opts: [
          { t: 'Pregunto «¿cómo te puedo ayudar?» o aviso a un adulto', ok: 1, why: '¡Muy bien! Preguntar y pedir ayuda a un adulto es la mejor forma de apoyar.' },
          { t: 'Hago lo que creo mejor sin preguntar', why: 'Mejor preguntar: cada persona necesita ayuda distinta.' },
          { t: 'Me quedo mirando', why: 'Siempre podemos ayudar: preguntando o avisando a un adulto.' }] }
      ],
      end: '¡Qué bonito trabajo en equipo! Evacuar juntos significa cuidarnos, respetar el ritmo de cada uno y pedir ayuda cuando hace falta.'
    }
  };

  // =====================================================================
  //  ESTADO
  // =====================================================================
  const RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const STEP_MS = 420, WALK_MS = 650;
  const ZONE = { x1: 13, x2: 19, y1: 1, y2: 3 };                  // zona de seguridad en el patio
  const ROOM_SLOTS = { T: [11, 9], K1: [11, 8], K2: [11, 7], P: [11, 6], K3: [11, 5], K4: [11, 4] };
  const ZONE_SLOTS = { T: [16, 1], K1: [14, 3], K2: [15, 3], P: [16, 3], K3: [17, 3], K4: [18, 3] };
  const now = () => performance.now();

  const S = { active: false, phase: '', cfg: null, inSince: 0, surpriseAt: 0, surpriseDone: false, cfgAt: 0, shakeAmp: 0, btnDown: false, holding: false };
  function resetSim(surprise) {
    Object.assign(S, {
      active: true, phase: '', surprise: !!surprise, t0: now(), tries: 0, errors: 0, stages: new Set(), protectMs: null, listMs: null,
      desk: null, target: null, reserve: null, holding: false, waitLeft: 0, quakeStart: 0, quakeEnd: 0, quakeDur: 0,
      calling: null, seq: [], si: 0, listMissed: false, playerSay: '', playerSayUntil: 0, lastFlash: 0, lastOvertake: 0, playerFar: false, shakeAmp: 0, t: 0
    });
  }

  // =====================================================================
  //  INTERFAZ (barra del profesor, botón de mantener, panel)
  // =====================================================================
  const css = document.createElement('style');
  css.textContent = `
  #simBar{position:absolute;left:2%;right:2%;top:2%;z-index:6;display:none;background:#fff8dc;color:#222;border:3px solid #333;border-radius:8px;padding:6px 10px;box-shadow:3px 3px #0005;font-weight:bold;font-size:clamp(10px,2.3vw,15px);line-height:1.35}
  #simBar.warn{background:#ffe3b3}
  #simSteps{display:flex;gap:6px;margin-bottom:4px;font-size:clamp(9px,1.9vw,12px)}
  #simSteps span{padding:1px 7px;border-radius:10px;background:#ddd;border:2px solid #aaa}
  #simSteps span.cur{background:#ffeaa7;border-color:#e67e22}
  #simSteps span.ok{background:#b9f6ca;border-color:#27ae60}
  #simTxt{font-size:clamp(11px,2.6vw,17px)}
  #simSub{font-weight:normal;font-size:clamp(9px,2vw,13px);margin-top:2px}
  #simExit{position:absolute;right:6px;top:4px;font:inherit;font-size:11px;padding:1px 6px;border:2px solid #333;border-radius:6px;background:#fff;cursor:pointer}
  #simBtn{position:absolute;left:50%;bottom:9%;transform:translateX(-50%);z-index:6;display:none;font:inherit;font-weight:bold;font-size:clamp(13px,3.2vw,20px);padding:12px 22px;color:#fff;background:#2980b9;border:4px solid #fff;border-radius:14px;box-shadow:0 5px #1b4f72;touch-action:none;user-select:none;-webkit-user-select:none;cursor:pointer}
  #simBtn.sm{font-size:clamp(10px,2.1vw,14px);padding:5px 12px;border-width:3px;border-radius:10px}
  #simBtn.hold{background:#27ae60;box-shadow:0 2px #145a32;transform:translateX(-50%) translateY(3px)}
  #simBtn.pres{background:#e67e22;box-shadow:0 5px #935116}
  /* compacto: si la barra tapara el escritorio donde hay que protegerse, se oculta la fila de pasos */
  #simBar.mini #simSteps{display:none}
  #simBar.mini #simTxt{padding-right:56px}   /* el título no queda debajo del botón ✖ Salir */
  /* celular horizontal: la barra se ajusta al tamaño del mapa (antes tapaba los escritorios) */
  @media (orientation:landscape) and (pointer:coarse) and (max-height:600px){
    #simBar{padding:3px 8px;border-width:2px;font-size:10px;line-height:1.25;box-shadow:2px 2px #0005}
    #simSteps{gap:4px;margin-bottom:2px;font-size:8px}
    #simSteps span{padding:0 5px;border-width:1px}
    #simTxt{font-size:11px}
    #simSub{font-size:9px;margin-top:1px}
    #simExit{font-size:9px;top:2px;right:4px;padding:0 4px;border-width:1px}
    #simBtn{font-size:13px;padding:7px 14px;border-width:3px}
    #simBtn.sm{font-size:11px;padding:4px 10px;border-width:2px}
  }
  #sisPanel{position:fixed;inset:0;z-index:36;display:none;flex-direction:column;background:#17323a;color:#fff;font-family:"Courier New",monospace}
  #sisHead{display:flex;align-items:center;gap:10px;padding:12px 16px;background:#1f8a7a;font-weight:bold;font-size:clamp(18px,3.2vw,26px)}
  #sisHead button{margin-left:auto;font:inherit;font-weight:bold;font-size:.8em;padding:8px 16px;border:2px solid #fff;border-radius:8px;background:#e74c3c;color:#fff;cursor:pointer}
  #sisBody{flex:1;min-height:0;overflow-y:auto;padding:16px;font-size:clamp(18px,3vw,24px);line-height:1.5;width:100%;max-width:960px;margin:0 auto}
  .sisCard{background:#244b55;border:3px solid #3a7684;border-radius:12px;padding:16px;margin-bottom:14px}
  .sisBtn{display:block;width:100%;text-align:left;font:inherit;font-weight:bold;font-size:1em;padding:18px 18px;margin:10px 0;border:3px solid #fff;border-radius:14px;background:#2ecc71;color:#111;cursor:pointer}
  .sisBtn small{display:block;font-size:.8em;margin-top:4px;font-weight:normal;opacity:.85}
  .sisBtn.alt{background:#f1c40f}.sisBtn.gray{background:#d0d8e8}
  .sisBtn.opt{background:#fff}.sisBtn.good{background:#b9f6ca;border-color:#27ae60}.sisBtn.soft{background:#ffe3b3;border-color:#e67e22;opacity:.7}
  .sisBtn:disabled{cursor:default}
  .sisScene{font-size:clamp(64px,12vw,96px);text-align:center;margin:6px 0}
  .sisFb{min-height:56px;margin:10px 0;padding:14px 16px;border-radius:8px;background:#1b3b44}
  table.sisT{width:100%;border-collapse:collapse;font-size:.85em}
  table.sisT td,table.sisT th{border:1px solid #3a7684;padding:8px 10px;text-align:left;vertical-align:top}
  table.sisT th{background:#1f8a7a}
  .sisDots span{display:inline-block;width:18px;height:18px;border-radius:50%;background:#456;margin-right:4px}
  .sisDots span.on{background:#f1c40f}
  .sisRow{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:6px 0}
  .sisRow input[type=time]{font:inherit;padding:4px;border-radius:6px;border:2px solid #fff}
  `;
  document.head.appendChild(css);

  const gameEl = document.getElementById('game');
  const bar = document.createElement('div'); bar.id = 'simBar';
  bar.innerHTML = '<button id="simExit" title="Salir del simulacro">✖ Salir</button><div id="simSteps"></div><div id="simTxt"></div><div id="simSub"></div>';
  const btn = document.createElement('button'); btn.id = 'simBtn';
  gameEl.appendChild(bar); gameEl.appendChild(btn);
  addEventListener('resize', () => { if (S.active) setTimeout(applyBarPos, 50); });   // al girar el celular se vuelve a ubicar
  const panelEl = document.createElement('div'); panelEl.id = 'sisPanel';
  panelEl.innerHTML = '<div id="sisHead"><span id="sisTitle"></span><button id="sisClose">✖ Cerrar</button></div><div id="sisBody"></div>';
  document.body.appendChild(panelEl);
  panelEl.style.display = 'none'; bar.style.display = 'none'; btn.style.display = 'none';
  bar.querySelector('#simExit').style.display = 'none';          // el botón ✖ Salir solo existe mientras dura un simulacro
  const $b = id => document.getElementById(id);

  const STEP_DEF = [['proteger', '🛡️ Protegerme'], ['evacuar', '🚶 Evacuar'], ['lista', '✋ Pasar lista']];
  function renderSteps() {
    $b('simSteps').innerHTML = STEP_DEF.map(([k, l]) => {
      const cur = (k === 'proteger' && ['prep', 'quake', 'wait', 'standup', 'retry'].includes(S.phase)) ||
                  (k === 'evacuar' && ['fila', 'march', 'transit', 'patioWalk'].includes(S.phase)) ||
                  (k === 'lista' && S.phase === 'lista');
      return `<span class="${S.stages.has(k) ? 'ok' : (cur ? 'cur' : '')}">${S.stages.has(k) ? '✔ ' : ''}${l}</span>`;
    }).join('');
  }
  let flashTimer = null, baseSub = '';
  // Arriba mientras habla el profesor y al formar la fila; abajo en el resto de las fases (el botón sube para no quedar tapado)
  const BAR_TOP_PHASES = ['', 'intro', 'fila', 'march'];
  // ¿La barra tapa el escritorio donde hay que protegerse (la fila del escritorio y la casilla de abajo)?
  function tapaEscritorio() {
    if (!S.desk || bar.style.display === 'none' || !['quake', 'wait'].includes(S.phase)) return false;
    const tH = gameEl.clientHeight / MAP.length;
    const arriba = S.desk.y * tH, abajo = (S.desk.y + 2) * tH;
    return bar.offsetTop < abajo + 4 && bar.offsetTop + bar.offsetHeight > arriba - 4;   // con 4 px de margen
  }
  function applyBarPos() {
    let bottom = S.active && !BAR_TOP_PHASES.includes(S.phase);
    bar.style.top = bottom ? 'auto' : '2%';
    bar.style.bottom = bottom ? '2%' : 'auto';
    bar.classList.remove('mini');
    let btnAbajo = false;
    if (bottom && tapaEscritorio()) {                // primero se achica (sin la fila de pasos)…
      bar.classList.add('mini');
      if (tapaEscritorio()) {                        // …y si igual tapa, la barra va arriba y el botón abajo
        bottom = false; bar.style.top = '2%'; bar.style.bottom = 'auto'; btnAbajo = true;
      }
    }
    if (S.active && S.btnMode === 'hold' && btnAbajo) {   // 🛡️ PROTEGERME abajo (la barra está arriba)
      btn.style.top = 'auto'; btn.style.bottom = '3%';
    } else if (S.active && S.btnMode === 'hold') {   // 🛡️ PROTEGERME: arriba de la pantalla
      btn.style.top = '1%'; btn.style.bottom = 'auto';
    } else {
      btn.style.top = '';
      btn.style.bottom = (bottom && bar.style.display !== 'none') ? (bar.offsetHeight + 14) + 'px' : '';   // '' = posición normal (9%)
    }
  }
  function setBar(txt, sub, warn) {
    bar.style.display = 'block'; bar.classList.toggle('warn', !!warn);
    $b('simTxt').textContent = txt; baseSub = sub || ''; $b('simSub').textContent = baseSub; renderSteps(); applyBarPos();
  }
  function flash(msg, ms) {     // explicación breve y amable (también cuenta como aviso de error)
    clearTimeout(flashTimer); bar.classList.add('warn'); $b('simSub').textContent = msg;
    flashTimer = setTimeout(() => { bar.classList.remove('warn'); $b('simSub').textContent = baseSub; }, ms || 5000);
  }
  function setBtn(mode) {       // mode: '' | 'hold' | 'present'
    S.btnMode = mode;
    btn.style.display = mode ? 'block' : 'none';
    btn.className = mode === 'present' ? 'pres' : (mode === 'hold' ? 'sm' : '');
    btn.textContent = mode === 'present' ? '✋ PRESENTE' : (mode === 'hold' ? '🛡️ PROTEGERME' : '');
  }

  function openPanel(title, html) {
    uiLock = true; DIRS.forEach(k => { keys[k] = false; });
    $b('sisTitle').textContent = title; $b('sisBody').innerHTML = html; $b('sisBody').scrollTop = 0;
    panelEl.style.display = 'flex';
  }
  function closePanel() { panelEl.style.display = 'none'; uiLock = false; DIRS.forEach(k => { keys[k] = false; }); }
  function onSisClose() {
    try { if (S.phase === 'done') returnToRoom(); else closePanel(); }
    catch (e) { console.error('Sismos: error al cerrar el panel', e); }
    finally { panelEl.style.display = 'none'; uiLock = false; }      // pase lo que pase, el panel se cierra
  }
  panelEl.addEventListener('click', e => { if (e.target.closest && e.target.closest('#sisClose')) onSisClose(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && panelEl.style.display === 'flex') onSisClose(); });

  // =====================================================================
  //  UTILIDADES: búsqueda de camino, caminar NPCs
  // =====================================================================
  const tileKey = (x, y) => y * 100 + x;
  function blocked(x, y) {
    if (solid(x, y)) return true;
    if (p.x === x && p.y === y) return true;
    if (S.reserve && S.reserve.has(tileKey(x, y))) return true;
    if (cur === 'sismos' && y >= MAP.length - 1) return true;     // los NPC no usan la puerta mientras caminan a su lugar
    return false;
  }
  function bfs(sx, sy, gx, gy) {
    const W = MAP[0].length, H = MAP.length, prev = new Map([[tileKey(sx, sy), -1]]), q = [[sx, sy]];
    for (let i = 0; i < q.length; i++) {
      const [x, y] = q[i];
      if (x === gx && y === gy) {
        const path = []; let k = tileKey(x, y);
        while (k !== tileKey(sx, sy)) { path.push([k % 100, Math.floor(k / 100)]); k = prev.get(k); }
        return path.reverse();
      }
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H || prev.has(tileKey(nx, ny)) || blocked(nx, ny)) continue;
        prev.set(tileKey(nx, ny), tileKey(x, y)); q.push([nx, ny]);
      }
    }
    return null;
  }
  function walk(n, x, y, delay, pace, face) {
    n.goal = { x, y }; n.done = false; n.face = face || 'down'; n.pace = pace || STEP_MS; n.nextAt = now() + (delay || 0); n.stuck = 0;
  }
  function stepNpc(n, t) {
    if (!n.goal || n.gone) return;
    if (n.x === n.goal.x && n.y === n.goal.y) { n.done = true; n.goal = null; n.dir = n.face || n.dir; return; }
    if (t < n.nextAt) return;
    if (S.phase === 'patioWalk' && S.playerFar && n.ahead) { n.nextAt = t + 250; return; }   // esperamos a todos
    const path = bfs(n.x, n.y, n.goal.x, n.goal.y);
    if (!path || !path.length) {
      n.nextAt = t + 300; n.stuck++;
      if (n.stuck > 30) { n.x = n.goal.x; n.y = n.goal.y; n.fx = n.x; n.fy = n.y; }     // seguro: nadie se queda atascado
      return;
    }
    n.stuck = 0;
    const [nx, ny] = path[0];
    n.dir = nx > n.x ? 'right' : nx < n.x ? 'left' : ny > n.y ? 'down' : 'up';
    n.x = nx; n.y = ny; n.nextAt = t + n.pace;
  }
  function place(n, x, y, dir) {
    Object.assign(n, { x, y, fx: x, fy: y, dir: dir || 'down', gone: false, hide: false, goal: null, done: false, say: '', sayUntil: 0, ahead: false });
  }
  function sayNpc(n, text, ms) { n.say = text; n.sayUntil = now() + (ms || 2000); }
  function resetNpcs() {
    NPCS.forEach(n => place(n, n.home.x, n.home.y, 'down'));
    MAPS.sismos.npcs = NPCS.slice();
    MAPS.patio.npcs = (MAPS.patio.npcs || []).filter(n => !n._sis);
  }

  // =====================================================================
  //  SIMULACRO DE SISMO
  // =====================================================================
  function startSismo(opts) {
    closePanel(); resetSim(opts && opts.surprise); resetNpcs();
    $b('simExit').style.display = 'inline-block';
    if (S.surprise) { startQuake(); return; }
    setBar('Simulacro de sismo 🌎', 'Escucha las instrucciones del profesor.');
    S.phase = 'intro';
    say('Profesor Andrés', [
      "¡Muy bien! Vamos a practicar un SIMULACRO DE SISMO. 🌎 Es solo una práctica: aquí nadie corre peligro.",
      "Cuando tiemble, seguimos 5 pasos: 1) Protegerse, 2) Esperar, 3) Formar la fila, 4) Evacuar caminando y 5) Pasar lista.",
      "Ganas 1 📝 por protegerte, 1 por evacuar en orden y 1 por pasar lista (se renuevan cada 5 minutos). ¡Atento, que puede comenzar en cualquier momento! 💛"
    ], () => { if (!S.active || S.phase !== 'intro') return; S.phase = 'prep'; S.t = now() + 3000 + Math.random() * 3000; setBar('Mantén la calma y espera la indicación… 💛', 'El profesor te avisará cuando comience.'); });
  }

  function chooseDesk() {
    let best = null, bd = 1e9;
    [6, 7, 9, 10, 12, 13, 15, 16].forEach(x => {
      if (solid(x, 7) && !(p.x === x && p.y === 7)) return;       // el lugar frente al escritorio debe estar libre
      const d = Math.abs(p.x - x) + Math.abs(p.y - 7);
      if (d < bd) { bd = d; best = { x, y: 6 }; }
    });
    return best || { x: 10, y: 6 };
  }
  const atStand = () => S.desk && p.x === S.desk.x && p.y === S.desk.y + 1 && !p.moving;

  function startQuake() {
    S.phase = 'quake'; S.desk = chooseDesk(); S.target = { kind: 'desk' };
    S.quakeStart = now(); S.quakeDur = S.tries === 0 ? 14000 : 10000; S.quakeEnd = S.quakeStart + S.quakeDur; S.holding = false;
    setBar('¡Está temblando! Mantén la calma 💛 Protégete bajo el escritorio', 'Camina hasta la flecha 👇 y MANTÉN apretado 🛡️ (o la tecla Espacio) hasta que pare.');
    setBtn('hold');
    sayNpc(T1, '¡A protegerse bajo los escritorios!', 3500);
    KIDS.forEach((k, i) => setTimeout(() => { if (S.active && ['quake', 'wait'].includes(S.phase)) k.hide = true; }, 500 + i * 450));
    vibrateQuake(S.quakeDur);
  }
  // El celular vibra mientras dura el temblor (patrón corto que se repite) y se detiene cuando termina
  function vibrateQuake(ms) {
    try {
      if (!navigator.vibrate) return;
      const pat = []; let t = 0;
      while (t < ms) { pat.push(Math.min(350, ms - t)); t += 350; if (t < ms) { pat.push(90); t += 90; } }
      navigator.vibrate(pat);
    } catch (e) { /* sin vibración */ }
  }
  function stopVibration() { try { navigator.vibrate && navigator.vibrate(0); } catch (e) { /* sin vibración */ } }
  function endQuake() {
    S.shakeAmp = 0; stopVibration();
    if (S.holding) {
      S.phase = 'wait'; S.waitLeft = 6000; S.target = null;
      setBar('El movimiento terminó, pero espera… ⏳', 'Quédate protegido (mantén apretado) hasta que yo te avise.');
      sayNpc(T1, 'Esperen mi indicación…', 3000);
      return;
    }
    // No alcanzó a protegerse
    S.errors++; S.holding = false; setBtn('');
    KIDS.forEach(k => { k.hide = false; });
    if (S.tries < 2) {
      S.tries++; S.phase = 'retry'; S.t = now() + 4200; S.target = null;
      setBar('No alcanzaste a protegerte esta vez. ¡No pasa nada, practiquemos otra vez! 💛', 'Apenas tiemble: ve al escritorio de la flecha y mantén apretado 🛡️.', true);
    } else {
      S.phase = 'standup'; S.t = now() + 3500; S.target = null;
      setBar('Esta vez yo te muestro cómo hacerlo. 💛', 'Lo importante: ir bajo el escritorio, cubrirse la cabeza y afirmarse hasta que pare.', true);
    }
  }
  function holdStart() {
    S.btnDown = true;
    if (!S.active || !['quake', 'wait'].includes(S.phase) || S.holding) return;
    if (!atStand()) { if (now() - S.lastFlash > 1500) { S.lastFlash = now(); flash('Primero llega al lugar de la flecha 👇 y luego mantén apretado.', 2500); } return; }
    S.holding = true; locked = true; p.dir = 'up';
    if (S.protectMs == null && S.phase === 'quake') S.protectMs = Math.round(now() - S.quakeStart);
    btn.classList.add('hold');
  }
  function holdEnd() {
    S.btnDown = false; btn.classList.remove('hold');
    if (!S.holding) return;
    S.holding = false; locked = false;
    if (S.phase === 'quake') {
      S.errors++; flash('¡No te sueltes! Mientras tiembla, hay que quedarse protegido y afirmado para que nada te golpee. Vuelve al escritorio y mantén apretado 💪', 6500);
    } else if (S.phase === 'wait' && S.waitLeft > 0) {
      S.errors++; S.waitLeft = 6000;
      flash('¡Aún no! Después del temblor pueden caer objetos o venir una réplica. Salir antes es peligroso: espera mi indicación. Vuelve a mantener apretado 🛡️', 7000);
    }
  }
  function onHoldDone() {
    S.stages.add('proteger'); S.holding = false; locked = false; setBtn(''); S.phase = 'standup'; S.t = now() + 2600;
    KIDS.forEach(k => { k.hide = false; });
    sayNpc(T1, '¡Muy bien! Ya pasó. Con calma…', 2500);
    setBar('¡Excelente! Te protegiste muy bien 🛡️ ✔', 'Ya pasó el movimiento. Ahora vamos a formar la fila.');
  }

  function startFila() {
    S.phase = 'fila'; S.fila0 = now(); S.reserve = new Set([tileKey(...ROOM_SLOTS.P)]); S.target = { kind: 'slot', x: ROOM_SLOTS.P[0], y: ROOM_SLOTS.P[1] };
    setBar('Forma la fila: ubícate en el lugar marcado 👇', 'Camina con calma, sin correr. Tus compañeros también se están formando.');
    sayNpc(T1, '¡Formemos la fila, en silencio y caminando!', 4000);
    walk(T1, ...ROOM_SLOTS.T, 0, STEP_MS, 'down');
    walk(KIDS[0], ...ROOM_SLOTS.K1, 600, STEP_MS, 'down');
    walk(KIDS[1], ...ROOM_SLOTS.K2, 1200, STEP_MS, 'down');
    walk(KIDS[2], ...ROOM_SLOTS.K3, 1800, STEP_MS, 'down');
    walk(KIDS[3], ...ROOM_SLOTS.K4, 2400, STEP_MS, 'down');
  }
  function startMarch() {
    S.phase = 'march'; S.reserve = null; S.marchAt = now() + 1500; S.target = { kind: 'slot', x: 11, y: 10 };
    [T1, KIDS[0], KIDS[1]].forEach(n => { n.ahead = true; });
    setBar('¡Vamos! Camina en fila hasta la salida 🚶', 'Caminando, sin correr ni empujar. Sigue a tus compañeros.');
    sayNpc(T1, '¡Vamos al patio, caminando y sin correr!', 3500);
  }
  function marchStep() {
    for (const n of [T1, KIDS[0], KIDS[1], KIDS[2], KIDS[3]]) {
      if (n.gone) continue;
      if (n.y >= 10) { n.gone = true; n.x = -9; n.y = -9; n.fx = -9; n.fy = -9; continue; }
      const ny = n.y + 1;
      if (n.x !== 11 || solid(11, ny) || (p.x === 11 && p.y === ny)) continue;
      n.x = 7; n.y = ny; n.dir = 'down';
    }
  }
  function goPatio() {
    S.phase = 'transit'; S.target = null; setBtn('');
    setBar('Bajando por la escalera… ⬇️', 'Caminamos pegados a la pared, sin correr.');
    warp('patio', 3, 1, 'down');
    setTimeout(setupPatio, 320);
  }
  function setupPatio() {
    if (!S.active) return;
    MAPS.sismos.npcs = [T2];
    NPCS.filter(n => n !== T2).forEach(n => { if (!MAPS.patio.npcs.includes(n)) MAPS.patio.npcs.push(n); });
    place(T1, 6, 1, 'right'); place(KIDS[0], 5, 1, 'right'); place(KIDS[1], 4, 1, 'right'); place(KIDS[2], 2, 1, 'right'); place(KIDS[3], 1, 1, 'right');
    [T1, KIDS[0], KIDS[1]].forEach(n => { n.ahead = true; });
    S.phase = 'patioWalk'; S.target = { kind: 'slot', x: ZONE_SLOTS.P[0], y: ZONE_SLOTS.P[1] };
    setBar('Sigue a la fila hasta la zona de seguridad 🟩', 'Camina detrás del profesor, sin correr y sin adelantarte.');
    walk(T1, ...ZONE_SLOTS.T, 0, WALK_MS, 'down');
    walk(KIDS[0], ...ZONE_SLOTS.K1, 700, WALK_MS, 'down');
    walk(KIDS[1], ...ZONE_SLOTS.K2, 1400, WALK_MS, 'down');
    walk(KIDS[2], ...ZONE_SLOTS.K3, 2600, WALK_MS, 'down');
    walk(KIDS[3], ...ZONE_SLOTS.K4, 3300, WALK_MS, 'down');
  }
  function startLista() {
    S.phase = 'lista'; S.target = null;
    S.seq = [KIDS[0], KIDS[1], 'P', KIDS[2], KIDS[3]]; S.si = 0; S.calling = null; S.nextCall = now() + 2200;
    setBar('¡Llegamos a la zona de seguridad! 🟩 Pasando lista…', 'Cuando el profesor diga tu nombre, aprieta PRESENTE ✋');
    setBtn('present');
    sayNpc(T1, '¡Muy bien! Voy a pasar lista.', 2500);
  }
  function presentPress() {
    if (!S.active || S.phase !== 'lista') return;
    if (S.calling === 'P') {
      if (S.listMs == null) S.listMs = Math.round(now() - S.callAt);
      if (!S.listMissed) S.stages.add('lista');
      S.playerSay = '¡Presente!'; S.playerSayUntil = now() + 1800;
      S.calling = null; S.si++; S.nextCall = now() + 1800; renderSteps();
    } else {
      S.errors++; flash('Espera a que el profesor diga tu nombre 😊 Así sabemos quién falta.', 3000);
    }
  }
  function listaTick(t) {
    const name = (me && me.name) || 'Estudiante';
    if (S.calling === 'P') {
      if (t > S.callDeadline) {
        S.errors++; S.callTries++;
        if (S.callTries >= 3) { S.listMissed = true; S.calling = null; S.si++; S.nextCall = t + 1500; flash('Se pasó el momento, pero el profesor sigue. ¡La próxima vez ahí estarás! 💛', 4000); }
        else { sayNpc(T1, '«' + name + '»', 2500); S.callDeadline = t + 8000; flash('El profesor te llamó otra vez: ¡aprieta PRESENTE!', 3500); }
      }
      return;
    }
    if (t < S.nextCall) return;
    if (S.si >= S.seq.length) { finishSismo(); return; }
    const w = S.seq[S.si];
    if (w === 'P') {
      S.calling = 'P'; S.callAt = t; S.callDeadline = t + 8000; S.callTries = 1;
      sayNpc(T1, '«' + name + '»', 2800); setBar('¡Te llamó el profesor! Aprieta PRESENTE ✋', 'Rápido y con voz fuerte 😄');
    } else {
      sayNpc(T1, '«' + w.name + '»', 1500); setTimeout(() => sayNpc(w, '¡Presente!', 1400), 800);
      S.si++; S.nextCall = t + 2500;
    }
  }

  async function finishSismo() {
    S.phase = 'done'; setBtn(''); bar.style.display = 'none';
    sayNpc(T1, '¡Todos presentes! Muy bien 👏', 4000);
    const total = Math.round(now() - S.t0), st = [...S.stages];
    const res = await postAttempt({ sim: 'sismo', stages: st, completed: st.length === 3, errors: S.errors, reactionMs: S.protectMs, totalMs: total, surprise: S.surprise });
    const chk = (k, label) => `<div>${S.stages.has(k) ? '✅' : '⬜'} ${label}</div>`;
    openPanel('🌎 ¡Simulacro terminado!', `
      <div class="sisCard"><div class="sisScene">🎉</div>
        ${chk('proteger', 'Protegerme y esperar bajo el escritorio')}
        ${chk('evacuar', 'Evacuar en fila, caminando, hasta la zona de seguridad')}
        ${chk('lista', 'Pasar lista (¡presente!)')}
      </div>
      <div class="sisCard">
        ${S.protectMs != null ? `⏱️ Te protegiste en <b>${(S.protectMs / 1000).toFixed(1)} s</b>.<br>` : ''}
        ${S.errors ? `💡 Cosas por mejorar: <b>${S.errors}</b>. ¡Practicar te ayuda a hacerlo cada vez mejor!` : '💯 ¡Sin errores!'}
      </div>
      <div class="sisCard">${esc(res.message || '')}</div>
      <button class="sisBtn" id="sisBack">↩ Volver a la sala de sismos</button>`);
    $b('sisBack').onclick = returnToRoom;
  }

  function returnToRoom() {
    closePanel();
    const wasPatio = cur === 'patio';
    endSimWorld();
    if (wasPatio) { warp('sismos', 11, 8, 'up'); }
  }
  function endSimWorld() {
    stopVibration();
    S.active = false; S.phase = ''; S.holding = false; S.target = null; S.reserve = null; S.shakeAmp = 0;
    locked = false; setBtn(''); bar.style.display = 'none'; $b('simExit').style.display = 'none'; gameEl.style.transform = '';
    setTimeout(resetNpcs, 300);
  }
  function abortSim() {
    if (!S.active || ['transit', 'done'].includes(S.phase)) return;
    const body = { sim: 'sismo', stages: [...S.stages], errors: S.errors, reactionMs: S.protectMs, totalMs: Math.round(now() - S.t0), surprise: S.surprise };
    const partial = S.stages.size > 0;
    const wasPatio = cur === 'patio';
    endSimWorld(); closePanel();
    if (wasPatio) warp('sismos', 11, 8, 'up');
    if (partial) postAttempt(body).then(r => { if (r.message) toast(r.message); });
    else toast('Simulacro cancelado. ¡Puedes intentarlo cuando quieras! 💛');
  }
  $b('simExit').onclick = abortSim;

  // =====================================================================
  //  BUCLE PRINCIPAL (animación de NPC, temblor, fases)
  // =====================================================================
  function refreshCfg() {
    fetch('/api/sismos/config').then(r => r.json()).then(c => { S.cfg = c; }).catch(() => {});
  }
  function loop(t) {
    const dt = Math.min(0.1, (t - (loop.last || t)) / 1000); loop.last = t;
    // suavizado de NPC
    NPCS.forEach(n => {
      const spd = (1000 / (n.pace || STEP_MS)) * 1.25 * dt;
      const mv = (a, b) => Math.abs(b - a) <= spd ? b : a + Math.sign(b - a) * spd;
      n.fx = mv(n.fx, n.x); n.fy = mv(n.fy, n.y); n.walking = Math.abs(n.fx - n.x) + Math.abs(n.fy - n.y) > 0.03;
      if (n.goal || n.walking) stepNpc(n, t);
    });
    if (!S.active) { if (bar.style.display !== 'none') { bar.style.display = 'none'; btn.style.display = 'none'; } const ex = $b('simExit'); if (ex && ex.style.display !== 'none') ex.style.display = 'none'; }
    if (!S.active) {
      if (S.shakeAmp) { S.shakeAmp = 0; gameEl.style.transform = ''; }
      surpriseCheck(t);
    } else tickSim(t, dt);
    requestAnimationFrame(loop);
  }
  function surpriseCheck(t) {
    if (cur === 'sismos' && !isProf()) {
      if (!S.inSince) { S.inSince = t; S.surpriseAt = t + (25 + Math.random() * 35) * 1000; S.surpriseDone = false; refreshCfg(); S.cfgAt = t; }
      if (t - S.cfgAt > 60000) { S.cfgAt = t; refreshCfg(); }
      if (!S.surpriseDone && S.cfg && S.cfg.activeNow && t > S.surpriseAt && !talking && !uiLock && !locked && !p.moving && !(window.INCENDIO && INCENDIO.activo())) {
        S.surpriseDone = true; startSismo({ surprise: true });
      }
    } else S.inSince = 0;
  }
  function tickSim(t, dt) {
    switch (S.phase) {
      case 'prep': if (t >= S.t) startQuake(); break;
      case 'quake': {
        const el = t - S.quakeStart, peak = RM ? 1.6 : 5;
        S.shakeAmp = el >= S.quakeDur ? 0 : peak * Math.min(1, el / 1200, (S.quakeDur - el) / 2500) * (0.75 + Math.random() * 0.25);
        if (t >= S.quakeEnd) endQuake();
        break;
      }
      case 'wait':
        if (S.holding) {
          S.waitLeft -= dt * 1000;
          $b('simTxt').textContent = 'Quédate protegido… ' + Math.max(0, Math.ceil(S.waitLeft / 1000)) + ' s ⏳';
          if (S.waitLeft <= 0) onHoldDone();
        } else $b('simTxt').textContent = 'Vuelve a protegerte: mantén apretado 🛡️';
        break;
      case 'standup': if (t >= S.t) startFila(); break;
      case 'retry': if (t >= S.t) startQuake(); break;
      case 'fila':
        if (!p.moving && p.x === ROOM_SLOTS.P[0] && p.y === ROOM_SLOTS.P[1] && T1.done && KIDS.every(k => k.done)) startMarch();
        else if (t - S.fila0 > 25000) NPCS.filter(n => n.goal).forEach(n => { n.x = n.goal.x; n.y = n.goal.y; n.fx = n.x; n.fy = n.y; });
        break;
      case 'march':
        if (t >= S.marchAt) { S.marchAt = t + 700; marchStep(); }
        break;
      case 'patioWalk': {
        const far = !!T1.goal && Math.abs(p.x - T1.x) + Math.abs(p.y - T1.y) > 6;
        if (far && !S.playerFar) flash('¡Te esperamos! Camina hacia la fila 😊', 2500);
        S.playerFar = far;
        if (T1.goal && p.x > T1.x && t - S.lastOvertake > 3500) {
          S.lastOvertake = t; S.errors++;
          flash('¡Camina detrás del profesor! Si corres o te adelantas, la fila se desordena y alguien puede caerse.', 5000);
        }
        if (!p.moving && p.x === ZONE_SLOTS.P[0] && p.y === ZONE_SLOTS.P[1] && T1.done && KIDS.every(k => k.done)) { S.stages.add('evacuar'); startLista(); }
        break;
      }
      case 'lista': listaTick(t); break;
      default: break;
    }
    applyBarPos();
    // temblor de la pantalla del juego
    if (S.shakeAmp > 0.05) {
      const a = S.shakeAmp;
      gameEl.style.transform = `translate(${((Math.random() - .5) * a * 1.4).toFixed(1)}px,${((Math.random() - .5) * a * 1.4).toFixed(1)}px)` + (RM ? '' : ` rotate(${((Math.random() - .5) * a * 0.12).toFixed(2)}deg)`);
    } else if (gameEl.style.transform) gameEl.style.transform = '';
  }
  requestAnimationFrame(loop);

  // =====================================================================
  //  DIBUJO (ganchos que llama index.html)
  // =====================================================================
  function drawCrouch(sx, sy, body, hair) {     // persona agachada bajo el escritorio de (sx, sy-1), con las manos sobre la cabeza
    const X = sx * T, Y = sy * T - 10;
    rect(X + 8, Y + 22, 16, 3, 'rgba(0,0,0,.25)');
    rect(X + 9, Y + 20, 6, 8, '#222'); rect(X + 17, Y + 20, 6, 8, '#222');
    rect(X + 8, Y + 10, 16, 12, body);
    rect(X + 10, Y + 3, 12, 10, '#f5cba7'); rect(X + 9, Y + 1, 14, 5, hair);
    rect(X + 6, Y + 2, 5, 11, body); rect(X + 21, Y + 2, 5, 11, body);            // brazos cubriendo la cabeza
    const DX = sx * T, DY = (sy - 1) * T;                                         // vuelve a dibujar el escritorio por delante
    rect(DX + 2, DY + 6, T - 4, T - 10, '#8b5a2b'); rect(DX + 2, DY + 6, T - 4, 6, '#b57b3f');
    rect(DX + 4, DY + T - 6, 4, 6, '#5c3a1a'); rect(DX + T - 8, DY + T - 6, 4, 6, '#5c3a1a');
    rect(DX + 6, DY + T - 6, 2, 8, '#f5cba7');                                    // mano afirmada de la pata
  }
  function arrow(tx, ty) {
    const X = tx * T + T / 2, Y = ty * T - 4 + Math.sin(frame / 6) * 4;
    ctx.save(); ctx.fillStyle = '#ffd43b'; ctx.strokeStyle = '#7a4a00'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X - 10, Y - 14); ctx.lineTo(X - 4, Y - 14); ctx.lineTo(X - 4, Y - 28);
    ctx.lineTo(X + 4, Y - 28); ctx.lineTo(X + 4, Y - 14); ctx.lineTo(X + 10, Y - 14); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  function glow(tx, ty) {
    ctx.save(); ctx.strokeStyle = 'rgba(255,212,59,' + (0.55 + 0.4 * Math.sin(frame / 8)).toFixed(2) + ')'; ctx.lineWidth = 3; ctx.setLineDash([6, 4]);
    ctx.strokeRect(tx * T + 2, ty * T + 2, T - 4, T - 4); ctx.restore();
  }
  function bubble(px, py, text) {
    ctx.save(); ctx.font = 'bold 9px Courier New'; ctx.textAlign = 'center';
    const w = Math.min(190, ctx.measureText(text).width + 12), x = px + T / 2 - w / 2, y = py - 20;
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#333'; ctx.lineWidth = 2; ctx.fillRect(x, y, w, 15); ctx.strokeRect(x, y, w, 15);
    ctx.fillStyle = '#111'; ctx.fillText(text, px + T / 2, y + 11); ctx.restore();
  }

  window.SISMOS = {
    _S: S,                                            // (solo para pruebas)
    // utilidades y personajes para el simulacro de incendio (incendio.js)
    _api: { S, T1, T2, KIDS, NPCS, place, walk, sayNpc, bubble, arrow, glow, ZONE, ZONE_SLOTS, postAttempt, openPanel, closePanel, resetNpcs },
    drawMap() {
      if (cur === 'piso3') {
        ctx.fillStyle = '#fff'; ctx.font = 'bold 8px Courier New'; ctx.textAlign = 'center';
        ctx.fillText('SALA DE SISMOS', 11 * T + 16, 10 * T + 19); ctx.textAlign = 'left';
        ctx.save(); ctx.strokeStyle = 'rgba(120,230,200,' + (0.5 + 0.4 * Math.sin(frame / 12)).toFixed(2) + ')'; ctx.lineWidth = 3;
        ctx.strokeRect(11 * T + 1.5, 9 * T + 1.5, T - 3, T - 3); ctx.restore();
        return;
      }
      if (cur === 'patio' && S.active && ['patioWalk', 'lista', 'done'].includes(S.phase)) {
        const X = ZONE.x1 * T, Y = ZONE.y1 * T, W = (ZONE.x2 - ZONE.x1 + 1) * T, H = (ZONE.y2 - ZONE.y1 + 1) * T;
        ctx.fillStyle = 'rgba(46,204,113,.35)'; ctx.fillRect(X, Y, W, H);
        ctx.strokeStyle = '#1e8449'; ctx.lineWidth = 3; ctx.setLineDash([8, 5]); ctx.strokeRect(X + 1.5, Y + 1.5, W - 3, H - 3); ctx.setLineDash([]);
        ctx.fillStyle = '#fff'; ctx.font = 'bold 9px Courier New'; ctx.textAlign = 'center';
        ctx.fillText('ZONA DE SEGURIDAD', X + W / 2, T * 0.65); ctx.textAlign = 'left';
        return;
      }
      if (cur !== 'sismos') return;
      ctx.fillStyle = '#fff'; ctx.font = 'bold 9px Courier New'; ctx.textAlign = 'center';
      ctx.fillText('SISMOS · ESCALAS · CHILE', 11 * T + 16, T * 0.62);
      ctx.fillText('SALIDA', 10 * T + 16, 10 * T + 20); ctx.textAlign = 'left';
      // sismógrafo en la pared (se agita cuando tiembla)
      rect(5 * T + 2, 5, 2 * T - 4, 22, '#fffdf5'); rect(5 * T + 2, 5, 2 * T - 4, 2, '#999');
      ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 1.5; ctx.beginPath();
      for (let i = 0; i <= 28; i++) {
        const x = 5 * T + 4 + i * 2, a = 1.2 + S.shakeAmp * 1.8;
        const y = 17 + Math.sin(i * 1.7 + frame * 0.1) * a * (0.5 + 0.5 * Math.sin(i * 0.4));
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      // cartel verde de zona de seguridad
      rect(17 * T + 4, 6, 24, 20, '#27ae60'); rect(17 * T + 6, 8, 20, 16, '#2ecc71');
      ctx.fillStyle = '#fff'; ctx.font = 'bold 9px Courier New'; ctx.fillText('ZS ➜', 17 * T + 7, 20);
      // escritorio del profesor con computador
      for (let x = 0; x < ROWS[1].length; x++) {
        if (ROWS[1][x] !== 'x') continue;
        const X = x * T, Y = T;
        rect(X, Y + 12, T, T - 12, '#a9743c'); rect(X, Y + 10, T, 4, '#8b5a2b'); rect(X + 3, Y + T - 4, 4, 4, '#5c3a1a'); rect(X + T - 7, Y + T - 4, 4, 4, '#5c3a1a');
        if (x === 11) {
          rect(X + 5, Y - 1, 22, 13, '#222'); rect(X + 7, Y + 1, 18, 9, '#2fb5a6'); rect(X + 9, Y + 3, 9, 1, '#fff'); rect(X + 9, Y + 6, 12, 1, '#d6f5f0');
          rect(X + 13, Y + 12, 6, 2, '#555');
        }
      }
      // marcas de la fila en el piso
      if (S.active && ['fila', 'march'].includes(S.phase)) {
        ctx.save(); ctx.fillStyle = 'rgba(255,212,59,.45)';
        Object.values(ROOM_SLOTS).forEach(([sx, sy]) => { ctx.beginPath(); ctx.arc(sx * T + 16, sy * T + 26, 9, 0, Math.PI * 2); ctx.fill(); });
        ctx.restore();
      }
    },
    shake() {
      if (S.shakeAmp > 0.05) ctx.translate((Math.random() - .5) * S.shakeAmp * 2, (Math.random() - .5) * S.shakeAmp * 2);
    },
    drawPlayer() {   // 🧍 pj(): mismo tamaño que el resto de los personajes (personajes_escala.js)
      if (!S.active) return false;
      if (S.holding && S.desk) { pj(p.x * T, p.y * T, () => drawCrouch(p.x, p.y, '#e74c3c', '#3b2412')); return true; }
      return false;
    },
    drawNpc(n) {
      if (!n._sis) return false;
      if (n.gone) return true;
      const X = n.fx * T, Y = n.fy * T;
      if (n.hide && n.desk) { pj(n.x * T, n.y * T, () => drawCrouch(n.x, n.y, n.body, n.hair)); return true; }
      pj(X, Y, () => {
        drawPerson(X, Y, n.body, n.hair, n.dir || 'down', n.walking);
        if (n.vest) { rect(X + 8, Y + 12, 16, 11, '#f39c12'); rect(X + 8, Y + 16, 16, 2, '#fff3b0'); rect(X + 15, Y + 12, 2, 11, '#fff3b0'); }
      });
      return true;
    },
    drawTop() {
      // globos de diálogo
      const t = now();
      for (const n of MAPS[cur].npcs || []) if (n._sis && n.say && t < n.sayUntil && !n.gone) bubble(n.fx * T, n.fy * T, n.say);
      if (S.active && S.playerSay && t < S.playerSayUntil) bubble(p.px, p.py, S.playerSay);
      if (!S.active || !S.target) return;
      if (S.target.kind === 'desk' && S.desk && cur === 'sismos') { arrow(S.desk.x, S.desk.y); glow(S.desk.x, S.desk.y + 1); }
      else if (S.target.kind === 'slot') {
        const ok = (cur === 'sismos' && ['fila', 'march'].includes(S.phase)) || (cur === 'patio' && S.phase === 'patioWalk');
        if (ok) { arrow(S.target.x, S.target.y); if (S.phase !== 'march') glow(S.target.x, S.target.y); }
      }
    },
    onAction() {
      if (S.active) return true;                       // durante un simulacro se usa el botón de la pantalla
      if (cur !== 'sismos') return false;
      const [dx, dy] = V[p.dir], fx = p.x + dx, fy = p.y + dy, row = MAP[fy];
      if (row && row[fx] === 'x') { openComputer(); return true; }
      if (T1.x === fx && T1.y === fy) { T1.dir = OPP[p.dir]; openMenu(); return true; }
      return false;                                    // Carolina y los estudiantes usan el diálogo normal
    },
    onArrive() {
      if (!S.active) return;
      if (S.phase === 'march' && cur === 'sismos' && p.x === 11 && p.y === 10) { goPatio(); return; }
      if (S.btnDown && ['quake', 'wait'].includes(S.phase) && atStand()) holdStart();   // si ya tenía apretado el botón al llegar
    },
    blockWarp() {
      if (!S.active) return false;
      if (S.phase !== 'transit') toast('Termina el simulacro primero (o usa ✖ Salir) 💛');
      return true;
    }
  };

  // ---- controles de mantener / presente ----
  function press() { if (S.phase === 'lista') presentPress(); else holdStart(); }
  btn.addEventListener('pointerdown', e => { e.preventDefault(); try { btn.setPointerCapture(e.pointerId); } catch (x) { /* ok */ } press(); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => btn.addEventListener(ev, () => { if (S.phase !== 'lista') holdEnd(); }));
  addEventListener('keydown', e => { if (e.key === ' ' && !e.repeat && S.active && !uiLock && !talking) { if (S.phase === 'lista') presentPress(); else holdStart(); } });
  addEventListener('keyup', e => { if (e.key === ' ') holdEnd(); });
  addEventListener('blur', holdEnd);
  const act = document.getElementById('act');                      // el botón A del celular también sirve para mantener
  if (act) {
    act.addEventListener('pointerdown', () => { if (S.active && !uiLock && !talking) press(); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => act.addEventListener(ev, () => { if (S.phase !== 'lista') holdEnd(); }));
  }

  // =====================================================================
  //  SERVIDOR
  // =====================================================================
  async function postAttempt(body) {
    if (isProf()) return { message: 'Modo profesora: los resultados no se guardan.', reward: 0 };
    try {
      let userId = localStorage.getItem('rpgUserId');
      if (!userId) { await loadHud(); userId = localStorage.getItem('rpgUserId'); }
      const r = await fetch('/api/sismos/attempt', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId, ...body }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || 'Error de conexión');
      if (d.player) { me = d.player; drawHud(); }
      return d;
    } catch (e) { return { message: '⚠️ No pude guardar tu resultado: ' + e.message, reward: 0 }; }
  }
  const tHeaders = () => ({ 'Content-Type': 'application/json', 'x-teacher-token': sessionStorage.getItem('teacherToken') || '' });

  // =====================================================================
  //  PANELES: menú, escenarios, computador, panel docente
  // =====================================================================
  async function openMenu() {
    const sims = [
      ['sismo', '🌎 Simulacro de sismo', 'Protegerte, esperar, formar la fila, evacuar y pasar lista', 3],
      ['herido', '🤕 Compañero herido', 'Qué hacer (y qué no) cuando alguien se lastima', 1],
      ['incendio', '🔥 Incendio', '¡El colegio se incendia! Escapa agachado bajo el humo, sin ascensor, sin devolverte y lejos del fuego', 1],
      ['apoyo', '🤝 Ayudar a un compañero', 'Apoyar a quien está asustado o necesita más tiempo', 1]
    ];
    let paid = {};
    if (!isProf()) {
      try {
        const id = localStorage.getItem('rpgUserId') || '';
        const d = await (await fetch('/api/sismos/status?userId=' + encodeURIComponent(id))).json();
        Object.keys(d.sims || {}).forEach(k => { paid[k] = d.sims[k]; });
      } catch (e) { /* sin estado: se muestra igual */ }
    }
    openPanel('🦺 Simulacros de seguridad', `
      <div class="sisCard">¡Hola! Soy el profe Andrés. 🦺 Practicar nos ayuda a mantener la calma y a cuidarnos. ⏱️ Las 📝 de cada simulacro se renuevan cada 5 minutos. Elige un simulacro:</div>
      ${sims.map(([k, t, d, r]) => {
        const pd = paid[k], full = pd && pd.paid >= pd.max;
        const min = Math.max(1, Math.ceil(((pd && pd.renewIn) || 0) / 60));
        return `<button class="sisBtn" data-k="${k}">${t}<small>${d} · ${full ? '✔ ya ganaste tus 📝 · se renuevan en ' + min + ' min' : 'gana hasta ' + r + ' 📝 cada 5 minutos'}</small></button>`;
      }).join('')}
      ${window.LOGROS && LOGROS.JUEGOS.sismos_mochila ? '<button class="sisBtn" data-k="mochila">🎒 Mochila de emergencia<small>Arma la mochila con lo que de verdad sirve en una emergencia · gana 1 📝 (se renueva cada 30 min)</small></button>' : ''}
      ${window.LOGROS ? '<button class="sisBtn alt" data-k="logros">🏅 Mis misiones de la sala y la medalla RESCATISTA ⛑️</button>' : ''}
      ${isProf() ? '<button class="sisBtn alt" data-k="docente">👩‍🏫 Panel docente · sismo sorpresa y resultados</button>' : ''}
      <div class="sisCard" style="font-size:.8em">Siempre sigue las indicaciones de tus profesores y del plan de seguridad del colegio (PISE). Esto es una práctica: nadie corre peligro.</div>`);
    $b('sisBody').querySelectorAll('[data-k]').forEach(b => {
      b.onclick = () => {
        const k = b.dataset.k;
        if (k === 'sismo') startSismo(); else if (k === 'docente') openTeacher();
        else if (k === 'incendio' && window.INCENDIO) INCENDIO.start();              // actuación en el mapa (incendio.js)
        else if (k === 'mochila') { closePanel(); LOGROS.JUEGOS.sismos_mochila.abrir(); }            // minijuego (minijuegos.js)
        else if (k === 'logros') { closePanel(); LOGROS.abrirSector('sismos', 'Las 5 misiones de emergencia se hacen aquí, conmigo: 4 simulacros y la mochila de emergencia. 🦺'); }
        else runScenario(k);
      };
    });
  }

  function runScenario(key) {
    const sc = SCEN[key], t0 = now(); let i = 0, errs = 0; const times = [];
    const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
    function intro() {
      openPanel(sc.title, `<div class="sisCard"><div class="sisScene">${sc.icon}</div>${esc(sc.intro)}</div><button class="sisBtn" id="sisGo">▶ ¡Empezar!</button>`);
      $b('sisGo').onclick = step;
    }
    function step() {
      const s = sc.steps[i]; let first = true, stepT = now();
      openPanel(sc.title, `
        <div class="sisDots">${sc.steps.map((_, j) => `<span class="${j <= i ? 'on' : ''}"></span>`).join('')}</div>
        <div class="sisScene">${s.scene}</div>
        <div class="sisCard"><b>${esc(s.q)}</b></div>
        <div id="sisOpts"></div>
        <div class="sisFb" id="sisFb">Elige la mejor opción 💛</div>
        <button class="sisBtn alt" id="sisNext" style="display:none">${i + 1 < sc.steps.length ? 'Seguir ▶' : 'Terminar ✔'}</button>`);
      shuffle(s.opts).forEach(o => {
        const b = document.createElement('button'); b.className = 'sisBtn opt'; b.textContent = o.t;
        b.onclick = () => {
          if (first) { times.push(now() - stepT); first = false; }
          if (o.ok) {
            b.className = 'sisBtn good'; $b('sisFb').textContent = '✅ ' + o.why; $b('sisNext').style.display = 'block';
            $b('sisOpts').querySelectorAll('button').forEach(x => { x.disabled = true; });
          } else { errs++; b.className = 'sisBtn soft'; b.disabled = true; $b('sisFb').textContent = '💛 ' + o.why + ' Prueba con otra opción.'; }
        };
        $b('sisOpts').appendChild(b);
      });
      $b('sisNext').onclick = () => { if (++i < sc.steps.length) step(); else done(); };
    }
    async function done() {
      openPanel(sc.title, '<div class="sisCard">Guardando tu resultado…</div>');
      const avg = times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : null;
      const res = await postAttempt({ sim: key, completed: true, errors: errs, reactionMs: avg, totalMs: Math.round(now() - t0) });
      openPanel(sc.title, `
        <div class="sisCard"><div class="sisScene">🎉</div>${esc(sc.end)}</div>
        <div class="sisCard">${errs ? `💡 Respuestas por repasar: <b>${errs}</b>. ¡Repetir te ayuda!` : '💯 ¡Todo bien a la primera!'}<br>${esc(res.message || '')}</div>
        <button class="sisBtn" id="sisOk">✔ Listo</button>`);
      $b('sisOk').onclick = closePanel;
    }
    intro();
  }

  function openComputer() {
    openPanel('💻 Computador · Sismos y escalas', `
      <div class="sisCard"><b>Magnitud (Mw): la energía del sismo</b>
        <table class="sisT"><tr><th>Magnitud</th><th>¿Qué suele pasar?</th></tr>
          <tr><td>menos de 3</td><td>Casi no se siente; lo detectan los instrumentos.</td></tr>
          <tr><td>3 a 3,9</td><td>Se siente poco, como si pasara un camión.</td></tr>
          <tr><td>4 a 4,9</td><td>Se mueven objetos; casi nunca hay daños.</td></tr>
          <tr><td>5 a 5,9</td><td>Puede dañar construcciones débiles.</td></tr>
          <tr><td>6 a 6,9</td><td>Daños cerca del epicentro.</td></tr>
          <tr><td>7 a 7,9</td><td>Sismo mayor: daños graves.</td></tr>
          <tr><td>8 o más</td><td>Gran terremoto: daños en zonas muy grandes.</td></tr></table>
        <small>Cada punto más de magnitud libera unas 32 veces más energía. La antigua escala de Richter fue reemplazada por la magnitud de momento (Mw).</small></div>
      <div class="sisCard"><b>Intensidad (Mercalli, I a XII): lo que se siente</b><br>
        I: casi nadie lo siente · V: lo siente casi todo el mundo y se caen objetos · VII: daños en construcciones mal hechas · IX a XII: daños muy graves.</div>
      <div class="sisCard"><b>🇨🇱 Chile, país sísmico</b><br>
        La placa de Nazca se mete bajo la placa Sudamericana (unos 6 a 7 cm por año), en el Cinturón de Fuego del Pacífico.<br>
        • Valdivia 1960: magnitud 9,5 (el mayor registrado en el mundo) · Maule 2010: 8,8 · Illapel 2015: cerca de 8,3.</div>
      <div class="sisCard"><b>🛡️ Cuando tiembla</b><br>1) Protégete: agáchate, cúbrete la cabeza y afírmate. 2) Espera a que pare y sigue las indicaciones. 3) Forma la fila y evacúa caminando. 4) En la zona de seguridad, responde «presente».<br>
        📞 Los adultos llaman: 131 ambulancia · 132 bomberos · 133 Carabineros.</div>
      <button class="sisBtn gray" id="sisOk">✖ Cerrar</button>`);
    $b('sisOk').onclick = closePanel;
  }

  async function openTeacher() {
    openPanel('👩‍🏫 Panel docente · Sismos', '<div class="sisCard">Cargando…</div>');
    let cfg = { surprise: false, from: '', to: '' }, stats = { rows: [] };
    try {
      cfg = await (await fetch('/api/sismos/config')).json();
      const r = await fetch('/api/sismos/stats', { headers: tHeaders() });
      if (r.status === 401) { closePanel(); chRol(); return; }
      stats = await r.json();
    } catch (e) { /* se muestra vacío */ }
    const sec = ms => ms == null ? '—' : (ms / 1000).toFixed(1) + ' s';
    const delta = (a, b, unit) => (a == null || b == null) ? '—' : ((b - a) > 0 ? '▲ +' : (b - a) < 0 ? '▼ ' : '= ') + (unit === 's' ? ((b - a) / 1000).toFixed(1) + ' s' : (b - a));
    openPanel('👩‍🏫 Panel docente · Sismos', `
      <div class="sisCard"><b>⚡ Sismo sorpresa</b><br>
        <small>Si está activado, a los estudiantes que están en la sala de sismos les comienza un temblor sin aviso. Recomendado solo en cursos que ya practicaron; apágalo en cursos pequeños.</small>
        <div class="sisRow"><label><input type="checkbox" id="tcSur" ${cfg.surprise ? 'checked' : ''}> Activado</label></div>
        <div class="sisRow"><span>Programar (opcional, hora de Chile):</span> entre <input type="time" id="tcFrom" value="${esc(cfg.from || '')}"> y <input type="time" id="tcTo" value="${esc(cfg.to || '')}"></div>
        <button class="sisBtn" id="tcSave">💾 Guardar</button><div id="tcMsg" style="min-height:18px"></div></div>
      <div class="sisCard"><b>📊 Resultados por estudiante</b> <small>(${stats.totalAttempts || 0} intentos)</small>
        <div style="overflow-x:auto"><table class="sisT"><tr><th>Estudiante</th><th>Simulacro</th><th>Int.</th><th>Compl.</th><th>Reacción prom.</th><th>Errores prom.</th><th>Mejora reacción (1.º→últ.)</th><th>Mejora errores</th></tr>
        ${(stats.rows || []).map(r => `<tr><td>${esc(r.player)}</td><td>${esc(r.simLabel)}</td><td>${r.attempts}</td><td>${r.completed}</td><td>${sec(r.avgReactionMs)}</td><td>${r.avgErrors}</td><td>${delta(r.firstReactionMs, r.lastReactionMs, 's')}</td><td>${delta(r.firstErrors, r.lastErrors)}</td></tr>`).join('') || '<tr><td colspan="8">Aún no hay intentos.</td></tr>'}
        </table></div>
        <small>▼ en reacción o errores = mejoró. Los datos sirven de evidencia para el PISE. El curso se identifica por el nombre del jugador.</small>
        <button class="sisBtn gray" id="tcCsv">⬇ Descargar CSV</button></div>`);
    $b('tcSave').onclick = async () => {
      try {
        const r = await fetch('/api/sismos/config', { method: 'POST', headers: tHeaders(), body: JSON.stringify({ surprise: $b('tcSur').checked, from: $b('tcFrom').value, to: $b('tcTo').value }) });
        const d = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(d.error || 'Error');
        $b('tcMsg').textContent = '✅ Guardado. ' + (d.surprise ? (d.activeNow ? 'Sorpresa activa ahora.' : 'Sorpresa programada: aún fuera del horario.') : 'Sorpresa desactivada.');
      } catch (e) { $b('tcMsg').textContent = '⚠️ ' + e.message; }
    };
    $b('tcCsv').onclick = () => {
      const q = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
      const head = ['Estudiante', 'Simulacro', 'Intentos', 'Completados', 'Reaccion_prom_ms', 'Errores_prom', 'Reaccion_primero_ms', 'Reaccion_ultimo_ms', 'Errores_primero', 'Errores_ultimo', 'Sorpresas'];
      const lines = [head.join(',')].concat((stats.rows || []).map(r => [r.player, r.simLabel, r.attempts, r.completed, r.avgReactionMs, r.avgErrors, r.firstReactionMs, r.lastReactionMs, r.firstErrors, r.lastErrors, r.surpriseCount].map(q).join(',')));
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv' })); a.download = 'simulacros_sismos.csv'; a.click();
    };
  }
})();
