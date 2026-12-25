// ===== 💬 AYUDAS CORTAS (el texto de abajo de la pantalla) =====
// Se carga AL FINAL de index.html, después de todos los módulos: <script src="ayudas_cortas.js"></script>
// Cada módulo le iba sumando frases a la ayuda de su lugar y algunas quedaron de 5 o 6 líneas (el patio tenía 563 letras)
// y tapaban el mapa. Aquí se deja una frase corta por lugar: qué hay y por dónde se sale. Los detalles los dan los
// letreros de cada puerta y los personajes. Si un lugar no está en la lista y su ayuda es larga, se recorta sola.
(function () {
  'use strict';
  if (typeof MAPS === 'undefined') return;
  const CORTAS = {
    patio: '⚽ El patio · kiosko de skins 🌭 · explora puertas y portones · 🏫 salida del colegio abajo',
    pasillo: '🏫 Hall · entra a las aulas abiertas ✨ · escaleras a los lados · 🚪 talleres arriba',
    pasillo_talleres: '🚪 Pasillo de talleres · tu sala, estudio, 👗 Tienda de Diseño y 🏦 Economía · ↙ hall',
    laberinto: '🌿 Laberinto · busca la salida → puente y base espacial · ↑ camping · ↓ calma',
    centro: '🏛️ Centro de Estudiantes · 🏅 cuadro de honor · 📖 libro de sugerencias · salida ↓',
    piso2: 'Primer piso · 🚻 baños · 📚 biblioteca · 🏥 enfermería · 🏛️ Centro de Estudiantes · patio →',
    podcast: o => '🎬 Sala Audiovisual · podcasts, videos y 🎤 Mateo te habla' + (/tono/i.test(o) ? ' · 💬 desafío del tono' : '') + ' · salida ←',
    nave_exterior: '🛰️ Base espacial · entra por el 📦 contenedor del fondo · ← puente y laberinto',
    profes: '🥼 Sala de profesores · ☕ café · 💻 libro de clases (profesores) · salida ↓',
    taller_economia: '🏦 Taller de Economía · 👩‍💼 Elena · 🧾 caja · 🎁 cofres · 🏦 banco · ¡tócalo todo! · salida ↑',
    piso3: 'Tercer piso · 🥼 profesores ↑ · 🌎 sismos y 🤝 convivencia ↓ · escalera → hall',
    nave_acceso: '🌀 Acceso a la nave · camina a la plataforma para teletransportarte · ← base',
    tienda_disenos: '👗 Tienda de Diseño · mesas ↓ para diseñar · percheros ↑ para comprar con 💎 · salida ↑',
    jardin: '🌳 Jardín · aves, flores y ♻️ punto limpio · 🎯 misiones de Lucía · ← patio',
    puente: '🌉 Puente del río · peces y animales (Espacio) · → base espacial · ← laberinto',
    calle: '🚗 La calle · cruza por el paso de cebra 🦓 · 🏘️ villa a la derecha · ↓ colegio',
    poblacion: '🏘️ Villa Los Aromos · casas, edificio y plaza (pronto en venta y arriendo) · ↓ calle',
    nave: '🚀 Nave · 🍽️ Cafetería · 🚨 emergencia · 🤝 misión · puertas a las salas',
    fisica: '🌎 Aula de Física · habla con el profesor (Espacio) · 🤝 misión junto a la puerta',
    campo: '🌳 Campo · sigue la vereda ← hasta el 🌿 laberinto · → patio',
    banos: '🚻 Baños · 🧼 el auxiliar tiene misiones para ti · salida ↓',
    ciencias: '🔬 Laboratorio de Ciencias · habla con la profesora (Espacio) · 🤝 misión junto a la puerta',
    psicologia: '🌿 Bienestar · descansa 📺🐠 · habla con la psicóloga (Espacio) · salida ↓',
    sismos: '🌎 Sala de Sismos · simulacros y ¿qué es un sismo? · 💻 computador · salida ↓',
    pista: '🏟️ Pista de carreras · 🏁 carreras de conocimiento · 🤝 misión · salida ↓',
    artes: '🎨 Taller de Artes · habla con la profesora (Espacio) · 🤝 misión junto a la puerta',
    ingles: '🗣️ Aula de Inglés · habla con el profesor (Espacio) · 🤝 misión junto a la puerta',
    enfermeria: '🏥 Enfermería · misiones de primeros auxilios · 💚 DEA y RCP · salida ↓',
    edfisica: '🏃 Gimnasio · habla con la profesora (Espacio) · 🤝 misión junto a la puerta',
    computacion: '💻 Computación · ensayos y pruebas en los computadores (Espacio) · salida ↓',
    camping: '🏕️ Camping · lago, carpas y fogata (Espacio) · ↖ 🏡 granja de mascotas · ↓ laberinto',
    granja: '🏡 Granja · el 🧑‍🌾 granjero cuida a tus mascotas (Espacio) · ↓ camping',
    sala: '📐 Matemática · muévete con flechas o WASD · Espacio para hablar · 🤝 misión junto a la puerta',
    nave_pasillo: '🚀 Nave · pasillo · puertas a todas las salas de la nave',
    meditacion: '🧘 Rincón de calma · medita en la terraza (Espacio) · ↑ laberinto',
    lenguaje: '📖 Aula de Lenguaje · habla con la profesora (Espacio) · 🤝 misión junto a la puerta',
    biblioteca: '📚 Biblioteca · Espacio frente a un estante para sacar guías · salida ↓',
    recepcion: '🛎️ Recepción · habla con la señora Patricia · ↑ salida · ↓ patio',
    psicopedagogia: '🧩 Psicopedagogía · juegos para aprender · habla con las profesoras · salida ↓',
    pasillo_compu: '💻 Pasillo de computación · sigue las flechas ← · → patio',
    medios: '🎬 Pasillo de Medios · sigue las flechas → Sala Audiovisual · ↑ hall',
    sala_estudio: '📚 Sala de estudio · silencio, conversa bajito · salida ↑',
    convivencia: '🤝 Convivencia escolar · habla con el profesor Rodrigo · salida ↑',
    antejardin: '🌳 Antejardín · ↑ portón a la calle · ↓ recepción'
  };
  const MAX = 100;
  function recortar(h) {                                        // para lugares que no están en la lista
    const partes = String(h).split(' · ');
    if (h.length <= MAX || partes.length < 3) return h;
    const salida = partes.slice(1).reverse().find(t => /salida|vuelve|volver|←|→|↑|↓/i.test(t));
    let out = partes[0] + ' · ' + partes[1];
    if (salida && salida !== partes[1] && (out + ' · ' + salida).length <= MAX + 20) out += ' · ' + salida;
    return out;
  }
  Object.keys(MAPS).forEach(k => {
    const m = MAPS[k]; if (!m || typeof m.hint !== 'string') return;
    const c = CORTAS[k];
    m.hint = typeof c === 'function' ? c(m.hint) : c || recortar(m.hint);
  });
  try { const el = document.getElementById('hint'); if (el && typeof cur !== 'undefined' && MAPS[cur]) el.textContent = MAPS[cur].hint; } catch (e) {}
  window.AYUDAS_CORTAS = CORTAS;
})();
