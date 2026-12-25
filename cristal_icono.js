// ===== 🔹 CRISTAL DIBUJADO =====
// Se carga en el juego (index.html) y en los chatbots: <script src="cristal_icono.js"></script>
// El cristal es la moneda chica (100 🔹 = 1 💎). En vez del emoji azul, se muestra un cristal facetado que brilla.
// Cómo: busca el texto «🔹» en la página (también el que aparece después, como mensajes y paneles) y lo cambia por
// el dibujo. No toca campos de texto, listas desplegables ni el canvas.
// Para usarlo en otros dibujos: CRISTAL.url (imagen SVG) · CRISTAL.img (Image lista para el canvas) · CRISTAL.html(alto).
(function () {
  'use strict';
  if (window.CRISTAL) return;
  const SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 26">' +
    '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8fdff"/><stop offset="1" stop-color="#7fe3ff"/></linearGradient></defs>' +
    '<ellipse cx="12" cy="24.2" rx="6" ry="1.3" fill="#0b3d75" opacity=".25"/>' +
    '<polygon points="12,1 5,6 12,9.5" fill="url(#g)"/>' +                    // faceta de arriba a la izquierda (la más clara)
    '<polygon points="12,1 19,6 12,9.5" fill="#74dcff"/>' +
    '<polygon points="5,6 12,9.5 12,17.5 5,15.5" fill="#3fc1f0"/>' +
    '<polygon points="19,6 12,9.5 12,17.5 19,15.5" fill="#1e8fd6"/>' +
    '<polygon points="5,15.5 12,17.5 12,23" fill="#2a9fe0"/>' +
    '<polygon points="19,15.5 12,17.5 12,23" fill="#14609f"/>' +
    '<polygon points="12,1 19,6 19,15.5 12,23 5,15.5 5,6" fill="none" stroke="#0b3d75" stroke-width="1.1" stroke-linejoin="round"/>' +
    '<polygon points="7.4,6.3 10.6,4.2 9,9.6 7.2,10.4" fill="#fff" opacity=".85"/>' +   // reflejo
    '<path d="M20.5 1.2 L21.2 3 L23 3.7 L21.2 4.4 L20.5 6.2 L19.8 4.4 L18 3.7 L19.8 3 Z" fill="#fff"/>' +   // destello
    '</svg>';
  const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(SVG);
  const img = new Image(); img.src = url;

  const css = document.createElement('style');
  css.textContent = 'img.cristalIco{border:0!important;background:none!important;padding:0!important;box-shadow:none!important;border-radius:0!important;max-width:none!important;width:auto!important;height:1.3em!important;margin:0 .05em!important;cursor:default!important}' +
    '.cristalIco{display:inline-block;height:1.3em;width:auto;vertical-align:-0.28em;margin:0 .05em;filter:drop-shadow(0 0 2px rgba(93,216,255,.7));animation:cristalBrillo 3.2s ease-in-out infinite}' +
    '@keyframes cristalBrillo{0%,80%,100%{filter:drop-shadow(0 0 2px rgba(93,216,255,.6)) brightness(1)}88%{filter:drop-shadow(0 0 5px rgba(160,240,255,1)) brightness(1.35)}}';
  (document.head || document.documentElement).appendChild(css);

  const html = alto => '<img class="cristalIco" src="' + url + '" alt="🔹" title="cristal (100 = 1 💎)"' + (alto ? ' style="height:' + alto + '"' : '') + '>';
  const SALTAR = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, OPTION: 1, SELECT: 1, TITLE: 1, NOSCRIPT: 1, CANVAS: 1 };
  function cambiarTexto(t) {
    const padre = t.parentNode; if (!padre || SALTAR[padre.nodeName] || padre.isContentEditable) return;
    const partes = t.nodeValue.split('🔹'); if (partes.length < 2) return;
    const frag = document.createDocumentFragment();
    partes.forEach((s, i) => {
      if (i) { const im = document.createElement('img'); im.className = 'cristalIco'; im.src = url; im.alt = '🔹'; im.title = 'cristal (100 = 1 💎)'; frag.appendChild(im); }
      if (s) frag.appendChild(document.createTextNode(s));
    });
    padre.replaceChild(frag, t);
  }
  function revisar(raiz) {
    if (!raiz) return;
    if (raiz.nodeType === 3) { if (raiz.nodeValue.indexOf('🔹') >= 0) cambiarTexto(raiz); return; }
    if (raiz.nodeType !== 1 || SALTAR[raiz.nodeName]) return;
    if (raiz.textContent.indexOf('🔹') < 0) return;
    const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, null), lista = [];
    while (w.nextNode()) if (w.currentNode.nodeValue.indexOf('🔹') >= 0) lista.push(w.currentNode);
    lista.forEach(cambiarTexto);
  }
  function iniciar() {
    revisar(document.body);
    new MutationObserver(ms => ms.forEach(m => {
      if (m.type === 'characterData') revisar(m.target);
      else m.addedNodes.forEach(revisar);
    })).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.body) iniciar(); else document.addEventListener('DOMContentLoaded', iniciar);

  window.CRISTAL = { svg: SVG, url, img, html };
})();
