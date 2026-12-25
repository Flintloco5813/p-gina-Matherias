// 🧍 Tamaño de los personajes en el mundo (jugador, NPC y demás jugadores).
// Se achican desde los pies, así siguen parados en la misma casilla.
// Solo afecta al dibujo del mundo: las miniaturas, el vestidor y los minijuegos quedan igual.
(function () {
  const ESCALA = 0.85;
  const PJ = window.PJ = {
    esc: () => (window.ESCALA_PJ || ESCALA),
    mundo: null,       // contexto del mundo mientras se dibuja render()
    dentro: false,     // evita achicar dos veces cuando ya se está dentro de envolver()
    activo() { return !!PJ.mundo && ctx === PJ.mundo && PJ.esc() !== 1; },
    // cuánto baja la cabeza: para subir menos el "!", los nombres y los globos
    dy() { return PJ.activo() ? Math.round(30 * (1 - PJ.esc())) : 0; },
    envolver(x, y, fn) {
      if (!PJ.activo() || PJ.dentro) return fn();
      const s = PJ.esc(), ax = x + 16, ay = y + 30;
      const g = ctx, fr = g.fillRect;
      g.save(); g.translate(ax, ay); g.scale(s, s); g.translate(-ax, -ay);
      // nítido: cada rectángulo se ajusta a píxeles enteros del lienzo (sin bordes a medio píxel que se ven borrosos)
      g.fillRect = function (x, y, w, h) {
        const m = this.getTransform();
        if (m.b || m.c) return fr.call(this, x, y, w, h);
        let X0 = Math.round(m.a * x + m.e), X1 = Math.round(m.a * (x + w) + m.e);
        let Y0 = Math.round(m.d * y + m.f), Y1 = Math.round(m.d * (y + h) + m.f);
        if (X1 === X0 && w) X1 = X0 + Math.sign(m.a * w);   // un detalle de 1 px no desaparece
        if (Y1 === Y0 && h) Y1 = Y0 + Math.sign(m.d * h);
        fr.call(this, (X0 - m.e) / m.a, (Y0 - m.f) / m.d, (X1 - X0) / m.a, (Y1 - Y0) / m.d);
      };
      PJ.dentro = true;
      try { return fn(); } finally { PJ.dentro = false; delete g.fillRect; if (g.fillRect !== fr) g.fillRect = fr; g.restore(); }
    }
  };
  const original = window.drawPerson;
  if (typeof original === 'function') {
    window.drawPerson = function (x, y) { const a = arguments; return PJ.envolver(x, y, () => original.apply(this, a)); };
  }
})();
