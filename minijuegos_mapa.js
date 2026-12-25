// ===== MINIJUEGOS QUE SE JUEGAN CAMINANDO POR EL MAPA =====
// Se carga después de minijuegos.js. Usa LOGROS.iniciarMapa (un solo minijuego del mapa a la vez).
//  Patio:      patio_conos (ruta de los conos con patines, contra reloj) · patio_carrera (la gran carrera contra 3 corredores)
//  Baños:      banos_limpieza (limpiar las zonas sucias contra reloj)
//  Biblioteca: bib_libros (libros repartidos por el colegio) · bib_sillas (ordenar sillas) · bib_silencio (¡shhh!) · bib_limpia (recoger basura)
// Usa del juego: MAPS, cur, p, T, V, rect, ctx, frame, me, toast, say, isProf, drawPerson, drawBubble, facingNpc, LLAVES, llaveAbierta,
//   PUERTAS, puertaAbierta, profesOpen, mulberry.
(function () {
  'use strict';
  const L = window.LOGROS; if (!L) return;
  const snd = L.snd;
  const ahora = () => performance.now() / 1000;
  const fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const SOLIDO = '#BDLXPNGTbHKMRCUVAWJZtmqarsdlkyhnvwzx1234567%@9^ESoÇÑÜŁ';
  const cerrada = (m, x, y) => { try { const l = LLAVES.find(k => k.map === m && k.tiles.some(t => t[0] === x && t[1] === y)); return l && !llaveAbierta(l); } catch (e) { return false; } };

  // casilla libre para poner un objeto: suelo, sin puertas/escaleras cerca, sin personajes
  function libre(m, x, y) {
    const M = MAPS[m]; if (!M) return false;
    const row = M.rows[y]; if (!row || x < 1 || x >= row.length - 1) return false;
    if (SOLIDO.includes(row[x])) return false;
    if (m === 'psicopedagogia' && 'cijouQ'.includes(row[x])) return false;
    for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const c = (M.rows[y + dy] || '')[x + dx]; if ((M.warps || {})[(x + dx) + ',' + (y + dy)] || c === 'E' || c === 'S') return false; }
    if ((M.npcs || []).some(n => Math.abs((n.hx !== undefined ? n.hx : n.x) - x) + Math.abs((n.hy !== undefined ? n.hy : n.y) - y) <= (n.roam ? 1 : 0))) return false;
    return true;
  }
  function cerca(m, x, y) {                              // la casilla libre más cercana
    for (let r = 0; r < 6; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (Math.abs(dx) + Math.abs(dy) === r && libre(m, x + dx, y + dy)) return [x + dx, y + dy];
    return [x, y];
  }
  function alAzar(m, n, sep, filtro) {                  // n casillas libres al azar, separadas
    const M = MAPS[m], cand = [];
    for (let y = 1; y < M.rows.length - 1; y++) for (let x = 1; x < M.rows[0].length - 1; x++) if (libre(m, x, y) && (!filtro || filtro(x, y))) cand.push([x, y]);
    const out = []; let g = 0;
    while (out.length < n && g++ < 2000 && cand.length) {
      const c = cand[Math.floor(Math.random() * cand.length)];
      if (out.every(o => Math.abs(o[0] - c[0]) + Math.abs(o[1] - c[1]) >= (g > 1200 ? 1 : sep)) && !out.some(o => o[0] === c[0] && o[1] === c[1])) out.push(c);
    }
    return out;
  }
  // pantalla de resultado (y "jugar otra vez" vuelve a empezar el minijuego del mapa)
  function resultado(r, reabrir) {
    L.abrirMG({ titulo: r.tituloMG || '🏁 Resultado', juego: { iniciar(api) { api.fin(r); } },
      reiniciar: () => ({ titulo: '', juego: { iniciar() { setTimeout(() => { L.cerrarMG(); reabrir(); }, 0); } } }) });
  }
  const registrar = (id, abrir) => { L.JUEGOS[id] = { tipo: 'mapa', abrir }; };
  const estoyEn = (m, x, y) => cur === m && p.x === x && p.y === y;
  const esProfe = () => { try { return isProf(); } catch (e) { return false; } };

  // ----- dibujos -----
  function cono(X, Y, b) {
    rect(X + 9, Y + 26, 14, 3, 'rgba(0,0,0,.25)');
    rect(X + 7, Y + 24, 18, 4, '#d35400');
    for (let i = 0; i < 8; i++) rect(X + 15 - i, Y + 8 + i * 2 + b, 2 + i * 2, 2, i === 3 || i === 4 ? '#fff' : '#e67e22');
  }
  function halo(X, Y, c) { ctx.save(); ctx.globalAlpha = 0.25 + 0.2 * Math.sin(frame / 8); ctx.fillStyle = c || '#fff'; ctx.beginPath(); ctx.arc(X + 16, Y + 20, 14, 0, 7); ctx.fill(); ctx.restore(); }
  function emo(e, X, Y, s) { ctx.save(); ctx.font = (s || 18) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(e, X, Y); ctx.restore(); }
  function silla(X, Y, caida) {
    if (caida) { rect(X + 6, Y + 18, 20, 5, '#8b5a2b'); rect(X + 6, Y + 23, 20, 2, '#5c3a1a'); rect(X + 24, Y + 10, 4, 14, '#a9743c'); rect(X + 4, Y + 22, 3, 6, '#5c3a1a'); return; }
    rect(X + 9, Y + 6, 14, 10, '#a9743c'); rect(X + 9, Y + 6, 14, 2, '#c8915a'); rect(X + 8, Y + 16, 16, 5, '#8b5a2b'); rect(X + 9, Y + 21, 3, 7, '#5c3a1a'); rect(X + 20, Y + 21, 3, 7, '#5c3a1a');
  }

  // =============================================================================================
  //  🔶 RUTA DE LOS CONOS (con patines) · conos en el patio y los pasillos, tocar la pared del 3.er piso y volver al patio (4 min)
  // =============================================================================================
  const CONOS_POS = [['patio', 5, 6], ['patio', 14, 3], ['patio', 24, 6], ['patio', 16, 16], ['patio', 27, 17],
    ['piso2', 11, 3], ['piso2', 15, 7], ['pasillo', 30, 5], ['pasillo', 18, 7], ['pasillo', 7, 3], ['piso3', 14, 4], ['piso3', 9, 7]];
  const PARED = { map: 'piso3', x: 1, ys: [4, 5, 6] };
  const LIMITE_CONOS = 120;   // 2 minutos
  function abrirConos() {
    const conPatines = (me.skinsEquipped || {}).wheels === 'wheels_patines';
    if (!conPatines && !esProfe()) {
      say('Profe Tomás', ['Para la ruta de los conos necesitas tus PATINES ⛸️ puestos. ¡Es obligatorio!',
        'Si ya los tienes, póntelos desde el menú ☰. Si no, puedes comprarlos en el kiosko de la Tía Rosa (cuestan 9 📝).',
        'Con los patines, mantén ESPACIO (o el botón A) mientras caminas para ir rapidísimo. 💨']);
      return;
    }
    const conos = CONOS_POS.map(([m, x, y]) => { const c = cerca(m, x, y); return { m, x: c[0], y: c[1], ok: false }; });
    const t0 = ahora();
    let pared = false, terminado = false;
    const falta = () => conos.filter(c => !c.ok).length;
    const juego = {
      id: 'patio_conos', sector: 'patio', nombre: 'Ruta de los conos',
      hud: () => '🔶 ' + (conos.length - falta()) + '/' + conos.length + ' · 🧱 ' + (pared ? '✔' : '✗') + ' · ⏱️ ' + fmt(ahora() - t0) + '/' + fmt(LIMITE_CONOS),
      reloj: () => { const q = Math.max(0, LIMITE_CONOS - (ahora() - t0)); return { txt: '⏱️ ' + fmt(q) + ' · 🔶 ' + (conos.length - falta()) + '/' + conos.length + ' · 🧱 ' + (pared ? '✔' : '✗') + (!falta() && pared ? ' · ¡al patio! 🏁' : ''), urgente: q <= 20 }; },
      dibujar() {
        conos.forEach((c, i) => { if (!c.ok && c.m === cur) { halo(c.x * T, c.y * T, '#ffd27f'); cono(c.x * T, c.y * T, Math.round(Math.sin(frame / 9 + i) * 1)); } });
        if (cur === PARED.map) {
          PARED.ys.forEach(y => { const X = 0, Y = y * T; ctx.save(); ctx.globalAlpha = pared ? 0.35 : 0.6 + 0.3 * Math.sin(frame / 6); rect(X, Y, T, T, pared ? '#2ecc71' : '#f1c40f'); ctx.restore(); });
          emo(pared ? '✅' : '🖐️', 16, 5 * T + 22, 18);
          if (!pared) { ctx.save(); ctx.fillStyle = '#fff'; ctx.font = 'bold 9px Courier New'; ctx.textAlign = 'left'; ctx.fillText('¡TOCA LA PARED!', 1.1 * T, 3.7 * T); ctx.restore(); }
        }
      },
      llegar() {
        const c = conos.find(c => !c.ok && estoyEn(c.m, c.x, c.y));
        if (c) { c.ok = true; snd('pickup'); toast('🔶 Cono ' + (conos.length - falta()) + '/' + conos.length + (falta() ? '' : ' · ¡Todos! ' + (pared ? 'Vuelve al patio 🏁' : 'Ahora toca la pared del 3.er piso 🧱'))); }
        if (!pared && cur === PARED.map && p.x === PARED.x && PARED.ys.includes(p.y)) {
          pared = true; snd('coin'); toast('🧱 ¡Tocaste la pared del 3.er piso! ' + (falta() ? 'Te faltan ' + falta() + ' conos.' : '¡Vuelve rápido al patio! 🏁'));
        }
      },
      tick() {
        if (terminado) return;
        const t = ahora() - t0;
        if (!esProfe() && (me.skinsEquipped || {}).wheels !== 'wheels_patines') { terminado = true; L.terminarMapa(); toast('⛸️ Te sacaste los patines: la ruta de los conos se canceló.'); return; }
        if (!falta() && pared && cur === 'patio') {
          terminado = true; L.terminarMapa();
          resultado({ gano: true, mision: 'patio_conos', puntaje: Math.round(t), menorEsMejor: true, emoji: '⛸️🔶', tituloMG: '⛸️ Ruta de los conos',
            texto: '¡Recogiste los ' + conos.length + ' conos, tocaste la pared del 3.er piso y volviste en ' + fmt(t) + '! Patinar exige equilibrio y coordinación. 💪' }, abrirConos);
          return;
        }
        if (t > LIMITE_CONOS) {
          terminado = true; L.terminarMapa();
          resultado({ gano: false, emoji: '⏰', tituloMG: '⛸️ Ruta de los conos', texto: 'Se acabaron los 2 minutos. Recogiste ' + (conos.length - falta()) + ' de ' + conos.length + ' conos. Tip: mantén ESPACIO (o A) con los patines puestos para ir rapidísimo.' }, abrirConos);
        }
      },
      guionNpc(s) {
        if (s !== 'patio') return null;
        const enPatio = conos.filter(c => !c.ok && c.m === 'patio').length;
        return { go: true, lines: ['¡Vamos, vamos! ⏱️ ' + fmt(ahora() - t0) + '. Te faltan ' + falta() + ' conos' + (enPatio ? ' (' + enPatio + ' aquí en el patio)' : '') + '.',
          pared ? 'Ya tocaste la pared del 3.er piso. ✅' : 'Recuerda tocar la PARED del 3.er piso: está a la izquierda, al subir la escalera del hall. 🧱',
          'Hay conos en el patio, en el pasillo del 1.er piso, en el hall del 2.º piso y en el 3.er piso. ¡Usa el turbo de los patines! ⛸️💨'] };
      },
      cancelar() { terminado = true; }
    };
    L.iniciarMapa(juego);
    say('Profe Tomás', ['¡A patinar! ⛸️ Recoge los ' + conos.length + ' conos naranjos 🔶: están en el patio, en el pasillo del 1.er piso, en el hall del 2.º piso y en el 3.er piso.',
      'Además tienes que TOCAR LA PARED del 3.er piso (la pared izquierda, junto a la escalera). Después vuelve al patio lo más rápido posible.',
      'Tienes 2 minutos: mira el reloj arriba de la pantalla ⏱️. ¡Ya está corriendo… YA! 🏁']);
  }
  registrar('patio_conos', abrirConos);

  // =============================================================================================
  //  🏃 LA GRAN CARRERA · 10 vueltas a la cancha, luego el 3.er piso, luego el jardín y vuelta al patio
  // =============================================================================================
  const RIVALES = [{ nombre: 'Ignacio', body: '#d63031', hair: '#111', total: 205 }, { nombre: 'Fernanda', body: '#e84393', hair: '#4a2511', total: 235 }, { nombre: 'Martín', body: '#0984e3', hair: '#d4a017', total: 270 }];
  const VUELTAS = 10, PARTE_VUELTAS = 0.76;
  const ZONA = (x, y) => x <= 10 && y <= 6 ? 'NO' : x >= 25 && y <= 6 ? 'NE' : x >= 25 && y >= 13 ? 'SE' : x <= 10 && y >= 13 ? 'SO' : '';
  const ORDEN = ['NE', 'SE', 'SO', 'NO'];
  function pista(fr) {                                   // posición (en píxeles) sobre el anillo de pasto alrededor de la cancha
    const x0 = 8, x1 = 27, y0 = 4, y1 = 15, w = x1 - x0, h = y1 - y0, per = 2 * (w + h);
    let d = (fr % 1) * per, x, y, dir;
    if (d < w) { x = x0 + d; y = y0; dir = 'right'; } else if ((d -= w) < h) { x = x1; y = y0 + d; dir = 'down'; }
    else if ((d -= h) < w) { x = x1 - d; y = y1; dir = 'left'; } else { d -= w; x = x0; y = y1 - d; dir = 'up'; }
    return { px: x * T, py: y * T - 4, dir };
  }
  function abrirCarrera() {
    if (cur !== 'patio') { toast('La carrera parte en el patio 🏁'); return; }
    const lj = (typeof LLAVES !== 'undefined') && LLAVES.find(k => k.id === 'jardin');
    if (lj && !llaveAbierta(lj)) {
      say('Profe Tomás', ['La carrera pasa por el JARDÍN 🌳, y todavía lo tienes cerrado con llave. 🔒', 'Ábrelo primero (necesitas ' + lj.pos + ' 📝 y ' + lj.diam + ' 💎) y vuelve a correr conmigo. 💪']);
      return;
    }
    let t0 = 0, fase = 'cuenta', vueltas = 0, sig = 0, tramo = 'vueltas', terminado = false;
    const llegaron = new Set(), cuenta0 = ahora();
    const tiempo = () => fase === 'corre' ? ahora() - t0 : 0;
    const progreso = () => tramo === 'vueltas' ? PARTE_VUELTAS * (vueltas + sig / 4) / VUELTAS : tramo === 'piso3' ? PARTE_VUELTAS : tramo === 'jardin' ? 0.84 : 0.93;
    const puesto = () => 1 + RIVALES.filter(r => tiempo() / r.total > progreso()).length;
    const juego = {
      id: 'patio_carrera', sector: 'patio', nombre: 'La gran carrera',
      hud: () => fase === 'cuenta' ? '🏁 ¡Preparados!' : '🏃 ' + (tramo === 'vueltas' ? 'Vuelta ' + Math.min(VUELTAS, vueltas + 1) + '/' + VUELTAS : tramo === 'piso3' ? '→ 3.er piso' : tramo === 'jardin' ? '→ jardín' : '→ ¡meta en el patio!') + ' · ' + puesto() + '° · ⏱️ ' + fmt(tiempo()),
      dibujar() {
        if (cur !== 'patio') return;
        // línea de partida y meta (esquina del profe Tomás)
        for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) rect(8 * T + i * 6, 4 * T + j * 6, 6, 6, (i + j) % 2 ? '#111' : '#fff');
        emo('🏁', 8 * T + 6, 4 * T - 2, 18);
        if (tramo === 'vueltas' && fase === 'corre') { const z = ORDEN[sig], P = { NE: [26, 4], SE: [26, 15], SO: [8, 15], NO: [8, 4] }[z]; ctx.save(); ctx.globalAlpha = 0.35 + 0.25 * Math.sin(frame / 7); rect(P[0] * T, P[1] * T, T, T, '#f1c40f'); ctx.restore(); }
      },
      arriba() {
        if (cur !== 'patio') return;
        RIVALES.forEach((r, i) => {
          const fr = fase === 'corre' ? (tiempo() / r.total) / PARTE_VUELTAS : 0;
          if (fr >= 1) return;                               // ya salió hacia el 3.er piso
          const q = pista(fr * VUELTAS + i * 0.012);
          drawPerson(q.px, q.py, r.body, r.hair, q.dir, fase === 'corre');
          ctx.save(); ctx.font = 'bold 9px Courier New'; ctx.textAlign = 'center'; ctx.fillStyle = '#000'; ctx.fillText(r.nombre, q.px + 17, q.py - 3 + (window.PJ ? PJ.dy() : 0)); ctx.fillStyle = '#fff'; ctx.fillText(r.nombre, q.px + 16, q.py - 4 + (window.PJ ? PJ.dy() : 0)); ctx.restore();
        });
        if (fase === 'cuenta') { const n = 3 - Math.floor(ahora() - cuenta0); ctx.save(); ctx.font = 'bold 40px Courier New'; ctx.textAlign = 'center'; ctx.fillStyle = '#000'; ctx.fillText(n > 0 ? n : '¡YA!', p.px + 18, p.py - 18); ctx.fillStyle = '#ffeb3b'; ctx.fillText(n > 0 ? n : '¡YA!', p.px + 16, p.py - 20); ctx.restore(); }
      },
      llegar() {
        if (fase !== 'corre') return;
        if (tramo === 'vueltas' && cur === 'patio' && ZONA(p.x, p.y) === ORDEN[sig]) {
          sig++;
          if (sig === 4) {
            sig = 0; vueltas++; snd('coin');
            if (vueltas >= VUELTAS) { tramo = 'piso3'; toast('🏃 ¡10 vueltas! Ahora sube al 3.er piso ⬆️'); }
            else toast('🏃 Vuelta ' + vueltas + '/' + VUELTAS);
          }
        }
        if (tramo === 'meta' && cur === 'patio' && ZONA(p.x, p.y) === 'NO') fin();
      },
      tick() {
        if (terminado) return;
        if (fase === 'cuenta') { if (ahora() - cuenta0 >= 3) { fase = 'corre'; t0 = ahora(); snd('levelup'); toast('🏁 ¡YA! Da 10 vueltas por el pasto alrededor de la cancha (pasa por las 4 esquinas)'); } return; }
        if (tramo === 'piso3' && cur === 'piso3') { tramo = 'jardin'; snd('coin'); toast('✅ ¡3.er piso! Ahora corre al JARDÍN 🌳'); }
        if (tramo === 'jardin' && cur === 'jardin') { tramo = 'meta'; snd('coin'); toast('✅ ¡Jardín! Vuelve al patio a la meta 🏁 (esquina del profe Tomás)'); }
        RIVALES.forEach(r => { if (!llegaron.has(r.nombre) && tiempo() >= r.total) { llegaron.add(r.nombre); toast('🏁 ' + r.nombre + ' llegó a la meta'); } });
        if (tiempo() > 900) { terminado = true; L.terminarMapa(); toast('⏰ La carrera terminó: ¡pasaron 15 minutos!'); }
      },
      guionNpc(s) {
        if (s !== 'patio') return null;
        return { go: true, lines: [fase === 'cuenta' ? '¡Atención, preparados…!' : '¡Corre, corre! 🏃 Vas en el puesto ' + puesto() + '°.',
          tramo === 'vueltas' ? 'Llevas ' + vueltas + ' de ' + VUELTAS + ' vueltas. Corre por el pasto alrededor de la cancha y pasa por las 4 esquinas (la que brilla es la siguiente).' :
            tramo === 'piso3' ? '¡Ya diste las 10 vueltas! Sube al 3.er piso.' : tramo === 'jardin' ? 'Ahora corre al jardín 🌳 (portón de la derecha del patio).' : '¡Vuelve a la meta 🏁, aquí en mi esquina!'] };
      },
      cancelar() { terminado = true; }
    };
    function fin() {
      if (terminado) return;
      terminado = true; L.terminarMapa();
      const t = tiempo(), pos = 1 + RIVALES.filter(r => r.total < t).length, gano = pos === 1;
      const tabla = RIVALES.map(r => ({ n: r.nombre, t: r.total })).concat([{ n: 'Tú', t }]).sort((a, b) => a.t - b.t).map((r, i) => (i + 1) + '° ' + r.n + ' · ' + fmt(r.t)).join('<br>');
      resultado({ gano, mision: 'patio_carrera', puntaje: Math.round(t), menorEsMejor: true, emoji: gano ? '🥇🏃' : pos === 2 ? '🥈' : pos === 3 ? '🥉' : '🏃',
        tituloMG: '🏃 La gran carrera', titulo: gano ? '¡GANASTE LA CARRERA!' : 'Llegaste ' + pos + '°',
        html: tabla + '<br><br>' + (gano ? '¡Excelente resistencia! Correr fortalece el corazón y los pulmones. ❤️' : 'Para ganar tienes que llegar primero. Tip: con skate o patines (mantén ESPACIO o A) corres más rápido.') }, abrirCarrera);
    }
    L.iniciarMapa(juego);
    toast('🏁 La carrera empieza en 3 segundos…');
  }
  registrar('patio_carrera', abrirCarrera);

  // =============================================================================================
  //  🧽 LIMPIEZA CONTRA RELOJ (baños) · párate sobre cada mancha y aprieta A tres veces (60 s)
  // =============================================================================================
  function abrirLimpieza() {
    if (cur !== 'banos') { toast('Esta misión es en los baños 🚻'); return; }
    const TIPOS = [['barro', '#6b4a2b', '🟤'], ['charco', '#5dade2', '💧'], ['papel', '#ecf0f1', '🧻']];
    const sucios = alAzar('banos', 9, 2).map(([x, y], i) => ({ x, y, tipo: TIPOS[i % 3], fr: 0, ok: false }));
    const t0 = ahora(), LIM = 60; let terminado = false, fx = [];
    const falta = () => sucios.filter(s => !s.ok).length;
    const juego = {
      id: 'banos_limpieza', sector: 'banos', nombre: 'Limpieza contra reloj',
      hud: () => '🧽 ' + (sucios.length - falta()) + '/' + sucios.length + ' · ⏱️ ' + fmt(Math.max(0, LIM - (ahora() - t0))),
      dibujar() {
        if (cur !== 'banos') return;
        sucios.forEach((s, i) => {
          if (s.ok) return;
          const X = s.x * T, Y = s.y * T, a = 1 - s.fr / 3 * 0.6;
          ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = s.tipo[1];
          ctx.beginPath(); ctx.ellipse(X + 16, Y + 20, 13, 8, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(X + 8, Y + 14, 5, 4, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(X + 25, Y + 25, 4, 3, 0, 0, 7); ctx.fill();
          ctx.restore();
          if (s.tipo[0] === 'papel') { rect(X + 9, Y + 14, 12, 9, '#fff'); rect(X + 11, Y + 17, 8, 1, '#bbb'); }
          emo('✦', X + 26, Y + 8 + Math.sin(frame / 8 + i) * 2, 10);
        });
      },
      arriba() { fx.forEach(f => { f.t++; ctx.save(); ctx.globalAlpha = Math.max(0, 1 - f.t / 40); emo('✨', f.x + 16, f.y - f.t / 2, 16); ctx.restore(); }); fx = fx.filter(f => f.t < 40); },
      accion() {
        if (cur !== 'banos') return false;
        const [dx, dy] = V[p.dir];
        const s = sucios.find(s => !s.ok && ((s.x === p.x && s.y === p.y) || (s.x === p.x + dx && s.y === p.y + dy)));
        if (!s) return false;
        s.fr++; fx.push({ x: s.x * T, y: s.y * T, t: 0 }); snd('click');
        if (s.fr >= 3) { s.ok = true; snd('pickup'); toast('🧽 ¡Limpio! ' + (sucios.length - falta()) + '/' + sucios.length); }
        if (!falta()) {
          terminado = true; L.terminarMapa();
          const t = ahora() - t0;
          resultado({ gano: true, mision: 'banos_limpieza', puntaje: Math.round(t), menorEsMejor: true, emoji: '🧽✨', tituloMG: '🧽 Limpieza contra reloj',
            texto: '¡Dejaste el baño impecable en ' + fmt(t) + '! Un baño limpio evita enfermedades. Y recuerda: si todos lo cuidamos, el trabajo del auxiliar de aseo es mucho más fácil. 💙' }, abrirLimpieza);
        }
        return true;
      },
      tick() {
        if (terminado) return;
        if (ahora() - t0 > LIM) {
          terminado = true; L.terminarMapa();
          resultado({ gano: false, emoji: '⏰', tituloMG: '🧽 Limpieza contra reloj', texto: 'Se acabó el tiempo: limpiaste ' + (sucios.length - falta()) + ' de ' + sucios.length + ' zonas. Párate sobre cada mancha (o mírala) y aprieta ESPACIO o A tres veces. ¡Rápido!' }, abrirLimpieza);
        }
      },
      guionNpc(s) { return s === 'banos' ? { go: true, lines: ['¡Rápido! Te faltan ' + falta() + ' zonas sucias. 🧽 Párate sobre cada mancha y aprieta ESPACIO (o A) tres veces.'] } : null; },
      cancelar() { terminado = true; }
    };
    L.iniciarMapa(juego);
    toast('🧽 ¡Limpia las ' + sucios.length + ' zonas sucias en 60 segundos! Párate encima y aprieta A tres veces');
  }
  registrar('banos_limpieza', abrirLimpieza);

  // =============================================================================================
  //  📚 LIBROS PERDIDOS · 5 libros repartidos por el colegio; llévaselos a la secretaria
  // =============================================================================================
  const llave = id => { if (typeof LLAVES === 'undefined') return true; const l = LLAVES.find(k => k.id === id); return !l || llaveAbierta(l); };
  const aula = id => { if (typeof PUERTAS === 'undefined') return true; const d = PUERTAS.find(k => k.id === id); return !!d && puertaAbierta(d); };
  const patioOk = () => llave('primerpiso') && llave('patio');
  const LUGARES_LIBROS = [
    { map: 'sala', nombre: 'la sala de Matemática', ok: () => aula('matematica'), libro: '📐 Geometría para todos' },
    { map: 'lenguaje', nombre: 'la sala de Lenguaje', ok: () => aula('lenguaje'), libro: '📖 Cuentos chilenos' },
    { map: 'ingles', nombre: 'el aula de Inglés', ok: () => aula('ingles'), libro: '🗣️ English for Kids' },
    { map: 'fisica', nombre: 'el aula de Física', ok: () => aula('fisica'), libro: '🌎 ¿Por qué tiembla?' },
    { map: 'artes', nombre: 'el taller de Artes', ok: () => aula('artes'), libro: '🎨 Grandes pintores' },
    { map: 'edfisica', nombre: 'el gimnasio', ok: () => aula('edfisica'), libro: '🏅 Reglas de los deportes' },
    { map: 'psicologia', nombre: 'la sala de Psicología', ok: patioOk, libro: '💚 Mis emociones' },
    { map: 'psicopedagogia', nombre: 'la sala de Psicopedagogía', ok: patioOk, libro: '🧩 Aprender jugando' },
    { map: 'capilla', nombre: 'la capilla', ok: patioOk, libro: '🕊️ Historias de bondad' },
    { map: 'piso3', nombre: 'el pasillo del 3.er piso', ok: () => true, libro: '🦺 Manual de seguridad' }
  ];
  function abrirLibros() {
    const disp = LUGARES_LIBROS.filter(l => MAPS[l.map] && l.ok());
    const elegidos = disp.sort(() => Math.random() - 0.5).slice(0, 5);
    const libros = elegidos.map(l => { const c = alAzar(l.map, 1, 1)[0] || [7, 5]; return { m: l.map, lugar: l.nombre, nombre: l.libro, x: c[0], y: c[1], ok: false }; });
    const t0 = ahora(); let terminado = false;
    const falta = () => libros.filter(b => !b.ok);
    const juego = {
      id: 'bib_libros', sector: 'biblioteca', nombre: 'Libros perdidos',
      hud: () => '📚 ' + (libros.length - falta().length) + '/' + libros.length + (falta().length ? '' : ' · ¡a la secretaria!'),
      dibujar() {
        libros.forEach((b, i) => {
          if (b.ok || b.m !== cur) return;
          const X = b.x * T, Y = b.y * T, bob = Math.round(Math.sin(frame / 10 + i) * 2);
          halo(X, Y, '#ffeaa7'); rect(X + 8, Y + 12 + bob, 16, 12, '#8e44ad'); rect(X + 10, Y + 12 + bob, 14, 10, '#c39bd3'); rect(X + 8, Y + 12 + bob, 3, 12, '#5b2c6f');
        });
      },
      llegar() {
        const b = libros.find(b => !b.ok && estoyEn(b.m, b.x, b.y));
        if (!b) return;
        b.ok = true; snd('pickup');
        toast('📚 Encontraste «' + b.nombre + '» ' + (libros.length - falta().length) + '/' + libros.length + (falta().length ? '' : ' · ¡Llévaselos a la secretaria!'));
      },
      guionNpc(s) {
        if (s !== 'biblioteca') return null;
        if (falta().length) return { go: true, lines: ['Todavía faltan ' + falta().length + ' libros. 📚 Búscalos en: ' + falta().map(b => b.lugar).join(', ') + '.', 'Brillan un poquito, ¡así los encuentras más fácil! ✨'] };
        return { go: false, lines: ['¡Encontraste los ' + libros.length + ' libros! 📚✨ Muchas gracias.', 'Cuando un libro vuelve a su lugar, otro compañero lo puede leer. ¡Cuidar los libros es cuidar el conocimiento!'],
          onEnd: () => {
            terminado = true; L.terminarMapa();
            const t = ahora() - t0;
            resultado({ gano: true, mision: 'bib_libros', puntaje: Math.round(t), menorEsMejor: true, emoji: '📚✨', tituloMG: '📚 Libros perdidos',
              texto: 'Devolviste los ' + libros.length + ' libros en ' + fmt(t) + ': ' + libros.map(b => b.nombre).join(' · ') + '.' }, abrirLibros);
          } };
      },
      cancelar() { terminado = true; }
    };
    L.iniciarMapa(juego);
    say('Secretaria', ['¡Ay, qué problema! 📚 Algunos compañeros se llevaron libros y los dejaron repartidos por el colegio.',
      'Faltan ' + libros.length + ' libros. Están en: ' + libros.map(b => b.lugar).join(', ') + '.',
      'Camina sobre cada libro para recogerlo (brillan un poquito ✨) y después tráemelos aquí. ¡Gracias!']);
  }
  registrar('bib_libros', abrirLibros);

  // =============================================================================================
  //  🪑 ORDENAR LAS SILLAS · mira cada silla caída y aprieta A para dejarla en su lugar
  // =============================================================================================
  const PUESTOS = [[1, 3], [1, 4], [7, 4], [1, 7], [1, 8], [5, 8]];
  // Biblioteca vacía durante la misión de las sillas: se guardan los estudiantes y se devuelven al terminar o abandonar
  let estudiantesGuardados = null;
  function vaciarBiblioteca() {
    const M = MAPS.biblioteca; if (!M || estudiantesGuardados) return;
    estudiantesGuardados = (M.npcs || []).filter(n => n.name !== 'Secretaria');
    M.npcs = (M.npcs || []).filter(n => n.name === 'Secretaria');
  }
  function volverEstudiantes() {
    const M = MAPS.biblioteca; if (!M || !estudiantesGuardados) return;
    const ocupada = (x, y) => p.x === x && p.y === y && cur === 'biblioteca';
    estudiantesGuardados.forEach(n => {                    // vuelven a su puesto de siempre (si el jugador está ahí, al lado)
      const hx = n.hx !== undefined ? n.hx : n.x, hy = n.hy !== undefined ? n.hy : n.y;
      n.x = hx; n.y = hy; n.px = hx * T; n.py = hy * T; n.mv = false;
      if (ocupada(hx, hy)) { n.y = hy + 1; n.py = n.y * T; }
    });
    M.npcs = M.npcs.concat(estudiantesGuardados);
    estudiantesGuardados = null;
  }
  function abrirSillas() {
    if (cur !== 'biblioteca') { toast('Esta misión es en la biblioteca 📚'); return; }
    // Mientras se ordenan las sillas, la biblioteca queda VACÍA: solo se queda la secretaria en su escritorio
    vaciarBiblioteca();
    const caidas = alAzar('biblioteca', PUESTOS.length, 2, (x, y) => !PUESTOS.some(q => q[0] === x && q[1] === y));
    const sillas = caidas.map((c, i) => ({ x: c[0], y: c[1], px: c[0] * T, py: c[1] * T, dest: PUESTOS[i], ok: false, anim: 0 }));
    const t0 = ahora(); let terminado = false;
    const falta = () => sillas.filter(s => !s.ok).length;
    const juego = {
      id: 'bib_sillas', sector: 'biblioteca', nombre: 'Ordenar las sillas',
      hud: () => '🪑 ' + (sillas.length - falta()) + '/' + sillas.length,
      dibujar() {
        if (cur !== 'biblioteca') return;
        sillas.forEach(s => {
          if (!s.ok) { ctx.save(); ctx.globalAlpha = 0.35; ctx.strokeStyle = '#fff'; ctx.setLineDash([4, 3]); ctx.strokeRect(s.dest[0] * T + 6, s.dest[1] * T + 4, 20, 24); ctx.restore(); }
          if (s.anim > 0 && s.anim < 1) { s.anim = Math.min(1, s.anim + 0.05); s.px += (s.dest[0] * T - s.px) * 0.25; s.py += (s.dest[1] * T - s.py) * 0.25; }
          if (s.anim >= 1) { s.px = s.dest[0] * T; s.py = s.dest[1] * T; }
          silla(s.px, s.py, !s.ok);
          if (!s.ok) emo('❗', s.px + 26, s.py + 6 + Math.sin(frame / 8) * 2, 11);
        });
      },
      accion() {
        if (cur !== 'biblioteca') return false;
        const [dx, dy] = V[p.dir];
        const s = sillas.find(s => !s.ok && ((s.x === p.x + dx && s.y === p.y + dy) || (s.x === p.x && s.y === p.y)));
        if (!s) return false;
        s.ok = true; s.anim = 0.01; snd('pickup');
        toast('🪑 Silla ordenada ' + (sillas.length - falta()) + '/' + sillas.length);
        if (!falta()) {
          terminado = true;
          setTimeout(() => {
            L.terminarMapa(); volverEstudiantes();
            const t = ahora() - t0;
            resultado({ gano: true, mision: 'bib_sillas', puntaje: Math.round(t), menorEsMejor: true, emoji: '🪑✨', tituloMG: '🪑 Ordenar las sillas',
              texto: '¡La biblioteca quedó ordenada en ' + fmt(t) + '! Dejar las sillas en su lugar ayuda a que todos encuentren dónde estudiar y evita tropiezos.' }, abrirSillas);
          }, 700);
        }
        return true;
      },
      guionNpc(s) { return s === 'biblioteca' ? { go: true, lines: ['Te faltan ' + falta() + ' sillas por ordenar. 🪑 Mira cada silla caída y aprieta ESPACIO (o A).'] } : null; },
      cancelar() { terminado = true; volverEstudiantes(); }
    };
    L.iniciarMapa(juego);
    say('Secretaria', ['¡Mira cómo quedaron las sillas después del recreo! 😩 Hay ' + sillas.length + ' sillas tiradas.',
      'Les pedí a todos que salieran un momento para que puedas ordenar tranquilo. 🚪',
      'Acércate a cada una, mírala y aprieta ESPACIO (o el botón A): la levantarás y quedará en su lugar junto a las mesas. 🪑']);
  }
  registrar('bib_sillas', abrirSillas);

  // =============================================================================================
  //  🤫 SHHH… ¡SILENCIO! · haz callar a los que conversan (1 minuto, mínimo 10)
  // =============================================================================================
  function abrirSilencio() {
    if (cur !== 'biblioteca') { toast('Esta misión es en la biblioteca 📚'); return; }
    const alumnos = (MAPS.biblioteca.npcs || []).filter(n => n.name !== 'Secretaria');
    const FRASES = ['bla bla bla 🗣️', '¿viste el partido? ⚽', 'jajaja 😂', '¡oye, oye! 📢', 'psst… ¿y la tarea?', '¡mira mi celular! 📱'];
    const t0 = ahora(), LIM = 60, META = 10;
    let callados = 0, prox = 0.5, terminado = false, fx = [];
    const hablando = new Map();
    // termina cuando se acaba el minuto o cuando llega a la meta (lo que pase primero)
    function terminar() {
      if (terminado) return;
      terminado = true; hablando.clear(); L.terminarMapa();
      const t = Math.min(LIM, ahora() - t0), gano = callados >= META;
      resultado({ gano, mision: 'bib_silencio', puntaje: Math.round(t), menorEsMejor: true, emoji: gano ? '🤫📚' : '🗣️', tituloMG: '🤫 Shhh… ¡silencio!',
        texto: gano ? '¡Hiciste callar a ' + META + ' compañeros en ' + fmt(t) + '! La biblioteca quedó en silencio para estudiar. En la biblioteca se habla bajito o no se habla: así todos pueden concentrarse.'
          : 'Se acabó el minuto: hiciste callar a ' + callados + ' de ' + META + ' compañeros. Busca a los que tienen un globo de diálogo, mírales y aprieta A. ¡Inténtalo de nuevo!' }, abrirSilencio);
    }
    const juego = {
      id: 'bib_silencio', sector: 'biblioteca', nombre: 'Shhh… ¡silencio!',
      hud: () => '🤫 ' + callados + '/' + META + ' · ⏱️ ' + fmt(Math.max(0, LIM - (ahora() - t0))),
      arriba() {
        if (cur !== 'biblioteca') return;
        hablando.forEach((h, n) => { const nx = n.px !== undefined ? n.px : n.x * T, ny = n.py !== undefined ? n.py : n.y * T; drawBubble(h.frase, nx + 16, ny - 2); });
        fx.forEach(f => { f.t++; ctx.save(); ctx.globalAlpha = Math.max(0, 1 - f.t / 45); emo('🤫', f.x + 16, f.y - 4 - f.t / 3, 18); ctx.restore(); }); fx = fx.filter(f => f.t < 45);
      },
      tick() {
        if (terminado) return;
        const t = ahora() - t0;
        hablando.forEach((h, n) => { if (t > h.hasta) hablando.delete(n); });
        if (t >= prox && hablando.size < 4) {
          prox = t + Math.max(1.1, 2.2 - t / 60);
          const libres = alumnos.filter(n => !hablando.has(n));
          const n = libres[Math.floor(Math.random() * libres.length)];
          if (n) hablando.set(n, { frase: FRASES[Math.floor(Math.random() * FRASES.length)], hasta: t + 5.5 });
        }
        if (t > LIM) terminar();
      },
      accion() {
        if (cur !== 'biblioteca') return false;
        const n = facingNpc();
        if (!n || n.name === 'Secretaria') return false;
        if (hablando.has(n)) {
          hablando.delete(n); callados++; snd('pickup'); fx.push({ x: n.px !== undefined ? n.px : n.x * T, y: n.py !== undefined ? n.py : n.y * T, t: 0 }); toast('🤫 ¡Shhh! ' + callados + '/' + META);
          if (callados >= META) setTimeout(terminar, 500);   // ¡meta cumplida antes del minuto! se termina altiro
        }
        else toast('📖 ' + n.name + ' está estudiando en silencio. ¡Busca a los que conversan!');
        return true;
      },
      guionNpc(s) { return s === 'biblioteca' ? { go: true, lines: ['Llevas ' + callados + ' de ' + META + '. 🤫 ¡Busca a los que conversan (tienen un globo de diálogo), mírales y aprieta A!'] } : null; },
      cancelar() { terminado = true; hablando.clear(); }
    };
    L.iniciarMapa(juego);
    toast('🤫 ¡1 minuto! Mira a quien conversa (globo de diálogo) y aprieta ESPACIO o A');
  }
  registrar('bib_silencio', abrirSilencio);

  // =============================================================================================
  //  🗑️ BIBLIOTECA LIMPIA · van apareciendo papeles y basura: recógelos todos antes de 1 minuto
  // =============================================================================================
  function abrirLimpia() {
    if (cur !== 'biblioteca') { toast('Esta misión es en la biblioteca 📚'); return; }
    const TOTAL = 12, LIM = 60, BASURA = ['🧻', '🍬', '📄', '🥤', '🍌', '✏️'];
    const pos = alAzar('biblioteca', TOTAL, 2);
    const items = pos.map((c, i) => ({ x: c[0], y: c[1], e: BASURA[i % BASURA.length], aparece: i * 3.6, ok: false }));
    const t0 = ahora(); let terminado = false;
    const vis = () => { const t = ahora() - t0; return items.filter(it => !it.ok && t >= it.aparece); };
    const juntos = () => items.filter(it => it.ok).length;
    const juego = {
      id: 'bib_limpia', sector: 'biblioteca', nombre: 'Biblioteca limpia',
      hud: () => '🗑️ ' + juntos() + '/' + items.length + ' · ⏱️ ' + fmt(Math.max(0, LIM - (ahora() - t0))),
      dibujar() {
        if (cur !== 'biblioteca') return;
        vis().forEach((it, i) => { halo(it.x * T, it.y * T); emo(it.e, it.x * T + 16, it.y * T + 26 + Math.round(Math.sin(frame / 10 + i) * 1.5), 18); });
      },
      llegar() {
        if (cur !== 'biblioteca') return;
        const it = vis().find(it => it.x === p.x && it.y === p.y);
        if (!it) return;
        it.ok = true; snd('pickup');
        if (juntos() === items.length) {
          terminado = true; L.terminarMapa();
          const t = ahora() - t0;
          resultado({ gano: true, mision: 'bib_limpia', puntaje: Math.round(t), menorEsMejor: true, emoji: '🗑️✨', tituloMG: '🗑️ Biblioteca limpia',
            texto: '¡Recogiste toda la basura en ' + fmt(t) + '! Una biblioteca limpia cuida los libros y es más agradable para estudiar. No comas sobre los libros y usa los basureros. 📚' }, abrirLimpia);
        } else toast('🗑️ ' + juntos() + '/' + items.length);
      },
      tick() {
        if (terminado) return;
        if (ahora() - t0 > LIM) {
          terminado = true; L.terminarMapa();
          resultado({ gano: false, emoji: '⏰', tituloMG: '🗑️ Biblioteca limpia', texto: 'Se acabó el minuto: recogiste ' + juntos() + ' de ' + items.length + '. La basura va apareciendo de a poco: ¡muévete rápido por toda la biblioteca!' }, abrirLimpia);
        }
      },
      guionNpc(s) { return s === 'biblioteca' ? { go: true, lines: ['¡Llevas ' + juntos() + ' de ' + items.length + '! 🗑️ Camina sobre cada papel o basura para recogerla.'] } : null; },
      cancelar() { terminado = true; }
    };
    L.iniciarMapa(juego);
    toast('🗑️ ¡Recoge las ' + TOTAL + ' basuras que irán apareciendo! Tienes 1 minuto');
  }
  registrar('bib_limpia', abrirLimpia);
})();
