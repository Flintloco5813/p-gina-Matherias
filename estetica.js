// 🎨 ESTÉTICA "COZY" DEL MUNDO
// 1) Pisos con textura según el color de cada lugar: pasto (mechones y florcitas), madera (tablas con veta) o baldosas (con relieve).
// 2) Muros con luz arriba y textura.
// 3) Todo lo que va encima del piso (muebles, plantas, puertas, personajes, NPC…) se dibuja en una capa aparte y,
//    al juntarla con el piso, se le agrega un contorno oscuro y una sombra suave sobre el piso. Es automático:
//    sirve para todas las salas y para lo que se agregue más adelante.
// Se apaga con window.ESTETICA_OFF = true.
(function () {
  'use strict';
  const T = 32;
  const BORDE_CSS = 'rgb(43,29,46)';
  const proto = CanvasRenderingContext2D.prototype;

  // ---------- colores ----------
  function rgb(c) {
    if (c[0] === '#') { if (c.length === 4) c = '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3]; return [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16)); }
    const m = c.match(/\d+(\.\d+)?/g); return m ? m.slice(0, 3).map(Number) : [128, 128, 128];
  }
  const hex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const luz = (a, t) => mix(a, [255, 255, 255], t), osc = (a, t) => mix(a, [20, 10, 30], t);
  function hsl([r, g, b]) {
    r /= 255; g /= 255; b /= 255; const M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2;
    if (M === m) return [0, 0, l];
    const d = M - m, s = l > .5 ? d / (2 - M - m) : d / (M + m);
    let h = M === r ? (g - b) / d + (g < b ? 6 : 0) : M === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [h * 60, s, l];
  }
  function familia(c) {
    const [h, s, l] = hsl(rgb(c));
    if (h >= 65 && h <= 170 && s > .22 && l < .75) return 'pasto';
    if (h >= 12 && h <= 48 && s > .28 && l > .3 && l < .78) return 'madera';
    if (s < .22 || l > .8) return 'baldosa';
    return 'alfombra';
  }
  // azar fijo por casilla
  const azar = (x, y, k) => { let n = (x * 374761393 + y * 668265263 + k * 2147483647) | 0; n = (n ^ (n >>> 13)) * 1274126177 | 0; return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };

  // ---------- casillas de piso (se dibujan una vez y se guardan) ----------
  const cache = new Map();
  function lienzo() { const c = document.createElement('canvas'); c.width = c.height = T; const g = c.getContext('2d'); return [c, g]; }
  function px(g, x, y, col) { g.fillStyle = col; g.fillRect(x, y, 1, 1); }
  function casilla(fam, cA, cB, v, sinFlor) {
    const k = fam + cA + cB + v + (sinFlor ? 's' : '');
    if (cache.has(k)) return cache.get(k);
    const [cv, g] = lienzo(), A = rgb(cA), B = rgb(cB);
    const r = (i) => azar(v * 31 + i, i * 7 + v, 3);
    if (fam === 'pasto') {
      const base = mix(A, B, .5 + (v % 3 - 1) * .18);
      g.fillStyle = hex(base); g.fillRect(0, 0, T, T);
      for (let i = 0; i < 70; i++) px(g, r(i) * T | 0, r(i + 99) * T | 0, hex(i % 2 ? luz(base, .12) : osc(base, .1)));
      for (let i = 0; i < 4; i++) {   // mechones en «v»
        const x = 2 + r(i + 300) * (T - 4) | 0, y = 2 + r(i + 400) * (T - 3) | 0, c = hex(osc(base, .22));
        px(g, x, y, c); px(g, x - 1, y - 1, c); px(g, x + 1, y - 1, c);
      }
      if (!sinFlor && v % 4 === 0) {   // florcita
        const x = 6 + r(500) * 20 | 0, y = 6 + r(501) * 20 | 0, f = ['#ffffff', '#ffd24d', '#ff8fb3', '#b78cff'][v % 4];
        px(g, x, y - 1, f); px(g, x - 1, y, f); px(g, x + 1, y, f); px(g, x, y + 1, f); px(g, x, y, '#ffe16b');
      }
    } else if (fam === 'madera') {
      const tablas = 3, alto = T / tablas;   // tablas horizontales con uniones desfasadas
      for (let t = 0; t < tablas; t++) {
        const tono = mix(A, B, (azar(v, t, 9) * .9)), y0 = Math.round(t * alto), y1 = Math.round((t + 1) * alto);
        g.fillStyle = hex(tono); g.fillRect(0, y0, T, y1 - y0);
        g.fillStyle = hex(luz(tono, .14)); g.fillRect(0, y0, T, 1);
        g.fillStyle = hex(osc(tono, .28)); g.fillRect(0, y1 - 1, T, 1);
        const u = Math.round(azar(v, t, 5) * (T - 6)) + 3; if ((v + t) % 2) { g.fillRect(u, y0, 1, y1 - y0); }
        for (let i = 0; i < 3; i++) {   // vetas
          const y = y0 + 2 + Math.round(azar(v, t * 10 + i, 7) * (y1 - y0 - 4)), x = Math.round(azar(v, t * 10 + i, 8) * T), w = 4 + Math.round(azar(v, i, t) * 8);
          g.fillStyle = hex(osc(tono, .12)); g.fillRect(x, y, w, 1);
        }
      }
    } else {   // baldosa / alfombra: relieve y moteado
      const base = rgb(v % 2 ? cA : cB);
      g.fillStyle = hex(base); g.fillRect(0, 0, T, T);
      const n = fam === 'alfombra' ? 60 : 26;
      for (let i = 0; i < n; i++) px(g, r(i) * T | 0, r(i + 50) * T | 0, hex(i % 2 ? luz(base, .1) : osc(base, .08)));
      if (fam === 'baldosa') {
        g.fillStyle = hex(luz(base, .22)); g.fillRect(1, 1, T - 2, 1); g.fillRect(1, 1, 1, T - 2);
        g.fillStyle = hex(osc(base, .16)); g.fillRect(1, T - 2, T - 2, 1); g.fillRect(T - 2, 1, 1, T - 2);
        g.fillStyle = hex(osc(base, .3)); g.fillRect(0, T - 1, T, 1); g.fillRect(T - 1, 0, 1, T);
      } else {
        g.fillStyle = hex(osc(base, .07)); g.fillRect(0, T - 1, T, 1); g.fillRect(T - 1, 0, 1, T);
      }
    }
    cache.set(k, cv); return cv;
  }
  function muro(c, trim, v) {
    const k = 'muro' + c + trim + v;
    if (cache.has(k)) return cache.get(k);
    const [cv, g] = lienzo(), A = rgb(c), TR = rgb(trim);
    g.fillStyle = c; g.fillRect(0, 0, T, T);
    for (let i = 0; i < 40; i++) px(g, azar(v, i, 1) * T | 0, azar(v, i, 2) * (T - 6) | 0, hex(i % 2 ? luz(A, .08) : osc(A, .08)));
    g.fillStyle = hex(luz(A, .16)); g.fillRect(0, 0, T, 2);
    g.fillStyle = trim; g.fillRect(0, T - 6, T, 6);
    g.fillStyle = hex(luz(TR, .18)); g.fillRect(0, T - 6, T, 1);
    g.fillStyle = hex(osc(TR, .3)); g.fillRect(0, T - 1, T, 1);
    for (let x = (v % 2) * 8; x < T; x += 16) { g.fillStyle = hex(osc(TR, .15)); g.fillRect(x, T - 5, 1, 4); }
    cache.set(k, cv); return cv;
  }


  // ---------- dibujos con forma orgánica (árboles y plantas en macetero) ----------
  const SPR = {"arbol1": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACIAAAAwCAYAAAB0WahSAAACNElEQVR42u2Zv0/CQBTHX7WTCZGhgyFhskOHYtxkakJnhw5uDPAPoPEPYPIfMPgPyMDg5uSoCRNsBprYARZJCMYOVRInTZ0eqdfr/QBNGnMvYaD33t2n33vv3RG0GGLIg21BTkyBKBAFokBa/fpGnVFbt7OSC4+DCCpW8YfPldPT/gwEAcZBxPWtWEVhGGEQGQASRkQdIZDLyRnV6fZ+AtHsA4rlHQAA8FwTrruj1XcZICZIq1+P90sGDIKQOr6YR+C5Zmb87f0k9Sz0l+B3+ikYnQUxDiJ4fc9WynPNTEgcJ1WTKl+EwLfmWTCcU58NghA810xB2KdOzAVJQrCsahlw3R1B1TKg2ThIjVtHJQCAFQzPdNYgSkqqghM3GwfMrUFDn9BfrtdZefuKyuAnGM6hahm/01ntUyfWd7eZEHulotQiSUVRFbJyUltTOylLNy1MTswLXoLTynetQ28xj6iVIgJh2AWxHLlyehp5ePHyJ6mG55rcKqGVr05zMoKClEIIkayQje8jtZMytYx/yzBZD9u1WHpraBUUzT4y80GkG3++fYk3NJEcEVk0edbou9spiMw+wspunJg2GS8u2VnJEt4SCUoChP4yE4KMk8kt6n2ELC/DLqwWyJJW1DCeVCTzYkSrdZEOuW6cznJmTep3+trN+fGP8bvhFPzOk3bYrsWyquki5Ekg8m2eX95ScY8XD5r0lok40aRUPzkViAJRIHkD0TcJvhtO/58imvpTIK8g31IbLABsHzEmAAAAAElFTkSuQmCC", "arbol2": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACIAAAAwCAYAAAB0WahSAAACIElEQVR42u2Zv0rDUBTGv7SdBG2HDlJw69AhuupiwIKbQwc3B30BCz6Ak29gX0AHB8HByUVQqCDtJlowg4JYCAoZokInJU4n3rb3b+qfIveDUJLe3PPLd05OblonRoxxUAZjIgtiQSyIBRlVubQnbjbXYgC4OA2wuFxKjje8AyfNfI5ui6fApBs/4o6brRRSQSlBCEAUWCYWSgUmBdlsrsUqgKjbQ2FmQhtMBJMZBaJWLSeftMl040dw6178rXdNrVpGyw9RmS+h5YfJJnMOAIruJBcmY+oGXTkbdKFS7PuegrJSpS+XxoVBgL39a2yszwEAWn4oDRp23vSK1a17cdGd5A6eLhX6IHipYN1hdXx2NwTS2W06xo5QIVJwUT20/JALWauWExgAyOWz6hoJO299eaaUyIoRAPx2IIQcPHa1c+5IQcguynPU7SkBSJX5knKMKO1cR5ZWZ7Sr/Uefvg3vwGHbs98O8BREWkVJegqioU3milZDI1fYCdnCM1XU7Q01NaOGRgVMMIMusW7IIN5fPtR9hAdh8mDTEa+XGKWG17pHgZC2+POjrvAWU00qO4/G5vLZJDXKzsoGYCcnZ0RXZeqC0UPPJKjOWJ4bwhWaaPEiEk2qc94ggPaaVTb5dnaqb3/n4zUVhNEqnqfDrZX48fnlK9BDiP3LW8ete7Es6K+9YJlC2FdOC2JBLMif/lADACft+//niGP/FBhXkE/hLzAwdeDz9gAAAABJRU5ErkJggg==", "arbol3": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACIAAAAwCAYAAAB0WahSAAACLElEQVR42u1ZMUvDQBj90mYSSjtEkEI3hwwRHAQ7Bers4ODW3c2CP8A/UX+Dg+DgoougEpd2cGqGDLpYCBUyJBQ6JcRBr1yu313u2oJF7ptCuS/37n3vvaStkUMOm1AV2JDSQDQQDUQDWbXMZZrOva50HF+514bMOkMl4gmAURBL9+zZDSkw0kDOvW7OAjg52kXX3j29L4ApY0cKCA/EIIjQ9ZMQZyzyp+D3PUNZI2QUr48hNFpbUiBEZTk1ddcQFkZBXAABADAIImjbVuGzYBhCMAxLwTg9N5dmhB4FTwc0mEEQgX3YFI4FACAez+TFyoKgR0BvTBfLDk+0RCcAsKAVoUboDUW0L6MXKY1gFBLqVynChlmvlmvk+XYMllMrgNlpNtYa52mSlTPSOW0BABScQgQ4CeP5NU8XZIRkHTlQPJ4tZ19RSLVtC7XwJPyxOr2WHIg+GBZqaLJiSUpbGXOSjGNIvZzdG0r2ZUtFK23b4oLBLFzBxMormeRUsTSdskovRuu0sFTER/4UVfgkjCEezxaePezIRDFPFz0aVKxOz81FVmNPZtarkCbZPH9YoOQzlg0aiCnaCAODUUsCiteTJhlECR+E8MWI+7j+PT17rVpKD72yeE6TrHDD/ctOniZZKUDpQMNYYW/u9z3j5uK40Pww/IC3g20lAFKMkEan5+bs6Ul9fiXcnrLNlUcje7NVevRXTg1EA9FA/uSHGjrS/x0jhv5TYFOBfANnjVI4YFS9FwAAAABJRU5ErkJggg==", "planta1": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABoAAAAgCAYAAAAMq2gFAAABdElEQVR42mP8z/CfgR6AiYFOgIUcTQ0X0zCCoUF/FiPFFqEbfODkUwYGBgaGGA8DhiU7LjDEeBgw6OTZ/b8y6RBOyxgJxVHDxbT/MINhIMbDgIGBgYHhyN1HDDbKcnDxFLlW8iya86gaLrlkxwW4uIKqEIZamIW4LMMbdEfuPiIYrDAL0H1HtEVzHlX/Z7iLXe7B7Xe4Hfao+j82X7HgipcHd7/jNBAWR9h8feTuI4YUYnyELfKJCVJcjqJphtXJs/tPlQwLc72CqhBWn4jo8FLXR/iCq+Fi2n/kjI6Sj4iJH1LAmyufGRgYGBiuTDrESLdClWYWIfsGIzGsmXsDa0Qia8QX4bjUYk112BQRaxg6QC7NMQpVbHkABvYa2cLZzucOE20J3tJ7vp/+fy1pQaLj5NrT9wwMDAwMiZsuMg5oVY7TosRNFxklFBVIMgyXbwaHj0YtosiifUfOk5S0KWrXEWMIxT7Cl1xJVcs47Br5dLMIAB8/pz6QdWKZAAAAAElFTkSuQmCC", "planta2": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABoAAAAgCAYAAAAMq2gFAAABnUlEQVR42mP8z/CfgR6AiYFOgIVYhQ0X07B6vUF/FiMx+hmJCbqGi2n/D5x8ilXOwVyaYc3cGwxXJh1ipCjo8FnCwMDAcODkUwYRHV7K4qjhYtp/GUFRooJWJ8/uP1lxNOdR9X8ZBlGGI3cfMcR4GDAwMDAwLNlxAadBhHxFMOhslOUYSEkwuBINzsSQsD8WQ+LB7XdEWehgLo2RIlnIyROwoEQGyMEKSzw6eXb/YakRp0UKQpwMB04+ZVBQFcLwyZG7jwg65s2Vz8QlBhlBUYYYD9TEAHP5g9vvGBRUhUgKBYw4gkXmg3ff8SaOJTsuYPUtso+QMzELrsyJy8XIwYYvcaAnd7iPdPLs/uPKC9gsJSYFOphLw1MeikXEZDxSACxBXJl0iBEedFcmHWLEV4ygpyJCjkJXj5EYCJVZpAKC+Qgb2Gtki8J3PneYKEvwFkHz/fT/a0kLEu2Ia0/fMzAwMDAkbrrIOKBVOU6LEjddZJRQVCDJMFy+GRw+GrWIIov2HTlPUtKmqAFJjCEU+whfciVVLeOwa+TTzSIAuamy9aIxquAAAAAASUVORK5CYII="};
  const IMG = {}; for (const k in SPR) { const im = new Image(); im.src = SPR[k]; IMG[k] = im; }
  const listo = im => im.complete && im.naturalWidth;

  // ---------- casillas completas de «piso» pintadas por los dibujos de cada lugar ----------
  // (el pasto bajo un árbol, el cemento de una vereda…) van al piso con textura y no a la capa de objetos,
  // así no quedan cuadrados con contorno.
  function esPiso(c) {
    if (typeof c !== 'string' || c.indexOf('rgba') === 0) return false;
    const fl = MAPS[cur] && MAPS[cur].fl; if (fl && (c === fl[0] || c === fl[1])) return true;
    const f = familia(c), [h, s, l] = hsl(rgb(c));
    return f === 'pasto' || (s < .12 && l > .72);
  }

  // ---------- capa de objetos con contorno y sombra ----------
  let _t0 = 0, _ema = 0, _n = 0, _lentos = 0, camE = 0, camF = 0, capa = null, cg = null, sil = null, sg = null, bv = null, bg = null, pat = null, g0 = null, pjAntes = null, img = null;
  function patron(c) {   // moteado de 64×64 px: puntitos claros y oscuros
    if (!pat) {
      const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d');
      for (let i = 0; i < 260; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.09)' : 'rgba(20,10,30,.09)'; g.fillRect(azar(i, 1, 4) * 64 | 0, azar(i, 2, 4) * 64 | 0, 1, 1); }
      pat = cv;
    }
    if (!patron.o || patron.c !== c) { patron.o = c.createPattern(pat, 'repeat'); patron.c = c; }
    return patron.o;
  }
  function asegurar(w, h) {
    if (!capa) {
      capa = document.createElement('canvas'); cg = capa.getContext('2d');
      sil = document.createElement('canvas'); sg = sil.getContext('2d');
      bv = document.createElement('canvas'); bg = bv.getContext('2d');
    }
    if (capa.width !== w || capa.height !== h) { capa.width = sil.width = bv.width = w; capa.height = sil.height = bv.height = h; }
  }

  const E = window.ESTETICA = {
    g: null,        // contexto del mundo durante render()
    capa: null,     // contexto de la capa de objetos mientras está abierta
    activa() { return !window.ESTETICA_OFF; },
    ligero: false,   // si el equipo anda lento, se apagan solo los contornos y sombras (las texturas siguen)
    inicio() {
      E.g = E.activa() ? ctx : null; E.capa = null;
      const t = performance.now();
      // solo se cuentan los cuadros normales: un tirón suelto (al entrar a un lugar se arman el agua, los arbustos…) no cuenta
      if (_t0) { const dt = t - _t0; if (dt < 90) { _ema = _ema ? _ema * .95 + dt * .05 : dt; _n++; _lentos = _ema > 26 ? _lentos + 1 : 0; } }
      _t0 = t;
      if (!E.ligero && _n > 150 && _lentos > 240) { E.ligero = true; console.info('🎨 estética en modo liviano (equipo lento)'); }   // lento ~8 s seguidos
    },
    enMundo() { return !!E.g && (ctx === E.g || ctx === E.capa); },
    piso(X, Y, x, y, fl) {
      const fam = familia(fl[0]), r = azar(x, y, 1);
      const v = (fam === 'baldosa' || fam === 'alfombra') ? ((x + y) % 2) + 2 * Math.floor(r * 3) : Math.floor(r * 8);
      ctx.drawImage(casilla(fam, fl[0], fl[1], v), X, Y);
    },
    muro(X, Y, x, y, c, trim) { ctx.drawImage(muro(c, trim, (x * 3 + y) % 4), X, Y); },
    arbol(X, Y, x, y) {
      const im = IMG['arbol' + (1 + (x * 7 + y * 3) % 3)];
      if (!listo(im)) return false;
      ctx.drawImage(im, X + 16 - 17, Y + T - 46); return true;
    },
    planta(X, Y, x, y) {
      const im = IMG['planta' + (1 + (x + y) % 2)];
      if (!listo(im)) return false;
      ctx.drawImage(im, X + 3, Y + T - 32); return true;
    },
    // rect() de casilla completa con color de piso → al piso (con textura), fuera de la capa
    rectPiso(x, y, w, h, c) {
      if (!E.capa || ctx !== E.capa || w !== T || h !== T || x % T || y % T || !esPiso(c)) return false;
      const fam = familia(c), X = x / T, Y = y / T, r = azar(X, Y, 1);
      g0.drawImage(casilla(fam, c, c, fam === 'baldosa' ? ((X + Y) % 2) + 2 * Math.floor(r * 3) : Math.floor(r * 8), true), x, y);
      return true;
    },
    abrir() {
      if (!E.g || ctx !== E.g || E.capa || E.ligero) return;
      g0 = ctx; const cv = g0.canvas; asegurar(cv.width, cv.height);
      proto.setTransform.call(cg, 1, 0, 0, 1, 0, 0); cg.clearRect(0, 0, capa.width, capa.height);
      { const m = g0.getTransform(); camE = m.e; camF = m.f; }
      proto.setTransform.call(cg, g0.getTransform());
      cg.imageSmoothingEnabled = false;
      // las capas «de pantalla» (setTransform) usan la misma regla que el mundo
      cg.setTransform = function (a, b, c, d, e, f) { g0.setTransform(a, b, c, d, e, f); proto.setTransform.call(cg, g0.getTransform()); };
      cg.resetTransform = function () { cg.setTransform(1, 0, 0, 1, 0, 0); };
      E.capa = cg; ctx = cg;
      if (window.PJ && PJ.mundo === g0) { pjAntes = g0; PJ.mundo = cg; } else pjAntes = null;
    },
    cerrar() {
      if (!E.capa) return;
      const w = capa.width, h = capa.height;
      ctx = g0; E.capa = null; if (pjAntes && window.PJ) PJ.mundo = g0;
      // Todo con composición de lienzos (lo hace la tarjeta gráfica): sin leer píxeles, rápido en celulares.
      proto.setTransform.call(cg, 1, 0, 0, 1, 0, 0); proto.setTransform.call(sg, 1, 0, 0, 1, 0, 0); proto.setTransform.call(bg, 1, 0, 0, 1, 0, 0);
      // 1) silueta oscura de todo lo que va encima del piso
      sg.globalCompositeOperation = 'copy'; sg.drawImage(capa, 0, 0);
      sg.globalCompositeOperation = 'source-in'; sg.fillStyle = BORDE_CSS; sg.fillRect(0, 0, w, h);
      sg.globalCompositeOperation = 'source-over';
      // (la luz/sombra de borde y el moteado se hacen una sola vez en cada casilla y dibujo, no en cada cuadro)
      // 4) al mundo: sombra sobre el piso, contorno y la capa encima
      g0.save(); proto.setTransform.call(g0, 1, 0, 0, 1, 0, 0);
      g0.globalAlpha = .3; g0.drawImage(sil, 3, 4);
      g0.globalAlpha = .95; g0.drawImage(sil, 1, 0); g0.drawImage(sil, -1, 0); g0.drawImage(sil, 0, 1); g0.drawImage(sil, 0, -1);
      g0.globalAlpha = 1; g0.drawImage(capa, 0, 0);
      g0.restore();
    }
  };
})();
