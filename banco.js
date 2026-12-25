// ===== 🏦 BANCO DEL COLEGIO · CUENTA DE AHORRO (menú ☰) =====
// Se carga al final de index.html: <script src="banco.js"></script>
// En el menú ☰ aparece «🏦 BANCO DEL COLEGIO»: la billetera (💎 diamantes y 🔹 cristales; 100 🔹 = 1 💎) y la cuenta de
// ahorro, que crece cada día con la tasa que fija el profesor. El estudiante elige INTERÉS SIMPLE o COMPUESTO (si el profesor
// lo permite) y ve cuánto tendría con cada uno. Se deposita y se retira cuando se quiera. Servidor: economia.js.
// Usa del juego: renderMenu, me, drawHud.
(function () {
  'use strict';
  if (typeof renderMenu !== 'function' || window.BANCO) return;
  const uid = () => localStorage.getItem('rpgUserId') || '';
  const fmt = cr => { cr = Math.max(0, Math.round(cr || 0)); const d = Math.floor(cr / 100), c = cr % 100; return d && c ? d + ' 💎 ' + c + ' 🔹' : d ? d + ' 💎' : c + ' 🔹'; };
  const horas = ms => { const h = Math.floor(ms / 3600000), m = Math.floor(ms % 3600000 / 60000); return h ? h + ' h ' + m + ' min' : m + ' min'; };
  let E = null, cargando = false, mensaje = '';

  const css = document.createElement('style');
  css.textContent = '.bkFila{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}' +
    '.bkCaja{flex:1;min-width:130px;background:#ffffff12;border:2px solid #ffffff33;border-radius:8px;padding:6px 8px}' +
    '.bkCaja b{display:block;font-size:16px}.bkCaja small{font-size:11px;color:#cdbcff}' +
    '.bkCaja.ahorro{border-color:#7dff9b}' +
    '.bkForm{display:flex;gap:4px;flex-wrap:wrap;align-items:center;margin-top:4px}' +
    '.bkForm input{width:70px;font:inherit;font-size:13px;padding:4px;border-radius:6px;border:2px solid #4b3b8f}' +
    '.bkForm button{font:inherit;font-size:12px;font-weight:bold;padding:5px 9px;border:2px solid #fff;border-radius:8px;cursor:pointer;background:#2ecc71;color:#111}' +
    '.bkForm button.sec{background:#f1c40f}.bkForm button.ter{background:#c0392b;color:#fff}' +
    '.bkNota{font-size:11px;color:#cdbcff;line-height:1.4;margin-top:4px}' +
    '.bkTipo{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}.bkTipo button{flex:1;min-width:150px;font:inherit;font-size:12px;text-align:left;padding:6px 8px;border:2px solid #ffffff44;border-radius:8px;cursor:pointer;background:#ffffff10;color:#fff}' +
    '.bkTipo button.sel{border-color:#7dff9b;background:#7dff9b26}.bkTipo button:disabled{cursor:default;opacity:.85}.bkTipo b{display:block;font-size:13px}.bkTipo small{color:#cdbcff;font-size:11px}';
  document.head.appendChild(css);

  async function cargar() {
    try { const r = await fetch('/api/economia/estado?userId=' + encodeURIComponent(uid()), { cache: 'no-store' }); if (r.ok) E = await r.json(); } catch (e) {}
    return E;
  }
  const abierto = () => { const pm = document.getElementById('pm'); return pm && pm.style.display && pm.style.display !== 'none'; };

  const _renderMenu = renderMenu;
  renderMenu = function () {
    _renderMenu.apply(this, arguments);
    try { pintar(); } catch (e) { console.error(e); }
  };
  function pintar() {
    if (sessionStorage.getItem('rol') !== 'estudiante') return;
    const body = document.getElementById('pmBody'); if (!body || document.getElementById('pmBanco')) return;
    const skins = [...body.querySelectorAll('.pmSec')].find(x => /MIS SKINS/.test(x.textContent)); if (!skins) return;
    const sec = document.createElement('div'); sec.className = 'pmSec'; sec.id = 'pmBanco';
    skins.before(sec);
    if (!E) {
      sec.innerHTML = '<h4>🏦 BANCO DEL COLEGIO</h4><div style="font-size:12px">Cargando… 🏦</div>';
      if (!cargando) { cargando = true; cargar().then(() => { cargando = false; if (abierto()) renderMenu(); }); }
      return;
    }
    const b = E.billetera, a = E.ahorro, pct = (a.tasa != null ? a.tasa : E.tasaDiaria * 100).toLocaleString('es-CL');
    const billetera = b.diamantes * 100 + b.cristales;
    const base = a.saldo ? a.comparacion : null;            // con ahorro: proyección de SU cuenta · sin ahorro: ejemplo con 10 💎
    const ej = (t, d) => base ? fmt(base[t][d]) : fmt(t === 'simple' ? 1000 + 1000 * a.tasaDiaria * d : 1000 * Math.pow(1 + a.tasaDiaria, d));
    const opcion = (t, icono, nombre, expl) => '<button data-tipo="' + t + '" class="' + (a.tipo === t ? 'sel' : '') + '"' + (a.eligen ? '' : ' disabled') + '>' +
      '<b>' + (a.tipo === t ? '✅ ' : '') + icono + ' Interés ' + nombre + '</b><small>' + expl + '<br>' + (base ? 'Tu ahorro' : '10 💎') + ' en 30 días → <b style="display:inline;font-size:12px;color:#ffd84a">' + ej(t, 30) + '</b></small></button>';
    sec.innerHTML = '<h4>🏦 BANCO DEL COLEGIO · CUENTA DE AHORRO</h4>' +
      '<div class="bkFila"><div class="bkCaja"><small>👛 Tu billetera</small><b>' + fmt(billetera) + '</b><small>100 🔹 cristales = 1 💎</small></div>' +
      '<div class="bkCaja ahorro"><small>🏦 Ahorrado</small><b>' + fmt(a.saldo) + '</b><small>Depositado: ' + fmt(a.capital) + ' · intereses: ' + fmt(a.ganado) + '</small></div></div>' +
      '<div class="bkNota">📈 Tu ahorro gana <b>' + pct + ' % cada día</b> (la tasa la fija el profesor). ' + (a.eligen ? 'Elige cómo quieres que crezca:' : 'El profesor decidió el tipo de interés para todas las cuentas:') + '</div>' +
      '<div class="bkTipo">' + opcion('simple', '📏', 'simple', 'Ganas siempre sobre lo que depositaste.') + opcion('compuesto', '❄️', 'compuesto', 'Ganas también sobre los intereses: bola de nieve.') + '</div>' +
      (a.saldo ? '<div class="bkNota">Próximo pago en ' + horas(a.proximoPagoEn) + '. Si no retiras nada, con tu interés ' + a.tipo + ' tendrás <b>' + fmt(a.proyeccion[7]) + '</b> en 7 días y <b>' + fmt(a.proyeccion[30]) + '</b> en 30 días.</div>' : '') +
      '<div class="bkForm"><input id="bkDep" type="number" min="1" step="1" placeholder="💎"><button id="bkDepB">⬆️ Depositar 💎</button>' +
      '<input id="bkRet" type="number" min="1" step="1" placeholder="💎"><button class="sec" id="bkRetB">⬇️ Retirar 💎</button>' +
      (a.saldo ? '<button class="ter" id="bkTodo">Retirar todo</button>' : '') + '</div>' +
      '<div id="bkMsg" style="font-size:12px;color:#ffeaa7;min-height:16px;margin-top:4px">' + mensaje + '</div>';
    mensaje = '';
    ['bkDep', 'bkRet'].forEach(id => { const i = document.getElementById(id); i.onkeydown = e => e.stopPropagation(); });
    const operar = async (url, cuerpo) => {
      sec.querySelectorAll('button').forEach(x => { x.disabled = true; });
      try {
        const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ userId: uid() }, cuerpo)) });
        const d = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(d.error || 'No se pudo conectar.');
        if (d.player) { me = d.player; try { drawHud(); } catch (e) {} }
        mensaje = d.message || '';
        try { if (window.SND) SND.play('coin'); } catch (e) {}
      } catch (e) { mensaje = '⚠️ ' + e.message; }
      await cargar(); renderMenu();
    };
    document.getElementById('bkDepB').onclick = () => operar('/api/economia/depositar', { diamantes: Number(document.getElementById('bkDep').value) });
    document.getElementById('bkRetB').onclick = () => operar('/api/economia/retirar', { diamantes: Number(document.getElementById('bkRet').value) });
    const todo = document.getElementById('bkTodo'); if (todo) todo.onclick = () => operar('/api/economia/retirar', { todo: true });
    sec.querySelectorAll('.bkTipo button').forEach(x => { x.onclick = () => { if (a.eligen && x.dataset.tipo !== a.tipo) operar('/api/economia/tipo-ahorro', { tipo: x.dataset.tipo }); }; });
  }
  // cada vez que se abre el menú, los datos se piden de nuevo (los intereses pudieron haber crecido)
  const _openMenu = window.openMenu;
  if (typeof _openMenu === 'function') window.openMenu = function () { E = null; return _openMenu.apply(this, arguments); };

  // mientras el menú está abierto, se revisa cada 10 s si el profesor cambió la tasa o el tipo de interés
  setInterval(async () => {
    if (!E || !abierto() || sessionStorage.getItem('rol') !== 'estudiante' || document.hidden) return;
    const antes = E.ahorro || {};
    try {
      const r = await fetch('/api/economia/estado?userId=' + encodeURIComponent(uid()), { cache: 'no-store' }); if (!r.ok) return;
      const d = await r.json(), a = d.ahorro || {};
      if (a.tasa !== antes.tasa || a.tipo !== antes.tipo || a.eligen !== antes.eligen || a.saldo !== antes.saldo) {
        if (a.tasa !== antes.tasa) mensaje = '📢 El profesor cambió la ganancia: ahora tu ahorro gana ' + String(a.tasa).replace('.', ',') + ' % al día.';
        E = d; renderMenu();
      }
    } catch (e) {}
  }, 10000);

  window.BANCO = { recargar: cargar };
})();
