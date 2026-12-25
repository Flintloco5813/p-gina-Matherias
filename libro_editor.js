// ===== LIBRO DE CLASES (editor en el computador de la sala de profesores) =====
// Se carga DESPUÉS del script principal de index.html (<script src="libro_editor.js"></script>).
// Usa las variables del juego: cur, p, V, MAP, uiLock, locked, talking, keys, DIRS, action.
// Solo los profesores (rol "profesor" con clave) pueden abrirlo; el servidor lo vuelve a comprobar.
(function () {
  let subjects = ['Matemática', 'Lenguaje', 'Ciencias', 'Física', 'Historia', 'Inglés', 'Educación Física', 'Artes', 'Tecnología'];
  let data = null, subject = subjects[0], editing = null, open = false;
  let form = null;   // estado del formulario mientras se edita
  let ia = null;     // 🤖 estado de «Crear preguntas con IA» (null = cerrado)
  const JUG = '__jugadores';   // pestaña especial: jugadores del juego
  const CIA = '__convia';      // pestaña especial: conversaciones de empatía con IA (validar personajes y leer conversaciones)
  let aiaErr = '';
  const AIA = '__asistente';   // pestaña especial: 🧑‍🏫 Asistente IA del profesor (chat que conoce el análisis de los jugadores)
  let jug = null, jugSort = 'recent', jugTimer = null, jugQty = 1;
  // Asignaturas de TRIVIA (alternativas A/B/C, tema e imágenes por pregunta y por respuesta)
  const TRIV = {
    'Artes': { prof: 'Andrea', quien: 'la profesora Andrea', autor: 'Profesora Andrea', icon: '🎨', temas: 'temasArtes', ej: 'Ej: Artes 16 · Arte digital',
      nota: '🎨 Lo que escribas aquí lo usa la profesora Andrea (trivia de Artes) apenas guardes. Cada ejercicio tiene un contexto y varias preguntas con alternativas A, B y C; elige el tema para que ella lo reparta bien.',
      preg: 'Trivia: escribe las alternativas en la misma pregunta. Ej: ', exq: '¿Qué colores son fríos? A) rojo  B) azul  C) naranjo',
      resp: 'Empieza con la letra correcta. Ej: ', exa: 'B) azul. Los colores fríos son azul, verde y violeta. ' },
    'Educación Física': { prof: 'Gianinna', quien: 'la profesora Gianinna', autor: 'Profesora Gianinna', icon: '🏅', temas: 'temasEdFisica', ej: 'Ej: Educación Física 16 · El básquetbol',
      nota: '🏅 Lo que escribas aquí lo usa la profesora Gianinna (trivia de Educación Física) apenas guardes. Cada ejercicio tiene un contexto y varias preguntas con alternativas A, B y C; elige el tema para que ella lo reparta bien.',
      preg: 'Trivia: escribe las alternativas en la misma pregunta. Ej: ', exq: '¿Cuántos jugadores tiene un equipo de fútbol en la cancha? A) 5  B) 11  C) 15',
      resp: 'Empieza con la letra correcta. Ej: ', exa: 'B) 11. Cada equipo juega con 11 jugadores, contando al arquero. ' },
    'Física': { prof: 'Albert', quien: 'el profesor Albert', autor: 'Profesor Albert', icon: '🌎', temas: 'temasFisica', ej: 'Ej: Sismos 25 · El sismo de 2010',
      nota: '🌎 Lo que escribas aquí lo usa el profesor Albert (trivia de Física · sismos, 1° medio) apenas guardes. Cada ejercicio tiene un contexto y varias preguntas con alternativas A, B y C (también puedes dejar alguna sin alternativas para que la respondan escribiendo); elige el tema para que él lo reparta bien.',
      preg: 'Trivia: escribe las alternativas en la misma pregunta. Ej: ', exq: '¿Qué ondas sísmicas llegan primero? A) Las S  B) Las P  C) Las Love',
      resp: 'Empieza con la letra correcta. Ej: ', exa: 'B) Las P. Son las más rápidas, por eso se llaman primarias. ' },
    'Inglés': { prof: 'Joaquín', quien: 'el profesor Joaquín', autor: 'Teacher Joaquín', icon: '🗣️', temas: 'temasIngles', ej: 'Ej: Verbs 8 · Mi fin de semana',
      nota: '🗣️ Lo que escribas aquí lo usa el profesor Joaquín (chatbot de Inglés; el aula está cerrada para estudiantes y abierta para profesores) apenas guardes. Cada reto tiene una mini-lección y consignas. Puede responderse ESCRIBIENDO o con ALTERNATIVAS: escribe la pregunta así «Complete: … A) uno  B) dos  C) tres» y que la respuesta empiece con la letra correcta «B) dos. Explicación» (el chatbot alterna un reto escrito y uno con alternativas). Cada pregunta puede llevar sus propias imágenes.',
      preg: 'Se responde escribiendo. Si la consigna tiene partes, sepáralas con a) b) c) en la misma línea. Ej: ', exq: 'Write the past form: a) Yesterday I (play) football.  b) She (go) to the beach.',
      resp: 'La respuesta de referencia con la que corrige, más una explicación corta. Ej: ', exa: 'a) played  b) went. «Play» es regular (+ed) y «go» es irregular (went). ' }
  };
  const ICONS = { 'Matemática': '🔢', 'Lenguaje': '📖', 'Ciencias': '🔬', 'Física': '🌎', 'Historia': '🏛️', 'Inglés': '🇬🇧', 'Educación Física': '🏃', 'Artes': '🎨', 'Tecnología': '💻' };

  const isT = () => sessionStorage.getItem('rol') === 'profesor';
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  // ---------- Interacción: mirar el computador y pulsar Espacio ----------
  const _action = action;
  action = function () {
    if (cur === 'profes' && !talking && !p.moving && !locked && !uiLock && isT()) {
      const [dx, dy] = V[p.dir], row = MAP[p.y + dy];
      if (row && row[p.x + dx] === 'x') {
        // Aviso antes de entrar al libro de clases
        say('📖 Libro de clases', [
          "💻 Vas a entrar al LIBRO DE CLASES. Aquí los profesores de las distintas asignaturas escriben los problemas y ejercicios.",
          "Además en la sección jugadores podrás ver la estadística de tus estudiantes.",
          "Podrás agregar, editar o borrar ejercicios con su respuesta, video e imágenes. ¡Entrando! ✍️"
        ], openBook);
        return;
      }
    }
    return _action.apply(this, arguments);
  };

  // ---------- Estilos y estructura ----------
  const css = document.createElement('style');
  css.textContent = `
  #bk{position:fixed;inset:0;z-index:31;background:#1d3557;display:none;flex-direction:column;color:#222;font-family:"Courier New",monospace}
  #bk *{box-sizing:border-box}
  .bkprev{display:none;margin:4px 0 8px;padding:8px 10px;background:#fffbe6;border:2px dashed #b8860b;border-radius:6px;font-size:15px;line-height:1.7;white-space:pre-wrap;color:#222}
  #bkHead{display:flex;align-items:center;gap:8px;padding:8px 12px;background:#0b1d36;color:#fff;font-weight:bold;font-size:14px}
  #bkHead span{flex:1}
  #bkHead button,#bkTabs button,.bkb{font:inherit;font-weight:bold;font-size:13px;padding:8px 10px;border:2px solid #333;border-radius:8px;background:#fff;color:#111;cursor:pointer}
  #bkTabs{display:flex;gap:6px;overflow-x:auto;padding:8px 12px;background:#274472}
  #bkTabs button{white-space:nowrap;background:#dbe7f7}
  #bkTabs button.on{background:#fff;border-color:#ffd166}
  #bkTabs i{font-style:normal;background:#2c5282;color:#fff;border-radius:10px;padding:0 6px;margin-left:4px;font-size:11px}
  #bkBody{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:10px}
  #bkBody>*{flex-shrink:0}   /* nada se aplasta: si no cabe, se hace scroll (antes la tabla de jugadores quedaba sin alto en celular) */
  #bkMsg{padding:4px 12px;background:#0b1d36;color:#ffd166;font-size:12px;min-height:22px}
  .bkrow{display:flex;align-items:center;gap:8px;background:#f8fbff;border:3px solid #0b1d36;border-radius:8px;padding:8px 10px;box-shadow:3px 3px 0 #0006}
  .bkrow .inf{flex:1;min-width:0}
  .bkrow .tt{font-weight:bold;font-size:14px;word-break:break-word}
  .bkrow .mt{font-size:11px;color:#555;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .bkb.go{background:#2ecc71}.bkb.rm{background:#ffe3e3}.bkb.pr{background:#ffd166}
  #bkEmpty{text-align:center;color:#fff;font-weight:bold;padding:24px}
  .bkf{background:#f8fbff;border:3px solid #0b1d36;border-radius:8px;padding:12px;display:flex;flex-direction:column;gap:8px}
  .bkf label{font-weight:bold;font-size:13px}
  .bkf small{font-weight:normal;color:#555;display:block}
  .bkf input[type=text],.bkf textarea,.bkf select{width:100%;font:inherit;font-size:14px;padding:7px;border:2px solid #333;border-radius:6px;background:#fff}
  .bkf textarea{min-height:90px;resize:vertical}
  .bkqa{border:2px dashed #7a8ba6;border-radius:8px;padding:8px;display:flex;flex-direction:column;gap:6px;background:#fff}
  .bkimgs{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
  .bkimg{position:relative}
  .bkimg img{width:72px;height:72px;object-fit:cover;border:2px solid #333;border-radius:6px;display:block}
  .bkimg button{position:absolute;top:-8px;right:-8px;width:22px;height:22px;border-radius:50%;border:2px solid #333;background:#ff6b6b;color:#fff;font-weight:bold;cursor:pointer;padding:0;line-height:1}
  .bkbtns{display:flex;gap:8px;flex-wrap:wrap}
  .bkbtns button:disabled{opacity:.5}
  #bkTabs button.jug{background:#ffe9a8}
  #bkTabs button.aia{background:#c8f7dc}
  .aiaBox{display:flex;flex-direction:column;gap:8px;flex:1;min-height:0}
  .aiaLog{display:flex;flex-direction:column;gap:10px;background:#f3f6f4;border:3px solid #0b1d36;border-radius:8px;padding:10px;min-height:220px;max-height:calc(100vh - 330px);overflow-y:auto;box-shadow:3px 3px 0 #0006}
  .aiaM{max-width:92%;padding:9px 12px;border:2px solid #333;border-radius:10px;font-size:14px;line-height:1.55;word-wrap:break-word;overflow-wrap:anywhere}
  .aiaM.ia{align-self:flex-start;background:#fff;border-radius:4px 12px 12px 12px}
  .aiaM.yo{align-self:flex-end;background:#d4f5e2;border-radius:12px 4px 12px 12px}
  .aiaM.ia b.who{display:block;color:#1d6b45;font-size:12px;margin-bottom:4px}
  .aiaChips{display:flex;flex-wrap:wrap;gap:6px}
  .aiaChips button{font:inherit;font-weight:bold;font-size:12px;padding:6px 9px;border:2px solid #333;border-radius:16px;background:#fff8dc;cursor:pointer}
  .aiaChips button:hover{background:#ffd166}
  .aiaIn{display:flex;gap:6px}
  .aiaIn textarea{flex:1;font:inherit;font-size:14px;padding:8px;border:2px solid #333;border-radius:8px;min-height:46px;max-height:140px;resize:vertical}
  .aiaIn button{font:inherit;font-weight:bold;padding:0 16px;border:2px solid #333;border-radius:8px;background:#2ecc71;cursor:pointer}
  .aiaIn button:disabled,.aiaChips button:disabled{opacity:.5;cursor:wait}
  .aiaNota{color:#cfe0ff;font-size:12px;line-height:1.5}
  .aiaBar{display:none;align-items:center;gap:6px;padding:8px 10px;background:#0b1d36;color:#fff;font-weight:bold;font-size:14px}
  .aiaBar span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .aiaBar button{font:inherit;font-weight:bold;font-size:13px;padding:7px 10px;border:2px solid #333;border-radius:8px;background:#fff;color:#111;cursor:pointer}
  .aiaBar button.x{background:#ffd166}
  .aiaM .t{display:block;font-weight:bold;color:#0b1d36;margin:6px 0 2px}
  .aiaM .li{display:block;padding-left:1.1em;text-indent:-1.1em}
  /* Modo ampliado: el chat ocupa toda la pantalla (se activa solo en celular al escribir o tocar una sugerencia) */
  .aiaBox.full{position:fixed;left:0;right:0;top:0;height:100vh;height:100dvh;z-index:40;background:#1d3557;gap:0;padding:0}
  .aiaBox.full .aiaBar{display:flex}
  .aiaBox.full .aiaNota,.aiaBox.full .bkbtns{display:none}
  .aiaBox.full .aiaLog{flex:1;min-height:0;max-height:none;border:0;border-radius:0;box-shadow:none;padding:12px 10px}
  .aiaBox.full .aiaM{font-size:16px;line-height:1.6;max-width:100%}
  .aiaM,.aiaIn textarea{font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}
  .aiaBox.full .aiaChips{flex-wrap:nowrap;overflow-x:auto;padding:6px 8px;background:#274472;-webkit-overflow-scrolling:touch}
  .aiaBox.full .aiaChips button{white-space:nowrap;flex-shrink:0}
  .aiaBox.full .aiaIn{padding:8px;background:#0b1d36}
  .aiaBox.full .aiaIn textarea{font-size:16px;min-height:44px;max-height:30vh;resize:none}
  @media (max-width:820px){.aiaM{max-width:100%;font-size:15px}}
  .jsum{display:flex;flex-wrap:wrap;gap:8px}
  .jsum div{background:#f8fbff;border:3px solid #0b1d36;border-radius:8px;padding:6px 10px;font-weight:bold;font-size:13px;box-shadow:3px 3px 0 #0006}
  .jtools{display:flex;flex-wrap:wrap;gap:8px;align-items:center;color:#cfe0ff;font-size:12px}
  .jtools select{font:inherit;font-size:13px;padding:6px;border:2px solid #333;border-radius:6px;background:#fff}
  .jwrap{overflow-x:auto;background:#f8fbff;border:3px solid #0b1d36;border-radius:8px;box-shadow:3px 3px 0 #0006}
  .jtab{width:100%;border-collapse:collapse;font-size:13px}
  .jtab th{background:#0b1d36;color:#fff;text-align:left;padding:8px;white-space:nowrap;position:sticky;top:0}
  .jtab td{padding:7px 8px;border-top:1px solid #c9d6ea;white-space:nowrap}
  .jtab tr:nth-child(even) td{background:#eef4fc}
  .jgive{display:flex;gap:4px}
  .jgive button{font:inherit;font-weight:bold;font-size:13px;padding:4px 8px;border:2px solid #333;border-radius:7px;cursor:pointer;background:#fff7d6;box-shadow:0 2px #333}
  .jgive button.dia{background:#e6d5ff}
  .jgive button:active{transform:translateY(1px);box-shadow:0 1px #333}
  .jgive button:disabled{opacity:.5;cursor:wait}
  .jqty{width:56px;font:inherit;font-weight:bold;padding:4px 6px;border:2px solid #333;border-radius:6px;text-align:center}
  .jcv{display:flex;flex-direction:column;gap:3px;min-width:150px}
  .jcv .bd{display:inline-block;padding:2px 7px;border-radius:10px;font-weight:bold;font-size:12px;color:#fff;width:max-content}
  .jcv .bd.logra{background:#1e8449}.jcv .bd.proceso{background:#b7950b}.jcv .bd.apoyo{background:#c0392b}.jcv .bd.pocos{background:#7f8c8d}
  .jcv .ct{font-size:12px}
  .jcv button{font:inherit;font-size:11px;font-weight:bold;padding:2px 6px;border:2px solid #333;border-radius:5px;background:#fff;cursor:pointer;width:max-content}
  .jconv .grp{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;margin-top:6px}
  .jconv .grp>div{background:#fff;border-radius:6px;padding:8px;border-left:6px solid #7f8c8d;font-size:12px;line-height:1.5;color:#222}
  .jconv .grp>div.logra{border-color:#1e8449}.jconv .grp>div.proceso{border-color:#b7950b}.jconv .grp>div.apoyo{border-color:#c0392b}
  .jconv .grp b.t{display:block;font-size:13px;margin-bottom:3px}
  #jcvx{position:absolute;inset:0;z-index:5;background:rgba(5,15,30,.7);display:flex;align-items:center;justify-content:center;padding:10px}
  #jcvx .bx{background:#fff;border-radius:8px;border:4px solid #0b1d36;width:min(680px,100%);max-height:100%;overflow:auto;padding:12px;font-size:13px}
  #jcvx h4{margin:0 0 6px;font-size:15px;display:flex;gap:8px;align-items:center}
  #jcvx h4 button{margin-left:auto}
  #jcvx table{width:100%;border-collapse:collapse;margin-top:6px}
  #jcvx td,#jcvx th{border-top:1px solid #d5dde8;padding:5px 6px;text-align:left;vertical-align:top}
  #jcvx th{background:#0b1d36;color:#fff}
  #jcvx .v-bien{color:#1e8449;font-weight:bold}#jcvx .v-regular{color:#9a7d0a;font-weight:bold}#jcvx .v-mal{color:#c0392b;font-weight:bold}
  .jtab td.nm{font-weight:bold;white-space:normal;word-break:break-word;min-width:110px}
  .jon{display:inline-block;width:9px;height:9px;border-radius:50%;background:#2ecc71;margin-right:5px}
  .joff{display:inline-block;width:9px;height:9px;border-radius:50%;background:#b0b8c4;margin-right:5px}
  /* ---- tiempo en los chatbots ---- */
  .jxtabs{display:flex;gap:8px;flex-wrap:wrap}.jxtabs button{font:inherit;font-weight:bold;font-size:13px;padding:7px 13px;border:3px solid #0b1d36;border-radius:18px;background:#0b1d36;color:#cfe0ff;cursor:pointer}.jxtabs button.on{background:#ffe9a8;color:#111}
  .jxg2{display:grid;grid-template-columns:1fr 1fr;gap:10px}.jxg3{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
  @media (max-width:820px){.jxg2,.jxg3{grid-template-columns:1fr}}
  .jxal{display:flex;gap:8px;align-items:flex-start;padding:6px 9px;border-radius:6px;margin-bottom:6px;font-size:12.5px;line-height:1.35}.jxal.r{background:#fdecea;border-left:5px solid #c0392b}.jxal.a{background:#fff6dc;border-left:5px solid #d4ac0d}.jxal.v{background:#e8f8ef;border-left:5px solid #1e8449}
  .jxrow{display:grid;grid-template-columns:140px 1fr 110px;gap:8px;align-items:center;margin:5px 0;font-size:12.5px}
  .jxbar{height:12px;background:#dfe6ef;border-radius:6px;overflow:hidden;display:flex}.jxbar i{display:block;height:100%}
  .jxhm{text-align:center;font-weight:bold;border-radius:4px;padding:4px 0;min-width:52px}
  .jxmapa{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:6px}.jxzona{border:2px solid #0b1d36;border-radius:6px;padding:6px 7px;font-size:11.5px;font-weight:bold}.jxzona small{display:block;font-weight:normal}
  .jxbm{grid-column:1 / -1;font-size:11.5px;margin-top:2px}
  .jxok{color:#1e8449;font-weight:bold}.jxbad{color:#c0392b;font-weight:bold}.jxmut{color:#5d6d7e;font-size:12px}
  .jxhead{display:flex;gap:14px;align-items:center;flex-wrap:wrap}.jxav{width:96px;height:104px;object-fit:contain;image-rendering:pixelated;background:#dfe9f7;border:3px solid #0b1d36;border-radius:10px}.jxavn{display:flex;align-items:center;justify-content:center;font-size:54px}
  .jxname{font-size:19px;font-weight:bold}.jxpill{display:inline-block;border-radius:10px;padding:2px 8px;font-size:11px;font-weight:bold;vertical-align:middle}.jxpill.v{background:#d5f5e3;color:#1e8449}.jxpill.g{background:#eaecee;color:#566573}
  .jxbtns{display:flex;gap:6px;flex-wrap:wrap}
  .jxkpis{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin-top:10px}.jxkpis div{background:#fff;border:2px solid #0b1d36;border-radius:7px;padding:7px;text-align:center}.jxkpis b{display:block;font-size:18px}.jxkpis small{font-size:11px;color:#5d6d7e}
  .jxq{border:1px solid #c9d6ea;border-radius:6px;padding:7px 9px;margin-bottom:6px;font-size:12.5px;background:#fff}.jxq .t{font-weight:bold;margin-bottom:3px}
  .jxtag{display:inline-block;background:#eaf2ff;border:1px solid #9bb8e3;border-radius:5px;padding:2px 6px;font-size:11.5px;margin:2px}
  .jxtema{display:grid;grid-template-columns:minmax(120px,190px) 1fr 52px 86px;gap:7px;align-items:center;font-size:12.5px;margin:3px 0}
  .jxtema.debil{background:#fdecea;border-radius:5px;padding:2px 4px}.jxtema.fuerte{background:#e9f7ef;border-radius:5px;padding:2px 4px}
  .jxtm{display:inline-block;background:#fff3cd;border:1px solid #e0b84b;color:#6b4e00;border-radius:4px;padding:0 5px;font-size:10.5px;margin-left:4px;vertical-align:1px}
  .bktm{display:inline-block;background:#e8f1ff;color:#1d3461;border-radius:4px;padding:0 6px;font-size:11px;font-weight:bold;margin-right:4px}
  .iabox{background:#fff;color:#1b2631;border-radius:10px;padding:12px 14px;display:flex;flex-direction:column;gap:9px;font-size:13px}
  .iabox h3{margin:0;font-size:15px;display:flex;justify-content:space-between;align-items:center;gap:8px}
  .iabox textarea{width:100%;box-sizing:border-box;font:13px/1.45 inherit;min-height:120px;padding:7px;border:1px solid #9bb8e3;border-radius:6px}
  .iabox input,.iabox select{font:inherit;padding:4px 6px;border:1px solid #9bb8e3;border-radius:5px}
  .iamodo{display:flex;gap:8px;flex-wrap:wrap}.iamodo button{flex:1;min-width:200px;padding:9px;border:2px solid #9bb8e3;background:#f4f8ff;border-radius:8px;font:bold 13px inherit;cursor:pointer}
  .iamodo button.on{border-color:#1d3461;background:#1d3461;color:#fff}
  .iaops{display:flex;gap:12px;flex-wrap:wrap;align-items:center}
  .iacnt{font-size:11.5px;color:#566573}.iacnt.mal{color:#c0392b;font-weight:bold}
  .iatip{background:#eef6ff;border-left:4px solid #3498db;padding:6px 9px;border-radius:4px;font-size:12px;line-height:1.45}
  .iaprop{border:2px solid #c9d6ea;border-radius:8px;padding:9px;display:flex;flex-direction:column;gap:5px;background:#fbfdff}
  .iaprop.off{opacity:.5}.iaprop label{font-size:12px;font-weight:bold}.iaprop textarea{min-height:90px}
  .jxreco{background:#fffbe8;border:2px dashed #d4ac0d;border-radius:8px;padding:8px 11px;font-size:12.5px;line-height:1.5}
  .jxlin{font-size:12.5px;line-height:1.7}.jxact{font-size:12.5px;line-height:1.7}.jxact small{color:#5d6d7e}
  .jchat{background:#f8fbff;border:3px solid #0b1d36;border-radius:8px;padding:10px 12px;box-shadow:3px 3px 0 #0006}
  .jchat h4{margin:0 0 8px;font-size:14px;display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px}
  .jchat h4 small{font-weight:normal;color:#555;font-size:12px}
  .jcg{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px 22px}
  @media (min-width:900px){.jcg{grid-template-columns:repeat(3,1fr)}}
  .jci{display:grid;grid-template-columns:30px 1fr auto;align-items:center;gap:2px 8px}
  .jci .ic{grid-row:span 2;width:30px;height:30px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:17px;border:2px solid #0b1d36}
  .jci .nm2{font-weight:bold;font-size:13px}
  .jci .tm{font-weight:bold;font-size:13px;text-align:right}
  .jci .tr{grid-column:2 / span 2;height:9px;background:#dde6f3;border-radius:5px;overflow:hidden}
  .jci .tr i{display:block;height:100%;border-radius:5px}
  .jci .us{grid-column:2 / span 2;font-size:11px;color:#555}
  .jsb{display:flex;width:170px;height:12px;border-radius:6px;overflow:hidden;background:#dde6f3;border:1px solid #9fb0c8}
  .jsb i{display:block;height:100%}
  .jsbw{display:flex;flex-direction:column;gap:3px;min-width:190px}
  .jsbw .tot{font-size:12px;font-weight:bold}
  .jsbw .det{font-size:11px;color:#444;white-space:normal;line-height:1.35}
  .jsbw .det span{white-space:nowrap;margin-right:6px}
  .jsbw .det b{display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:3px;vertical-align:middle}
  .jnone{color:#8a96a8;font-size:12px}
  .jhint{display:none;color:#ffd166;font-size:12px;font-weight:bold}
  @media (max-width:1000px){.jhint{display:block}}`;
  document.head.appendChild(css);

  const bk = document.createElement('div');
  bk.id = 'bk';
  bk.innerHTML = `
    <div id="bkHead"><span>💻 LIBRO DE CLASES · 👩‍🏫 Profesores</span><button id="bkClose">✖ Cerrar</button></div>
    <div id="bkTabs"></div>
    <div id="bkBody"></div>
    <div id="bkMsg"></div>`;
  document.body.appendChild(bk);
  const setMsg = t => { $('bkMsg').textContent = t || ''; };

  async function api(url, opts = {}) {
    opts.headers = Object.assign({}, opts.headers || {}, { 'x-teacher-token': sessionStorage.getItem('teacherToken') || '' });
    const r = await fetch(url, opts), d = await r.json().catch(() => ({}));
    if (r.status === 401) throw new Error('Tu sesión de profesor venció. Vuelve a entrar como profesor.');
    if (!r.ok) throw new Error(d.error || ('Error de conexión (código ' + r.status + ')'));
    return d;
  }
  const jsonOpts = (method, body) => ({ method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

  function openBook() {
    open = true; uiLock = true; bk.style.display = 'flex'; setMsg(''); editing = null; form = null;
    try { screen.orientation.unlock(); } catch (e) {}
    load();
  }
  function closeBook() {
    open = false; uiLock = false; bk.style.display = 'none'; stopJug();
    if (document.fullscreenElement) { try { screen.orientation.lock('landscape').catch(() => {}); } catch (e) {} }
    DIRS.forEach(k => keys[k] = false);
  }
  $('bkClose').onclick = () => {
    if (form && !confirm('Tienes un ejercicio sin guardar. ¿Cerrar de todos modos?')) return;
    closeBook();
  };

  async function load() {
    try {
      if (subject === JUG) { await loadJug(); return; }
      if (subject === CIA) { stopJug(); await loadCia(); return; }
      if (subject === AIA) { stopJug(); renderAsistente(); return; }
      stopJug();
      data = await api('/api/libro?subject=' + encodeURIComponent(subject));
      subjects = data.subjects;
      if (!data.ready) setMsg('⏳ El libro todavía se está cargando en el servidor. Intenta de nuevo en unos segundos.');
      render();
    } catch (e) { setMsg('⚠️ ' + e.message); }
  }

  function renderTabs() {
    const tabs = $('bkTabs'); tabs.innerHTML = '';
    subjects.forEach(s => {
      const b = document.createElement('button');
      b.textContent = (ICONS[s] || '📘') + ' ' + s; if (s === subject) b.className = 'on';
      const n = data.counts[s]; if (n) { const i = document.createElement('i'); i.textContent = n; b.appendChild(i); }
      b.onclick = () => {
        if (form && !confirm('Tienes un ejercicio sin guardar. ¿Descartarlo?')) return;
        subject = s; form = null; ia = null; setMsg(''); load();
      };
      tabs.appendChild(b);
    });
    const j = document.createElement('button');
    j.textContent = '👥 Jugadores'; j.className = 'jug' + (subject === JUG ? ' on' : '');
    if (jug && jug.total) { const i = document.createElement('i'); i.textContent = jug.total; j.appendChild(i); }
    j.onclick = () => {
      if (form && !confirm('Tienes un ejercicio sin guardar. ¿Descartarlo?')) return;
      subject = JUG; form = null; setMsg(''); load();
    };
    tabs.appendChild(j);
    const ci = document.createElement('button');
    ci.textContent = '🤝 Convivencia IA'; ci.className = 'jug' + (subject === CIA ? ' on' : '');
    ci.onclick = () => {
      if (form && !confirm('Tienes un ejercicio sin guardar. ¿Descartarlo?')) return;
      subject = CIA; form = null; setMsg(''); load();
    };
    tabs.appendChild(ci);
    const ai = document.createElement('button');
    ai.textContent = '🧑‍🏫 Asistente IA'; ai.className = 'aia' + (subject === AIA ? ' on' : '');
    ai.title = 'Chatea con una IA que conoce el análisis de todos los jugadores';
    ai.onclick = () => {
      if (form && !confirm('Tienes un ejercicio sin guardar. ¿Descartarlo?')) return;
      subject = AIA; form = null; setMsg(''); load();
    };
    tabs.prepend(ai);   // primera pestaña, para que se vea sin desplazar
  }

  // ---------- 🧑‍🏫 Asistente IA del profesor ----------
  // Chat con una IA que conoce el análisis de los jugadores (servidor: asistente_profe.js). El historial vive en esta pestaña
  // del navegador (sessionStorage): no se guarda en el servidor.
  let aiaHist = []; try { aiaHist = JSON.parse(sessionStorage.getItem('aiaHist') || '[]'); } catch (e) { aiaHist = []; }
  let aiaOcupado = false, aiaInfo = null;
  const AIA_SUG = [
    ['📊 Resumen del curso', 'Dame un resumen de cómo va el curso en el juego: participación, logro por asignatura y lo más importante que debería saber.'],
    ['📚 ¿Qué reforzar?', '¿Qué contenidos o temas debería reforzar con todo el curso? Ordénalos por prioridad y dime por qué, con los datos.'],
    ['🆘 ¿Quién necesita apoyo?', '¿Qué estudiantes necesitan más apoyo y en qué? Dame sugerencias concretas para cada uno.'],
    ['❌ Errores frecuentes', '¿Cuáles son los errores más frecuentes del curso y cómo los podría abordar en clases?'],
    ['💤 ¿Quién juega poco?', '¿Qué estudiantes no han entrado o juegan poco en la última semana? ¿Cómo los puedo motivar?'],
    ['🏆 Destacados', '¿Qué estudiantes van mejor o mejoraron más? ¿Cómo los puedo desafiar más?'],
    ['🎯 Ideas para la clase', 'Propón 3 actividades cortas para mi próxima clase, basadas en lo que más le cuesta al curso.']
  ];
  // Formato legible: títulos en MAYÚSCULAS o con #, viñetas con sangría y **negritas** (por si la IA las usa igual).
  const aiaFmt = t => String(t || '').replace(/\r/g, '').split('\n').map(l => {
    let h = esc(l).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '$1');
    const tt = l.trim();
    if (/^#{1,6}\s+/.test(tt)) return '<span class="t">' + esc(tt.replace(/^#{1,6}\s+/, '')).replace(/\*\*/g, '') + '</span>';
    if (/^\s*([-*•▪]|\d+[.)])\s+/.test(l)) return '<span class="li">' + h.replace(/^\s*[-*▪]\s+/, '• ').trim() + '</span>';
    if (tt.length > 3 && tt.length < 70 && /[A-ZÁÉÍÓÚÑ]{3}/.test(tt) && tt === tt.toUpperCase() && !/[a-záéíóúñ]/.test(tt)) return '<span class="t">' + h.trim() + '</span>';
    return h === '' ? '<br>' : h + '<br>';
  }).join('').replace(/(<br>){3,}/g, '<br><br>').replace(/<br>$/, '');
  function renderAsistente() {
    renderTabs();
    const body = $('bkBody'); body.innerHTML = '';
    const box = document.createElement('div'); box.className = 'aiaBox';
    box.innerHTML = '<div class="aiaBar"><span>🧑‍🏫 Asistente IA</span><button type="button" id="aiaNew2">🧹 Nueva</button><button type="button" class="x" id="aiaMin">✕ Achicar</button></div>' +
      '<div class="aiaNota">🧑‍🏫 <b>Asistente IA del profesor</b>: pregúntale lo que quieras sobre tus estudiantes en el juego. Conoce su nivel, tiempo jugado, logro por asignatura y por tema, pistas, errores frecuentes, misiones y convivencia (datos al momento). También te recomienda qué reforzar y cómo apoyar a cada uno.' +
      '<br><small>🔒 Solo profesores. La conversación no se guarda en el servidor. Los datos del juego son una ayuda, no una evaluación formal.</small><span id="aiaCnt"></span></div>' +
      '<div class="aiaLog" id="aiaLog"></div><div class="aiaChips" id="aiaChips"></div>' +
      '<div class="aiaIn"><textarea id="aiaTxt" placeholder="Escribe tu pregunta… Ej: ¿Qué tema repaso el lunes?" maxlength="1500"></textarea><button id="aiaGo" type="button">Enviar ➤</button></div>' +
      '<div class="bkbtns"><button class="bkb pr" id="aiaMax" type="button">⛶ Ampliar chat</button><button class="bkb" id="aiaNew" type="button">🧹 Nueva conversación</button></div>';
    body.appendChild(box);
    const log = $('aiaLog');
    const pintar = () => {
      log.innerHTML = '<div class="aiaM ia"><b class="who">🧑‍🏫 ASISTENTE</b>¡Hola! 👋 Soy tu asistente. Tengo el análisis de los jugadores del curso' + (aiaInfo ? ' (' + aiaInfo.estudiantes + ' estudiantes, ' + aiaInfo.activos7 + ' jugaron esta semana)' : '') + '. Pregúntame lo que quieras o toca una de las sugerencias. 📊</div>' +
        aiaHist.map(m => '<div class="aiaM ' + (m.role === 'user' ? 'yo' : 'ia') + '">' + (m.role === 'user' ? '' : '<b class="who">🧑‍🏫 ASISTENTE</b>') + aiaFmt(m.content) + '</div>').join('') +
        (aiaOcupado ? '<div class="aiaM ia"><b class="who">🧑‍🏫 ASISTENTE</b>📊 Revisando los datos de los jugadores…</div>' : '') +
        (aiaErr && !aiaOcupado ? '<div class="aiaM ia" style="background:#fdecea;color:#922b21;border-color:#e6b0aa"><b class="who">⚠️ NO SE PUDO RESPONDER</b>' + esc(aiaErr) + '<br><small>Tu pregunta quedó escrita abajo: toca «Enviar ➤» para intentar de nuevo.</small></div>' : '');
      log.scrollTop = log.scrollHeight;
    };
    $('aiaChips').innerHTML = AIA_SUG.map((x, i) => '<button type="button" data-s="' + i + '">' + esc(x[0]) + '</button>').join('');
    $('aiaChips').querySelectorAll('button').forEach(b => b.onclick = () => { if (esCel()) ampliar(); enviar(AIA_SUG[+b.dataset.s][1]); });
    const txt = $('aiaTxt');
    txt.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); enviar(txt.value); } });
    $('aiaGo').onclick = () => enviar(txt.value);
    const nueva = () => { if (aiaOcupado) return; aiaHist = []; try { sessionStorage.removeItem('aiaHist'); } catch (e) {} pintar(); };
    $('aiaNew').onclick = nueva; $('aiaNew2').onclick = nueva;
    // ---- Ampliar / achicar ----
    const esCel = () => window.matchMedia('(max-width:820px), (pointer:coarse) and (max-width:1100px)').matches;
    const vv = window.visualViewport;
    const ajustar = () => {   // con el teclado abierto, el chat cabe justo en lo que queda visible
      if (!box.classList.contains('full') || !vv) return;
      box.style.height = vv.height + 'px'; box.style.top = vv.offsetTop + 'px';
      log.scrollTop = log.scrollHeight;
    };
    const ampliar = () => {
      if (box.classList.contains('full')) return;
      box.classList.add('full'); document.body.style.overflow = 'hidden';
      if (vv) { vv.addEventListener('resize', ajustar); vv.addEventListener('scroll', ajustar); }
      ajustar(); log.scrollTop = log.scrollHeight;
    };
    const achicar = () => {
      box.classList.remove('full'); box.style.height = ''; box.style.top = ''; document.body.style.overflow = '';
      if (vv) { vv.removeEventListener('resize', ajustar); vv.removeEventListener('scroll', ajustar); }
      txt.blur(); log.scrollTop = log.scrollHeight;
    };
    $('aiaMax').onclick = () => { ampliar(); };
    $('aiaMin').onclick = achicar;
    txt.addEventListener('focus', () => { if (esCel()) ampliar(); });
    box.addEventListener('keydown', e => { if (e.key === 'Escape' && box.classList.contains('full')) { e.stopPropagation(); achicar(); } });
    window.__aiaAchicar = achicar;
    async function enviar(t) {
      t = String(t || '').trim(); if (!t || aiaOcupado) return;
      txt.value = ''; setMsg('');
      aiaHist.push({ role: 'user', content: t }); aiaOcupado = true; aiaErr = ''; botones(); pintar();
      try {
        const d = await api('/api/profe/asistente', jsonOpts('POST', { mensaje: t, historial: aiaHist.slice(0, -1).slice(-12) }));
        aiaHist.push({ role: 'assistant', content: d.reply });
      } catch (e) { aiaHist.pop(); txt.value = t; aiaErr = e.message || 'Error de conexión.'; setMsg('⚠️ ' + aiaErr); }
      aiaOcupado = false; botones(); pintar();
      try { sessionStorage.setItem('aiaHist', JSON.stringify(aiaHist.slice(-30))); } catch (e) {}
      if (subject === AIA) txt.focus();
    }
    const botones = () => { $('aiaGo').disabled = aiaOcupado; $('aiaChips').querySelectorAll('button').forEach(b => b.disabled = aiaOcupado); };
    pintar(); botones();
    if (!aiaInfo) api('/api/profe/asistente/resumen').then(d => { aiaInfo = d; if (subject === AIA && !aiaOcupado) pintar(); if (!d.ia) setMsg('⚠️ La IA no está configurada en el servidor (falta GROQ).'); }).catch(() => {});
  }

  // ---------- Lista ----------
  function render() {
    renderTabs();
    if (subject === JUG) { renderJug(); return; }
    if (subject === CIA) { renderCia(); return; }
    if (subject === AIA) { renderAsistente(); return; }
    if (form) { renderForm(); return; }
    if (ia) { renderIA(); return; }
    const body = $('bkBody'); body.innerHTML = '';
    const top = document.createElement('div'); top.className = 'bkbtns';
    top.innerHTML = '<button class="bkb go" id="bkNew">➕ Nuevo ejercicio de ' + esc(subject) + '</button><button class="bkb pr" id="bkIA">🤖 Crear preguntas con IA</button>';
    body.appendChild(top);
    $('bkNew').onclick = () => newForm(null);
    $('bkIA').onclick = () => abrirIA();
    const note = document.createElement('div');
    note.style.cssText = 'color:#cfe0ff;font-size:12px;line-height:1.5';
    note.textContent = subject === 'Matemática'
      ? '🤖 Lo que escribas aquí lo usa el chatbot de Matemática apenas guardes (Profesora Viviana).'
      : subject === 'Lenguaje'
        ? '📖 Lo que escribas aquí lo usa la profesora Pamela apenas guardes. Cada pregunta puede llevar su propio video: ella lo envía junto con la respuesta.'
        : subject === 'Ciencias'
          ? '🔬 Lo que escribas aquí lo usa la profesora Viviana (chatbot de Ciencias) apenas guardes. Cada ejercicio tiene un contexto y varias preguntas con su respuesta; elige el tema de la lección para que ella lo reparta bien.'
          : TRIV[subject]
            ? TRIV[subject].nota
            : '📘 Esta asignatura todavía no tiene chatbot, pero el libro guarda sus ejercicios para cuando lo tenga.';
    body.appendChild(note);
    const list = data.entries || [];
    if (!list.length) {
      const e = document.createElement('div'); e.id = 'bkEmpty'; e.textContent = 'Este libro está vacío en ' + subject + '. 📭 ¡Agrega el primer ejercicio!';
      body.appendChild(e); return;
    }
    const temasLibro = {}; list.forEach(d => { const t = temaDe(d.title); if (t) temasLibro[t] = (temasLibro[t] || 0) + 1; });
    if (Object.keys(temasLibro).length) {
      const tl = document.createElement('div'); tl.style.cssText = 'color:#cfe0ff;font-size:12px;line-height:1.7';
      tl.innerHTML = '📚 Temas de este libro (salen del título, lo que va antes del número): ' + Object.keys(temasLibro).map(t => '<span class="bktm">' + esc(t) + ' · ' + temasLibro[t] + '</span>').join(' ') +
        '<br><small>Así el panel 👥 Jugadores muestra en qué tema está más descendido cada estudiante. Ejemplo de título: «Sectores 3 · Área de una pizza».</small>';
      body.appendChild(tl);
    }
    list.forEach(d => {
      const row = document.createElement('div'); row.className = 'bkrow';
      const porPreg = (l) => (Array.isArray(l) ? l.reduce((n, x) => n + (Array.isArray(x) ? x.length : 0), 0) : 0);
      const imgs = (d.qImages || []).length + (d.sImages || []).length + porPreg(d.extra && d.extra.qImgs) + porPreg(d.extra && d.extra.sImgs);
      row.innerHTML = '<div class="inf"><div class="tt">' + (temaDe(d.title) ? '<span class="bktm">📚 ' + esc(temaDe(d.title)) + '</span>' : '') + esc(d.title) + '</div><div class="mt">' + esc(d.author || 'sin autor') + ((d.video || (d.extra && d.extra.qVideo)) ? ' · 🎥' : '') + (imgs ? ' · 🖼️ ' + imgs : '') + ' · ' + esc(d.text.replace(/\s+/g, ' ').slice(0, 70)) + '</div></div>';
      const ed = document.createElement('button'); ed.className = 'bkb pr'; ed.textContent = '✏️ Editar'; ed.onclick = () => newForm(d);
      const del = document.createElement('button'); del.className = 'bkb rm'; del.textContent = '🗑';
      del.onclick = async () => {
        if (!confirm('¿Borrar "' + d.title + '" del libro?' + (subject === 'Matemática' ? ' La Profesora Viviana dejará de usarlo.' : ''))) return;
        try { await api('/api/libro/' + d.id, { method: 'DELETE' }); setMsg('🗑 Ejercicio borrado.'); load(); } catch (e) { setMsg('⚠️ ' + e.message); }
      };
      row.appendChild(ed); row.appendChild(del); body.appendChild(row);
    });
  }

  // ---------- 🤖 Crear preguntas con IA (libro_ia.js) ----------
  // El profesor sube una guía (o pega un texto) o escribe un pedido; la IA propone ejercicios en el formato de los chatbots;
  // el profesor los revisa, corrige y guarda los que quiera. Nada se guarda sin que lo apruebe.
  const IA_MAX = 12000;
  const TRIV_ALT = ['Artes', 'Educación Física', 'Física', 'Inglés'];
  function abrirIA() {
    const lista = (data && data.entries) || [];
    const ult = lista.slice().sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))[0];
    ia = { modo: 'guia', material: '', pedido: '', tema: '', cantidad: 3, preguntas: 3, formato: TRIV_ALT.includes(subject) ? 'alternativas' : 'abiertas',
      author: (ult && ult.author) || '', propuestas: null, sel: [], cargando: false, archivo: '' };
    setMsg(''); render();
  }
  function iaLeerCampos() {
    if (!ia) return;
    const v = id => $(id) ? $(id).value : undefined;
    if (v('iaMat') !== undefined) ia.material = v('iaMat');
    if (v('iaPed') !== undefined) ia.pedido = v('iaPed');
    if (v('iaTema') !== undefined) ia.tema = v('iaTema');
    if (v('iaCant') !== undefined) ia.cantidad = Math.max(1, Math.min(6, Number(v('iaCant')) || 3));
    if (v('iaPreg') !== undefined) ia.preguntas = Math.max(1, Math.min(5, Number(v('iaPreg')) || 3));
    if (v('iaFmt') !== undefined) ia.formato = v('iaFmt');
    if (v('iaAut') !== undefined) ia.author = v('iaAut');
    (ia.propuestas || []).forEach((p, i) => { ['title', 'text', 'solution'].forEach(c => { const el = document.querySelector('[data-ip="' + i + '"][data-c="' + c + '"]'); if (el) p[c] = el.value; }); });
  }
  function iaContador() {
    const el = $('iaCnt'); if (!el || !$('iaMat')) return;
    const n = $('iaMat').value.length;
    el.className = 'iacnt' + (n > IA_MAX ? ' mal' : '');
    el.textContent = n.toLocaleString('es-CL') + ' / ' + IA_MAX.toLocaleString('es-CL') + ' caracteres' + (n > IA_MAX ? ' · la IA solo leerá los primeros ' + IA_MAX.toLocaleString('es-CL') + ': borra lo que no sea de este tema' : ' (≈ ' + Math.max(1, Math.round(n / 2600)) + ' página' + (Math.round(n / 2600) > 1 ? 's' : '') + ')');
  }
  function renderIA() {
    const body = $('bkBody'), M = subject === 'Matemática';
    const temas = [...new Set(((data && data.entries) || []).map(d => temaDe(d.title)).filter(Boolean))];
    let h = '<div class="iabox"><h3>🤖 Crear preguntas con IA · ' + esc(subject) + '<button class="bkb" id="iaX">✖ Volver al libro</button></h3>' +
      '<div class="iamodo"><button data-modo="guia" class="' + (ia.modo === 'guia' ? 'on' : '') + '">📄 Desde una guía o texto</button><button data-modo="pedido" class="' + (ia.modo === 'pedido' ? 'on' : '') + '">✍️ Pedirle a la IA que redacte</button></div>';
    if (ia.modo === 'guia') {
      h += '<div class="iaops"><label class="bkb" style="cursor:pointer">📎 Subir guía (PDF, Word o .txt)<input type="file" id="iaFile" accept=".pdf,.docx,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain" style="display:none"></label>' +
        (ia.archivo ? '<span class="iacnt">📄 ' + esc(ia.archivo) + '</span>' : '<span class="iacnt">o pega el texto aquí abajo</span>') + '</div>' +
        '<textarea id="iaMat" placeholder="Texto de la guía: la IA saca las preguntas de aquí y no inventa datos que no estén en el texto.">' + esc(ia.material) + '</textarea><div id="iaCnt" class="iacnt"></div>' +
        '<label>Indicaciones extra (opcional)<br><input id="iaPed" style="width:100%;box-sizing:border-box" maxlength="400" value="' + esc(ia.pedido) + '" placeholder="Ej: solo de la segunda parte, nivel fácil, con ejemplos de la vida diaria"></label>';
    } else {
      h += '<label>¿Qué preguntas quieres?<textarea id="iaPed" style="min-height:90px" maxlength="1500" placeholder="' + (M ? 'Ej: ejercicios de área de un sector circular con radios enteros y ángulos de 60°, 90° o 120°, resultado en términos de π' : 'Ej: preguntas sobre las causas de la contaminación del agua, nivel intermedio') + '">' + esc(ia.pedido) + '</textarea></label>';
    }
    h += '<div class="iaops"><label>📚 Tema: <input id="iaTema" list="iaTemas" maxlength="40" value="' + esc(ia.tema) + '" placeholder="' + (M ? 'Ej: Sectores' : 'Ej: El agua') + '" style="width:170px"></label><datalist id="iaTemas">' + temas.map(t => '<option value="' + esc(t) + '">').join('') + '</datalist>' +
      '<label>Ejercicios: <select id="iaCant">' + [1, 2, 3, 4, 5, 6].map(n => '<option' + (n === ia.cantidad ? ' selected' : '') + '>' + n + '</option>').join('') + '</select></label>' +
      (M ? '' : '<label>Preguntas por ejercicio: <select id="iaPreg">' + [1, 2, 3, 4, 5].map(n => '<option' + (n === ia.preguntas ? ' selected' : '') + '>' + n + '</option>').join('') + '</select></label>' +
        '<label>Tipo: <select id="iaFmt"><option value="alternativas"' + (ia.formato === 'alternativas' ? ' selected' : '') + '>Con alternativas (A, B, C)</option><option value="abiertas"' + (ia.formato === 'abiertas' ? ' selected' : '') + '>Preguntas abiertas</option></select></label>') +
      '<label>Autor: <input id="iaAut" maxlength="60" value="' + esc(ia.author) + '" placeholder="Ej: Profesor Diego" style="width:150px"></label></div>' +
      '<div class="iatip">📚 El <b>tema</b> va en el título de cada ejercicio («' + esc(ia.tema || (M ? 'Sectores' : 'Tema')) + ' 1 · …»): así el panel 👥 Jugadores sabe en qué tema está más descendido cada estudiante.<br>' +
      '💡 Leer el archivo no gasta IA. A la IA solo se envía el texto del cuadro (hasta ' + IA_MAX.toLocaleString('es-CL') + ' caracteres, unas 4 o 5 páginas): si la guía es larga, deja solo la parte del tema.<br>' +
      '🖼️ La IA no hace preguntas que necesiten imagen. Si quieres agregar una figura, guarda el ejercicio y después agrégala con ✏️ Editar.</div>' +
      '<div class="bkbtns"><button class="bkb go" id="iaGen"' + (ia.cargando ? ' disabled' : '') + '>' + (ia.cargando ? '⏳ La IA está escribiendo… (puede tardar hasta un minuto)' : ia.propuestas ? '🔄 Generar otras propuestas' : '✨ Generar propuestas') + '</button></div>';
    if (ia.propuestas) {
      const n = ia.sel.filter(Boolean).length;
      h += '<h3 style="margin-top:6px">📝 Propuestas: revísalas antes de guardar <span class="iacnt">la IA puede equivocarse: revisa cada respuesta</span></h3>' +
        ia.propuestas.map((p, i) => '<div class="iaprop' + (ia.sel[i] ? '' : ' off') + '"><label style="display:flex;gap:6px;align-items:center;font-size:13px"><input type="checkbox" data-isel="' + i + '"' + (ia.sel[i] ? ' checked' : '') + '> Guardar este ejercicio</label>' +
          '<label>Título</label><input data-ip="' + i + '" data-c="title" maxlength="80" value="' + esc(p.title) + '">' +
          '<label>' + (M ? 'Pregunta' : 'Contexto y preguntas') + '</label><textarea data-ip="' + i + '" data-c="text">' + esc(p.text) + '</textarea>' +
          '<label>' + (M ? 'Solución (paso a paso y ✅ Respuesta)' : 'Respuestas (una por pregunta, en el mismo orden)') + '</label><textarea data-ip="' + i + '" data-c="solution">' + esc(p.solution) + '</textarea></div>').join('') +
        '<div class="bkbtns"><button class="bkb go" id="iaSave"' + (n ? '' : ' disabled') + '>💾 Guardar ' + n + ' ejercicio' + (n === 1 ? '' : 's') + ' en el libro</button></div>' +
        (M ? '' : '<div class="iacnt">Formato: el contexto, luego «Preguntas:» y cada pregunta en su línea («1) …»). Las respuestas van separadas por una línea en blanco («1) …»).' + (ia.formato === 'alternativas' ? ' Con alternativas, la respuesta empieza con la letra correcta: «B) …».' : '') + '</div>');
    }
    h += '</div>';
    body.innerHTML = h;
    iaContador();
    $('iaX').onclick = () => { iaLeerCampos(); if (ia.propuestas && ia.sel.some(Boolean) && !confirm('Tienes propuestas sin guardar. ¿Volver al libro de todos modos?')) return; ia = null; setMsg(''); render(); };
    body.querySelectorAll('[data-modo]').forEach(b => { b.onclick = () => { iaLeerCampos(); ia.modo = b.dataset.modo; renderIA(); }; });
    if ($('iaMat')) $('iaMat').oninput = iaContador;
    body.querySelectorAll('[data-isel]').forEach(c => { c.onchange = () => { iaLeerCampos(); ia.sel[+c.dataset.isel] = c.checked; renderIA(); }; });
    if ($('iaFile')) $('iaFile').onchange = async () => {
      const file = $('iaFile').files[0]; if (!file) return;
      iaLeerCampos();
      if (file.size > 15 * 1024 * 1024) { setMsg('⚠️ El archivo es muy pesado (máximo 15 MB).'); return; }
      setMsg('📄 Leyendo «' + file.name + '»…');
      try {
        const d = await api('/api/libro/ia/extraer', { method: 'POST', headers: { 'Content-Type': 'application/octet-stream', 'x-filename': encodeURIComponent(file.name) }, body: file });
        ia.material = d.texto; ia.archivo = file.name;
        setMsg('✅ Leí ' + d.caracteres.toLocaleString('es-CL') + ' caracteres de «' + file.name + '».' + (d.caracteres > IA_MAX ? ' Es más de lo que lee la IA: deja solo la parte del tema que quieres.' : ''));
        renderIA();
      } catch (e) { setMsg('⚠️ ' + e.message); }
    };
    $('iaGen').onclick = async () => {
      iaLeerCampos();
      if (ia.modo === 'guia' && ia.material.trim().length < 40) { setMsg('⚠️ Sube una guía o pega un texto (al menos un párrafo).'); return; }
      if (ia.modo === 'pedido' && ia.pedido.trim().length < 8) { setMsg('⚠️ Escribe qué preguntas quieres que redacte la IA.'); return; }
      ia.cargando = true; setMsg('🤖 Generando propuestas…'); renderIA();
      try {
        const d = await api('/api/libro/ia/generar', jsonOpts('POST', { subject, material: ia.modo === 'guia' ? ia.material.slice(0, IA_MAX) : '', pedido: ia.pedido, tema: ia.tema, cantidad: ia.cantidad, preguntas: ia.preguntas, formato: ia.formato, author: ia.author }));
        if (!ia) return;
        ia.propuestas = d.propuestas; ia.sel = d.propuestas.map(() => true);
        setMsg('✨ La IA propuso ' + d.propuestas.length + ' ejercicio' + (d.propuestas.length === 1 ? '' : 's') + '. Revísalos y guarda los que te sirvan.');
      } catch (e) { setMsg('⚠️ ' + e.message); }
      if (ia) { ia.cargando = false; renderIA(); }
    };
    if ($('iaSave')) $('iaSave').onclick = async () => {
      iaLeerCampos();
      const lista = ia.propuestas.map((p, i) => ({ p, i })).filter(x => ia.sel[x.i]);
      if (lista.some(x => !x.p.title.trim() || !x.p.text.trim() || !x.p.solution.trim())) { setMsg('⚠️ Cada ejercicio necesita título, pregunta y respuesta.'); return; }
      $('iaSave').disabled = true; let ok = 0; const errores = [];
      for (const x of lista) {
        setMsg('💾 Guardando ' + (ok + 1) + ' de ' + lista.length + '…');
        try { await api('/api/libro', jsonOpts('POST', { subject, title: x.p.title, author: ia.author || x.p.author || '', text: x.p.text, solution: x.p.solution, video: '', qImages: [], sImages: [], extra: {} })); ok++; ia.sel[x.i] = false; }
        catch (e) { errores.push('«' + x.p.title + '»: ' + e.message); }
      }
      if (errores.length) { setMsg('⚠️ Guardé ' + ok + ' de ' + lista.length + '. ' + errores.join(' · ')); renderIA(); return; }
      ia = null; setMsg('✅ ' + ok + ' ejercicio' + (ok === 1 ? '' : 's') + ' guardado' + (ok === 1 ? '' : 's') + ' en el libro. El chatbot ya los usa.'); await load();
    };
  }

  // ---------- Convivencia IA: validar personajes y leer conversaciones (privado, solo profesores) ----------
  let cia = null;
  async function loadCia() {
    if (!data) { try { data = await api('/api/libro'); subjects = data.subjects; } catch (e) { data = { counts: {}, subjects }; } }
    try { cia = await api('/api/conv-ia/admin'); } catch (e) { setMsg('⚠️ ' + e.message); }
    render();
  }
  function renderCia() {
    const body = $('bkBody'); body.innerHTML = '';
    if (!cia) { body.innerHTML = '<div id="bkEmpty">Cargando…</div>'; return; }
    const fecha = t => new Date(t).toLocaleString('es-CL', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
    const quien = localStorage.getItem('ciaValidador') || 'Andrea';
    let h = '<div class="jchat"><h4>🤝 Conversaciones de empatía con IA <small>privado · solo profesores</small></h4>' +
      '<div style="color:#41546e;font-size:12px;line-height:1.5">Cada personaje es un compañero que lo está pasando mal; el estudiante conversa escribiendo y la IA responde como ese personaje. ' +
      '<b>Ningún personaje aparece para los estudiantes hasta que lo apruebes aquí.</b> Antes de aprobarlo, léelo y pruébalo en el juego (como profesor ves todos, marcados «PENDIENTE»).' +
      (cia.ia ? '' : '<br><b style="color:#c0392b">⚠️ El servidor no tiene llaves de la IA (Groq): las conversaciones no funcionarán.</b>') +
      (cia.persistente ? '' : '<br><b style="color:#b7950b">⚠️ Sin Supabase: las aprobaciones se pierden si el servidor se reinicia.</b>') + '</div>' +
      '<div class="jtools" style="margin-top:6px;color:#41546e"><label>Validado por: <input id="ciaPor" value="' + esc(quien) + '" maxlength="60" style="font:inherit;padding:5px;border:2px solid #333;border-radius:6px"></label><button class="bkb" id="ciaRef">🔄 Actualizar</button><button class="bkb go" id="ciaNew">➕ Nuevo personaje</button></div></div>';
    h += cia.escenarios.map(e => {
      const a = e.aprobacion;
      return '<div class="jchat" style="border-left:6px solid ' + (a ? '#1e8449' : '#b7950b') + '"><h4>' + esc(e.icono + ' ' + e.nombre + ' (' + e.curso + ') · ' + e.titulo) +
        ' <small>' + (e.original ? (e.editado ? '✏️ Editado · ' : '📄 Texto original · ') : '🆕 Personaje nuevo · ') + (a ? '✅ Aprobado por ' + esc(a.por) + ' · ' + fecha(a.t) : '⏳ Pendiente de validación') + '</small></h4>' +
        '<div style="color:#222;font-size:13px;line-height:1.5">' +
        '<b>Dónde aparece:</b> ' + esc(((cia.lugares || []).find(l => l.id === e.lugar) || {}).nombre || e.ubicacion.map) + '<br><b>Lo que lee el estudiante:</b> ' + esc(e.contexto) + ' <i>' + esc(e.mision) + '</i><br>' +
        '<b>Su situación:</b> ' + esc(e.situacion) + '<br><b>Cómo se siente:</b> ' + esc(e.siente) + '<br>' +
        '<b>Le ayuda:</b> ' + esc(e.ayuda) + '<br><b>No le ayuda:</b> ' + esc(e.noAyuda) + '<br><b>Primera frase:</b> «' + esc(e.saludo) + '»' + '<br><b>Empieza:</b> ' + esc(e.inicio || '') +
        '<details style="margin-top:4px"><summary style="cursor:pointer;font-weight:bold">📜 Ver las instrucciones completas que recibe la IA</summary><pre style="white-space:pre-wrap;font-size:11px;background:#f4f6fa;padding:8px;border-radius:6px">' + esc(e.instrucciones) + '</pre></details></div>' +
        '<div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap"><button class="bkb ' + (a ? 'rm' : 'go') + '" data-ap="' + esc(e.id) + '" data-v="' + (a ? '0' : '1') + '">' + (a ? '⛔ Quitar aprobación' : '✅ Aprobar para estudiantes') + '</button>' +
        '<button class="bkb" data-ed="' + esc(e.id) + '">✏️ Editar</button>' +
        (e.original && e.editado ? '<button class="bkb" data-rs="' + esc(e.id) + '">↩️ Restaurar original</button>' : '') +
        (!e.original ? '<button class="bkb rm" data-del="' + esc(e.id) + '">🗑 Borrar</button>' : '') + '</div></div>';
    }).join('');
    const cs = cia.conversaciones || [];
    h += '<div class="jchat"><h4>💬 Conversaciones de los estudiantes <small>' + cs.length + ' · las marcadas con ⚠️ primero</small></h4>' +
      (cs.length ? '<div class="jwrap"><table class="jtab"><thead><tr><th>Fecha</th><th>Estudiante</th><th>Personaje</th><th>Mensajes</th><th>Ánimo</th><th>Resultado</th><th></th></tr></thead><tbody>' +
        cs.map((c, i) => {
          const an = c.animo || [], ev = c.eval;
          return '<tr' + (c.alerta ? ' style="background:#fde2e2"' : '') + '><td>' + fecha(c.t) + '</td><td class="nm">' + (c.alerta ? '⚠️ ' : '') + esc(c.estudiante) + '</td><td>' + esc(c.personaje) + '</td><td>' + c.turnos.filter(t => t.q === 'E').length + '</td>' +
            '<td>' + (an[0] || '-') + ' → ' + (an[an.length - 1] || '-') + '</td><td>' + (ev ? (ev.logrado ? '💚 Logrado' : '🟡 En proceso') + (ev.juzgo ? ' · juzgó' : '') : (c.fin ? '—' : 'sin terminar')) + '</td>' +
            '<td><button class="bkb" data-ci="' + i + '">🔍 Leer</button></td></tr>';
        }).join('') + '</tbody></table></div>' : '<div style="color:#41546e;font-size:12px">Todavía no hay conversaciones.</div>') +
      '<div style="color:#41546e;font-size:11px;margin-top:5px">⚠️ = el estudiante escribió algo que podría ser un riesgo real (hacerse daño, que le pegan, abuso…). El juego le recomendó hablar con un adulto; conviene que el equipo de convivencia lo converse con él o ella.</div></div>';
    body.innerHTML = h;
    $('ciaRef').onclick = loadCia;
    $('ciaNew').onclick = () => ciaForm(null);
    body.querySelectorAll('[data-ed]').forEach(b => { b.onclick = () => ciaForm(cia.escenarios.find(x => x.id === b.dataset.ed)); });
    body.querySelectorAll('[data-rs]').forEach(b => { b.onclick = () => ciaAccion('/api/conv-ia/restaurar', b.dataset.rs, '¿Volver al texto original de este personaje? Se perderán tus cambios y quedará pendiente de aprobación.', '↩️ Restaurado el texto original (pendiente de aprobación).'); });
    body.querySelectorAll('[data-del]').forEach(b => { b.onclick = () => ciaAccion('/api/conv-ia/borrar', b.dataset.del, '¿Borrar este personaje? Desaparecerá del juego.', '🗑 Personaje borrado.'); });
    $('ciaPor').onchange = () => { try { localStorage.setItem('ciaValidador', $('ciaPor').value.trim()); } catch (e) {} };
    body.querySelectorAll('[data-ap]').forEach(b => {
      b.onclick = async () => {
        const si = b.dataset.v === '1';
        if (si && !confirm('¿Aprobar este personaje? Desde ahora lo verán los estudiantes en el juego.')) return;
        b.disabled = true;
        try {
          await api('/api/conv-ia/aprobar', jsonOpts('POST', { escenario: b.dataset.ap, aprobado: si, por: $('ciaPor').value.trim() }));
          setMsg(si ? '✅ Aprobado: ya aparece para los estudiantes.' : '⛔ Aprobación quitada: ya no aparece para los estudiantes.');
          try { if (window.CONV_IA) CONV_IA.cargar(); } catch (e) {}
          loadCia();
        } catch (e) { setMsg('⚠️ ' + e.message); b.disabled = false; }
      };
    });
    body.querySelectorAll('[data-ci]').forEach(b => { b.onclick = () => ciaLeer(cs[+b.dataset.ci]); });
  }
  // Formulario para editar o crear un personaje (las reglas de seguridad no se editan)
  const CIA_CAMPOS = [
    ['nombre', 'Nombre', 'input'], ['curso', 'Curso', 'input'], ['icono', 'Emoji', 'input'], ['titulo', 'Título corto (ej: Fuera del grupo)', 'input'],
    ['contexto', 'Lo que lee el estudiante antes de hablar', 'area'], ['mision', 'Misión del estudiante', 'area'],
    ['saludo', 'Primera frase del personaje', 'area'], ['situacion', 'Su situación (lo que le pasó)', 'area'],
    ['siente', 'Cómo se siente', 'area'], ['ayuda', 'Lo que le ayuda', 'area'], ['noAyuda', 'Lo que NO le ayuda', 'area'],
    ['inicio', 'Cómo empieza la conversación (ej: bastante cerrado, tímida pero amable)', 'input']
  ];
  function ciaForm(e) {
    const max = (cia && cia.campos) || {};
    const box = document.createElement('div'); box.id = 'jcvx';
    box.innerHTML = '<div class="bx"><h4>' + (e ? '✏️ Editar a ' + esc(e.nombre) : '➕ Nuevo personaje') + '<button class="bkb" id="ciaFx">✖ Cancelar</button></h4>' +
      '<div style="background:#fff8e1;border:2px solid #f1c40f;border-radius:6px;padding:6px 8px;font-size:12px;line-height:1.45;margin-bottom:8px">' +
      '🔒 Las <b>reglas de seguridad</b> no se editan y se aplican siempre: el personaje nunca habla de autolesiones, violencia, sexo, drogas ni temas de adultos, no insulta, no propone venganza, no sale del personaje y responde corto. El filtro de groserías y el aviso de riesgo real también siguen activos.<br>' +
      '⏳ Al guardar, el personaje queda <b>pendiente</b> y deja de verse para los estudiantes hasta que lo vuelvas a aprobar.' +
      (e && e.original ? '<br>↩️ Siempre puedes volver al texto original con «Restaurar original».' : '') + '</div>' +
      CIA_CAMPOS.map(([k, lab, tipo]) => '<label style="display:block;font-weight:bold;font-size:12px;margin-top:6px">' + lab + '</label>' +
        (tipo === 'area'
          ? '<textarea data-k="' + k + '" maxlength="' + (max[k] || 400) + '" rows="' + ((max[k] || 0) > 300 ? 3 : 2) + '" style="width:100%;font:inherit;font-size:13px;padding:6px;border:2px solid #333;border-radius:6px">' + esc(e ? e[k] || '' : '') + '</textarea>'
          : '<input data-k="' + k + '" maxlength="' + (max[k] || 60) + '" value="' + esc(e ? e[k] || '' : (k === 'curso' ? '1°M' : '')) + '" style="width:100%;font:inherit;font-size:13px;padding:6px;border:2px solid #333;border-radius:6px">')).join('') +
      '<label style="display:block;font-weight:bold;font-size:12px;margin-top:6px">Dónde aparece en el colegio</label><select id="ciaLug" style="width:100%;font:inherit;font-size:13px;padding:6px;border:2px solid #333;border-radius:6px">' +
      (cia.lugares || []).map(l => '<option value="' + esc(l.id) + '"' + (e && e.lugar === l.id ? ' selected' : '') + '>' + esc(l.nombre) + '</option>').join('') + '</select>' +
      '<div style="margin-top:10px;display:flex;gap:8px"><button class="bkb go" id="ciaFs">💾 Guardar</button></div></div>';
    $('bk').appendChild(box);
    $('ciaFx').onclick = () => box.remove();
    $('ciaFs').onclick = async () => {
      const datos = { lugar: $('ciaLug').value };
      box.querySelectorAll('[data-k]').forEach(i => { datos[i.dataset.k] = i.value.trim(); });
      $('ciaFs').disabled = true;
      try {
        await api('/api/conv-ia/personaje', jsonOpts('POST', { id: e ? e.id : undefined, datos, por: ($('ciaPor') && $('ciaPor').value.trim()) || '' }));
        box.remove(); setMsg('💾 Guardado. Queda pendiente: pruébalo en el juego y apruébalo cuando esté listo.');
        try { if (window.CONV_IA) CONV_IA.cargar(); } catch (x) {}
        loadCia();
      } catch (err) { setMsg('⚠️ ' + err.message); alert('⚠️ ' + err.message); $('ciaFs').disabled = false; }
    };
  }
  async function ciaAccion(url, id, pregunta, ok) {
    if (!confirm(pregunta)) return;
    try { await api(url, jsonOpts('POST', { id })); setMsg(ok); try { if (window.CONV_IA) CONV_IA.cargar(); } catch (x) {} loadCia(); }
    catch (err) { setMsg('⚠️ ' + err.message); }
  }
  function ciaLeer(c) {
    const ev = c.eval;
    const box = document.createElement('div'); box.id = 'jcvx';
    box.innerHTML = '<div class="bx"><h4>' + (c.alerta ? '⚠️ ' : '💬 ') + esc(c.estudiante) + ' con ' + esc(c.personaje) + '<button class="bkb" id="jcvC">✖ Cerrar</button></h4>' +
      (c.alerta ? '<div style="background:#fde2e2;border:2px solid #c0392b;border-radius:6px;padding:6px;margin-bottom:6px"><b>⚠️ Revisar:</b> el estudiante escribió algo que podría indicar un riesgo real.</div>' : '') +
      c.turnos.map(t => '<div style="margin:5px 0;padding:6px 8px;border-radius:8px;' + (t.q === 'E' ? 'background:#dbe9ff;margin-left:20%' : t.q === 'S' ? 'background:#fff3cd;border:1px solid #f1c40f' : 'background:#f2f2f2;margin-right:20%') + '"><small><b>' +
        (t.q === 'E' ? esc(c.estudiante) : t.q === 'S' ? 'Aviso del juego' : esc(c.personaje)) + '</b></small><br>' + esc(t.t) + '</div>').join('') +
      (ev ? '<div style="margin-top:8px;padding:8px;border-radius:6px;background:#eafaf1"><b>' + (ev.logrado ? '💚 Logrado' : '🟡 En proceso') + '</b> · ánimo final ' + ev.animoFinal + '/5<br>' +
        [['escucho', 'escuchó'], ['pregunto', 'preguntó'], ['valido', 'validó emociones'], ['acompano', 'ofreció compañía'], ['adulto', 'sugirió un adulto'], ['juzgo', '⚠️ juzgó o minimizó']].filter(([k]) => ev[k]).map(([, t]) => t).join(' · ') +
        '<br><i>' + esc(ev.comentario) + '</i></div>' : '') + '</div>';
    $('bk').appendChild(box);
    box.onclick = e => { if (e.target === box) box.remove(); };
    $('jcvC').onclick = () => box.remove();
  }

  // ---------- Jugadores (ingresos, tiempo, nivel y anotaciones positivas) ----------
  function stopJug() { if (jugTimer) { clearInterval(jugTimer); jugTimer = null; } }
  async function loadJug() {
    // las pestañas necesitan los conteos de cada asignatura
    if (!data) { try { data = await api('/api/libro'); subjects = data.subjects; } catch (e) { data = { counts: {}, subjects }; } }
    try {
      jug = await api('/api/jugadores/reporte');
      render();
      if (!jugTimer) jugTimer = setInterval(async () => {
        if (!open || subject !== JUG) { stopJug(); return; }
        try { jug = await api('/api/jugadores/reporte'); renderJugRows(); } catch (e) {}
      }, 15000);
    } catch (e) { render(); setMsg('⚠️ ' + e.message); }
  }
  function fmtTime(sec) {
    sec = Math.round(sec || 0);
    if (sec < 60) return sec + ' s';
    const m = Math.floor(sec / 60);
    if (m < 60) return m + ' min';
    const h = Math.floor(m / 60), mm = m % 60;
    return h + ' h' + (mm ? ' ' + mm + ' min' : '');
  }
  // chatbots que se miden (mismo orden y color en el panel, la barra de cada estudiante y el CSV)
  const CHATBOTS = [
    { k: 'mate', name: 'Matemática', ic: '🔢', col: '#e74c3c' },
    { k: 'lenguaje', name: 'Lenguaje', ic: '📖', col: '#8e44ad' },
    { k: 'artes', name: 'Artes', ic: '🎨', col: '#e84393' },
    { k: 'edfisica', name: 'Ed. Física', ic: '🏃', col: '#f39c12' },
    { k: 'ingles', name: 'Inglés', ic: '🗣️', col: '#3498db' },
    { k: 'ciencias', name: 'Ciencias', ic: '🔬', col: '#27ae60' },
    { k: 'fisica', name: 'Física', ic: '🌎', col: '#2c7fb8' }
  ];
  // salas especiales del mapa que también se miden
  const ZONAS = [{ k: 'audiovisual', name: 'Sala Audiovisual', ic: '🎬', col: '#e84393' }];
  const zonaSec = (r, k) => (r.zona && r.zona[k]) || 0;
  function zonaPanel() {
    const tot = (jug && jug.zonaTotals) || {}, us = (jug && jug.zonaUsers) || {};
    return '<h4>🎬 Tiempo en la Sala Audiovisual <small>podcasts y videos · se mide desde esta actualización</small></h4><div class="jcg">' +
      ZONAS.map(c => {
        const s = tot[c.k] || 0, n = us[c.k] || 0;
        return '<div class="jci"><div class="ic" style="background:' + c.col + '22">' + c.ic + '</div><div class="nm2">' + c.name + '</div><div class="tm">' + (s ? fmtTime(s) : '—') + '</div>' +
          '<div class="us" style="grid-column:2 / span 2">' + (n ? n + ' estudiante' + (n === 1 ? '' : 's') + ' · ' + fmtTime(Math.round(s / n)) + ' c/u en promedio' : 'nadie todavía') +
          (() => { const rs = (jug && jug.rows) || [], pc = rs.reduce((t, r) => t + ((r.est && r.est.av && r.est.av.podcast) || 0), 0), vd = rs.reduce((t, r) => t + ((r.est && r.est.av && r.est.av.video) || 0), 0); return ' · 🎧 ' + pc + ' podcast' + (pc === 1 ? '' : 's') + ' y 📺 ' + vd + ' video' + (vd === 1 ? '' : 's') + ' vistos'; })() + '</div></div>';
      }).join('') + '</div>';
  }
  const chatSec = r => CHATBOTS.reduce((t, c) => t + ((r.chat && r.chat[c.k]) || 0), 0);
  const fmtShort = sec => { sec = Math.round(sec || 0); if (sec < 60) return sec + 's'; const m = Math.floor(sec / 60); return m < 60 ? m + 'm' : Math.floor(m / 60) + 'h' + (m % 60 ? ' ' + (m % 60) + 'm' : ''); };
  // panel de arriba: tiempo de todo el curso en cada chatbot
  function chatPanel() {
    const tot = (jug && jug.chatTotals) || {}, us = (jug && jug.chatUsers) || {};
    const all = CHATBOTS.reduce((t, c) => t + (tot[c.k] || 0), 0);
    const max = Math.max(1, ...CHATBOTS.map(c => tot[c.k] || 0));
    return '<h4>💬 Chatbots: tiempo, buenas y malas <small>' + (all ? fmtTime(all) + ' en total · ' + Math.round(100 * all / Math.max(1, jug.totalSeconds)) + '% del tiempo de juego' : 'aún sin registros: se mide desde esta actualización') + '</small></h4><div class="jcg">' +
      CHATBOTS.map(c => {
        const s = tot[c.k] || 0, n = us[c.k] || 0;
        return '<div class="jci"><div class="ic" style="background:' + c.col + '22">' + c.ic + '</div><div class="nm2">' + c.name + '</div><div class="tm">' + (s ? fmtTime(s) : '—') + '</div>' +
          '<div class="tr"><i style="width:' + (s ? Math.max(2, 100 * s / max) : 0) + '%;background:' + c.col + '"></i></div>' +
          '<div class="us">' + (n ? n + ' estudiante' + (n === 1 ? '' : 's') + ' · ' + fmtTime(Math.round(s / n)) + ' c/u en promedio' : 'nadie todavía') + '</div>' +
          (() => { const rs = (jug && jug.rows) || [], g = q => rs.reduce((t, r) => t + ((r.est && r.est.mat[c.k] && r.est.mat[c.k][q]) || 0), 0), b = g('b'), m = g('m'), p = pctOf(g('bReg'), m);
            return '<div class="jxbm">' + (p == null ? (b ? '<span class="jxok">✅ ' + b + ' buenas</span> <span class="jnone">· malas desde la actualización</span>' : '<span class="jnone">sin respuestas registradas</span>') : '<span class="jxok">✅ ' + b + ' buenas</span> · <span class="jxbad">❌ ' + m + ' malas</span> · <b>' + p + ' %</b><div class="jxbar" style="height:6px;margin-top:2px"><i style="width:' + p + '%;background:#27ae60"></i><i style="width:' + (100 - p) + '%;background:#e74c3c"></i></div>') + '</div>'; })() + '</div>';
      }).join('') + '</div>';
  }
  // celda de cada estudiante: barra de colores + detalle por asignatura
  function chatCell(r) {
    const total = chatSec(r);
    if (!total) return '<span class="jnone">—</span>';
    const parts = CHATBOTS.filter(c => (r.chat[c.k] || 0) > 0).sort((a, b) => r.chat[b.k] - r.chat[a.k]);
    const tip = parts.map(c => c.name + ': ' + fmtTime(r.chat[c.k])).join(' · ');
    return '<div class="jsbw" title="' + esc(tip) + '"><div class="jsb">' + parts.map(c => '<i style="width:' + (100 * r.chat[c.k] / total) + '%;background:' + c.col + '"></i>').join('') + '</div>' +
      '<div class="tot">' + fmtTime(total) + '</div><div class="det">' + parts.map(c => '<span><b style="background:' + c.col + '"></b>' + c.ic + ' ' + fmtShort(r.chat[c.k]) + '</span>').join('') + '</div></div>';
  }
  const fmtWhen = t => t ? new Date(t).toLocaleString('es-CL', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—';
  function sortedJug() {
    const rows = (jug && jug.rows ? jug.rows : []).slice();
    const by = {
      recent: (a, b) => b.lastAt - a.lastAt,
      name: (a, b) => a.name.localeCompare(b.name, 'es'),
      time: (a, b) => b.seconds - a.seconds,
      chats: (a, b) => chatSec(b) - chatSec(a),
      av: (a, b) => zonaSec(b, 'audiovisual') - zonaSec(a, 'audiovisual'),
      visits: (a, b) => b.ingresos - a.ingresos,
      level: (a, b) => b.level - a.level || b.score - a.score,
      pos: (a, b) => b.positives - a.positives,
      conv: (a, b) => (cv(b).pct === null ? -1 : cv(b).pct) - (cv(a).pct === null ? -1 : cv(a).pct) || cv(b).total - cv(a).total,
      apoyo: (a, b) => { const o = { apoyo: 0, proceso: 1, logra: 2, pocos: 3 }; return o[cv(a).logro] - o[cv(b).logro] || cv(b).mal - cv(a).mal; }
    };
    return rows.sort(by[jugSort] || by.recent);
  }
  // ---------- Convivencia: decisiones de cada estudiante (privado, solo profesores) ----------
  const LOGRO = { logra: '✅ Logra el objetivo', proceso: '🟡 En proceso', apoyo: '🔴 Necesita apoyo', pocos: '⚪ Pocos datos' };
  const VALOR = { bien: '💚 Positiva', regular: '🟡 Neutra', mal: '🔴 Negativa' };
  const cv = r => r.convivencia || { total: 0, bien: 0, regular: 0, mal: 0, pct: null, logro: 'pocos', reparaciones: 0, sala: { actos: 0 }, ultimas: [] };
  function convCell(r, i) {
    const c = cv(r);
    if (!c.total && !c.sala.actos) return '<span class="jnone">—</span>';
    return '<div class="jcv"><span class="bd ' + c.logro + '">' + LOGRO[c.logro] + (c.pct !== null ? ' · ' + c.pct + '%' : '') + '</span>' +
      '<span class="ct">💚 ' + c.bien + ' · 🟡 ' + c.regular + ' · 🔴 ' + c.mal + (c.reparaciones ? ' · 💌 ' + c.reparaciones : '') + '</span>' +
      (c.porReparar ? '<span class="ct">🩹 Reparó ' + (c.reparadas || 0) + ' de ' + c.porReparar + '</span>' : '') +
      (c.sala.actos ? '<span class="ct">🏫 Sala: ' + c.sala.actos + ' actos bien resueltos</span>' : '') +
      (c.total ? '<button data-cv="' + i + '">🔍 Ver decisiones</button>' : '') + '</div>';
  }
  function convPanel(rows) {
    const con = rows.filter(r => cv(r).total > 0);
    const tot = con.reduce((t, r) => t + cv(r).total, 0), bien = con.reduce((t, r) => t + cv(r).bien, 0), mal = con.reduce((t, r) => t + cv(r).mal, 0);
    const grupo = k => con.filter(r => cv(r).logro === k).sort((a, b) => (cv(b).pct || 0) - (cv(a).pct || 0));
    const lista = (k, vacio) => { const g = grupo(k); return '<div class="' + k + '"><b class="t">' + LOGRO[k] + ' (' + g.length + ')</b>' + (g.length ? g.map(r => esc(r.name) + ' <small>(' + cv(r).pct + '%)</small>').join(' · ') : '<i>' + vacio + '</i>') + '</div>'; };
    return '<h4>🤝 Convivencia: decisiones en las situaciones del colegio <small>privado · solo profesores</small></h4>' +
      '<div style="color:#41546e;font-size:12px">' + (tot ? tot + ' decisiones de ' + con.length + ' estudiantes · ' + Math.round(100 * bien / tot) + '% positivas · ' + mal + ' negativas' : 'Todavía no hay decisiones registradas.') + '</div>' +
      '<div class="grp">' + lista('logra', 'nadie todavía') + lista('proceso', 'nadie') + lista('apoyo', 'nadie 🙌') + '</div>' +
      '<div style="color:#41546e;font-size:11px;margin-top:5px">✅ 75 % o más de decisiones positivas · 🟡 entre 40 % y 74 % · 🔴 menos de 40 % · se necesitan al menos 3 decisiones. Positiva = intervino o avisó a un adulto · Neutra = ignoró · Negativa = se sumó al daño · 🩹 = reparó después (pidió disculpas, ayudó a reparar el daño o reflexionó).</div>';
  }
  function convDetalle(r) {
    const c = cv(r), fecha = t => new Date(t).toLocaleString('es-CL', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
    const box = document.createElement('div'); box.id = 'jcvx';
    box.innerHTML = '<div class="bx"><h4>🤝 ' + esc(r.name) + ' · ' + LOGRO[c.logro] + (c.pct !== null ? ' (' + c.pct + '%)' : '') + '<button class="bkb" id="jcvC">✖ Cerrar</button></h4>' +
      '<div>💚 ' + c.bien + ' positivas · 🟡 ' + c.regular + ' neutras · 🔴 ' + c.mal + ' negativas' + (c.porReparar ? ' · 🩹 reparó ' + (c.reparadas || 0) + ' de ' + c.porReparar + ' decisiones que no ayudaron' : '') + (c.reparaciones ? ' · 💌 ' + c.reparaciones + ' mensajes de cuidado en el árbol' : '') + (c.sala.actos ? ' · 🏫 ' + c.sala.actos + ' actos resueltos en la sala de convivencia' : '') + '</div>' +
      '<table><thead><tr><th>Fecha</th><th>Situación</th><th>Qué hizo</th><th>Decisión</th><th>Reparación</th></tr></thead><tbody>' +
      c.ultimas.map(u => '<tr><td>' + fecha(u.t) + '</td><td>' + esc(u.sit) + '</td><td><b>' + esc(u.accion) + '</b><br><small>' + esc(u.texto) + '</small></td><td class="v-' + u.valor + '">' + VALOR[u.valor] + '</td><td>' + (u.reparo ? '🩹 ' + esc(u.reparo) : (u.valor === 'bien' ? '' : '<span style="color:#999">—</span>')) + '</td></tr>').join('') +
      '</tbody></table><div style="font-size:11px;color:#555;margin-top:6px">Se muestran las últimas 30 decisiones. Esta información es privada: el estudiante y sus compañeros no la ven.</div></div>';
    $('bk').appendChild(box);
    box.onclick = e => { if (e.target === box) box.remove(); };
    $('jcvC').onclick = () => box.remove();
  }
  // =====================================================================================================
  //  📊 PANEL DETALLADO (estadisticas.js): Vista del curso · Ficha del estudiante · Preguntas
  // =====================================================================================================
  let jugVista = 'curso', fichaCode = '', ficha = null, preg = null, pregCurso = null, pregCursoAt = 0, pregMat = '', pregAbierta = -1, fichaMat = '';
  const MATS_JX = [['mate', 'Matemática', '📐'], ['lenguaje', 'Lenguaje', '📖'], ['ciencias', 'Ciencias', '🔬'], ['fisica', 'Física', '🌎'], ['ingles', 'Inglés', '🗣️'], ['artes', 'Artes', '🎨'], ['edfisica', 'Ed. Física', '🏃']];
  const MAT_NOMBRE = Object.fromEntries(MATS_JX.map(m => [m[0], m[1]])), MAT_IC = Object.fromEntries(MATS_JX.map(m => [m[0], m[2]]));
  // cada lugar del mapa pertenece a un sector del colegio
  // Un sector por lugar del colegio (cada mapa del juego). El 🌭 Kiosko no es un mapa: el juego cuenta «kiosko» mientras está abierto.
  const SECTORES_JX = [
    ['📐 Aula de Matemática', ['sala']], ['📖 Aula de Lenguaje', ['lenguaje']], ['🔬 Laboratorio de Ciencias', ['ciencias']], ['🌎 Aula de Física', ['fisica']],
    ['🌋 Sala de Sismos', ['sismos']], ['🗣️ Aula de Inglés', ['ingles']], ['🎨 Taller de Artes', ['artes']], ['🏃 Gimnasio', ['edfisica']],
    ['💻 Sala de Computación', ['computacion']], ['🎬 Sala Audiovisual', ['podcast']],
    ['🏫 Hall', ['pasillo']], ['🚶 Pasillo del primer piso', ['piso2']], ['🚶 Pasillo del tercer piso', ['piso3']], ['🚪 Pasillo de talleres', ['pasillo_talleres']],
    ['🎞️ Pasillo de Medios', ['medios']], ['🖥️ Pasillo de computación', ['pasillo_compu']],
    ['🏫 Sala de curso', ['sala_1m', 'sala_2m', 'sala_3m', 'sala_5b']], ['🚻 Baños', ['banos']],
    ['📚 Biblioteca', ['biblioteca']], ['📝 Sala de estudio', ['sala_estudio']],
    ['⚽ Patio', ['patio']], ['🌭 Kiosko', ['kiosko']], ['⛪ Capilla', ['capilla']],
    ['🏥 Enfermería', ['enfermeria']], ['🌿 Psicología (bienestar)', ['psicologia']], ['🧩 Psicopedagogía', ['psicopedagogia']], ['🤝 Convivencia escolar', ['convivencia']],
    ['🏛️ Centro de Estudiantes', ['centro']], ['🥼 Sala de profesores', ['profes']],
    ['🌳 Jardín', ['jardin']], ['🌾 Campo', ['campo']], ['🌿 Laberinto', ['laberinto']], ['🌉 Puente del río', ['puente']], ['🏕️ Camping', ['camping']], ['🧘 Rincón de calma', ['meditacion']],
    ['🏟️ Pista de carreras', ['pista']], ['🛰️ Base espacial', ['nave_exterior', 'nave_acceso']],
    ['🚀 Nave espacial', ['nave', 'nave_pasillo', 'nave_com', 'nave_seg', 'nave_nav', 'nave_ele', 'nave_esc', 'nave_oxi', 'nave_mot', 'nave_rea']],
    ['👗 Tienda de Diseño', ['tienda_disenos']], ['🏦 Taller de Economía', ['taller_economia']],
    ['🛎️ Recepción', ['recepcion']], ['🌳 Antejardín', ['antejardin']], ['🚗 La calle', ['calle']], ['🏘️ Villa Los Aromos', ['poblacion']]
  ];
  const COLS_SEC = ['#e8daef', '#d6eaf8', '#d5f5e3', '#fdebd0', '#fcf3cf', '#fadbd8', '#d4efdf', '#ebdef0', '#eaecee', '#e8f8f5', '#fdedec', '#e9f7ef'];
  const NOMBRE_LUGAR = (() => { const o = {}; SECTORES_JX.forEach(([n, ks]) => ks.forEach(k => { o[k] = n; })); return o; })();   // (un mapa que no está aquí usa nombreMapa)
  // nombre de un lugar que no está en la lista (un mapa nuevo): se toma de la ayuda del propio mapa, o de su nombre interno
  function nombreMapa(k) {
    try { const h = typeof MAPS !== 'undefined' && MAPS[k] && String(MAPS[k].hint || '').split('·')[0].trim(); if (h) return /^\p{Extended_Pictographic}/u.test(h) ? h : '📍 ' + h; } catch (e) {}
    return '📍 ' + k.replace(/_/g, ' ').replace(/^./, c => c.toUpperCase());
  }
  function sectoresDe(mapas) {
    const out = SECTORES_JX.map(([n, ks]) => ({ n, s: ks.reduce((t, k) => t + (Number(mapas && mapas[k]) || 0), 0) }));
    const conocidos = new Set(SECTORES_JX.flatMap(x => x[1]));
    Object.keys(mapas || {}).filter(k => !conocidos.has(k)).forEach(k => { const n = nombreMapa(k), e = out.find(x => x.n === n); if (e) e.s += Number(mapas[k]) || 0; else out.push({ n, s: Number(mapas[k]) || 0 }); });
    return out.filter(x => x.s > 0).sort((a, b) => b.s - a.s);
  }
  const pctOf = (b, m) => b + m ? Math.round(100 * b / (b + m)) : null;
  const colorPct = p => p == null ? '#eceff3' : p >= 80 ? '#82e0aa' : p >= 60 ? '#d4efdf' : p >= 45 ? '#fcf3cf' : p >= 30 ? '#f9d5a7' : '#f5b7b1';
  const colBarra = p => p >= 70 ? '#27ae60' : p >= 55 ? '#f1c40f' : '#e67e22';
  const dondeTxt = d => !d ? '' : d.indexOf('chat:') === 0 ? 'chatbot de ' + (MAT_NOMBRE[d.slice(5)] || d.slice(5)) : (NOMBRE_LUGAR[d] || nombreMapa(d)).replace(/^\S+\s/, '');
  const fmtC = cr => { cr = Math.max(0, Math.round(cr || 0)); const d = Math.floor(cr / 100), c = cr % 100; return d && c ? d + ' 💎 ' + c + ' 🔹' : d ? d + ' 💎' : c + ' 🔹'; };
  const hace = t => { if (!t) return '—'; const d = Math.floor((Date.now() - t) / 86400000); return d <= 0 ? 'hoy ' + new Date(t).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' }) : d === 1 ? 'ayer' : 'hace ' + d + ' días'; };
  function jxTabs() {
    return '<div class="jxtabs">' + [['curso', '🏫 Vista del curso'], ['ficha', '🧑‍🎓 Ficha del estudiante'], ['preg', '❓ Preguntas']]
      .map(([k, n]) => '<button data-jx="' + k + '" class="' + (jugVista === k ? 'on' : '') + '">' + n + '</button>').join('') +
      '<button id="jxCsv" style="background:#1e8449;border-color:#0b5d2e;color:#fff" title="Descarga en un solo archivo CSV (se abre en Excel) los datos de todos los jugadores, con su ficha completa">⬇️ Descargar CSV</button></div>';
  }
  function jxTabsOn() {
    document.querySelectorAll('[data-jx]').forEach(b => { b.onclick = () => { jugVista = b.dataset.jx; renderJug(); }; });
    if ($('jxCsv')) $('jxCsv').onclick = descargarCSV;
  }
  // ---------- ⬇️ Descargar CSV: todos los jugadores del libro de clases, con su ficha completa ----------
  // Una fila por estudiante: datos generales, tiempos (total, por chatbot y por sector del colegio), buenas, malas, pistas y % por
  // asignatura, temas, preguntas falladas y dominadas, evolución semanal, misiones, convivencia, medio ambiente, Sala Audiovisual,
  // economía y últimas actividades. Usa las mismas rutas que el panel (reporte + la ficha de cada estudiante).
  // Formato pensado para Excel en español: separador «;», coma decimal y UTF-8 con BOM (para que salgan bien los tildes y emojis).
  let csvOcupado = false;
  async function descargarCSV() {
    if (csvOcupado) return; csvOcupado = true;
    const btn = $('jxCsv'), txtBtn = btn ? btn.textContent : '';
    const estado = t => { if ($('jxCsv')) $('jxCsv').textContent = t; setMsg(t); };
    try {
      estado('⏳ Cargando la lista de jugadores…');
      const rep = await api('/api/jugadores/reporte'); jug = rep;
      const rows = (rep.rows || []).slice().sort((a, b) => String(a.name).localeCompare(String(b.name), 'es'));
      if (!rows.length) { setMsg('No hay jugadores para descargar todavía.'); return; }
      const fichas = new Array(rows.length); let hechas = 0, sig = 0;
      const trabajador = async () => {
        while (sig < rows.length) {
          const i = sig++, r = rows[i];
          try { fichas[i] = r.code ? await api('/api/jugadores/ficha?code=' + encodeURIComponent(r.code)) : null; } catch (e) { fichas[i] = { error: e.message }; }
          hechas++; estado('⏳ Fichas ' + hechas + ' de ' + rows.length + '…');
        }
      };
      await Promise.all([1, 2, 3, 4].map(trabajador));
      // ---- formato de cada celda ----
      const num = n => n == null || n === '' || isNaN(n) ? '' : String(Math.round(Number(n) * 100) / 100).replace('.', ',');
      const min = s => s ? num(Math.round(Number(s) / 6) / 10) : '0';            // segundos → minutos con 1 decimal
      const fecha = t => t ? new Date(t).toLocaleString('es-CL', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
      const dia = t => t ? new Date(t).toLocaleDateString('es-CL', { day: '2-digit', month: '2-digit' }) : '';
      const dia1 = cr => num((Math.max(0, Math.round(cr || 0))) / 100);           // créditos → diamantes (100 🔹 = 1 💎)
      const lista = a => (a || []).join(' | ');
      const nomMat = k => MAT_NOMBRE[k] || k;
      // ---- columnas que dependen de los datos (asignaturas y sectores que existen) ----
      const chats = [], sectores = [];
      rows.forEach((r, i) => {
        const f = fichas[i] && !fichas[i].error ? fichas[i] : {};
        Object.keys(f.chat || r.chat || {}).forEach(k => { if (!chats.includes(k)) chats.push(k); });
        sectoresDe(f.mapas || r.mapas || {}).forEach(x => { if (!sectores.includes(x.n)) sectores.push(x.n); });
      });
      const mats = MATS_JX.map(m => m[0]);
      rows.forEach((r, i) => { const f = fichas[i] || {}, R = f.resumen || r.est; Object.keys((R && R.mat) || {}).forEach(k => { if (!mats.includes(k)) mats.push(k); }); });
      const sinEmoji = n => n.replace(/^\S+\s/, '');
      const cab = ['Nombre', 'Código', 'Nivel', 'Nombre del nivel', 'Puntaje', 'Anotaciones positivas', 'Diamantes de premio', 'En línea ahora', 'Dónde está ahora',
        'Primer ingreso', 'Último ingreso', 'Ingresos', 'Tiempo total de juego (min)', 'Tiempo en chatbots (min)']
        .concat(chats.map(k => 'Tiempo chatbot ' + nomMat(k) + ' (min)'), ['Tiempo Sala Audiovisual (min)'])
        .concat(...mats.map(k => [nomMat(k) + ' · buenas', nomMat(k) + ' · buenas registradas', nomMat(k) + ' · malas', nomMat(k) + ' · pistas', nomMat(k) + ' · % de logro', nomMat(k) + ' · cambio última semana (puntos)']))
        .concat(['Total buenas', 'Total malas', 'Total pistas', '% de logro total', 'Tendencia semanal', 'Preguntas respondidas',
          'Temas por asignatura (del más descendido al mejor)', 'Preguntas que más le cuestan', 'Preguntas dominadas', 'Evolución por semana',
          'Misiones y juegos (veces en total)', 'Detalle de misiones y juegos',
          'Convivencia · decisiones', 'Convivencia · positivas', 'Convivencia · regulares', 'Convivencia · negativas', 'Convivencia · % positivas', 'Convivencia · logro',
          'Convivencia · reparadas', 'Convivencia · por reparar', 'Convivencia · actos en la sala', 'Convivencia · últimas decisiones',
          'Reciclaje · correctos', 'Reciclaje · incorrectos', 'Reciclaje · % correctos', 'Reciclaje · residuo más confundido', 'Misión de reciclaje (veces)',
          'Podcasts escuchados', 'Videos vistos',
          'Billetera (💎)', 'Ahorro (💎)', 'Tipo de interés', 'Ganado en intereses (💎)', 'Cofres abiertos', 'Diseños vendidos', 'Ganado en ventas (💎)', 'Diseños comprados', 'Diseños en venta', 'Arrienda depto', 'Tipo de depto', 'Arrienda desde', 'Semanas pagadas', 'Estado del arriendo', 'Cuota semanal (💎)', 'Propiedades compradas', 'Muebles comprados', 'Muebles diseñados a la venta', 'Muebles vendidos'])
        .concat(sectores.map(n => 'Tiempo en ' + sinEmoji(n) + ' (min)'), ['Últimas actividades', 'Avisos']);
      const filas = rows.map((r, i) => {
        const F = fichas[i] && !fichas[i].error ? fichas[i] : null, f = F || {}, P = f.player || r;
        const R = f.resumen || r.est || { mat: {} }, chat = f.chat || r.chat || {}, zona = f.zona || r.zona || {};
        const c = f.convivencia || r.convivencia || cv(r), a = f.ambiente || {}, e = f.economia || {}, av = f.av || (R && R.av) || {};
        const secs = {}; sectoresDe(f.mapas || r.mapas || {}).forEach(x => { secs[x.n] = x.s; });
        const chatTot = Object.values(chat).reduce((t, s) => t + (Number(s) || 0), 0);
        const misiones = f.misiones || [];
        const fila = [P.name || r.name, P.code || r.code, P.level || r.level, P.levelName || r.levelName, P.score != null ? P.score : r.score, P.positives != null ? P.positives : r.positives,
          P.diamonds != null ? P.diamonds : r.diamonds, (f.online != null ? f.online : r.online) ? 'Sí' : 'No', (f.donde || r.donde) ? dondeTxt(f.donde || r.donde) : '',
          fecha(f.firstAt || r.firstAt), fecha(f.lastAt || r.lastAt), f.ingresos != null ? f.ingresos : r.ingresos, min(f.seconds != null ? f.seconds : r.seconds), min(chatTot)]
          .concat(chats.map(k => min(chat[k])), [min(zona.audiovisual)])
          .concat(...mats.map(k => { const x = R.mat && R.mat[k]; return x ? [x.b, x.bReg, x.m, x.p, num(x.pct), num(x.delta)] : ['', '', '', '', '', '']; }))
          .concat([R.b != null ? R.b : '', R.m != null ? R.m : '', R.p != null ? R.p : '', num(R.pct), R.tend > 0 ? 'Sube' : R.tend < 0 ? 'Baja' : 'Estable', f.preguntasRespondidas != null ? f.preguntasRespondidas : '',
            lista(Object.keys(f.temas || R.temas || {}).map(k => nomMat(k) + ': ' + (f.temas || R.temas)[k].map(t => t.tema + ' ' + t.pct + ' % (' + t.b + ' buenas, ' + t.m + ' malas)').join('; '))),
            lista((f.falladas || []).map(q => nomMat(q.mat) + ': «' + q.txt.replace(/\s+/g, ' ').slice(0, 160) + '» · ' + q.b + ' buenas, ' + q.m + ' malas' + (q.mal && q.mal.length ? ' · respondió: ' + q.mal.join(', ') : ''))),
            lista((f.dominadas || []).map(q => nomMat(q.mat) + ': «' + q.txt.replace(/\s+/g, ' ').slice(0, 120) + '»')),
            lista(Object.keys(f.series || {}).map(k => nomMat(k) + ': ' + f.series[k].map(w => w.w + ' ' + (w.pct == null ? '—' : w.pct + ' %') + ' (' + w.b + '/' + (w.b + w.m) + ')').join('; '))),
            misiones.length ? misiones.reduce((t, m) => t + (m.veces || 0), 0) : (R.misiones || ''),
            lista(misiones.map(m => m.nombre + (m.lugar ? ' (' + m.lugar + ')' : '') + ' ×' + m.veces + (m.mejor != null ? ' · mejor: ' + m.mejor : ''))),
            c.total || 0, c.bien || 0, c.regular || 0, c.mal || 0, num(c.pct), (LOGRO[c.logro] || '').replace(/^\S+\s/, ''),
            c.reparadas || 0, c.porReparar || 0, (c.sala && c.sala.actos) || 0,
            lista((c.ultimas || []).map(x => dia(x.t) + ' ' + x.sit + ' → ' + x.accion + ' (' + x.valor + ')' + (x.reparo ? ' · reparó: ' + x.reparo : ''))),
            a.ok || 0, a.mal || 0, num(pctOf(a.ok || 0, a.mal || 0)), a.confundido ? a.confundido.item + ' (' + a.confundido.veces + ' veces)' : '', a.misionReciclaje || 0,
            av.podcast || 0, av.video || 0,
            F && f.economia ? dia1(e.billetera) : '', F && f.economia ? dia1(e.ahorro) : '', e.interes || '', F && f.economia ? dia1(e.ganadoInteres) : '', e.cofres != null ? e.cofres : '',
            e.ventas != null ? e.ventas : '', F && f.economia ? dia1(e.ganadoVentas) : '', e.comprados != null ? e.comprados : '', e.enVenta != null ? e.enVenta : ''],(() => { const vv = f.vivienda, ar = vv && vv.arriendo; if (!vv) return ['', '', '', '', '', '', '', '', '', '']; return [ar ? ar.num : 'No', ar ? ar.tipo : '', ar ? fecha(ar.desde) : '', ar ? ar.semanas : '', ar ? (ar.moroso ? 'Cuota vencida' : 'Al día') : '', ar ? dia1(ar.cuota) : '', (vv.propiedades || []).length, vv.totalMuebles || 0, (vv.carpinteria || {}).aprobados || 0, (vv.carpinteria || {}).ventas || 0]; })())
          .concat(sectores.map(n => min(secs[n])), [lista((f.actividad || []).map(x => fecha(x.t) + ' ' + x.txt)),
            fichas[i] && fichas[i].error ? 'No se pudo cargar la ficha: ' + fichas[i].error : lista(f.avisos)]);
        return fila;
      });
      const celda = v => { const s = v == null ? '' : String(v); return /[";\n\r]/.test(s) || (/^[=+\-@]/.test(s) && !/^-?\d[\d,]*$/.test(s)) ? '"' + s.replace(/"/g, '""').replace(/^([=+\-@])/, "'$1") + '"' : s; };
      const csv = '\ufeff' + [cab].concat(filas).map(f => f.map(celda).join(';')).join('\r\n');
      const hoy = new Date(), nombre = 'jugadores_libro_de_clases_' + hoy.getFullYear() + '-' + String(hoy.getMonth() + 1).padStart(2, '0') + '-' + String(hoy.getDate()).padStart(2, '0') + '.csv';
      const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
      const link = document.createElement('a'); link.href = url; link.download = nombre; document.body.appendChild(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      const fallas = fichas.filter(x => x && x.error).length;
      setMsg('⬇️ Listo: ' + rows.length + ' jugadores en «' + nombre + '»' + (fallas ? ' (' + fallas + ' sin ficha completa: ver la columna «Avisos»)' : '') + '.');
    } catch (err) { setMsg('⚠️ No pude armar el CSV: ' + err.message); }
    finally { csvOcupado = false; if ($('jxCsv')) $('jxCsv').textContent = txtBtn || '⬇️ Descargar CSV'; }
  }
  function irFicha(code) { fichaCode = code; ficha = null; jugVista = 'ficha'; renderJug(); }
  // ---------- Vista del curso: alertas, logro por asignatura, mapa de calor, tiempo por sector ----------
  async function cargarPregCurso() {                                // para la alerta de la pregunta más difícil (cada 2 min como máximo)
    if (Date.now() - pregCursoAt < 120000) return; pregCursoAt = Date.now();
    try { pregCurso = await api('/api/jugadores/preguntas'); if ($('jAlert')) $('jAlert').innerHTML = alertasPanel(sortedJug()); } catch (e) {}
  }
  function alertasPanel(rows) {
    const al = [], now = Date.now();
    rows.forEach(r => { const dias = Math.floor((now - (r.lastAt || 0)) / 86400000); if (dias >= 7 && (r.ingresos >= 2 || (r.est && r.est.b + r.est.m > 0))) al.push(['r', '<b>' + esc(r.name) + '</b> lleva ' + dias + ' días sin entrar al juego.']); });
    MATS_JX.forEach(([k, n]) => {
      const bajos = rows.filter(r => { const x = r.est && r.est.mat[k]; return x && x.pct != null && (x.bReg || 0) + x.m >= 5 && x.pct < 45; });
      if (bajos.length) al.push(['r', '<b>' + bajos.length + ' estudiante' + (bajos.length === 1 ? '' : 's') + '</b> con menos de 45 % en ' + n + ': ' + bajos.slice(0, 5).map(r => esc(r.name) + ' (' + r.est.mat[k].pct + ' %)').join(', ') + (bajos.length > 5 ? '…' : '') + '.']);
    });
    MATS_JX.forEach(([k, n]) => { const d = temasCurso(rows, k).find(x => x.b + x.m >= 10 && x.pct < 50); if (d) al.push(['a', 'En ' + n + ', el tema más descendido del curso es <b>' + esc(d.tema) + '</b> (' + d.pct + ' % de respuestas correctas). Puede necesitar una clase de refuerzo.']); });
    rows.forEach(r => { const c = cv(r); if (c.logro === 'apoyo' || c.mal >= 3) al.push(['a', '<b>' + esc(r.name) + '</b>: ' + c.mal + ' decisiones de convivencia negativas' + (c.reparadas ? ' (reparó ' + c.reparadas + ')' : '') + '. Conviene conversar.']); });
    const dificil = pregCurso && pregCurso.preguntas && pregCurso.preguntas.find(q => q.est >= 3 && q.pctPrimero <= 40);
    if (dificil) al.push(['a', 'La pregunta <b>«' + esc(dificil.txt.slice(0, 70)) + (dificil.txt.length > 70 ? '…' : '') + '»</b> solo la responde bien el ' + dificil.pctPrimero + ' % al primer intento' + (dificil.malComun ? '. Respuesta equivocada más común: «' + esc(dificil.malComun.txt) + '».' : '.')]);
    rows.forEach(r => { if (!r.est) return; MATS_JX.forEach(([k, n]) => { const d = r.est.mat[k] && r.est.mat[k].delta; if (d >= 15) al.push(['v', '<b>' + esc(r.name) + '</b> subió ' + d + ' puntos en ' + n + ' esta semana. ¡Vale una anotación positiva! 🌟']); }); });
    const orden = { r: 0, a: 1, v: 2 };
    const lista = al.sort((x, y) => orden[x[0]] - orden[y[0]]).slice(0, 7);
    return '<h4>🚨 Alertas para el profesor <small>se calculan solas con los datos del juego</small></h4>' +
      (lista.length ? lista.map(([c, t]) => '<div class="jxal ' + c + '">' + (c === 'r' ? '🔴' : c === 'a' ? '🟡' : '🟢') + ' <div>' + t + '</div></div>').join('') : '<div class="jxal v">🟢 <div>Sin alertas por ahora. ¡Todo en orden!</div></div>');
  }
  function logroPanel(rows) {
    const tot = MATS_JX.map(([k, n, ic]) => { const g = c => rows.reduce((t, r) => t + ((r.est && r.est.mat[k] && r.est.mat[k][c]) || 0), 0), b = g('bReg'), m = g('m'); return { k, n, ic, b, m, total: g('b'), p: pctOf(b, m) }; });
    const maxTot = Math.max(1, ...tot.map(t => t.total));
    return '<h4>📊 Logro del curso por asignatura <small>% de respuestas correctas en los chatbots</small></h4>' +
      tot.map(t => '<div class="jxrow"><b>' + t.ic + ' ' + t.n + '</b><div class="jxbar">' + (t.p == null ? (t.total ? '<i style="width:' + Math.max(3, 100 * t.total / maxTot) + '%;background:#5dade2"></i>' : '') : '<i style="width:' + t.p + '%;background:' + colBarra(t.p) + '"></i>') + '</div><span>' + (t.p == null ? (t.total ? '<span class="jnone">✅ ' + t.total + ' buenas</span>' : '<span class="jnone">sin respuestas</span>') : t.p + ' % <small>(' + (t.b + t.m) + ')</small>') + '</span></div>').join('') +
      '<div class="jxmut" style="margin-top:4px">🟩🟨🟧 % de logro (buenas y malas registradas desde la actualización del panel) · 🟦 mientras no haya malas registradas: cantidad de buenas, comparada entre asignaturas.</div>';
  }
  function heatPanel(rows) {
    const rs = rows.slice().sort((a, b) => a.name.localeCompare(b.name, 'es'));
    return '<h4>🗺️ Mapa de calor: cada estudiante en cada asignatura <small>verde = domina · rojo = necesita apoyo · ✅ n = buenas de antes (aún sin malas registradas) · — = no ha respondido</small></h4><div style="overflow-x:auto"><table class="jtab jxheat"><thead><tr><th>Estudiante</th>' +
      MATS_JX.map(m => '<th style="text-align:center">' + m[2] + ' ' + m[1] + '</th>').join('') + '<th>Total</th><th>Tendencia</th><th>Último ingreso</th><th></th></tr></thead><tbody>' +
      rs.map(r => '<tr><td class="nm"><span class="' + (r.online ? 'jon' : 'joff') + '"></span>' + esc(r.name) + '</td>' +
        MATS_JX.map(([k]) => { const x = r.est && r.est.mat[k], p = x ? x.pct : null; return '<td><div class="jxhm" style="background:' + (p == null && x && x.b ? '#d6eaf8' : colorPct(p)) + '" title="' + (x ? '✅ ' + x.b + ' buenas en total · ❌ ' + x.m + ' malas · 💡 ' + x.p + ' pistas (desde la actualización)' + (() => { const d = temaDebil(r.est.temas && r.est.temas[k]); return d ? ' · 📚 tema más descendido: ' + esc(d.tema) + ' (' + d.pct + ' %)' : ''; })() : '') + '">' + (p != null ? p + ' %' : x && x.b ? '<span style="color:#1b4f72;font-weight:normal">✅ ' + x.b + '</span>' : '—') + '</div></td>'; }).join('') +
        '<td><b>' + (r.est && r.est.pct != null ? r.est.pct + ' %' : '—') + '</b></td><td style="text-align:center;font-weight:bold;color:' + (r.est && r.est.tend > 0 ? '#1e8449' : r.est && r.est.tend < 0 ? '#c0392b' : '#7f8c8d') + '">' + (r.est && r.est.tend > 0 ? '↗' : r.est && r.est.tend < 0 ? '↘' : '→') + '</td>' +
        '<td>' + hace(r.lastAt) + '</td><td><button class="bkb jxver" data-ficha="' + esc(r.code || '') + '">🔍 Ver ficha</button></td></tr>').join('') + '</tbody></table></div>';
  }
  function sectoresPanel(rows) {
    const mapas = {}; rows.forEach(r => Object.keys(r.mapas || {}).forEach(k => { mapas[k] = (mapas[k] || 0) + Number(r.mapas[k] || 0); }));
    const sec = sectoresDe(mapas), max = sec.length ? sec[0].s : 1;
    return '<h4>🗺️ Tiempo del curso en cada sector del colegio <small>suma de todos los estudiantes · se mide desde esta actualización</small></h4>' +
      (sec.length ? '<div class="jxmapa">' + sec.map((x, i) => '<div class="jxzona" style="background:linear-gradient(90deg,' + COLS_SEC[i % COLS_SEC.length] + ' ' + Math.max(4, 100 * x.s / max) + '%,#fff 0)">' + x.n + '<small>' + fmtTime(x.s) + '</small></div>').join('') + '</div>'
        : '<div class="jnone">Todavía no hay registros: se empieza a medir desde esta actualización.</div>');
  }
  // ---------- Ficha del estudiante ----------
  async function cargarFicha() {
    if (!fichaCode) return;
    try { ficha = await api('/api/jugadores/ficha?code=' + encodeURIComponent(fichaCode)); } catch (e) { ficha = { error: e.message }; }
    if (jugVista === 'ficha') renderJug();
  }
  // 📚 tema de un ejercicio según su título (lo mismo que hace el servidor en estadisticas.js)
  const sinTildesJX = t => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  const GENERICOS_JX = new Set(['', 'matematica', 'matematicas', 'mate', 'lenguaje', 'ciencias', 'ciencia', 'fisica', 'ingles', 'english', 'artes', 'arte', 'educacion fisica', 'ed fisica', 'historia', 'tecnologia', 'ejercicio', 'ejercicios', 'pregunta', 'preguntas', 'trivia', 'guia', 'actividad', 'desafio', 'reto']);
  function temaDe(titulo) {
    const partes = String(titulo || '').split(/\s+[·•|]\s+/).map(x => x.trim()).filter(Boolean);
    const limpiar = x => String(x || '').replace(/^[^\p{L}\p{N}]+/u, '').replace(/[:;(].*$/, '').replace(/\s*(?:[nN][°º.]\s*|#\s*)?\d+\s*$/, '').trim();
    let t = limpiar(partes[0]);
    if (GENERICOS_JX.has(sinTildesJX(t)) && partes[1]) t = limpiar(partes[1]);
    if (!t || /^\d+$/.test(t)) return '';
    t = t.length > 40 ? t.slice(0, 39) + '…' : t;
    return t.charAt(0).toUpperCase() + t.slice(1);
  }
  const claveTemaJX = t => sinTildesJX(t).replace(/(es|s)\b/g, '') || t;
  // tema más descendido de una lista (ya viene ordenada del más bajo al más alto): con al menos 3 respuestas
  const temaDebil = l => (l || []).find(x => x.b + x.m >= 3 && x.pct != null && x.pct < 70) || null;
  function temasFicha(f) {
    const T = f.temas || {}, mats = MATS_JX.filter(m => T[m[0]] && T[m[0]].length);
    return '<div class="jchat"><h4>📚 Temas: dónde está más descendido <small>el tema sale del título del ejercicio en el libro de clases (lo que va antes del número)</small></h4>' +
      (mats.length ? '<div class="jxg2" style="gap:8px">' + mats.map(([k, n, ic]) => {
        const l = T[k], deb = temaDebil(l), fu = l.filter(x => x.b + x.m >= 3 && x.pct >= 80 && (!deb || x.tema !== deb.tema))
          .sort((a, b) => b.pct - a.pct || (b.b + b.m) - (a.b + a.m) || (a.p || 0) - (b.p || 0))[0];   // mejor %; si empatan: más respuestas y luego menos pistas
        return '<div style="border:1px solid #d5e0f0;border-radius:8px;padding:7px 9px"><b>' + ic + ' ' + n + '</b>' +
          l.map(x => '<div class="jxtema' + (deb && x.tema === deb.tema ? ' debil' : fu && x.tema === fu.tema ? ' fuerte' : '') + '"><span><b>' + esc(x.tema) + '</b>' + (deb && x.tema === deb.tema ? '<span class="jxtm">⚠️ más descendido</span>' : fu && x.tema === fu.tema ? '<span class="jxtm" style="background:#d4efdf;border-color:#52be80;color:#1e6b3a">💪 domina</span>' : '') + '</span>' +
            '<div class="jxbar"><i style="width:' + (x.pct || 0) + '%;background:' + colBarra(x.pct) + '"></i></div><b>' + (x.pct == null ? '—' : x.pct + ' %') + '</b><span class="jxmut">✅ ' + x.b + ' ❌ ' + x.m + (x.p ? ' 💡' + x.p : '') + '</span></div>').join('') +
          (l.every(x => x.b + x.m < 3) ? '<div class="jxmut">Con menos de 3 respuestas por tema todavía no se marca el más descendido.</div>' : '') + '</div>';
      }).join('') + '</div>' : '<div class="jnone">Todavía no hay respuestas registradas por tema. Aparecen apenas responda en los chatbots.</div>') + '</div>';
  }
  // tema de cada asignatura para todo el curso (junta lo de todos los estudiantes)
  let temaMat = '';
  function temasCurso(rows, k) {
    const agg = {};
    rows.forEach(r => ((r.est && r.est.temas && r.est.temas[k]) || []).forEach(x => {
      const c = claveTemaJX(x.tema), a = agg[c] = agg[c] || { tema: x.tema, b: 0, m: 0, est: [] };
      a.b += x.b; a.m += x.m; a.est.push({ name: r.name, code: r.code, b: x.b, m: x.m, pct: x.pct });
    }));
    return Object.values(agg).map(a => Object.assign(a, { pct: pctOf(a.b, a.m) })).sort((x, y) => (x.pct == null ? 101 : x.pct) - (y.pct == null ? 101 : y.pct));
  }
  function temasPanel(rows) {
    const conDatos = MATS_JX.filter(([k]) => rows.some(r => r.est && r.est.temas && r.est.temas[k] && r.est.temas[k].length));
    if (!conDatos.length) return '<h4>📚 Temas del curso: dónde está más descendido <small>el tema sale del título de cada ejercicio</small></h4><div class="jnone">Todavía no hay respuestas por tema. Aparecen apenas los estudiantes respondan en los chatbots.</div>';
    if (!conDatos.some(m => m[0] === temaMat)) temaMat = conDatos[0][0];
    const l = temasCurso(rows, temaMat), deb = l.find(x => x.b + x.m >= 5 && x.pct < 70);
    return '<h4>📚 Temas del curso: dónde está más descendido <small>el tema sale del título de cada ejercicio · de más bajo a más alto</small></h4>' +
      '<div class="jtools" style="margin:0 0 6px"><label style="color:#1b2631">Asignatura: <select id="jxTm">' + conDatos.map(m => '<option value="' + m[0] + '"' + (m[0] === temaMat ? ' selected' : '') + '>' + m[2] + ' ' + m[1] + '</option>').join('') + '</select></label></div>' +
      l.map(x => {
        const bajos = x.est.filter(e => e.b + e.m >= 3 && e.pct != null && e.pct < 50).sort((a, b) => a.pct - b.pct);
        return '<div class="jxtema' + (deb && x === deb ? ' debil' : '') + '" style="grid-template-columns:minmax(120px,200px) 1fr 52px minmax(160px,2fr)"><span><b>' + esc(x.tema) + '</b>' + (deb && x === deb ? '<span class="jxtm">⚠️ más descendido</span>' : '') + '<br><small class="jxmut">' + x.est.length + ' est. · ✅ ' + x.b + ' ❌ ' + x.m + '</small></span>' +
          '<div class="jxbar"><i style="width:' + (x.pct || 0) + '%;background:' + colBarra(x.pct) + '"></i></div><b>' + (x.pct == null ? '—' : x.pct + ' %') + '</b>' +
          '<span style="font-size:11.5px">' + (bajos.length ? '🔴 Bajo 50 %: ' + bajos.slice(0, 6).map(e => '<a href="#" class="jxtmf" data-ficha="' + esc(e.code || '') + '">' + esc(e.name) + '</a> (' + e.pct + ' %)').join(', ') + (bajos.length > 6 ? '…' : '') : '<span class="jxmut">nadie bajo 50 %</span>') + '</span></div>';
      }).join('') +
      '<div class="jxmut" style="margin-top:4px">Se cuenta desde la actualización del panel. Para que se agrupe bien, nombra los ejercicios del mismo tema igual: «Sectores 1 · …», «Sectores 2 · …».</div>';
  }
  function sugerencia(f) {
    const r = f.resumen; if (!r || !((r.bReg || 0) + r.m)) return 'Todavía no hay suficientes respuestas para sugerir algo. Invita a ' + esc(f.player.name) + ' a practicar en los chatbots.';
    const mats = Object.keys(r.mat).filter(k => (r.mat[k].bReg || 0) + r.mat[k].m >= 4 && r.mat[k].pct != null).map(k => Object.assign({ k }, r.mat[k]));
    const peor = mats.slice().sort((a, b) => a.pct - b.pct)[0], mejor = mats.slice().sort((a, b) => b.pct - a.pct)[0];
    const partes = [];
    const debiles = MATS_JX.map(([k, n]) => { const d = temaDebil((f.temas || {})[k]); return d ? Object.assign({ n }, d) : null; }).filter(Boolean).sort((a, b) => a.pct - b.pct);
    if (debiles.length) partes.push('📚 Tema más descendido: <b>' + esc(debiles[0].tema) + '</b> en ' + debiles[0].n + ' (' + debiles[0].pct + ' %). Conviene reforzarlo con él o ella.');
    if (peor && peor.pct < 60) {
      const q = f.falladas.find(x => x.mat === peor.k);
      partes.push('Le cuesta <b>' + MAT_NOMBRE[peor.k] + '</b> (' + peor.pct + ' %)' + (q ? ': repasen juntos «' + esc(q.txt.slice(0, 80)) + (q.txt.length > 80 ? '…' : '') + '»' : '') + '.');
      if (peor.p >= (peor.bReg || 0) && peor.p > 2) partes.push('Usa muchas pistas en esa asignatura: un ejercicio guiado le ayudaría a ganar confianza.');
    }
    if (mejor && mejor.pct >= 70 && (!peor || mejor.k !== peor.k)) partes.push('🌟 Para reconocer: le va muy bien en <b>' + MAT_NOMBRE[mejor.k] + '</b> (' + mejor.pct + ' %).');
    const c = f.convivencia; if (c && c.total) partes.push(c.logro === 'logra' ? '🤝 En convivencia toma buenas decisiones.' : c.logro === 'apoyo' ? '🤝 En convivencia necesita apoyo: conversa con él o ella sobre sus decisiones.' : '');
    const a = f.ambiente; if (a && a.ok + a.mal >= 5) partes.push(a.ok / (a.ok + a.mal) >= 0.8 ? '♻️ Recicla muy bien.' : '♻️ Se equivoca al reciclar' + (a.confundido ? ' (sobre todo con ' + esc(a.confundido.item) + ')' : '') + ': vale la pena repasar los contenedores.');
    return partes.filter(Boolean).join(' ') || 'Va avanzando de forma pareja. ¡Sigue motivándolo/a!';
  }
  function graficoSemanas(serie) {
    if (!serie || serie.length < 1) return '<div class="jnone">Aún no hay semanas registradas en esta asignatura.</div>';
    const W = 520, H = 80, n = serie.length, x = i => n === 1 ? W / 2 : 14 + i * (W - 28) / (n - 1), y = p => H - 12 - (p || 0) * (H - 28) / 100;
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" height="' + H + '"><line x1="0" x2="' + W + '" y1="' + y(50) + '" y2="' + y(50) + '" stroke="#c0392b" stroke-dasharray="4 4"/><text x="4" y="' + (y(50) - 3) + '" font-size="9" fill="#c0392b">50 %</text>' +
      '<polyline fill="none" stroke="#2e86de" stroke-width="3" points="' + serie.map((s, i) => x(i) + ',' + y(s.pct)).join(' ') + '"/>' +
      serie.map((s, i) => '<circle cx="' + x(i) + '" cy="' + y(s.pct) + '" r="4" fill="#2e86de"/><text x="' + x(i) + '" y="' + (y(s.pct) - 8) + '" font-size="10" text-anchor="middle">' + s.pct + '%</text><text x="' + x(i) + '" y="' + (H - 1) + '" font-size="8" text-anchor="middle" fill="#5d6d7e">' + s.w.slice(5) + '</text>').join('') + '</svg>';
  }
  // Dibuja al estudiante con las mismas funciones del juego: por un momento «me» pasa a ser el estudiante (su ropa del
  // kiosko, su color de piel y los diseños de la Tienda que tiene puestos, que llegan en la ficha) y se dibuja en el canvas.
  function dibujarPersonaje(cv, f) {
    if (!cv || typeof drawPerson !== 'function' || typeof skinOf !== 'function' || !f || !f.player) return false;
    try {
      if (window.TIENDA_DISENOS && TIENDA_DISENOS.GRIDS) (f.disenosVestidos || []).forEach(d => { TIENDA_DISENOS.GRIDS[d.id] = { tipo: d.tipo || 'traje', grid: d.grid, piezas: d.piezas, vistas: d.vistas }; });
      const yo = me, lienzo = ctx, g = cv.getContext('2d');
      me = Object.assign({}, f.player, { skinsEquipped: f.player.skinsEquipped || {}, piel: f.player.piel || 'clara' });
      ctx = g;
      try { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.imageSmoothingEnabled = false; g.scale(2, 2); drawPerson(8, 14, '#e74c3c', '#3b2412', 'down', false, skinOf()); }
      finally { ctx = lienzo; me = yo; g.setTransform(1, 0, 0, 1, 0, 0); }
      return true;
    } catch (e) { console.error('personaje:', e); return false; }
  }
  function renderFicha(body) {
    const rows = (jug && jug.rows) || [];
    const opciones = rows.slice().sort((a, b) => a.name.localeCompare(b.name, 'es')).map(r => '<option value="' + esc(r.code) + '"' + (r.code === fichaCode ? ' selected' : '') + '>' + esc(r.name) + '</option>').join('');
    let html = jxTabs() + '<div class="jtools"><label>🧑‍🎓 Estudiante: <select id="jxSel"><option value="">— elige un estudiante —</option>' + opciones + '</select></label>' + (fichaCode ? '<button class="bkb" id="jxRef">🔄 Actualizar</button><button class="bkb" id="jxPrint">🖨️ Imprimir ficha</button>' : '') + '</div>';
    if (!fichaCode) { body.innerHTML = html + '<div class="jchat"><div class="jnone">Elige un estudiante (o pulsa «🔍 Ver ficha» en la Vista del curso) para ver su ficha completa.</div></div>'; return finFicha(); }
    if (!ficha) { body.innerHTML = html + '<div class="jchat">Cargando la ficha… 📊</div>'; cargarFicha(); return finFicha(); }
    if (ficha.error) { body.innerHTML = html + '<div class="jchat">⚠️ ' + esc(ficha.error) + '</div>'; return finFicha(); }
    const f = ficha, P = f.player, R = f.resumen || { mat: {}, b: 0, m: 0, p: 0 }, row = rows.find(r => r.code === fichaCode) || {};
    const misVeces = f.misiones.reduce((t, m) => t + m.veces, 0), chatTot = Object.values(f.chat || {}).reduce((t, s) => t + s, 0);
    if (!fichaMat || !f.series[fichaMat]) fichaMat = Object.keys(f.series).sort((a, b) => (R.mat[b] ? R.mat[b].b + R.mat[b].m : 0) - (R.mat[a] ? R.mat[a].b + R.mat[a].m : 0))[0] || '';
    html += '<div id="jxFicha"><div class="jchat"><div class="jxhead">' +
      '<canvas class="jxav" id="jxAv" width="96" height="104" title="Su personaje, tal como lo tiene puesto"></canvas>' +
      '<div style="flex:1;min-width:220px"><div class="jxname">' + esc(P.name) + ' ' + (f.online ? '<span class="jxpill v">🟢 en línea' + (f.donde ? ' · ' + esc(dondeTxt(f.donde)) : '') + '</span>' : '<span class="jxpill g">⚪ último ingreso: ' + hace(f.lastAt) + '</span>') + '</div>' +
      '<div class="jxmut">🔑 Código ' + esc(P.code || fichaCode) + ' · ' + esc(P.levelIcon || '⭐') + ' Nv.' + P.level + ' ' + esc(P.levelName || '') + ' (' + P.score + ' pts)</div>' +
      '<div class="jxmut">Primer ingreso: ' + (f.firstAt ? new Date(f.firstAt).toLocaleDateString('es-CL', { day: 'numeric', month: 'long' }) : '—') + ' · ' + (f.ingresos || 0) + ' ingresos · último: ' + fmtWhen(f.lastAt) + '</div></div>' +
      '<div class="jxbtns"><button class="bkb go" data-dar="pos">📝 +1 positiva</button><button class="bkb pr" data-dar="dia">💎 +1 diamante</button></div></div>' +
      '<div class="jxkpis"><div><b>' + fmtTime(f.seconds) + '</b><small>tiempo de juego</small></div><div><b>' + (R.pct == null ? '—' : R.pct + ' %') + '</b><small>respuestas correctas</small></div><div><b>' + (R.b || 0) + '</b><small>respuestas buenas en total</small></div>' +
      '<div><b>' + f.misiones.length + '</b><small>misiones (' + misVeces + ' veces)</small></div><div><b>' + (P.positives || 0) + ' 📝</b><small>anotaciones positivas</small></div><div><b>' + (f.economia ? fmtC(f.economia.billetera) : (P.diamonds || 0) + ' 💎') + '</b><small>' + (f.economia ? fmtC(f.economia.ahorro) + ' ahorrados' : 'diamantes') + '</small></div></div></div>';
    // chatbots: tiempo, buenas, malas, pistas
    html += '<div class="jchat"><h4>💬 Chatbots: tiempo, buenas y malas · 🎬 Sala Audiovisual <small>' + fmtTime(chatTot) + ' en chatbots' + (f.seconds ? ' (' + Math.round(100 * chatTot / Math.max(1, f.seconds)) + ' % de su juego)' : '') + '</small></h4><div style="overflow-x:auto"><table class="jtab"><thead><tr><th>Chatbot</th><th>Tiempo</th><th>✅ Buenas <small>(en total)</small></th><th>❌ Malas</th><th>💡 Pistas</th><th style="min-width:170px">% de logro</th></tr></thead><tbody>' +
      CHATBOTS.map(c => { const x = R.mat[c.k] || { b: 0, bReg: 0, m: 0, p: 0 }, p = pctOf(x.bReg || 0, x.m), s = (f.chat || {})[c.k] || 0;
        return '<tr><td>' + c.ic + ' <b>' + c.name + '</b></td><td>' + (s ? fmtTime(s) : '—') + '</td><td class="jxok">' + (x.b || '—') + '</td><td class="jxbad">' + (x.m || '—') + '</td><td>' + (x.p || '—') + '</td><td>' +
          (p == null ? '<span class="jnone">' + (x.b ? 'aún sin malas registradas' : 'no ha respondido') + '</span>' : '<div class="jxrow" style="grid-template-columns:1fr 44px;margin:0"><div class="jxbar"><i style="width:' + p + '%;background:#27ae60"></i><i style="width:' + (100 - p) + '%;background:#e74c3c"></i></div><b>' + p + ' %</b></div>') + '</td></tr>'; }).join('') +
      '<tr><td colspan="6" class="jxmut" style="white-space:normal">✅ Las buenas incluyen las de antes (las mismas que cuenta el Centro de Estudiantes). Las malas, las pistas y el % se cuentan desde la actualización del panel.</td></tr>' +
      '<tr><td>🎬 <b>Sala Audiovisual</b></td><td>' + (((f.zona || {}).audiovisual) ? fmtTime(f.zona.audiovisual) : '—') + '</td><td colspan="4">🎧 <b>' + f.av.podcast + '</b> podcast' + (f.av.podcast === 1 ? '' : 's') + ' · 📺 <b>' + f.av.video + '</b> video' + (f.av.video === 1 ? '' : 's') + ' vistos</td></tr></tbody></table></div>' +
      (Object.keys(f.series).length ? '<div style="margin-top:10px;color:#1b2631;font-size:13px"><b>📈 Evolución por semana en</b> <select id="jxMat">' + Object.keys(f.series).map(k => '<option value="' + k + '"' + (k === fichaMat ? ' selected' : '') + '>' + (MAT_IC[k] || '') + ' ' + (MAT_NOMBRE[k] || k) + '</option>').join('') + '</select></div>' + graficoSemanas(f.series[fichaMat]) : '') + '</div>';
    html += temasFicha(f);
    // preguntas
    html += '<div class="jxg2"><div class="jchat"><h4>❌ Preguntas que más falla <small>para repasar con él o ella</small></h4>' +
      (f.falladas.length ? f.falladas.map(q => '<div class="jxq"><div class="t">' + (MAT_IC[q.mat] || '') + ' ' + esc(q.txt) + '</div>' + (q.mal.length ? 'Respondió: <span class="jxbad">«' + q.mal.map(esc).join('» · «') + '»</span>' : '') +
        (q.ok ? '<div>Correcta: <span class="jxok">' + esc(q.ok) + '</span></div>' : '') + '<div class="jxmut">❌ ' + q.m + ' · ✅ ' + q.b + (q.p ? ' · 💡 ' + q.p + ' pista' + (q.p === 1 ? '' : 's') : '') + '</div></div>').join('') : '<div class="jnone">Todavía no ha fallado preguntas (o aún no responde).</div>') + '</div>' +
      '<div class="jchat"><h4>✅ Las que domina <small>bien al primer intento</small></h4>' + (f.dominadas.length ? f.dominadas.map(q => '<span class="jxtag">' + (MAT_IC[q.mat] || '') + ' ' + esc(q.txt.slice(0, 60)) + (q.txt.length > 60 ? '…' : '') + ' (' + q.b + ')</span>').join('') : '<div class="jnone">Aún nada.</div>') +
      '<div class="jxreco" style="margin-top:10px"><b>🤖 Sugerencia para el profesor:</b> ' + sugerencia(f) + '</div></div></div>';
    // sectores y misiones
    const sec = sectoresDe(f.mapas), max = sec.length ? sec[0].s : 1;
    html += '<div class="jxg2"><div class="jchat"><h4>🗺️ Tiempo en cada sector del colegio <small>se mide desde esta actualización</small></h4>' +
      (sec.length ? '<div class="jxmapa">' + sec.map((x, i) => '<div class="jxzona" style="background:linear-gradient(90deg,' + COLS_SEC[i % COLS_SEC.length] + ' ' + Math.max(4, 100 * x.s / max) + '%,#fff 0)">' + x.n + '<small>' + fmtTime(x.s) + '</small></div>').join('') + '</div>' : '<div class="jnone">Todavía no hay registros.</div>') + '</div>' +
      '<div class="jchat"><h4>🎯 Misiones <small>veces · última vez</small></h4>' + (f.misiones.length ? '<table class="jtab"><thead><tr><th>Misión</th><th>Lugar</th><th>Veces</th><th>Última</th></tr></thead><tbody>' +
        f.misiones.map(m => '<tr><td style="white-space:normal">' + esc(m.nombre) + '</td><td>' + esc(m.lugar || '') + '</td><td><b>' + m.veces + '×</b></td><td>' + (m.ult ? hace(m.ult) : '—') + '</td></tr>').join('') + '</tbody></table>' : '<div class="jnone">Todavía no hace misiones.</div>') + '</div></div>';
    // valórico
    const c = f.convivencia || cv(row), a = f.ambiente, e = f.economia, barra = (n, t, col) => '<div class="jxbar" style="height:10px"><i style="width:' + (t ? 100 * n / t : 0) + '%;background:' + col + '"></i></div>';
    const cTot = (c.bien || 0) + (c.regular || 0) + (c.mal || 0);
    html += '<div class="jxg3"><div class="jchat"><h4>🤝 Convivencia escolar</h4>' + (cTot ? '<div class="jxrow" style="grid-template-columns:90px 1fr 30px"><b>Positivas</b>' + barra(c.bien, cTot, '#27ae60') + '<span>' + c.bien + '</span></div><div class="jxrow" style="grid-template-columns:90px 1fr 30px"><b>Neutras</b>' + barra(c.regular, cTot, '#f1c40f') + '<span>' + c.regular + '</span></div><div class="jxrow" style="grid-template-columns:90px 1fr 30px"><b>Negativas</b>' + barra(c.mal, cTot, '#e74c3c') + '<span>' + c.mal + '</span></div>' +
        '<div style="margin-top:6px">' + (c.porReparar ? '🩹 Reparó ' + (c.reparadas || 0) + ' de ' + c.porReparar + ' · ' : '') + '<span class="bd ' + c.logro + '">' + LOGRO[c.logro] + '</span></div>' + (row.code ? '<button class="bkb" id="jxConv" style="margin-top:6px">🔍 Ver decisiones</button>' : '') : '<div class="jnone">Todavía no hay decisiones registradas.</div>') + '</div>' +
      '<div class="jchat"><h4>🌱 Cuidado del medio ambiente</h4>' + (a.ok + a.mal ? '<div class="jxlin">♻️ Residuos clasificados: <b>' + (a.ok + a.mal) + '</b><br>✅ Correctos: <b>' + a.ok + ' (' + pctOf(a.ok, a.mal) + ' %)</b><br>' + (a.confundido ? '❌ Más confundido: <b>' + esc(a.confundido.item) + '</b> (' + a.confundido.veces + (a.confundido.veces === 1 ? ' vez' : ' veces') + ')<br>' : '') + '🌳 Misión de reciclaje: <b>' + a.misionReciclaje + (a.misionReciclaje === 1 ? ' vez' : ' veces') + '</b></div>' : '<div class="jnone">Todavía no recicla en el jardín.</div>') + '</div>' +
      '<div class="jchat"><h4>🏦 Economía personal</h4>' + (e ? '<div class="jxlin">👛 Billetera: <b>' + fmtC(e.billetera) + '</b><br>🏦 Ahorro: <b>' + fmtC(e.ahorro) + '</b> (interés ' + esc(e.interes || '') + ', ganó ' + fmtC(e.ganadoInteres) + ')<br>🎁 Cofres abiertos: <b>' + e.cofres + '</b><br>👗 Vendió: <b>' + e.ventas + '</b> (recibió ' + fmtC(e.ganadoVentas) + ' después del IVA)<br>🛍️ Compró: <b>' + e.comprados + '</b> diseños</div>' : '<div class="jnone">Sin datos.</div>') + '</div></div>';
    // 🏠 vivienda: arriendo, historial, propiedades compradas y muebles
    { const vv = f.vivienda;
      if (vv) {
        const ar = vv.arriendo, dias = t => Math.max(0, Math.ceil((t - Date.now()) / 86400000));
        const arr = ar ? '🏢 Arrienda el <b>depto ' + ar.num + '</b> del Edificio Los Aromos (' + esc(ar.tipo) + ', piso ' + ar.piso + ', ' + ar.m2 + ' m²)<br>📅 Desde el ' + fmtWhen(ar.desde) + ' · ' + ar.semanas + ' semana' + (ar.semanas === 1 ? '' : 's') + ' pagada' + (ar.semanas === 1 ? '' : 's') + ' · cuota ' + fmtC(ar.cuota) + '/semana · garantía ' + fmtC(ar.garantia) +
          '<br>' + (ar.moroso ? '<span style="color:#c0392b;font-weight:700">🔒 Cuota vencida: puerta bloqueada · desalojo en ' + dias(ar.vence + 7 * 86400000) + ' día(s) si no paga</span>' : '<span style="color:#1e8449;font-weight:700">✅ Al día · próxima cuota en ' + dias(ar.vence) + ' día(s)</span>') + (ar.decorado ? ' · 🛋️ ya decoró su depto' : '')
          : '🔑 No arrienda ningún departamento por ahora.';
        const prop = vv.propiedades && vv.propiedades.length ? '🏠 Compró: <b>' + vv.propiedades.map(x => esc(x.nombre || x.tipo || 'propiedad')).join(', ') + '</b>' : '🏠 No ha comprado casa ni departamento (todavía no se venden en el juego).';
        const hist = vv.historial && vv.historial.length ? '<div style="margin-top:6px"><b>📜 Historial de arriendos</b>' + vv.historial.map(h => '<div><small>' + fmtWhen(h.at) + '</small> · depto ' + h.num + ' · ' + esc(h.fin) + '</div>').join('') + '</div>' : '';
        const cp = vv.carpinteria || {}, mueb = vv.muebles && vv.muebles.length ? vv.muebles.map(x => x.e + ' ' + esc(x.n) + (x.cant > 1 ? ' ×' + x.cant : '') + (x.autor ? ' <small>(de ' + esc(x.autor) + ')</small>' : '')).join(' · ') : 'Ninguno comprado todavía.';
        html += '<div class="jchat"><h4>🏠 Vivienda</h4><div class="jxlin">' + arr + '<br>' + prop + (vv.aviso ? '<br>📢 Último aviso: ' + esc(vv.aviso.texto) : '') + hist +
          '<div style="margin-top:6px"><b>🛋️ Muebles comprados (' + (vv.totalMuebles || 0) + '):</b> ' + mueb + '</div>' +
          '<div style="margin-top:4px"><b>🪚 Carpintería:</b> ' + (cp.aprobados || 0) + ' mueble(s) a la venta, ' + (cp.pendientes || 0) + ' esperando revisión · vendió ' + (cp.ventas || 0) + ' · ganó ' + fmtC(cp.ganado) + '</div></div></div>';
      }
    }
    html += '<div class="jchat"><h4>🕒 Últimas actividades</h4>' + (f.actividad.length ? '<div class="jxact">' + f.actividad.map(x => '<div><small>' + fmtWhen(x.t) + '</small> ' + esc(x.txt) + '</div>').join('') + '</div>' : '<div class="jnone">Sin actividad registrada todavía.</div>') + '</div>' +
      (f.avisos && f.avisos.length ? '<div class="jxal a">🟡 <div>Algunas partes de la ficha no se pudieron calcular por un dato antiguo de este estudiante: ' + f.avisos.map(esc).join(' · ') + '</div></div>' : '') +
      '<div style="color:#cfe0ff;font-size:11px">🔒 Por privacidad no se muestran las conversaciones con la psicóloga ni el chat de bienestar. Esta ficha la ven solo los profesores. Las buenas y malas, el tiempo por sector, las misiones repetidas, el reciclaje y los podcasts se cuentan desde esta actualización.</div></div>';
    body.innerHTML = html;
    if (!dibujarPersonaje($('jxAv'), f)) {                     // si no se pudo dibujar: la imagen que guardó el juego, o el emoji
      const c = $('jxAv');
      if (f.avatar) { const im = new Image(); im.onload = () => { const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(im, 0, 0, 96, 104); }; im.src = f.avatar; }
      else c.outerHTML = '<div class="jxav jxavn">🧑‍🎓</div>';
    }
    const dar = (tipo) => async () => { try { const d = await api('/api/jugadores/premiar', jsonOpts('POST', { code: fichaCode, tipo: tipo === 'pos' ? 'positives' : 'diamonds', cantidad: 1 })); setMsg('🎁 ' + (d.message || 'Listo.')); ficha = null; cargarFicha(); } catch (err) { setMsg('⚠️ ' + err.message); } };
    body.querySelectorAll('[data-dar]').forEach(b => { b.onclick = dar(b.dataset.dar); });
    if ($('jxMat')) $('jxMat').onchange = () => { fichaMat = $('jxMat').value; renderJug(); };
    if ($('jxConv')) $('jxConv').onclick = () => convDetalle(row);
    finFicha();
  }
  function finFicha() {
    jxTabsOn();
    if ($('jxSel')) $('jxSel').onchange = () => { fichaCode = $('jxSel').value; ficha = null; renderJug(); };
    if ($('jxRef')) $('jxRef').onclick = () => { ficha = null; renderJug(); };
    if ($('jxPrint')) $('jxPrint').onclick = () => {
      const src = $('jxFicha'); if (!src) return;
      const w = window.open('', '_blank'); if (!w) { setMsg('⚠️ Permite las ventanas emergentes para imprimir.'); return; }
      // 🖨️ Se imprime una COPIA de la ficha completa:
      //  · el personaje (canvas) se pasa a imagen, porque al copiar el HTML el dibujo del canvas se pierde;
      //  · los botones no se imprimen y cada lista desplegable se cambia por el texto elegido.
      const copia = src.cloneNode(true), lienzos = src.querySelectorAll('canvas');
      copia.querySelectorAll('canvas').forEach((cv, i) => {
        const im = document.createElement('img'); im.className = cv.className; im.alt = '';
        try { im.src = lienzos[i].toDataURL('image/png'); } catch (e) { /* lienzo bloqueado: queda el recuadro vacío */ }
        cv.replaceWith(im);
      });
      copia.querySelectorAll('button').forEach(b => b.remove());
      copia.querySelectorAll('select').forEach(s => { const b = document.createElement('b'); b.textContent = s.selectedIndex >= 0 ? s.options[s.selectedIndex].text : ''; s.replaceWith(b); });
      const css = [...document.querySelectorAll('style')].map(s => s.textContent).join('\n');
      // El juego fija html y body a la altura de la pantalla con overflow:hidden (para el mapa): copiado tal cual, eso
      // cortaba la ficha y solo salía la primera parte. Aquí se anula para que se impriman TODAS las páginas.
      const imp = 'html,body{height:auto!important;min-height:0!important;overflow:visible!important;position:static!important}' +
        'body{background:#1d3461;font-family:Courier New,monospace;padding:10px;margin:0}' +
        '#jxFicha [style*="overflow"]{overflow:visible!important}#jxFicha img.jxav{width:96px;height:104px}#jxFicha table{width:100%}' +
        '@page{size:A4;margin:10mm}' +
        '@media print{*{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}body{padding:0}' +
        '.jchat,.jxal,tr,.jxrow{break-inside:avoid;page-break-inside:avoid}h4{break-after:avoid;page-break-after:avoid}}';
      w.document.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title>Ficha · ' + esc((ficha && ficha.player && ficha.player.name) || '') + '</title><style>' + css + '\n' + imp + '</style></head><body>' + copia.outerHTML + '</body></html>');
      w.document.close();
      const imprimir = () => { w.focus(); w.print(); };
      if (w.document.readyState === 'complete') setTimeout(imprimir, 300); else w.addEventListener('load', () => setTimeout(imprimir, 300));
    };
  }
  // ---------- Preguntas: cómo le va al curso en cada una ----------
  function renderPreg(body) {
    let html = jxTabs() + '<div class="jtools"><label>Asignatura: <select id="jxPm"><option value="">Todas</option>' + MATS_JX.map(m => '<option value="' + m[0] + '"' + (m[0] === pregMat ? ' selected' : '') + '>' + m[2] + ' ' + m[1] + '</option>').join('') + '</select></label><button class="bkb" id="jxPr">🔄 Actualizar</button></div>';
    if (!preg || preg.error || (preg.filtro !== pregMat)) {
      body.innerHTML = html + '<div class="jchat">' + (preg && preg.error ? '⚠️ ' + esc(preg.error) : 'Cargando las preguntas… ❓') + '</div>'; jxTabsOn(); finPreg();
      if (!preg || preg.filtro !== pregMat) { const m = pregMat; preg = { filtro: m, cargando: true }; api('/api/jugadores/preguntas' + (m ? '?materia=' + m : '')).then(d => { d.filtro = m; preg = d; if (jugVista === 'preg') renderJug(); }).catch(e => { preg = { error: e.message, filtro: m }; if (jugVista === 'preg') renderJug(); }); }
      return;
    }
    const qs = preg.preguntas || [];
    html += '<div class="jchat"><h4>❓ Cómo le va al curso en cada pregunta <small>de la más difícil a la más fácil · % de estudiantes que la respondió bien al primer intento</small></h4>' +
      (qs.length ? '<div style="overflow-x:auto"><table class="jtab"><thead><tr><th></th><th>Pregunta</th><th style="min-width:190px">Bien al 1.er intento</th><th>Respuesta equivocada más común</th><th>Respondieron</th><th></th></tr></thead><tbody>' +
        qs.map((q, i) => '<tr><td style="font-size:16px">' + (MAT_IC[q.mat] || '❓') + '</td><td style="white-space:normal;min-width:260px"><b>' + esc(q.txt) + '</b><div class="jxmut">' + (q.tema ? '<span class="bktm">📚 ' + esc(q.tema) + '</span>' : '') + esc(q.id || '') + '</div></td>' +
          '<td><div class="jxrow" style="grid-template-columns:1fr 46px;margin:0"><div class="jxbar"><i style="width:' + q.pctPrimero + '%;background:' + (q.pctPrimero >= 60 ? '#27ae60' : q.pctPrimero >= 45 ? '#f1c40f' : '#e74c3c') + '"></i></div><b>' + q.pctPrimero + ' %</b></div></td>' +
          '<td class="jxbad" style="white-space:normal">' + (q.malComun ? '«' + esc(q.malComun.txt) + '» (' + q.malComun.pct + ' %)' : '—') + '</td><td>' + q.est + ' est.</td><td><button class="bkb" data-qi="' + i + '">👥 Quiénes</button></td></tr>' +
          (pregAbierta === i ? '<tr><td></td><td colspan="5" style="white-space:normal;background:#fffbe8">' + (q.ok ? '<div>✔️ Respuesta oficial: <span class="jxok">' + esc(q.ok) + '</span></div>' : '') +
            q.quienes.map(w => '<div>' + (w.m ? '❌' : '✅') + ' <b>' + esc(w.name) + '</b> · ✅ ' + w.b + ' ❌ ' + w.m + (w.p ? ' 💡 ' + w.p : '') + (w.mal.length ? ' · respondió: <span class="jxbad">«' + w.mal.map(esc).join('» «') + '»</span>' : '') + (w.code ? ' <button class="bkb jxver" data-ficha="' + esc(w.code) + '" style="padding:2px 6px;font-size:11px">🔍 Ficha</button>' : '') + '</div>').join('') + '</td></tr>' : '')).join('') + '</tbody></table></div>' +
        '<div class="jxmut" style="margin-top:6px">Las preguntas que casi todos fallan pueden estar mal redactadas o necesitar una clase de refuerzo. Se cuentan desde esta actualización.</div>'
        : '<div class="jnone">Todavía no hay respuestas registradas. Aparecerán apenas los estudiantes respondan en los chatbots.</div>') + '</div>';
    body.innerHTML = html; jxTabsOn(); finPreg();
    body.querySelectorAll('[data-qi]').forEach(b => { b.onclick = () => { pregAbierta = pregAbierta === +b.dataset.qi ? -1 : +b.dataset.qi; renderJug(); }; });
    body.querySelectorAll('.jxver').forEach(b => { b.onclick = () => irFicha(b.dataset.ficha); });
  }
  function finPreg() {
    if ($('jxPm')) $('jxPm').onchange = () => { pregMat = $('jxPm').value; pregAbierta = -1; preg = null; renderJug(); };
    if ($('jxPr')) $('jxPr').onclick = () => { preg = null; renderJug(); };
  }
  function renderJug() {
    const body = $('bkBody'); body.innerHTML = '';
    if (jugVista === 'ficha') { renderFicha(body); return; }
    if (jugVista === 'preg') { renderPreg(body); return; }
    cargarPregCurso();
    if (!jug) { body.innerHTML = '<div id="bkEmpty">Cargando jugadores...</div>'; return; }
    body.innerHTML = jxTabs() +
      '<div class="jsum" id="jSum"></div>' +
      '<div class="jxg2"><div class="jchat" id="jAlert"></div><div class="jchat" id="jLogro"></div></div>' +
      '<div class="jchat" id="jHeat"></div>' +
      '<div class="jchat" id="jTemas"></div>' +
      '<div class="jchat" id="jChat"></div>' +
      '<div class="jchat" id="jZona"></div>' +
      '<div class="jchat" id="jSect"></div>' +
      '<div class="jchat jconv" id="jConv"></div>' +
      '<div class="jtools"><label>Ordenar por: <select id="jSort">' +
        [['recent', 'Último ingreso'], ['name', 'Nombre'], ['time', 'Más tiempo jugando'], ['chats', 'Más tiempo en chatbots'], ['av', 'Más tiempo en Sala Audiovisual'], ['visits', 'Más ingresos'], ['level', 'Mayor nivel'], ['pos', 'Más anotaciones positivas'], ['conv', '🤝 Mejor convivencia'], ['apoyo', '🤝 Necesitan apoyo primero']]
          .map(o => '<option value="' + o[0] + '"' + (o[0] === jugSort ? ' selected' : '') + '>' + o[1] + '</option>').join('') +
      '</select></label><label>🎁 Cantidad por clic: <input type="number" id="jQty" class="jqty" min="1" max="50" value="' + jugQty + '"></label><button class="bkb" id="jRef">🔄 Actualizar</button><button class="bkb go" id="jCsv">⬇️ Descargar CSV</button></div>' +
      '<div class="jhint">👉 Desliza la tabla hacia el lado para ver todas las columnas (chatbots, nivel, premios…).</div>' +
      '<div class="jwrap" id="jWrap"></div>' +
      '<div style="color:#cfe0ff;font-size:11px;line-height:1.5">Se cuenta un ingreso cada vez que el estudiante abre el juego. El tiempo suma solo mientras la pestaña está a la vista. El tiempo en los chatbots se mide desde la última actualización del juego; lo jugado antes solo aparece en el tiempo total. Con Supabase configurado, estos datos no se borran al reiniciar el servidor. El código de acceso sirve para que un estudiante vuelva a entrar a su cuenta desde otro dispositivo si lo olvidó.</div>';
    $('jSort').onchange = () => { jugSort = $('jSort').value; renderJugRows(); };
    $('jRef').onclick = async () => { try { jug = await api('/api/jugadores/reporte'); renderJugRows(); setMsg('🔄 Actualizado.'); } catch (e) { setMsg('⚠️ ' + e.message); } };
    $('jCsv').onclick = downloadJugCsv;
    $('jQty').onchange = () => { jugQty = Math.max(1, Math.min(50, Math.round(Number($('jQty').value)) || 1)); $('jQty').value = jugQty; };
    renderJugRows();
  }
  function renderJugRows() {
    if (!$('jWrap')) return;
    $('jSum').innerHTML =
      '<div>👥 ' + jug.total + ' jugadores</div><div>🟢 ' + jug.online + ' en línea</div><div>⏱️ ' + fmtTime(jug.totalSeconds) + ' de juego en total</div>' +
      (() => { const rs = jug.rows || [], b = rs.reduce((t, r) => t + ((r.est && r.est.bReg) || 0), 0), m = rs.reduce((t, r) => t + ((r.est && r.est.m) || 0), 0), ok = rs.reduce((t, r) => t + ((r.est && r.est.reciclaje && r.est.reciclaje.ok) || 0), 0), mal = rs.reduce((t, r) => t + ((r.est && r.est.reciclaje && r.est.reciclaje.mal) || 0), 0), mis = rs.reduce((t, r) => t + ((r.est && r.est.misiones) || 0), 0);
        return (b + m ? '<div>✅ ' + pctOf(b, m) + ' % de respuestas correctas (' + (b + m) + ')</div>' : '') + (mis ? '<div>🎯 ' + mis + ' misiones cumplidas</div>' : '') + (ok + mal ? '<div>♻️ ' + pctOf(ok, mal) + ' % de reciclaje correcto</div>' : ''); })();
    $('jChat').innerHTML = chatPanel();
    $('jZona').innerHTML = zonaPanel();
    const rows = sortedJug();
    $('jAlert').innerHTML = alertasPanel(rows); $('jLogro').innerHTML = logroPanel(rows); $('jHeat').innerHTML = heatPanel(rows); $('jSect').innerHTML = sectoresPanel(rows);
    $('jTemas').innerHTML = temasPanel(rows);
    if ($('jxTm')) $('jxTm').onchange = () => { temaMat = $('jxTm').value; $('jTemas').innerHTML = temasPanel(sortedJug()); renderJugRows(); };
    document.querySelectorAll('.jxtmf').forEach(a => { a.onclick = ev => { ev.preventDefault(); irFicha(a.dataset.ficha); }; });
    document.querySelectorAll('.jxver').forEach(b => { b.onclick = () => irFicha(b.dataset.ficha); });
    jxTabsOn();
    $('jConv').innerHTML = convPanel(rows);
    if (!rows.length) { $('jWrap').innerHTML = '<div style="padding:18px;text-align:center;font-weight:bold">Todavía no hay estudiantes registrados. 📭 Aparecen apenas entran al juego.</div>'; return; }
    $('jWrap').innerHTML = '<table class="jtab"><thead><tr><th>#</th><th>Jugador</th><th>🔑 Código</th><th>Ingresos</th><th>Tiempo jugando</th><th>💬 En los chatbots</th><th>🎬 Sala Audiovisual</th><th>Nivel</th><th>📝 Positivas</th><th>🤝 Convivencia</th><th>💎 Diamantes</th><th>🎁 Dar</th><th>Último ingreso</th></tr></thead><tbody>' +
      rows.map((r, i) => '<tr><td>' + (i + 1) + '</td><td class="nm"><span class="' + (r.online ? 'jon' : 'joff') + '"></span>' + esc(r.name) + ' <button class="bkb jxver" data-ficha="' + esc(r.code || '') + '" style="padding:2px 6px;font-size:11px">🔍 Ficha</button> <button class="bkb jxren" data-ren="' + esc(r.code || '') + '" style="padding:2px 6px;font-size:11px" title="Cambiar el nombre">✏️</button></td><td><code>' + esc(r.code || '—') + '</code></td><td>' + r.ingresos + '</td><td>' + fmtTime(r.seconds) + '</td><td>' + chatCell(r) + '</td><td>' + (zonaSec(r, 'audiovisual') ? '<b>' + fmtTime(zonaSec(r, 'audiovisual')) + '</b>' : '<span class="jnone">—</span>') + '</td><td>' +
        esc(r.levelIcon) + ' Nv.' + r.level + ' ' + esc(r.levelName) + ' <small>(' + r.score + ' pts)</small></td><td><b>' + r.positives + '</b></td><td>' + convCell(r, i) + '</td><td><b>' + (r.diamonds || 0) + '</b></td><td><div class="jgive"><button data-code="' + esc(r.code || '') + '" data-tipo="positives" title="Regalar anotaciones positivas">+📝</button><button class="dia" data-code="' + esc(r.code || '') + '" data-tipo="diamonds" title="Regalar diamantes">+💎</button></div></td><td>' + (r.online ? 'En línea' : fmtWhen(r.lastAt)) + '</td></tr>').join('') +
      '</tbody></table>';
    $('jWrap').querySelectorAll('.jgive button').forEach(b => { b.onclick = () => giveJug(b); });
    $('jWrap').querySelectorAll('[data-cv]').forEach(b => { b.onclick = () => convDetalle(rows[+b.dataset.cv]); });
    $('jWrap').querySelectorAll('.jxver').forEach(b => { b.onclick = () => irFicha(b.dataset.ficha); });
    $('jWrap').querySelectorAll('.jxren').forEach(b => { b.onclick = () => renombrarJug(b.dataset.ren); });   // ✏️ cambiar nombre   // 🔍 Ficha de cada fila
  }
  // ✏️ Cambiar el nombre de un jugador (se identifica por su código de acceso)
  async function renombrarJug(code) {
    const row = jug.rows.find(r => r.code === code);
    if (!code || !row) { setMsg('⚠️ Ese jugador no tiene código; actualiza la lista.'); return; }
    const nuevo = prompt('Nuevo nombre para «' + row.name + '» (código ' + code + '):', row.name);
    if (nuevo === null || !nuevo.trim() || nuevo.trim() === row.name) return;
    try {
      const d = await api('/api/jugadores/renombrar', jsonOpts('POST', { code, name: nuevo }));
      row.name = d.name; renderJugRows();
      setMsg('✏️ ¡Listo! «' + d.antes + '» ahora se llama «' + d.name + '».');
    } catch (e) { setMsg('⚠️ ' + e.message); }
  }
  // Un clic = regalar la cantidad elegida (se puede repetir todas las veces que quieras)
  async function giveJug(btn) {
    const code = btn.dataset.code, tipo = btn.dataset.tipo, n = jugQty;
    if (!code) { setMsg('⚠️ Ese jugador no tiene código; actualiza la lista.'); return; }
    btn.disabled = true;
    try {
      const d = await api('/api/jugadores/premiar', jsonOpts('POST', { code, tipo, cantidad: n }));
      const row = jug.rows.find(r => r.code === code);
      if (row) { row.positives = d.positives; row.diamonds = d.diamonds; }
      renderJugRows();
      setMsg('🎁 ¡Listo! ' + d.name + ' recibió +' + n + (tipo === 'diamonds' ? ' 💎 (ahora tiene ' + d.diamonds + ')' : ' 📝 (ahora tiene ' + d.positives + ')'));
    } catch (e) { setMsg('⚠️ ' + e.message); btn.disabled = false; }
  }
  function downloadJugCsv() {
    const q = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const lines = [['Jugador', 'Código de acceso', 'Ingresos', 'Tiempo jugando (min)', 'En chatbots (min)', ...CHATBOTS.map(c => c.name + ' (min)'), 'Sala Audiovisual (min)', 'Nivel', 'Nombre del nivel', 'Puntaje', 'Anotaciones positivas', 'Convivencia (logro)', 'Convivencia % positivas', 'Decisiones positivas', 'Decisiones neutras', 'Decisiones negativas', 'Decisiones reparadas', 'Diamantes', 'Primer ingreso', 'Último ingreso'].map(q).join(',')];
    sortedJug().forEach(r => lines.push([r.name, r.code || '', r.ingresos, (r.seconds / 60).toFixed(1), (chatSec(r) / 60).toFixed(1), ...CHATBOTS.map(c => (((r.chat && r.chat[c.k]) || 0) / 60).toFixed(1)), (zonaSec(r, 'audiovisual') / 60).toFixed(1), r.level, r.levelName, r.score, r.positives, LOGRO[cv(r).logro].replace(/^\S+ /, ''), cv(r).pct === null ? '' : cv(r).pct, cv(r).bien, cv(r).regular, cv(r).mal, cv(r).reparadas || 0, r.diamonds || 0, fmtWhen(r.firstAt), fmtWhen(r.lastAt)].map(q).join(',')));
    const blob = new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'jugadores.csv';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  // ---------- Formulario ----------
  // Lenguaje guarda cada pregunta con su respuesta; se arma en el formato que lee Pamela:
  //   texto:     "<introducción>\n\nPreguntas:\n1) ...\n2) ..."      solución: "1) ...\n\n2) ..."
  function parseLeng(text, solution) {
    const parts = text.split(/\n\s*Preguntas:\s*\n/i);
    const cl = s => s.replace(/^\s*\d+\)\s*/, '').trim();
    const qs = parts.length > 1 ? parts[1].split(/\n(?=\s*\d+\)\s)/).map(cl).filter(Boolean) : [];
    const sols = solution.split(/\n\s*\n(?=\s*\d+\)\s)/).map(cl).filter(Boolean);
    if (qs.length && qs.length === sols.length) return { intro: parts[0].trim(), pairs: qs.map((q, i) => ({ q, a: sols[i] })), free: false };
    return { intro: '', pairs: [], free: true };
  }
  function newForm(d) {
    editing = d ? d.id : null;
    form = {
      title: d ? d.title : '', author: d ? d.author : (subject === 'Lenguaje' ? 'Profesora Pamela' : subject === 'Ciencias' ? 'Profesora Viviana' : TRIV[subject] ? TRIV[subject].autor : ''), text: d ? d.text : '', solution: d ? d.solution : '',
      video: d ? d.video : '', qVideo: d && d.extra ? (d.extra.qVideo || '') : '', qImages: d ? d.qImages.slice() : [], sImages: d ? d.sImages.slice() : [],
      cuento: d && d.extra ? (d.extra.cuento || '') : '', intro: '', pairs: [{ q: '', a: '', v: '', qi: [], ai: [] }, { q: '', a: '', v: '', qi: [], ai: [] }, { q: '', a: '', v: '', qi: [], ai: [] }], free: false
    };
    if ((subject === 'Lenguaje' || subject === 'Ciencias' || TRIV[subject]) && d) {
      const r = parseLeng(d.text, d.solution);
      form.free = r.free; form.intro = r.intro;
      if (!r.free) { const vs = (d.extra && d.extra.videos) || []; const qs = (d.extra && d.extra.qImgs) || [], ss = (d.extra && d.extra.sImgs) || [];
        form.pairs = r.pairs.map((x, i) => ({ q: x.q, a: x.a, v: vs[i] || '', qi: (qs[i] || []).slice(), ai: (ss[i] || []).slice() })); }
    }
    setMsg(''); render();
  }

  // key = 'qImages' | 'sImages' (del ejercicio) o 'p.N.qi' | 'p.N.ai' (imágenes de la pregunta N o de su respuesta)
  const arr = (key) => key.indexOf('p.') === 0 ? form.pairs[+key.split('.')[1]][key.split('.')[2]] : form[key];
  function imgBlock(key, label) {
    return '<label>' + label + '<small>Opcional. La foto se achica sola antes de subirla.</small></label><div class="bkimgs" data-imgs="' + key + '">' +
      arr(key).map((u, i) => '<div class="bkimg"><img src="' + esc(u) + '" alt=""><button type="button" data-rm="' + key + ':' + i + '">×</button></div>').join('') +
      '<button type="button" class="bkb" data-add="' + key + '">📷 Agregar imagen</button></div>';
  }

  // ---------- Fórmulas LaTeX (solo Matemática): vista previa con KaTeX, cargado al abrir el formulario ----------
  let katexListo = null;
  function cargarKatex() {
    if (window.renderMathInElement) return Promise.resolve(true);
    if (katexListo) return katexListo;
    katexListo = new Promise(res => {
      const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.css'; document.head.appendChild(l);
      const a = document.createElement('script'); a.src = 'https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.js';
      a.onload = () => { const b = document.createElement('script'); b.src = 'https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/contrib/auto-render.min.js'; b.onload = () => res(true); b.onerror = () => res(false); document.head.appendChild(b); };
      a.onerror = () => res(false); document.head.appendChild(a);
    });
    return katexListo;
  }
  function dolaresALatex(t) {
    return String(t).replace(/\$\$([\s\S]+?)\$\$/g, (m, x) => '\\[' + x + '\\]').replace(/\$(?![\s$])([^$\n]*?[^\s\\$\n])\$(?!\d)/g, (m, x) => '\\(' + x + '\\)');
  }
  function previa(areaId, boxId) {
    const ta = $(areaId), box = $(boxId); if (!ta || !box) return;
    const pintar = () => {
      const t = ta.value;
      if (!/[$\\]/.test(t)) { box.style.display = 'none'; box.textContent = ''; return; }
      box.style.display = 'block'; box.textContent = dolaresALatex(t);
      cargarKatex().then(ok => {
        if (!ok || !window.renderMathInElement) { box.insertAdjacentText('afterbegin', '(no se pudo cargar la vista previa de fórmulas) '); return; }
        try { renderMathInElement(box, { throwOnError: false, delimiters: [{ left: '\\[', right: '\\]', display: true }, { left: '\\(', right: '\\)', display: false }] }); } catch (e) {}
      });
    };
    ta.addEventListener('input', pintar); pintar();
  }

  function renderForm() {
    const C = subject === 'Ciencias', A = !!TRIV[subject], T = C || A, body = $('bkBody'), L = subject === 'Lenguaje' || T, M = subject === 'Matemática';
    const PROF = A ? TRIV[subject].prof : C ? 'Viviana' : 'Pamela';
    const cuentos = (A ? (data && data[TRIV[subject].temas]) : C ? (data && data.temas) : (data && data.cuentos)) || {};   // en Ciencias son los temas de la lección; en Artes, los de la trivia
    let h = '<div class="bkf"><b>' + (editing ? '✏️ Editar ejercicio' : '➕ Nuevo ejercicio') + ' · ' + esc(subject) + '</b>';
    h += '<label>' + (M ? 'Nombre del ejercicio' : 'Título') + '<small>' + (M ? 'Ej: Grupo Los Completos 3' : A ? TRIV[subject].ej : C ? 'Ej: El agua 18 · Ahorro en casa' : 'Ej: El centinela 4') + '</small></label><input type="text" id="fTitle" maxlength="80" value="' + esc(form.title) + '">';
    h += '<label>' + (M ? 'Autor: grupo de estudiantes' : 'Autor/a') + '<small>' + (M ? 'El estudiante lo pide por este nombre: «dame un ejercicio de Los Completos».' : 'Opcional.') + '</small></label><input type="text" id="fAuthor" maxlength="60" value="' + esc(form.author) + '">';
    if (L) {
      h += '<label>' + (A ? 'Tema de la trivia' : C ? 'Tema de la lección' : 'Cuento') + '</label><select id="fCuento"><option value="">' + (T ? '(otro / sin tema)' : '(otro / sin cuento)') + '</option>' +
        Object.keys(cuentos).map(k => '<option value="' + esc(k) + '"' + (form.cuento === k ? ' selected' : '') + '>' + esc(cuentos[k]) + '</option>').join('') + '</select>';
      if (form.free) {
        h += '<label>Pregunta<small>Este ejercicio está en formato libre (una sola pregunta).</small></label><textarea id="fText">' + esc(form.text) + '</textarea>';
        h += '<label>Respuesta</label><textarea id="fSol">' + esc(form.solution) + '</textarea>';
      } else {
        h += '<label>' + (A ? 'Contexto o dato de ' + subject : C ? 'Contexto o dato de la lección' : 'Texto o resumen del cuento') + '<small>Lo que ' + (A ? TRIV[subject].quien : C ? 'la profesora Viviana' : 'Pamela') + ' le muestra al estudiante antes de las preguntas.</small></label><textarea id="fIntro">' + esc(form.intro) + '</textarea>';
        form.pairs.forEach((pr, i) => {
          h += '<div class="bkqa"><label>Pregunta ' + (i + 1) + (A ? '<small>' + TRIV[subject].preg + TRIV[subject].exq + '</small>' : '') + '</label><textarea data-q="' + i + '" style="min-height:56px">' + esc(pr.q) + '</textarea><label>Respuesta ' + (i + 1) + '<small>' + (A ? TRIV[subject].resp + TRIV[subject].exa : '') + 'Con esto ' + PROF + ' corrige.</small></label><textarea data-a="' + i + '" style="min-height:56px">' + esc(pr.a) + '</textarea>' +
            '<label>🎥 Video de la respuesta ' + (i + 1) + '<small>Opcional. ' + PROF + ' lo envía junto con la respuesta, para seguir repasando. Ej: https://youtu.be/...</small></label><input type="text" data-v="' + i + '" maxlength="300" value="' + esc(pr.v || '') + '">' +
            (A ? imgBlock('p.' + i + '.qi', '🖼️ Imágenes de la pregunta ' + (i + 1)) + imgBlock('p.' + i + '.ai', '🖼️ Imágenes de la respuesta ' + (i + 1)) : '') +
            (form.pairs.length > 1 ? '<button type="button" class="bkb rm" data-delq="' + i + '">Quitar esta pregunta</button>' : '') + '</div>';
        });
        h += '<button type="button" class="bkb" id="fAddQ">➕ Agregar otra pregunta</button>';
      }
    } else {
      const LX = M ? ' Fórmulas en LaTeX entre signos de dólar: $\\frac{a}{b}$, $V=\\frac{\\pi r^2 h}{3}$, $\\sqrt{x}$. Abajo ves cómo quedan.' : '';
      h += '<label>Pregunta o enunciado' + (M ? '<small>' + LX.trim() + '</small>' : '') + '</label><textarea id="fText">' + esc(form.text) + '</textarea>' + (M ? '<div class="bkprev" id="fTextPrev"></div>' : '');
      h += '<label>Respuesta o solución' + (M ? '<small>Paso a paso (una línea por paso: las 3 primeras son las pistas). Es lo que el chatbot muestra al final. La IA del chatbot lee toda la solución y reconoce el resultado final en todas sus formas. Si lleva π (ej: $A = 12\\pi$ cm² o 4π + 12), el chatbot acepta 12π, 12pi y su valor en decimal (37,7 · 37,68).</small>' : '<small>Opcional.</small>') + '</label><textarea id="fSol">' + esc(form.solution) + '</textarea>' + (M ? '<div class="bkprev" id="fSolPrev"></div>' : '');
    }
    if (M) h += '<label>🎥 Link de video de la pregunta<small>Opcional. El chatbot lo envía junto con la pregunta, para explicar el enunciado. Ej: https://youtu.be/...</small></label><input type="text" id="fQVideo" maxlength="300" value="' + esc(form.qVideo || '') + '">';
    h += '<label>' + (M ? '🎥 Link de video de la respuesta' : L && !form.free ? (T ? 'Video general del ejercicio' : 'Video general del cuento') : 'Link de video') + '<small>' + (L && !form.free ? 'Opcional. Se envía en las preguntas que no tengan su propio video.' : (M ? 'Opcional. El chatbot lo envía junto con la solución paso a paso. Ej: https://youtu.be/...' : 'Opcional. Ej: https://youtu.be/...')) + '</small></label><input type="text" id="fVideo" maxlength="300" value="' + esc(form.video) + '">';
    if (!(A && !form.free) || form.qImages.length || form.sImages.length) h += imgBlock('qImages', A && !form.free ? 'Imágenes generales del ejercicio (se muestran con la pregunta 1)' : '🖼️ Imágenes de la pregunta') + imgBlock('sImages', A && !form.free ? 'Imágenes generales de la respuesta (se muestran con la respuesta 1)' : '🖼️ Imágenes de la respuesta');
    h += '<input type="file" id="fFile" accept="image/*" style="display:none">';
    h += '<div class="bkbtns"><button class="bkb go" id="fSave">💾 Guardar</button><button class="bkb" id="fCancel">Cancelar</button></div></div>';
    body.innerHTML = h;
    if (M) { previa('fText', 'fTextPrev'); previa('fSol', 'fSolPrev'); }

    // lecturas de los campos hacia `form` en cada cambio
    const grab = () => {
      const v = id => { const e = $(id); return e ? e.value : null; };
      if (v('fTitle') !== null) form.title = v('fTitle');
      if (v('fAuthor') !== null) form.author = v('fAuthor');
      if (v('fVideo') !== null) form.video = v('fVideo');
      if (v('fQVideo') !== null) form.qVideo = v('fQVideo');
      if (v('fText') !== null) form.text = v('fText');
      if (v('fSol') !== null) form.solution = v('fSol');
      if (v('fCuento') !== null) form.cuento = v('fCuento');
      if (v('fIntro') !== null) form.intro = v('fIntro');
      body.querySelectorAll('[data-q]').forEach(e => { form.pairs[+e.dataset.q].q = e.value; });
      body.querySelectorAll('[data-a]').forEach(e => { form.pairs[+e.dataset.a].a = e.value; });
      body.querySelectorAll('[data-v]').forEach(e => { form.pairs[+e.dataset.v].v = e.value; });
    };
    body.oninput = grab;
    body.onclick = e => {
      const t = e.target;
      if (t.dataset.rm) { grab(); const [k, i] = t.dataset.rm.split(':'); arr(k).splice(+i, 1); renderForm(); }
      else if (t.dataset.add) { grab(); addKey = t.dataset.add; $('fFile').value = ''; $('fFile').click(); }
      else if (t.dataset.delq !== undefined) { grab(); form.pairs.splice(+t.dataset.delq, 1); renderForm(); }
      else if (t.id === 'fAddQ') { grab(); form.pairs.push({ q: '', a: '', v: '', qi: [], ai: [] }); renderForm(); }
      else if (t.id === 'fCancel') { form = null; editing = null; setMsg(''); render(); }
      else if (t.id === 'fSave') { grab(); save(); }
    };
    $('fFile').onchange = () => { const f = $('fFile').files[0]; if (f) uploadImage(f); };
  }

  // ---------- Imágenes: se achican en el celular antes de subirlas ----------
  let addKey = 'qImages';
  function shrink(file) {
    return new Promise((resolve, reject) => {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => {
        const max = 1280, k = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob(b => b ? resolve(b) : reject(new Error('No se pudo preparar la imagen.')), 'image/jpeg', 0.82);
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('No se pudo leer la imagen. Usa JPG, PNG o WEBP.')); };
      img.src = url;
    });
  }
  async function uploadImage(file) {
    const key = addKey, max = (data && data.maxImgs) || 6;
    if (arr(key).length >= max) { setMsg('⚠️ Máximo ' + max + ' imágenes por sección.'); return; }
    setMsg('Subiendo imagen...');
    try {
      const blob = await shrink(file);
      const d = await api('/api/libro/imagen', { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: blob });
      arr(key).push(d.url); setMsg('🖼️ Imagen agregada.'); renderForm();
    } catch (e) { setMsg('⚠️ ' + e.message); }
  }

  // ---------- Guardar ----------
  async function save() {
    const L = subject === 'Lenguaje' || subject === 'Ciencias' || !!TRIV[subject];
    let text = form.text, solution = form.solution, videos = [], qImgs = [], sImgs = [];
    if (L && !form.free) {
      const pairs = form.pairs.map(x => ({ q: x.q.trim().replace(/\n+/g, ' '), a: x.a.trim().replace(/\n{2,}/g, '\n'), v: (x.v || '').trim(), qi: x.qi || [], ai: x.ai || [] })).filter(x => x.q || x.a);
      if (!pairs.length) { setMsg('⚠️ Escribe al menos una pregunta con su respuesta.'); return; }
      if (pairs.some(x => !x.q || !x.a)) { setMsg('⚠️ Cada pregunta necesita su respuesta (y al revés).'); return; }
      const intro = form.intro.trim();
      text = (intro ? intro + '\n\n' : '') + 'Preguntas:\n' + pairs.map((x, i) => (i + 1) + ') ' + x.q).join('\n');
      solution = pairs.map((x, i) => (i + 1) + ') ' + x.a).join('\n\n');
      const badV = pairs.findIndex(x => x.v && !/^https?:\/\/\S+$/i.test(x.v));
      if (badV >= 0) { setMsg('⚠️ El link de video de la respuesta ' + (badV + 1) + ' debe empezar con http:// o https://'); return; }
      videos = pairs.map(x => x.v);
      if (TRIV[subject]) { qImgs = pairs.map(x => x.qi); sImgs = pairs.map(x => x.ai); }
    }
    const qv = (form.qVideo || '').trim(), rv = (form.video || '').trim();
    if (subject === 'Matemática' && qv && !/^https?:\/\/\S+$/i.test(qv)) { setMsg('⚠️ El link del video de la pregunta debe empezar con http:// o https://'); return; }
    if (subject === 'Matemática' && rv && !/^https?:\/\/\S+$/i.test(rv)) { setMsg('⚠️ El link del video de la respuesta debe empezar con http:// o https://'); return; }
    const body = { subject, title: form.title, author: form.author, text, solution, video: form.video, qImages: form.qImages, sImages: form.sImages, extra: subject === 'Matemática' ? { qVideo: qv } : L ? { cuento: form.cuento, videos, qImgs, sImgs } : {} };
    const btn = $('fSave'); btn.disabled = true; setMsg('Guardando...');
    try {
      await api(editing ? '/api/libro/' + editing : '/api/libro', jsonOpts(editing ? 'PUT' : 'POST', body));
      form = null; editing = null; setMsg(subject === 'Matemática' ? '✅ Guardado. La Profesora Viviana ya usa este ejercicio.' : '✅ Guardado en el libro.'); await load();
    } catch (e) { btn.disabled = false; setMsg('⚠️ ' + e.message); }
  }
})();
