// ===== 🐾 MASCOTAS · parte del juego =====
// Se carga después del script principal de index.html:  <script src="mascotas.js"></script>
//  · La mascota activa te SIGUE por todo el colegio (camina por donde pasaste). Las aves y el dragón vuelan.
//  · Si tiene hambre aparece un globito 🍖 sobre ella y avisos en pantalla. Si se queda sin comida, muere (🪦).
//  · Kiosko del patio: sección «🐾 MASCOTAS» (📝 + 💎) y «🥣 COMIDA PARA MASCOTAS» (solo 📝).
//  · Menú ☰: «🐾 MIS MASCOTAS» para darles comida, elegir cuál te sigue o despedirte de una que murió.
//  · 🦄 UNICORNIO: se puede MONTAR (menú ☰ › 🏇 Montar). Arriba de él caminas un poco más rápido y, manteniendo ESPACIO
//    (o el botón A en celular/tablet), GALOPAS rapidísimo dejando un arcoíris. index.html usa MASCOTAS.montado() y alturaJinete().
//  · 🌐 Multijugador: MASCOTAS.mia() viaja con tu ropa y MASCOTAS.otro() dibuja la mascota o el unicornio de los demás (public/multijugador.js).
// Servidor: mascotas.js. Usa del juego: rect, ctx, frame, p, cur, me, toast, drawHud, renderShop, renderMenu, esc, $.
(function () {
  'use strict';
  if (typeof drawPerson !== 'function' || window.MASCOTAS) return;
  const DIA = 864e5;
  let cat = { mascotas: [], comidas: [], diasMax: 7 };
  fetch('/api/mascotas/catalogo').then(r => r.json()).then(d => { cat = d; }).catch(() => {});
  const def = id => cat.mascotas.find(m => m.id === id) || { icon: '🐾', name: id };
  const escM = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const datos = () => (me && me.mascotas) || { activa: null, comida: {}, lista: [] };
  const restante = m => m && m.enGranja ? Math.max(DIA, m.restanteMs || 0) : Math.max(0, (m.hasta || 0) - Date.now());   // 🏡 en la granja la comida está en pausa
  const viva = m => m && !m.muertaAt && restante(m) > 0;
  const estado = m => m && m.enGranja && !m.muertaAt ? 'granja' : !viva(m) ? 'muerta' : restante(m) < DIA / 2 ? 'mucha_hambre' : restante(m) < DIA ? 'hambre' : restante(m) > 4 * DIA ? 'llena' : 'bien';
  function tiempo(ms) {
    const d = Math.floor(ms / DIA), h = Math.floor(ms % DIA / 36e5), mi = Math.floor(ms % 36e5 / 6e4);
    return d ? d + ' día' + (d === 1 ? '' : 's') + (h ? ' ' + h + ' h' : '') : h ? h + ' h ' + mi + ' min' : mi + ' min';
  }

  // ------------------------------------------------------------------ SPRITES (16 × 16, mirando a la derecha; se reflejan para la izquierda)
  function spr(id, x, y, izq, mueve, t) {
    const P = (dx, dy, w, h, c) => rect(izq ? x + 16 - dx - w : x + dx, y + dy, w, h, c);
    const pata = mueve ? (t >> 3 & 1) : 0;
    if (id === 'perro') {
      const c = '#b5793c', o = '#6b4423', cl = '#f0d9b5', cola = mueve ? 0 : (t >> 2 & 1);
      P(1, 6 + cola, 3, 2, c); P(3, 8, 9, 5, c); P(4, 11, 7, 2, cl);
      P(4, 12 + pata, 2, 3, c); P(9, 13 - pata, 2, 3, c); P(4, 14 + pata, 2, 1, o); P(9, 15 - pata, 2, 1, o);
      P(9, 3, 6, 6, c); P(13, 6, 3, 3, cl); P(15, 6, 1, 1, '#111'); P(9, 3, 2, 5, o); P(12, 5, 1, 1, '#111');
      if (!mueve && (t >> 5 & 1)) P(14, 9, 1, 2, '#e57373');                         // lengüita
    } else if (id === 'gato') {
      const c = '#f39c12', o = '#c0640a', cl = '#fff3e0', cola = Math.round(Math.sin(t / 10));
      P(1, 3 + cola, 2, 6, c); P(1, 2 + cola, 2, 1, o); P(3, 8, 9, 5, c); P(5, 8, 1, 4, o); P(8, 8, 1, 4, o);
      P(4, 12 + pata, 2, 3, c); P(9, 13 - pata, 2, 3, c); P(4, 14 + pata, 2, 1, cl); P(9, 15 - pata, 2, 1, cl);
      P(9, 3, 6, 6, c); P(9, 1, 2, 2, c); P(13, 1, 2, 2, c); P(10, 2, 1, 1, '#f8a5c2'); P(13, 2, 1, 1, '#f8a5c2');
      P(11, 6, 4, 3, cl); P(14, 6, 1, 1, '#f48fb1');
      if ((t % 150) < 8) P(12, 5, 2, 1, '#111'); else { P(12, 4, 2, 2, '#7cb342'); P(13, 4, 1, 2, '#111'); }   // parpadeo lento
      P(15, 7, 1, 1, '#fff'); P(15, 8, 1, 1, '#fff');                                // bigotes
    } else if (id === 'conejo') {
      const c = '#f5f5f5', o = '#d5d5d5', ro = '#f8a5c2';
      P(3, 9, 2, 2, '#fff'); P(4, 8, 8, 6, c); P(5, 12, 6, 2, o);
      P(5, 13, 3, 2, c); P(9, 13, 3, 2, c);
      P(9, 5, 6, 5, c); P(10, 0, 2, 6, c); P(13, 1, 2, 5, c); P(10, 1, 1, 4, ro); P(13, 2, 1, 3, ro);
      P(13, 7, 1, 1, '#111'); P(15, 8, 1, 1, ro);
    } else if (id === 'ave') {
      const c = '#3498db', o = '#1f6fa8', am = '#f1c40f', ala = (t >> 2 & 1);
      P(3, 7, 3, 2, o); P(5, 6, 7, 5, c); P(6, 9, 5, 2, am);
      P(10, 3, 5, 5, c); P(15, 5, 1, 2, '#e67e22'); P(14, 5, 1, 2, '#e67e22'); P(12, 4, 1, 1, '#111');
      if (ala) P(6, 2, 5, 4, o); else P(6, 8, 5, 3, o);                               // aleteo
      P(7, 11, 1, 2, '#e67e22'); P(10, 11, 1, 2, '#e67e22');
    } else if (id === 'pulga') {
      const c = '#6b4423', o = '#3e2614';
      P(6, 11, 5, 3, c); P(10, 10, 2, 2, c); P(11, 10, 1, 1, '#ff5252'); P(7, 11, 2, 1, '#8d6e63');
      P(5, 14, 1, 2, o); P(8, 14, 1, 2, o); P(10, 14, 2, 2, o); P(12, 13, 2, 1, o);   // patas largas de saltar
    } else if (id === 'ajolote') {
      const c = '#ffafcc', o = '#ff5d8f', cl = '#ffe0ec', cola = Math.round(Math.sin(t / 8));
      P(0, 10 + cola, 3, 2, cl); P(2, 10, 9, 4, c); P(3, 13, 7, 1, cl);
      P(3, 14, 2, 1 + pata, c); P(8, 14, 2, 2 - pata, c);
      P(9, 7, 6, 6, c); P(9, 6, 1, 2, o); P(10, 5, 1, 2, o); P(14, 5, 1, 2, o); P(15, 6, 1, 2, o); P(9, 9, 1, 2, o);   // branquias de plumita
      P(12, 9, 1, 1, '#111'); P(14, 9, 1, 1, '#111'); P(12, 11, 3, 1, '#c2185b');
    } else if (id === 'dino') {
      const c = '#2ecc71', o = '#1e8449', cl = '#a9dfbf';
      P(0, 9, 5, 2, c); P(3, 7, 7, 6, c); P(5, 10, 4, 3, cl); [2, 4, 6].forEach(dx => P(dx + 2, 6, 1, 1, o));
      P(4, 12 + pata, 2, 4, c); P(7, 13 - pata, 2, 3, c); P(4, 15 + pata, 2, 1, o); P(7, 15 - pata, 2, 1, o);
      P(8, 2, 7, 6, c); P(13, 6, 3, 2, c); P(11, 3, 2, 2, '#fff'); P(12, 3, 1, 2, '#111');
      P(13, 7, 3, 1, o); P(10, 9, 2, 1, c); P(11, 10, 1, 1, c);                       // bracitos cortos
    } else if (id === 'dragon') {
      const c = '#8e44ad', o = '#5b2c6f', al = '#c39bd3', cl = '#f5b041', ala = (t >> 2 & 1);
      P(0, 9, 4, 2, c); P(0, 8, 2, 1, o); P(3, 7, 7, 5, c); P(4, 10, 5, 2, cl);
      if (ala) { P(4, 2, 6, 5, al); P(5, 1, 3, 1, al); } else P(4, 8, 6, 3, al);
      P(9, 3, 6, 5, c); P(10, 1, 1, 2, '#f1c40f'); P(13, 1, 1, 2, '#f1c40f'); P(12, 4, 1, 1, '#111'); P(14, 6, 2, 1, o);
      P(5, 12, 2, 2, c); P(8, 12, 2, 2, c);
      if (t % 160 < 18) { P(16, 5, 3, 2, '#f39c12'); P(19, 4, 2, 3, '#e74c3c'); P(18, 5, 1, 1, '#ffeb3b'); }   // llamita
    } else if (id === 'unicornio') {
      const c = '#fbfbff', o = '#dfe6f0', ca = '#ff8fc7';
      ARCO.forEach((col, i) => P(0, 6 + i, 3, 1, col));                               // cola de arcoíris
      P(3, 7, 9, 5, c); P(4, 11, 7, 1, o);
      P(4, 12 + pata, 2, 3, c); P(9, 13 - pata, 2, 3, c); P(4, 14 + pata, 2, 1, ca); P(9, 15 - pata, 2, 1, ca);
      P(10, 3, 3, 6, c); P(11, 2, 5, 4, c); P(15, 4, 1, 2, '#f1f2f6'); P(13, 3, 1, 1, '#2d3436');
      P(13, 0, 1, 2, '#f6c90e'); P(12, 1, 1, 1, c);                                   // cuerno dorado y oreja
      ARCO.slice(0, 4).forEach((col, i) => P(9, 2 + i * 2, 2, 2, col));               // crin
    }
  }
  const VUELA = { ave: 1, dragon: 1 };
  const ARCO = ['#ff5c8a', '#ffb347', '#ffe66d', '#7bed9f', '#70a1ff', '#a29bfe'];
  const MONTABLE = { unicornio: 1 };

  // ------------------------------------------------------------------ 🦄 MONTAR EL UNICORNIO
  // Dibujo grande (en el espacio de 32 px del jugador). capa 'atras' = lo que queda detrás del jinete; 'delante' = lo que lo tapa.
  function montura(x, y, dir, capa, mueve, galopa, t) {
    const c = '#fbfbff', o = '#dfe6f0', ca = '#ff8fc7', oro = '#f6c90e', oroO = '#d4a20b', ojo = '#2d3436', silla = '#c0392b', sillaC = '#e74c3c';
    const fase = mueve ? (t >> (galopa ? 1 : 3) & 1) : 0;
    if (dir === 'left' || dir === 'right') {
      const L = dir === 'left', P = (dx, dy, w, h, col) => rect(L ? x + 32 - dx - w : x + dx, y + dy, w, h, col);
      if (capa === 'atras') {
        rect(x + 3, y + 29, 26, 3, 'rgba(0,0,0,.22)');                              // sombra
        [[6, 0], [10, 1], [20, 0], [24, 1]].forEach(([dx, k]) => {                    // patas (al galopar se recogen de a pares)
          const sube = mueve ? ((k ^ fase) ? 2 : 0) : 0, lejos = dx === 10 || dx === 24;
          P(dx, 23, 3, 6 - sube, lejos ? o : c); P(dx, 28 - sube, 3, 2, ca);
        });
        ARCO.forEach((col, i) => P(0 + (mueve ? (i + fase) % 2 : 0), 14 + i * 2, 5, 2, col));   // cola de arcoíris al viento
        P(5, 15, 22, 9, c); P(4, 16, 24, 7, c); P(6, 23, 20, 1, o);                  // cuerpo
        P(23, 8, 6, 9, c); P(26, 4, 8, 6, c); P(32, 7, 3, 4, '#f1f2f6'); P(33, 8, 1, 1, '#b2bec3');   // cuello, cabeza y hocico (asoman delante del jinete)
        P(29, 6, 2, 2, ojo); P(29, 6, 1, 1, '#fff'); P(26, 2, 2, 3, c); P(27, 3, 1, 1, ca);   // ojo y oreja
        P(29, 0, 2, 4, oro); P(30, -2, 1, 2, oro); P(29, 1, 2, 1, oroO); P(29, 3, 2, 1, oroO);   // cuerno
        ARCO.forEach((col, i) => P(22 + (i & 1), 4 + i * 2, 3, 2, col));             // crin
      } else {
        P(6, 15, 19, 8, c); P(6, 22, 19, 1, o);                                      // lomo (tapa las piernas del jinete)
        P(9, 13, 12, 4, silla); P(9, 13, 12, 1, sillaC); P(13, 17, 2, 4, '#7b4a1e'); P(12, 20, 4, 3, '#3d2b1f');   // silla, estribo y bota
        P(22, 10, 4, 7, c); ARCO.slice(3).forEach((col, i) => P(22, 10 + i * 2, 2, 2, col));   // cuello por delante de la silla
      }
      return;
    }
    if (dir === 'down') {                                                           // de frente: la cabeza va delante del jinete
      if (capa === 'atras') {
        rect(x + 5, y + 29, 22, 3, 'rgba(0,0,0,.22)');
        rect(x + 7, y + 24, 3, 4, o); rect(x + 22, y + 24, 3, 4, o);               // patas de atrás
        rect(x + 6, y + 14, 20, 11, c); rect(x + 5, y + 16, 22, 7, c); rect(x + 9, y + 13, 14, 4, silla);
        [[10, 0], [19, 1]].forEach(([dx, k]) => { const sube = mueve ? ((k ^ fase) ? 2 : 0) : 0; rect(x + dx, y + 23, 3, 6 - sube, c); rect(x + dx, y + 28 - sube, 3, 2, ca); });
      } else {
        rect(x + 6, y + 14, 20, 9, c); rect(x + 5, y + 16, 22, 6, c); rect(x + 6, y + 13, 20, 2, silla);   // pecho y hombros (tapan las piernas del jinete)
        rect(x + 5, y + 18, 3, 4, '#3d2b1f'); rect(x + 24, y + 18, 3, 4, '#3d2b1f');   // botas del jinete a los lados
        rect(x + 12, y + 13, 8, 10, c); rect(x + 11, y + 15, 10, 6, c); rect(x + 13, y + 20, 6, 3, '#f1f2f6');
        rect(x + 14, y + 21, 1, 1, '#b2bec3'); rect(x + 17, y + 21, 1, 1, '#b2bec3');
        rect(x + 12, y + 16, 2, 2, ojo); rect(x + 18, y + 16, 2, 2, ojo); rect(x + 12, y + 16, 1, 1, '#fff'); rect(x + 18, y + 16, 1, 1, '#fff');
        rect(x + 11, y + 11, 2, 3, c); rect(x + 19, y + 11, 2, 3, c);               // orejas
        ARCO.slice(0, 4).forEach((col, i) => rect(x + 13 + i * 2 - 1, y + 12, 2, 2, col));   // flequillo de arcoíris
        rect(x + 15, y + 6, 2, 6, oro); rect(x + 15, y + 8, 2, 1, oroO); rect(x + 15, y + 10, 2, 1, oroO);   // cuerno
      }
      return;
    }
    // de espaldas: la cabeza queda adelante (detrás del jinete) y el anca con la cola tapa sus piernas
    if (capa === 'atras') {
      rect(x + 5, y + 29, 22, 3, 'rgba(0,0,0,.22)');
      rect(x + 10, y + 22, 3, 5, o); rect(x + 19, y + 22, 3, 5, o);                // patas de adelante
      rect(x + 12, y + 6, 8, 10, c); rect(x + 11, y + 4, 2, 3, c); rect(x + 19, y + 4, 2, 3, c); rect(x + 15, y + 0, 2, 5, oro);   // cabeza, orejas y cuerno
      ARCO.forEach((col, i) => rect(x + 14, y + 6 + i * 2, 4, 2, col));             // crin
    } else {
      rect(x + 6, y + 15, 20, 10, c); rect(x + 5, y + 17, 22, 6, c); rect(x + 7, y + 12, 18, 4, silla); rect(x + 7, y + 12, 18, 1, sillaC);
      rect(x + 4, y + 16, 3, 5, '#3d2b1f'); rect(x + 25, y + 16, 3, 5, '#3d2b1f');   // botas del jinete a los lados
      [[8, 0], [21, 1]].forEach(([dx, k]) => { const sube = mueve ? ((k ^ fase) ? 2 : 0) : 0; rect(x + dx, y + 24, 3, 5 - sube, c); rect(x + dx, y + 28 - sube, 3, 2, ca); });
      ARCO.forEach((col, i) => rect(x + 14 + (mueve ? (i + fase) % 2 - 1 : 0), y + 17 + i * 2, 4, 2, col));   // cola
    }
  }
  function montadaActiva() {
    const d = datos(); if (!d.montada || !MONTABLE[d.activa]) return null;
    const m = d.lista.find(x => x.id === d.activa); return viva(m) ? m : null;
  }
  const galopando = () => typeof lastSpeed !== 'undefined' && p.moving && lastSpeed > 4;
  let estela = [];                                                                 // chispitas de arcoíris al galopar
  function dibujarMontura(capa) {
    const gal = galopando(), bote = gal ? (frame >> 1 & 1) : 0, y = Math.round(p.py) + bote, x = Math.round(p.px);
    if (capa === 'atras') {
      if (gal && frame % 2 === 0) {
        const [vx, vy] = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[p.dir] || [0, 0];
        estela.push({ x: x + 16 - vx * 16 + (Math.random() * 6 - 3), y: y + 20 - vy * 10 + (Math.random() * 6 - 3), c: ARCO[frame / 2 % ARCO.length | 0], v: 1, m: cur });
      }
      estela = estela.filter(s => s.m === cur && (s.v -= 0.04) > 0).slice(-50);
      estela.forEach(s => { ctx.globalAlpha = s.v; rect(s.x, s.y, 3, 3, s.c); ctx.globalAlpha = 1; });
    }
    montura(x, y, p.dir, capa, p.moving, gal, frame);
  }

  // ------------------------------------------------------------------ SEGUIR AL JUGADOR
  let rastro = [], mapa = null, pos = null, izq = false, mov = false, comiendo = null;
  const DIST = 30;   // una casilla detrás de ti
  function seguir() {
    if (mapa !== cur || !pos) {                                                      // al cambiar de sala aparece detrás tuyo
      mapa = cur; rastro = [];
      const [vx, vy] = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[p.dir] || [0, 1];
      pos = { x: p.px - vx * DIST, y: p.py - vy * DIST };
    }
    const u = rastro[rastro.length - 1];
    if (!u || u.x !== p.px || u.y !== p.py) { rastro.push({ x: p.px, y: p.py }); if (rastro.length > 120) rastro.shift(); }
    // busca hacia atrás en el rastro el punto que está a DIST píxeles del jugador
    let obj = null;
    for (let i = rastro.length - 1; i >= 0; i--) { const q = rastro[i]; if (Math.abs(q.x - p.px) + Math.abs(q.y - p.py) >= DIST) { obj = q; break; } }
    if (!obj) { mov = false; return; }
    const dx = obj.x - pos.x, dy = obj.y - pos.y, d = Math.abs(dx) + Math.abs(dy);
    mov = d > 0.5;
    if (Math.abs(dx) > 0.5) izq = dx < 0;
    const v = Math.max(1.5, d / 6);
    pos.x += Math.abs(dx) <= v ? dx : Math.sign(dx) * v;
    pos.y += Math.abs(dy) <= v ? dy : Math.sign(dy) * v;
  }
  // capa 'atras' (antes del jugador) mueve la mascota y la dibuja si va detrás; capa 'delante' (después) si va más abajo que tú
  function dibujar(capa) {
    if (montadaActiva()) { pos = null; dibujarMontura(capa); return; }   // 🦄 vas arriba: no te sigue, te lleva
    const d = datos(), m = d.activa && d.lista.find(x => x.id === d.activa);
    if (!m || !viva(m)) { pos = null; return; }
    if (capa !== 'delante') seguir();
    if (!pos || (pos.y > p.py) !== (capa === 'delante')) return;
    const id = m.id, vuela = VUELA[id];
    let x = Math.round(pos.x + 8), y = Math.round(pos.y + 14);
    if (vuela) y -= 12 + Math.round(Math.sin(frame / 9) * 2);
    if (id === 'conejo' && mov) y -= Math.round(Math.abs(Math.sin(frame / 5)) * 4);
    if (id === 'pulga') { const k = frame % 70; if (mov || k < 20) y -= Math.round(Math.sin((mov ? frame % 20 : k) / 20 * Math.PI) * (mov ? 8 : 14)); }
    rect(x + 3, Math.round(pos.y + 14) + 14, 10, 2, 'rgba(0,0,0,.22)');              // sombra en el suelo
    spr(id, x, y, izq, mov, frame);
    if (comiendo && comiendo.id === id && Date.now() < comiendo.hasta) {             // ¡ñam ñam! corazoncitos al comer
      ctx.save(); ctx.font = '9px sans-serif'; ctx.textAlign = 'center'; ctx.globalAlpha = 0.9;
      ctx.fillText('💗', x + 4, y - 2 - (frame % 30) / 4); ctx.fillText('💗', x + 13, y - 6 - ((frame + 15) % 30) / 4); ctx.restore();
      return;
    }
    const e = estado(m);
    if ((e === 'hambre' || e === 'mucha_hambre') && (frame >> 5 & 1 || e === 'mucha_hambre')) {   // globito de hambre
      rect(x + 4, y - 12, 13, 11, '#333'); rect(x + 5, y - 11, 11, 9, '#fff'); rect(x + 7, y - 2, 3, 2, '#fff');
      ctx.save(); ctx.font = '8px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🍖', x + 10.5, y - 6); ctx.restore();
    }
  }

  // ------------------------------------------------------------------ 🌐 MULTIJUGADOR: la mascota de los OTROS jugadores
  // mia(): lo que se manda a los demás junto con tu ropa ({ id, montada } o null) · otro(o, capa): dibuja la mascota/montura
  // de otro jugador (o = { x, y, d, w, l: { mascota } } de public/multijugador.js). La mascota normal lo sigue con su propio rastro.
  function mia() {
    const d = datos(), m = d.activa && d.lista.find(x => x.id === d.activa);
    if (!m || !viva(m)) return null;
    return { id: m.id, montada: !!(d.montada && MONTABLE[m.id]) };
  }
  const sigOtros = new WeakMap();
  function otro(o, capa) {
    const m = o && o.l && o.l.mascota; if (!m || !m.id) return;
    const px = Math.round(o.x), py = Math.round(o.y);
    if (m.montada && MONTABLE[m.id]) { montura(px, py, o.d || 'down', capa, !!o.w, false, frame); return; }
    let s = sigOtros.get(o);
    if (!s || s.id !== m.id) {                                                       // aparece una casilla detrás de su dueño
      const [vx, vy] = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[o.d] || [0, 1];
      s = { id: m.id, rastro: [], pos: { x: px - vx * DIST, y: py - vy * DIST }, izq: false, mov: false }; sigOtros.set(o, s);
    }
    if (capa === 'atras') {
      const u = s.rastro[s.rastro.length - 1];
      if (!u || u.x !== px || u.y !== py) { s.rastro.push({ x: px, y: py }); if (s.rastro.length > 120) s.rastro.shift(); }
      if (Math.abs(s.pos.x - px) + Math.abs(s.pos.y - py) > 160) { s.pos = { x: px, y: py }; s.rastro = []; }   // saltó lejos (escalera, teletransporte)
      let obj = null;
      for (let i = s.rastro.length - 1; i >= 0; i--) { const q = s.rastro[i]; if (Math.abs(q.x - px) + Math.abs(q.y - py) >= DIST) { obj = q; break; } }
      if (obj) {
        const dx = obj.x - s.pos.x, dy = obj.y - s.pos.y, dd = Math.abs(dx) + Math.abs(dy), v = Math.max(1.5, dd / 6);
        s.mov = dd > 0.5; if (Math.abs(dx) > 0.5) s.izq = dx < 0;
        s.pos.x += Math.abs(dx) <= v ? dx : Math.sign(dx) * v; s.pos.y += Math.abs(dy) <= v ? dy : Math.sign(dy) * v;
      } else s.mov = false;
    }
    if ((s.pos.y > py) !== (capa === 'delante')) return;                          // detrás o delante de su dueño, según dónde va
    let x = Math.round(s.pos.x + 8), y = Math.round(s.pos.y + 14);
    if (VUELA[m.id]) y -= 12 + Math.round(Math.sin(frame / 9) * 2);
    if (m.id === 'conejo' && s.mov) y -= Math.round(Math.abs(Math.sin(frame / 5)) * 4);
    rect(x + 3, Math.round(s.pos.y + 14) + 14, 10, 2, 'rgba(0,0,0,.22)');
    spr(m.id, x, y, s.izq, s.mov, frame);
  }
  const MONTADO_ALTO = 9;

  // ------------------------------------------------------------------ AVISOS DE HAMBRE Y MUERTE
  function avisos() {
    if (sessionStorage.getItem('rol') === 'profesor') return;
    const d = datos(); if (!d.lista.length) return;
    let vistas = {}; try { vistas = JSON.parse(localStorage.getItem('mascotasAvisos') || '{}'); } catch (e) {}
    const now = Date.now(), G = d.granja || {};
    if (G.aviso && G.aviso.at && !vistas['granja:' + G.aviso.at]) {          // 🏡 la granja venció y las mascotas salieron
      vistas['granja:' + G.aviso.at] = now;
      toast('🏡 Venció el mes de la granja y ' + (G.aviso.nombres || []).join(', ') + ' salió de ahí. ¡Ahora hay que alimentarlo! Renueva con el granjero de la 🏡 granja (' + (G.precio || 10) + ' 💎).');
      llamar('granja/aviso-visto', {});
      try { localStorage.setItem('mascotasAvisos', JSON.stringify(vistas)); } catch (e) {}
      return;
    }
    if (G.hasta > now && G.hasta - now < 3 * DIA && d.lista.some(m => m.enGranja) && now - (vistas['granja:pronto'] || 0) > 6 * 36e5) {
      vistas['granja:pronto'] = now;
      toast('🏡 La granja vence en ' + tiempo(G.hasta - now) + '. Si no la renuevas, tus mascotas saldrán y tendrás que alimentarlas. Habla con el granjero de la 🏡 granja (arriba a la izquierda del 🏕️ camping).');
      try { localStorage.setItem('mascotasAvisos', JSON.stringify(vistas)); } catch (e) {}
      return;
    }
    for (const m of d.lista) {
      if (m.enGranja) continue;
      const k = m.id + ':' + (m.compradaAt || 0), e = estado(m), info = def(m.id);
      if (e === 'muerta' && !vistas[k + ':m']) { vistas[k + ':m'] = now; toast('🪦 ' + m.nombre + ' ' + info.icon + ' murió de hambre… Despídete en el menú ☰ y recuerda darle comida a tus mascotas.'); break; }
      if ((e === 'hambre' || e === 'mucha_hambre') && now - (vistas[k + ':h'] || 0) > 10 * 6e4) { vistas[k + ':h'] = now; toast('🍖 ¡' + m.nombre + ' ' + info.icon + ' tiene hambre! Le queda comida para ' + tiempo(restante(m)) + '. Dale comida desde el menú ☰.'); break; }
    }
    try { localStorage.setItem('mascotasAvisos', JSON.stringify(vistas)); } catch (e) {}
  }
  setTimeout(avisos, 6000); setInterval(avisos, 60000);

  // ------------------------------------------------------------------ LLAMADAS AL SERVIDOR
  async function llamar(ruta, body, msgEl) {
    try {
      const r = await fetch('/api/mascotas/' + ruta, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ userId: localStorage.getItem('rpgUserId') }, body)) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || 'Error de conexión');
      me = d.player; try { drawHud(); } catch (e) {}
      if (window.SND) try { SND.play(ruta === 'comprar' || ruta === 'comida' ? 'buy' : 'click'); } catch (e) {}
      if (msgEl) msgEl.textContent = d.message || '';
      if (ruta === 'comprar' || ruta === 'activa' || ruta === 'granja/retirar' || ruta === 'granja/dejar') pos = null;
      return d;
    } catch (e) { if (msgEl) msgEl.textContent = '⚠️ ' + e.message; return null; }
  }
  function miniCanvas(id, escala) {
    const c = document.createElement('canvas'); c.width = 20; c.height = 20; c.className = 'mascCv';
    c.style.width = c.style.height = (20 * (escala || 2)) + 'px';
    const g = c.getContext('2d'), old = ctx; ctx = g;
    try { spr(id, 2, 2, false, false, 8); } finally { ctx = old; }
    return c;
  }

  // ------------------------------------------------------------------ KIOSKO: mascotas y comida
  const css = document.createElement('style');
  css.textContent = `
    .mascCv{image-rendering:pixelated;display:block;margin:0 auto}
    .sc.masc{background:linear-gradient(160deg,#1e4d3a,#2a3a6a);border-color:#7ef9d8}
    .sc.comi{background:linear-gradient(160deg,#5a3a1a,#3d2a52);border-color:#f0a500}
    .sTit.masc{color:#7ef9d8;border-color:#7ef9d8}
    .sTit.comi{color:#ffcf6b;border-color:#f0a500}
    .pmMasc{display:grid;gap:8px}
    .pmM{display:grid;grid-template-columns:auto 1fr;gap:8px;align-items:center;background:#ffffff10;border:2px solid #7ef9d855;border-radius:8px;padding:8px}
    .pmM.on{border-color:#7ef9d8}
    .pmM.ham{border-color:#f0a500}
    .pmM.muerta{border-color:#888;opacity:.85}
    .pmM b{font-size:14px}
    .pmM .bar{height:8px;border-radius:4px;background:#0006;overflow:hidden;margin:4px 0}
    .pmM .bar i{display:block;height:100%}
    .pmM .acc{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}
    .pmM .acc button{font:inherit;font-size:11px;font-weight:bold;padding:4px 8px;border:2px solid #fff;border-radius:8px;background:#2ecc71;color:#111;cursor:pointer}
    .pmM .acc button.sec{background:#5b4a8a;color:#fff}
    .pmM .acc button:disabled{opacity:.4;cursor:not-allowed}
    .pmTumba{font-size:30px;text-align:center;width:40px}
    .pmM.granja{border-color:#ffd27f;background:#ffd27f14}
    .pmM .acc button.gr{background:#f6c453;color:#3b2508}
    .pmGranja{font-size:12px;line-height:1.35;background:#ffd27f1c;border:2px solid #ffd27f66;border-radius:8px;padding:6px 8px;margin-bottom:8px}
  `;
  document.head.appendChild(css);

  const _renderShop = renderShop;
  renderShop = function () {
    _renderShop.apply(this, arguments);
    try { pintarKiosko(); } catch (e) { console.error(e); }
  };
  function pintarKiosko() {
    const box = document.getElementById('sItems'); if (!box || !cat.mascotas.length) return;
    const d = datos(), msg = document.getElementById('sMsg');
    const antes = [...box.querySelectorAll('.sTit')].find(t => /CLÁSICOS/.test(t.textContent)) || null;
    const poner = el => box.insertBefore(el, antes);
    const tit = (cls, t, sub) => { const h = document.createElement('div'); h.className = 'sTit ' + cls; h.innerHTML = t + '<small>' + sub + '</small>'; poner(h); };
    tit('masc', '🐾 MASCOTAS', 'Te siguen por todo el colegio. Se compran con 📝 y 💎. ¡Ojo! Hay que darles comida o se mueren de hambre. Vienen con ' + (cat.diasInicio || 3) + ' días de comida.');
    cat.mascotas.forEach(m => {
      const mia = d.lista.find(x => x.id === m.id), vive = viva(mia);
      const c = document.createElement('div'); c.className = 'sc masc' + (vive ? ' on' : '');
      c.appendChild(miniCanvas(m.id, 2.4));
      c.insertAdjacentHTML('beforeend', '<b>' + m.icon + ' ' + escM(m.name) + '</b><div>' + (vive ? '✔ Es tuya' : mia ? '🪦 Despídete en el menú ☰' : '📝 ' + m.price + ' + 💎 ' + m.diamonds) + '</div><small style="display:block;font-size:10px;line-height:1.2;margin:2px 0">' + escM(m.desc) + '</small>');
      if (!mia) {
        const b = document.createElement('button'); b.textContent = 'Adoptar';
        b.disabled = (me.positives || 0) < m.price || (me.diamonds || 0) < m.diamonds;
        b.onclick = async () => { b.disabled = true; if (await llamar('comprar', { mascotaId: m.id }, msg)) renderShop(); else b.disabled = false; };
        c.appendChild(b);
      }
      poner(c);
    });
    tit('comi', '🥣 COMIDA PARA MASCOTAS', 'Se compra solo con anotaciones positivas 📝. Dásela a tu mascota desde el menú ☰. Cada mascota guarda comida para ' + (cat.diasMax || 7) + ' días como máximo.');
    cat.comidas.forEach(f => {
      const c = document.createElement('div'); c.className = 'sc comi';
      c.innerHTML = '<div class="si">' + f.icon + '</div><b>' + escM(f.name) + '</b><div>📝 ' + f.price + '</div><small style="display:block;font-size:10px;line-height:1.2;margin:2px 0">' + escM(f.desc) + ' · tienes ' + (d.comida[f.id] || 0) + '</small>';
      const b = document.createElement('button'); b.textContent = 'Comprar'; b.disabled = (me.positives || 0) < f.price;
      b.onclick = async () => { b.disabled = true; if (await llamar('comida', { comidaId: f.id }, msg)) renderShop(); else b.disabled = false; };
      c.appendChild(b); poner(c);
    });
  }

  // ------------------------------------------------------------------ MENÚ ☰: mis mascotas
  const _renderMenu = renderMenu;
  renderMenu = function () {
    _renderMenu.apply(this, arguments);
    try { pintarMenu(); } catch (e) { console.error(e); }
  };
  function pintarMenu() {
    const body = document.getElementById('pmBody'); if (!body) return;
    const secSkins = [...body.querySelectorAll('.pmSec')].find(s => /MIS SKINS/.test(s.textContent)); if (!secSkins) return;
    const d = datos(), sec = document.createElement('div'); sec.className = 'pmSec'; sec.id = 'pmMascotas';
    const com = d.comida || {};
    let h = '<h4>🐾 MIS MASCOTAS</h4>';
    if (!d.lista.length) h += '<div style="font-size:13px">Aún no tienes mascotas 🐾 Adopta una en el <b>kiosko del patio</b> con anotaciones positivas 📝 y diamantes 💎.</div>';
    else {
      const G = d.granja || {}, pagada = G.hasta > Date.now();
      h += '<div style="font-size:12px;margin-bottom:6px">Comida guardada: 🥣 ' + (com.comida || 0) + ' · 🍖 ' + (com.banquete || 0) + ' <span style="color:#cdbcff">(cómprala en el kiosko)</span></div>' +
        '<div class="pmGranja">' + (pagada ? '🏡 <b>Granja pagada hasta el ' + new Date(G.hasta).toLocaleDateString('es-CL', { day: 'numeric', month: 'long' }) + '</b>. Las mascotas que dejes ahí no pasan hambre.'
          : '🏡 <b>Granja de mascotas</b>: si vas a estar sin jugar, déjalas en la 🏡 granja (se entra arriba a la izquierda del 🏕️ camping) y el granjero las alimenta. Cuesta ' + (G.precio || 10) + ' 💎 al mes.') + '</div><div class="pmMasc"></div>';
    }
    h += '<div id="pmMascMsg" style="font-size:12px;color:#ffeaa7;min-height:16px;margin-top:4px"></div>';
    sec.innerHTML = h;
    secSkins.after(sec);
    const lista = sec.querySelector('.pmMasc'), msg = sec.querySelector('#pmMascMsg');
    d.lista.forEach(m => {
      const info = def(m.id), e = estado(m), r = restante(m), dm = cat.diasMax || 7;
      const fila = document.createElement('div');
      fila.className = 'pmM' + (e === 'muerta' ? ' muerta' : d.activa === m.id ? ' on' : '') + (e === 'hambre' || e === 'mucha_hambre' ? ' ham' : '');
      if (e === 'granja') {
        fila.className = 'pmM granja';
        fila.innerHTML = '<div></div><div><b>' + escM(m.nombre) + ' ' + info.icon + '</b> <small>🏡 En la granja</small>' +
          '<div style="font-size:11px;margin:3px 0">El granjero lo alimenta: no pasa hambre. Su comida (' + tiempo(r) + ') está en pausa.</div>' +
          '<div class="acc"><button data-a="retirar">🏃 Sacar de la granja</button></div></div>';
        fila.firstChild.appendChild(miniCanvas(m.id, 2));
      } else if (e === 'muerta') {
        fila.innerHTML = '<div class="pmTumba">🪦</div><div><b>' + escM(m.nombre) + ' ' + info.icon + '</b><div style="font-size:12px">Murió de hambre 😢 Las mascotas necesitan comida para vivir.</div><div class="acc"><button class="sec" data-a="despedir">🕊️ Despedirse</button></div></div>';
      } else {
        const pct = Math.min(100, r / (dm * DIA) * 100), col = e === 'mucha_hambre' ? '#e74c3c' : e === 'hambre' ? '#f0a500' : '#2ecc71';
        const txt = { llena: '😋 Llenita', bien: '🙂 Bien', hambre: '🍖 Tiene hambre', mucha_hambre: '😫 ¡Mucha hambre!' }[e];
        fila.innerHTML = '<div></div><div><b>' + escM(m.nombre) + ' ' + info.icon + '</b> <small>' + txt + '</small>' +
          '<div class="bar"><i style="width:' + pct + '%;background:' + col + '"></i></div><div style="font-size:11px">Comida para ' + tiempo(r) + ' (máximo ' + dm + ' días)</div>' +
          '<div class="acc"><button data-a="comer" data-c="comida"' + (com.comida ? '' : ' disabled') + '>🥣 Dar comida (' + (com.comida || 0) + ')</button>' +
          '<button data-a="comer" data-c="banquete"' + (com.banquete ? '' : ' disabled') + '>🍖 Banquete (' + (com.banquete || 0) + ')</button>' +
          (MONTABLE[m.id] ? '<button data-a="montar">' + (d.activa === m.id && d.montada ? '🚶 Bajarme' : '🏇 Montar') + '</button>' : '') +
          '<button class="sec" data-a="activa">' + (d.activa === m.id ? '🏠 Dejar en casa' : '👣 Que me siga') + '</button>' +
          ((d.granja || {}).hasta > Date.now() ? '<button class="gr" data-a="granja">🏡 A la granja</button>' : '') + '</div></div>';
        fila.firstChild.appendChild(miniCanvas(m.id, 2));
      }
      fila.querySelectorAll('button').forEach(b => {
        b.onclick = async () => {
          b.disabled = true;
          const a = b.dataset.a;
          const r2 = a === 'comer' ? await llamar('alimentar', { mascotaId: m.id, comidaId: b.dataset.c }, msg)
            : a === 'activa' ? await llamar('activa', { mascotaId: d.activa === m.id ? null : m.id }, msg)
            : a === 'montar' ? await llamar('activa', { mascotaId: m.id, montar: !(d.activa === m.id && d.montada) }, msg)
            : a === 'granja' ? await llamar('granja/dejar', { mascotaId: m.id }, msg)
            : a === 'retirar' ? await llamar('granja/retirar', { mascotaId: m.id }, msg)
            : await llamar('despedir', { mascotaId: m.id }, msg);
          const texto = msg.textContent;
          renderMenu();
          const nuevo = document.getElementById('pmMascMsg'); if (nuevo) nuevo.textContent = texto;
          if (r2 && a === 'comer') comiendo = { id: m.id, hasta: Date.now() + 2500 };
        };
      });
      lista.appendChild(fila);
    });
  }

  window.MASCOTAS = { draw: () => { try { dibujar('atras'); } catch (e) {} }, drawFront: () => { try { dibujar('delante'); } catch (e) {} }, sprite: spr,
    datos, def, llamar, tiempo, miniCanvas, vuela: id => !!VUELA[id],   // 🏡 los usa public/granja.js
    montado: () => { try { return !!montadaActiva(); } catch (e) { return false; } },
    mia: () => { try { return mia(); } catch (e) { return null; } }, otro: (o, capa) => { try { otro(o, capa); } catch (e) {} }, altoMontado: MONTADO_ALTO,
    alturaJinete: () => { try { return montadaActiva() ? 9 + (galopando() ? (frame >> 1 & 1) : 0) : 0; } catch (e) { return 0; } } };
})();
