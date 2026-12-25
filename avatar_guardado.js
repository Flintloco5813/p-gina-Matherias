// ===== 🧍 AVATAR PARA LOS CHATBOTS (parte del juego) =====
// Se carga al final de index.html: <script src="avatar_guardado.js"></script>
// Cada vez que cambia la ropa del jugador (kiosko, Tienda de Diseño, disfraces…) dibuja su personaje de frente y lo guarda
// como imagen en este navegador (localStorage «avatarJugador:<userId>»). Los chatbots (avatar_chat.js) lo muestran en vez del 🧑‍🎓.
// No usa el servidor: es una imagen chiquita (48 × 52 px) que se actualiza sola.
// Usa del juego: drawPerson, skinOf, ctx.
(function () {
  'use strict';
  if (typeof drawPerson !== 'function' || typeof skinOf !== 'function') return;
  const cv = document.createElement('canvas'); cv.width = 48; cv.height = 52;
  let ultimo = '';
  function guardar() {
    try {
      if (sessionStorage.getItem('rol') !== 'estudiante') return;          // los profesores no tienen personaje propio
      const uid = localStorage.getItem('rpgUserId'); if (!uid) return;
      const skin = skinOf(), clave = uid + '|' + JSON.stringify(skin || {});
      if (clave === ultimo) return;
      const g = cv.getContext('2d'), old = ctx;
      ctx = g;
      try { g.clearRect(0, 0, 48, 52); drawPerson(8, 14, '#e74c3c', '#3b2412', 'down', false, skin); } finally { ctx = old; }
      const img = cv.toDataURL('image/png');
      localStorage.setItem('avatarJugador:' + uid, img);
      ultimo = clave;
      // también al servidor, para que el profesor vea el personaje en la ficha del estudiante (libro de clases · Jugadores)
      fetch('/api/stats/avatar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId: uid, img }) }).catch(() => {});
    } catch (e) {}
  }
  setTimeout(guardar, 2500);
  setInterval(guardar, 2000);                                               // la ropa cambia en el kiosko, la tienda o el menú
  addEventListener('pagehide', guardar);                                     // justo antes de entrar a un chatbot
  window.AVATAR_GUARDADO = { guardar };
})();
