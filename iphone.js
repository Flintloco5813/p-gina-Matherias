// ===== Ajustes para iPhone / iPad (Safari) y celulares en general =====
// Se carga al principio de index.html y de todos los chatbots: <script src="iphone.js"></script>
//  · Safari agranda solo las letras al poner el iPhone en horizontal y desordena los textos → se fija el tamaño.
//  · "100dvh" no existe antes de iOS 15.4 (la regla completa se descarta y el mapa/chat queda mal calculado):
//    se calcula el alto visible de verdad y se guarda en la variable CSS --alto (las páginas usan var(--alto,100dvh)).
//  · Un campo de texto con letra menor a 16 px hace que el iPhone haga zoom al escribir y no lo devuelve → mínimo 16 px.
//  · En los chats, el alto sigue al teclado del celular (visualViewport) y la página no queda corrida al cerrarlo.
//  · Mantener apretado el joystick o el botón A no debe seleccionar texto ni abrir la lupa / el menú de copiar.
(function () {
  'use strict';
  var d = document.documentElement;
  var ua = navigator.userAgent || '';
  var esIOS = /iP(hone|od|ad)/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (esIOS) d.classList.add('ios');

  // En los chats se usa el alto VISIBLE de verdad (visualViewport): con el teclado del celular abierto el chat se achica en vez
  // de quedar tapado. Algunos celulares (por ejemplo al cerrar el teclado con «atrás») no avisan bien: por eso además se
  // revisa el alto cada medio segundo. Mientras el teclado está abierto, <html> lleva la clase «kb» (los chats esconden la
  // escena); al cerrarse se quita, se suelta el campo de texto y la página vuelve arriba (no queda un espacio vacío).
  var vv = window.visualViewport;
  var enChat = !!vv && /\/chat[^/]*\.html$/.test(location.pathname);
  var base = 0, anchoBase = 0, ultimoAlto = 0;
  function fijarAlto() {
    if (!enChat) { d.style.setProperty('--alto', (window.innerHeight || d.clientHeight) + 'px'); return; }
    if (vv.scale > 1.01) return;                              // zoom con los dedos: no se toca nada
    var h = Math.round(vv.height), w = Math.round(vv.width);
    if (w !== anchoBase) { anchoBase = w; base = 0; }          // giró el celular: se vuelve a medir
    base = Math.max(base, h, window.innerHeight || 0);
    var abierto = h < base * 0.8;                               // el teclado ocupa al menos un 20 % de la pantalla
    var alto = h;                                               // siempre el alto que realmente se ve (con barra del navegador arriba o abajo): la línea para escribir nunca queda escondida
    if (alto !== ultimoAlto) { d.style.setProperty('--alto', alto + 'px'); ultimoAlto = alto; }
    var antes = d.classList.contains('kb');
    d.classList.toggle('kb', abierto);
    if (antes && !abierto) {                                    // se cerró el teclado
      var a = document.activeElement;
      if (a && /^(INPUT|TEXTAREA)$/.test(a.tagName)) a.blur();
    }
    if (window.scrollY || d.scrollTop) window.scrollTo(0, 0);
  }
  fijarAlto();
  addEventListener('resize', fijarAlto);
  if (enChat) {
    vv.addEventListener('resize', fijarAlto); vv.addEventListener('scroll', fijarAlto);
    document.addEventListener('focusout', function () { setTimeout(fijarAlto, 80); setTimeout(fijarAlto, 400); });
    setInterval(fijarAlto, 500);
  }
  addEventListener('orientationchange', function () { base = 0; fijarAlto(); setTimeout(fijarAlto, 300); setTimeout(fijarAlto, 800); });
  addEventListener('pageshow', fijarAlto);

  var css = document.createElement('style');
  css.textContent =
    'html{-webkit-text-size-adjust:100%;text-size-adjust:100%}' +
    'button,a,[role=button]{touch-action:manipulation}' +
    '#joy,#knob,#act,#ctl,canvas{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}' +
    '@media (pointer:coarse){input:not([type=file]):not([type=checkbox]):not([type=radio]):not([type=range]),textarea,select{font-size:16px!important}}';
  (document.head || d).appendChild(css);
})();
