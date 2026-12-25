// ===== MINIJUEGOS EN PANTALLA (se abren encima del mapa) =====
// Se carga después de misiones_sectores.js. Cada minijuego se registra en LOGROS.JUEGOS con el id de su misión (logros.js).
//  Patio:      patio_penal (tiro al arco) · patio_cuerda (saltar la cuerda) · patio_voley (árbitro de vóleibol)
//  Jardín:     jardin_plantar (plantar y regar) · jardin_nativos (memorice) · jardin_compost (atrapar) · jardin_agua (guardián del agua)
//  Baños:      banos_destrozos (cuidemos el baño) · banos_agua (sin juegos de agua) · banos_manos (lavado de manos)
//  Biblioteca: bib_ajedrez (jaque mate en 3)
//  Sismos:     sismos_mochila (mochila de emergencia)
// Controles: flechas / WASD y ESPACIO (computador) o los botones de la pantalla y tocar (celular y tablet).
(function () {
  'use strict';
  const L = window.LOGROS; if (!L) return;
  const escT = L.escT, snd = L.snd;
  const R = (a, b) => a + Math.random() * (b - a);
  const RI = (a, b) => Math.floor(R(a, b + 1));
  const mezclar = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

  function registrar(id, crear) {
    L.JUEGOS[id] = { tipo: 'pantalla', abrir: () => { const mk = () => Object.assign(crear(), { reiniciar: mk }); L.abrirMG(mk()); } };
  }
  // ----- utilidades de dibujo -----
  function emoji(g, e, x, y, size) { g.save(); g.font = (size || 24) + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, x, y); g.restore(); }
  function texto(g, t, x, y, o) {
    o = o || {}; g.save(); g.font = (o.bold === false ? '' : 'bold ') + (o.size || 14) + 'px "Courier New", monospace'; g.textAlign = o.align || 'center'; g.textBaseline = 'middle';
    if (o.sombra !== false) { g.fillStyle = 'rgba(0,0,0,.65)'; g.fillText(t, x + 2, y + 2); }
    g.fillStyle = o.color || '#fff'; g.fillText(t, x, y); g.restore();
  }
  function caja(g, x, y, w, h, c, borde) { g.fillStyle = borde || '#000'; g.fillRect(x - 2, y - 2, w + 4, h + 4); g.fillStyle = c; g.fillRect(x, y, w, h); }
  // dibuja al avatar del jugador (con sus skins) en otro canvas
  function avatar(g, x, y, dir, walk) {
    const old = ctx; ctx = g;
    try { drawPerson(x, y, '#e74c3c', '#3b2412', dir || 'down', !!walk, skinOf()); } catch (e) {} finally { ctx = old; }
  }
  function persona(g, x, y, body, hair, dir, walk) { const old = ctx; ctx = g; try { drawPerson(x, y, body, hair, dir || 'down', !!walk); } catch (e) {} finally { ctx = old; } }
  // pantalla de inicio con instrucciones (sobre el canvas)
  function portada(api, html, alEmpezar) {
    const capa = document.createElement('div'); capa.className = 'mgRes';
    capa.innerHTML = '<div>' + html + '<div class="bt"><button class="mgBtn go">▶ ¡Empezar!</button></div></div>';
    api.body.appendChild(capa);
    const b = capa.querySelector('button');
    const go = () => { capa.remove(); alEmpezar(); };
    b.onclick = go; setTimeout(() => b.focus(), 50);
    return go;
  }

  // =============================================================================================
  //  ⚽ TIRO AL ARCO · 5 penales, se necesitan 3 goles. La flecha sube y baja cada vez más rápido.
  // =============================================================================================
  registrar('patio_penal', () => {
    const W = 480, H = 320, ARCO = { x: 110, y: 40, w: 260, h: 110 }, MET = { x: 420, y: 30, h: 240 };
    // zonas del medidor (de arriba hacia abajo): fracción final y resultado
    const ZONAS = [[0.13, 'alto', '#e74c3c'], [0.38, 'gol', '#2ecc71'], [0.68, 'media', '#f1c40f'], [0.82, 'gol', '#2ecc71'], [1, 'cuerpo', '#e74c3c']];
    let api, fase = 'portada', tiro = 0, goles = 0, f = 0, dirF = 1, lado = 1, t = 0, res = '', bola = null, arq = { x: 240, dx: 0 };
    const vel = () => 0.55 + tiro * 0.32;       // vueltas del medidor por segundo: cada tiro más rápido
    const zonaDe = v => ZONAS.find(z => v <= z[0]);
    function nuevo() { fase = 'apuntar'; f = Math.random(); dirF = 1; lado = Math.random() < 0.5 ? -1 : 1; bola = { x: 240, y: 280, z: 0 }; arq = { x: 240, dx: 0 }; api.info('⚽ ' + goles + ' goles · tiro ' + (tiro + 1) + '/5'); api.msg('El ✖ marca la esquina. Aprieta ESPACIO (o A) cuando la flecha esté en lo VERDE.'); }
    function patear() {
      const z = zonaDe(f)[1];
      const tx = 240 + lado * (z === 'cuerpo' ? 25 : 105), ty = ARCO.y + 12 + f * (ARCO.h + 10);
      let r;
      if (z === 'alto') r = 'afuera';
      else if (z === 'gol') r = 'gol';
      else if (z === 'cuerpo') r = 'atajada';
      else r = Math.random() < 0.5 ? 'gol' : 'atajada';
      const tirada = r === 'atajada' ? lado : (Math.random() < 0.5 ? -lado : lado);   // el arquero se lanza
      bola = { x0: 240, y0: 280, x: 240, y: 280, tx, ty: z === 'alto' ? ARCO.y - 30 : ty, z: 0 };
      arq.dx = tirada * (r === 'atajada' ? 95 : 70);
      res = r; fase = 'vuela'; t = 0; snd('click');
    }
    return {
      titulo: '⚽ Tiro al arco', canvas: [W, H], pad: ['A'],
      juego: {
        iniciar(a) { api = a; portada(api, '<div class="big">⚽</div><h3>TIRO AL ARCO</h3><p>Tienes <b>5 penales</b>. Una flecha sube y baja por el medidor: aprieta <b>ESPACIO</b> (o el botón <b>A</b>) cuando esté en la zona <b style="color:#2ecc71">VERDE</b>.</p><p>En lo amarillo, el arquero puede atajar. En lo rojo: ¡afuera o al cuerpo del arquero!</p><p>Cada tiro la flecha va <b>más rápido</b>. Mete <b>3 goles</b> para cumplir la misión. 🎯</p>', nuevo); },
        tick(dt) {
          if (fase === 'apuntar') {
            f += dirF * vel() * dt * 2; if (f >= 1) { f = 1; dirF = -1; } if (f <= 0) { f = 0; dirF = 1; }
            arq.x = 240 + Math.sin(performance.now() / 400) * 14;
          } else if (fase === 'vuela') {
            t += dt; const k = Math.min(1, t / 0.55);
            bola.x = bola.x0 + (bola.tx - bola.x0) * k; bola.y = bola.y0 + (bola.ty - bola.y0) * k; bola.z = Math.sin(k * Math.PI) * 18;
            arq.x = 240 + arq.dx * Math.min(1, t / 0.4);
            if (k >= 1) {
              fase = 'res'; t = 0;
              if (res === 'gol') { goles++; snd('correct'); api.msg('¡GOOOL! ⚽🎉'); } else { snd('wrong'); api.msg(res === 'afuera' ? '¡Por arriba del travesaño! 😬' : '¡Atajó el arquero! 🧤'); }
              api.info('⚽ ' + goles + ' goles · tiro ' + (tiro + 1) + '/5');
            }
          } else if (fase === 'res') {
            t += dt;
            if (t > 1.3) {
              tiro++;
              if (goles >= 3 || tiro >= 5 || goles + (5 - tiro) < 3) {
                fase = 'fin';
                const gano = goles >= 3;
                api.fin({ gano, mision: 'patio_penal', puntaje: goles, emoji: gano ? '⚽🏆' : '🧤',
                  texto: gano ? 'Metiste ' + goles + ' goles. ¡Buena puntería y buen tiempo de reacción! Esto entrena tu coordinación ojo-mano.' : 'Metiste ' + goles + ' de 3 goles. ¡Mira la flecha con calma y vuelve a intentarlo!' });
              } else nuevo();
            }
          }
        },
        key(k, down) { if (down && k === 'A' && fase === 'apuntar') patear(); },
        tap() { if (fase === 'apuntar') patear(); },
        dibujar(g) {
          // pasto con franjas
          for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#3fa34d' : '#46b356'; g.fillRect(0, i * 40, W, 40); }
          g.strokeStyle = '#fff'; g.lineWidth = 3; g.strokeRect(70, 150, 340, 90); g.beginPath(); g.arc(240, 282, 3, 0, 7); g.fillStyle = '#fff'; g.fill();
          // arco con red
          g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(ARCO.x, ARCO.y, ARCO.w, ARCO.h);
          g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 1;
          for (let x = ARCO.x; x <= ARCO.x + ARCO.w; x += 13) { g.beginPath(); g.moveTo(x, ARCO.y); g.lineTo(x, ARCO.y + ARCO.h); g.stroke(); }
          for (let y = ARCO.y; y <= ARCO.y + ARCO.h; y += 13) { g.beginPath(); g.moveTo(ARCO.x, y); g.lineTo(ARCO.x + ARCO.w, y); g.stroke(); }
          g.fillStyle = '#fff'; g.fillRect(ARCO.x - 6, ARCO.y - 6, ARCO.w + 12, 6); g.fillRect(ARCO.x - 6, ARCO.y, 6, ARCO.h); g.fillRect(ARCO.x + ARCO.w, ARCO.y, 6, ARCO.h);
          // esquina objetivo
          if (fase === 'apuntar') texto(g, '✖', 240 + lado * 105, ARCO.y + 30 + Math.sin(performance.now() / 150) * 2, { size: 22, color: '#ffeb3b' });
          // arquero (más grande)
          g.save(); g.translate(arq.x - 32, ARCO.y + 40); g.scale(2, 2); persona(g, 0, 0, '#f1c40f', '#111', 'down', false); g.restore();
          g.fillStyle = '#2d3436'; g.fillRect(arq.x - 30, ARCO.y + 64, 8, 8); g.fillRect(arq.x + 22, ARCO.y + 64, 8, 8);   // guantes
          // pelota
          if (bola) { const r = 11 - (fase !== 'apuntar' ? (bola.y0 - bola.y) / 30 : 0); g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(bola.x, bola.y + 8, r, r / 3, 0, 0, 7); g.fill(); emoji(g, '⚽', bola.x, bola.y - bola.z, Math.max(14, r * 2.2)); }
          if (fase === 'apuntar') { g.save(); g.translate(240, 280); g.globalAlpha = 0.8; texto(g, '⬆', 0, -26, { size: 24, color: '#ffeb3b' }); g.restore(); }
          // medidor
          g.fillStyle = '#000'; g.fillRect(MET.x - 3, MET.y - 3, 26, MET.h + 6);
          let y0 = 0; ZONAS.forEach(z => { g.fillStyle = z[2]; g.fillRect(MET.x, MET.y + y0 * MET.h, 20, (z[0] - y0) * MET.h); y0 = z[0]; });
          const fy = MET.y + f * MET.h;
          g.fillStyle = '#fff'; g.beginPath(); g.moveTo(MET.x - 4, fy); g.lineTo(MET.x - 20, fy - 9); g.lineTo(MET.x - 20, fy + 9); g.closePath(); g.fill();
          g.strokeStyle = '#000'; g.lineWidth = 2; g.stroke();
          for (let i = 0; i < 5; i++) emoji(g, i < tiro ? '●' : '○', 20 + i * 22, 300, 16);
          texto(g, 'Goles: ' + goles, 40, 20, { align: 'left', size: 15 });
        }
      }
    };
  });

  // =============================================================================================
  //  🤸 SALTAR LA CUERDA · 1 minuto. Salta (ESPACIO / A) justo cuando la cuerda pasa por tus pies.
  // =============================================================================================
  registrar('patio_cuerda', () => {
    const W = 480, H = 320, PISO = 270, MANO = 165, META = 25;
    let api, fase = 'portada', tiempo = 60, fi = 0.35, z = 0, vz = 0, saltos = 0, racha = 0, mejorRacha = 0, pausa = 0, cuenta = 0, aviso = '', avisoT = 0;
    const periodo = () => Math.max(0.62, 1.25 - (60 - tiempo) * 0.011);
    function saltar() { if (fase !== 'juego' || z > 0 || pausa > 0) return; vz = 260; z = 0.1; }
    return {
      titulo: '🤸 Saltar la cuerda', canvas: [W, H], pad: ['A'],
      juego: {
        iniciar(a) { api = a; portada(api, '<div class="big">🤸</div><h3>SALTAR LA CUERDA</h3><p>Dos compañeros dan vuelta la cuerda. Aprieta <b>ESPACIO</b> (o <b>A</b>) para saltar <b>justo antes</b> de que la cuerda llegue a tus pies.</p><p>Tienes <b>1 minuto</b> y la cuerda irá cada vez más rápido. ¡Haz al menos <b>' + META + ' saltos</b>! Esto entrena tu coordinación y tu ritmo. 🎵</p>', () => { fase = 'cuenta'; cuenta = 3; }); },
        tick(dt) {
          if (fase === 'cuenta') { cuenta -= dt; if (cuenta <= 0) { fase = 'juego'; api.msg('¡Salta!'); } return; }
          if (fase !== 'juego') return;
          tiempo -= dt; if (avisoT > 0) avisoT -= dt;
          if (z > 0) { vz -= 900 * dt; z += vz * dt; if (z <= 0) { z = 0; vz = 0; } }
          if (pausa > 0) { pausa -= dt; }
          else {
            const antes = fi; fi += dt / periodo();
            if (fi >= 1) {                                                     // la cuerda pasa por los pies
              fi -= 1;
              if (z > 7) { saltos++; racha++; mejorRacha = Math.max(mejorRacha, racha); if (racha % 10 === 0) { aviso = '¡Racha de ' + racha + '! 🔥'; avisoT = 1; } snd('click'); }
              else { racha = 0; pausa = 1.1; aviso = '¡Tropezaste! 😵 Espera la cuerda…'; avisoT = 1.1; snd('wrong'); fi = 0.25; }
            }
            void antes;
          }
          api.info('🤸 ' + saltos + ' saltos · ⏱️ ' + fmt(Math.max(0, tiempo)));
          if (tiempo <= 0) {
            fase = 'fin';
            const gano = saltos >= META;
            api.fin({ gano, mision: 'patio_cuerda', puntaje: saltos, emoji: gano ? '🤸🏅' : '😅',
              texto: (gano ? '¡Saltaste ' + saltos + ' veces en un minuto!' : 'Hiciste ' + saltos + ' saltos (la meta es ' + META + ').') + ' Tu mejor racha: ' + mejorRacha + '. Saltar la cuerda mejora la coordinación, el equilibrio y el corazón. ❤️' });
          }
        },
        key(k, down) { if (down && k === 'A') saltar(); },
        tap() { saltar(); },
        dibujar(g) {
          g.fillStyle = '#87ceeb'; g.fillRect(0, 0, W, H);
          g.fillStyle = '#c9c9c9'; g.fillRect(0, 200, W, H - 200);
          g.fillStyle = '#b0b0b0'; for (let x = 0; x < W; x += 32) g.fillRect(x, 200, 1, H);
          g.fillStyle = '#5d4a8a'; g.fillRect(0, 150, W, 50); g.fillStyle = '#463770'; g.fillRect(0, 194, W, 6);
          // giradores
          g.save(); g.translate(40, 140); g.scale(2.2, 2.2); persona(g, 0, 0, '#e84393', '#3b2412', 'right', false); g.restore();
          g.save(); g.translate(370, 140); g.scale(2.2, 2.2); persona(g, 0, 0, '#0984e3', '#111', 'left', false); g.restore();
          const a = fi * Math.PI * 2, cy = MANO + 105 * Math.cos(a), atras = Math.cos(a) < 0;   // cuerda abajo (en los pies) cuando fi = 0
          const cuerda = () => { g.strokeStyle = '#c0392b'; g.lineWidth = 4; g.beginPath(); g.moveTo(92, MANO); g.quadraticCurveTo(240, cy * 2 - MANO, 388, MANO); g.stroke(); };
          if (atras) cuerda();
          g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(240, PISO + 2, 26 - z / 6, 6, 0, 0, 7); g.fill();
          g.save(); g.translate(240 - 35, PISO - 70 - z); g.scale(2.2, 2.2); avatar(g, 0, 0, 'down', false); g.restore();
          if (!atras) cuerda();
          texto(g, 'Saltos: ' + saltos, 16, 20, { align: 'left', size: 16 });
          texto(g, '⏱️ ' + fmt(Math.max(0, tiempo)), W - 16, 20, { align: 'right', size: 16 });
          if (fase === 'cuenta') texto(g, String(Math.ceil(cuenta)), 240, 110, { size: 64, color: '#ffeb3b' });
          if (avisoT > 0) texto(g, aviso, 240, 60, { size: 18, color: '#ffeb3b' });
        }
      }
    };
  });

  // =============================================================================================
  //  🏐 ÁRBITRO DE VÓLEIBOL · 8 jugadas; acierta 6 para cumplir la misión
  // =============================================================================================
  const VOLEY = [
    { e: '🏐 ⬇️ ▬', s: 'El balón cae justo SOBRE la línea de fondo del equipo rojo.', o: ['Balón dentro: punto para el equipo azul.', 'Balón fuera: punto para el equipo rojo.', 'Se repite la jugada.'], c: 0,
      x: 'Las líneas son parte de la cancha. Si el balón toca la línea, está DENTRO.' },
    { e: '🙋‍♂️🏐🏐', s: 'Un jugador azul golpea el balón dos veces seguidas (sin que sea un bloqueo).', o: ['Es válido si fue sin querer.', 'Falta por doble golpe: punto para el rival.', 'Se repite el saque.'], c: 1,
      x: 'Un mismo jugador no puede tocar el balón dos veces seguidas (doble golpe), salvo después de un bloqueo.' },
    { e: '1️⃣2️⃣3️⃣4️⃣', s: 'El equipo rojo toca el balón 4 veces antes de pasarlo al otro lado.', o: ['Está bien, mientras no se caiga.', 'Falta: el máximo son 3 toques por equipo.', 'Falta solo si lo tocó el mismo jugador.'], c: 1,
      x: 'Cada equipo tiene como máximo 3 toques para pasar el balón (el bloqueo no cuenta como toque).' },
    { e: '🖐️🕸️', s: 'Al rematar, un jugador toca la red con la mano.', o: ['Falta por tocar la red: punto para el rival.', 'No pasa nada si el remate fue bueno.', 'Se cambia el saque, pero sin punto.'], c: 0,
      x: 'Tocar la red durante la jugada es falta y el punto es para el equipo contrario.' },
    { e: '🦶▬🏐', s: 'El sacador pisa la línea de fondo justo cuando golpea el balón para sacar.', o: ['Es válido: solo importa dónde cae el balón.', 'Falta de saque: punto para el equipo rival.', 'Se repite el saque sin punto.'], c: 1,
      x: 'Al sacar, el jugador debe estar detrás de la línea de fondo, sin pisarla.' },
    { e: '🧱🏐 + 3', s: 'Un bloqueador toca el balón y luego sus compañeros lo tocan 3 veces más antes de pasarlo.', o: ['Falta: fueron 4 toques.', 'Válido: el toque del bloqueo no cuenta entre los 3 toques.', 'Se repite la jugada.'], c: 1,
      x: 'El toque de bloqueo NO cuenta como uno de los 3 toques del equipo.' },
    { e: '25 - 24', s: 'El set va 25 a 24. ¿Terminó el set?', o: ['Sí, el primero en llegar a 25 gana.', 'No: hay que ganar con 2 puntos de diferencia.', 'Sí, si el equipo que tiene 25 está sacando.'], c: 1,
      x: 'Un set se gana al llegar a 25 puntos con al menos 2 de diferencia (26-24, 27-25…). El 5.º set se juega a 15.' },
    { e: '🔄', s: 'El equipo azul recupera el saque después de ganar un punto. ¿Qué deben hacer antes de sacar?', o: ['Nada, saca el mismo de antes.', 'Rotar una posición en el sentido de las agujas del reloj.', 'Cambiar de lado de la cancha.'], c: 1,
      x: 'Cuando un equipo gana el derecho a sacar, sus jugadores rotan una posición en el sentido del reloj.' },
    { e: '👥 x ?', s: '¿Cuántos jugadores de cada equipo hay en la cancha durante un partido?', o: ['5', '6', '11'], c: 1,
      x: 'En vóleibol juegan 6 jugadores por equipo en la cancha.' },
    { e: '🏐➡️📍', s: 'El balón pasa al otro lado por FUERA de las antenas de la red.', o: ['Balón fuera: punto para el rival.', 'Es válido si cae dentro de la cancha.', 'Se repite la jugada.'], c: 0,
      x: 'El balón debe cruzar por el espacio entre las antenas. Si pasa por fuera o las toca, es balón fuera.' }
  ];
  registrar('patio_voley', () => {
    const preg = mezclar(VOLEY).slice(0, 8);
    let api, i = 0, bien = 0;
    function pinta() {
      if (i >= preg.length) {
        const gano = bien >= 6;
        api.body.innerHTML = '';
        api.fin({ gano, mision: 'patio_voley', puntaje: bien, emoji: gano ? '🏐🧑‍⚖️' : '📖',
          texto: 'Acertaste ' + bien + ' de ' + preg.length + ' jugadas. ' + (gano ? '¡Eres un gran árbitro y ya conoces las reglas del vóleibol!' : 'Necesitas 6 aciertos. ¡Repasa las reglas y vuelve a arbitrar!') });
        return;
      }
      const q = preg[i];
      api.info('🏐 ' + (i + 1) + '/' + preg.length + ' · ✅ ' + bien);
      api.body.innerHTML = '<div class="mgCard" style="text-align:center"><div style="font-size:42px;letter-spacing:4px">' + q.e + '</div>' +
        '<h4 style="margin-top:8px">🧑‍⚖️ Jugada ' + (i + 1) + '</h4><p style="font-size:15px">' + escT(q.s) + '</p></div>' +
        '<div style="display:grid;gap:8px">' + q.o.map((t, k) => '<button class="mgBtn" data-k="' + k + '" style="text-align:left">🚩 ' + escT(t) + '</button>').join('') + '</div><div id="vyX"></div>';
      api.body.querySelectorAll('[data-k]').forEach(b => {
        b.onclick = () => {
          const k = +b.dataset.k, ok = k === q.c;
          if (ok) bien++;
          snd(ok ? 'correct' : 'wrong');
          api.body.querySelectorAll('[data-k]').forEach(x => { x.disabled = true; if (+x.dataset.k === q.c) x.classList.add('go'); else if (x === b) x.classList.add('warn'); });
          document.getElementById('vyX').innerHTML = '<div class="mgCard" style="margin-top:8px;border-color:' + (ok ? '#2ecc71' : '#e74c3c') + '"><h4>' + (ok ? '✅ ¡Bien cobrado!' : '❌ Esa no era') + '</h4><p>📘 ' + escT(q.x) + '</p>' +
            '<button class="mgBtn go" id="vySig">Siguiente ▶</button></div>';
          const s = document.getElementById('vySig'); s.onclick = () => { i++; pinta(); }; s.focus();
        };
      });
    }
    return {
      titulo: '🏐 Árbitro de vóleibol',
      juego: {
        iniciar(a) {
          api = a;
          api.body.innerHTML = '<div class="mgCard"><h4>🧑‍⚖️ ¡Hoy tú eres el árbitro!</h4><p>En el vóleibol juegan 2 equipos de 6 jugadores separados por una red. El objetivo es que el balón toque el suelo de la cancha rival.</p>' +
            '<p>Te mostraré <b>8 jugadas</b>. En cada una, elige la decisión correcta. Necesitas <b>6 aciertos</b> para cumplir la misión. ¡Y aprenderás las reglas! 📘</p>' +
            '<button class="mgBtn go" id="vyGo">🚩 ¡A arbitrar!</button></div>';
          document.getElementById('vyGo').onclick = pinta;
        },
        key(k, down) { if (down && k === 'A') { const b = api.body.querySelector('#vySig, #vyGo'); if (b) b.click(); } }
      }
    };
  });

  // =============================================================================================
  //  🌱 PLANTAR Y REGAR · 3 plantas que necesitan agua y luz para crecer (máximo 10 días)
  // =============================================================================================
  registrar('jardin_plantar', () => {
    const DIAS = 10, ETAPAS = ['🟫', '🌰', '🌱', '🌿', '🌳', '🌷'];
    let api, dia = 1, plantas = [0, 1, 2].map(() => ({ etapa: 0, agua: 30, sol: false, regada: false, seca: 0, nota: '' }));
    const listo = () => plantas.every(pl => pl.etapa >= 5);
    function pinta() {
      api.info('📅 Día ' + dia + ' de ' + DIAS + ' · 🌷 ' + plantas.filter(pl => pl.etapa >= 5).length + '/3');
      let h = '<div class="mgCard"><p>🌞 Las plantas fabrican su alimento con <b>luz</b>, <b>agua</b> y aire (fotosíntesis). Riega cada maceta (una vez al día), elige si va al <b>sol</b> ☀️ o a la <b>sombra</b> ⛅ y pasa al día siguiente.</p>' +
        '<p>💧 Agua ideal: entre 30 y 80. Con muy poca se seca; con demasiada, las raíces se ahogan. Al sol el agua se evapora más rápido.</p></div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px">';
      plantas.forEach((pl, k) => {
        const col = pl.agua > 85 ? '#3498db' : pl.agua < 25 ? '#e67e22' : '#2ecc71';
        h += '<div class="mgCard" style="text-align:center;margin:0;background:' + (pl.sol ? '#3a3000' : '#14203a') + '"><div style="font-size:12px">Maceta ' + (k + 1) + ' · ' + (pl.sol ? '☀️ al sol' : '⛅ a la sombra') + '</div>' +
          '<div style="font-size:54px;line-height:1.2">' + ETAPAS[pl.etapa] + '</div><div style="font-size:12px">' + ['Tierra lista', 'Semilla', 'Brote', 'Tallo con hojas', 'Planta grande', '¡Floreció! 🌸'][pl.etapa] + '</div>' +
          '<div style="height:12px;background:#000;border:2px solid #555;margin:6px 0"><div style="height:100%;width:' + Math.min(100, pl.agua) + '%;background:' + col + '"></div></div><div style="font-size:12px">💧 Agua: ' + Math.round(pl.agua) + '</div>' +
          '<div style="display:flex;gap:4px;justify-content:center;flex-wrap:wrap;margin-top:6px">' +
          (pl.etapa === 0 ? '<button class="mgBtn go" data-a="plantar" data-k="' + k + '">🌰 Plantar</button>' : '') +
          '<button class="mgBtn" data-a="regar" data-k="' + k + '"' + (pl.regada || pl.etapa >= 5 ? ' disabled' : '') + '>💧 Regar</button>' +
          '<button class="mgBtn" data-a="sol" data-k="' + k + '"' + (pl.etapa >= 5 ? ' disabled' : '') + '>' + (pl.sol ? '⛅ A la sombra' : '☀️ Al sol') + '</button></div>' +
          (pl.nota ? '<div style="font-size:12px;margin-top:6px;color:#ffeaa7">' + escT(pl.nota) + '</div>' : '') + '</div>';
      });
      h += '</div><div style="text-align:center;margin-top:8px"><button class="mgBtn go" id="plDia">⏭ Pasar al día ' + (dia + 1) + '</button></div>';
      api.body.innerHTML = h;
      api.body.querySelectorAll('[data-a]').forEach(b => {
        b.onclick = () => {
          const pl = plantas[+b.dataset.k], a = b.dataset.a;
          if (a === 'plantar') { pl.etapa = 1; pl.nota = 'Sembraste la semilla. 🌰 Ahora necesita agua y luz.'; snd('pickup'); }
          if (a === 'regar') { pl.agua += 40; pl.regada = true; pl.nota = pl.agua > 100 ? '¡Uy! Demasiada agua: la tierra quedó encharcada. 🌊' : 'Regaste la maceta. 💧'; snd('click'); }
          if (a === 'sol') { pl.sol = !pl.sol; pl.nota = pl.sol ? 'Ahora recibe luz del sol. ☀️' : 'Ahora está a la sombra. ⛅'; snd('click'); }
          pinta();
        };
      });
      document.getElementById('plDia').onclick = pasarDia;
    }
    function pasarDia() {
      plantas.forEach(pl => {
        pl.regada = false;
        if (pl.etapa >= 5) { pl.nota = '¡Florecida! 🌸'; return; }
        pl.agua = Math.max(0, pl.agua - (pl.sol ? 30 : 15));
        if (pl.etapa === 0) { pl.nota = 'Todavía no plantas la semilla.'; return; }
        if (pl.agua > 100) { pl.etapa = Math.max(1, pl.etapa - 1); pl.agua = 85; pl.nota = 'Demasiada agua: las raíces no pudieron respirar y la planta retrocedió. 😟'; }
        else if (pl.agua <= 5) { pl.seca++; pl.etapa = Math.max(1, pl.etapa - 1); pl.nota = 'Se quedó sin agua y se marchitó un poco. 🥀 ¡Riégala!'; }
        else if (!pl.sol) { pl.nota = 'Sin luz no hay fotosíntesis: la planta no creció y está pálida. ⛅'; }
        else if (pl.agua < 20) { pl.nota = 'Tiene poca agua: casi no creció. 💧'; }
        else { pl.etapa++; pl.nota = pl.etapa >= 5 ? '¡Floreció! 🌷 Agua + luz = ¡vida!' : 'Con agua y luz, ¡creció! 🌱'; }
      });
      dia++;
      snd(listo() ? 'correct' : 'blip');
      if (listo()) {
        api.body.innerHTML = '';
        api.fin({ gano: true, mision: 'jardin_plantar', puntaje: dia - 1, menorEsMejor: true, emoji: '🌷🌷🌷',
          texto: '¡Tus 3 plantas florecieron en ' + (dia - 1) + ' días! Aprendiste que las plantas necesitan agua (sin exceso) y luz del sol para hacer fotosíntesis y crecer. 🌍' });
        return;
      }
      if (dia > DIAS) {
        api.body.innerHTML = '';
        api.fin({ gano: false, emoji: '🥀', texto: 'Pasaron ' + DIAS + ' días y no florecieron las 3 plantas. Recuerda: plantar, regar cada día (sin pasarte) y dejarlas al sol. ¡Inténtalo de nuevo!' });
        return;
      }
      pinta();
    }
    return { titulo: '🌱 Plantar y regar', juego: { iniciar(a) { api = a; pinta(); }, key(k, down) { if (down && k === 'A') { const b = document.getElementById('plDia'); if (b) b.click(); } } } };
  });

  // =============================================================================================
  //  🌲 MEMORICE DE ÁRBOLES NATIVOS DE CHILE · une cada árbol con su dato
  // =============================================================================================
  const NATIVOS = [
    ['Araucaria', '🌲', 'Sus semillas son los piñones. Es un árbol sagrado para el pueblo pehuenche.'],
    ['Alerce', '🌳', 'Puede vivir más de 3.000 años. Es Monumento Natural de Chile.'],
    ['Quillay', '✨', 'Su corteza hace espuma con agua: antes se usaba como jabón.'],
    ['Canelo', '🍃', 'Árbol sagrado del pueblo mapuche (foye), símbolo de paz.'],
    ['Boldo', '🍵', 'Con sus hojas se prepara una infusión muy conocida en Chile.'],
    ['Peumo', '🍒', 'Da pequeños frutos rojos y crece en la zona central de Chile.']
  ];
  registrar('jardin_nativos', () => {
    let api, cartas = mezclar(NATIVOS.flatMap((n, i) => [{ id: i, tipo: 'nombre' }, { id: i, tipo: 'dato' }])), abiertas = [], hechas = new Set(), jugadas = 0, cur = 0, bloq = false;
    function pinta() {
      api.info('🌲 ' + hechas.size + '/6 parejas · ' + jugadas + ' jugadas');
      api.body.innerHTML = '<div class="lgHd">Toca dos cartas: une cada árbol nativo con su dato. (Teclado: flechas y ESPACIO)</div>' +
        '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px">' + cartas.map((c, k) => {
          const vis = abiertas.includes(k) || hechas.has(c.id), n = NATIVOS[c.id];
          return '<button data-k="' + k + '" class="mgBtn' + (hechas.has(c.id) ? ' go' : '') + '" style="min-height:96px;font-size:' + (vis && c.tipo === 'dato' ? '11' : '14') + 'px;line-height:1.25;padding:4px;' + (k === cur ? 'outline:3px solid #9fe8ff;' : '') + '">' +
            (vis ? (c.tipo === 'nombre' ? '<div style="font-size:30px">' + n[1] + '</div>' + n[0] : escT(n[2])) : '<span style="font-size:30px">🌿</span>') + '</button>';
        }).join('') + '</div>';
      api.body.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => voltear(+b.dataset.k); });
    }
    function voltear(k) {
      if (bloq || abiertas.includes(k) || hechas.has(cartas[k].id)) return;
      cur = k; abiertas.push(k); snd('click');
      if (abiertas.length === 2) {
        jugadas++;
        const [a, b] = abiertas.map(i => cartas[i]);
        if (a.id === b.id && a.tipo !== b.tipo) {
          hechas.add(a.id); abiertas = []; snd('correct'); api.msg('✅ ' + NATIVOS[a.id][0] + ': ' + NATIVOS[a.id][2]);
          if (hechas.size === NATIVOS.length) { pinta(); setTimeout(() => api.fin({ gano: true, mision: 'jardin_nativos', puntaje: jugadas, menorEsMejor: true, emoji: '🌲🌳🍃',
            texto: '¡Encontraste las 6 parejas en ' + jugadas + ' jugadas! Los árboles nativos son parte de nuestra historia y dan hogar a muchas aves e insectos. ¡Cuidémoslos!' }), 600); return; }
        } else { bloq = true; setTimeout(() => { abiertas = []; bloq = false; pinta(); }, 1100); }
      }
      pinta();
    }
    return { titulo: '🌲 Memorice de árboles nativos', juego: {
      iniciar(a) { api = a; pinta(); },
      key(k, down) {
        if (!down) return;
        if (k === 'left') cur = (cur + 11) % 12; if (k === 'right') cur = (cur + 1) % 12; if (k === 'up') cur = (cur + 8) % 12; if (k === 'down') cur = (cur + 4) % 12;
        if (k === 'A') voltear(cur); else pinta();
      } } };
  });

  // =============================================================================================
  //  🍂 COMPOST EN ACCIÓN · atrapa lo orgánico con la compostera y esquiva lo demás (45 s)
  // =============================================================================================
  registrar('jardin_compost', () => {
    const W = 480, H = 320, META = 25;   // se gana al llegar a 25; si se acaba el tiempo antes, se pierde
    const BUENOS = [['🍌', 'cáscara de plátano'], ['🍎', 'resto de manzana'], ['🥕', 'cáscaras de zanahoria'], ['🍂', 'hojas secas'], ['🥚', 'cáscara de huevo'], ['🥬', 'hojas de lechuga'], ['☕', 'borra de café']];
    const MALOS = [['🥤', 'vaso plástico'], ['🔋', 'pila'], ['🥫', 'lata'], ['🧴', 'botella plástica'], ['🛍️', 'bolsa plástica']];
    let api, fase = 'portada', tiempo = 45, x = 240, izq = false, der = false, meta = null, cosas = [], sp = 0, pts = 0, malos = 0, fx = [];
    return {
      titulo: '🍂 Compost en acción', canvas: [W, H], pad: ['left', 'right'],
      juego: {
        iniciar(a) {
          api = a;
          api.canvas.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') { const r = api.canvas.getBoundingClientRect(); meta = (e.clientX - r.left) * W / r.width; } });
          portada(api, '<div class="big">🍂🐛</div><h3>COMPOST EN ACCIÓN</h3><p>El compost transforma restos de comida y hojas en <b>abono</b> para las plantas. 🌱</p><p>Mueve la compostera con las <b>flechas</b> (o tocando la pantalla) y atrapa lo <b>orgánico</b> 🍌🍂🥚. ¡Esquiva lo que NO va: plásticos, pilas y latas! 🥤🔋</p><p>Meta: llegar a <b>' + META + ' puntos</b> antes de que se acaben los 45 segundos. ¡Si no llegas, pierdes!</p>', () => { fase = 'juego'; });
        },
        tick(dt) {
          if (fase !== 'juego') return;
          tiempo -= dt; sp -= dt;
          const vel = 300;
          if (izq) x -= vel * dt; if (der) x += vel * dt;
          if (meta !== null) { const d = meta - x; x += Math.sign(d) * Math.min(Math.abs(d), vel * 1.4 * dt); }
          x = Math.max(40, Math.min(W - 40, x));
          const prog = (45 - tiempo) / 45;
          if (sp <= 0) {
            sp = 0.75 - prog * 0.35;
            const bueno = Math.random() < 0.68, d = bueno ? BUENOS[RI(0, BUENOS.length - 1)] : MALOS[RI(0, MALOS.length - 1)];
            cosas.push({ x: R(30, W - 30), y: -20, v: 95 + prog * 90 + R(0, 30), e: d[0], n: d[1], bueno });
          }
          cosas.forEach(c => { c.y += c.v * dt; });
          cosas = cosas.filter(c => {
            if (c.y > 262 && c.y < 300 && Math.abs(c.x - x) < 42) {
              if (c.bueno) { pts++; fx.push({ x: c.x, y: 250, t: 0, s: '+1', c: '#7dff9b' }); snd('pickup'); }
              else { pts = Math.max(0, pts - 1); malos++; fx.push({ x: c.x, y: 250, t: 0, s: '-1', c: '#ff7675' }); snd('wrong'); api.msg('❌ ' + c.n + ': ¡no va al compost! Va al reciclaje o a la basura.'); }
              return false;
            }
            return c.y < H + 20;
          });
          fx.forEach(f => { f.t += dt; }); fx = fx.filter(f => f.t < 0.8);
          api.info('🍂 ' + pts + ' puntos · ⏱️ ' + fmt(Math.max(0, tiempo)));
          if (pts >= META || tiempo <= 0) {                      // termina al llegar a 25 (gana) o al acabarse el tiempo (pierde)
            fase = 'fin';
            const gano = pts >= META, usado = Math.min(45, 45 - tiempo);
            api.fin({ gano, mision: 'jardin_compost', puntaje: Math.round(usado), menorEsMejor: true, emoji: gano ? '🐛🌱' : '🍂',
              titulo: gano ? '¡MISIÓN CUMPLIDA!' : '¡SE ACABÓ EL TIEMPO!',
              texto: (gano ? '¡Llenaste la compostera con ' + META + ' puntos en ' + fmt(usado) + '! ' : 'Alcanzaste ' + pts + ' de ' + META + ' puntos. ¡Vuelve a intentarlo! ') + 'En el compost van los restos de frutas y verduras, cáscaras de huevo, borra de café y hojas secas. Los plásticos, pilas y latas NO: contaminan la tierra.' });
          }
        },
        key(k, down) { if (k === 'left') izq = down; if (k === 'right') der = down; if (down && (k === 'left' || k === 'right')) meta = null; },
        tap(px) { meta = px; },
        dibujar(g) {
          g.fillStyle = '#a7e3a1'; g.fillRect(0, 0, W, H);
          g.fillStyle = '#6b4a2b'; g.fillRect(0, 296, W, 24);
          for (let i = 0; i < 12; i++) emoji(g, '🌼', 20 + i * 40, 306, 12);
          cosas.forEach(c => emoji(g, c.e, c.x, c.y, 26));
          // compostera
          caja(g, x - 38, 268, 76, 28, '#5d4037'); g.fillStyle = '#8d6e63'; g.fillRect(x - 38, 268, 76, 6);
          for (let i = 0; i < 4; i++) { g.fillStyle = '#4e342e'; g.fillRect(x - 32 + i * 18, 276, 10, 16); }
          texto(g, 'COMPOST', x, 288, { size: 9 });
          fx.forEach(f => texto(g, f.s, f.x, f.y - f.t * 40, { size: 18, color: f.c }));
          texto(g, 'Puntos: ' + pts + '/' + META, 12, 18, { align: 'left' }); texto(g, '⏱️ ' + fmt(Math.max(0, tiempo)), W - 12, 18, { align: 'right' });
        }
      }
    };
  });

  // =============================================================================================
  //  Juego de "golpear a tiempo" reutilizable: aparecen problemas en varios lugares y hay que tocarlos antes de que se llene su barra
  //  (Guardián del agua 💧 en el jardín · Cuidemos el baño 🚽)
  // =============================================================================================
  function golpear(cfg) {
    return () => {
      const W = cfg.W || 480, H = cfg.H || 320, cols = cfg.cols;
      let api, fase = 'portada', tiempo = cfg.duracion, sp = 0.6, cur = 0, ok = 0, mal = 0, fx = [];
      const spots = cfg.spots.map(s => Object.assign({ act: null, dano: 0 }, s));
      function golpe(k) {
        const s = spots[k]; if (fase !== 'juego' || !s) return;
        cur = k;
        if (s.act) { ok++; fx.push({ x: s.x, y: s.y - 30, t: 0, s: cfg.textoBien || '¡Bien!', c: '#7dff9b' }); s.act = null; snd('pickup'); }
        else snd('click');
      }
      return {
        titulo: cfg.titulo, canvas: [W, H], pad: ['left', 'up', 'down', 'right', 'A'],
        juego: {
          iniciar(a) { api = a; portada(api, cfg.portada, () => { fase = 'juego'; }); },
          tick(dt) {
            if (fase !== 'juego') return;
            tiempo -= dt; sp -= dt;
            const prog = 1 - tiempo / cfg.duracion;
            const activos = spots.filter(s => s.act).length;
            if (sp <= 0 && activos < (cfg.maxActivos || 3)) {
              sp = cfg.intervalo[0] - (cfg.intervalo[0] - cfg.intervalo[1]) * prog;
              const libres = spots.filter(s => !s.act); const s = libres[RI(0, libres.length - 1)];
              if (s) s.act = { t: 0, vida: cfg.vida[0] - (cfg.vida[0] - cfg.vida[1]) * prog, tipo: RI(0, (cfg.tipos || 1) - 1) };
            }
            spots.forEach(s => {
              if (!s.act) return;
              s.act.t += dt;
              if (s.act.t >= s.act.vida) { mal++; s.dano++; fx.push({ x: s.x, y: s.y - 30, t: 0, s: cfg.textoMal || '¡Ay!', c: '#ff7675' }); s.act = null; snd('wrong'); if (cfg.alFallar) api.msg(cfg.alFallar); }
            });
            fx.forEach(f => { f.t += dt; }); fx = fx.filter(f => f.t < 0.9);
            api.info(cfg.icono + ' ' + ok + ' · ' + cfg.iconoMal + ' ' + mal + (cfg.maxMal ? '/' + cfg.maxMal : '') + ' · ⏱️ ' + fmt(Math.max(0, tiempo)));
            const perdio = cfg.maxMal && mal >= cfg.maxMal;
            if (tiempo <= 0 || perdio) {
              fase = 'fin';
              const gano = !perdio && ok >= (cfg.meta || 0);
              api.fin(Object.assign({ gano, mision: cfg.mision, puntaje: ok }, cfg.final(gano, ok, mal)));
            }
          },
          key(k, down) {
            if (!down) return;
            if (k === 'A') return golpe(cur);
            const n = spots.length;
            if (k === 'left') cur = (cur + n - 1) % n; if (k === 'right') cur = (cur + 1) % n;
            if (k === 'up') cur = (cur + n - cols) % n; if (k === 'down') cur = (cur + cols) % n;
          },
          tap(px, py) { let mejor = -1, md = 1e9; spots.forEach((s, k) => { const d = Math.hypot(s.x - px, s.y - py); if (d < md) { md = d; mejor = k; } }); if (md < (cfg.radio || 60)) golpe(mejor); },
          dibujar(g) {
            cfg.fondo(g, spots);
            const t = performance.now() / 1000;
            spots.forEach((s, k) => {
              cfg.dibujarSpot(g, s, t);
              if (s.act) { const fr = s.act.t / s.act.vida; g.fillStyle = '#000'; g.fillRect(s.x - 26, s.y + 30, 52, 7); g.fillStyle = fr > 0.7 ? '#e74c3c' : fr > 0.4 ? '#f1c40f' : '#2ecc71'; g.fillRect(s.x - 25, s.y + 31, 50 * (1 - fr), 5); }
              if (k === cur && fase === 'juego') {                 // selector: marco grueso negro + amarillo que late y una flecha "TÚ"
                const pul = 2 + Math.sin(t * 8) * 2;
                g.save();
                g.lineWidth = 8; g.strokeStyle = '#000'; g.strokeRect(s.x - 42 - pul, s.y - 46 - pul, 84 + pul * 2, 92 + pul * 2);
                g.lineWidth = 4; g.strokeStyle = '#ffd400'; g.strokeRect(s.x - 42 - pul, s.y - 46 - pul, 84 + pul * 2, 92 + pul * 2);
                g.fillStyle = 'rgba(255,212,0,.18)'; g.fillRect(s.x - 42, s.y - 46, 84, 92);
                const ay = s.y - 58 - pul + Math.sin(t * 6) * 3;
                g.fillStyle = '#000'; g.beginPath(); g.moveTo(s.x - 12, ay - 12); g.lineTo(s.x + 12, ay - 12); g.lineTo(s.x, ay + 2); g.closePath(); g.fill();
                g.fillStyle = '#ffd400'; g.beginPath(); g.moveTo(s.x - 8, ay - 10); g.lineTo(s.x + 8, ay - 10); g.lineTo(s.x, ay - 1); g.closePath(); g.fill();
                g.restore();
              }
            });
            fx.forEach(f => texto(g, f.s, f.x, f.y - f.t * 30, { size: 16, color: f.c }));
            texto(g, '⏱️ ' + fmt(Math.max(0, tiempo)), W - 12, 16, { align: 'right' });
          }
        }
      };
    };
  }

  // 💧 GUARDIÁN DEL AGUA (jardín): llaves y mangueras que gotean
  registrar('jardin_agua', golpear({
    titulo: '💧 Guardián del agua', mision: 'jardin_agua', duracion: 40, meta: 15, cols: 3, intervalo: [1.1, 0.55], vida: [2.8, 1.7], maxActivos: 3, tipos: 2,
    icono: '🔧', iconoMal: '💦', textoBien: '¡Cerrada!', textoMal: '¡Se perdió agua!',
    spots: [0, 1, 2, 3, 4, 5, 6, 7, 8].map(k => ({ x: 95 + (k % 3) * 145, y: 62 + Math.floor(k / 3) * 98 })),
    portada: '<div class="big">💧🔧</div><h3>GUARDIÁN DEL AGUA</h3><p>El agua dulce es un recurso escaso: ¡no hay que desperdiciarla! Una llave que gotea puede perder decenas de litros al día.</p><p>Cuando una llave o manguera empiece a gotear, <b>tócala</b> (o muévete con las flechas y aprieta <b>A</b>) antes de que se acabe su barra.</p><p>Meta: cerrar <b>15</b> en 40 segundos.</p>',
    fondo(g) { g.fillStyle = '#8fd694'; g.fillRect(0, 0, 480, 320); g.fillStyle = '#84cc8a'; for (let i = 0; i < 480; i += 40) g.fillRect(i, 0, 20, 320); },
    dibujarSpot(g, s, t) {
      caja(g, s.x - 30, s.y - 30, 60, 58, '#b0bec5', '#455a64');
      emoji(g, s.act && s.act.tipo === 1 ? '🚿' : '🚰', s.x, s.y - 4, 30);
      if (s.act) for (let i = 0; i < 3; i++) { const dy = ((t * 2 + i / 3) % 1) * 26; emoji(g, '💧', s.x + 14, s.y + 4 + dy, 12); }
      else emoji(g, '✔', s.x + 20, s.y - 20, 12);
    },
    final: (gano, ok, mal) => ({ emoji: gano ? '💧🦸' : '💦', texto: 'Cerraste ' + ok + ' fugas y se escaparon ' + mal + '. ' + (gano ? '¡Eres un verdadero guardián del agua! ' : 'La meta era 15. ') + 'Consejos: cierra la llave al lavarte los dientes, riega temprano en la mañana o al atardecer y avisa si ves una fuga.' })
  }));

  // 🚽 CUIDEMOS EL BAÑO: detén a quienes rayan las puertas o tiran tierra
  registrar('banos_destrozos', golpear({
    titulo: '🚽 Cuidemos el baño', mision: 'banos_destrozos', duracion: 45, meta: 0, maxMal: 4, cols: 3, intervalo: [1.6, 0.8], vida: [3.0, 1.8], maxActivos: 3, tipos: 2,
    icono: '✋', iconoMal: '💥', textoBien: '¡Perdón! 🙏', textoMal: '¡Dañado!',
    spots: [0, 1, 2, 3, 4, 5].map(k => ({ x: 95 + (k % 3) * 145, y: k < 3 ? 95 : 235 })),
    portada: '<div class="big">🚪✋</div><h3>CUIDEMOS EL BAÑO</h3><p>Algunos estudiantes quieren <b>rayar las puertas</b> 🖊️ o <b>tirar tierra</b> 🌿 en el baño. ¡El baño es de todos!</p><p><b>Toca</b> al estudiante (o muévete con las flechas y aprieta <b>A</b>) antes de que se llene su barra para recordarle que hay que cuidarlo.</p><p>Si se dañan <b>4</b> lugares, pierdes. ¡Aguanta 45 segundos!</p>',
    alFallar: '¡Se dañó el baño! Rayar o ensuciar perjudica a todos y alguien tiene que limpiarlo.',
    fondo(g) {
      g.fillStyle = '#c7e4eb'; g.fillRect(0, 0, 480, 320); g.fillStyle = '#b8d9e2'; for (let i = 0; i < 480; i += 32) for (let j = 160; j < 320; j += 32) if ((i + j) % 64) g.fillRect(i, j, 32, 32);
      g.fillStyle = '#7fb3c2'; g.fillRect(0, 150, 480, 8);
    },
    dibujarSpot(g, s, t) {
      if (s.y < 150) {                                     // puerta de cubículo
        caja(g, s.x - 32, s.y - 40, 64, 84, '#4aa3df', '#1b4f8a'); g.fillStyle = '#ffd700'; g.fillRect(s.x + 20, s.y, 5, 5);
        for (let i = 0; i < s.dano; i++) { g.strokeStyle = ['#e74c3c', '#000', '#8e44ad'][i % 3]; g.lineWidth = 2; g.beginPath(); g.moveTo(s.x - 25, s.y - 30 + i * 14); g.quadraticCurveTo(s.x, s.y - 40 + i * 14, s.x + 15, s.y - 22 + i * 14); g.stroke(); }
      } else {                                             // macetero / lavamanos
        caja(g, s.x - 28, s.y - 6, 56, 30, '#8d5524', '#573213'); emoji(g, '🌿', s.x, s.y - 18, 30);
        for (let i = 0; i < s.dano; i++) { g.fillStyle = '#6b4a2b'; g.beginPath(); g.ellipse(s.x - 25 + i * 16, s.y + 34, 12, 5, 0, 0, 7); g.fill(); }
      }
      if (s.act) { const dx = Math.sin(t * 8) * 2; g.save(); g.translate(s.x - 22 + dx, s.y - 34); g.scale(1.4, 1.4); persona(g, 0, 0, ['#fdcb6e', '#6c5ce7', '#00b894'][(s.x + s.y) % 3], '#2d1b0e', 'down', true); g.restore(); emoji(g, s.y < 150 ? '🖊️' : '🤲', s.x + 26, s.y - 6, 20); }
    },
    final: (gano, ok, mal) => ({ emoji: gano ? '🚪✨' : '💥', texto: gano ? '¡Detuviste ' + ok + ' destrozos! Gracias a ti el baño sigue limpio y bonito para todos. Cuidar los espacios comunes es una forma de respeto.' : 'Se dañaron ' + mal + ' lugares del baño. Cuando alguien raya o ensucia, todos pierden. ¡Vuelve a intentarlo!' })
  }));

  // =============================================================================================
  //  🚰 SIN JUEGOS DE AGUA · corre a los lavamanos y detén los juegos antes de que se inunde el baño (45 s)
  // =============================================================================================
  registrar('banos_agua', () => {
    const W = 480, H = 300, SINKS = [60, 150, 240, 330, 420];
    let api, fase = 'portada', tiempo = 45, x = 240, izq = false, der = false, meta = null, dir = 'down', mov = false, agua = 0, sp = 1.5, chicos = [], ok = 0, fx = [];
    function detener() {
      if (fase !== 'juego') return;
      const c = chicos.find(c => Math.abs(SINKS[c.s] - x) < 34);
      if (c) { chicos = chicos.filter(z => z !== c); ok++; fx.push({ x: SINKS[c.s], y: 90, t: 0, s: '¡Perdón! 🙏' }); snd('pickup'); api.msg('El agua es para lavarse las manos, no para jugar. 💧'); }
      else snd('click');
    }
    return {
      titulo: '🚰 Sin juegos de agua', canvas: [W, H], pad: ['left', 'right', 'A'],
      juego: {
        iniciar(a) { api = a; portada(api, '<div class="big">💦🚫</div><h3>SIN JUEGOS DE AGUA</h3><p>Algunos compañeros se ponen a jugar con el agua de los lavamanos: ¡el piso se moja, alguien se puede resbalar y se desperdicia agua!</p><p>Muévete con las <b>flechas</b> (o tocando) hasta el lavamanos y aprieta <b>A</b> para detenerlos. Si el <b>medidor de agua</b> llega al máximo, el baño se inunda.</p><p>¡Aguanta 45 segundos!</p>', () => { fase = 'juego'; }); },
        tick(dt) {
          if (fase !== 'juego') return;
          tiempo -= dt; sp -= dt;
          const prog = 1 - tiempo / 45;
          mov = false;
          if (izq) { x -= 230 * dt; dir = 'left'; mov = true; } if (der) { x += 230 * dt; dir = 'right'; mov = true; }
          if (meta !== null) { const d = meta - x; if (Math.abs(d) > 3) { x += Math.sign(d) * Math.min(Math.abs(d), 260 * dt); dir = d < 0 ? 'left' : 'right'; mov = true; } else meta = null; }
          x = Math.max(30, Math.min(W - 30, x));
          if (sp <= 0 && chicos.length < 3) {
            sp = 3 - prog * 1.5;
            const libres = [0, 1, 2, 3, 4].filter(s => !chicos.some(c => c.s === s));
            chicos.push({ s: libres[RI(0, libres.length - 1)], t: 0, col: ['#fdcb6e', '#e84393', '#0984e3', '#00b894'][RI(0, 3)] });
          }
          chicos.forEach(c => { c.t += dt; });
          agua += chicos.length * 7 * dt - 3 * dt; agua = Math.max(0, agua);
          fx.forEach(f => { f.t += dt; }); fx = fx.filter(f => f.t < 0.9);
          api.info('🙅 ' + ok + ' detenidos · 💧 ' + Math.round(Math.min(100, agua)) + '% · ⏱️ ' + fmt(Math.max(0, tiempo)));
          if (agua >= 100 || tiempo <= 0) {
            fase = 'fin';
            const gano = agua < 100;
            api.fin({ gano, mision: 'banos_agua', puntaje: ok, emoji: gano ? '🚰✅' : '🌊',
              texto: gano ? '¡Detuviste ' + ok + ' juegos de agua y el baño quedó seco y seguro! Jugar con agua en el baño moja el piso, puede causar caídas y desperdicia agua.' : '¡Se inundó el baño! 🌊 Corre más rápido a los lavamanos. Recuerda: el agua no es un juguete.' });
          }
        },
        key(k, down) { if (k === 'left') izq = down; if (k === 'right') der = down; if (down && k === 'A') detener(); if (down && (k === 'left' || k === 'right')) meta = null; },
        tap(px, py) { if (py < 140) { const s = SINKS.reduce((b, v, i) => Math.abs(v - px) < Math.abs(SINKS[b] - px) ? i : b, 0); if (Math.abs(SINKS[s] - x) < 34) detener(); else meta = SINKS[s]; } else meta = px; },
        dibujar(g) {
          g.fillStyle = '#c7e4eb'; g.fillRect(0, 0, W, H);
          g.fillStyle = '#9cc9d6'; g.fillRect(0, 0, W, 60);
          // charco según el agua
          g.fillStyle = 'rgba(52,152,219,' + (0.15 + agua / 200).toFixed(2) + ')'; g.fillRect(0, H - agua * 1.6, W, agua * 1.6);
          SINKS.forEach((sx, i) => {
            caja(g, sx - 26, 52, 52, 22, '#ecf0f1', '#7f8c8d'); g.fillStyle = '#bdc3c7'; g.fillRect(sx - 4, 40, 8, 14);
            const c = chicos.find(c => c.s === i);
            if (c) {
              g.save(); g.translate(sx - 22, 72); g.scale(1.4, 1.4); persona(g, 0, 0, c.col, '#2d1b0e', 'up', true); g.restore();
              for (let k = 0; k < 4; k++) emoji(g, '💦', sx - 30 + ((c.t * 60 + k * 20) % 60), 70 + Math.sin(c.t * 9 + k) * 10, 16);
            }
          });
          g.save(); g.translate(x - 22, 170); g.scale(1.4, 1.4); avatar(g, 0, 0, dir, mov); g.restore();
          if (meta !== null) emoji(g, '⬇', meta, 160, 16);
          fx.forEach(f => texto(g, f.s, f.x, f.y - f.t * 30, { size: 14, color: '#7dff9b' }));
          // medidor
          caja(g, 12, 12, 120, 14, '#222'); g.fillStyle = agua > 70 ? '#e74c3c' : '#3498db'; g.fillRect(12, 12, 120 * Math.min(1, agua / 100), 14); texto(g, '💧 AGUA', 72, 19, { size: 10 });
        }
      }
    };
  });

  // =============================================================================================
  //  🧼 LAVADO DE MANOS PERFECTO · ordena los pasos y frota 20 segundos
  // =============================================================================================
  const PASOS = [['💧', 'Mojar las manos con agua'], ['🧼', 'Aplicar jabón'], ['🤲', 'Frotar palma con palma'], ['✋', 'Frotar el dorso de cada mano'],
    ['🖐️', 'Frotar entre los dedos'], ['👍', 'Frotar los pulgares y las uñas'], ['🚿', 'Enjuagar con abundante agua'], ['🧻', 'Secar con toalla de papel y cerrar la llave con ella']];
  registrar('banos_manos', () => {
    let api, fase = 'orden', hechos = 0, errores = 0, frote = 0, frotando = false, orden = mezclar(PASOS.map((_, i) => i));
    function terminar() {
      if (fase === 'fin') return;
      fase = 'fin'; frotando = false;
      api.body.innerHTML = '';
      api.fin({ gano: true, mision: 'banos_manos', puntaje: Math.max(0, 100 - errores * 10), emoji: '🧼✨',
        texto: '¡Lavado perfecto' + (errores ? ' (con ' + errores + ' error' + (errores === 1 ? '' : 'es') + ')' : ' y sin errores') + '! Mojar, jabón, frotar 20 segundos (palmas, dorso, entre los dedos, pulgares y uñas), enjuagar y secar. Lávate las manos antes de comer y después de ir al baño.' });
    }
    function pinta() {
      if (fase === 'orden') {
        api.info('🧼 Paso ' + Math.min(hechos + 1, PASOS.length) + ' de ' + PASOS.length + ' · ❌ ' + errores);
        api.body.innerHTML = '<div class="mgCard"><h4>🧼 ¿En qué orden te lavas las manos?</h4><p>Toca los pasos en el orden correcto. Lavarse bien las manos elimina gérmenes y evita enfermedades como resfríos y diarreas. 🦠</p></div>' +
          '<div class="mgCard" style="min-height:40px">' + PASOS.slice(0, hechos).map((p, i) => '<div style="font-size:13px;margin:2px 0">' + (i + 1) + '. ' + p[0] + ' ' + escT(p[1]) + ' ✅</div>').join('') + (hechos ? '' : '<p style="opacity:.7">Aquí aparecerán los pasos en orden…</p>') + '</div>' +
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:6px">' +
          orden.filter(i => i >= hechos).map(i => '<button class="mgBtn" data-i="' + i + '" style="text-align:left"><span style="font-size:20px">' + PASOS[i][0] + '</span> ' + escT(PASOS[i][1]) + '</button>').join('') + '</div>';
        api.body.querySelectorAll('[data-i]').forEach(b => {
          b.onclick = () => {
            const i = +b.dataset.i;
            if (i === hechos) {
              hechos++; snd('correct');
              if (hechos >= PASOS.length) return terminar();      // ¡último paso! se termina la misión
              if (hechos === 3) { fase = 'frote'; api.msg('¡Ahora a frotar! Los pasos de frotar deben durar al menos 20 segundos.'); }
              else api.msg('✅ ¡Bien!');
            } else { errores++; snd('wrong'); api.msg('❌ Ese paso va después. ¿Qué viene ahora?'); b.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], { duration: 250 }); }
            pinta();
          };
        });
      } else if (fase === 'frote') {
        api.info('✨ ' + Math.floor(frote) + ' / 20 segundos');
        api.body.innerHTML = '<div class="mgCard" style="text-align:center"><h4>✨ ¡A frotar 20 segundos!</h4><p>Mantén apretado el botón (o la tecla ESPACIO) mientras frotas palmas, dorso, entre los dedos, pulgares y uñas. Si sueltas, el tiempo se detiene.</p>' +
          '<p style="font-size:12px">💡 Truco: cantar dos veces "Cumpleaños feliz" dura más o menos 20 segundos.</p>' +
          '<div id="mnB" style="font-size:64px;margin:8px 0">🤲</div><div style="height:16px;background:#000;border:2px solid #555"><div id="mnBar" style="height:100%;width:' + (frote / 20 * 100) + '%;background:#74b9ff"></div></div>' +
          '<button class="mgBtn go" id="mnHold" style="margin-top:10px;font-size:18px;padding:14px 24px;touch-action:none">🧼 Mantén apretado para frotar</button></div>';
        const b = document.getElementById('mnHold');
        b.addEventListener('pointerdown', e => { e.preventDefault(); frotando = true; });
        ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => b.addEventListener(t, () => { frotando = false; }));
      }
    }
    return {
      titulo: '🧼 Lavado de manos perfecto',
      juego: {
        iniciar(a) { api = a; pinta(); },
        tick(dt) {
          if (fase !== 'frote') return;
          if (frotando) {
            frote += dt;
            const bar = document.getElementById('mnBar'), em = document.getElementById('mnB');
            if (bar) bar.style.width = Math.min(100, frote / 20 * 100) + '%';
            if (em) em.textContent = ['🤲', '✨', '👐', '✨'][Math.floor(frote * 4) % 4];
            api.info('✨ ' + Math.floor(frote) + ' / 20 segundos');
            if (frote >= 20) {
              frotando = false; hechos = 6; fase = 'orden'; snd('correct');
              api.msg('¡20 segundos! Ahora termina el lavado.');
              pinta();
            }
          }
        },
        key(k, down) { if (k === 'A' && fase === 'frote') frotando = down; }
      }
    };
  });

  // =============================================================================================
  //  ♟️ JAQUE MATE EN 3 (mate de la escalera con dos torres)
  //  Blancas: Rh1, Ta5, Tb1 · Negras: Re6. Solución: 1.Tb6+ Re7 2.Ta7+ Rf8 3.Tb8#
  // =============================================================================================
  registrar('bib_ajedrez', () => {
    const PZ = { K: '♚', R: '♜', k: '♚' };
    const INI = { h1: 'K', a5: 'R', b1: 'R', e6: 'k' };
    const SOL = [['b1', 'b6', 'e6', 'e7', '¡Jaque! El rey negro escapa a e7.'], ['a5', 'a7', 'e7', 'f8', '¡Jaque otra vez! El rey sube a f8.'], ['b6', 'b8', null, null, '¡JAQUE MATE! ♟️👑']];
    let api, pos, paso, sel, cur, intentos, fin;
    const reset = () => { pos = Object.assign({}, INI); paso = 0; sel = null; cur = 'b1'; fin = false; };
    reset(); intentos = 0;
    const col = s => s.charCodeAt(0) - 97, fil = s => +s[1] - 1, sq = (c, f) => String.fromCharCode(97 + c) + (f + 1);
    function legal(de, a) {                                   // movimientos de torre y rey (sin capturar ni pasar por encima)
      const p = pos[de]; if (!p || p === 'k' || pos[a]) return false;
      const dc = col(a) - col(de), df = fil(a) - fil(de);
      if (p === 'K') return Math.max(Math.abs(dc), Math.abs(df)) === 1;
      if (dc && df) return false;
      const sc = Math.sign(dc), sf = Math.sign(df);
      for (let c = col(de) + sc, f = fil(de) + sf; c !== col(a) || f !== fil(a); c += sc, f += sf) if (pos[sq(c, f)]) return false;
      return true;
    }
    function jugar(de, a) {
      if (fin) return;
      const s = SOL[paso];
      if (!legal(de, a)) { api.msg('❌ Ese movimiento no es válido. La torre ♖ se mueve en línea recta; el rey ♔, una casilla.'); snd('wrong'); sel = null; return pinta(); }
      if (de !== s[0] || a !== s[1]) {
        intentos++; snd('wrong'); sel = null;
        api.msg('🤔 Es una jugada posible, pero así no hay mate en 3. ' + (intentos >= 2 ? 'Pista: usa las torres como una ESCALERA: una da jaque y la otra cierra la fila de atrás. ' + (paso === 0 ? 'Empieza con la torre de b1.' : '') : '¡Inténtalo otra vez!'));
        return pinta();
      }
      pos[a] = pos[de]; delete pos[de]; sel = null; cur = a; snd('click');
      api.msg(s[4]);
      if (s[2]) { const k1 = s[2], k2 = s[3]; pinta(); setTimeout(() => { pos[k2] = 'k'; delete pos[k1]; paso++; pinta(); api.msg('Ahora juegas tú (jugada ' + (paso + 1) + ' de 3).'); }, 700); return; }
      fin = true; pinta();
      setTimeout(() => api.fin({ gano: true, mision: 'bib_ajedrez', puntaje: Math.max(10, 100 - intentos * 15), emoji: '♟️👑',
        texto: '¡Jaque mate en 3! Usaste el "mate de la escalera": las torres suben fila por fila, una da jaque y la otra cierra el paso, hasta que el rey queda atrapado en la última fila. El ajedrez entrena la concentración y la planificación. 🧠' }), 900);
    }
    function pinta() {
      api.info('♟️ Jugada ' + Math.min(paso + 1, 3) + ' de 3');
      let h = '<div class="lgHd">Juegas con las blancas ♔♖. Da <b>jaque mate en 3 jugadas</b>. Toca una pieza y luego la casilla de destino (o usa flechas y ESPACIO).</div>' +
        '<div style="display:grid;grid-template-columns:18px repeat(8,1fr);max-width:400px;margin:0 auto;border:3px solid #000;background:#000">';
      for (let f = 7; f >= 0; f--) {
        h += '<div style="color:#fff;font-size:11px;display:flex;align-items:center;justify-content:center">' + (f + 1) + '</div>';
        for (let c = 0; c < 8; c++) {
          const s = sq(c, f), osc = (c + f) % 2 === 0, pz = pos[s];
          const bg = sel === s ? '#f5c542' : (sel && legal(sel, s) ? (osc ? '#7fb069' : '#a7d18b') : (osc ? '#b58863' : '#f0d9b5'));
          h += '<button data-s="' + s + '" style="aspect-ratio:1;border:0;padding:0;font-size:min(7vw,34px);line-height:1;cursor:pointer;background:' + bg + ';color:' + (pz === 'k' ? '#111' : '#fff') + ';' +
            'text-shadow:' + (pz === 'k' ? '0 0 2px #fff,0 0 1px #fff' : '0 0 2px #000,0 0 2px #000,0 0 1px #000') + ';' + (s === cur ? 'outline:3px solid #2980b9;outline-offset:-3px;' : '') + '">' + (pz ? PZ[pz] : '') + '</button>';
        }
      }
      h += '<div></div>' + 'abcdefgh'.split('').map(l => '<div style="color:#fff;font-size:11px;text-align:center">' + l + '</div>').join('') + '</div>' +
        '<div style="text-align:center;margin-top:8px"><button class="mgBtn" id="axR">↺ Reiniciar posición</button></div>';
      api.body.innerHTML = h;
      api.body.querySelectorAll('[data-s]').forEach(b => { b.onclick = () => tocar(b.dataset.s); });
      document.getElementById('axR').onclick = () => { reset(); api.msg('Posición inicial. ¡Piensa antes de mover!'); pinta(); };
    }
    function tocar(s) {
      if (fin) return;
      cur = s;
      if (sel && sel !== s && !(pos[s] && pos[s] !== 'k')) return jugar(sel, s);
      if (pos[s] && pos[s] !== 'k') { sel = sel === s ? null : s; snd('blip'); }
      pinta();
    }
    return { titulo: '♟️ Jaque mate en 3', juego: {
      iniciar(a) { api = a; pinta(); api.msg('Las blancas juegan y dan mate en 3. ¿Cuál es la primera jugada?'); },
      key(k, down) {
        if (!down) return;
        let c = col(cur), f = fil(cur);
        if (k === 'left') c = Math.max(0, c - 1); if (k === 'right') c = Math.min(7, c + 1); if (k === 'up') f = Math.min(7, f + 1); if (k === 'down') f = Math.max(0, f - 1);
        if (k === 'A') return tocar(cur);
        cur = sq(c, f); pinta();
      } } };
  });

  // =============================================================================================
  //  🎒 MOCHILA DE EMERGENCIA · elige lo que sí sirve en una emergencia
  // =============================================================================================
  const MOCHILA = [
    ['💧', 'Agua embotellada', true, 'Lo más importante: al menos 2 litros por persona al día.'],
    ['🔦', 'Linterna', true, 'Si se corta la luz, te permite ver sin usar velas.'],
    ['📻', 'Radio a pilas', true, 'Para escuchar las noticias y las instrucciones de las autoridades sin electricidad.'],
    ['🔋', 'Pilas de repuesto', true, 'Para la linterna y la radio.'],
    ['🩹', 'Botiquín', true, 'Con parches, gasas, alcohol y los remedios que usa tu familia.'],
    ['📣', 'Silbato', true, 'Sirve para pedir ayuda si quedas atrapado: se escucha mejor que la voz y cansa menos.'],
    ['🥫', 'Comida no perecible', true, 'Barras de cereal, frutos secos o conservas que no necesiten refrigeración.'],
    ['📄', 'Copia de documentos y teléfonos', true, 'Carnet y teléfonos de tus familiares anotados en papel.'],
    ['🧥', 'Ropa de abrigo', true, 'Una frazada o chaqueta para el frío o la lluvia.'],
    ['🎮', 'Consola de videojuegos', false, 'Ocupa espacio y necesita electricidad: no sirve en una emergencia.'],
    ['🕯️', 'Velas', false, '¡Peligro! Después de un sismo puede haber fugas de gas: usa linterna, nunca velas.'],
    ['💇', 'Secador de pelo', false, 'Necesita electricidad y no te ayuda a estar seguro.'],
    ['🍦', 'Helado', false, 'Se derrite: la comida debe ser no perecible.'],
    ['📺', 'Televisor', false, 'Pesa mucho y no funciona sin electricidad. Para informarte, usa la radio a pilas.'],
    ['🧸', 'Peluche gigante', false, 'Ocupa demasiado espacio. Si quieres, lleva un juguete pequeño.'],
    ['🍾', 'Bebida en botella de vidrio', false, 'El vidrio se puede romper: es mejor el agua en botellas plásticas.']
  ];
  registrar('sismos_mochila', () => {
    let api, elegidos = new Set(), intentos = 0, orden = mezclar(MOCHILA.map((_, i) => i)), cur = 0;
    const nBuenos = MOCHILA.filter(m => m[2]).length;
    function pinta(rev) {
      api.info('🎒 ' + elegidos.size + ' cosas en la mochila');
      api.body.innerHTML = '<div class="mgCard"><h4>🎒 Arma la mochila de emergencia</h4><p>Elige <b>solo lo que sirve</b> en una emergencia (sismo, tsunami o corte de luz). Hay ' + nBuenos + ' cosas correctas. Cuando estés listo, cierra la mochila.</p></div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:6px">' +
        orden.map((i, k) => { const m = MOCHILA[i], on = elegidos.has(i), mal = rev && on && !m[2], falta = rev && !on && m[2];
          return '<button data-i="' + i + '" class="mgBtn' + (on ? ' go' : '') + (mal ? ' warn' : '') + '" style="min-height:74px;font-size:12px;' + (k === cur ? 'outline:3px solid #9fe8ff;' : '') + (falta ? 'border-color:#f1c40f;border-style:dashed;' : '') + '"><div style="font-size:28px">' + m[0] + '</div>' + escT(m[1]) + (on ? ' ✔' : '') + '</button>'; }).join('') +
        '</div><div style="text-align:center;margin-top:10px"><button class="mgBtn go" id="moOk">🎒 Cerrar la mochila</button></div><div id="moX"></div>';
      api.body.querySelectorAll('[data-i]').forEach(b => { b.onclick = () => { const i = +b.dataset.i; if (elegidos.has(i)) elegidos.delete(i); else elegidos.add(i); cur = orden.indexOf(i); snd('click'); pinta(); }; });
      document.getElementById('moOk').onclick = revisar;
    }
    function revisar() {
      intentos++;
      const malos = [...elegidos].filter(i => !MOCHILA[i][2]), faltan = MOCHILA.map((m, i) => i).filter(i => MOCHILA[i][2] && !elegidos.has(i));
      if (!malos.length && !faltan.length) {
        api.body.innerHTML = '';
        api.fin({ gano: true, mision: 'sismos_mochila', puntaje: Math.max(10, 100 - (intentos - 1) * 20), emoji: '🎒⛑️',
          texto: '¡Mochila lista! Agua, linterna, radio y pilas, botiquín, silbato, comida no perecible, documentos y abrigo. Tenla en un lugar fácil de tomar y revísala cada 6 meses. 🦺' });
        return;
      }
      snd('wrong'); pinta(true);
      document.getElementById('moX').innerHTML = '<div class="mgCard" style="margin-top:8px;border-color:#e74c3c"><h4>Revisemos 🔍</h4>' +
        malos.map(i => '<p>❌ <b>' + escT(MOCHILA[i][1]) + '</b>: ' + escT(MOCHILA[i][3]) + '</p>').join('') +
        (faltan.length ? '<p>⚠️ Te ' + (faltan.length === 1 ? 'falta 1 cosa importante' : 'faltan ' + faltan.length + ' cosas importantes') + ' (marcadas con borde amarillo).</p>' : '') + '</div>';
    }
    return { titulo: '🎒 Mochila de emergencia', juego: {
      iniciar(a) { api = a; pinta(); },
      key(k, down) {
        if (!down) return; const n = orden.length;
        if (k === 'left') cur = (cur + n - 1) % n; if (k === 'right') cur = (cur + 1) % n; if (k === 'up') cur = (cur + n - 4) % n; if (k === 'down') cur = (cur + 4) % n;
        if (k === 'A') { const i = orden[cur]; if (elegidos.has(i)) elegidos.delete(i); else elegidos.add(i); snd('click'); }
        pinta();
      } } };
  });
})();
