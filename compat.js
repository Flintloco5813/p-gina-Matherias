// ===== COMPATIBILIDAD CON NAVEGADORES ANTIGUOS (celulares con WebView viejo, DuckDuckGo, etc.) =====
// Se carga primero (en <head>). Hace dos cosas:
//  1) Agrega ctx.getTransform() y setTransform(matriz) a los lienzos si el navegador no los tiene (Chrome < 68):
//     el juego los usa en cada cuadro y, sin ellos, el colegio quedaba en negro.
//  2) Si algo falla al dibujar un cuadro, el juego sigue dibujando el siguiente (antes se detenía y quedaba negro)
//     y muestra el error abajo a la izquierda, para poder mandarle una foto al profesor.
(function () {
  'use strict';
  var P = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype;
  if (P && !P.getTransform) {
    var pilas = new WeakMap();
    var est = function (g) { var s = pilas.get(g); if (!s) { s = { m: [1, 0, 0, 1, 0, 0], p: [] }; pilas.set(g, s); } return s; };
    var mul = function (m, a, b, c, d, e, f) {
      return [m[0] * a + m[2] * b, m[1] * a + m[3] * b, m[0] * c + m[2] * d, m[1] * c + m[3] * d, m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]];
    };
    var envolver = function (n, fn) { var o = P[n]; if (!o) return; P[n] = function () { fn.call(this, est(this), arguments); return o.apply(this, arguments); }; };
    envolver('save', function (s) { s.p.push(s.m.slice()); });
    envolver('restore', function (s) { if (s.p.length) s.m = s.p.pop(); });
    envolver('translate', function (s, a) { s.m = mul(s.m, 1, 0, 0, 1, +a[0] || 0, +a[1] || 0); });
    envolver('scale', function (s, a) { s.m = mul(s.m, +a[0], 0, 0, +a[1], 0, 0); });
    envolver('rotate', function (s, a) { var c = Math.cos(a[0]), n = Math.sin(a[0]); s.m = mul(s.m, c, n, -n, c, 0, 0); });
    envolver('transform', function (s, a) { s.m = mul(s.m, +a[0], +a[1], +a[2], +a[3], +a[4], +a[5]); });
    var setO = P.setTransform;
    P.setTransform = function (a, b, c, d, e, f) {
      if (a && typeof a === 'object') { b = a.b; c = a.c; d = a.d; e = a.e; f = a.f; a = a.a; }
      if (a === undefined) { a = 1; b = 0; c = 0; d = 1; e = 0; f = 0; }
      est(this).m = [+a, +b, +c, +d, +e, +f];
      return setO.call(this, a, b, c, d, e, f);
    };
    if (!P.resetTransform) P.resetTransform = function () { this.setTransform(1, 0, 0, 1, 0, 0); };
    P.getTransform = function () {
      var m = est(this).m;
      return { a: m[0], b: m[1], c: m[2], d: m[3], e: m[4], f: m[5], m11: m[0], m12: m[1], m21: m[2], m22: m[3], m41: m[4], m42: m[5], is2D: true };
    };
  } else if (P) {
    // tiene getTransform pero quizás no acepta setTransform(matriz)
    try { var t = document.createElement('canvas').getContext('2d'); t.setTransform({ a: 2, b: 0, c: 0, d: 2, e: 0, f: 0 }); if (t.getTransform().a !== 2) throw 0; }
    catch (x) { var s0 = P.setTransform; P.setTransform = function (a, b, c, d, e, f) { if (a && typeof a === 'object') return s0.call(this, a.a, a.b, a.c, a.d, a.e, a.f); return s0.apply(this, arguments); }; }
  }

  // ---- aviso de error en pantalla (solo el primero, chiquito) ----
  var avisado = false;
  function avisar(msg) {
    if (avisado || !document.body) return; avisado = true;
    var d = document.createElement('div');
    d.style.cssText = 'position:fixed;left:6px;bottom:6px;z-index:99999;max-width:70vw;background:rgba(120,0,0,.85);color:#fff;font:11px monospace;padding:4px 6px;border-radius:6px;pointer-events:none';
    d.textContent = '⚠️ ' + String(msg).slice(0, 160) + ' · ' + (navigator.userAgent.match(/(Chrome|Version)\/[\d.]+/) || [''])[0];
    document.body.appendChild(d); setTimeout(function () { d.remove ? d.remove() : d.parentNode.removeChild(d); }, 30000);
  }
  // ---- el dibujo del juego nunca se detiene por un error ----
  var ultimo = 0;
  function blindar() {
    var orig = window.render;
    if (typeof orig !== 'function' || orig.__blindado) return;
    var nuevo = function (ts) {
      try { orig(ts); ultimo = Date.now(); }
      catch (e) {
        avisar((e && e.message) || e);
        try { var g = document.getElementById('c').getContext('2d'); for (var i = 0; i < 12; i++) g.restore(); g.setTransform(1, 0, 0, 1, 0, 0); } catch (x) {}
        requestAnimationFrame(window.render);
      }
    };
    nuevo.__blindado = true;
    window.render = nuevo; ultimo = Date.now();
  }
  window.addEventListener('load', function () {
    blindar();
    setInterval(function () {   // si el dibujo se detuvo (ej: falló el primer cuadro antes de blindarlo), se reanuda
      if (!document.hidden && typeof window.render === 'function' && Date.now() - ultimo > 2500) { ultimo = Date.now(); requestAnimationFrame(window.render); }
    }, 1000);
  });
})();
