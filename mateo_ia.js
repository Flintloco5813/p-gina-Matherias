// ===== HABLAR CON MATEO 🎤 · Sala Audiovisual (2.º piso › Pasillo de Medios) =====
// Se carga al final de index.html, DESPUÉS de podcast.js: <script src="mateo_ia.js"></script>
// CONVERSACIÓN POR VOZ con MATEO (el experto del podcast), manos libres:
//   el estudiante toca «Empezar a conversar» → habla → al quedarse callado, lo que dijo se envía solo → Mateo responde
//   con su voz → el micrófono se vuelve a abrir solo → … hasta que se cumplen los 2 minutos.
//  · Micrófono: dictado del navegador (Web Speech API, SpeechRecognition), gratis. Si el navegador no lo tiene
//    (Firefox, algunos iPhone), se escribe en vez de hablar.
//  · Voz de Mateo: la de estudio del podcast (Edge); si falla, la voz del dispositivo.
//  · Estudiantes: 3 conversaciones; se renuevan 24 horas después de la 3.ª (el servidor lo controla). Profesores: sin límite.
//  · Al terminar: 💾 Guardar o 🗑️ Borrar. Las guardadas se releen y escuchan en «Mis conversaciones».
//  · Profesor: «Conversaciones de los estudiantes» → lee, escucha o borra las que guardaron.
//  · Contenido apto para menores de 18 (lo revisa el servidor: mateo_ia.js).
// Usa del juego: MAPS, LOGROS, SND, toast. Usa de podcast.js: PODCAST.setAlAire (letrero AL AIRE del estudio).
(function () {
  'use strict';
  if (typeof MAPS === 'undefined' || !MAPS.podcast || window.MATEO_IA) return;

  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const isProf = () => sessionStorage.getItem('rol') === 'profesor';
  const headers = () => ({ 'Content-Type': 'application/json', 'x-teacher-token': sessionStorage.getItem('teacherToken') || '' });
  const uid = () => localStorage.getItem('rpgUserId') || (isProf() ? 'profesor' : '');
  const $ = id => document.getElementById(id);
  const visible = () => { const m = $('mgx'); return m && m.style.display === 'flex'; };
  const IDEAS = ['Cuéntame la Guerra del Pacífico como si fuera un chisme', 'Explícame la fotosíntesis como un partido de fútbol', '¿Quién fue Lautaro? Cuéntamelo como noticiero'];

  const css = document.createElement('style');
  css.textContent = `
    .mtTop{display:flex;gap:12px;align-items:center}
    .mtAv{flex:none;width:64px;height:64px;border-radius:50%;background:#2c7fb8;border:3px solid #9fd3ff;display:flex;align-items:center;justify-content:center;font-size:32px;transition:box-shadow .2s}
    .mtAv.hab{box-shadow:0 0 0 5px #ffd84a99;animation:mtLat .7s ease-in-out infinite}
    @keyframes mtLat{50%{transform:scale(1.08)}}
    .mtReloj{margin-left:auto;text-align:center;font-weight:bold;font-variant-numeric:tabular-nums}
    .mtReloj b{display:block;font-size:26px;color:#ffd84a}
    .mtReloj.poco b{color:#ff6b6b}
    .mtReloj span{font-size:11px;color:#cdbcff}
    .mtBar{height:8px;background:#0d0826;border-radius:4px;overflow:hidden;margin:8px 0 0}
    .mtBar i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#2c7fb8,#ffd84a);transition:width .25s linear}
    .mtCentro{display:flex;flex-direction:column;align-items:center;gap:8px;margin:4px 0}
    .mtBig{min-width:96px;min-height:96px;border-radius:48px;font:inherit;font-size:16px;font-weight:bold;cursor:pointer;color:#fff;background:#e84393;border:4px solid #ffd1e0;box-shadow:0 4px 0 #9c1f5c;padding:10px 22px}
    .mtBig.mic{width:96px;padding:0;font-size:40px}
    .mtBig.on{background:#e0102f;animation:mtLat 1s ease-in-out infinite}
    .mtBig:disabled{opacity:.5;cursor:default}
    .mtFase{font-size:15px;font-weight:bold;text-align:center;color:#fff;min-height:20px}
    .mtSub{font-size:12px;color:#cdbcff;text-align:center}
    .mtChat{display:flex;flex-direction:column;gap:6px;max-height:min(36vh,320px);overflow:auto;padding:2px 4px 2px 0}
    .mtB{max-width:85%;padding:7px 10px;border-radius:12px;font-size:14px;line-height:1.45}
    .mtB.T{align-self:flex-end;background:#3c2d7a;border:2px solid #8e7be0;border-bottom-right-radius:3px}
    .mtB.M{align-self:flex-start;background:#123a5c;border:2px solid #2c7fb8;border-bottom-left-radius:3px}
    .mtB.prov{opacity:.7;font-style:italic}
    .mtB small{display:block;font-size:11px;font-weight:bold;opacity:.8;margin-bottom:2px}
    .mtEscr{display:flex;gap:6px}
    .mtEscr input{flex:1;font:inherit;font-size:15px;padding:8px 10px;border:2px solid #8e7be0;border-radius:6px;background:#120c2c;color:#fff}
    .mtProf{display:inline-block;font-size:12px;font-weight:bold;color:#0b2a3a;background:#9fe8ff;border-radius:10px;padding:2px 8px}
    .mtAviso{color:#ffb3a6;text-align:center;margin:0}
    .mtIdeas{font-size:12px;color:#cdbcff;margin:4px 0 0}
    .mtElegir{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:8px}
    .mtElegir .mgBtn{font-size:15px;padding:8px 14px}
    .mtGuard{background:#1d6b3a!important;border-color:#7fe0a3!important}
    .mtBorr{background:#7a1d2c!important;border-color:#ff9fae!important}
    .mtLista{display:flex;flex-direction:column;gap:6px;max-height:min(46vh,420px);overflow:auto;padding-right:4px}
    .mtItem{display:flex;gap:8px;align-items:center;background:#1a1240;border:2px solid #4a3a8f;border-radius:8px;padding:7px 9px;cursor:pointer;text-align:left;color:#fff;font:inherit;font-size:13px;width:100%}
    .mtItem:hover{border-color:#ffd84a}
    .mtItem b{display:block;font-size:13px}
    .mtItem span{color:#cdbcff;font-size:12px}
    .mtItem .mtTema{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}
    .mtEst summary{cursor:pointer;font-weight:bold;padding:6px 2px}
    .mtEst{border-bottom:1px solid #2e2463}
    .mtB.son{outline:3px solid #ffd84a}
    .mtFila{display:flex;gap:6px;align-items:stretch}
    .mtFila .mtItem{flex:1}
    .mtX{flex:none;background:#3a1220;border:2px solid #a8475a;border-radius:8px;color:#fff;font:inherit;font-size:15px;cursor:pointer;padding:0 10px}
    .mtX:hover{border-color:#ff9fae}
    .mtNav{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-top:8px}
  `;
  document.head.appendChild(css);

  // ---------------------------------------------------------------------------------------------
  //  ESTADO
  // ---------------------------------------------------------------------------------------------
  let est = null, estadoAt = 0;
  let fase = 'inicio';       // inicio · conectando · escuchando · esperando · pensando · hablando · fin
  let conv = null, finAt = 0, total = 120000, chat = [], provisional = '', aviso = '', finMsg = '';
  let reloj = 0, sesion = 0, sinVoz = 0;
  let eleccion = null;       // al terminar: null (sin elegir) · 'guardando' · 'guardada' · 'borrada'
  let vista = null;          // null (conversar) · { tipo: 'mias' | 'estudiantes' | 'ver', ... }
  let sonando = -1;          // turno que se está escuchando en una conversación guardada

  async function cargarEstado() {
    try {
      const r = await fetch('/api/mateo/estado?userId=' + encodeURIComponent(uid()), { cache: 'no-store', headers: headers() });
      est = r.ok ? await r.json() : null;
    } catch (e) { est = null; }
    estadoAt = Date.now();
    return est;
  }
  const faltaMs = () => est ? Math.max(0, est.proximaEn - (Date.now() - estadoAt)) : 0;
  const fecha = ms => { try { return new Date(ms).toLocaleString('es-CL', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } };
  const durTxt = s => s ? (s >= 60 ? Math.floor(s / 60) + ' min ' + (s % 60 ? s % 60 + ' s' : '') : s + ' s') : '';
  async function api(url, body) {
    const r = await fetch(url, body ? { method: 'POST', headers: headers(), body: JSON.stringify(body) } : { cache: 'no-store', headers: headers() });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || 'Error de conexión. Intenta de nuevo.');
    return d;
  }
  function enCuanto(ms) { const min = Math.ceil(ms / 60000), h = Math.floor(min / 60), m = min % 60; return h ? h + ' h' + (m ? ' ' + m + ' min' : '') : m + ' min'; }
  const quedan = () => Math.max(0, finAt - Date.now());
  const mmss = ms => { const s = Math.ceil(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

  // ---------------------------------------------------------------------------------------------
  //  MICRÓFONO (dictado del navegador): se escucha un turno y, al quedarse callado, se envía solo
  // ---------------------------------------------------------------------------------------------
  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null;
  function escucharTurno() {
    if (fase === 'fin' || !visible()) return;
    if (quedan() <= 0) { terminar('⏱️ ¡Se acabaron los 2 minutos! Gracias por conversar conmigo.'); return; }
    provisional = ''; aviso = '';
    if (!Rec) { fase = 'esperando'; pintar(); const i = $('mtTxt'); if (i) i.focus(); return; }   // sin dictado: se escribe
    const s = sesion;
    let dicho = '';
    try { rec = new Rec(); rec.lang = 'es-CL'; rec.continuous = false; rec.interimResults = true; rec.maxAlternatives = 1; }
    catch (e) { pedirToque('⚠️ No pude encender el micrófono.'); return; }
    rec.onresult = ev => {
      let fin = '', prov = '';
      for (let i = 0; i < ev.results.length; i++) { const t = ev.results[i][0].transcript; if (ev.results[i].isFinal) fin += t; else prov += t; }
      dicho = (fin + ' ' + prov).replace(/\s+/g, ' ').trim();
      provisional = dicho; pintarChat();
    };
    rec.onerror = ev => {
      if (s !== sesion) return;
      const e = ev.error;
      if (e === 'not-allowed' || e === 'service-not-allowed') aviso = '⚠️ No tengo permiso para usar el micrófono. Actívalo en el candado de la barra de direcciones y toca 🎤.';
      else if (e === 'audio-capture') aviso = '⚠️ No encontré un micrófono en este dispositivo.';
      else if (e === 'network') aviso = '⚠️ El dictado necesita internet. Revisa tu conexión.';
    };
    rec.onend = () => {
      rec = null;
      if (s !== sesion || fase !== 'escuchando') return;
      provisional = '';
      if (dicho.length >= 2) { sinVoz = 0; enviarTurno(dicho); return; }
      if (aviso) { pedirToque(aviso); return; }
      sinVoz++;                                          // no habló: se vuelve a escuchar una vez sola, después se espera un toque
      if (sinVoz < 2) escucharTurno(); else pedirToque('🤔 No te escuché. Toca 🎤 cuando quieras hablar.');
    };
    try { rec.start(); } catch (e) { pedirToque('Toca 🎤 para hablar.'); return; }
    fase = 'escuchando'; alAire(true); pintar();
    if (window.SND) try { SND.play('click'); } catch (e) {}
  }
  function pedirToque(t) { fase = 'esperando'; aviso = t || ''; pintar(); }
  function pararMic(enviar) { if (!rec) return; try { enviar ? rec.stop() : rec.abort(); } catch (e) {} if (!enviar) rec = null; }

  // ---------------------------------------------------------------------------------------------
  //  TURNOS
  // ---------------------------------------------------------------------------------------------
  async function empezar() {
    desbloquear();                                       // en el mismo toque, para que la voz pueda sonar (iPhone)
    fase = 'conectando'; chat = []; aviso = ''; finMsg = ''; sinVoz = 0; eleccion = null; vista = null; const s = ++sesion; pintar();
    try {
      const r = await fetch('/api/mateo/iniciar', { method: 'POST', headers: headers(), body: JSON.stringify({ userId: uid() }) });
      const d = await r.json().catch(() => ({}));
      if (s !== sesion) return;
      if (!r.ok) { fase = 'inicio'; aviso = d.error || 'No pude empezar la conversación.'; await cargarEstado(); pintar(); return; }
      conv = d.conv; total = (d.segundos || 120) * 1000; finAt = Date.now() + total;
      clearInterval(reloj); reloj = setInterval(tic, 250);
      alAire(true);
      escucharTurno();
    } catch (e) { fase = 'inicio'; aviso = '⚠️ Error de conexión. Intenta de nuevo.'; pintar(); }
  }
  function tic() {
    if (!visible()) { salir(); return; }
    if (fase !== 'fin' && quedan() <= 0) { terminar('⏱️ ¡Se acabaron los 2 minutos! Gracias por conversar conmigo.'); return; }
    const r = $('mtReloj'); if (r) { r.querySelector('b').textContent = mmss(quedan()); r.classList.toggle('poco', quedan() < 20000); }
    const bar = $('mtProg'); if (bar) bar.style.width = (quedan() / total * 100) + '%';
  }
  async function enviarTurno(texto) {
    const s = sesion;
    chat.push({ q: 'T', t: texto }); fase = 'pensando'; aviso = ''; pintar();
    try {
      const r = await fetch('/api/mateo/turno', { method: 'POST', headers: headers(), body: JSON.stringify({ userId: uid(), conv, mensaje: texto }) });
      const d = await r.json().catch(() => ({}));
      if (s !== sesion || fase === 'fin') return;
      if (!r.ok) {
        if (d.fin) { terminar(d.error || 'La conversación terminó.'); return; }
        chat.pop(); pedirToque((d.error || 'Mateo no pudo responder.') + ' Toca 🎤 y dilo de nuevo.'); return;
      }
      chat.push({ q: 'M', t: d.frases.join(' ') });
      fase = 'hablando'; pintar();
      hablar(urlVoz(d.n), d.frases, s, () => {
        if (s !== sesion || fase === 'fin') return;
        if (d.fin || quedan() <= 0) terminar('🎙️ ¡Gracias por conversar conmigo!'); else escucharTurno();
      });
    } catch (e) { if (s === sesion) { chat.pop(); pedirToque('⚠️ Error de conexión. Toca 🎤 y dilo de nuevo.'); } }
  }
  async function terminar(msg) {
    if (fase === 'fin') return;
    sesion++; pararMic(false); callar(); clearInterval(reloj);
    fase = 'fin'; finMsg = msg || ''; alAire(false);
    if (window.SND) try { SND.play('coin'); } catch (e) {}
    await cargarEstado();
    if (visible()) pintar();
  }
  function salir() {
    sesion++; sonando = -1; pararMic(false); callar(); clearInterval(reloj); alAire(false);
    if (fase !== 'inicio' && fase !== 'fin') fase = 'fin';
    if (fase === 'fin' && conv && !eleccion) descartar();        // cerró sin elegir: la conversación se borra
  }
  // ---- Guardar o borrar la conversación que terminó ----
  const huboRespuesta = () => chat.some(x => x.q === 'M');
  async function guardar() {
    if (eleccion) return;
    eleccion = 'guardando'; aviso = ''; pintar();
    try { await api('/api/mateo/guardar', { userId: uid(), conv }); eleccion = 'guardada'; if (window.SND) try { SND.play('coin'); } catch (e) {} await cargarEstado(); }
    catch (e) { eleccion = null; aviso = '⚠️ ' + e.message; }
    if (visible()) pintar();
  }
  function descartar() {
    const c = conv; eleccion = 'borrada';
    if (!c) return;
    try { fetch('/api/mateo/descartar', { method: 'POST', headers: headers(), body: JSON.stringify({ userId: uid(), conv: c }), keepalive: true }).catch(() => {}); } catch (e) {}
  }

  // ---------------------------------------------------------------------------------------------
  //  VOZ DE MATEO (audios del servidor; si fallan, la voz del dispositivo)
  // ---------------------------------------------------------------------------------------------
  const audioEl = new Audio(), sigEl = new Audio();
  audioEl.preload = 'auto'; sigEl.preload = 'auto';
  const SS = window.speechSynthesis;
  let token = 0, musicaAntes = false;
  // Safari (iPhone) solo deja sonar audio que empezó con un toque: se "desbloquea" el reproductor en el mismo toque
  const SILENCIO = (() => { const n = 800, b = new ArrayBuffer(44 + n * 2), v = new DataView(b), w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, 8000, true); v.setUint32(28, 16000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
    return URL.createObjectURL(new Blob([b], { type: 'audio/wav' })); })();
  function desbloquear() {
    try { audioEl.src = SILENCIO; const p = audioEl.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {}
    try { if (SS) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; SS.speak(u); } } catch (e) {}
  }
  const HOMBRE = /(jorge|diego|pablo|juan|carlos|enrique|ra[uú]l|[aá]lvaro|andr[eé]s|tom[aá]s|alonso|mat[ií]as|lorenzo|male|hombre)/i;
  function vozDispositivo() {
    const vs = SS ? SS.getVoices().filter(v => /^es([-_]|$)/i.test(v.lang)) : [];
    return vs.find(v => HOMBRE.test(v.name)) || vs.find(v => /es[-_]CL/i.test(v.lang)) || vs[0] || null;
  }
  function decirDispositivo(texto, t, fin) {
    if (!SS || !window.SpeechSynthesisUtterance) { setTimeout(() => { if (t === token) fin(); }, Math.min(8000, texto.length * 55)); return; }
    const u = new SpeechSynthesisUtterance(texto), v = vozDispositivo();
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'es-CL';
    u.pitch = v && HOMBRE.test(v.name) ? 0.95 : 0.6;                // sin voz de hombre, Mateo suena más grave
    u.onend = () => { if (t === token) fin(); };
    u.onerror = ev => { if (t === token && ev.error !== 'interrupted' && ev.error !== 'canceled') fin(); };
    SS.speak(u);
  }
  // url(k) → dirección del MP3 de la frase k (voz de estudio de Mateo)
  const urlVoz = n => k => '/api/mateo/voz?conv=' + encodeURIComponent(conv) + '&n=' + n + '&i=' + k;
  function hablar(url, frases, s, alTerminar) {
    const t = ++token; let i = 0;
    const sig = () => {
      if (t !== token || s !== sesion) return;
      if (i >= frases.length) { marcarAv(false); alTerminar(); return; }
      const k = i++; let listo = false;
      const fin = () => { if (!listo && t === token) { listo = true; setTimeout(sig, 120); } };
      const respaldo = () => { if (listo || t !== token) return; listo = true; audioEl.pause(); decirDispositivo(frases[k], t, () => setTimeout(sig, 120)); };
      if (!est || !est.voz) { listo = true; decirDispositivo(frases[k], t, () => setTimeout(sig, 120)); return; }
      audioEl.onended = fin; audioEl.onerror = respaldo; audioEl.src = url(k);
      const pr = audioEl.play(); if (pr && pr.catch) pr.catch(e => { if (e && e.name !== 'AbortError') respaldo(); });
      setTimeout(() => { if (t === token && !listo && audioEl.currentTime === 0 && audioEl.paused) respaldo(); }, 12000);
      if (k + 1 < frases.length) sigEl.src = url(k + 1);   // precarga la siguiente frase
    };
    marcarAv(true); sig();
  }
  function callar() { token++; if (SS) try { SS.cancel(); } catch (e) {} try { audioEl.pause(); } catch (e) {} marcarAv(false); }
  function marcarAv(on) { const av = $('mtAv'); if (av) av.classList.toggle('hab', on); }
  function alAire(on) {
    if (window.PODCAST && PODCAST.setAlAire) try { PODCAST.setAlAire(on); } catch (e) {}
    if (on) { if (window.SND && !musicaAntes) { musicaAntes = true; try { SND.stopMusic(); } catch (e) {} } }
    else if (window.SND && musicaAntes) { musicaAntes = false; try { SND.startMusic(); } catch (e) {} }
  }

  // ---------------------------------------------------------------------------------------------
  //  PANEL
  // ---------------------------------------------------------------------------------------------
  async function abrir() {
    if (!window.LOGROS) return;
    LOGROS.abrirMG({ titulo: '🎤 CONVERSAR CON MATEO', juego: { salir } });
    fase = 'inicio'; chat = []; aviso = ''; finMsg = ''; conv = null; eleccion = null; vista = null;
    $('mgBody').innerHTML = '<div class="mgCard"><p>Llamando a Mateo… 🎓</p></div>';
    if (window.SND) try { SND.play('coin'); } catch (e) {}
    await cargarEstado();
    if (visible()) pintar();
  }
  const FASES = {
    conectando: ['📞 Conectando con Mateo…', ''],
    escuchando: ['🎙️ Te escucho… ¡habla!', 'Cuando te quedes callado, se lo envío a Mateo'],
    esperando: ['🎤 Tu turno', ''],
    pensando: ['🤔 Mateo está pensando…', ''],
    hablando: ['🗣️ Mateo está hablando…', 'Cuando termine, el micrófono se abre solo para que le respondas.']
  };
  function pintar() {
    const b = $('mgBody'); if (!b) return;
    if (vista) { pintarVista(b); return; }
    if (!est) {
      b.innerHTML = '<div class="mgCard"><p>No pude hablar con Mateo. Revisa tu conexión e inténtalo de nuevo.</p><button class="mgBtn" id="mtRe">🔄 Reintentar</button></div>';
      $('mtRe').onclick = () => cargarEstado().then(pintar); return;
    }
    const profe = est.profe, enCurso = !['inicio', 'fin'].includes(fase);
    let h = '<div class="mgCard"><div class="mtTop"><div class="mtAv" id="mtAv">🎓</div><div><h4 style="margin:0 0 4px">Conversa con Mateo, el experto del podcast</h4>' +
      '<p style="margin:0;font-size:13px">Háblale y te responde con su voz. Pídele una historia, un chisme de la historia, que te explique algo… ¡y sigue la conversación!</p>' +
      (profe ? '<p style="margin:6px 0 0"><span class="mtProf">👩‍🏫 Modo profesor: sin límite</span></p>' : '<p class="pcMeta" style="margin:6px 0 0">' + est.maxConversaciones + ' conversaciones de máximo <b>2 minutos</b> · se renuevan 24 horas después de la última.</p>') + '</div>' +
      (enCurso ? '<div class="mtReloj" id="mtReloj"><b>' + mmss(quedan()) + '</b><span>quedan</span></div>' : '') + '</div>' +
      (enCurso ? '<div class="mtBar"><i id="mtProg" style="width:' + (quedan() / total * 100) + '%"></i></div>' : '') + '</div>';

    if (enCurso) {
      const f = FASES[fase] || ['', ''];
      const escribir = !Rec && (fase === 'esperando' || fase === 'escuchando');
      h += '<div class="mgCard"><div class="mtCentro"><div class="mtFase">' + f[0] + '</div>' +
        (escribir ? '<div class="mtEscr" style="width:100%"><input id="mtTxt" maxlength="400" placeholder="Escríbele a Mateo…" autocomplete="off"><button class="mgBtn" id="mtEnv">📨</button></div>' +
            '<p class="mtSub">Tu navegador no permite hablar por micrófono (funciona en Chrome, Edge y Android): escríbele y él te responde con su voz.</p>'
          : fase === 'escuchando' ? '<button class="mtBig mic on" id="mtMic" aria-label="Ya terminé de hablar">⏹</button><div class="mtSub">' + f[1] + ' (o toca ⏹).</div>'
          : fase === 'esperando' ? '<button class="mtBig mic" id="mtMic" aria-label="Hablar">🎤</button>'
          : '<div class="mtSub">' + f[1] + '</div>') +
        (aviso ? '<p class="mtAviso">' + esc(aviso) + '</p>' : '') +
        '</div><div class="mtChat" id="mtChat"></div><div style="text-align:right;margin-top:6px"><button class="mgBtn" id="mtCortar">✖ Terminar la conversación</button></div></div>';
    } else if (fase === 'fin') {
      const elegir = conv && huboRespuesta() && (!eleccion || eleccion === 'guardando');
      h += '<div class="mgCard"><p class="mtFase" style="margin:0 0 6px">' + esc(finMsg) + '</p><div class="mtChat" id="mtChat"></div>' +
        (elegir ? '<p class="mtFase" style="margin:10px 0 0">¿Qué hacemos con esta conversación?</p>' +
            '<div class="mtElegir"><button class="mgBtn mtGuard" id="mtGuardar"' + (eleccion ? ' disabled' : '') + '>' + (eleccion === 'guardando' ? '💾 Guardando…' : '💾 Guardar') + '</button>' +
            '<button class="mgBtn mtBorr" id="mtBorrar"' + (eleccion ? ' disabled' : '') + '>🗑️ Borrar</button></div>' +
            '<p class="mtSub" style="margin-top:4px">' + (profe ? 'Si la guardas, queda en tus conversaciones.' : 'Si la guardas, podrás releerla y escucharla, y tu profesor también podrá verla.') + ' Si no eliges, se borra.</p>' +
            (aviso ? '<p class="mtAviso">' + esc(aviso) + '</p>' : '')
          : (eleccion === 'guardada' ? '<p class="mtSub" style="margin-top:8px">💾 ¡Conversación guardada! La encuentras en «Mis conversaciones».</p>'
            : eleccion === 'borrada' ? '<p class="mtSub" style="margin-top:8px">🗑️ Conversación borrada.</p>' : '') +
            (est.disponible ? '<div class="mtCentro" style="margin-top:8px"><button class="mtBig" id="mtEmpezar">🎤 Nueva conversación</button>' +
                (!profe ? '<div class="mtSub">Te quedan <b>' + est.quedan + '</b> de ' + est.maxConversaciones + '.</div>' : '') + '</div>'
              : '<p class="pcMeta" style="margin:8px 0 0">Usaste tus ' + est.maxConversaciones + ' conversaciones. Podrás volver a conversar con Mateo en <b>' + enCuanto(faltaMs()) + '</b>. Mientras tanto, escucha sus podcasts. 🎧</p><button class="mgBtn" id="mtSala" style="margin-top:6px">🎬 Ver los podcasts</button>')) +
        botonesNav(profe) + '</div>';
    } else if (est.disponible && (profe || faltaMs() === 0)) {
      h += '<div class="mgCard"><div class="mtCentro">' + (aviso ? '<p class="mtAviso">' + esc(aviso) + '</p>' : '') +
        '<button class="mtBig" id="mtEmpezar">🎤 Empezar a conversar</button>' +
        (!profe ? '<div class="mtSub">Te quedan <b>' + est.quedan + '</b> de ' + est.maxConversaciones + ' conversaciones.</div>' : '') +
        '<div class="mtSub">Toca el botón, ' + (Rec ? 'habla cuando veas «Te escucho»' : 'escríbele') + ' y Mateo te responde con su voz. ¡El reloj de 2 minutos parte al tocar!</div>' +
        '<p class="mtIdeas">💡 Ideas: ' + IDEAS.map(esc).join(' · ') + '</p>' +
        (!Rec ? '<p class="mtAviso">🎤 Tu navegador no permite hablar por micrófono (funciona en Chrome, Edge y Android). Igual puedes escribirle y te responde con su voz.</p>' : '') + '</div>' + botonesNav(profe) + '</div>';
    } else {
      h += '<div class="mgCard"><p style="margin:0 0 6px">⏳ Ya usaste tus ' + est.maxConversaciones + ' conversaciones con Mateo. Se renuevan en <b>' + enCuanto(faltaMs()) + '</b>.</p>' + (aviso ? '<p class="mtAviso">' + esc(aviso) + '</p>' : '') +
        '<button class="mgBtn" id="mtSala" style="margin-top:8px">🎬 Mientras tanto, escucha los podcasts</button>' + botonesNav(profe) + '</div>';
    }
    b.innerHTML = h;
    pintarChat();
    const e = $('mtEmpezar'); if (e) e.onclick = empezar;
    const mic = $('mtMic'); if (mic) mic.onclick = () => { if (fase === 'escuchando') pararMic(true); else { desbloquear(); sinVoz = 0; escucharTurno(); } };
    const corta = $('mtCortar'); if (corta) corta.onclick = () => terminar('👋 Terminaste la conversación. ¡Gracias por conversar conmigo!');
    const sala = $('mtSala'); if (sala) sala.onclick = () => { if (window.PODCAST) PODCAST.abrir(); };
    const gu = $('mtGuardar'); if (gu) gu.onclick = guardar;
    const bo = $('mtBorrar'); if (bo) bo.onclick = () => { if (confirmarBorrar()) { descartar(); pintar(); } };
    conectarNav();
    const txt = $('mtTxt'), env = $('mtEnv');
    if (txt) {
      txt.onkeydown = ev => { ev.stopPropagation(); if (ev.key === 'Enter') { ev.preventDefault(); env.click(); } };
      env.onclick = () => { const v = txt.value.replace(/\s+/g, ' ').trim(); if (v.length >= 2) { desbloquear(); enviarTurno(v); } };
      txt.focus();
    }
  }
  // ---------------------------------------------------------------------------------------------
  //  CONVERSACIONES GUARDADAS (las mías · y, para el profesor, las de los estudiantes)
  // ---------------------------------------------------------------------------------------------
  // (sin confirm() del navegador: un segundo toque en 3 segundos confirma)
  let borrarArmado = 0;
  function confirmarBorrar(btn) {
    if (Date.now() - borrarArmado < 3000) { borrarArmado = 0; return true; }
    borrarArmado = Date.now();
    const b = btn || $('mtBorrar'); if (b) { b.textContent = '¿Seguro? Toca otra vez'; setTimeout(() => { if (b.isConnected && Date.now() - borrarArmado >= 2900) pintar(); }, 3000); }
    return false;
  }
  function botonesNav(profe) {
    const n = est && est.guardadas;
    return '<div class="mtNav"><button class="mgBtn" id="mtMias">📂 Mis conversaciones' + (n ? ' (' + n + ')' : '') + '</button>' +
      (profe ? '<button class="mgBtn" id="mtEstud">👩‍🏫 Conversaciones de los estudiantes</button>' : '') + '</div>';
  }
  function conectarNav() {
    const mi = $('mtMias'); if (mi) mi.onclick = () => abrirVista({ tipo: 'mias' });
    const es = $('mtEstud'); if (es) es.onclick = () => abrirVista({ tipo: 'estudiantes' });
  }
  async function abrirVista(v) {
    if (fase === 'fin' && conv && !eleccion && huboRespuesta()) descartar();   // salir de la elección = borrar
    pararEscucha(); vista = Object.assign({ cargando: true }, v); pintar();
    try {
      if (v.tipo === 'mias') vista.lista = (await api('/api/mateo/mias?userId=' + encodeURIComponent(uid()))).conversaciones;
      else if (v.tipo === 'estudiantes') vista.lista = (await api('/api/mateo/estudiantes')).estudiantes;
      else if (v.tipo === 'ver' && !v.conv) {
        const d = await api('/api/mateo/guardada?userId=' + encodeURIComponent(uid()) + '&uid=' + encodeURIComponent(v.uid) + '&id=' + encodeURIComponent(v.id));
        vista.conv = d.conversacion; vista.nombre = vista.nombre || d.nombre;
      }
      vista.cargando = false;
    } catch (e) { vista.cargando = false; vista.error = e.message; }
    if (visible() && vista) pintar();
  }
  function volverDeVista() {
    pararEscucha();
    const v = vista; vista = null;
    if (v && v.volver) { abrirVista(v.volver); return; }
    if (fase === 'fin' && eleccion !== 'guardada') { fase = 'inicio'; chat = []; conv = null; }
    cargarEstado().then(() => { if (visible()) pintar(); });
  }
  function itemConv(g, extra) {
    const tema = g.tema != null ? g.tema : ((g.turnos || []).find(t => t.q === 'T') || {}).t || '';
    const resp = g.respuestas != null ? g.respuestas : (g.turnos || []).filter(t => t.q === 'M').length;
    return '<button class="mtItem" data-id="' + esc(g.id) + '"' + (extra || '') + '><span style="font-size:20px">🎙️</span><div class="mtTema"><b>' + esc(fecha(g.at)) + (g.profe ? ' · 👩‍🏫' : '') + '</b>' +
      '<span>«' + esc(tema || '…') + '»</span></div><span>' + esc(durTxt(g.seg)) + '<br>' + resp + ' resp.</span></button>';
  }
  function pintarVista(b) {
    const v = vista;
    let h = '<div class="mgCard"><div style="display:flex;gap:8px;align-items:center;margin-bottom:8px"><button class="mgBtn" id="mtVolver">⬅ Volver</button><h4 style="margin:0">' +
      (v.tipo === 'mias' ? '📂 Mis conversaciones guardadas' : v.tipo === 'estudiantes' ? '👩‍🏫 Conversaciones de los estudiantes' : '🎙️ ' + esc(v.nombre || 'Conversación')) + '</h4></div>';
    if (v.cargando) h += '<p>Cargando… ⏳</p>';
    else if (v.error) h += '<p class="mtAviso">' + esc(v.error) + '</p>';
    else if (v.tipo === 'mias') {
      h += v.lista.length ? '<div class="mtLista">' + v.lista.map(g => itemConv(g)).join('') + '</div><p class="mtSub" style="margin-top:6px">' + v.lista.length + ' de ' + (est ? est.maxGuardadas : 30) + ' guardadas.</p>'
        : '<p>Todavía no has guardado conversaciones. Al terminar una conversación con Mateo, toca <b>💾 Guardar</b>.</p>';
    } else if (v.tipo === 'estudiantes') {
      const total = v.lista.reduce((a, e) => a + e.conversaciones.length, 0);
      h += v.lista.length ? '<p class="mtSub" style="text-align:left;margin:0 0 6px">' + v.lista.length + ' cuenta(s) · ' + total + ' conversación(es) guardada(s). Toca una para leerla o escucharla.</p><div class="mtLista">' +
          v.lista.map(e => '<details class="mtEst"' + (v.abierto === e.uid ? ' open' : '') + ' data-uid="' + esc(e.uid) + '"><summary>' + (e.profe ? '👩‍🏫 ' : '🧑 ') + esc(e.nombre) + ' <span class="mtSub">(' + e.conversaciones.length + ')</span></summary>' +
            '<div style="display:flex;flex-direction:column;gap:6px;padding:0 0 8px 8px">' + e.conversaciones.map(g => '<div class="mtFila">' + itemConv(g, ' data-uid="' + esc(e.uid) + '" data-nombre="' + esc(e.nombre) + '"') +
              '<button class="mtX" title="Borrar esta conversación" data-x="' + esc(g.id) + '" data-uid="' + esc(e.uid) + '">🗑️</button></div>').join('') +
            '<button class="mgBtn mtBorr" style="align-self:flex-start" data-todas="' + esc(e.uid) + '">🗑️ Borrar todas las de ' + esc(e.nombre) + ' (' + e.conversaciones.length + ')</button></div></details>').join('') + '</div>'
        : '<p>Ningún estudiante ha guardado conversaciones todavía.</p>';
    } else if (v.tipo === 'ver') {
      const g = v.conv;
      h += '<p class="mtSub" style="text-align:left;margin:0 0 6px">' + esc(fecha(g.at)) + (g.seg ? ' · ' + esc(durTxt(g.seg)) : '') + '</p>' +
        '<div class="mtChat" id="mtChatG" style="max-height:min(42vh,380px)">' + g.turnos.map((t, i) => '<div class="mtB ' + t.q + (i === sonando ? ' son' : '') + '" data-n="' + i + '"><small>' + (t.q === 'M' ? '🎓 Mateo' : (v.ajena ? '🧑 ' + esc(v.nombre || 'Estudiante') : '🧑 Tú')) + '</small>' + esc(t.t) + '</div>').join('') + '</div>' +
        '<div class="mtNav"><button class="mgBtn" id="mtEsc">' + (sonando >= 0 ? '⏹ Detener' : '▶ Escuchar la conversación') + '</button><button class="mgBtn mtBorr" id="mtBorrarG">🗑️ Borrar</button></div>' +
        '<p class="mtSub" style="margin-top:4px">Mateo habla con su voz del podcast; lo que dijo ' + (v.ajena ? 'el estudiante' : 'tú') + ' se lee con la voz del dispositivo. También puedes tocar una burbuja para escucharla.</p>';
    }
    b.innerHTML = h + '</div>';
    $('mtVolver').onclick = volverDeVista;
    b.querySelectorAll('.mtItem').forEach(el => el.onclick = () => {
      const eu = el.dataset.uid;
      if (v.tipo === 'mias') { const g = v.lista.find(x => x.id === el.dataset.id); abrirVista({ tipo: 'ver', uid: uid(), id: g.id, conv: g, nombre: 'Mi conversación', volver: { tipo: 'mias' } }); }
      else abrirVista({ tipo: 'ver', uid: eu, id: el.dataset.id, nombre: el.dataset.nombre, ajena: eu !== uid(), volver: { tipo: 'estudiantes', abierto: eu } });
    });
    b.querySelectorAll('.mtEst').forEach(d => d.ontoggle = () => { if (d.open) v.abierto = d.dataset.uid; });
    // Profesor: borrar desde la lista (una conversación o todas las de un estudiante); un segundo toque confirma
    b.querySelectorAll('.mtX, [data-todas]').forEach(btn => btn.onclick = async ev => {
      ev.stopPropagation();
      if (!confirmarBorrar(btn)) { if (btn.classList.contains('mtX')) btn.textContent = '¿Seguro?'; return; }
      const eu = btn.dataset.uid || btn.dataset.todas;
      try {
        if (btn.dataset.todas) await api('/api/mateo/borrar-todas', { uid: eu });
        else await api('/api/mateo/borrar', { userId: uid(), uid: eu, id: btn.dataset.x });
        if (window.SND) try { SND.play('click'); } catch (e) {}
        abrirVista({ tipo: 'estudiantes', abierto: eu });
      } catch (e) { v.error = e.message; pintar(); }
    });
    const esc_ = $('mtEsc'); if (esc_) esc_.onclick = () => { if (sonando >= 0) pararEscucha(); else escucharGuardada(0, true); };
    const cg = $('mtChatG'); if (cg) cg.querySelectorAll('.mtB').forEach(el => el.onclick = () => escucharGuardada(Number(el.dataset.n), false));
    const bg = $('mtBorrarG'); if (bg) bg.onclick = async () => {
      if (!confirmarBorrar(bg)) return;
      pararEscucha();
      try { await api('/api/mateo/borrar', { userId: uid(), uid: v.uid, id: v.id }); if (window.SND) try { SND.play('click'); } catch (e) {} volverDeVista(); }
      catch (e) { v.error = e.message; pintar(); }
    };
  }
  // Escuchar una conversación guardada: turno a turno (Mateo con su voz de estudio, el estudiante con la del dispositivo)
  function pararEscucha() { if (sonando < 0) return; sonando = -1; sesion++; callar(); alAire(false); }
  function escucharGuardada(n, seguir) {
    const v = vista; if (!v || !v.conv) return;
    pararEscucha();
    desbloquear();
    const s = ++sesion, g = v.conv, tt = encodeURIComponent(sessionStorage.getItem('teacherToken') || '');
    alAire(true);
    const paso = i => {
      if (s !== sesion || vista !== v) return;
      const t = g.turnos[i];
      if (!t || (!seguir && i !== n)) { sonando = -1; alAire(false); if (vista === v && visible()) pintar(); return; }
      sonando = i; if (visible()) pintar();
      const el = document.querySelector('#mtChatG .mtB.son'); if (el) el.scrollIntoView({ block: 'nearest' });
      const luego = () => setTimeout(() => paso(i + 1), 250);
      if (t.q === 'M') {
        const url = k => '/api/mateo/voz-guardada?userId=' + encodeURIComponent(uid()) + '&uid=' + encodeURIComponent(v.uid) + '&id=' + encodeURIComponent(v.id) + '&n=' + i + '&i=' + k + (tt ? '&tt=' + tt : '');
        hablar(url, t.f || [t.t], s, luego);
      } else { const tk = ++token; decirDispositivo(t.t, tk, luego); }
    };
    paso(n);
  }

  function pintarChat() {
    const c = $('mtChat'); if (!c) return;
    const items = chat.map(x => '<div class="mtB ' + x.q + '"><small>' + (x.q === 'M' ? '🎓 Mateo' : '🧑 Tú') + '</small>' + esc(x.t) + '</div>');
    if (provisional) items.push('<div class="mtB T prov"><small>🧑 Tú</small>' + esc(provisional) + '…</div>');
    c.innerHTML = items.join('') || (fase === 'escuchando' ? '<div class="mtSub">Por ejemplo: «' + esc(IDEAS[0]) + '»</div>' : '');
    c.scrollTop = c.scrollHeight;
  }

  // ---------------------------------------------------------------------------------------------
  //  MATEO EN EL ESTUDIO: ahora se puede conversar con él
  // ---------------------------------------------------------------------------------------------
  const mateo = (MAPS.podcast.npcs || []).find(n => /^Mateo/.test(n.name));
  if (mateo) Object.assign(mateo, {
    btn: '🎤 Conversar con Mateo', onGo: abrir,
    lines: [
      '¡Hola! Soy Mateo, el experto del podcast. 🎓 Matemática, Lenguaje, Historia, Ciencias… ¡me encantan todas las asignaturas!',
      '¿Sabes qué? Ahora podemos CONVERSAR con la voz 🎤: tú me hablas por el micrófono y yo te respondo hablando.',
      'Pídeme lo que quieras: «Cuéntame la Guerra del Pacífico como si fuera un chisme», o que te explique algo de cualquier asignatura. Tienes 3 conversaciones de 2 minutos, y si te gusta una, ¡la puedes guardar! ¿Partimos?'
    ]
  });
  MAPS.podcast.hint = (MAPS.podcast.hint || '') + ' · 🎤 conversa con Mateo: ¡te habla con su voz!';

  window.MATEO_IA = { abrir };
})();
