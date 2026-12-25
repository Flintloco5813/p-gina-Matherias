// ===== ✨ SKINS ESPECIALES del kiosko (se compran con anotaciones positivas 📝 + diamantes 💎 · catálogo en juego.js) =====
// drawPerson (index.html) llama a:
//   SKINS_ESP.completo(suit, x, y, dir, walk, skin) -> dibuja los disfraces COMPLETOS (frutas, animales, robot, brainrots). true si lo dibujó.
//   SKINS_ESP.detras(x, y, dir, walk, skin, suit)   -> lo que va DETRÁS del cuerpo (alas del ángel).
//   SKINS_ESP.encima(x, y, dir, walk, skin, suit)   -> lo que va ADELANTE (aureola y túnica, camiseta 67, instrumentos y notas).
// Los instrumentos (espacio 'hand') se combinan con cualquier traje. Quieto (walk = false) el avatar toca y salen notas ♪.
// Usa del juego: rect, ctx, frame. El avatar mide 32 px de ancho: x..x+32, la cabeza en y..y+14 y los pies en y+29.
(function () {
  'use strict';
  const R = (a, b, c, d, e) => rect(a, b, c, d, e);
  const PIEL = '#f5cba7';
  const paso = walk => (walk ? (frame >> 3 & 1) * 2 : 0);
  const sombra = (x, y) => R(x + 8, y + 28, 16, 3, 'rgba(0,0,0,.25)');
  // bloque redondeado (esquinas recortadas)
  function bola(x, y, w, h, c) { R(x + 2, y, w - 4, h, c); R(x, y + 2, w, h - 4, c); R(x + 1, y + 1, w - 2, h - 2, c); }
  function piernas(x, y, o, col, zap) {
    R(x + 9, y + 22 + o / 2, 5, 7, col); R(x + 18, y + 22 - o / 2, 5, 7, col);
    if (zap) { R(x + 8, y + 27 + o / 2, 7, 3, zap); R(x + 17, y + 27 - o / 2, 7, 3, zap); }
  }
  // cara humana asomada por el hueco del disfraz
  function cara(x, y, dir, fx, fy) {
    if (dir === 'up') return;
    R(x + fx, y + fy, 10, 8, PIEL);
    if (dir === 'down') { R(x + fx + 2, y + fy + 3, 2, 2, '#000'); R(x + fx + 6, y + fy + 3, 2, 2, '#000'); R(x + fx + 4, y + fy + 6, 2, 1, '#c0392b'); }
    if (dir === 'left') R(x + fx + 1, y + fy + 3, 2, 2, '#000');
    if (dir === 'right') R(x + fx + 7, y + fy + 3, 2, 2, '#000');
  }
  function brazos(x, y, c, mano) { R(x + 3, y + 12, 4, 8, c); R(x + 25, y + 12, 4, 8, c); R(x + 3, y + 19, 4, 3, mano || PIEL); R(x + 25, y + 19, 4, 3, mano || PIEL); }

  // ---------------------------------------------------------------- FRUTAS
  function manzana(x, y, dir, walk) {
    const o = paso(walk), c = '#d62828', os = '#9d0208';
    sombra(x, y); piernas(x, y, o, '#6a040f', '#222'); brazos(x, y, c);
    bola(x + 5, y + 2, 22, 23, c);
    R(x + (dir === 'left' ? 7 : 22), y + 6, 3, 15, os);                       // sombra lateral
    if (dir !== 'up') R(x + (dir === 'left' ? 21 : 8), y + 5, 3, 4, '#ff8787');   // brillo
    R(x + 15, y + 2, 2, 2, os); R(x + 15, y - 3, 2, 5, '#6b3e1f');            // tallo
    R(x + 17, y - 3, 6, 3, '#2d6a4f'); R(x + 18, y - 4, 3, 1, '#52b788');     // hoja
    cara(x, y, dir, 11, 8);
  }
  function naranja(x, y, dir, walk) {
    const o = paso(walk), c = '#f77f00', os = '#c75c00';
    sombra(x, y); piernas(x, y, o, '#a64b00', '#222'); brazos(x, y, c);
    bola(x + 5, y + 2, 22, 23, c);
    R(x + (dir === 'left' ? 7 : 22), y + 6, 3, 15, os);
    [[8, 6], [12, 20], [19, 22], [24, 12], [7, 15], [20, 4]].forEach(([dx, dy]) => R(x + dx, y + dy, 1, 1, '#fcbf49'));   // poros de la cáscara
    if (dir !== 'up') R(x + (dir === 'left' ? 21 : 8), y + 5, 3, 3, '#ffd29a');
    R(x + 15, y + 1, 2, 2, '#6b3e1f'); R(x + 16, y - 2, 6, 3, '#2d6a4f'); R(x + 17, y - 3, 3, 1, '#52b788');
    cara(x, y, dir, 11, 8);
  }
  function uvas(x, y, dir, walk) {
    const o = paso(walk), c = '#7b2cbf', os = '#5a189a', br = '#c77dff';
    sombra(x, y); piernas(x, y, o, os, '#222'); brazos(x, y, c);
    const bolas = [[6, 3], [12, 2], [18, 3], [4, 8], [10, 8], [16, 8], [22, 8], [5, 13], [11, 13], [17, 13], [23, 13], [7, 18], [13, 18], [19, 18], [10, 22], [16, 22]];
    bolas.forEach(([dx, dy], i) => { bola(x + dx, y + dy, 7, 7, i % 3 ? c : os); R(x + dx + 1, y + dy + 1, 2, 2, br); });
    R(x + 15, y - 3, 2, 6, '#6b3e1f'); R(x + 10, y - 3, 6, 3, '#2d6a4f'); R(x + 9, y - 2, 2, 2, '#52b788');   // tallo y hoja
    cara(x, y, dir, 11, 8);
  }
  function banana(x, y, dir, walk) {
    const o = paso(walk), c = '#ffd60a', os = '#e0a800';
    sombra(x, y); piernas(x, y, o, '#b08900', '#222'); brazos(x, y, c);
    const ld = dir === 'left' ? -1 : 1;                                         // hacia dónde se curva
    R(x + 9, y + 2, 14, 22, c); R(x + 10, y + 24, 12, 2, c); R(x + 12, y + 26, 8, 1, '#5c4033');
    R(x + 16 + ld * 1, y - 2, 6, 5, c); R(x + 18 + ld * 2, y - 6, 4, 5, c); R(x + 19 + ld * 3, y - 9, 2, 4, '#5c4033');   // punta curva café
    R(x + (ld > 0 ? 9 : 21), y + 3, 2, 21, os);                                  // aristas de la cáscara
    R(x + 15, y + 15, 1, 9, os);
    cara(x, y, dir, 11, 6);
  }

  function pina(x, y, dir, walk) {
    const o = paso(walk), c = '#f4b400', os = '#c98a00', hj = '#2d6a4f', hc = '#52b788';
    sombra(x, y); piernas(x, y, o, '#8a6200', '#222'); brazos(x, y, c);
    // corona de hojas en punta
    [[15, -12, 2, 12], [12, -9, 2, 9], [18, -9, 2, 9], [9, -6, 2, 6], [21, -6, 2, 6], [13, -6, 6, 6]].forEach(([dx, dy, w, h], k) => R(x + dx, y + dy, w, h, k % 2 ? hj : hc));
    R(x + 11, y - 1, 10, 2, hj);
    bola(x + 6, y + 1, 20, 25, c);
    for (let j = 0; j < 6; j++) for (let i = 0; i < 5; i++) {                    // cáscara de rombos
      const px = x + 7 + i * 4 + (j & 1) * 2, py = y + 3 + j * 4;
      R(px, py, 1, 1, os); R(px + 1, py + 1, 1, 1, os); R(px + 2, py, 1, 1, '#ffe08a');
    }
    R(x + (dir === 'left' ? 7 : 23), y + 5, 2, 17, os);
    cara(x, y, dir, 11, 9);
  }

  // ---------------------------------------------------------------- ANIMALES
  // A: { pelo, osc (manchas/rayas), panza, nariz, ojos, orejas:'punta'|'redonda', rayas:bool, bigotes:bool, cola }
  function cabezaAnimal(x, y, dir, A, hy) {
    const f = A.pelo;
    if (A.orejas === 'punta') { R(x + 8, y + hy - 3, 4, 4, f); R(x + 9, y + hy - 5, 2, 2, f); R(x + 20, y + hy - 3, 4, 4, f); R(x + 21, y + hy - 5, 2, 2, f); R(x + 9, y + hy - 2, 2, 2, '#f8a5c2'); R(x + 21, y + hy - 2, 2, 2, '#f8a5c2'); }
    else { R(x + 7, y + hy - 3, 5, 5, f); R(x + 20, y + hy - 3, 5, 5, f); R(x + 8, y + hy - 2, 3, 3, A.osc); R(x + 21, y + hy - 2, 3, 3, A.osc); }
    R(x + 8, y + hy, 16, 13, f); R(x + 9, y + hy - 1, 14, 1, f);
    if (A.rayas) { R(x + 15, y + hy - 1, 2, 4, A.osc); R(x + 10, y + hy + 1, 3, 1, A.osc); R(x + 19, y + hy + 1, 3, 1, A.osc); if (dir !== 'up') { R(x + 8, y + hy + 6, 2, 1, A.osc); R(x + 22, y + hy + 6, 2, 1, A.osc); } }
    if (dir === 'up') return;
    const ojo = (ex, ey) => { R(ex, ey, 3, 3, A.ojos); R(ex + 1, ey, 1, 3, '#111'); };
    if (dir === 'down') {
      R(x + 11, y + hy + 7, 10, 6, A.panza);                                    // hocico claro
      ojo(x + 10, y + hy + 4); ojo(x + 19, y + hy + 4);
      R(x + 15, y + hy + 8, 2, 2, A.nariz); R(x + 14, y + hy + 11, 4, 1, '#5d4037');
      if (A.bigotes) { R(x + 5, y + hy + 9, 6, 1, '#fff'); R(x + 21, y + hy + 9, 6, 1, '#fff'); R(x + 5, y + hy + 11, 5, 1, '#fff'); R(x + 22, y + hy + 11, 5, 1, '#fff'); }
    } else {
      const L = dir === 'left';
      R(L ? x + 5 : x + 21, y + hy + 6, 6, 6, A.panza); ojo(L ? x + 11 : x + 18, y + hy + 4);
      R(L ? x + 5 : x + 25, y + hy + 7, 2, 2, A.nariz);
      if (A.bigotes) { R(L ? x + 2 : x + 26, y + hy + 10, 5, 1, '#fff'); }
    }
  }
  function cuerpoAnimal(x, y, dir, walk, A) {
    const o = paso(walk), f = A.pelo, mueve = Math.sin(frame / 8) * 2 | 0;
    sombra(x, y);
    if (dir !== 'down') {                                                         // cola (se mueve)
      const tx = dir === 'left' ? x + 24 : dir === 'right' ? x + 2 : x + 14;
      R(tx, y + 18, 6, 3, f); R(tx + (dir === 'left' ? 4 : 0), y + 13 + mueve, 3, 6, f); R(tx + (dir === 'left' ? 4 : 0), y + 12 + mueve, 3, 2, A.cola || A.osc);
      if (A.rayas) R(tx + 2, y + 18, 1, 3, A.osc);
    }
    R(x + 9, y + 22 + o / 2, 5, 7, f); R(x + 18, y + 22 - o / 2, 5, 7, f);
    R(x + 9, y + 27 + o / 2, 5, 2, A.panza); R(x + 18, y + 27 - o / 2, 5, 2, A.panza);   // patitas
    R(x + 8, y + 12, 16, 11, f); R(x + 5, y + 13, 4, 8, f); R(x + 23, y + 13, 4, 8, f);
    R(x + 5, y + 19, 4, 3, A.panza); R(x + 23, y + 19, 4, 3, A.panza);
    if (dir === 'down') R(x + 12, y + 15, 8, 7, A.panza);
    if (A.rayas) { [14, 17, 20].forEach(dy => { R(x + 8, y + dy, 3, 1, A.osc); R(x + 21, y + dy, 3, 1, A.osc); }); R(x + 5, y + 15, 2, 1, A.osc); R(x + 25, y + 15, 2, 1, A.osc); if (dir === 'up') [14, 18].forEach(dy => R(x + 12, y + dy, 8, 1, A.osc)); }
  }
  const GATO = { pelo: '#9e9e9e', osc: '#616161', panza: '#eeeeee', nariz: '#f48fb1', ojos: '#8bc34a', orejas: 'punta', rayas: true, bigotes: true };
  const TIGRE = { pelo: '#f08c00', osc: '#1b1b1b', panza: '#fff3e0', nariz: '#4e342e', ojos: '#ffd54f', orejas: 'redonda', rayas: true, bigotes: true, cola: '#1b1b1b' };
  function gato(x, y, dir, walk) { cuerpoAnimal(x, y, dir, walk, GATO); cabezaAnimal(x, y, dir, GATO, 0); }
  function tigre(x, y, dir, walk) { cuerpoAnimal(x, y, dir, walk, TIGRE); cabezaAnimal(x, y, dir, TIGRE, 0); }
  function jirafa(x, y, dir, walk) {
    const o = paso(walk), f = '#f4c430', m = '#9c5a1a', claro = '#fff1c1';
    sombra(x, y);
    if (dir !== 'down') { const tx = dir === 'left' ? x + 24 : dir === 'right' ? x + 4 : x + 15; R(tx, y + 14, 2, 8, f); R(tx - 1, y + 21, 4, 3, '#4e342e'); }
    R(x + 9, y + 21 + o / 2, 5, 8, f); R(x + 18, y + 21 - o / 2, 5, 8, f);
    R(x + 9, y + 27 + o / 2, 5, 2, '#4e342e'); R(x + 18, y + 27 - o / 2, 5, 2, '#4e342e');   // pezuñas
    R(x + 8, y + 12, 16, 10, f); R(x + 5, y + 13, 4, 8, f); R(x + 23, y + 13, 4, 8, f); R(x + 5, y + 20, 4, 2, '#4e342e'); R(x + 23, y + 20, 4, 2, '#4e342e');
    [[9, 13], [17, 15], [12, 18], [20, 19], [6, 15], [24, 16], [10, 23], [19, 24]].forEach(([dx, dy]) => R(x + dx, y + dy, 3, 2, m));   // manchas
    // cuello largo
    const nx = dir === 'left' ? x + 11 : dir === 'right' ? x + 15 : x + 13;
    R(nx, y - 1, 6, 14, f); R(nx + 1, y + 2, 2, 2, m); R(nx + 3, y + 7, 2, 2, m);
    if (dir === 'up') R(nx + 2, y - 1, 2, 13, '#b5651d');                         // crin
    // cabeza arriba del cuello
    const hx = dir === 'left' ? x + 6 : dir === 'right' ? x + 12 : x + 9, hy = y - 10;
    R(hx, hy, 14, 10, f); R(hx + 3, hy - 3, 2, 3, '#7b4a1e'); R(hx + 9, hy - 3, 2, 3, '#7b4a1e'); R(hx + 3, hy - 4, 2, 1, '#4e342e'); R(hx + 9, hy - 4, 2, 1, '#4e342e');   // cuernitos
    R(hx - 2, hy + 2, 3, 2, f); R(hx + 13, hy + 2, 3, 2, f);                    // orejas
    if (dir === 'up') return;
    if (dir === 'down') { R(hx + 3, hy + 6, 8, 4, claro); R(hx + 3, hy + 3, 2, 2, '#111'); R(hx + 9, hy + 3, 2, 2, '#111'); R(hx + 5, hy + 7, 1, 1, '#4e342e'); R(hx + 8, hy + 7, 1, 1, '#4e342e'); }
    else { const L = dir === 'left'; R(L ? hx - 3 : hx + 11, hy + 5, 6, 5, claro); R(L ? hx + 4 : hx + 8, hy + 3, 2, 2, '#111'); R(L ? hx - 2 : hx + 15, hy + 7, 1, 1, '#4e342e'); }
  }

  // ---------------------------------------------------------------- ROBOT DE BLOQUES
  function robot(x, y, dir, walk) {
    const o = paso(walk), g = '#90a4ae', os = '#546e7a', cl = '#cfd8dc', luz = '#00e5ff';
    sombra(x, y);
    R(x + 9, y + 22 + o / 2, 5, 7, os); R(x + 18, y + 22 - o / 2, 5, 7, os); R(x + 8, y + 27 + o / 2, 7, 3, '#37474f'); R(x + 17, y + 27 - o / 2, 7, 3, '#37474f');
    R(x + 7, y + 12, 18, 11, g); R(x + 7, y + 12, 18, 1, cl); R(x + 3, y + 13, 4, 7, os); R(x + 25, y + 13, 4, 7, os); R(x + 2, y + 19, 6, 3, '#37474f'); R(x + 24, y + 19, 6, 3, '#37474f');   // tenazas
    if (dir === 'down') { R(x + 11, y + 15, 10, 5, '#263238'); [0, 1, 2].forEach(k => R(x + 12 + k * 3, y + 16, 2, 2, ((frame >> 4) + k) % 3 ? '#455a64' : ['#ff5252', '#ffd740', '#69f0ae'][k])); }
    if (dir === 'up') { R(x + 10, y + 14, 12, 7, os); [15, 18].forEach(dy => R(x + 11, y + dy, 10, 1, '#37474f')); }
    R(x + 7, y - 1, 18, 14, g); R(x + 7, y - 1, 18, 1, cl); R(x + 7, y + 12, 18, 1, os);   // cabeza cuadrada
    R(x + 5, y + 3, 2, 5, os); R(x + 25, y + 3, 2, 5, os);                       // tuercas laterales
    R(x + 15, y - 5, 2, 4, os); R(x + 14, y - 7, 4, 3, (frame >> 4 & 1) ? '#ff5252' : '#ffcdd2');   // antena con luz
    if (dir === 'up') return;
    const pisca = (frame % 120) < 6;
    if (dir === 'down') { R(x + 9, y + 2, 14, 8, '#102027'); if (!pisca) { R(x + 11, y + 4, 3, 3, luz); R(x + 18, y + 4, 3, 3, luz); } else { R(x + 11, y + 5, 3, 1, luz); R(x + 18, y + 5, 3, 1, luz); } R(x + 13, y + 8, 6, 1, luz); }
    else { const L = dir === 'left'; R(L ? x + 7 : x + 15, y + 2, 10, 8, '#102027'); R(L ? x + 9 : x + 20, y + (pisca ? 5 : 4), 3, pisca ? 1 : 3, luz); }
  }

  // ---------------------------------------------------------------- BRAINROTS DEL COLEGIO (personajes originales)
  // Completino Turbino: un completo (pan, vienesa, palta, tomate y mayo) con zapatillas a propulsión
  function completino(x, y, dir, walk) {
    const o = paso(walk), pan = '#e3a857', panO = '#b9772f', vi = '#c1440e', viC = '#e76f51';
    sombra(x, y);
    if (walk) [[9, '#ffbe0b'], [18, '#fb5607']].forEach(([dx, c], k) => { const fl = (frame >> 2) + k & 1; R(x + dx, y + 30, 5, 2 + fl * 2, c); R(x + dx + 1, y + 32 + fl * 2, 3, 2, '#ffbe0b'); });   // fuego de las zapatillas
    R(x + 10, y + 22 + o / 2, 3, 6, '#3d2b1f'); R(x + 19, y + 22 - o / 2, 3, 6, '#3d2b1f');
    R(x + 7, y + 26 + o / 2, 8, 4, '#ff006e'); R(x + 17, y + 26 - o / 2, 8, 4, '#ff006e'); R(x + 7, y + 29 + o / 2, 8, 1, '#fff'); R(x + 17, y + 29 - o / 2, 8, 1, '#fff');   // zapatillas
    if (dir === 'left' || dir === 'right') {
      // DE PERFIL: el pan de lado y la vienesa parada adelante (asoma arriba), con la palta, el tomate y la mayo por delante
      const L = dir === 'left', P = (dx, dy, w, h, c) => R(L ? x + 32 - dx - w : x + dx, y + dy, w, h, c);
      const B = (dx, dy, w, h, c) => bola(L ? x + 32 - dx - w : x + dx, y + dy, w, h, c);
      B(7, 2, 15, 24, pan); P(8, 23, 13, 2, panO); P(9, 4, 2, 18, '#f0c27a');      // pan (con brillo atrás)
      B(16, -2, 8, 26, vi); P(21, -1, 1, 5, viC); P(17, 22, 6, 1, '#8f2f08');      // vienesa parada
      P(20, 2, 4, 4, '#fff'); P(22, 3, 2, 2, '#000'); P(21, 7, 3, 1, '#5a1a00');   // ojo y sonrisa mirando hacia adelante
      P(19, 11, 6, 4, '#8ac926'); P(20, 12, 2, 1, '#6a9a1a');                       // palta
      P(21, 15, 4, 2, '#e63946'); P(20, 17, 3, 1, '#e63946');                       // tomate
      for (let k = 0; k < 4; k++) P(22 + (k & 1), 18 + k, 2, 1, '#fffbe6');        // mayo en zigzag
      P(12, 13, 3, 7, pan); P(12, 19, 3, 3, PIEL);                                  // bracito (se ve uno solo de lado)
      return;
    }
    R(x + 2, y + 13, 4, 2, pan); R(x + 26, y + 13, 4, 2, pan); R(x + 1, y + 15, 3, 3, PIEL); R(x + 28, y + 15, 3, 3, PIEL);   // bracitos
    if (dir === 'up') {
      // DE ESPALDAS: la punta de la vienesa asoma arriba y se ve por la abertura del pan
      bola(x + 10, y - 2, 12, 10, vi); R(x + 12, y - 1, 2, 3, viC);
      bola(x + 6, y + 2, 20, 24, pan); R(x + 6, y + 23, 20, 2, panO);
      R(x + 14, y + 3, 4, 20, vi); R(x + 14, y + 3, 1, 20, '#8f2f08'); R(x + 17, y + 3, 1, 20, '#8f2f08');   // vienesa entre las dos mitades del pan
      R(x + 9, y + 6, 2, 14, '#f0c27a'); R(x + 21, y + 6, 2, 14, '#f0c27a');      // brillo del pan
      return;
    }
    bola(x + 6, y + 2, 20, 24, pan); R(x + 6, y + 23, 20, 2, panO);              // pan
    bola(x + 10, y - 2, 12, 26, vi); R(x + 11, y - 1, 3, 4, viC);                // vienesa con brillo
    R(x + 10, y + 11, 12, 4, '#8ac926'); R(x + 11, y + 12, 2, 1, '#6a9a1a'); R(x + 18, y + 13, 2, 1, '#6a9a1a');   // palta
    [[11, 15], [15, 16], [19, 15]].forEach(([dx, dy]) => R(x + dx, y + dy, 3, 2, '#e63946'));   // tomate
    for (let k = 0; k < 6; k++) R(x + 10 + k * 2, y + 18 + (k & 1), 2, 1, '#fffbe6');   // mayo en zigzag
    R(x + 11, y + 2, 4, 4, '#fff'); R(x + 17, y + 2, 4, 4, '#fff'); R(x + 13, y + 3, 2, 2, '#000'); R(x + 19, y + 3, 2, 2, '#000');   // ojos
    R(x + 13, y + 7, 6, 1, '#5a1a00'); R(x + 14, y + 8, 4, 1, '#5a1a00');       // sonrisa
  }
  // Paltino Saltarino: una palta con cuesco que no para de saltar
  function paltino(x, y, dir, walk) {
    const s = Math.round(Math.abs(Math.sin(frame / 6)) * 4), Y = y - s, os = '#386641', cl = '#a7c957', cu = '#7f4f24';
    R(x + 9 + (s > 2 ? 1 : 0), y + 28, 14 - (s > 2 ? 2 : 0), 3, 'rgba(0,0,0,.25)');   // la sombra se achica al saltar
    R(x + 11, Y + 24, 3, 4, '#2b2b2b'); R(x + 18, Y + 24, 3, 4, '#2b2b2b'); R(x + 9, Y + 27, 6, 3, '#fff'); R(x + 17, Y + 27, 6, 3, '#fff');   // patitas y zapatillas
    R(x + 3, Y + 14, 4, 2, os); R(x + 25, Y + 14, 4, 2, os); R(x + 2, Y + 16 - (s >> 1), 3, 3, cl); R(x + 27, Y + 16 - (s >> 1), 3, 3, cl);   // manitos arriba al saltar
    bola(x + 9, Y - 2, 14, 12, os); bola(x + 6, Y + 6, 20, 20, os);              // forma de palta
    if (dir === 'up') { R(x + 14, Y - 3, 4, 2, '#5c3d1e'); R(x + 10, Y + 8, 3, 6, '#2d5233'); return; }
    if (dir === 'down') {
      bola(x + 11, Y, 10, 9, cl); bola(x + 8, Y + 8, 16, 16, cl);
      bola(x + 11, Y + 13, 10, 10, cu); R(x + 13, Y + 14, 3, 2, '#b07d4f');       // cuesco
      R(x + 12, Y + 4, 2, 3, '#000'); R(x + 18, Y + 4, 2, 3, '#000'); R(x + 12, Y + 4, 1, 1, '#fff'); R(x + 18, Y + 4, 1, 1, '#fff');
      R(x + 14, Y + 9, 4, 1, '#2d5233'); R(x + 10, Y + 7, 2, 1, '#f48fb1'); R(x + 20, Y + 7, 2, 1, '#f48fb1');   // sonrisa y cachetes
    } else {
      const L = dir === 'left';
      bola(L ? x + 8 : x + 12, Y + 2, 12, 20, cl); R(L ? x + 10 : x + 19, Y + 4, 2, 3, '#000'); R(L ? x + 9 : x + 20, Y + 9, 3, 1, '#2d5233');
    }
  }

  const COMPLETOS = { suit_pina: pina, suit_manzana: manzana, suit_naranja: naranja, suit_uvas: uvas, suit_banana: banana, suit_gato: gato, suit_tigre: tigre, suit_jirafa: jirafa, suit_robot: robot, suit_completino: completino, suit_paltino: paltino };

  // ---------------------------------------------------------------- ÁNGEL
  function alas(x, y, dir, delante) {
    const a = (frame >> 4 & 1), b = '#ffffff', c = '#bcd4e6';
    if (dir === 'left' || dir === 'right') {                                       // de perfil: un ala atrás
      const wx = dir === 'left' ? x + 20 : x + 1;
      R(wx, y + 9 - a, 11, 9, c); R(wx + 1, y + 10 - a, 9, 7, b); R(wx + (dir === 'left' ? 8 : 0), y + 7 - a, 3, 3, b); return;
    }
    if (delante !== (dir === 'up')) return;
    R(x - 1, y + 8 - a, 11, 14, c); R(x, y + 9 - a, 9, 12, b); R(x - 2, y + 7 - a, 4, 4, b);
    R(x + 22, y + 8 - a, 11, 14, c); R(x + 23, y + 9 - a, 9, 12, b); R(x + 30, y + 7 - a, 4, 4, b);
    R(x + 2, y + 13 - a, 6, 1, c); R(x + 24, y + 13 - a, 6, 1, c);                // plumas
  }

  // ---------------------------------------------------------------- CAMISETA 67
  const DIG = { 6: ['111', '100', '111', '101', '111'], 7: ['111', '001', '001', '010', '010'] };
  function numero(x, y, n, c) { String(n).split('').forEach((d, k) => DIG[d].forEach((fila, j) => fila.split('').forEach((v, i) => { if (v === '1') R(x + k * 4 + i, y + j, 1, 1, c); }))); }

  // ---------------------------------------------------------------- INSTRUMENTOS
  function notas(x, y) {
    const t = frame % 60;
    ctx.save(); ctx.globalAlpha = Math.max(0, 1 - t / 60); ctx.fillStyle = '#ffd84a'; ctx.font = 'bold 11px sans-serif';
    ctx.fillText(t < 30 ? '♪' : '♫', x + 26 + Math.sin(t / 8) * 2, y + 2 - t / 4);
    if (t > 20) ctx.fillText('♪', x - 2 + Math.cos(t / 9) * 2, y + 8 - (t - 20) / 4);
    ctx.restore();
  }
  function guitarra(x, y, dir, quieto) {
    const cu = '#c0392b', br = '#e74c3c', mg = '#6b3e1f', rasg = quieto && (frame >> 2 & 1);
    if (dir === 'up') { R(x + 11, y + 14, 10, 8, cu); R(x + 12, y + 13, 8, 1, cu); R(x + 19, y + 3, 2, 11, mg); R(x + 18, y + 1, 4, 3, '#111'); R(x + 9, y + 12, 1, 8, '#111'); return; }
    if (dir === 'down') {
      R(x + 13, y + 12, 1, 6, '#111');                                             // correa
      R(x + 14, y + 16, 10, 8, cu); R(x + 13, y + 17, 12, 6, cu); R(x + 15, y + 17, 3, 2, br);
      R(x + 17, y + 19, 4, 3, '#111'); R(x + 21, y + 18, 2, 1, '#bdc3c7');
      for (let i = 0; i < 5; i++) R(x + 12 - 2 * i, y + 17 - i, 3, 2, mg);         // mástil en diagonal
      R(x + 2, y + 11, 3, 3, '#111'); R(x + 3, y + 10, 1, 1, '#bdc3c7');
      R(x + 4, y + 13, 3, 3, PIEL);                                                 // mano en el mástil
      R(x + 19, y + 17 + (rasg ? 2 : 0), 3, 3, PIEL);                               // mano que rasguea
      return;
    }
    const L = dir === 'left';
    R(L ? x + 12 : x + 10, y + 17, 10, 7, cu); R(L ? x + 14 : x + 12, y + 19, 3, 3, '#111');
    R(L ? x + 1 : x + 20, y + 18, 11, 2, mg); R(L ? x - 1 : x + 31, y + 17, 3, 3, '#111');
    R(L ? x + 4 : x + 25, y + 16, 3, 3, PIEL); R(L ? x + 16 : x + 13, y + 16 + (rasg ? 2 : 0), 3, 3, PIEL);
  }
  function teclado(x, y, dir, quieto) {
    if (dir === 'up') { R(x + 3, y + 15, 26, 4, '#222'); R(x + 9, y + 12, 1, 4, '#333'); R(x + 22, y + 12, 1, 4, '#333'); return; }
    if (dir !== 'down') { const L = dir === 'left'; R(L ? x - 2 : x + 10, y + 17, 24, 4, '#222'); R(L ? x - 1 : x + 11, y + 17, 22, 1, '#e84393'); R(L ? x + 6 : x + 18, y + 15, 3, 3, PIEL); return; }
    R(x + 9, y + 12, 1, 5, '#333'); R(x + 22, y + 12, 1, 5, '#333');               // correa
    R(x + 2, y + 17, 28, 7, '#222'); R(x + 2, y + 17, 28, 1, '#e84393');
    R(x + 3, y + 19, 26, 4, '#fff');
    for (let k = 0; k < 9; k++) { R(x + 3 + k * 3, y + 19, 1, 4, '#bbb'); if (k % 7 !== 2) R(x + 5 + k * 3, y + 19, 1, 2, '#222'); }
    if (quieto) { const k = (frame >> 3) % 8, k2 = (frame >> 3) * 5 % 8; R(x + 3 + k * 3, y + 21, 2, 2, '#ffd84a'); R(x + 3 + k2 * 3, y + 21, 2, 2, '#7ef9d8'); }
    R(x + 6 + (quieto ? (frame >> 3 & 1) * 3 : 0), y + 16, 3, 3, PIEL); R(x + 21 - (quieto ? (frame >> 4 & 1) * 3 : 0), y + 16, 3, 3, PIEL);
  }
  function violin(x, y, dir, quieto) {
    const ma = '#8b4513', os = '#5c2e0b', ar = (quieto ? (frame >> 2) % 8 - 4 : 0);
    if (dir === 'up') { R(x + 6, y + 10, 5, 7, ma); return; }
    if (dir === 'down') {
      R(x + 4, y + 11, 7, 9, ma); R(x + 5, y + 14, 5, 1, os); R(x + 5, y + 10, 5, 1, ma);   // cuerpo del violín en el hombro
      R(x + 6, y + 15, 1, 2, '#111'); R(x + 9, y + 15, 1, 2, '#111');
      R(x + 10, y + 9, 5, 2, '#3e1f0b'); R(x + 14, y + 8, 2, 2, '#3e1f0b');      // mástil hacia el mentón
      for (let i = 0; i < 16; i++) R(x + 3 + i + ar, y + 21 - (i >> 1), 1, 1, i % 2 ? '#d9c9a3' : '#5c3a1a');   // arco
      R(x + 18 + ar, y + 13, 3, 3, PIEL); R(x + 13, y + 10, 3, 3, PIEL);
      return;
    }
    const L = dir === 'left';
    R(L ? x + 4 : x + 21, y + 11, 7, 6, ma); R(L ? x + 2 : x + 27, y + 10, 4, 2, '#3e1f0b');
    for (let i = 0; i < 12; i++) R((L ? x + 8 + i : x + 24 - i) + ar, y + 17 - (i >> 2), 1, 1, '#d9c9a3');
  }
  function bateria(x, y, dir, quieto) {
    const pal = '#e6c27a';
    if (quieto && dir === 'down') {                                                 // batería completa delante del avatar
      const gL = frame >> 3 & 1, gR = (frame >> 3) + 1 & 1, plato = (frame >> 3) % 4 === 0;
      R(x - 1, y + 14, 8, 1, '#f1c40f'); R(x + 3, y + 15, 1, 7, '#7f8c8d');         // hi-hat
      R(x + 25, y + 12 + (plato ? 1 : 0), 9, 1, plato ? '#fff59d' : '#f1c40f'); R(x + 29, y + 13, 1, 9, '#7f8c8d');   // platillo
      R(x + 1, y + 20, 8, 4, '#ecf0f1'); R(x + 1, y + 20, 8, 1, '#e74c3c'); R(x + 1, y + 23, 8, 1, '#e74c3c');   // caja
      R(x + 23, y + 20, 8, 4, '#ecf0f1'); R(x + 23, y + 20, 8, 1, '#e74c3c'); R(x + 23, y + 23, 8, 1, '#e74c3c');   // tom
      bola(x + 9, y + 19, 14, 11, '#c0392b'); bola(x + 11, y + 20, 10, 9, '#fdfefe'); R(x + 14, y + 23, 4, 3, '#c0392b');   // bombo
      R(x + 5, y + 16, 3, 3, PIEL); R(x + 24, y + 16, 3, 3, PIEL);
      R(x + 3, y + (gL ? 19 : 14), 5, 1, pal); R(x + 2, y + (gL ? 19 : 13), 1, 2, pal);   // baquetas que suben y bajan
      R(x + 24, y + (gR ? 19 : 14), 5, 1, pal); R(x + 29, y + (gR ? 19 : 13), 1, 2, pal);
      return;
    }
    if (dir === 'up') { R(x + 11, y + 19, 10, 5, '#ecf0f1'); R(x + 11, y + 19, 10, 1, '#e74c3c'); return; }
    R(x + 11, y + 20, 10, 5, '#ecf0f1'); R(x + 11, y + 20, 10, 1, '#e74c3c'); R(x + 11, y + 24, 10, 1, '#e74c3c');   // tambor colgado al caminar
    R(x + 10, y + 13, 1, 7, '#333'); R(x + 21, y + 13, 1, 7, '#333');
    R(x + 4, y + 17, 6, 1, pal); R(x + 22, y + 17, 6, 1, pal);                     // baquetas en las manos
  }
  const INSTR = { hand_guitarra: guitarra, hand_teclado: teclado, hand_violin: violin, hand_bateria: bateria };

  window.SKINS_ESP = {
    completo(suit, x, y, dir, walk, skin) {
      const f = suit && COMPLETOS[suit]; if (!f) return false;
      f(x, y, dir, walk); this.encima(x, y, dir, walk, skin, suit); return true;
    },
    detras(x, y, dir, walk, skin, suit) {
      if (suit === 'suit_angel') alas(x, y, dir, false);
    },
    encima(x, y, dir, walk, skin, suit) {
      if (!skin) return;
      const quieto = !walk;
      if (suit === 'suit_angel') {
        if (dir !== 'up') { R(x + 8, y + 21, 16, 6, '#fbfbff'); R(x + 8, y + 26, 16, 1, '#dfe6e9'); }   // túnica larga
        R(x + 8, y + 20, 16, 2, '#f1c40f');
        if (dir === 'down') R(x + 15, y + 22, 2, 5, '#f1c40f');
        alas(x, y, dir, true);
        const h = Math.round(Math.sin(frame / 10) * 1.5);                          // aureola flotando
        R(x + 11, y - 6 + h, 10, 1, '#ffd700'); R(x + 9, y - 5 + h, 3, 1, '#ffd700'); R(x + 20, y - 5 + h, 3, 1, '#ffd700'); R(x + 11, y - 4 + h, 10, 1, '#ffd700');
        R(x + 12, y - 6 + h, 2, 1, '#fffde7');
      }
      if (skin.shirtStyle === '67' && !suit) {
        if (dir === 'down' || dir === 'up') numero(x + 12, y + 14, 67, '#ffd700');
        else { R(x + 12, y + 14, 8, 1, '#ffd700'); }
        if (dir === 'down') R(x + 8, y + 12, 16, 1, '#ffd700');
        if (quieto && dir === 'down' && !skin.hand) {                               // el gesto del 6-7: manos arriba y abajo, como una balanza
          const a = frame >> 3 & 1;
          R(x + 1, y + (a ? 9 : 15), 7, 3, PIEL); R(x + 24, y + (a ? 15 : 9), 7, 3, PIEL);   // palmas hacia arriba
          R(x + 3, y + (a ? 12 : 18), 4, 3, '#151515'); R(x + 25, y + (a ? 18 : 12), 4, 3, '#151515');
          // y los números salen sobre la mano que sube: «6» a la izquierda, «7» a la derecha
          ctx.save(); ctx.font = 'bold 12px "Courier New", monospace'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = '#151515'; ctx.fillStyle = '#ffd700';
          const t = a ? '6' : '7', tx = a ? x + 4 : x + 28, ty = y + 6 - (frame & 7) / 2;
          ctx.strokeText(t, tx, ty); ctx.fillText(t, tx, ty); ctx.restore();
        }
      }
      const ins = skin.hand && INSTR[skin.hand];
      if (ins) { ins(x, y, dir, quieto); if (quieto) notas(x, y); }
    }
  };
})();
