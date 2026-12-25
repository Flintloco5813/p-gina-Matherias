// ===== MATHERIAS WORLD · Música y efectos de sonido (sin archivos: todo se sintetiza con Web Audio) =====
// Se carga en index.html y en todos los chatbots: <script src="sonidos.js"></script>
//  · Efectos: respuesta correcta, incorrecta, diamante, subir de nivel, puertas, diálogos, papeles, kiosko…
//  · Música chiptune en bucle: alegre en el colegio y más tranquila en los chatbots (para concentrarse).
//  · Música RELAJANTE para elegir (piano suave con eco, notas espaciadas y acordes largos, al estilo de los juegos
//    de construir y explorar). Es una composición original que se genera al momento: nunca suena exactamente igual.
//  · Dos botones que cada dispositivo recuerda: 🎵 abre un menú para elegir la música (la del juego, la relajante o
//    sin música) y 🔊 enciende/apaga los efectos. Por defecto: todo encendido, con la música de siempre.
//  · El navegador no deja sonar nada hasta el primer toque o tecla: la música parte ahí.
(function () {
  'use strict';
  const LS = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : v === '1'; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, v ? '1' : '0'); } catch (e) {} };
  const page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const BASE = /^chat/.test(page) ? 'estudio' : 'colegio';          // la música de siempre de esta página
  const TEMAS = [[BASE, BASE === 'colegio' ? '🎮 Alegre (la del juego)' : '📚 Estudio (la de siempre)'], ['relajante', '🌙 Relajante']];
  let TRACK = (() => { try { const v = localStorage.getItem('sndTema'); return v === 'relajante' ? 'relajante' : BASE; } catch (e) { return BASE; } })();

  let fxOn = LS('sndFx', true), musOn = LS('sndMus', true);
  let VOLM = (() => { try { const v = parseFloat(localStorage.getItem('sndVol')); return isNaN(v) ? 0.6 : v; } catch (e) { return 0.6; } })();
  let ac = null, master, fxBus, musBus, noiseBuf = null, started = false, pianoBus = null;

  function init() {
    if (ac) return ac;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ac = new AC();
    master = ac.createGain(); master.gain.value = 0.9; master.connect(ac.destination);
    fxBus = ac.createGain(); fxBus.gain.value = fxOn ? 0.55 : 0; fxBus.connect(master);
    musBus = ac.createGain(); musBus.gain.value = musOn ? (0.075 * VOLM * 1.6) : 0; musBus.connect(master);
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.3, ac.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // eco suave para el piano de la música relajante (reverberación hecha con ruido que se apaga de a poco)
    pianoBus = ac.createGain(); pianoBus.gain.value = 1.4; pianoBus.connect(musBus);
    try {
      const len = Math.floor(ac.sampleRate * 3.2), ir = ac.createBuffer(2, len, ac.sampleRate);
      for (let c = 0; c < 2; c++) { const ch = ir.getChannelData(c); for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
      const rev = ac.createConvolver(), wet = ac.createGain(); rev.buffer = ir; wet.gain.value = 0.55;
      pianoBus.connect(rev); rev.connect(wet); wet.connect(musBus);
    } catch (e) { /* sin eco */ }
    return ac;
  }
  // nota → frecuencia ('C4', 'F#5', 'Bb3')
  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function hz(n) {
    if (typeof n === 'number') return n;
    const m = /^([A-G])([#b]?)(\d)$/.exec(n); if (!m) return 440;
    const s = SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] + 1) * 12;
    return 440 * Math.pow(2, (s - 69) / 12);
  }
  // un tono con envolvente corta (estilo consola de 8 bits)
  function tone(bus, note, at, dur, type, vol, slideTo) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'square'; o.frequency.setValueAtTime(hz(note), at);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(hz(slideTo), at + dur);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(vol, at + 0.008);
    g.gain.setValueAtTime(vol, at + Math.max(0.01, dur * 0.55));
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g); g.connect(bus); o.start(at); o.stop(at + dur + 0.02);
  }
  function noise(bus, at, dur, vol, hp) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; f.type = 'highpass'; f.frequency.value = hp || 6000;
    g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    s.connect(f); f.connect(g); g.connect(bus); s.start(at); s.stop(at + dur + 0.02);
  }

  // una nota de piano suave: ataque rápido y una caída larga (para la música relajante)
  function piano(note, at, vol, dur) {
    const f = hz(note), g = ac.createGain();
    g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(vol, at + 0.006);
    g.gain.exponentialRampToValueAtTime(vol * 0.35, at + 0.35); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    g.connect(pianoBus);
    [[1, 'sine', 1], [2, 'sine', 0.22], [1, 'triangle', 0.25], [3, 'sine', 0.06]].forEach(([m, type, v]) => {
      const o = ac.createOscillator(), og = ac.createGain();
      o.type = type; o.frequency.value = f * m; og.gain.value = v;
      if (m > 1) { og.gain.setValueAtTime(v, at); og.gain.exponentialRampToValueAtTime(0.0001, at + dur * 0.4); }   // los armónicos se apagan antes
      o.connect(og); og.connect(g); o.start(at); o.stop(at + dur + 0.05);
    });
  }
  // un colchón de acorde muy suave que entra y sale lento
  function pad(notes, at, dur, vol) {
    notes.forEach((n, i) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.value = hz(n); o.detune.value = i % 2 ? 4 : -4;
      g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(vol, at + dur * 0.4); g.gain.linearRampToValueAtTime(0.0001, at + dur);
      o.connect(g); g.connect(pianoBus); o.start(at); o.stop(at + dur + 0.05);
    });
  }

  // ---------- EFECTOS ----------
  const FX = {
    correct(t) { ['C6', 'E6', 'G6', 'C7'].forEach((n, i) => tone(fxBus, n, t + i * 0.07, i === 3 ? 0.32 : 0.09, 'square', 0.32));
      tone(fxBus, 'C4', t, 0.3, 'triangle', 0.4); },
    wrong(t) { tone(fxBus, 'E4', t, 0.14, 'triangle', 0.45); tone(fxBus, 'C4', t + 0.15, 0.28, 'triangle', 0.45, 'A3'); },
    coin(t) { tone(fxBus, 'B5', t, 0.07, 'square', 0.28); tone(fxBus, 'E6', t + 0.07, 0.3, 'square', 0.28); },
    diamond(t) {
      ['C6', 'E6', 'G6', 'C7', 'E7', 'G7'].forEach((n, i) => tone(fxBus, n, t + i * 0.055, 0.12, 'square', 0.22));
      ['G6', 'C7', 'E7', 'C7', 'G7'].forEach((n, i) => tone(fxBus, n, t + 0.4 + i * 0.09, 0.22, 'triangle', 0.35));
      ['C4', 'G4', 'C5'].forEach(n => tone(fxBus, n, t + 0.4, 0.7, 'triangle', 0.25));
    },
    levelup(t) {
      [['G4', 0], ['G4', 0.1], ['G4', 0.2], ['C5', 0.32], ['E5', 0.44], ['G5', 0.56]].forEach(([n, d]) => tone(fxBus, n, t + d, 0.09, 'square', 0.3));
      tone(fxBus, 'C6', t + 0.7, 0.6, 'square', 0.3); tone(fxBus, 'E5', t + 0.7, 0.6, 'square', 0.18);
      tone(fxBus, 'C3', t + 0.7, 0.6, 'triangle', 0.45);
    },
    door(t) { tone(fxBus, 'C4', t, 0.18, 'triangle', 0.4, 'C5'); noise(fxBus, t, 0.15, 0.08, 3000); },
    blip(t) { tone(fxBus, 'A5', t, 0.04, 'square', 0.12); },
    pickup(t) { tone(fxBus, 'C6', t, 0.12, 'square', 0.25, 'G6'); tone(fxBus, 'C7', t + 0.1, 0.12, 'square', 0.2); },
    buy(t) { FX.coin(t); FX.coin(t + 0.12); },
    click(t) { tone(fxBus, 'E6', t, 0.03, 'square', 0.15); },
    mission(t) { FX.levelup(t); }
  };
  function play(name) {
    if (!fxOn || !init() || !FX[name]) return;
    if (ac.state === 'suspended') ac.resume();
    FX[name](ac.currentTime + 0.01);
  }

  // ---------- MÚSICA (secuenciador con "lookahead") ----------
  // Cada canción: tempo, acordes (uno por compás) y cómo se toca cada parte. 8 corcheas por compás.
  const SONGS = {
    colegio: { bpm: 112, chords: [['C4', 'E4', 'G4', 'C5'], ['A3', 'C4', 'E4', 'A4'], ['F3', 'A3', 'C4', 'F4'], ['G3', 'B3', 'D4', 'G4'],
                                   ['C4', 'E4', 'G4', 'C5'], ['E3', 'G#3', 'B3', 'E4'], ['F3', 'A3', 'C4', 'F4'], ['G3', 'B3', 'D4', 'G4']],
      // melodía: índice del acorde (+12 = una octava arriba), null = silencio
      mel: [[3, null, 2, 3, 4, 3, 2, 1], [3, null, 2, 1, 2, null, 0, null], [2, 3, 4, 3, 2, null, 1, 2], [3, null, 4, 5, 4, null, 3, null]],
      melType: 'square', melVol: 0.55, melOct: 1, bassEvery: 2, bassType: 'triangle', hats: true },
    estudio: { bpm: 80, chords: [['A3', 'C4', 'E4', 'A4'], ['F3', 'A3', 'C4', 'F4'], ['C4', 'E4', 'G4', 'C5'], ['G3', 'B3', 'D4', 'G4']],
      mel: [[0, 1, 2, 3, 2, 1, 2, 1], [0, 2, 1, 3, 2, 1, 0, 1]],
      melType: 'triangle', melVol: 0.6, melOct: 1, bassEvery: 8, bassType: 'sine', hats: false },
    // 🌙 relajante: piano lento y espaciado. Cada compás tiene un acorde; la mano izquierda toca el bajo y un arpegio
    // tranquilo, y la derecha unas pocas notas de una escala pentatónica (con compases en silencio para "respirar").
    relajante: { ambient: true, bpm: 66,
      chords: [['C3', 'G3', 'E4', 'B4'], ['A2', 'E3', 'C4', 'G4'], ['F2', 'C3', 'A3', 'E4'], ['G2', 'D3', 'B3', 'D4'],
               ['E2', 'B2', 'G3', 'D4'], ['A2', 'E3', 'C4', 'E4'], ['F2', 'C3', 'A3', 'C4'], ['G2', 'D3', 'G3', 'B3']],
      escala: ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6', 'G5', 'E5'] }
  };
  // la parte del piano relajante para un compás (se decide al azar, así nunca se repite igual)
  let melIdx = 4;
  function compasRelajante(S, bar, at, e8) {
    const ch = S.chords[bar % S.chords.length], vuelta = Math.floor(bar / S.chords.length);
    piano(ch[0], at, 0.75, e8 * 14);                                                 // bajo
    const arp = [[1, 0], [2, 2], [3, 3], [2, 5]];                                    // arpegio de la mano izquierda
    arp.forEach(([i, pos]) => { if (Math.random() < (vuelta === 0 ? 0.55 : 0.8)) piano(ch[i], at + pos * e8, 0.42, e8 * 10); });
    if (bar % 2 === 0) pad(ch.slice(1), at, e8 * 16, 0.07);
    if (vuelta === 0 && bar < 2) return;                                             // los primeros compases: solo acordes
    if (Math.random() < 0.25) return;                                                // a veces la melodía descansa
    const n = 1 + Math.floor(Math.random() * 3), posiciones = [0, 2, 3, 4, 6].sort(() => Math.random() - 0.5).slice(0, n).sort((a, b) => a - b);
    posiciones.forEach(pos => {
      melIdx = Math.max(0, Math.min(S.escala.length - 1, melIdx + [-2, -1, -1, 0, 1, 1, 2][Math.floor(Math.random() * 7)]));
      piano(S.escala[melIdx], at + pos * e8 + Math.random() * 0.03, 0.55, e8 * 9);
    });
  }
  let timer = null, nextAt = 0, step = 0;
  const up = (n, oct) => { const m = /^([A-G][#b]?)(\d)$/.exec(n); return m ? m[1] + (+m[2] + oct) : n; };
  function schedule() {
    const S = SONGS[TRACK], e8 = 60 / S.bpm / 2;
    if (S.ambient) {                                                                   // la relajante se programa compás a compás
      while (nextAt < ac.currentTime + 0.3) { compasRelajante(S, Math.floor(step / 8), nextAt, e8); nextAt += e8 * 8; step += 8; }
      return;
    }
    while (nextAt < ac.currentTime + 0.15) {
      const bar = Math.floor(step / 8) % S.chords.length, pos = step % 8, ch = S.chords[bar];
      const pat = S.mel[Math.floor(step / 8) % S.mel.length], k = pat[pos];
      if (k !== null && k !== undefined) {
        const n = k >= ch.length ? up(ch[k % ch.length], S.melOct + 1) : up(ch[k], S.melOct);
        tone(musBus, n, nextAt, e8 * 0.9, S.melType, S.melVol);
      }
      if (pos % S.bassEvery === 0) tone(musBus, up(ch[0], -1), nextAt, e8 * S.bassEvery * 0.95, S.bassType, 0.9);
      if (S.hats && pos % 2 === 1) noise(musBus, nextAt, 0.04, 0.25);
      if (S.hats && pos === 4) noise(musBus, nextAt, 0.09, 0.35, 1500);
      nextAt += e8; step++;
    }
  }
  function startMusic() {
    if (!musOn || timer || !init()) return;
    if (ac.state === 'suspended') ac.resume();
    nextAt = ac.currentTime + 0.1; step = 0;
    timer = setInterval(schedule, 40);
  }
  function stopMusic() { if (timer) { clearInterval(timer); timer = null; } }
  // cambiar de música: se apaga suave la que suena y parte la nueva
  function setTema(t) {
    if (!SONGS[t]) return;
    TRACK = t; try { localStorage.setItem('sndTema', t === BASE ? 'base' : t); } catch (e) {}
    if (!musOn) { musOn = true; save('sndMus', true); }
    started = true;
    if (!init()) return;
    if (ac.state === 'suspended') ac.resume();
    stopMusic();
    const g = musBus.gain; g.cancelScheduledValues(ac.currentTime); g.setValueAtTime(0.0001, ac.currentTime + 0.05); g.linearRampToValueAtTime((0.075 * VOLM * 1.6), ac.currentTime + 1.2);
    startMusic(); paint();
  }

  // primer toque o tecla: se "desbloquea" el audio y parte la música
  function unlock() {
    if (started) return; started = true;
    if (!init()) return;
    ac.resume(); startMusic();
    ['pointerdown', 'touchend', 'click', 'keydown'].forEach(t => removeEventListener(t, unlock, true));
  }
  ['pointerdown', 'touchend', 'click', 'keydown'].forEach(t => addEventListener(t, unlock, true));   // iPhone: el audio se desbloquea con touchend/click
  // pestaña oculta = silencio (y no gasta batería)
  document.addEventListener('visibilitychange', () => {
    if (!ac) return;
    if (document.hidden) { stopMusic(); ac.suspend(); } else { ac.resume(); if (started) startMusic(); }
  });

  // ---------- BOTONES 🎵 / 🔊 ----------
  const css = document.createElement('style');
  css.textContent = `
  .sndb{font:inherit;font-size:14px;line-height:1;width:30px;height:30px;padding:0;display:inline-flex;align-items:center;justify-content:center;flex:none;cursor:pointer;
    background:#3c2d7a;border:2px solid #f5c542;border-radius:4px;box-shadow:0 3px 0 #120c2c;color:#fff;position:relative}
  .sndb:active{transform:translateY(2px);box-shadow:0 1px 0 #120c2c}
  .sndb.off{background:#2a2340;filter:grayscale(.6)}
  .sndb.off::after{content:"";position:absolute;left:4px;right:4px;top:50%;height:3px;background:#ff6b6b;transform:rotate(-45deg);border-radius:2px}
  #sndFloat{position:fixed;top:8px;right:8px;z-index:40;display:flex;gap:6px}
  #sndMenu{position:fixed;z-index:9999;background:#241a52;border:3px solid #f5c542;border-radius:8px;box-shadow:0 5px 0 #120c2c,0 8px 20px #0008;padding:6px;display:flex;flex-direction:column;gap:5px;min-width:190px;font-family:'Courier New',monospace}
  #sndMenu b{color:#f5c542;font-size:12px;padding:2px 4px}
  #sndMenu button{font:inherit;font-size:13px;font-weight:bold;text-align:left;padding:7px 9px;border:2px solid #5b4aa8;border-radius:6px;background:#3c2d7a;color:#fff;cursor:pointer}
  #sndMenu button:hover{background:#4d3b9a}
  #sndMenu button.sel{background:#1e8449;border-color:#7dcea0}
  @media (pointer:coarse){.sndb{width:26px;height:26px;font-size:12px}}`;
  document.head.appendChild(css);
  function paint(root) {
    (root || document).querySelectorAll('.sndb').forEach(b => {
      const on = b.dataset.k === 'mus' ? musOn : fxOn;
      b.classList.toggle('off', !on);
      b.title = b.dataset.k === 'mus' ? 'Elegir la música' : (on ? 'Apagar los efectos de sonido' : 'Encender los efectos de sonido');
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  function toggle(k) {
    if (k === 'mus') { musOn = !musOn; save('sndMus', musOn); if (init()) { musBus.gain.cancelScheduledValues(0); musBus.gain.value = musOn ? (0.075 * VOLM * 1.6) : 0; if (musOn) { started = true; startMusic(); } else stopMusic(); } }
    else { fxOn = !fxOn; save('sndFx', fxOn); if (init()) fxBus.gain.value = fxOn ? 0.55 : 0; if (fxOn) play('click'); }
    paint();
  }
  // dibuja los dos botones dentro de "el" (o flotando arriba a la derecha si no se indica dónde)
  function mount(el) {
    if (!el) { el = document.getElementById('sndFloat'); if (!el) { el = document.createElement('div'); el.id = 'sndFloat'; document.body.appendChild(el); } }
    el.innerHTML = '';
    [['mus', '🎵'], ['fx', '🔊']].forEach(([k, ic]) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'sndb'; b.dataset.k = k; b.textContent = ic;
      b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); unlock(); if (k === 'mus') menu(b); else toggle(k); b.blur(); });
      el.appendChild(b);
    });
    paint(el);
  }

  // menú de 🎵: elegir la música o apagarla
  function cerrarMenu() { const m = document.getElementById('sndMenu'); if (m) m.remove(); removeEventListener('pointerdown', fuera, true); }
  function fuera(e) { const m = document.getElementById('sndMenu'); if (m && !m.contains(e.target)) cerrarMenu(); }
  function menu(b) {
    if (document.getElementById('sndMenu')) { cerrarMenu(); return; }
    const m = document.createElement('div'); m.id = 'sndMenu';
    m.innerHTML = '<b>🎵 Elige la música</b>';
    const opc = (txt, sel, fn) => { const o = document.createElement('button'); o.type = 'button'; o.textContent = (sel ? '✔ ' : '') + txt; if (sel) o.className = 'sel';
      o.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); fn(); cerrarMenu(); }); m.appendChild(o); };
    TEMAS.forEach(([t, txt]) => opc(txt, musOn && TRACK === t, () => setTema(t)));
    opc('🔇 Sin música', !musOn, () => { if (musOn) toggle('mus'); });
    document.body.appendChild(m);
    const r = b.getBoundingClientRect(), w = m.offsetWidth, h = m.offsetHeight;
    let x = Math.min(r.left, innerWidth - w - 6), y = r.bottom + 6;
    if (y + h > innerHeight - 6) y = Math.max(6, r.top - h - 6);
    m.style.left = Math.max(6, x) + 'px'; m.style.top = y + 'px';
    setTimeout(() => addEventListener('pointerdown', fuera, true), 0);
  }

  window.SND = { play, mount, startMusic, stopMusic, setTema, toggle,
    musica: () => musOn,
    volumen(v) { VOLM = v; try { localStorage.setItem('sndVol', v); } catch (e) {} if (ac && musOn) { musBus.gain.cancelScheduledValues(0); musBus.gain.value = 0.075 * VOLM * 1.6; } } };

  // ---------- CHATBOTS: se engancha a updateProgress (correcta, incorrecta, diamante, nivel) ----------
  function hookChat() {
    if (typeof window.updateProgress !== 'function' || window.updateProgress._snd) return false;
    const orig = window.updateProgress;
    const wrapped = function (pr, event, levelUp) {
      const r = orig.apply(this, arguments);
      if (pr) {
        if (event === 'diamond') play('diamond');
        else if (event === 'correct') play('correct');
        else if (event === 'wrong') play('wrong');
        if (levelUp) setTimeout(() => play('levelup'), event === 'diamond' ? 1300 : 700);
      }
      return r;
    };
    wrapped._snd = true; window.updateProgress = wrapped;
    return true;
  }
  if (/^chat/.test(page)) {
    const go = () => { hookChat(); if (!document.getElementById('sndFloat')) mount(); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  }
})();
