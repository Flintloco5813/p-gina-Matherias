// ===== Misión de los baños: falta jabón y papel higiénico =====
// Se carga al final de index.html (después de jardin.js): <script src="mision_jabon.js"></script>
// El auxiliar de aseo de los baños (1.er piso) avisa que se acabaron el jabón y el papel. El jugador debe encontrar
// la BOLSA DE JABÓN 🧼 y el PAQUETE DE PAPEL HIGIÉNICO 🧻, que aparecen en dos lugares al azar del colegio, y llevárselos.
//  · Solo aparecen en lugares que el jugador YA TIENE ABIERTOS (patio, jardín, sala de profesores, salas de simulación, aulas…).
//  · Cada 30 minutos la misión se renueva (juego.js → MISSIONS.jabon.renewMin): cambian los lugares y se vuelve a ganar la recompensa.
//  · Usa del juego: MAPS, cur, p, T, rect, ctx, frame, toast, showMs, completeMission, cicloDe, hechaEsteCiclo,
//    minParaRenovar, mulberry, LLAVES, llaveAbierta, PUERTAS, puertaAbierta, profesOpen, teacher.
(function () {
  'use strict';
  if (window.JABON) return;
  const ID = 'jabon';

  // ---------- Lugares donde pueden aparecer (con su condición para estar abiertos) ----------
  // puertas con llave (si este colegio no tiene, todo está abierto)
  const llave = id => { if (typeof LLAVES === 'undefined') return true; const l = LLAVES.find(k => k.id === id); return !l || llaveAbierta(l); };
  const aula = id => { if (typeof PUERTAS === 'undefined') return true; const d = PUERTAS.find(k => k.id === id); return !!d && puertaAbierta(d); };
  const primerPiso = () => llave('primerpiso');
  const patio = () => primerPiso() && llave('patio');
  const LUGARES = [
    { map: 'pasillo',     nombre: 'el hall del 2.º piso',                ok: () => true },
    { map: 'piso3',       nombre: 'el pasillo del 3.er piso',            ok: () => true },
    { map: 'profes',      nombre: 'la sala de profesores',               ok: () => typeof profesOpen !== 'function' || profesOpen() },
    { map: 'sismos',      nombre: 'la sala de simulación de sismos',     ok: () => llave('sismos') },
    { map: 'convivencia', nombre: 'la sala de simulación de convivencia', ok: () => llave('convivencia') },
    { map: 'piso2',       nombre: 'el pasillo del 1.er piso',            ok: primerPiso },
    { map: 'biblioteca',  nombre: 'la biblioteca',                       ok: primerPiso },
    { map: 'patio',       nombre: 'el patio',                            ok: patio },
    { map: 'jardin',      nombre: 'el jardín',                           ok: () => patio() && llave('jardin') },
    { map: 'capilla',     nombre: 'la capilla',                          ok: patio },
    { map: 'psicologia',  nombre: 'la sala de psicología',               ok: patio },
    { map: 'sala',        nombre: 'la sala de Matemática',               ok: () => aula('matematica') },
    { map: 'lenguaje',    nombre: 'la sala de Lenguaje',                 ok: () => aula('lenguaje') },
    { map: 'ciencias',    nombre: 'el laboratorio de Ciencias',          ok: () => aula('ciencias') },
    { map: 'fisica',      nombre: 'el aula de Física',                   ok: () => aula('fisica') },
    { map: 'artes',       nombre: 'el taller de Artes',                  ok: () => aula('artes') },
    { map: 'edfisica',    nombre: 'el gimnasio',                         ok: () => aula('edfisica') },
    { map: 'ingles',      nombre: 'el aula de Inglés',                   ok: () => aula('ingles') }
  ];
  const lugarDe = m => LUGARES.find(l => l.map === m);
  const disponibles = () => LUGARES.filter(l => MAPS[l.map] && (() => { try { return l.ok(); } catch (e) { return false; } })());

  const OBJETOS = [
    { k: 'jabon', emoji: '🧼', nombre: 'la bolsa de jabón' },
    { k: 'papel', emoji: '🧻', nombre: 'el paquete de papel higiénico' }
  ];

  // ---------- Estado (se guarda en la pestaña para no perderlo al recargar) ----------
  const VACIO = () => ({ accepted: false, ciclo: 0, items: [] });
  let M = VACIO();
  try { const r = JSON.parse(sessionStorage.getItem('jabonState') || 'null'); if (r && Array.isArray(r.items)) M = r; } catch (e) {}
  const guardar = () => { try { sessionStorage.setItem('jabonState', JSON.stringify(M)); } catch (e) {} };
  const hecha = () => hechaEsteCiclo(ID);
  const activa = () => M.accepted && !hecha() && M.ciclo === cicloDe(ID);
  const faltan = () => M.items.filter(i => !i.got);

  // casilla libre del mapa: piso, lejos de puertas, de las personas y de la profesora
  function casillas(map) {
    const m = MAPS[map], rows = m.rows, out = [];
    const warps = Object.keys(m.warps || {}).map(k => k.split(',').map(Number));
    const gente = (m.npcs || []).map(n => [n.hx !== undefined ? n.hx : n.x, n.hy !== undefined ? n.hy : n.y, (n.roam || 0) + 1]);   // donde se pasean, más 1
    for (let y = 1; y < rows.length - 1; y++) for (let x = 1; x < rows[y].length - 1; x++) {
      const c = rows[y][x];
      if (c !== '.' && c !== '0') continue;
      if (warps.some(([wx, wy]) => Math.abs(wx - x) + Math.abs(wy - y) <= 2)) continue;
      if (gente.some(([nx, ny, r]) => Math.abs(nx - x) + Math.abs(ny - y) <= r)) continue;
      if (typeof teacher === 'object' && teacher && Math.abs(teacher.x - x) + Math.abs(teacher.y - y) <= 1) continue;
      if (map === 'pasillo' && (x <= 2 || x >= 37)) continue;              // no en las escaleras del hall
      out.push([x, y]);
    }
    return out;
  }
  // 2 lugares distintos al azar entre los abiertos (cambian cada 30 min y son distintos para cada jugador)
  function generar(ciclo) {
    const uid = localStorage.getItem('rpgUserId') || '';
    let h = 0; for (let i = 0; i < uid.length; i++) h = (Math.imul(h, 31) + uid.charCodeAt(i)) | 0;
    const rnd = mulberry((ciclo * 2246822519) ^ h ^ 0x27d4eb2f);
    let lugares = disponibles().filter(l => casillas(l.map).length);
    const elegidos = [];
    OBJETOS.forEach(o => {
      const pool = lugares.length ? lugares : disponibles().filter(l => casillas(l.map).length);
      const l = pool[Math.floor(rnd() * pool.length)];
      lugares = lugares.filter(x => x !== l);                                // cada objeto en un lugar distinto (si hay más de uno abierto)
      const cs = casillas(l.map), c = cs[Math.floor(rnd() * cs.length)];
      elegidos.push({ k: o.k, map: l.map, x: c[0], y: c[1], got: false });
    });
    return elegidos;
  }
  const obj = k => OBJETOS.find(o => o.k === k);
  const dondeTxt = it => (lugarDe(it.map) || { nombre: 'algún lugar del colegio' }).nombre;

  // ---------- Guion del auxiliar de los baños ----------
  function guion() {
    const renueva = 'Esta misión se renueva cada 30 minutos: los repuestos se vuelven a acabar y aparecen en otros lugares del colegio. ⏰';
    if (hecha()) return { lines: [
      '¡Gracias otra vez! Los baños tienen jabón y papel para todos. 🧼🧻✨',
      'Pero con tantos estudiantes se acaban rápido… En unos ' + minParaRenovar(ID) + ' minutos se van a terminar de nuevo y te voy a necesitar. ⏰',
      'Recuerda: lávate las manos con jabón por al menos 20 segundos, sobre todo antes de comer y después de ir al baño. 🙌'] };
    if (!activa()) return { lines: [
      '¡Hola! Soy auxiliar de aseo del colegio. 👋 Estoy dejando los baños limpios y ordenados.',
      '¡Ay, no! 😟 Se acabó el JABÓN 🧼 y también el PAPEL HIGIÉNICO 🧻, y los repuestos no están en la bodega.',
      'Creo que alguien dejó la bolsa de jabón y el paquete de papel olvidados en algún lugar del colegio… ¡cada uno en un lugar distinto! 🤔',
      'Solo pueden estar en lugares que tú ya tengas abiertos: el patio, el jardín, la sala de profesores, las salas de simulación, las aulas… ¡Búscalos bien! 👀',
      'Camina sobre cada uno para recogerlo y tráemelos aquí. ¡Te regalaré anotaciones positivas 📝!',
      renueva],
      onEnd: empezar };
    const f = faltan();
    if (f.length) {
      const pista = f[0];
      return { lines: [
        'Llevas ' + (M.items.length - f.length) + ' de ' + M.items.length + '. ' + M.items.map(i => (i.got ? '✅ ' : '⬜ ') + obj(i.k).emoji).join('  '),
        'Te doy una pista: me dijeron que ' + obj(pista.k).nombre + ' ' + obj(pista.k).emoji + ' está en ' + dondeTxt(pista) + '. 🔎',
        'Los repuestos se renuevan cada 30 minutos: si pasa ese tiempo, aparecerán en otros lugares. ⏰'] };
    }
    return { lines: [
      '¡Encontraste la bolsa de jabón y el papel higiénico! 🎉 ¡Muchas gracias!',
      'Ahora todos podrán lavarse bien las manos. Lavarse con jabón elimina los gérmenes y evita muchas enfermedades. 🧼🙌',
      'Aquí está tu recompensa: ¡anotaciones positivas 📝! Canjéalas en el kiosko del patio. 😎',
      'Vuelve en 30 minutos: seguro se acaban otra vez y aparecen en otros lugares. ⏰'],
      onEnd: entregar };
  }

  // Acciones de la misión: las usa el diálogo del auxiliar y el cuadro «Ver las misiones» de los baños (misiones_sectores.js)
  function empezar() {
    if (hecha() || activa()) return;
    const c = cicloDe(ID);
    M = { accepted: true, ciclo: c, items: generar(c) }; guardar(); showMs();
    toast('🧼 Misión: busca la bolsa de jabón y el papel higiénico');
  }
  function entregar() { const pr = completeMission(ID); M = VACIO(); guardar(); showMs(); return pr; }
  const MISION = {
    estado() { if (hecha()) return 'hecha'; if (!activa()) return 'nueva'; return faltan().length ? 'curso' : 'lista'; },
    avance() { return (M.items.length - faltan().length) + '/' + M.items.length; },
    pista() { const f = faltan()[0]; return f ? obj(f.k).nombre + ' ' + obj(f.k).emoji + ' está en ' + dondeTxt(f) : ''; },
    INSTRUCCIONES: [
      'Se acabó el JABÓN 🧼 y el PAPEL HIGIÉNICO 🧻 de los baños. Alguien dejó la bolsa de jabón y el paquete de papel olvidados en el colegio, ¡cada uno en un lugar distinto! 🤔',
      'Solo pueden estar en lugares que ya tengas abiertos: el patio, el jardín, la sala de profesores, las salas de simulación, las aulas… Brillan con una estrellita ✦. 👀',
      'Camina sobre cada uno para recogerlo y tráemelos aquí (o cóbralos en «Ver las misiones»). ¡Te regalaré anotaciones positivas 📝!'],
    empezar, entregar
  };

  // el auxiliar de los baños da la misión (los demás auxiliares siguen igual)
  const aux = (MAPS.banos.npcs || []).find(n => n.name === 'Auxiliar de aseo');
  if (aux) { aux.script = guion; aux.mission = undefined; }
  else (MAPS.banos.npcs = MAPS.banos.npcs || []).push({ x: 10, y: 6, roam: 2, name: 'Auxiliar de aseo', body: '#12345a', hair: '#252b33', uniform: 'aseo', lines: ['...'], script: guion });
  MAPS.banos.hint = (MAPS.banos.hint || '') + ' · 🧼 habla con el auxiliar: ¡faltan jabón y papel!';

  // ---------- Dibujo de los objetos ----------
  function dibujar(it, i) {
    const X = it.x * T, Y = it.y * T, b = Math.round(Math.sin(frame / 10 + i) * 2);
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(X + 16, Y + 27, 10, 3, 0, 0, Math.PI * 2); ctx.fill();
    if (it.k === 'jabon') {                       // bolsa de jabón celeste con burbujas
      rect(X + 8, Y + 8 + b, 16, 18, '#2e86de'); rect(X + 9, Y + 9 + b, 14, 16, '#74b9ff');
      rect(X + 10, Y + 5 + b, 12, 4, '#2e86de'); rect(X + 13, Y + 3 + b, 6, 3, '#dfe6e9');
      rect(X + 11, Y + 14 + b, 10, 6, '#fff'); rect(X + 12, Y + 16 + b, 8, 1, '#2e86de');
      ctx.fillStyle = 'rgba(255,255,255,.85)';
      [[6, 6, 2.5], [26, 9, 2], [25, 3, 1.5]].forEach(([dx, dy, r], k) => { ctx.beginPath(); ctx.arc(X + dx, Y + dy - ((frame / 3 + k * 9) % 8), r, 0, Math.PI * 2); ctx.fill(); });
    } else {                                      // paquete de papel higiénico (4 rollos)
      rect(X + 6, Y + 10 + b, 20, 16, '#b2bec3');
      [[7, 11], [16, 11], [7, 18], [16, 18]].forEach(([dx, dy]) => { rect(X + dx, Y + dy + b, 9, 7, '#fff'); rect(X + dx + 3, Y + dy + 2 + b, 3, 3, '#dfe6e9'); });
      rect(X + 6, Y + 16 + b, 20, 2, '#e84393');
    }
    ctx.fillStyle = '#f1c40f'; ctx.font = 'bold 12px Courier New'; ctx.fillText('✦', X + 24, Y + 8 + Math.sin(frame / 8 + i) * 2);
  }

  window.JABON = {
    mision: MISION,
    draw() { if (activa()) M.items.forEach((it, i) => { if (!it.got && it.map === cur) dibujar(it, i); }); },
    onArrive() {
      if (!activa()) return;
      const it = M.items.find(i => !i.got && i.map === cur && i.x === p.x && i.y === p.y);
      if (!it) return;
      it.got = true; guardar(); showMs(); if (window.SND) SND.play('pickup');
      toast(faltan().length ? obj(it.k).emoji + ' ¡Encontraste ' + obj(it.k).nombre + '! Te falta ' + faltan().map(i => obj(i.k).emoji).join(' ')
                            : '🧼🧻 ¡Tienes los dos! Llévaselos al auxiliar de los baños (1.er piso)');
    },
    items() { return activa() ? M.items.map(it => ({ x: it.x, y: it.y, map: it.map, got: it.got, emoji: obj(it.k).emoji })) : []; },   // 🧊 para el 3D (hall3d.js)
    hudText() { return activa() ? '🧼 ' + (M.items.length - faltan().length) + '/' + M.items.length : ''; }
  };
})();
