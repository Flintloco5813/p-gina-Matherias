// ===== Registro de ingresos y tiempo de juego (solo estudiantes) =====
// Se carga en index.html, chat.html y chat_lenguaje.html: <script src="jugadores_tracker.js"></script>
// Avisa al servidor cada 15 s mientras la pestaña está visible. Los profesores no se registran.
(function () {
  const INTERVAL = 15000;
  const uid = () => localStorage.getItem('rpgUserId') || '';
  const isStudent = () => sessionStorage.getItem('rol') === 'estudiante';

  // mismo id mientras la pestaña siga abierta (así pasar del mapa al chat no cuenta como otro ingreso)
  let sid = sessionStorage.getItem('jugSid');
  if (!sid) {
    sid = (window.crypto && crypto.randomUUID) ? crypto.randomUUID()
      : 'x' + Date.now().toString(16) + Math.random().toString(16).slice(2, 10);
    try { sessionStorage.setItem('jugSid', sid); } catch (e) {}
  }

  // en qué chatbot está (según la página); en el mapa del colegio no se manda nada
  const CHATS = { 'chat.html': 'mate', 'chat_lenguaje.html': 'lenguaje', 'chat_artes.html': 'artes', 'chat_edfisica.html': 'edfisica', 'chat_ingles.html': 'ingles', 'chat_ciencias.html': 'ciencias', 'chat_fisica.html': 'fisica' };
  const chat = CHATS[(location.pathname.split('/').pop() || '').toLowerCase()] || '';

  // salas especiales del mapa: se cuenta segundo a segundo cuánto rato está el estudiante dentro (pestaña a la vista)
  const ZONAS = { podcast: 'audiovisual' };            // mapa → zona (Sala Audiovisual)
  const zonaAhora = () => { try { return (typeof cur !== 'undefined' && ZONAS[cur]) || ''; } catch (e) { return ''; } };
  let zonaSeg = {}, mapaSeg = {};                       // mapaSeg: segundos en cada lugar del mapa (panel del profesor · tiempo por sector)
  const kioskoAbierto = () => { const k = document.getElementById('shop'); return !!(k && k.style.display && k.style.display !== 'none'); };   // 🌭 el kiosko es una ventana sobre el patio
  const mapaAhora = () => { try { if (kioskoAbierto()) return 'kiosko'; return typeof cur === 'string' && /^[a-z0-9_]{1,30}$/.test(cur) ? cur : ''; } catch (e) { return ''; } };
  if (!chat) setInterval(() => {
    if (document.visibilityState !== 'visible') return;
    const z = zonaAhora(); if (z) zonaSeg[z] = (zonaSeg[z] || 0) + 1;
    const m = mapaAhora(); if (m) mapaSeg[m] = (mapaSeg[m] || 0) + 1;
  }, 1000);

  let last = Date.now();
  function ping(final) {
    const now = Date.now();
    const seconds = Math.min(30, Math.max(0, Math.round((now - last) / 1000)));
    last = now;
    if (!isStudent() || !uid()) return;
    const zonas = zonaSeg, mapas = mapaSeg; zonaSeg = {}; mapaSeg = {};
    const base = { userId: uid(), sessionId: sid, seconds };
    if (chat) base.chat = chat; else { if (Object.keys(zonas).length) base.zonas = zonas; if (Object.keys(mapas).length) base.mapas = mapas; }
    const body = JSON.stringify(base);
    try {
      if (final && navigator.sendBeacon) {
        navigator.sendBeacon('/api/jugadores/ping', new Blob([body], { type: 'application/json' }));
      } else {
        fetch('/api/jugadores/ping', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => {});
      }
    } catch (e) {}
  }

  setInterval(() => {
    if (document.visibilityState === 'visible') ping(false); else last = Date.now();   // oculta = no cuenta
  }, INTERVAL);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') ping(true); else last = Date.now();
  });
  addEventListener('pagehide', () => { if (document.visibilityState === 'visible') ping(true); });
  setTimeout(() => ping(false), 3000);   // primer aviso: registra el ingreso enseguida
})();
