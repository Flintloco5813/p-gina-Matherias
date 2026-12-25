/* 🚶 RECORRIDO CON SCROLL · matherias.cl
   El mismo juego 2D de MatherIAs World, pero quien lo mueve es el scroll: al bajar, el personaje camina por el hall,
   entra a las salas y los personajes cuentan qué es MatherIAs. Cada sección de #mi (.escena) dice en qué lugar ocurre
   (data-map), por dónde camina (data-path, casillas x,y) y qué se dice (data-say). */
(function(){
  var $id = function(i){ return document.getElementById(i); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var escenario = $id('escenario'), cuadro = $id('cuadro'), cartel = $id('cartel'), habla = $id('habla');
  var game = $id('game');
  cuadro.appendChild(game);                         // el cuadro del juego pasa al escenario fijo

  var CAMINA = 0.8;   // el personaje camina en el primer 80 % de cada sala y el resto se queda donde llegó
  var DIRS = {u:'up', d:'down', l:'left', r:'right'};
  var escenas = [].map.call(document.querySelectorAll('#mi .escena'), function(el){
    var pts = el.dataset.path.split(';').map(function(tk){
      var m = tk.match(/^(\d+),(\d+)(?:\*(\d+))?([udlr])?$/);
      return {x:+m[1], y:+m[2], w:m[3]?+m[3]:0, d:m[4]?DIRS[m[4]]:null};
    });
    var segs = [], L = 0, llega = [0];
    if(pts[0].w){ segs.push({a:pts[0], b:pts[0], l:pts[0].w, quieto:true}); L += pts[0].w; }
    for(var i=1;i<pts.length;i++){
      var l = Math.abs(pts[i].x-pts[i-1].x) + Math.abs(pts[i].y-pts[i-1].y);
      segs.push({a:pts[i-1], b:pts[i], l:l}); L += l; llega[i] = L;
      if(pts[i].w){ segs.push({a:pts[i], b:pts[i], l:pts[i].w, quieto:true}); L += pts[i].w; }
    }
    var total = Math.max(1, L);
    /* "@3" = cuando llega al punto 3 · "@3+" = cuando se va del punto 3 (después de quedarse) · "@fin" = al último */
    function enU(t){
      if(typeof t !== 'string') return t / CAMINA;
      var m = t.match(/^@(fin|\d+)(\+?)$/), k = m[1]==='fin' ? pts.length-1 : +m[1];
      return Math.min(1, Math.max(0, (llega[k] + (m[2] ? pts[k].w : 0)) / total - (m[2] ? 0 : 0.002)));
    }
    var say = (el.dataset.say ? JSON.parse(el.dataset.say) : []).map(function(s){ return [enU(s[0]), s[1], s[2]]; })
      .sort(function(a,b){ return a[0]-b[0]; });
    /* anclas: el personaje llega a un punto justo cuando aparece en pantalla un elemento de la ficha (por ejemplo, una foto) */
    var anclas = (el.dataset.anclas ? JSON.parse(el.dataset.anclas) : []).map(function(a){ return {sel:a[0], u:enU(a[1])}; });
    var ult = pts[pts.length-1];
    return {el:el, map:el.dataset.map, pts:pts, segs:segs, total:total, fin:ult.d||el.dataset.dir||'up', lugar:el.dataset.lugar, say:say, anclas:anclas};
  });

  /* personajes de la sala de profesores: Diego y Andrea */
  try{
    MAPS.profes.npcs = [
      {x:4,y:5,name:'Diego Soto Zúñiga',body:'#e0533c',hair:'#2d1b0e',lines:['¡Hola!']},
      {x:18,y:6,name:'Andrea Céspedes Oñate',body:'#8e44ad',hair:'#6b3a1e',lines:['¡Hola!']}
    ];
    if(MAPS.pasillo.npcs) MAPS.pasillo.npcs.push({x:4,y:4,name:'Guía de MatherIAs',body:'#f0a820',hair:'#2d1b0e',lines:['¡Hola!']});
  }catch(e){}

  function punto(e, u){
    var L = Math.min(1, Math.max(0, u)) * e.total, acc = 0, ult = e.pts[e.pts.length-1];
    for(var i=0;i<e.segs.length;i++){
      var sg = e.segs[i];
      if(L <= acc + sg.l || i===e.segs.length-1){
        var f = sg.l ? Math.min(1, Math.max(0, (L-acc)/sg.l)) : 1;
        if(sg.quieto) return {x:sg.a.x, y:sg.a.y, dir:sg.a.d||'up', quieto:true};
        var dir = sg.b.x>sg.a.x?'right':sg.b.x<sg.a.x?'left':sg.b.y>sg.a.y?'down':'up';
        if(f>=1 && i===e.segs.length-1) return {x:ult.x, y:ult.y, dir:e.fin, quieto:true};
        return {x:sg.a.x+(sg.b.x-sg.a.x)*f, y:sg.a.y+(sg.b.y-sg.a.y)*f, dir:dir};
      }
      acc += sg.l;
    }
    return {x:ult.x, y:ult.y, dir:e.fin, quieto:true};
  }

  var actual = null, ultPx = -1, ultPy = -1, quieto = 0, ultDicho = null;
  function cambiarLugar(e){
    var fade = $id('fade');
    if(fade && !reduce){ fade.style.transition='none'; fade.style.opacity=1; requestAnimationFrame(function(){ fade.style.transition='opacity .35s'; fade.style.opacity=0; }); }
    cur = e.map; MAP = MAPS[cur].rows; camL = null;
    if(cur==='sala'){ teacher.x=11; teacher.y=2; } else { teacher.x=-9; teacher.y=-9; }
    cartel.textContent = '📍 ' + e.lugar;
    if(window.SND && actual) try{ SND.play('door'); }catch(x){}
  }

  function conducir(){
    var vh = innerHeight, ref = vh * ((innerWidth < 760 && innerHeight > 500) ? 0.62 : 0.5);
    var e = null, t = 0;
    for(var i=0;i<escenas.length;i++){
      var r = escenas[i].el.getBoundingClientRect();
      if(r.top <= ref || i===0){ e = escenas[i]; t = (ref - r.top) / Math.max(1, r.height); }
    }
    var dentro = escenas.length && escenas[0].el.getBoundingClientRect().top < vh*0.9 && $id('salida').getBoundingClientRect().top > vh*0.35;
    escenario.classList.toggle('visible', !!dentro);
    if(!e) return;
    t = Math.min(1, Math.max(0, t));
    if(e !== actual){ cambiarLugar(e); actual = e; }
    /* cuánto del camino lleva (u): normal = proporcional al scroll; con anclas = sincronizado con la ficha */
    var u = Math.min(1, t / CAMINA);
    if(e.anclas.length){
      var R = e.el.getBoundingClientRect(), sPx = ref - R.top, linea = vh*0.85 - ref, pts = [[0,0]];
      e.anclas.forEach(function(a){ var x = document.querySelector(a.sel); if(x){ pts.push([x.getBoundingClientRect().top - R.top - linea, a.u]); } });
      pts.push([R.height*CAMINA, 1]);
      pts.sort(function(a,b){ return a[0]-b[0]; });
      for(var j=1;j<pts.length;j++){ if(pts[j][1] < pts[j-1][1]) pts[j][1] = pts[j-1][1]; }
      u = 1;
      for(j=1;j<pts.length;j++){
        if(sPx <= pts[j][0]){ var A=pts[j-1], B=pts[j]; u = A[1] + (B[1]-A[1]) * Math.max(0, Math.min(1, (sPx-A[0]) / Math.max(1, B[0]-A[0]))); break; }
      }
    }
    if(u >= 1) e.el.classList.add('visitada');
    var q = punto(e, u);
    var px = Math.round(q.x*T), py = Math.round(q.y*T);
    if(px!==ultPx || py!==ultPy){ p.moving = true; quieto = 0; } else if(++quieto > 6){ p.moving = false; }
    ultPx = px; ultPy = py;
    p.px = px; p.py = py; p.x = Math.round(q.x); p.y = Math.round(q.y); p.dir = q.dir;
    /* lo que dicen los personajes */
    var dicho = null;
    e.say.forEach(function(s){ if(u >= s[0]) dicho = s; });
    if(dicho !== ultDicho){
      ultDicho = dicho;
      if(dicho && dicho[1]){ habla.querySelector('b').textContent = dicho[1]; habla.querySelector('span').textContent = dicho[2]; habla.hidden = false; }
      else habla.hidden = true;
    }
  }

  /* 🎥 cámara: el cuadro del juego es más grande que el escenario y se desplaza para que el personaje
     quede siempre en la zona libre (sin taparse con el letrero ni con el cuadro de diálogo) */
  var ZOOM = 1.12, camL = null, camT = null;
  function camara(){
    var W = escenario.clientWidth, H = escenario.clientHeight;
    var gw = Math.max(W, H*15/11) * ZOOM, gh = gw*11/15, s = gw/480;
    if(game._gw !== gw){ game.style.setProperty('width', gw+'px', 'important'); game.style.setProperty('height', gh+'px', 'important'); game._gw = gw; }
    var MW = MAP[0].length*T, MH = MAP.length*T;
    var cx = Math.max(0, Math.min(MW-480, p.px+T/2-240)), cy = Math.max(0, Math.min(MH-352, p.py+T/2-176));
    var ix = (p.px + T/2 - cx) * s, iy = (p.py + T/2 - cy) * s;
    var movil = innerWidth < 760 && innerHeight > 500;
    var sx = W/2, sy = H * (movil ? 0.64 : 0.44);
    var L = Math.max(W-gw, Math.min(0, sx-ix)), Tp = Math.max(H-gh, Math.min(0, sy-iy));
    if(camL === null || reduce){ camL = L; camT = Tp; } else { camL += (L-camL)*0.25; camT += (Tp-camT)*0.25; }
    game.style.transform = 'translate3d(' + Math.round(camL) + 'px,' + Math.round(camT) + 'px,0)';
    /* el cuadro de diálogo se pone en la mitad contraria a donde está el personaje, para no taparlo */
    var yPj = camT + iy, arriba = yPj > H*0.55;
    if(habla._arriba !== arriba){ habla._arriba = arriba; habla.classList.toggle('arriba', arriba); }
  }
  (function bucleCam(){ try{ camara(); }catch(x){} requestAnimationFrame(bucleCam); })();
  addEventListener('resize', function(){ game._gw = 0; camL = null; });

  /* el scroll reemplaza a las flechas: el ciclo del juego sigue dibujando y moviendo a los demás personajes */
  window.update = update = function(){
    try{ roamNpcs(); }catch(x){}
    try{ conducir(); }catch(x){}
    setTimeout(update, 16);
  };
  try{ uiLock = true; }catch(x){}
  addEventListener('keydown', function(e){ if(e.key===' '||e.key.indexOf('Arrow')===0){ /* el teclado hace scroll como siempre */ } }, true);

  /* portada */
  var irA = function(sel){ var el=document.querySelector(sel); if(el) el.scrollIntoView({behavior:reduce?'auto':'smooth'}); };
  var q = document.querySelector('#iCard .q'); if(q) q.textContent = '¿Cómo quieres conocer MatherIAs?';
  var est = $id('iEst'), prof = $id('iProf');
  est.textContent = '🎒 Recorrer el colegio'; est.onclick = function(){ irA('#mi'); };
  prof.textContent = '🏫 Agendar demo'; prof.onclick = function(){ irA('#direccion'); };
  ['iPass','iNameBox','iCodeBox','introRot'].forEach(function(i){ var el=$id(i); if(el) el.remove(); });
  var sub = $id('iSub'); if(sub) sub.textContent = '🏫 Colegio virtual · Educación que te sube de nivel';
  var baja = document.createElement('p'); baja.id='iBaja'; baja.textContent='Baja para entrar al colegio ▼'; $id('iCard').after(baja);

  /* ☰ menú real del jugador (el mismo del juego) con un estudiante de ejemplo: Javier */
  try{
    catalog = [
      {id:'shirt_azul',slot:'shirt',name:'Polera azul',icon:'👕',price:2,color:'#3498db'},
      {id:'shirt_dorada',slot:'shirt',name:'Polera dorada',icon:'🌟',price:5,color:'#f1c40f'},
      {id:'hat_gorro',slot:'hat',name:'Gorro deportivo',icon:'🧢',price:2},
      {id:'hat_mago',slot:'hat',name:'Sombrero de mago',icon:'🧙',price:4},
      {id:'glasses_sol',slot:'glasses',name:'Lentes de sol',icon:'🕶️',price:3},
      {id:'cape_roja',slot:'cape',name:'Capa de héroe',icon:'🦸',price:4,color:'#c0392b'}
    ];
    me = {name:'Javier', level:14, levelName:'Aventurero', levelIcon:'🎒', score:2480, nextLevelGoal:2800, progressToNextLevel:0.62,
          streak:5, bestStreak:9, correctAnswers:86, diamonds:24, positives:12, puertas:['primerpiso','patio','jardin'],
          medallas:['matematica','sismos','convivencia','jardin'], missionsDone:['cuentos'], logros:[],
          skinsOwned:['shirt_azul','shirt_dorada','hat_gorro','hat_mago','glasses_sol','cape_roja'],
          skinsEquipped:{shirt:'shirt_azul',hat:'hat_gorro',glasses:'glasses_sol'}};
    var pmEl = $id('pm'), destino = $id('menuJugador'), caja = $id('pmBox');
    if(pmEl && destino && caja){
      pmEl.style.display = 'flex'; renderMenu(); pmEl.style.display = 'none';
      var rol = $id('pmRol'); if(rol){ var sec = rol.closest('.pmSec'); if(sec) sec.remove(); }
      var cerrar = $id('pmClose'); if(cerrar) cerrar.remove();
      [].forEach.call(caja.querySelectorAll('button'), function(b){ b.disabled = true; b.tabIndex = -1; });
      destino.appendChild(caja);
      var ordenar = function(){
        var rol2 = $id('pmRol'); if(rol2){ var s2 = rol2.closest('.pmSec'); if(s2) s2.remove(); }
        var body = $id('pmBody'); if(!body) return;
        var secs = [].slice.call(body.querySelectorAll(':scope > .pmSec'));
        var yo = secs.find(function(x){ return x.classList.contains('pmYo'); });
        var est = secs.find(function(x){ return /MIS ESTAD/.test(x.textContent); });
        var banco = $id('pmBanco');
        if(yo && est) yo.after(est);
        if(est && banco && !/Cargando/.test(banco.textContent)) est.after(banco);
        [].forEach.call(caja.querySelectorAll('.pmSec'), function(sec){ if(/Cargando/.test(sec.textContent)) sec.remove(); });
        [].forEach.call(caja.querySelectorAll('button, input'), function(b){ b.disabled = true; b.tabIndex = -1; });
      };
      ordenar();
      /* el banco carga sus datos aparte: se vuelve a dibujar el menú cuando llegan */
      var redibujar = function(){ try{ pmEl.style.display = 'flex'; renderMenu(); pmEl.style.display = 'none'; ordenar(); }catch(x){} };
      setTimeout(redibujar, 500); setTimeout(redibujar, 1800);
    }
  }catch(x){ console.warn('menú del jugador', x); }

  /* ✨ el texto aparece al bajar: las palabras de títulos e ideas principales salen una a una */
  function partir(el){
    var n = 0;
    (function rec(nodo){
      [].slice.call(nodo.childNodes).forEach(function(c){
        if(c.nodeType === 3){
          var partes = c.textContent.split(/(\s+)/), frag = document.createDocumentFragment();
          partes.forEach(function(t){
            if(!t) return;
            if(/^\s+$/.test(t)){ frag.appendChild(document.createTextNode(t)); return; }
            var sp = document.createElement('span'); sp.className = 'pal'; sp.style.setProperty('--i', n++); sp.textContent = t; frag.appendChild(sp);
          });
          nodo.replaceChild(frag, c);
        } else if(c.nodeType === 1 && !/^(IMG|SVG|BR)$/i.test(c.tagName)) rec(c);
      });
    })(el);
  }
  if(!reduce && 'IntersectionObserver' in window){
    document.documentElement.classList.add('anima');
    [].forEach.call(document.querySelectorAll('#mi .chalk h2, #mi .paper > .lead, #salida h2, #salida .bajada, #mi .d-grito, #mi .cambio'), partir);
    var SEL = '#logros-rapidos .lr, #video .tele, #logros-rapidos h2, #video h2, #video .v-bajada, #mi .chalk, #mi .paper > .lead, #mi .room-body > h3, #mi .room-body > p, #mi .tile, #mi .ticks li, #mi .steps li, #mi .mision, #mi .room-body .pic, #mi .person, #mi .trophy, #mi .books .book, #mi .chips span, #mi .zocalo, #mi .siguiente, #mi .chat, #mi .wa-card, #mi .menu-real, #mi .drama, #mi .cambio, #mi .d-cuerpo > *, #mi .malos li, #mi .buenos li, #mi .hitos li, #mi .banderines, #salida .tablero, #salida .pasos3 li, #salida .row';
    var obs = new IntersectionObserver(function(es){
      es.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add('vis'); obs.unobserve(en.target); } });
    }, {threshold:0.12, rootMargin:'0px 0px -8% 0px'});
    [].forEach.call(document.querySelectorAll(SEL), function(el){
      if(el.closest('#menuJugador') && el.id !== 'menuJugador') return;
      var hermanos = el.parentNode ? [].filter.call(el.parentNode.children, function(h){ return h.matches(SEL); }) : [];
      el.style.setProperty('--d', (Math.min(6, hermanos.indexOf(el)) * 0.08) + 's');
      el.classList.add('rv'); obs.observe(el);
    });
    /* 🎉 serpentinas y confeti cuando aparece la solución */
    var sol = $id('laSolucion'), ultimaFiesta = 0;
    if(sol){
      new IntersectionObserver(function(es){
        es.forEach(function(en){
          if(en.isIntersecting && Date.now() - ultimaFiesta > 5000){ ultimaFiesta = Date.now(); setTimeout(function(){ fiesta(sol); }, 350); }
        });
      }, {threshold:0.45}).observe(sol);
    }
  }
  function fiesta(caja){
    var cv = document.createElement('canvas'), g = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1);
    cv.className = 'fiesta'; cv.width = innerWidth*dpr; cv.height = innerHeight*dpr; document.body.appendChild(cv); g.scale(dpr, dpr);
    var r = caja.getBoundingClientRect(), COL = ['#e0533c','#ffd84a','#4a9ae0','#34c46a','#9b6bef','#ff8fb0','#19c2d8'], ps = [];
    function canon(x, y, dir){
      for(var i=0;i<70;i++){
        var a = (-90 + dir*(18 + Math.random()*42)) * Math.PI/180, v = 9 + Math.random()*9;
        ps.push({t:'c', x:x, y:y, vx:Math.cos(a)*v, vy:Math.sin(a)*v, w:6+Math.random()*6, h:4+Math.random()*5, rot:Math.random()*6, vr:(Math.random()-.5)*.4, c:COL[i%COL.length]});
      }
      for(var k=0;k<9;k++){
        var b = (-90 + dir*(15 + Math.random()*40)) * Math.PI/180, u = 10 + Math.random()*7;
        ps.push({t:'s', x:x, y:y, vx:Math.cos(b)*u, vy:Math.sin(b)*u, fase:Math.random()*6, c:COL[(k+2)%COL.length], cola:[]});
      }
    }
    canon(Math.max(10, r.left+20), Math.min(innerHeight-10, r.bottom-10), 1);
    canon(Math.min(innerWidth-10, r.right-20), Math.min(innerHeight-10, r.bottom-10), -1);
    canon(r.left + r.width/2, Math.min(innerHeight-10, r.top + 40), 0);
    var t0 = performance.now();
    (function paso(now){
      var dt = Math.min(2, (now - (paso.u || now)) / 16.7); paso.u = now;
      var vida = (now - t0) / 1000;
      g.clearRect(0, 0, innerWidth, innerHeight);
      g.globalAlpha = Math.max(0, Math.min(1, 3.4 - vida));
      ps.forEach(function(q){
        q.vy += 0.32*dt; q.vx *= Math.pow(0.985, dt); q.vy *= Math.pow(0.985, dt);
        if(q.t === 'c'){
          q.x += q.vx*dt; q.y += q.vy*dt; q.rot += q.vr*dt;
          g.save(); g.translate(q.x, q.y); g.rotate(q.rot); g.scale(1, Math.cos(q.rot*1.7)); g.fillStyle = q.c; g.fillRect(-q.w/2, -q.h/2, q.w, q.h); g.restore();
        } else {
          q.fase += 0.25*dt; q.x += (q.vx + Math.sin(q.fase)*2.2)*dt; q.y += q.vy*dt;
          q.cola.unshift([q.x, q.y]); if(q.cola.length > 26) q.cola.pop();
          g.strokeStyle = q.c; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath();
          q.cola.forEach(function(pt, i){ var ox = Math.sin(q.fase - i*0.55)*7; if(i) g.lineTo(pt[0]+ox, pt[1]); else g.moveTo(pt[0]+ox, pt[1]); });
          g.stroke();
        }
      });
      if(vida < 3.4) requestAnimationFrame(paso); else cv.remove();
    })(t0);
  }

  /* barra superior: marca la sección donde estás */
  var links = [].slice.call(document.querySelectorAll('#barra .b-nav a'));
  var marcar = function(){
    var y = innerHeight*0.3, act = null;
    links.forEach(function(a){ var t = document.querySelector(a.getAttribute('href')); if(t && t.getBoundingClientRect().top <= y) act = a; });
    links.forEach(function(a){ a.classList.toggle('activo', a === act); });
    if(act && act._v !== 1){ links.forEach(function(a){ a._v = 0; }); act._v = 1; try{ act.scrollIntoView({block:'nearest', inline:'center'}); }catch(x){} }
  };
  addEventListener('scroll', function(){ requestAnimationFrame(marcar); }, {passive:true}); marcar();

  /* 🎬 el video del lienzo se reproduce solo cuando aparece en pantalla (sin sonido hasta que se active) */
  /* los videos de YouTube e Instagram se cargan recién cuando el visitante se acerca (la portada abre más rápido) */
  var diferidos = [].slice.call(document.querySelectorAll('iframe[data-src]'));
  function cargar(f){ if(f.dataset.src){ f.src = f.dataset.src; f.removeAttribute('data-src'); } }
  if('IntersectionObserver' in window){
    var ioDif = new IntersectionObserver(function(es){ es.forEach(function(en){ if(en.isIntersecting){ cargar(en.target); ioDif.unobserve(en.target); } }); }, {rootMargin:'200px 0px'});
    diferidos.forEach(function(f){ ioDif.observe(f); });
  } else diferidos.forEach(cargar);
  var vid = $id('vidLienzo'), sonido = $id('vidSonido'), conSonido = false, vidVisible = false;
  function yt(f, a){ try{ vid.contentWindow.postMessage(JSON.stringify({event:'command', func:f, args:a||''}), '*'); }catch(x){} }
  if(vid && 'IntersectionObserver' in window){
    new IntersectionObserver(function(es){ es.forEach(function(en){ vidVisible = en.isIntersecting; yt(en.isIntersecting ? 'playVideo' : 'pauseVideo'); }); }, {threshold:0.5}).observe(vid);
    vid.addEventListener('load', function(){ try{ vid.contentWindow.postMessage(JSON.stringify({event:'listening'}), '*'); }catch(x){} setTimeout(function(){ if(vidVisible) yt('playVideo'); }, 700); });
  }
  if(sonido) sonido.onclick = function(){
    conSonido = !conSonido; yt(conSonido ? 'unMute' : 'mute'); if(conSonido) yt('playVideo');
    sonido.textContent = conSonido ? '🔇 Silenciar' : '🔊 Activar sonido';
  };

  /* imágenes que faltan */
  [].forEach.call(document.querySelectorAll('#mi img'), function(i){
    function no(){ var f=i.closest('[data-fallback]'); if(f) f.classList.add('noimg'); else i.style.visibility='hidden'; }
    if(i.complete && i.naturalWidth===0 && i.getAttribute('src')) no(); i.addEventListener('error', no);
  });

  /* demo del profesor IA */
  var Q=[
    {tag:'Ecuaciones',q:'¿Cuál es el valor de x en 3x + 6 = 21?',accept:/\b5\b/,why:'Restamos 6 a ambos lados (3x = 15) y dividimos por 3. Entonces x = 5.'},
    {tag:'Fracciones',q:'¿Cuánto es 3/4 + 1/4? Explica tu respuesta.',accept:/\b(?:1|uno|un entero)\b|4\s*\/\s*4/i,why:'Los denominadores son iguales: 3 + 1 = 4, y 4/4 es 1 entero.'},
    {tag:'Geometría',q:'¿Cuántos grados suman los ángulos interiores de un triángulo?',accept:/\b(?:180|ciento ochenta)\b/i,why:'En todo triángulo los tres ángulos interiores suman 180°.'}
  ];
  var qi=0, hecho=false, form=$id('answerForm'), inp=$id('studentAnswer'), rep=$id('studentReply'), fb=$id('fb');
  function pregunta(){ var c=Q[qi]; hecho=false; $id('qtag').textContent=c.tag; $id('qtext').textContent=c.q; $id('qn').textContent=qi+1; inp.value=''; inp.disabled=false; form.querySelector('button').disabled=false; rep.hidden=true; fb.textContent='Escribe tu respuesta para continuar la conversación.'; }
  form.addEventListener('submit', function(e){ e.preventDefault(); var v=inp.value.trim(); if(!v||hecho) return; hecho=true; rep.textContent=v; rep.hidden=false; inp.disabled=true; form.querySelector('button').disabled=true; var ok=Q[qi].accept.test(v); if(typeof gtag==='function') gtag('event','demo_profesor_ia',{pregunta:qi+1,correcta:ok}); fb.textContent=(ok?'¡Correcto! ':'Gracias por intentarlo. Revisemos juntos: ')+Q[qi].why; });
  inp.addEventListener('keydown', function(e){ e.stopPropagation(); }, true);
  $id('nextQ').addEventListener('click', function(){ qi=(qi+1)%Q.length; pregunta(); });
  pregunta();

  /* Analytics: sala vista */
  var vistas = {};
  setInterval(function(){ if(actual && !vistas[actual.el.id]){ vistas[actual.el.id]=1; if(typeof gtag==='function') gtag('event','entrar_sala',{sala:actual.el.id}); } }, 1500);
  document.addEventListener('click', function(e){ var a=e.target.closest('a'); if(!a) return; var h=a.getAttribute('href')||''; if(h.indexOf('wa.me')>-1 && typeof gtag==='function') gtag('event','contacto_whatsapp',{ubicacion:actual?actual.el.id:'portada'}); });

  /* cookies */
  var ck=$id('cookies');
  function getC(){ try{ return localStorage.getItem('mi_cookies'); }catch(x){ return null; } }
  function setC(v){ try{ localStorage.setItem('mi_cookies',v); }catch(x){} if(typeof gtag==='function') gtag('consent','update',{analytics_storage:v==='si'?'granted':'denied'}); ck.hidden=true; }
  if(!getC()) ck.hidden=false;
  $id('cookieYes').onclick=function(){ setC('si'); }; $id('cookieNo').onclick=function(){ setC('no'); };
  $id('cookieSettings').onclick=function(){ ck.hidden=false; };

  /* direcciones antiguas (#fundador, #colegios…) llevan a su sala */
  var ALIAS={fundador:'equipo',directora:'equipo',colegios:'direccion',validacion:'logros',mural:'biblioteca',jugador:'kiosco',problema:'que-es',solucion:'que-es',habilidades:'que-es',colegio:'que-es',profesores:'profesores'};
  var h = decodeURIComponent(location.hash.slice(1)); h = ALIAS[h] || h;
  if(h && $id(h)) setTimeout(function(){ $id(h).scrollIntoView(); }, 400);
  conducir();
})();

/* 🎵 botón de música (relajante) en la barra: encender/apagar y volumen */
(function () {
  var btn = document.getElementById('musBtn'), vol = document.getElementById('musVol');
  if (!btn || !window.SND) return;
  try { var v = parseFloat(localStorage.getItem('sndVol')); if (!isNaN(v)) vol.value = Math.round(v * 100); } catch (e) {}
  function pinta() {
    var on = SND.musica();
    btn.classList.toggle('off', !on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.title = on ? 'Apagar la música' : 'Encender la música';
  }
  btn.addEventListener('click', function (e) { e.stopPropagation(); SND.toggle('mus'); pinta(); });
  vol.addEventListener('input', function () {
    var v = vol.value / 100;
    if (v === 0 && SND.musica()) SND.toggle('mus');
    else if (v > 0 && !SND.musica()) SND.toggle('mus');
    SND.volumen(v); pinta();
  });
  pinta();
})();

/* ‹ › flechas para recorrer las categorías de la barra cuando no caben */
(function () {
  var nav = document.querySelector('#barra .b-nav'), izq = document.querySelector('#barra .b-flecha.izq'), der = document.querySelector('#barra .b-flecha.der');
  if (!nav || !izq || !der) return;
  function revisa() {
    var max = nav.scrollWidth - nav.clientWidth;
    izq.hidden = nav.scrollLeft <= 4;
    der.hidden = nav.scrollLeft >= max - 4;
  }
  function mueve(dir) { nav.scrollBy({ left: dir * Math.max(140, nav.clientWidth * 0.7), behavior: 'smooth' }); }
  izq.addEventListener('click', function () { mueve(-1); });
  der.addEventListener('click', function () { mueve(1); });
  nav.addEventListener('scroll', revisa, { passive: true });
  addEventListener('resize', revisa);
  /* la categoría activa siempre queda a la vista */
  new MutationObserver(function () {
    var a = nav.querySelector('a.activo'); if (!a) return;
    var l = a.offsetLeft - nav.offsetLeft, r = l + a.offsetWidth;
    if (l < nav.scrollLeft || r > nav.scrollLeft + nav.clientWidth) nav.scrollTo({ left: l - 40, behavior: 'smooth' });
  }).observe(nav, { attributes: true, subtree: true, attributeFilter: ['class'] });
  setTimeout(revisa, 300); revisa();
})();
