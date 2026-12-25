// ===== 🏠 HOGAR · DATOS COMPARTIDOS (los usa el juego en el navegador y también el servidor: hogar.js) =====
// · PLANTAS: los 3 tipos de departamento del Edificio Los Aromos (estudio, 1 y 2 dormitorios): sus filas (mapa) y su decoración.
//   Los pilotos (202, 303, 401) se dibujan tal cual. En los departamentos ARRENDADOS los muebles se pueden mover:
//   las instalaciones fijas (cocina H, refrigerador R, WC w, ducha z, lavamanos v) quedan en el mapa y lo demás pasa a ser
//   una lista de objetos { k, x, y (, w, h para alfombras) } que el arrendatario ordena a su gusto (public/hogar.js).
// · MUEBLES: el catálogo de la 🛋️ Mueblería (precios en 🔹 para enseñanza media; 5.º básico paga la mitad).
//   cat: 'piso' (mueble sólido, no se puede atravesar) · 'alfombra' (se camina encima, tamaño ajustable) · 'muro' (va colgado en una pared)
//   ch: letra con que se dibuja (public/corredora.js · muebleD / cuadroD / alfombraD).
// · defecto(tipo): los muebles con que viene amoblado cada tipo (los mismos del piloto).
(function (root) {
  'use strict';
  const PLANTAS = {
    estudio: {
      rows: ['###############', '#nKKx.y..#zwv.#', '#.KK.....#....#', '#........##.###', '#d.......VV...#', '#l...........q#', '#.......BBB...#', '#HHHR.........#', '#..hh.........#', '#q.hh.........#', '######..#######'],
      entrada: [6, 9],
      deco: {
        zonas: [['bano', 10, 0, 13, 3], ['cocina', 1, 7, 4, 9], ['dorm', 1, 0, 8, 2]],
        alfombras: [[7, 5, 5, 2, '#b85c38', '#e8c07d'], [1, 2, 1, 2, '#6c8ebf', '#dfe8f5']],
        ventanas: [[7, 2], [13, 1]], cuadros: [[2.5, 0, 'mar'], [12, 3, 'abstracto'], [13, 3, 'planta']], camas: ['#5b8fc9']
      }
    },
    '1d': {
      rows: ['####################', '#nKKn.y#yy.....VV.q#', '#.KK...#...........#', '#......#.........l.#', '#x...d.#......BBB..#', '#####.##...........#', '#wzv#..#####.......#',
        '#...#..HHHHR...hh..#', '#...#..........hh..#', '##.##..............#', '#q................q#', '#..................#', '#########..#########'],
      entrada: [9, 11],
      deco: {
        zonas: [['dorm', 1, 0, 6, 4], ['bano', 1, 5, 3, 9], ['cocina', 7, 7, 12, 8]],
        alfombras: [[14, 2, 4, 2, '#b85c38', '#e8c07d'], [14, 6, 4, 4, '#2f6f73', '#a8d5cf'], [2, 3, 3, 1, '#6c8ebf', '#dfe8f5'], [8, 10, 4, 1, '#8d6e63', '#d7ccc8']],
        ventanas: [[5, 1], [10, 5]], cuadros: [[2.5, 0, 'mar'], [17, 0, 'abstracto'], [9, 6, 'reloj'], [3, 9, 'planta'], [6, 5, 'estrellas']], camas: ['#7d9d6c']
      }
    },
    '2d': {
      rows: ['##########################', '#nKKn.x#KK.nx#y...VV...yq#', '#.KK...#KK...#...........#', '#......#.....#...........#', '#....d.#d....#...BBB...l.#', '###.####.#####...........#',
        '#........................#', '####.########............#', '#wzv.#HHHHR..........hh..#', '#....#...............hh..#', '######..........y.......q#', '#ql......................#', '#........................#', '############..############'],
      entrada: [12, 12],
      deco: {
        zonas: [['dorm', 1, 0, 6, 4], ['dorm2', 8, 0, 12, 4], ['bano', 1, 7, 4, 9], ['cocina', 6, 8, 12, 10]],
        alfombras: [[16, 2, 6, 2, '#b85c38', '#e8c07d'], [20, 7, 4, 4, '#2f6f73', '#a8d5cf'], [2, 3, 3, 1, '#6c8ebf', '#dfe8f5'], [10, 3, 2, 1, '#e6b450', '#fff3c4'], [11, 11, 4, 1, '#8d6e63', '#d7ccc8']],
        ventanas: [[5, 1], [10, 1], [15, 9, 'vista']], cuadros: [[2.5, 0, 'mar'], [8.5, 0, 'estrellas'], [11, 7, 'reloj'], [5, 5, 'abstracto'], [11, 5, 'planta'], [2.5, 10, 'mar']], camas: ['#8e6bb3', '#f2b544']
      }
    }
  };
  // 🎨 paleta del 🪚 taller de carpintería (cada letra = un color · '.' = transparente)
  const PALETA = { '0': '#3e2723', '1': '#6d4c33', '2': '#8a6240', '3': '#b07a46', '4': '#d2a46e', '5': '#f1e4cf', '6': '#ffffff', '7': '#2d3436',
    '8': '#7f8c8d', '9': '#c0392b', a: '#e67e22', b: '#f1c40f', c: '#27ae60', d: '#2980b9', e: '#8e44ad', f: '#ff6fb5' };
  const FIJOS = 'HRwzv';                                       // instalaciones fijas (cocina y baño): no se mueven
  const ALF = { alf_terracota: ['#b85c38', '#e8c07d'], alf_azul: ['#6c8ebf', '#dfe8f5'], alf_turquesa: ['#2f6f73', '#a8d5cf'], alf_cafe: ['#8d6e63', '#d7ccc8'], alf_mostaza: ['#e6b450', '#fff3c4'],
    alf_rosa: ['#d96c8a', '#f9d5df'], alf_verde: ['#4f772d', '#c5e1a5'], alf_gris: ['#6b7280', '#e5e7eb'], alf_morada: ['#6d4c9f', '#d9c8f0'] };
  const M = (n, e, cat, w, h, precio, ch, desc) => ({ n, e, cat, w, h, precio, ch, desc });
  const MUEBLES = {
    // 🛋️ muebles (sólidos)
    cama:       M('Cama de 2 plazas', '🛏️', 'piso', 2, 2, 300, 'K', 'Con respaldo, almohadas y plumón.'),
    cama_ind:   M('Cama de 1 plaza', '🛏️', 'piso', 1, 2, 180, 'cama_ind', 'Ideal para la pieza de visitas.'),
    velador:    M('Velador con lámpara', '🕯️', 'piso', 1, 1, 60, 'n', 'Para dejar el libro antes de dormir.'),
    closet:     M('Clóset', '🚪', 'piso', 1, 1, 150, 'x', 'Dos puertas y harto espacio.'),
    librero:    M('Librero', '📚', 'piso', 1, 1, 120, 'y', 'Lleno de libros de colores.'),
    escritorio: M('Escritorio con notebook', '💻', 'piso', 1, 1, 120, 'd', 'Para estudiar y hacer tareas.'),
    lampara:    M('Lámpara de pie', '💡', 'piso', 1, 1, 60, 'l', 'Luz cálida para el living.'),
    sofa:       M('Sofá de 3 cuerpos', '🛋️', 'piso', 3, 1, 250, 'B', 'Con cojines de colores.'),
    sillon:     M('Sillón', '💺', 'piso', 1, 1, 120, 'sillon', 'Un sillón individual muy cómodo.'),
    puff:       M('Puff', '🟠', 'piso', 1, 1, 50, 'puff', 'Para sentarse en el suelo con estilo.'),
    tele:       M('Tele con mueble', '📺', 'piso', 2, 1, 300, 'V', 'Pantalla plana sobre un mueble de madera.'),
    mesa:       M('Mesa de comedor (4 sillas)', '🍽️', 'piso', 2, 2, 200, 'h', 'Con florero y individuales.'),
    mesita:     M('Mesa de centro', '☕', 'piso', 2, 1, 90, 'mesita', 'Baja, para el living.'),
    estante:    M('Estante bajo', '🗄️', 'piso', 2, 1, 100, 'estante', 'Con cajones y adornos.'),
    planta:     M('Planta grande', '🪴', 'piso', 1, 1, 40, 'q', 'Una costilla de Adán en macetero.'),
    cactus:     M('Cactus', '🌵', 'piso', 1, 1, 30, 'cactus', 'No hay que regarlo casi nunca.'),
    acuario:    M('Acuario', '🐠', 'piso', 2, 1, 350, 'acuario', 'Con peces de colores que nadan.'),
    piano:      M('Piano', '🎹', 'piso', 2, 1, 500, 'piano', 'Un piano vertical de madera.'),
    guitarra:   M('Guitarra con atril', '🎸', 'piso', 1, 1, 150, 'guitarra', 'Lista para tocar.'),
    arcade:     M('Máquina arcade', '🕹️', 'piso', 1, 1, 400, 'arcade', 'Una máquina de juegos retro.'),
    // 🧶 alfombras (se camina encima · se les puede cambiar el tamaño)
    alf_terracota: M('Alfombra terracota', '🟧', 'alfombra', 3, 2, 80, 'alf'), alf_azul: M('Alfombra azul', '🟦', 'alfombra', 3, 2, 80, 'alf'),
    alf_turquesa: M('Alfombra turquesa', '🟩', 'alfombra', 3, 2, 80, 'alf'), alf_cafe: M('Alfombra café', '🟫', 'alfombra', 3, 1, 60, 'alf'),
    alf_mostaza: M('Alfombra mostaza', '🟨', 'alfombra', 2, 1, 60, 'alf'), alf_rosa: M('Alfombra rosada', '🌸', 'alfombra', 3, 2, 80, 'alf'),
    alf_verde: M('Alfombra verde', '🌿', 'alfombra', 3, 2, 80, 'alf'), alf_gris: M('Alfombra gris', '⬜', 'alfombra', 3, 2, 80, 'alf'), alf_morada: M('Alfombra morada', '🟪', 'alfombra', 3, 2, 80, 'alf'),
    // 🖼️ en la pared
    cuadro_mar: M('Cuadro del mar', '🌊', 'muro', 1, 1, 50, 'mar'), cuadro_abstracto: M('Cuadro abstracto', '🎨', 'muro', 1, 1, 50, 'abstracto'),
    cuadro_planta: M('Lámina botánica', '🌱', 'muro', 1, 1, 40, 'planta'), cuadro_estrellas: M('Cuadro de estrellas', '✨', 'muro', 1, 1, 50, 'estrellas'),
    cuadro_montana: M('Cuadro de la cordillera', '🏔️', 'muro', 1, 1, 50, 'montana'), reloj: M('Reloj de pared', '🕒', 'muro', 1, 1, 50, 'reloj'),
    espejo: M('Espejo redondo', '🪞', 'muro', 1, 1, 70, 'espejo'), repisa: M('Repisa con plantas', '🪴', 'muro', 1, 1, 70, 'repisa'), guirnalda: M('Guirnalda de luces', '💡', 'muro', 1, 1, 60, 'guirnalda')
  };
  const POR_CH = { K: 'cama', n: 'velador', x: 'closet', y: 'librero', d: 'escritorio', l: 'lampara', B: 'sofa', V: 'tele', h: 'mesa', q: 'planta' };
  const ALF_DE_COLOR = c => Object.keys(ALF).find(k => ALF[k][0] === c) || 'alf_terracota';
  // muebles con que viene amoblado cada tipo: se leen de las filas del piloto
  function defecto(tipo) {
    const P = PLANTAS[tipo]; if (!P) return [];
    const R = P.rows, out = [], at = (x, y) => R[y] && R[y][x];
    for (let y = 0; y < R.length; y++) for (let x = 0; x < R[y].length; x++) {
      const c = R[y][x], k = POR_CH[c]; if (!k) continue;
      const m = MUEBLES[k];
      if (m.w > 1 && at(x - 1, y) === c) continue;                                  // no es la esquina del mueble
      if (m.h > 1 && at(x, y - 1) === c) continue;
      out.push({ k, x, y });
    }
    P.deco.alfombras.forEach(a => out.push({ k: ALF_DE_COLOR(a[4]), x: a[0], y: a[1], w: a[2], h: a[3] }));
    const CU = { mar: 'cuadro_mar', abstracto: 'cuadro_abstracto', planta: 'cuadro_planta', estrellas: 'cuadro_estrellas', reloj: 'reloj' };
    P.deco.cuadros.forEach(q => out.push({ k: CU[q[2]] || 'cuadro_mar', x: q[0], y: q[1] }));
    return out;
  }
  // la «cáscara»: el mapa sin los muebles que se pueden mover (quedan solo muros, piso e instalaciones fijas)
  const cascara = tipo => PLANTAS[tipo].rows.map(r => r.replace(/[nKxydlBVhq]/g, '.'));
  const HOGAR_DEF = { PLANTAS, MUEBLES, ALF, FIJOS, POR_CH, PALETA, defecto, cascara };
  if (typeof module !== 'undefined' && module.exports) module.exports = HOGAR_DEF; else root.HOGAR_DEF = HOGAR_DEF;
})(typeof window !== 'undefined' ? window : this);
