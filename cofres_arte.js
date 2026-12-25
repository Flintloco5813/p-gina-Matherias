// ===== 🎁 COFRES DIBUJADOS (madera, plata, oro, diamante y legendario) =====
// Se carga en los chatbots (antes de cofre_chat.js) y en el juego (antes de taller_economia.js): <script src="cofres_arte.js"></script>
// Cada cofre es un dibujo SVG con su tapa aparte, para poder abrirla en la animación.
//   COFRE_ARTE.svg(id, { abierto, clase })  → texto SVG del cofre (id: madera · plata · oro · diamante · legendario)
//   COFRE_ARTE.img(id)                      → Image lista para dibujar en el canvas (cerrado)
//   COFRE_ARTE.color(id)                    → colores del cofre (brillo, texto)
(function () {
  'use strict';
  if (window.COFRE_ARTE) return;
  // cuerpo · sombra del cuerpo · tablas/franjas · metal (bordes, bisagras, cerradura) · metal oscuro · brillo · joya
  const P = {
    madera:     { c: '#a0632e', s: '#6e3f19', t: '#8a5226', m: '#9aa3ab', mo: '#5b636b', b: '#ffe08a', j: null,      luz: '#ffd27a', nombre: '#f3c37a' },
    plata:      { c: '#c9d3dc', s: '#8795a3', t: '#b4c0cb', m: '#f4f8fb', mo: '#6d7b88', b: '#ffffff', j: '#5dade2', luz: '#e6f2ff', nombre: '#e8f1f8' },
    oro:        { c: '#f4c430', s: '#b8860b', t: '#e2b01f', m: '#fff1a8', mo: '#9c6f00', b: '#fffbe0', j: '#e74c3c', luz: '#ffe36e', nombre: '#ffd84a' },
    diamante:   { c: '#5fd3f3', s: '#1f7fae', t: '#46bde3', m: '#e9fbff', mo: '#16628a', b: '#ffffff', j: '#b388ff', luz: '#9ff0ff', nombre: '#9ff0ff' },
    legendario: { c: 'url(#arco)', s: '#5b2c83', t: 'url(#arco2)', m: '#ffe066', mo: '#a8740a', b: '#ffffff', j: '#ff4fd8', luz: '#ffb3f5', nombre: '#ffb3f5' }
  };
  const col = id => P[id] || P.madera;
  let n = 0;
  function svg(id, o) {
    o = o || {}; const k = col(id), u = 'c' + (++n);   // ids únicos para los degradados de cada dibujo
    const fill = v => String(v).replace(/url\(#(arco2?)\)/, 'url(#$1' + u + ')');
    const gema = (x, y, r) => k.j ? `<polygon points="${x},${y - r} ${x + r},${y} ${x},${y + r} ${x - r},${y}" fill="${k.j}" stroke="${k.mo}" stroke-width="1.2"/><polygon points="${x},${y - r} ${x + r * .5},${y - r * .1} ${x - r * .3},${y - r * .2}" fill="#fff" opacity=".7"/>` : '';
    const tablas = (y, h) => [26, 48, 70, 92].map(x => `<rect x="${x}" y="${y}" width="2" height="${h}" fill="${k.s}" opacity=".35"/>`).join('');
    return `<svg class="${o.clase || ''}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 104">
  <defs>
    <linearGradient id="arco${u}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff5f6d"/><stop offset=".25" stop-color="#ffc371"/><stop offset=".5" stop-color="#7cf29c"/><stop offset=".75" stop-color="#5ac8fa"/><stop offset="1" stop-color="#c77dff"/></linearGradient>
    <linearGradient id="arco2${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff8fa3"/><stop offset=".5" stop-color="#a0f0c0"/><stop offset="1" stop-color="#b9a4ff"/></linearGradient>
    <radialGradient id="luz${u}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="${k.luz}"/><stop offset="1" stop-color="${k.luz}" stop-opacity="0"/></radialGradient>
  </defs>
  <ellipse cx="60" cy="98" rx="50" ry="5" fill="#000" opacity=".28"/>
  <!-- interior (se ve cuando la tapa se abre) -->
  <g class="cfInterior" style="opacity:${o.abierto ? 1 : 0}">
    <rect x="12" y="40" width="96" height="12" rx="3" fill="${k.s}"/>
    <ellipse cx="60" cy="44" rx="44" ry="16" fill="url(#luz${u})"/>
  </g>
  <!-- cuerpo -->
  <g class="cfCuerpo">
    <rect x="10" y="46" width="100" height="48" rx="5" fill="${fill(k.c)}" stroke="${k.mo}" stroke-width="2.5"/>
    ${tablas(48, 44)}
    <rect x="10" y="46" width="100" height="7" fill="${k.s}" opacity=".45"/>
    <rect x="13" y="84" width="94" height="6" rx="2" fill="${k.s}" opacity=".35"/>
    <rect x="18" y="46" width="11" height="48" fill="${fill(k.m)}" stroke="${k.mo}" stroke-width="1.5"/>
    <rect x="91" y="46" width="11" height="48" fill="${fill(k.m)}" stroke="${k.mo}" stroke-width="1.5"/>
    ${[52, 66, 80, 88].map(y => `<circle cx="23.5" cy="${y}" r="1.6" fill="${k.mo}"/><circle cx="96.5" cy="${y}" r="1.6" fill="${k.mo}"/>`).join('')}
    <rect x="10" y="46" width="5" height="48" rx="2" fill="${k.b}" opacity=".25"/>
    <!-- cerradura -->
    <rect x="49" y="50" width="22" height="24" rx="4" fill="${k.m}" stroke="${k.mo}" stroke-width="2"/>
    <circle cx="60" cy="59" r="3.6" fill="${k.mo}"/><rect x="58.4" y="60" width="3.2" height="8" rx="1" fill="${k.mo}"/>
    ${gema(60, 80, 5)}
  </g>
  <!-- tapa -->
  <g class="cfTapa" style="transform-origin:60px 46px;transform-box:view-box;${o.abierto ? 'transform:translateY(-22px) rotate(-14deg) scaleY(.82)' : ''}">
    <path d="M10 46 L10 30 Q10 12 30 12 L90 12 Q110 12 110 30 L110 46 Z" fill="${fill(k.c)}" stroke="${k.mo}" stroke-width="2.5"/>
    <path d="M14 30 Q14 16 30 16 L90 16 Q106 16 106 30" fill="none" stroke="${k.b}" stroke-width="3" opacity=".55" stroke-linecap="round"/>
    ${tablas(18, 26)}
    <rect x="10" y="40" width="100" height="6" fill="${fill(k.m)}" stroke="${k.mo}" stroke-width="1.5"/>
    <path d="M18 46 L18 22 Q18 13 26 12.5 L29 12.4 L29 46 Z" fill="${fill(k.m)}" stroke="${k.mo}" stroke-width="1.5"/>
    <path d="M102 46 L102 22 Q102 13 94 12.5 L91 12.4 L91 46 Z" fill="${fill(k.m)}" stroke="${k.mo}" stroke-width="1.5"/>
    <rect x="52" y="38" width="16" height="12" rx="3" fill="${k.m}" stroke="${k.mo}" stroke-width="2"/>
    ${gema(60, 26, 6)}
    ${k.j ? gema(40, 28, 3.5) + gema(80, 28, 3.5) : ''}
  </g>
</svg>`;
  }
  const cache = {};
  function img(id) {
    if (cache[id]) return cache[id];
    const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg(id));
    return (cache[id] = im);
  }
  window.COFRE_ARTE = { svg, img, color: col, ids: Object.keys(P) };
})();
