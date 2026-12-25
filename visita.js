/* 🎒 MODO VISITA · matherias.cl
   Este sitio usa el mismo juego 2D de MatherIAs World, pero sin servidor: aquí se responden las llamadas a /api
   con datos de ejemplo para que cualquier visitante pueda recorrer el colegio sin crear una cuenta. */
(function(){
  window.VISITA = true;
  var JUGADOR = {name:'Javier', level:14, levelName:'Aventurero', levelIcon:'🎒', score:2480, nextLevelGoal:2800, progressToNextLevel:0.62,
    streak:5, bestStreak:9, correctAnswers:86, diamonds:24, positives:12, cristales:35, missionsDone:['cuentos'],
    skinsOwned:['shirt_azul','shirt_dorada','hat_gorro','hat_mago','glasses_sol','cape_roja'], skinsEquipped:{shirt:'shirt_azul',hat:'hat_gorro',glasses:'glasses_sol'},
    puertas:['primerpiso','patio','jardin','sismos','convivencia'], medallas:['matematica','sismos','convivencia','jardin'], logros:[]};
  try{
    sessionStorage.setItem('hall3dModo','2d'); localStorage.setItem('hall3dModo','2d');
    localStorage.setItem('rpgUserId','visita');
  }catch(e){}
  function respuesta(url){
    var d = {ok:true, userId:'visita', player:JUGADOR, now:Date.now(), items:[], notes:[], list:[], lista:[], temas:[], episodios:[], escenarios:[], situaciones:[], catalogo:[], logros:[], activas:[], pendientes:[], jugadores:[], archivos:[], docs:[]};
    for(var k in JUGADOR) d[k] = JUGADOR[k];
    if(/\/api\/sismos\/config/.test(url)) d.activo = false;
    if(/\/api\/game\/estado/.test(url)) d.renovar = {aseo:30, reciclaje:30, jabon:30};
    if(/\/api\/economia\/estado/.test(url)){   // 🏦 Banco del Colegio de ejemplo (tasa por defecto del juego: 0,5 % diario)
      d.iva = 19; d.cristalesPorDiamante = 100; d.tasaDiaria = 0.005;
      d.billetera = {diamantes:24, cristales:35};
      d.ahorro = {saldo:1260, capital:1200, ganado:60, tipo:'compuesto', eligen:true, tasa:0.5, tasaDiaria:0.005, proximoPagoEn:5*3600000+20*60000,
        proyeccion:{7:1304, 30:1463}, comparacion:{simple:{7:1302, 30:1440}, compuesto:{7:1304, 30:1463}}};
    }
    return d;
  }
  var fetchReal = window.fetch ? window.fetch.bind(window) : null;
  window.fetch = function(input, init){
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    if(/\/api\//.test(url)){
      var body = JSON.stringify(respuesta(url));
      return new Promise(function(ok){ setTimeout(function(){ ok(new Response(body,{status:200,headers:{'Content-Type':'application/json'}})); }, 30); });
    }
    return fetchReal ? fetchReal(input, init) : Promise.reject(new Error('sin red'));
  };
  /* sin multijugador en el modo visita */
  function SinRed(){ this.readyState = 3; var s=this; setTimeout(function(){ if(s.onclose) try{s.onclose({code:1000});}catch(e){} }, 0); }
  SinRed.prototype.send = function(){}; SinRed.prototype.close = function(){};
  SinRed.prototype.addEventListener = function(){}; SinRed.prototype.removeEventListener = function(){};
  SinRed.CONNECTING=0; SinRed.OPEN=1; SinRed.CLOSING=2; SinRed.CLOSED=3;
  window.WebSocket = SinRed;
  if(navigator.sendBeacon) navigator.sendBeacon = function(){ return true; };
})();
