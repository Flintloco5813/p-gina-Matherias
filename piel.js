// ===== 🎨 COLOR DE PIEL DEL PERSONAJE =====
// Se carga al final de index.html (después de tienda_disenos.js): <script src="piel.js"></script>
// En el menú ☰ aparece «🎨 COLOR DE PIEL»: el estudiante elige el tono de su personaje (gratis). Se guarda en el servidor
// (POST /api/game/piel, ver juego.js) y se ve en el mapa, el kiosko, la Tienda de Diseño y los chatbots (avatar_guardado.js).
// Cómo se pinta: el personaje usa el color '#f5cba7' para la cara, las manos y los tobillos (también en los disfraces de
// skins_especiales.js). Mientras se dibuja TU personaje, ese color se cambia por el tono elegido. Los NPC no cambian.
// Usa del juego: rect, drawPerson, skinOf, renderMenu, me, drawHud.
(function () {
  'use strict';
  if (typeof drawPerson !== 'function' || window.PIEL) return;
  const BASE = '#f5cba7';
  const TONOS = [
    { id: 'blanca',        nombre: 'Blanca',        c: '#ffe3d3' },
    { id: 'clara',         nombre: 'Clara',         c: '#f5cba7' },
    { id: 'amarilla',      nombre: 'Amarilla',      c: '#f1d28a' },
    { id: 'triguena',      nombre: 'Trigueña',      c: '#e0ac69' },
    { id: 'morena',        nombre: 'Morena',        c: '#c68642' },
    { id: 'morena_oscura', nombre: 'Morena oscura', c: '#8d5524' },
    { id: 'negra',         nombre: 'Negra',         c: '#5a3825' }
  ];
  const colorDe = id => (TONOS.find(t => t.id === id) || {}).c;
  const mia = () => (me && me.piel && me.piel !== 'clara') ? me.piel : null;

  // ---------- Dibujo: mientras se dibuja un personaje con piel elegida, el color base se reemplaza ----------
  let tono = null;
  const _rect = rect;
  rect = function (x, y, w, h, c) { return _rect(x, y, w, h, tono && c === BASE ? tono : c); };
  const _drawPerson = drawPerson;
  drawPerson = function (x, y, body, hair, dir, walk, skin) {
    const t = skin && skin.piel && colorDe(skin.piel);
    if (!t || t === BASE) return _drawPerson.apply(this, arguments);
    const antes = tono; tono = t;
    try { return _drawPerson.apply(this, arguments); } finally { tono = antes; }
  };
  const _skinOf = skinOf;
  skinOf = function () {
    const s = _skinOf.apply(this, arguments), p = mia();
    return p ? Object.assign(s || {}, { piel: p }) : s;
  };

  // ---------- Menú ☰: elegir el color de piel ----------
  const css = document.createElement('style');
  css.textContent = '.pielRow{display:flex;flex-wrap:wrap;gap:6px}' +
    '.pielRow button{font:inherit;font-size:12px;font-weight:bold;display:flex;align-items:center;gap:6px;padding:5px 9px 5px 5px;border:2px solid #ffffff55;border-radius:16px;background:#ffffff14;color:#fff;cursor:pointer}' +
    '.pielRow button i{width:20px;height:20px;border-radius:50%;border:2px solid #0006;display:block}' +
    '.pielRow button.on{border-color:#7dff9b;background:#1e6b45}';
  document.head.appendChild(css);
  const _renderMenu = renderMenu;
  renderMenu = function () {
    _renderMenu.apply(this, arguments);
    try { pintarMenu(); } catch (e) { console.error(e); }
  };
  function pintarMenu() {
    if (sessionStorage.getItem('rol') !== 'estudiante') return;
    const body = document.getElementById('pmBody'); if (!body || document.getElementById('pmPiel')) return;
    const skins = [...body.querySelectorAll('.pmSec')].find(s => /MIS SKINS/.test(s.textContent)); if (!skins) return;
    const actual = (me && me.piel) || 'clara';
    const sec = document.createElement('div'); sec.className = 'pmSec'; sec.id = 'pmPiel';
    sec.innerHTML = '<h4>🎨 COLOR DE PIEL · TOCA PARA ELEGIR</h4><div class="pielRow">' +
      TONOS.map(t => '<button data-p="' + t.id + '" class="' + (t.id === actual ? 'on' : '') + '"><i style="background:' + t.c + '"></i>' + t.nombre + '</button>').join('') +
      '</div><div id="pmPielMsg" style="font-size:12px;color:#ffeaa7;min-height:16px;margin-top:4px"></div>';
    skins.before(sec);
    sec.querySelectorAll('[data-p]').forEach(b => {
      b.onclick = async () => {
        if (b.classList.contains('on')) return;
        sec.querySelectorAll('button').forEach(x => { x.disabled = true; });
        let texto = '';
        try {
          const r = await fetch('/api/game/piel', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId: localStorage.getItem('rpgUserId'), piel: b.dataset.p }) });
          const d = await r.json().catch(() => ({}));
          if (!r.ok) throw new Error(d.error || 'No se pudo guardar.');
          me = d.player; try { drawHud(); } catch (e) {}
          texto = d.message || '';
          if (window.SND) try { SND.play('click'); } catch (e) {}
        } catch (e) { texto = '⚠️ ' + e.message; }
        renderMenu();
        const m = document.getElementById('pmPielMsg'); if (m) m.textContent = texto;
      };
    });
  }

  window.PIEL = { TONOS, colorDe, mia };
})();
