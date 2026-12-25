/* Blog de MatherIAs World: menú móvil, aviso de cookies, filtros y eventos de Analytics */
(function(){
  /* Menú móvil */
  var menu=document.getElementById('menu'),btn=document.getElementById('menuBtn');
  if(menu&&btn){
    btn.addEventListener('click',function(){
      var open=!menu.classList.contains('open');
      menu.classList.toggle('open',open);
      btn.setAttribute('aria-expanded',open?'true':'false');
    });
  }

  /* Aviso de cookies (comparte la elección con la página de inicio) */
  var ck=document.getElementById('cookies');
  function getC(){try{return localStorage.getItem('mi_cookies')}catch(e){return null}}
  function setC(v){
    try{localStorage.setItem('mi_cookies',v)}catch(e){}
    if(typeof gtag==='function')gtag('consent','update',{analytics_storage:v==='si'?'granted':'denied'});
    ck.hidden=true;
  }
  if(ck){
    if(!getC())ck.hidden=false;
    document.getElementById('cookieYes').addEventListener('click',function(){setC('si')});
    document.getElementById('cookieNo').addEventListener('click',function(){setC('no')});
    var cs=document.getElementById('cookieSettings');
    if(cs)cs.addEventListener('click',function(){ck.hidden=false});
  }

  /* Filtros por tema en la portada del blog */
  var fl=document.getElementById('filters');
  if(fl){
    fl.addEventListener('click',function(e){
      var b=e.target.closest('button');if(!b)return;
      var t=b.getAttribute('data-t');
      [].forEach.call(fl.querySelectorAll('button'),function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
      [].forEach.call(document.querySelectorAll('#posts .post-card'),function(c){
        c.hidden=!(t==='todos'||c.getAttribute('data-t')===t);
      });
    });
  }

  /* Eventos de Analytics */
  function track(n,p){if(typeof gtag==='function')gtag('event',n,p||{})}
  document.addEventListener('click',function(e){
    var a=e.target.closest('a');if(!a)return;
    var h=a.getAttribute('href')||'';
    if(h.indexOf('wa.me')>-1)track('contacto_whatsapp',{ubicacion:'blog'});
    else if(h.indexOf('#colegios')>-1)track('clic_agendar_demo',{ubicacion:'blog'});
    else if(/^https?:/.test(h))track('clic_enlace_externo',{destino:a.hostname});
  });

  var y=document.getElementById('year');if(y)y.textContent=new Date().getFullYear();
})();
