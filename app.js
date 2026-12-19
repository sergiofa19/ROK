/* =====================================================================
   RoK · Biblia y Centro de Mando  —  app.js
   Estructura:  1) DATOS   2) UTILIDADES   3) MÓDULOS   4) CHAT   5) ARRANQUE
   Para ampliar: añade objetos a DATA.commanders, DATA.pairings,
   DATA.events, DATA.glossary, DATA.kb (respuestas del chat local), etc.
   Nota: las cifras exactas cambian con los parches; los datos marcados
   con verify:true no pudieron contrastarse del todo: revísalos en el juego.
   ===================================================================== */
'use strict';

/* =====================================================================
   1) DATOS
   ===================================================================== */
const DATA = {};

/* ---------- Ayuntamiento (CH) ----------
   Requisitos APROXIMADOS: nivel necesario = (CH objetivo - 1 - offset).
   Ajusta 'from' y 'offset' si el juego cambia algo. */
DATA.buildings = [
  { id: 'wall',      name: 'Muralla',                   icon: '🧱', critical: true,  note: 'Requisito en todos los saltos desde CH3: es la ruta crítica. Empieza siempre por ella.' },
  { id: 'tavern',    name: 'Taberna',                   icon: '🍺', critical: true,  note: 'Requisito en todos los saltos desde CH6.' },
  { id: 'quarry',    name: 'Cantera',                   icon: '🪨', critical: true,  note: 'Requisito en todos los saltos desde CH6.' },
  { id: 'academy',   name: 'Academia',                  icon: '🎓', critical: true,  note: 'Aparece cada pocos niveles; sin ella no avanzas en investigación.' },
  { id: 'hospital',  name: 'Hospital',                  icon: '🏥', critical: true,  note: 'Capacidad de curación. Mantén los hospitales al nivel exigido.' },
  { id: 'storehouse',name: 'Almacén',                   icon: '📦', critical: false, note: 'Sube la protección de recursos.' },
  { id: 'scout',     name: 'Campamento de Exploración', icon: '🧭', critical: false, note: 'Exploración de niebla y cofres.' },
  { id: 'lumber',    name: 'Aserradero',                icon: '🪵', critical: false, note: 'Producción de madera.' },
  { id: 'archery',   name: 'Campo de Tiro',             icon: '🏹', critical: false, note: 'Entrena arqueros.' },
  { id: 'farm',      name: 'Granja',                    icon: '🌾', critical: false, note: 'Producción de comida.' },
  { id: 'barracks',  name: 'Cuartel',                   icon: '⚔️', critical: false, note: 'Entrena infantería.' },
  { id: 'stable',    name: 'Establo',                   icon: '🐎', critical: false, note: 'Entrena caballería.' },
  { id: 'siege',     name: 'Taller de Asedio',          icon: '🛠️', critical: false, note: 'Entrena asedio.' },
  { id: 'alliance',  name: 'Centro de Alianza',         icon: '🤝', critical: false, note: 'Ayudas, regalos y tecnología de alianza.' },
  { id: 'trading',   name: 'Puesto Comercial',          icon: '⚖️', critical: false, note: 'Intercambio de recursos.' },
  { id: 'mine',      name: 'Mina de Oro',               icon: '🪙', critical: false, note: 'Producción de oro.' }
];

/* Guía de subida de Ayuntamiento (correo de alianza "ch guide").
   Clave = CH al que quieres subir. Cada item es [edificio, nivel]; si no se indica nivel,
   es CH objetivo - 1. Si falta un CH en esta tabla, la web lo avisa: añádelo aquí. */
DATA.chGuideSource = 'Fuente: guía de alianza ("ch guide", 2026/12/06). Nivel de cada edificio = CH objetivo − 1, salvo que se indique otro.';
(function () {
  const base = [['quarry'], ['tavern'], ['wall']];
  DATA.chGuide = {
    2:  { items: [['lumber'], ['archery'], ['scout']] },
    3:  { items: [['wall', 2]] },
    4:  { items: [['wall', 3]] },
    5:  { items: [['hospital', 4], ['wall']] },
    6:  { items: [['quarry', 5], ['tavern', 5], ['wall'], ['scout', 5]] },
    7:  { items: [...base, ['storehouse']] },
    8:  { items: [...base, ['farm', 7], ['barracks', 7]] },
    9:  { items: [...base, ['alliance', 8]] },
    10: { items: [...base, ['academy', 9]] },
    11: { items: [...base, ['quarry', 10], ['stable', 10], ['hospital', 10]] },
    12: { items: [...base, ['storehouse', 11]] },
    13: { items: [...base, ['lumber', 12], ['archery', 12]] },
    14: { items: [...base, ['alliance', 13], ['mine', 13], ['trading']] },
    15: { items: [...base, ['scout']] },
    16: { items: [...base, ['academy']] },
    17: { items: [...base, ['farm', 16], ['barracks', 16], ['hospital']] },
    18: { items: [...base, ['storehouse']] },
    19: { items: [...base, ['quarry', 18], ['stable']] },
    20: { items: [...base, ['alliance']] },
    21: { items: [...base, ['academy']] },
    22: { items: [...base, ['lumber', 21], ['archery', 21], ['hospital', 21]] },
    23: { items: [...base, ['storehouse']] },
    24: { items: [...base, ['siege']] },
    25: { items: [...base, ['mine'], ['trading']], note: 'Según la guía, este salto también cuesta 2.000 gemas para el plano (blueprint).' }
  };
})();

DATA.chNotes = [
  { ch: '2-5',   text: 'Aserradero, Campo de Tiro y Campamento de Exploración para CH2; después Muralla (nv 2-4) y Hospital 4. La Muralla manda desde CH3.' },
  { ch: '6-13',  text: 'Cantera, Taberna y Muralla se suben en cada salto; cada nivel añade un edificio extra (Almacén, Granja, Cuartel, Centro de Alianza, Academia, Establo, Hospital); CH13 pide Aserradero y Campo de Tiro a nv 12.' },
  { ch: '14-21', text: 'Siguen Cantera, Taberna y Muralla en todos los saltos; el extra alterna Centro de Alianza, Puesto Comercial, Campamento, Academia, Granja/Cuartel/Hospital, Almacén y Establo.' },
  { ch: '22-25', text: 'CH22 pide Aserradero, Campo de Tiro y Hospital a nv 21; CH24 el Taller de Asedio; CH25 Mina de Oro y Puesto Comercial más 2.000 gemas para el plano (según la guía).' }
];

DATA.daily = [
  { id: 'quests',    t: 'Misiones diarias',            tip: 'Completa y reclama el cofre de actividad (100 puntos).' },
  { id: 'expedition',t: 'Expedición / eventos diarios',tip: 'Si tu reino tiene eventos de tareas activos, haz las tareas gratuitas.' },
  { id: 'vip',       t: 'VIP diario',                  tip: 'Reclama el cofre VIP y los puntos VIP del día.' },
  { id: 'tavern',    t: 'Taberna: cofre plateado gratis', tip: 'Cada día cuando esté disponible; suma esculturas y llaves.' },
  { id: 'barbs',     t: 'Bárbaros con la Acción (AP)', tip: 'Gasta el AP en bárbaros adecuados a tu nivel; aprovecha los eventos que puntúan bárbaros.' },
  { id: 'farm',      t: 'Recolección en granjas',      tip: 'Marchas siempre recolectando, o enviadas a runas/recursos cuando no estés.' },
  { id: 'helps',     t: 'Ayudas de alianza',           tip: 'Pulsa "Ayuda" y pide ayuda en cada construcción/investigación.' },
  { id: 'donate',    t: 'Donar a tecnología de alianza', tip: 'Tus donaciones diarias gratis suben la tecnología de alianza.' },
  { id: 'buildings', t: 'Recoger recursos/construir',  tip: 'No dejes las colas de construcción, investigación o entrenamiento vacías.' },
  { id: 'gifts',     t: 'Regalos de alianza y tienda', tip: 'Reclama regalos y compra lo gratis/barato de la tienda de alianza.' }
];

/* ---------- Comandantes ----------
   type: infantry | cavalry | archer | mixed | gather
   roles (códigos): open | rally | garrison | pve | gather | fast
   skill: orden de habilidades (ej. '5511'); la pericia se desbloquea al tener las 4 al máx.
   verify:true => dato por contrastar en el juego. */
DATA.roleLabels = { open: 'Campo abierto', rally: 'Rally', garrison: 'Guarnición', pve: 'PvE / Bárbaros', gather: 'Recolección', fast: 'Marcha rápida' };
DATA.typeLabels = { infantry: 'Infantería', cavalry: 'Caballería', archer: 'Arquería', mixed: 'Mixto / Liderazgo', gather: 'Recolección' };
DATA.seasonLabels = { kvk1: 'KvK 1', kvk2: 'KvK 2', kvk3: 'KvK 3', soc: 'Conquista' };

DATA.commanders = [
  { id: 'sun-tzu', name: 'Sun Tzu', rarity: 'epic', type: 'infantry', tags: ['Infantería', 'Guarnición', 'Habilidad'],
    roles: ['open', 'garrison'], seasons: ['kvk1'], skill: '5111',
    why: 'Comandante inicial de China y base de infantería F2P: aguanta en primera línea mientras tu economía crece.',
    notes: ['Ideal para tu primera marcha de infantería y para guarnición temprana.', 'Cuando tengas un legendario de infantería, pasa a Sun Tzu a secundario o a guarnición.'] },

  { id: 'bjorn', name: 'Bjorn Ironside', rarity: 'epic', type: 'infantry', tags: ['Infantería', 'Habilidad', 'Ataque'],
    roles: ['open'], seasons: ['kvk1', 'kvk2'], skill: '5111',
    why: 'Épico de infantería para campo abierto y ataques a ciudades: genera ira con su activa y aplica debilitaciones. Su mejor pareja es Sun Tzu.',
    notes: ['Sube pronto la habilidad 1: su pasiva "Booming Warsong" la potencia.', 'Según las guías, no merece la pena como líder de rally en servidores veteranos.', 'Para jugadores nuevos se recomienda el árbol de infantería (más aguante); el de Habilidad/Ataque busca más daño explosivo.', 'Parejas citadas: Sun Tzu (la mejor), Boudica (añade curación) y Eulji Mundeok.'] },

  { id: 'aethelflaed', name: 'Æthelflæd', rarity: 'legendary', type: 'mixed', tags: ['Liderazgo', 'Pacificación', 'Apoyo'],
    roles: ['open', 'rally', 'pve'], seasons: ['kvk1', 'kvk2'], skill: '5511',
    why: 'Apoyo de liderazgo que sirve para cualquier tropa: aplica debilitaciones y mejora a la marcha, también útil contra bárbaros.',
    notes: ['Su valor está en el debuff antes del golpe fuerte de la pareja.', 'Funciona como secundaria en casi cualquier marcha.'] },

  { id: 'martel', name: 'Charles Martel', rarity: 'legendary', type: 'infantry', tags: ['Infantería', 'Guarnición', 'Defensa'],
    roles: ['garrison', 'open'], seasons: ['kvk1', 'kvk2'], skill: '5511',
    why: 'Muro defensivo de infantería: gran aguante para guarnición y para ser tanque de la marcha.',
    notes: ['Con Richard I forma una guarnición de infantería muy sólida.', 'Sus habilidades de guarnición no siempre aplican a fortalezas de alianza: lee la descripción.'] },

  { id: 'richard', name: 'Richard I', rarity: 'legendary', type: 'infantry', tags: ['Infantería', 'Guarnición', 'Defensa'],
    roles: ['garrison', 'open'], seasons: ['kvk2', 'kvk3', 'soc'], skill: '5511',
    why: 'Infantería defensiva con debilitación al enemigo: mantiene vivo al grupo y reduce el daño rival.',
    notes: ['En campo abierto se combina con Alejandro Magno ("marcha cebo" de Conquista).', 'Muy usado como secundaria para añadir aguante.'] },

  { id: 'ysg', name: 'Yi Seong-Gye (YSG)', rarity: 'legendary', type: 'archer', tags: ['Arquería', 'Guarnición', 'Habilidad'],
    roles: ['rally', 'garrison', 'open'], seasons: ['kvk1', 'kvk2'], skill: '5511',
    why: 'Arquero clásico: sirve para rally y para guarnición. Es la primera meta de arqueros para muchos jugadores.',
    notes: ['Equipa para daño de arquería cuando lideras y para aguante en guarnición.'] },

  { id: 'minamoto', name: 'Minamoto no Yoshitsune (Mina)', rarity: 'legendary', type: 'cavalry', tags: ['Caballería', 'Pacificación', 'Habilidad'],
    roles: ['fast', 'open', 'pve'], seasons: ['kvk1', 'kvk2'], skill: '5511',
    why: 'Caballería rápida: excelente para runas, bárbaros y unirse pronto a rallies. Funciona en PvE y PvP.',
    notes: ['En tu lista aparece como "Mina": aquí la interpreto como Minamoto.', 'Con Cao Cao hace la pareja de caballería rápida clásica.'] },

  { id: 'caocao', name: 'Cao Cao', rarity: 'legendary', type: 'cavalry', tags: ['Caballería', 'Pacificación', 'Movilidad'],
    roles: ['fast', 'pve', 'open'], seasons: ['kvk1', 'kvk2'], skill: '5111',
    why: 'Velocidad de marcha y movilidad: tu marcha de transporte, de runas y de unirse a rallies en tiempo.',
    notes: ['Basta con la 1.ª habilidad al máximo para empezar a rendir.', 'Pasa a secundaria cuando tengas un principal mejor.'] },

  { id: 'baibars', name: 'Baibars', rarity: 'epic', type: 'cavalry', tags: ['Caballería', 'Conquista', 'Habilidad'],
    roles: ['rally', 'open'], seasons: ['kvk1'], skill: '5111',
    why: 'Épico de caballería ofensivo: buena opción F2P para sumar daño en rallies tempranos.',
    notes: ['Se combina bien con Pelagius para una marcha de caballería de bajo coste.'] },

  { id: 'pelagius', name: 'Pelagius', rarity: 'epic', type: 'cavalry', tags: ['Caballería', 'Guarnición', 'Habilidad'],
    roles: ['open', 'garrison'], seasons: ['kvk1'], skill: '5111',
    why: 'Épico de caballería con defensa/ataque rápido. Existe también una versión legendaria más reciente: aquí describo el épico clásico.',
    notes: ['Comandante inicial de España; uno de los mejores iniciales por su rendimiento PvE/PvP.'] },

  { id: 'joan', name: 'Juana de Arco (Joan of Arc)', rarity: 'epic', type: 'gather', tags: ['Integración', 'Recolección', 'Apoyo'],
    roles: ['gather', 'rally'], seasons: ['kvk1', 'kvk2'], skill: '5111',
    why: 'Recolectora excelente que además sirve como secundaria de apoyo en combate.',
    notes: ['Si la usas como principal de combate, no gastes puntos en su árbol de recolección.', 'Existe una versión "Prime" legendaria muy fuerte en caballería (meta actual): verifica su ficha.'] },

  { id: 'lohar', name: 'Lohar', rarity: 'epic', type: 'mixed', tags: ['Integración', 'Pacificación', 'Apoyo'],
    roles: ['pve'], seasons: ['kvk1'], skill: '5111',
    why: 'Especialista en bárbaros: para farmear experiencia y fuertes con coste de AP bajo.',
    notes: ['Para fuertes y lugares sagrados, usa tus dos mejores pacificadores juntos.'] },

  { id: 'boudica', name: 'Boudica', rarity: 'epic', type: 'mixed', tags: ['Integración', 'Pacificación', 'Habilidad'],
    roles: ['pve'], seasons: ['kvk1'], skill: '5111',
    why: 'Pacificadora de PvE para bárbaros y fuertes, base de tu economía de experiencia.',
    notes: ['La versión "Prime" legendaria es muy usada en campo abierto (verifica su ficha actual).'] },

  { id: 'scipio', name: 'Escipión Africano (Scipio)', rarity: 'epic', type: 'mixed', tags: ['Liderazgo', 'Conquista', 'Ataque'],
    roles: ['rally'], seasons: ['kvk1'], skill: '5111',
    why: 'Fácil de conseguir y muy eficaz para atacar ciudades y estructuras en rallies tempranos.',
    notes: ['Elección sencilla para ataques a ciudades en early game.'] },

  { id: 'scipio-prime', name: 'Escipión Prime', rarity: 'legendary', type: 'infantry', tags: ['Infantería', 'Habilidad', 'Apoyo'],
    roles: ['open'], seasons: ['kvk3', 'soc'], skill: '5511',
    why: 'Infantería de campo abierto: su fuerza está en el árbol de Infantería, y el de Apoyo añade ira y curación. Se recomienda una marcha de infantería completa.',
    notes: ['Parejas citadas: Guan Yu, Alejandro Magno, Trajano, Cheok Jun-Gyeong y Honda Tadakatsu.', 'Rejuvenate (Apoyo) solo necesita 2 puntos: da mucha ira.', 'La guía no indica orden de habilidades: sube la 1.ª y desbloquea el resto según tengas esculturas.'] },

  { id: 'nevsky', name: 'Alejandro Nevsky', rarity: 'legendary', type: 'cavalry', tags: ['Caballería', 'Versatilidad', 'Habilidad'],
    roles: ['open', 'rally'], seasons: ['kvk3', 'soc'], skill: '5511',
    why: 'Caballería de campo abierto: valoración 5/5 en campo abierto, 4/5 en rally y 3/5 defendiendo. Se usa mucho como secundario; su pareja de referencia es Juana de Arco Prime.',
    notes: ['Build: daño de habilidad y generación de ira para ciclar las activas.', 'Para rally se cita con Xiang Yu o Chandragupta Maurya; en campo abierto, cualquier comandante de caballería.', 'La guía no da orden de habilidades: usa el estándar 5511.'] },

  { id: 'guanyu', name: 'Guan Yu', rarity: 'legendary', type: 'infantry', tags: ['Infantería', 'Conquista', 'Habilidad'],
    roles: ['open', 'rally'], seasons: ['kvk2', 'kvk3', 'soc'], skill: '5111',
    why: 'Silencia y hace daño explosivo: rompe los ciclos de habilidades enemigos.',
    notes: ['Con empezar por la 1.ª habilidad a 5 ya rinde.', 'En Conquista la infantería ha perdido peso frente a caballería y arqueros.'] },

  { id: 'liuche', name: 'Liu Che', rarity: 'legendary', type: 'infantry', tags: ['Infantería', 'Versatilidad', 'Ataque'],
    roles: ['open'], seasons: ['kvk3', 'soc'], skill: '5511',
    why: 'Infantería pensada para grandes peleas de campo abierto, no para guarnición ni rally. Su árbol de talentos es relativamente débil, por lo que muchas guías lo usan como secundario.',
    notes: ['Parejas citadas: Gorgo (la mejor), Escipión Prime, y como principal a Sargón el Grande o Guan Yu.', 'La guía no indica orden de habilidades: usa el estándar 5511.'] },

  { id: 'zhuge', name: 'Zhuge Liang', rarity: 'legendary', type: 'archer', tags: ['Arquería', 'Habilidad', 'Por confirmar'],
    roles: ['open', 'rally'], seasons: ['kvk3', 'soc'], skill: '5511', verify: true,
    why: 'Arquero de campo abierto: su árbol de Habilidad genera ira para ciclar la activa. La guía recomienda una marcha de arqueros completa.',
    notes: ['Orden según la guía: activa a 5, 2 estrellas; habilidad 2 a 5, 3 estrellas; a 4 estrellas desbloquea la 4.ª pero no la subas todavía (5511).', 'Build de campo abierto: Rejuvenate, luego Feral Nature, árbol de Arquería (Venomous Sting) y el resto en Full Quiver y Razor Sharp.', 'Parejas citadas: Boudica Prime (con Zhuge de secundario), Henry (Zhuge de principal), Cyrus el Grande, YSG y Nabucodonosor.', 'No pude confirmar la tercera rama de su árbol.'] },

  { id: 'alexander', name: 'Alejandro Magno', rarity: 'legendary', type: 'infantry', tags: ['Infantería', 'Versatilidad', 'Ataque'],
    roles: ['open', 'fast'], seasons: ['kvk3', 'soc'], skill: '5551',
    why: 'Infantería ofensiva con bono de velocidad de marcha en el mapa; con Richard I forma la marcha "cebo" de Conquista.',
    notes: ['Necesita tres habilidades al máximo antes de brillar: planifica esculturas.'] },

  { id: 'constantine', name: 'Constantino I', rarity: 'legendary', type: 'infantry', tags: ['Infantería', 'Guarnición', 'Apoyo'],
    roles: ['garrison', 'open'], seasons: ['kvk2', 'kvk3'], skill: '5511',
    why: 'Secundario de infantería con aguante y apoyo: encaja con comandantes que necesitan sobrevivir.',
    notes: ['Rinde mejor como secundario que como principal.'] },

  { id: 'joan-prime', name: 'Juana de Arco Prime', rarity: 'legendary', type: 'cavalry', tags: ['Caballería', 'Apoyo', 'Habilidad'],
    roles: ['open'], seasons: ['kvk3', 'soc'], skill: '5511',
    why: 'Caballería de "cañón de cristal": mucho daño directo y poca defensa. Se recomienda una marcha de caballería completa.',
    notes: ['Orden según la guía: activa a 5, 2 estrellas; habilidad 2 a 5, 3 estrellas; a 4 estrellas desbloquea la 4.ª y luego la pericia (5511).', 'Talentos: solo 2 puntos en Rejuvenate (Apoyo) y el resto en el árbol de Caballería; Emergency Protection es útil.', 'Parejas citadas: Alejandro Nevsky (la favorita del autor), Xiang Yu (más daño, sin defensa), Honda Tadakatsu y Mehmed II.'] },

  { id: 'cleopatra', name: 'Cleopatra VII', rarity: 'legendary', type: 'gather', tags: ['Integración', 'Recolección', 'Apoyo'],
    roles: ['gather'], seasons: ['kvk1', 'kvk2'], skill: '1500',
    why: 'Recolectora legendaria: solo vale la pena subir su habilidad de recolección y su árbol de recolección.',
    notes: ['No uses esculturas en habilidades de combate.'] },

  { id: 'keira', name: 'Keira', rarity: 'epic', type: 'archer', tags: ['Arquería', 'Pacificación', 'Habilidad'],
    roles: ['pve', 'open'], seasons: ['kvk1', 'kvk2'], skill: '5111',
    why: 'Arquera de PvE accesible; se cita junto a Boudica Prime como combinación de campo abierto.',
    notes: ['Buena opción de bajo coste para farmear bárbaros.'] },

  { id: 'nebuchadnezzar', name: 'Nabucodonosor II', rarity: 'legendary', type: 'archer', tags: ['Arquería', 'Conquista', 'Habilidad'],
    roles: ['rally', 'open'], seasons: ['kvk3', 'soc'], skill: '5511',
    why: 'Arquero pensado para rallies (valoración 5/5 en rally y campo abierto, 4/5 en defensa), muy eficaz en Arca de Osiris y KvK.',
    notes: ['Tiene dos builds: Rally (atacar objetivos y ciudades) y PvP (campo abierto, combina daño de habilidad y estadísticas de arquería).', 'Pareja citada como la mejor: Cyrus el Grande; también YSG para peleas grandes. Evitar a Tomyris.', 'La guía no da orden de habilidades: usa el estándar 5511.'] },
];

/* Nodos concretos citados por las guías (nombres en inglés, como las guías los citan). Añade aquí más por id de comandante. */
DATA.commanderNodes = {
  bjorn: [
    'Árbol de Infantería (build recomendada a jugadores nuevos, más aguante): Fleet of Foot, Elite Soldiers y Snare of Thorns.',
    'Árbol de Habilidad: debuffs frecuentes y generación de ira para ciclar la activa.',
    'Árbol de Ataque (build de daño): prioriza Rejuvenate y después Feral Nature.',
    'La build de rally no merece la pena según la guía.'
  ],
  zhuge: [
    'Campo abierto: Rejuvenate → Feral Nature → Venomous Sting (árbol de Arquería); los puntos sobrantes a Full Quiver y Razor Sharp.',
    'Rally: parecida, pero invirtiendo en Razor Sharp y sin Feral Nature.'
  ],
  'joan-prime': [
    'Solo 2 puntos en Rejuvenate (árbol de Apoyo): un tercer punto genera ira por encima del tope.',
    'Emergency Protection es un nodo útil.',
    'El resto de puntos, en el árbol de Caballería.'
  ],
  'scipio-prime': [
    'Build principal: algo de ira y apoyo, y la mayoría de puntos en el árbol de Infantería. Rejuvenate solo necesita 2 puntos.',
    'Con un comandante curador: Counterattack y Healing Elixir (Habilidad) y una inversión más corta en Infantería.',
    'Alternativa de apoyo: igual pero sin Snare of Thorns.'
  ]
};

/* Plantillas genéricas de talentos (74 puntos orientativos a nivel 60).
   split = [árbol rojo (tropa), amarillo (rol), azul (estilo de combate)] */
DATA.talentTemplates = {
  open:     { label: 'Campo abierto', split: [41, 33, 0],
    r: { key: ['Ataque, defensa y salud de tu tropa (nodos grandes del final)', 'Daño a la tropa que contrarresta la tuya'], avoid: ['Nodos de recolección o de PvE puro'] },
    y: { key: ['Nodos de daño de habilidad o reducción de daño recibido', 'Velocidad de marcha si es tu marcha móvil'], avoid: ['Bono de recolección'] },
    b: { key: ['Solo si tu 3.er árbol es Habilidad: generación de ira y daño de habilidad'], avoid: ['Nodos de ciudad / guarnición'] } },
  rally:    { label: 'Rally / ataque a estructuras', split: [41, 33, 0],
    r: { key: ['Ataque y daño de tropa del árbol principal'], avoid: ['Defensa de guarnición'] },
    y: { key: ['Nodos de Conquista: daño contra estructuras y capacidad de marcha'], avoid: ['Pacificación'] },
    b: { key: ['Daño de habilidad o apoyo según el comandante'], avoid: [] } },
  garrison: { label: 'Guarnición', split: [41, 33, 0],
    r: { key: ['Salud y defensa de tu tropa', 'Reducción de daño recibido'], avoid: ['Ataque ofensivo puro'] },
    y: { key: ['Nodos de Guarnición: defensa de ciudad y de estructuras'], avoid: ['Conquista'] },
    b: { key: ['Defensa o habilidad según el comandante'], avoid: [] } },
  pve:      { label: 'Bárbaros / Fuertes', split: [0, 41, 33],
    r: { key: [], avoid: ['No inviertas aquí: PvE rinde más en amarillo y azul'] },
    y: { key: ['Pacificación: daño a bárbaros, experiencia y reducción de coste de AP'], avoid: [] },
    b: { key: ['Habilidad o Ataque que mejoren el daño a bárbaros'], avoid: [] } },
  fast:     { label: 'Marcha rápida', split: [20, 41, 13],
    r: { key: ['Velocidad de marcha de la tropa'], avoid: ['Ataque o defensa puros'] },
    y: { key: ['Movilidad o Pacificación con velocidad de marcha'], avoid: [] },
    b: { key: ['Movilidad (velocidad) si tu comandante la tiene'], avoid: [] } },
  gather:   { label: 'Recolección', split: [0, 37, 0],
    r: { key: [], avoid: ['Nada: no gastes puntos fuera de Recolección'] },
    y: { key: ['Recolección: velocidad de recolección y carga; llega hasta el nodo "Herramientas superiores" (aprox. 37 puntos)'], avoid: [] },
    b: { key: [], avoid: ['El resto de puntos no aporta a un recolector'] } }
};

DATA.gear = {
  infantry: { f2p: ['Equipo morado con bonificación de set (infantería)', 'Prioriza: arma, casco y pecho, que dan más estadística', 'Joyas de nivel medio con salud o defensa'], best: ['Set legendario completo con bono de infantería', 'Accesorios con efecto especial para rally o guarnición', 'Mejora piezas hasta el máximo con materiales de forja'] },
  cavalry:  { f2p: ['Equipo morado de set de caballería', 'Prioriza ataque y velocidad de marcha en las botas', 'Joyas con ataque'], best: ['Set legendario de caballería completo', 'Accesorios que reduzcan el daño de habilidad o aumenten el de caballería', 'Mejora total con piezas iridiscentes'] },
  archer:   { f2p: ['Equipo morado de set de arquería', 'Prioriza ataque y daño de habilidad', 'Joyas con ataque'], best: ['Set legendario de arquería con efectos especiales', 'Accesorios de daño de habilidad', 'Piezas iridiscentes de las mejores estadísticas'] },
  mixed:    { f2p: ['Equipo de bono "todas las tropas" o de pacificación para PvE', 'Prioriza bonos de experiencia y daño a bárbaros', 'Piezas baratas de la forja diaria'], best: ['Set legendario de liderazgo o de rally', 'Accesorios con efecto de campo', 'Pieza que dé daño contra bárbaros si farmeas'] },
  gather:   { f2p: ['Equipo normal que aumente la velocidad de recolección', 'Prioriza las piezas más baratas'], best: ['Piezas de recolección especializadas (solo para recolectores principales)'] }
};

/* ---------- Parejas de marchas ----------
   tier: f2p | meta     stages: kvk1 | kvk2 | kvk3 | soc */
DATA.pairings = [
  { id: 'p1', stages: ['kvk1'], troop: 'infantry', tier: 'f2p', mode: 'Campo abierto / guarnición', primary: 'Sun Tzu', secondary: 'Escipión Africano',
    why: 'Sun Tzu aguanta en primera línea y Escipión añade bonos de liderazgo para cualquier tropa. Ambos son épicos: perfecta para empezar sin gastar.',
    avoid: 'No pongas a Sun Tzu en solitario contra rallies de legendarios: es una marcha de transición, no de final de juego.' },
  { id: 'p2', stages: ['kvk1'], troop: 'cavalry', tier: 'f2p', mode: 'Campo abierto / rally join', primary: 'Pelagius', secondary: 'Baibars',
    why: 'Dos épicos de caballería: movilidad, rapidez para unirte a rallies y daño decente. Sus bonos de caballería se suman.',
    avoid: 'No los hagas tu marcha principal más allá de KvK1: sustitúyelos en cuanto tengas un legendario.' },
  { id: 'p3', stages: ['kvk1', 'kvk2'], troop: 'archer', tier: 'f2p', mode: 'Campo abierto / PvE', primary: 'Hermann', secondary: 'Kusunoki Masashige',
    why: 'Pareja de arquería épica accesible: sirve para fuertes bárbaros, PvE y campo abierto de bajo coste. Verifica sus fichas en el juego.',
    avoid: 'Evita gastar esculturas legendarias en ellos: son de transición.', verify: true },
  { id: 'p4', stages: ['kvk1', 'kvk2'], troop: 'pve', tier: 'f2p', mode: 'Bárbaros y fuertes', primary: 'Lohar', secondary: 'Boudica',
    why: 'Dos pacificadores con daño a bárbaros: se apilan los pasivos de daño y de experiencia, ideal para farmear niveles y fuertes con poco AP.',
    avoid: 'No uses un pacificador junto a un comandante de rally de ciudades: pierdes los pasivos de bárbaros.' },
  { id: 'p5', stages: ['kvk1', 'kvk2'], troop: 'gather', tier: 'f2p', mode: 'Recolección', primary: 'Recolector de bajo rango (Constance / Šárka / Gaius Marius)', secondary: 'Juana de Arco o Cleopatra VII',
    why: 'Un recolector barato como principal maximiza antes los talentos de recolección, y un legendario/épico de recolección como secundario suma velocidad extra.',
    avoid: 'No subas habilidades de combate de un recolector puro: es desperdiciar esculturas.' },
  { id: 'p6', stages: ['kvk1', 'kvk2'], troop: 'cavalry', tier: 'meta', mode: 'Marcha rápida', primary: 'Cao Cao', secondary: 'Minamoto no Yoshitsune',
    why: 'Las dos mejores velocidades de marcha de caballería: runas, rallies y respuestas relámpago. Una marcha rápida aporta más de lo que se ve.',
    avoid: 'No las mandes de frente contra marchas de infantería con aguante: sirven para movilidad, no para tanquear.' },
  { id: 'p7', stages: ['kvk1', 'kvk2'], troop: 'infantry', tier: 'meta', mode: 'Guarnición', primary: 'Charles Martel', secondary: 'Richard I',
    why: 'Ambos son infantería con árbol de Guarnición y Defensa: aguantan y debilitan al atacante, base de tus defensas de ciudad y estructuras.',
    avoid: 'Lee las habilidades: algunas de guarnición no valen en fortalezas de alianza.' },
  { id: 'p8', stages: ['kvk2', 'kvk3'], troop: 'archer', tier: 'meta', mode: 'Rally / guarnición', primary: 'Yi Seong-Gye (YSG)', secondary: 'Hermann',
    why: 'YSG aporta daño y estabilidad; Hermann añade soporte de arquería. Es una pareja versátil para rally y defensa.',
    avoid: 'No la uses con tropa mezclada: ambos necesitan tropas de arquería puras.', verify: true },
  { id: 'p9', stages: ['kvk2'], troop: 'mixed', tier: 'f2p', mode: 'Campo abierto / apoyo', primary: 'Comandante de daño de tu tropa', secondary: 'Æthelflæd',
    why: 'Æthelflæd aplica debilitaciones antes del golpe fuerte del principal: el enemigo recibe más daño sin que tú cambies de principal.',
    avoid: 'No la pongas con comandantes que necesiten ira rápida si no sabes cuándo se activa su debuff.' },
  { id: 'p10', stages: ['kvk3', 'soc'], troop: 'infantry', tier: 'meta', mode: 'Campo abierto', primary: 'Alejandro Magno', secondary: 'Richard I',
    why: 'Combinación llamada "marcha cebo" en Conquista: Richard aguanta y debilita, Alejandro lidera el daño con alta velocidad de marcha en el mapa.',
    avoid: 'Alejandro necesita tres habilidades al máximo para brillar: no lo uses a medias.' },
  { id: 'p11', stages: ['kvk3', 'soc'], troop: 'infantry', tier: 'meta', mode: 'Campo abierto', primary: 'Guan Yu', secondary: 'Escipión Prime',
    why: 'Guan Yu silencia y hace daño explosivo (rompe el ciclo de habilidades rival); Escipión Prime añade daño sostenido y una marcha de infantería completa que aguanta mejor.',
    avoid: 'La infantería rinde menos que caballería/arquería en Conquista: no la hagas tu única marcha.' },
  { id: 'p12', stages: ['kvk3', 'soc'], troop: 'cavalry', tier: 'meta', mode: 'Campo abierto', primary: 'Juana de Arco Prime', secondary: 'Alejandro Nevsky',
    why: 'Se cita como "pareja perfecta": Juana pone mucho daño directo y Nevsky aporta ciclo de ira y versatilidad en campo abierto. Con Honda Tadakatsu o Mehmed II ganas aguante.',
    avoid: 'Juana es un cañón de cristal: sin defensa, no la dejes sola en primera línea contra marchas con mucho daño.' },
  { id: 'p13', stages: ['kvk3', 'soc'], troop: 'archer', tier: 'meta', mode: 'Campo abierto', primary: 'Zhuge Liang', secondary: 'Nabucodonosor II',
    why: 'Zhuge genera ira con su árbol de Habilidad para ciclar la activa; Nabucodonosor encaja como secundario de arquería.',
    avoid: 'No uses un árbol que no genere ira: pierdes el ciclo de la activa. Esta pareja aparece en un listado de la comunidad; otras guías prefieren a Zhuge como secundario.', verify: true },
  { id: 'p14', stages: ['kvk3', 'soc'], troop: 'archer', tier: 'meta', mode: 'Campo abierto', primary: 'Boudica Prime', secondary: 'Zhuge Liang',
    why: 'La guía de Zhuge la llama "pareja perfecta": la debilitación de habilidad de Boudica Prime potencia el daño en cadena de Zhuge.',
    avoid: 'Marcha de arqueros completa: no mezcles tropas.' },
  { id: 'p15', stages: ['kvk3', 'soc'], troop: 'infantry', tier: 'meta', mode: 'Guarnición', primary: 'Gorgo', secondary: 'Tokugawa Ieyasu',
    why: 'Se cita como la mejor guarnición actual: Tokugawa suprime habilidades enemigas y Gorgo ofrece aguante.',
    avoid: 'Si no tienes a ambos, utiliza Charles Martel + Richard I.', verify: true },
  { id: 'p16', stages: ['kvk3'], troop: 'infantry', tier: 'f2p', mode: 'Guarnición / apoyo', primary: 'Charles Martel', secondary: 'Constantino I',
    why: 'Constantino aporta apoyo de infantería con aguante; se alinea con el árbol de Guarnición del principal.',
    avoid: 'Constantino rinde más como secundario: no lo pongas de principal con pocas esculturas.' },
  { id: 'p17', stages: ['kvk3', 'soc'], troop: 'archer', tier: 'meta', mode: 'Rally / campo abierto', primary: 'Nabucodonosor II', secondary: 'Cyrus el Grande',
    why: 'Cyrus se cita como la mejor pareja de Nabucodonosor: dos arqueros de daño que aprovechan la misma rama de arquería. Con YSG funciona bien en peleas grandes.',
    avoid: 'No lo emparejes con Tomyris: las guías lo desaconsejan.' },
  { id: 'p18', stages: ['kvk1', 'kvk2'], troop: 'infantry', tier: 'f2p', mode: 'Campo abierto / ataque a ciudades', primary: 'Bjorn Ironside', secondary: 'Sun Tzu',
    why: 'Dos épicos de infantería: Bjorn genera ira y debilita, Sun Tzu aporta aguante. Es la pareja que más citan las guías para Bjorn y no cuesta cabezas doradas.',
    avoid: 'No la uses de líder de rally en servidores veteranos; es una pareja de transición.' },
  { id: 'p19', stages: ['kvk3', 'soc'], troop: 'infantry', tier: 'meta', mode: 'Campo abierto', primary: 'Guan Yu', secondary: 'Liu Che',
    why: 'Liu Che rinde mejor como secundario (su árbol es débil) y encaja en peleas grandes. Gorgo se cita como su mejor pareja alternativa.',
    avoid: 'No pongas a Liu Che de principal en guarnición ni rally: no es su rol.' }
];

/* ---------- Guía por árbol de talentos (fuente: AllClash; nombres de nodos en inglés) ---------- */
DATA.treeByTag = {
  'Infantería': 'infantry', 'Caballería': 'cavalry', 'Arquería': 'archer', 'Liderazgo': 'leadership', 'Integración': 'integration',
  'Conquista': 'conquering', 'Guarnición': 'garrison', 'Recolección': 'gathering', 'Pacificación': 'peacekeeping',
  'Versatilidad': 'versatility', 'Ataque': 'attack', 'Defensa': 'defense', 'Movilidad': 'mobility', 'Habilidad': 'skill', 'Apoyo': 'support'
};
DATA.talentTreesSource = ['AllClash: talentos imprescindibles e inútiles', 'https://www.allclash.com/talent-tree-guide-must-have-talents-useless-talents/'];
DATA.talentTrees = {
  infantry: { name: 'Infantería',
    must: ['Call of the Pack y Double-Headed Axe: el camino más rápido hasta Hold the Line.', 'Undying Fury: aporta ira.'],
    ok: ['Iron Spear y Snare of Thorns son flojos, pero hacen falta para llegar a Elite Soldiers (bono permanente a las tropas).', 'Strong of Body.'],
    avoid: ['Fleet of Foot: poco valor.'],
    note: 'La guía indica que quizá no merezca la pena llenar todo el árbol.' },
  cavalry: { name: 'Caballería',
    must: ['Emblazoned Shield primero: reduce el daño de habilidades que recibes.', 'Equestrian Excellence si cazas en campo abierto.', 'Dragon Saber: bono plano al daño de las tropas.', 'Undying Fury: aporta ira.'],
    ok: ['Halberd: necesario para llegar a Disarm.'],
    avoid: ['Correr a Rallying Cry: solo da un 15% de daño durante unos 10 segundos.'], note: '' },
  archer: { name: 'Arquería',
    must: ['Venomous Sting primero: daño plano de habilidad y algo de velocidad de marcha.', 'Phoenix Tail Arrow, Whistling Arrows y Razor Sharp (ira extra), si tu ejército es solo de arqueros.'],
    ok: ['Sin ejército 100% arquero, solo Razor Sharp, Venomous Sting, Arrows Nocked y Rapid Fire dan su bono completo: reparte ahí los puntos que sobren.'],
    avoid: ['Full Quiver: la guía lo pone por debajo de Razor Sharp.'], note: '' },
  leadership: { name: 'Liderazgo',
    must: ['Hidden Wrath primero.', 'Strategic Prowess: fuerte reducción de daño.', 'Close Formation: ataque extra.'],
    ok: ['Fresh Recruits y Steely Soul ayudan por el camino.', 'Name of the King si lideras rallies; si no, Armed To The Teeth o Armored To The Teeth.'],
    avoid: [], note: '' },
  integration: { name: 'Integración',
    must: [],
    ok: ['Solo interesan la velocidad de marcha y la capacidad de carga para recolectar.'],
    avoid: ['Ares’ Blessing como talento máximo.'], note: 'El autor de la guía no es partidario de este árbol.' },
  conquering: { name: 'Conquista',
    must: ['Entrenched lo antes posible, pasando por Buckler Shield y Moment of Triumph.'],
    ok: ['Marionette y Signal Fire.', 'Tear of Blessing hace falta para Meteor Shower, que se coge el último.'],
    avoid: ['Thoroughbreds y Well Provisioned (talentos laterales): no merecen los puntos.'], note: '' },
  garrison: { name: 'Guarnición',
    must: ['Impregnable y Nowhere To Turn (ira): según la guía, de los 4 talentos que valen la pena para defender la ciudad, estos son los dos que nombra.'],
    ok: [],
    avoid: ['Kings Guard, Know The Enemy (solo si te rodean), City Guardian, Adamantine Walls y Divine Favor: aportan muy poco.'], note: '' },
  gathering: { name: 'Recolección',
    must: ['Orden: Gathering Mastery del recurso, The More The Better, Armed Convoy (obligatorio), Superior Tools (la mayor velocidad de recolección) y Modified Axle (capacidad de carga).'],
    ok: ['Los comandantes de nivel alto pueden añadir velocidad de marcha.'],
    avoid: [], note: 'La guía aconseja no subir un recolector más allá del nivel 37.' },
  peacekeeping: { name: 'Pacificación',
    must: ['Insights: reduce el AP que cuestan los bárbaros.', 'Trophy Hunter: paquetes de recursos.', 'Thoroughbreds.'],
    ok: ['Dos opciones: llenar el árbol, o coger solo Thoroughbreds y mandar el resto de puntos a Habilidad o Apoyo.'],
    avoid: [], note: '' },
  versatility: { name: 'Versatilidad',
    must: [], ok: [], avoid: ['El autor lo considera el peor árbol y recomienda ignorarlo.'], note: '' },
  attack: { name: 'Ataque',
    must: ['Burning Blood primero, luego Effortless.', 'Armored Joints y Unyielding: buena reducción de daño.'],
    ok: ['Martial Mastery, para comandantes cuya habilidad principal no hace daño directo (por ejemplo, Escipión).', 'Fight To The Death solo si te rodean.'],
    avoid: ['Victory Charge: la ventana del bono es muy corta.', 'Last Stance: bloquea la generación de ira 2 segundos a cambio de un 10% de daño.'], note: '' },
  defense: { name: 'Defensa',
    must: ['Según la guía, todos los talentos son útiles. Empieza por Burning Blood y Testudo Formation.', 'Después Medicinal Supplies, Spiked Armor y No Weakness.'],
    ok: ['Desperate Elegy combina con Medicinal Supplies.', 'Loose Formation y Balance.'],
    avoid: [], note: '' },
  mobility: { name: 'Movilidad',
    must: ['Solo importa la velocidad de marcha: Lightning Charge, y quizá Hasty Departure.', 'Para ejércitos de caza: Lightning Charge, Saving Cross, Vortex, Spiked Armor, Hasty Departure y Swiftness, en ese orden.'],
    ok: ['Alacrity, contra efectos que ralentizan.'],
    avoid: ['Triumphant March, aunque haga falta para llegar a Time Management.'], note: '' },
  skill: { name: 'Habilidad',
    must: ['Es el mejor árbol según la guía. Empieza por Burning Blood y sigue con All For One hasta Rejuvenate (60 de ira cada vez que tu comandante o el secundario usa una habilidad).', 'Después Heraldic Shield y Tactical Mastery, y por último Feral Nature (más ira).'],
    ok: ['Clarity, según la situación.', 'Latent Power y Naked Rage: pueden desperdiciarse si el secundario no hace daño directo.'],
    avoid: [], note: '' },
  support: { name: 'Apoyo',
    must: ['Burning Blood, Hasty Departure y Rejuvenate.'],
    ok: ['Loose Formation.', 'Lohar recibe curación extra de este árbol.'],
    avoid: ['Los talentos del final: no merecen los puntos.'], note: '' }
};

/* ---------- Usos, accesorios, equipo y builds por comandante ---------- */
DATA.uses = {
  open:     { label: 'Campo abierto', icon: '⚔️', desc: 'Peleas contra otros ejércitos en el mapa (KvK y Conquista).' },
  rally:    { label: 'Rally', icon: '🏰', desc: 'Liderar o apoyar ataques conjuntos contra ciudades y estructuras.' },
  garrison: { label: 'Guarnición', icon: '🛡️', desc: 'Defender ciudades y estructuras con tropas reforzadas.' },
  pve:      { label: 'Bárbaros y fuertes', icon: '🐗', desc: 'Cazar bárbaros y atacar fuertes.' },
  fast:     { label: 'Marcha rápida', icon: '💨', desc: 'Una marcha que se mueve rápido por el mapa.' },
  gather:   { label: 'Recolección', icon: '🌾', desc: 'Recolectar recursos.' }
};
DATA.accessoriesByUse = {
  open: { groups: [
    { label: 'Elección general', items: [['Ring of Doom', '10% de probabilidad en ataques normales de +50% de todo el daño durante 2 s'], ['Horn of Fury', '30% de probabilidad en ataques normales de recuperar 50 de ira']] },
    { label: 'Si tu marcha solo hace daño de habilidad', items: [['Pendant of Eternal Night', '+5% de daño de habilidad'], ['Horn of Fury', 'ira extra para lanzar la habilidad más veces']] }
  ], budget: [['Silent Trial', 'controla la ira del enemigo'], ['Delane’s Amulet', 'reduce el daño de habilidad que recibes de marchas enemigas en área']], budgetNote: 'Pareja económica recomendada para KvK 1-3.' },
  rally: { groups: [
    { label: 'Líder del rally', items: [['Ring of Doom', 'daño extra en ataques normales'], ['Hero’s Hilt', 'daño de combo acumulable, bueno en peleas largas contra un objetivo'], ['Horn of Fury', 'alternativa de ira']] },
    { label: 'Apoyo del rally', items: [['Concealed Dagger', '30% de probabilidad de reducir un 5% la vida del objetivo'], ['Mora’s Web', 'reduce la defensa un 4% y la velocidad de marcha de caballería un 8%']] }
  ], budget: [], budgetNote: '' },
  garrison: { groups: [
    { label: 'Líder de guarnición', items: [['Vengeance', '+8% de daño de contraataque'], ['Scolas’ Lucky Coin', '10% de probabilidad de escudo al recibir ataques']] },
    { label: 'Primera línea enfocada', items: [['Vengeance', 'contraataque'], ['Horn of Fury', 'o Scolas’ Lucky Coin para aguantar']] }
  ], budget: [], budgetNote: '' },
  pve: { groups: [
    { label: 'Bárbaros', items: [['Savage Totem', '+10% de daño contra bárbaros']] }
  ], budget: [], budgetNote: '' },
  gather: { groups: [
    { label: 'Recolección', items: [['Peter’s Sickle', '+10% de velocidad de recolección'], ['The Bard’s Pendant', '+5% de recursos recolectados']] }
  ], budget: [], budgetNote: '' },
  fast: { groups: [], budget: [], budgetNote: '' }
};
DATA.statFocus = {
  infantry: { open: 'Defensa y salud', garrison: 'Salud y contraataque' }
};
DATA.gearPaths = {
  infantry: {
    stages: [
      { label: 'Inicio (sin gastar)', items: ['Helm of Phoenix', 'Infantry Breastplate', 'Blessed Blade'] },
      { label: 'F2P completo', items: ['Conjunto Windswept completo', 'Gatekeeper’s Shield (arma)', 'Karuak’s Humility (piernas)'] },
      { label: 'Intermedio (épico)', items: ['Witch’s Lineage (casco)', 'Hope Cloak (pecho)', 'Gatekeeper’s Shield (arma)'] },
      { label: 'Final (legendario)', items: ['Helm of the Conqueror (casco)', 'Hammer of the Sun and Moon (arma)', 'Hope Cloak (pecho)', 'Eternal Knight Legs (piernas)'] }
    ],
    priority: ['Hope Cloak es el primer legendario que recomienda la guía.', 'Pon antes equipo morado en todas tus marchas principales que perseguir legendarios.', 'Concentra el equipo en una marcha de infantería, no lo repartas.'],
    sets: [['Windswept', '2 piezas: +2% ataque de tropa · 4 piezas: +4% velocidad de marcha'], ['Revival', '2 piezas: +3% ataque · 4 piezas: +3% defensa'], ['Eternal Empire (legendario)', '2 piezas: +3% defensa · 4: +10% velocidad de marcha · 6: +5% ataque de infantería']]
  },
  cavalry: {
    stages: [
      { label: 'Inicio (sin gastar)', items: ['Windswept War Helm', 'Windswept Breastplate', 'Vanguard Halberd (+ Vanguard Greaves)'] },
      { label: 'Intermedio (épico)', items: ['Expedition War Helm (casco)', 'Heart of the Saint (arma)', 'Heavy Armor of the Hellish Wasteland (pecho)', 'Navar’s Control (guantes)', 'Ash of the Dawn (piernas)'] },
      { label: 'Final (legendario)', items: ['Pride of the Khan (casco)', 'Sacred Dominion (arma)', 'Casco de KvK'] }
    ],
    priority: ['Primero el arma legendaria, después el casco de KvK y luego Hope Cloak.', 'No fabriques primero las botas legendarias de caballería: ganan muy poco sobre las moradas.', 'Pon antes equipo morado en todas tus marchas principales que perseguir legendarios.'],
    sets: [['Windswept', '2 piezas: +2% ataque de tropa · 4 piezas: +4% velocidad de marcha'], ['Revival', '2 piezas: +3% ataque · 4 piezas: +3% defensa']]
  },
  archer: {
    stages: [
      { label: 'Inicio (sin gastar)', items: ['Helm of Phoenix', 'Milanese Plate', 'Blessed Blade'] },
      { label: 'F2P', items: ['Revival Helm y Revival Greaves (2 piezas: bono de ataque)', 'Revival Plate', 'Golden Age (arma)'] },
      { label: 'Intermedio (épico)', items: ['Dragons Breath Helm', 'Dragons Breath Plate', 'Dragons Breath Bow'] },
      { label: 'Final (legendario)', items: ['Ancestral Mask of Night (casco)', 'The Hydras Blast (arma)', 'Fantastic Tassets (piernas) cuando apiles salud pura'] }
    ],
    priority: ['Mantén las Revival Greaves por el bono de 2 piezas hasta que cambies a Fantastic Tassets.', 'Pon antes equipo morado en todas tus marchas principales que perseguir legendarios.'],
    sets: [['Revival', '2 piezas: +3% ataque · 4 piezas: +3% defensa']]
  }
};
DATA.troopAdvice = {
  infantry: 'Marcha de un solo tipo de tropa: infantería.',
  cavalry: 'Marcha de un solo tipo de tropa: caballería.',
  archer: 'Marcha de un solo tipo de tropa: arqueros.',
  mixed: 'Depende de la marcha en la que lo uses; mira la pareja recomendada.',
  gather: 'Tropas básicas: solo importa la capacidad de carga.'
};
DATA.gearSources = [
  ['Riseofkingdomsguides: equipo', 'https://riseofkingdomsguides.com/rise-of-kingdoms-equipment-guide/'],
  ['LDShop: guía de equipo', 'https://www.ldshop.gg/blog/rise-of-kingdoms/rok-equipment-guide.html'],
  ['LDShop: accesorios', 'https://www.ldshop.gg/blog/rise-of-kingdoms/accessory-tier-list.html'],
  ['LootBar: equipo de infantería', 'https://www.lootbar.com/blog/en/rise-of-kingdoms-ultimate-infantry-equipment-guide.html'],
  ['AllClash: Zhuge Liang', 'https://www.allclash.com/best-zhuge-liang-builds-talents-skill-order-pairing-equipment-in-rise-of-kingdoms/'],
  ['AllClash: Escipión Prime', 'https://www.allclash.com/best-scipio-prime-builds-talents-skill-order-pairing-equipment-in-rise-of-kingdoms/'],
  ['AllClash: Juana de Arco Prime', 'https://www.allclash.com/best-joan-of-arc-prime-builds-talents-skill-order-pairing-equipment-in-rise-of-kingdoms/']
];
DATA.commanderBuilds = {
  zhuge: {
    troops: 'Marcha completa de arqueros.', formation: 'Cuña (Wedge)',
    builds: {
      open: [{ name: 'Build de campo abierto (la recomendada)', steps: ['Rejuvenate primero.', 'Después Feral Nature.', 'Después Venomous Sting, en el árbol de Arquería.', 'Los puntos que sobren, a Full Quiver y Razor Sharp.'] }],
      rally: [{ name: 'Build de rally', steps: ['Mete los puntos en Razor Sharp para más daño.', 'Sin Feral Nature.'], note: 'Úsala solo si lideras el rally con Zhuge.' }]
    },
    pairNotes: [['Boudica Prime (secundaria)', 'La mejor pareja según la guía.'], ['Henry (principal)', 'Funciona, pero no destaca.'], ['Yi Seong-Gye', 'Común, pero flojo de velocidad de marcha.'], ['Nabucodonosor II', 'Mejor como secundario o tercera marcha de arqueros; Zhuge es frágil ahí.'], ['Ciro el Grande (secundario)', 'En campo abierto: comparte árboles y tiene buena velocidad de marcha.']],
    src: ['AllClash: Zhuge Liang', 'https://www.allclash.com/best-zhuge-liang-builds-talents-skill-order-pairing-equipment-in-rise-of-kingdoms/']
  },
  'scipio-prime': {
    troops: 'Marcha completa de infantería.', formation: 'Pincer (pinza)',
    builds: {
      open: [
        { name: 'Build principal', steps: ['Reparte puntos equilibrados en el árbol de Apoyo; en Rejuvenate pon solo 2 puntos o te pasarás del tope de ira.', 'Después, todo al árbol de Infantería.'] },
        { name: 'Variante de apoyo', steps: ['Salta Snare of Thorns.', 'Si vas con un sanador: Counterattack y Healing Elixir en el árbol de Habilidad, y recorta el árbol de Infantería.'] }
      ]
    },
    pairNotes: [['Guan Yu', 'La pareja perfecta: el escudo de Escipión potencia su daño.'], ['Alejandro Magno', 'Aporta aguante y escudos.'], ['Trajano', 'Puede ir en una marcha mixta; se describe como una versión mejor de la marcha Trajano + Etelfleda.'], ['Cheok Jun-Gyeong', 'Escudo compartido que reduce el daño de habilidad enemigo.'], ['Honda Tadakatsu', 'Funciona con casi cualquier comandante.']],
    src: ['AllClash: Escipión Prime', 'https://www.allclash.com/best-scipio-prime-builds-talents-skill-order-pairing-equipment-in-rise-of-kingdoms/']
  },
  'joan-prime': {
    troops: 'Solo caballería.', formation: 'Cuña (Wedge)',
    builds: {
      open: [{ name: 'La única build que recomienda la guía (marcha de ataque)', steps: ['Rejuvenate en el árbol de Apoyo, con un máximo de 2 puntos.', 'Valora Emergency Protection.', 'El resto de los puntos, al árbol de Caballería.'] }]
    },
    pairNotes: [['Alejandro Nevsky', 'La pareja perfecta según la guía: añade una activa que pega muy fuerte y más ataque con caballería completa.'], ['Xiang Yu', 'Mucho daño por su debilitación, pero sin defensa: necesita vida y defensa de equipo.'], ['Honda Tadakatsu', 'Añade aguante; su daño de habilidad sube cuanto menos tropas queden.'], ['Mehmed II', 'Añade daño de habilidad y defensa.'], ['Julio César', 'No es primera opción: su buff activo se combina con el ataque extra de Juana en 5 segundos.']],
    src: ['AllClash: Juana de Arco Prime', 'https://www.allclash.com/best-joan-of-arc-prime-builds-talents-skill-order-pairing-equipment-in-rise-of-kingdoms/']
  },
  bjorn: {
    troops: 'Infantería.', formation: '',
    builds: {
      open: [
        { name: 'Infantería y supervivencia (recomendada para jugadores nuevos)', steps: ['Árboles: Habilidad (debilitaciones frecuentes para generar ira), Infantería (aguante) y Ataque (ira al lanzar su activa).', 'Nodos citados: Rejuvenate y Feral Nature, Fleet of Foot, Elite Soldiers, Snare of Thorns y Tear of Blessing (hasta un 9% menos de bajas).'], note: 'En un servidor nuevo, úsalo como comandante de campo.' },
        { name: 'Daño PvP', steps: ['Más generación de ira y daño de habilidad.'], note: 'A cambio, Bjorn muere antes.' }
      ],
      rally: [{ name: 'No recomendado', steps: ['La guía dice que una build de rally no merece la pena y que en un servidor viejo no vale como comandante de rally.'] }]
    },
    pairNotes: [['Sun Tzu', 'La mejor pareja según la guía: ira y daño en área.'], ['Boudica', 'Cura a las tropas; Bjorn no puede.'], ['Eulji Mundeok', 'Habilidades de daño y refuerza la defensa de la guarnición.'], ['Richard I', 'Opción secundaria de infantería.']],
    src: ['Riseofkingdomsguides: Bjorn Ironside', 'https://riseofkingdomsguides.com/bjorn-ironside-talent-tree-builds-and-pairs/']
  }
};

/* ---------- Eventos ---------- */
DATA.events = [
  { id: 'mtg', name: 'Más que Gemas (MTG)', icon: '💎',
    freq: 'Dura 2 días y se repite cada 2-3 meses, sin calendario fijo: confirma la fecha en tu reino.',
    summary: 'Evento de gasto de gemas: cada hito desbloquea recompensas. Con unas 25.000 gemas al día se desbloquean todas (50.000 en los 2 días).',
    steps: ['Ahorra gemas antes de que empiece y canjea los códigos de regalo que tengas.',
      'Orden de gasto que recomiendan las guías: Libros del Pacto si tu Ayuntamiento aún no está a 25, después VIP 14 y por último Rueda de la Fortuna, tienda VIP o mensajero.',
      'Medida de referencia: 50.000 gemas en VIP y tienda VIP equivalen a unas 26 esculturas universales doradas.'],
    f2p: ['Si tu VIP está por debajo de 6, no esperes al evento para subirlo.', 'Mira en la pestaña del evento qué hitos te interesan: no gastes gemas solo por llegar a uno.'],
    gems: ['Gasta solo gemas que ya tenías pensadas para algo útil (VIP, esculturas, Ayuntamiento).'],
    speed: ['Los aceleradores no puntúan en este evento.'],
    shop: ['Esculturas universales y VIP antes que objetos sin impacto en tu progreso.'],
    src: [['Riseofkingdomsguides: Más que Gemas', 'https://riseofkingdomsguides.com/more-than-gems-event-guide/'], ['Heaven Guardian: Más que Gemas', 'https://heaven-guardian.com/rise-of-kingdoms-dominate-more-than-gems-event/'], ['AppGamer: Más que Gemas', 'https://www.appgamer.com/rise-of-kingdoms/strategy-guide/more-than-gems']] },
  { id: 'wheel', name: 'Rueda de la Fortuna', icon: '🎡',
    freq: 'Cada pocas semanas (hasta 6 por ciclo); las ruedas de comandante, cada 56 días. Confirma en tu reino.',
    summary: 'Tiradas de ruleta con premios que incluyen esculturas de comandante. Tiene un cofre de hitos que depende de cuántas tiradas hagas.',
    steps: ['Tienes 1 tirada gratis al empezar el evento: úsala siempre.', 'Las guías recomiendan centrarte en las primeras 10 tiradas.', 'El cofre de hitos cuenta las tiradas totales y no se reinicia cada día.'],
    f2p: ['Haz la tirada gratis y valora el resto solo si te sobran gemas.'],
    gems: ['No he podido confirmar el precio de las tiradas con las guías: míralo en la pestaña del evento antes de gastar.'],
    speed: [],
    shop: [],
    src: [['Riseofkingdomsguides: calendario y orden', 'https://riseofkingdomsguides.com/wheel-of-fortune-guide-in-rise-of-kingdoms/'], ['AppGamer: Rueda de la Fortuna', 'https://www.appgamer.com/rise-of-kingdoms/strategy-guide/wheel-of-fortune']] },
  { id: 'mge', name: 'El Gobernador Más Poderoso (MGE)', icon: '🏆',
    freq: 'Periódico y distinto en cada reino: confirma el calendario del tuyo.',
    summary: 'Competición de puntos en 6 etapas (Entrenamiento, Bárbaros, Recolección, Poder, Bajas y Sprint final de 48 h). Al terminar se elige la escultura de 1 de 3 comandantes legendarios.',
    steps: ['Mejorar tropas de T4 a T5 es lo que más puntos da por acelerador.', 'Activa la reserva de tropas 7 días antes de empezar.', 'Manda a Juana de Arco o a Sarka a recolectar oro 2-3 días antes de la etapa de recolección.'],
    f2p: ['Si no tienes T5, las guías aconsejan saltarse el evento.', 'Si eres F2P, prepárate con 3 meses o más de aceleradores guardados.'],
    gems: ['Solo si con ellas aseguras un puesto alto; de lo contrario no las gastes aquí.'],
    speed: ['Guarda aceleradores de entrenamiento y construcción para las etapas que puntúan por ellos.'],
    shop: ['Esculturas del comandante elegido antes que nada.'],
    src: [['Riseofkingdomsguides: MGE', 'https://riseofkingdomsguides.com/the-mightiest-governor-event/'], ['AppGamer: cómo maximizar puntos', 'https://www.appgamer.com/rise-of-kingdoms/strategy-guide/how-to-max-your-points-in-the-mightiest-governor']] },
  { id: 'karuak', name: 'Ceremonia de Karuak', icon: '🔥',
    freq: 'Dura 3 días.',
    summary: 'Evento PvE por niveles: cada nivel cuesta 100 puntos de acción (AP), hay 50 niveles por dificultad y un jefe cada 5 niveles. Empieza en Fácil.',
    steps: ['Juega primero la dificultad Fácil.', 'Planifica tu AP: cada nivel gasta 100.', 'Reclama los premios de cada jefe.'],
    f2p: ['Usa el comandante que menos AP gaste.', 'Recupera AP con los objetos que ya tengas antes de gastar gemas.'],
    gems: ['No compres AP con gemas solo por este evento.'],
    speed: [],
    shop: ['Las recompensas incluyen gemas, tomos, aceleradores y cofres de recursos.'],
    src: [['AppGamer: Ceremonia de Karuak', 'https://www.appgamer.com/rise-of-kingdoms/strategy-guide/the-karuak-ceremony']] },
  { id: 'ark', name: 'Arca de Osiris', icon: '⚱️',
    freq: 'Evento de alianzas: participan las 20 mejores alianzas, con 30 jugadores cada una.',
    summary: 'Dos bandos, Seth e Iset, se disputan el Arca. Fases: preparación, tres periodos de combate y la aparición del Arca. La puntuación depende de lo que consigas en el mapa.',
    steps: ['Para entrar: tropas en la ciudad, ninguna herida y sin Frenesí de guerra activo.', 'Sigue las órdenes de tu alianza durante cada fase.', 'Consulta la tabla de puntos de la pestaña del evento.'],
    f2p: ['Si no estás entre los 30 elegidos, ayuda a tu alianza con información y logística.'],
    gems: [],
    speed: ['Guarda aceleradores de curación para después del combate.'],
    shop: ['No he encontrado las recompensas detalladas en las guías: míralas en la pestaña del evento.'],
    src: [['AppGamer: Arca de Osiris', 'https://www.appgamer.com/rise-of-kingdoms/strategy-guide/ark-of-osiris'], ['Theria Games: Arca de Osiris', 'https://theriagames.com/rise-of-kingdoms/guides/ark-of-osiris']] },
  { id: 'ceroli', name: 'Crisis de Ceroli', icon: '⚔️',
    freq: 'Evento recurrente, añadido en la actualización 1.0.25.',
    summary: 'PvE en equipo de 4 jugadores contra una horda de bárbaros. Las dificultades van de Fácil a Infierno y hay 10 oportunidades de recompensa.',
    steps: ['Forma equipo de 4 antes de empezar.', 'Empieza por una dificultad que tu equipo pueda completar.', 'Las guías recomiendan caballería, como Cao Cao o Minamoto.'],
    f2p: ['Completa las dificultades bajas antes de intentar las altas.'],
    gems: [],
    speed: [],
    shop: [],
    src: [['AppGamer: Crisis de Ceroli', 'https://www.appgamer.com/rise-of-kingdoms/strategy-guide/ceroli-crisis'], ['Riseofkingdomsguides: Ceroli', 'https://riseofkingdomsguides.com/rise-of-kingdoms-ceroli-crisis-guide/']] },
  { id: 'ian', name: 'Baladas de Ian', icon: '🎶',
    freq: 'Evento recurrente.',
    summary: 'Incursión contra 3 jefes (Kikkara, Mokka y Papakura) con un solo ejército. Hay 5 dificultades y el daño se acumula entre intentos. Hay un cofre con planos y materiales de equipo, una vez por gobernador.',
    steps: ['Usa un único ejército en la incursión.', 'Acumula daño en cada intento.', 'Reclama el cofre de planos y materiales.'],
    f2p: ['Es una de las fuentes de materiales de equipo sin gastar gemas.'],
    gems: [],
    speed: [],
    shop: ['Planos y materiales de equipo.'],
    src: [['Riseofkingdomsguides: Baladas de Ian', 'https://riseofkingdomsguides.com/step-by-step-ians-ballads-guide-rok/'], ['AppGamer: Baladas de Ian', 'https://www.appgamer.com/rise-of-kingdoms/strategy-guide/ians-ballads']] },
  { id: 'kvk', name: 'KvK (Kingdom vs Kingdom)', icon: '🌍', unverified: true, freq: 'Temporada larga contra otros reinos; consulta el calendario de tu reino.',
    summary: 'Cuatro fases con prioridades distintas. Un buen plan de aceleradores y tropas marca la diferencia.',
    steps: ['Merodeadores: farmea merodeadores y recoge recompensas.', 'Entrenamiento: entrena y mejora tropas con aceleradores guardados.', 'Fortalezas: apoya a tu alianza y toma estructuras con tus marchas.', 'Guerra: mantén hospitales, usa marchas rápidas y no regales tropas.'],
    f2p: ['Guarda aceleradores de entrenamiento, curación y construcción para fases clave.', 'Mantén el escudo cuando no puedas defender.'],
    gems: ['Reserva gemas para ofertas que sí aceleren (aceleradores, escudos).', 'No gastes en eventos de ranking si no puedes quedar arriba.'],
    speed: ['Guarda universales para el momento exacto en que desbloquees nuevo tier.'],
    shop: ['Prioriza aceleradores de entrenamiento y curación, y recursos solo si te faltan.'] }
];

/* ---------- Glosario ---------- */
DATA.glossary = [
  { t: 'KvK', d: 'Kingdom vs Kingdom. Temporada de guerra entre reinos con fases y recompensas.' },
  { t: 'SoC', d: 'Season of Conquest (Temporada de Conquista). Fase final del recorrido de KvK, con las mecánicas más complejas.' },
  { t: 'MGE', d: 'Mightiest Governor Event (El Gobernador Más Poderoso). Evento de puntos con esculturas de comandante.' },
  { t: 'MTG', d: 'More Than Gems (Más que Gemas). Evento de gasto de gemas.' },
  { t: 'T4 / T5', d: 'Tropas de nivel 4 y 5. Más poder, más coste, más importantes en KvK.' },
  { t: 'CH', d: 'City Hall / Ayuntamiento. Su nivel marca el progreso.' },
  { t: 'RSS', d: 'Resources: comida, madera, piedra y oro.' },
  { t: 'Farm / Granja', d: 'Cuenta secundaria dedicada a producir recursos y enviarlos a la principal.' },
  { t: 'Chain / Encadenar bárbaros', d: 'Atacar bárbaros seguidos para no desperdiciar AP o tiempo.' },
  { t: 'Murderball', d: 'Bola de marchas que arrasa en el campo abierto.' },
  { t: 'Zeroed', d: 'Cuenta que ha perdido casi todas sus tropas en un ataque.' },
  { t: 'Pass', d: 'Paso de montaña: puntos de control que dan acceso entre zonas.' },
  { t: 'Altar', d: 'Estructura que otorga bonificaciones a la alianza que la controla.' },
  { t: 'Ruinas', d: 'Estructuras de eventos de reino que dan bonificaciones temporales.' },
  { t: 'Rally', d: 'Ataque conjunto de varias marchas contra un objetivo.' },
  { t: 'Garrison / Guarnición', d: 'Defensa de ciudad o estructura con tropas reforzadas.' },
  { t: 'AP', d: 'Action Points / Acción. Se gasta en bárbaros y objetivos.' },
  { t: 'Pericia / Expertise', d: 'Habilidad especial que se desbloquea al máximo en todas las habilidades.' },
  { t: 'Cabeza dorada', d: 'Cofre dorado que da esculturas de comandante.' },
  { t: 'Esculturas', d: 'Objetos para subir habilidades; hay generales, de comandante y de estrella.' },
  { t: 'Marcha rápida', d: 'Marcha de caballería ligera para correr y unirse a rallies.' },
  { t: 'Pacificación', d: 'Especialidad PvE con bono contra bárbaros y neutrales.' },
  { t: 'Conquista', d: 'Especialidad con bono contra estructuras y ciudades.' },
  { t: 'Guarnición (spec)', d: 'Especialidad defensiva para ciudad y estructuras.' },
  { t: 'Versatilidad', d: 'Especialidad que mejora el rendimiento en campo abierto.' },
  { t: 'Prime', d: 'Versión nueva y mejorada de un comandante ya existente.' }
];

DATA.farm = {
  title: '🌾 Guía de Cuentas Granja',
  intro: 'Una granja produce recursos, aceleradores y tropas para tu cuenta principal. Debe ser simple y barata.',
  steps: [
    'Estructura: una principal con comandantes y tropas, y 1-3 granjas con el mínimo de edificios necesarios.',
    'Qué subir: Almacén, recolección y marchas máximas. Evita edificios de combate si no los vas a usar.',
    'Comandantes: usa recolectores baratos como principal y recolectores legendarios como secundario. Llévalos a nivel 37 para maximizar el árbol de recolección y no sigas por encima.',
    'Tecnologías: prioriza recolección, velocidad de marcha y capacidad de carga; deja lo militar para la principal.',
    'Protección: mantén escudo cuando haya enemigos cerca y entrega los recursos con regularidad.',
    'Logística: el transporte necesita puesto comercial a nivel suficiente; envía recursos en tandas y con ayuda.'
  ]
};

DATA.mistakes = [
  'Gastar cabezas doradas en comandantes de llaves o de poca utilidad: guarda para legendarios que de verdad uses.',
  'Subir estrellas antes de maximizar la 1.ª habilidad: las esculturas se reparten al azar entre las habilidades desbloqueadas.',
  'Investigar tecnologías innecesarias antes de T4: prioriza economía, recolección y militar de tu tropa principal.',
  'Dejar las colas de construcción o investigación vacías: son el recurso más valioso en tiempo.',
  'Usar aceleradores universales en tareas pequeñas: guárdalos para los saltos de CH y de tier.',
  'Repartir talentos sin plan: un reinicio de talentos es caro; si dudas, no gastes.',
  'Descuidar el escudo y los hospitales: sin ellos, un solo ataque te destruye.',
  'Ignorar la alianza: sin ayudas y regalos pierdes mucho tiempo y recursos.'
];

DATA.quickQuestions = [
  '¿Cómo subo habilidades de Charles Martel?',
  '¿Cuándo gastar gemas en Más que Gemas?',
  '¿Qué priorizar para T4 de infantería?',
  '¿Cómo uso mis aceleradores en KvK?',
  '¿Qué comandantes subo en una granja?',
  '¿Qué debo revisar en una captura de informe de batalla?'
];

/* ---------- VIP (puntos ACUMULADOS desde 0 hasta cada nivel; 4 guías coinciden) ---------- */
DATA.vip = [
  { level: 1, points: 200 }, { level: 2, points: 400 }, { level: 3, points: 1200 }, { level: 4, points: 3500 }, { level: 5, points: 6000 }, { level: 6, points: 11500 }, { level: 7, points: 17500 }, { level: 8, points: 35000 }, { level: 9, points: 75000 }, { level: 10, points: 150000 }, { level: 11, points: 250000 }, { level: 12, points: 350000 }, { level: 13, points: 500000 }, { level: 14, points: 750000 }, { level: 15, points: 1000000 }, { level: 16, points: 1500000 }, { level: 17, points: 2500000 }, { level: 18, points: 4000000 }
];
DATA.vipKeyLevels = [6, 10, 12, 14];
DATA.vipNotes = {
  6: 'Segunda cola de construcción permanente.',
  10: 'Escultura universal legendaria cada día y +15% de velocidad de construcción/entrenamiento.',
  12: '+5% de ataque y defensa de tropas.',
  14: '3 esculturas universales legendarias al día y +5% de ataque, defensa, salud y capacidad.'
};
DATA.vipSources = [
  ['Heaven Guardian', 'https://heaven-guardian.com/rise-of-kingdoms-vip-guide-level-up-fast-get-rewards/'],
  ['TopUpLive', 'https://www.topuplive.com/news/rise-of-kingdoms-vip-guide.html'],
  ['Riseofkingdomsguides', 'https://riseofkingdomsguides.com/vip-guide/']
];

/* ---------- Objetos de mochila ---------- */
DATA.rssPacks = [1000, 10000, 50000, 150000, 500000, 1500000, 5000000];
DATA.rssTypes = [
  { id: 'food',  name: 'Comida', icon: '🌾' },
  { id: 'wood',  name: 'Madera', icon: '🪵' },
  { id: 'stone', name: 'Piedra', icon: '🪨' },
  { id: 'gold',  name: 'Oro',    icon: '🪙' }
];
DATA.speedCats = [
  { id: 'universal', name: 'Universal',    icon: '⏱️', combos: [] },
  { id: 'build',     name: 'Construcción', icon: '🏗️', combos: ['universal'] },
  { id: 'research',  name: 'Investigación',icon: '🔬', combos: ['universal'] },
  { id: 'train',     name: 'Entrenamiento',icon: '🛡️', combos: ['universal'] },
  { id: 'heal',      name: 'Curación',     icon: '❤️‍🩹', combos: ['universal'] }
];
/* Minutos de cada acelerador */
DATA.speedDenoms = [
  { label: '1m', min: 1 }, { label: '5m', min: 5 }, { label: '10m', min: 10 }, { label: '15m', min: 15 },
  { label: '30m', min: 30 }, { label: '60m', min: 60 }, { label: '3h', min: 180 }, { label: '8h', min: 480 },
  { label: '15h', min: 900 }, { label: '24h', min: 1440 }, { label: '3d', min: 4320 }, { label: '7d', min: 10080 }
];

/* =====================================================================
   2) UTILIDADES
   ===================================================================== */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const nf = new Intl.NumberFormat('es-ES');
const fmt = (n) => nf.format(Math.round(Number(n) || 0));

const Store = {
  prefix: 'rokbible.v1.',
  get(key, def) {
    try {
      const raw = localStorage.getItem(this.prefix + key);
      return raw === null ? def : JSON.parse(raw);
    } catch (e) { return def; }
  },
  set(key, val) {
    try { localStorage.setItem(this.prefix + key, JSON.stringify(val)); return true; }
    catch (e) { return false; }
  },
  del(key) { try { localStorage.removeItem(this.prefix + key); } catch (e) { /* noop */ } },
  all() {
    const out = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith(this.prefix) && !k.endsWith('chat.apikey')) out[k] = localStorage.getItem(k);
      }
    } catch (e) { /* noop */ }
    return out;
  }
};

let toastTimer = null;
function toast(msg) {
  const t = $('#toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}

function debounce(fn, ms = 200) {
  let id;
  return (...a) => { clearTimeout(id); id = setTimeout(() => fn(...a), ms); };
}

function copyText(text) {
  const fallback = () => {
    try {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch (e) { return false; }
  };
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text).then(() => true, () => fallback());
  }
  return Promise.resolve(fallback());
}

/** Admite "1.5m\", "200k", "12.500", "12500". Devuelve entero >= 0. */
function parseAmount(v) {
  if (v === null || v === undefined) return 0;
  if (typeof v === 'number') return isFinite(v) && v > 0 ? Math.round(v) : 0;
  const s = String(v).trim().toLowerCase().replace(/\s+/g, '');
  if (!s) return 0;
  const m = s.match(/^([\d.,]+)([kmb])?$/);
  if (!m) return 0;
  let num = m[1];
  if (/^\d{1,3}([.,]\d{3})+$/.test(num)) num = num.replace(/[.,]/g, '');
  else num = num.replace(',', '.');
  const n = parseFloat(num);
  if (!isFinite(n)) return 0;
  const mult = { k: 1e3, m: 1e6, b: 1e9 }[m[2]] || 1;
  return Math.max(0, Math.round(n * mult));
}

function fmtCompact(n) {
  n = Math.round(Number(n) || 0);
  if (n >= 1e9) return (n / 1e9).toFixed(2).replace(/\.?0+$/, '') + 'B';
  if (n >= 1e6) return (n / 1e6).toFixed(2).replace(/\.?0+$/, '') + 'M';
  if (n >= 1e3) return (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'K';
  return String(n);
}

/** minutos -> {d,h,m,text} */
function minsToDHM(total) {
  total = Math.max(0, Math.floor(total));
  const d = Math.floor(total / 1440);
  const h = Math.floor((total % 1440) / 60);
  const m = total % 60;
  return { d, h, m, text: `${d}d ${h}h ${m}m` };
}

// Solo se admiten miniaturas data:image en base64; cualquier otra cosa (p. ej. de una copia
// de seguridad manipulada) se descarta para no inyectar HTML en el atributo src.
function safeThumb(v) {
  return typeof v === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v) ? v : '';
}

/** Markdown mínimo y seguro: **negrita**, `código`, listas "- " y párrafos. */
function mdLite(text) {
  const lines = String(text).split(/\r?\n/);
  let html = '';
  let inList = false;
  const inline = (s) => esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
  for (const raw of lines) {
    const line = raw.trimEnd();
    const li = line.match(/^\s*[-*•]\s+(.*)$/) || line.match(/^\s*\d+[.)]\s+(.*)$/);
    if (li) {
      if (!inList) { html += '<ul>'; inList = true; }
      html += `<li>${inline(li[1])}</li>`;
    } else {
      if (inList) { html += '</ul>'; inList = false; }
      if (line.trim()) html += `<p>${inline(line)}</p>`;
    }
  }
  if (inList) html += '</ul>';
  return html;
}

function todayKey() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** Requisitos de edificios para subir al CH objetivo, según DATA.chGuide. */
function chRequirements(target) {
  const g = DATA.chGuide[target];
  if (!g) return { items: [], missing: true, note: '' };
  const seen = {};
  g.items.forEach(([id, lvl]) => {
    const level = lvl || (target - 1);
    if (!seen[id] || seen[id] < level) seen[id] = level;
  });
  const items = Object.keys(seen)
    .map((id) => {
      const b = DATA.buildings.find((x) => x.id === id);
      return b ? { ...b, level: seen[id] } : null;
    })
    .filter(Boolean)
    .sort((a, b) => (Number(b.critical) - Number(a.critical)) || (b.level - a.level));
  return { items, missing: false, note: g.note || '' };
}

/** Convierte '5511' en lista de objetivos por habilidad. */
function parseSkillOrder(str) {
  return String(str).split('').map((c) => Number(c));
}

/* ---------- Modal ---------- */
const Modal = {
  el: null, box: null, content: null, lastFocus: null,
  init() {
    this.el = $('#modal'); this.box = $('.modal-box', this.el); this.content = $('#modal-content');
    $('#modal-close').addEventListener('click', () => this.close());
    this.el.addEventListener('click', (e) => { if (e.target === this.el) this.close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && this.el.classList.contains('open')) this.close(); });
  },
  open(html, typeClass) {
    this.lastFocus = document.activeElement;
    this.box.className = 'modal-box ' + (typeClass || '');
    this.content.innerHTML = html;
    this.el.classList.add('open');
    this.el.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    this.el.scrollTop = 0;
    $('#modal-close').focus();
  },
  close() {
    this.el.classList.remove('open');
    this.el.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (this.lastFocus && this.lastFocus.focus) this.lastFocus.focus();
  }
};

/* =====================================================================
   3) MÓDULOS
   ===================================================================== */

/* ---------- Router / navegación ---------- */
const Router = {
  views: ['dashboard', 'commanders', 'account', 'pairings', 'events', 'calculators', 'glossary', 'chat'],
  init() {
    $$('.nav-item').forEach((b) => b.addEventListener('click', () => this.go(b.dataset.target)));
    $('#topbar-chat').addEventListener('click', () => this.go('chat'));
    $('#menu-toggle').addEventListener('click', () => this.toggleMenu());
    $('#scrim').addEventListener('click', () => this.toggleMenu(false));
    window.addEventListener('hashchange', () => this.fromHash());
    this.fromHash(true);
  },
  toggleMenu(force) {
    const open = typeof force === 'boolean' ? force : !document.body.classList.contains('menu-open');
    document.body.classList.toggle('menu-open', open);
    $('#menu-toggle').setAttribute('aria-expanded', String(open));
  },
  deep: null,
  current: 'dashboard',
  fromHash(initial) {
    const parts = (location.hash || '').replace('#', '').split('/');
    const view = this.views.includes(parts[0]) ? parts[0] : 'dashboard';
    this.deep = parts[1] ? decodeURIComponent(parts[1]) : null;
    this.show(view, !initial);
    if (!initial) this.handleDeep();
  },
  handleDeep() {
    if (this.deep && this.current === 'commanders') Commanders.open(this.deep);
  },
  go(view) {
    if (location.hash !== '#' + view) location.hash = view; else this.show(view, true);
    this.toggleMenu(false);
  },
  show(view, scroll) {
    this.current = view;
    $$('.view').forEach((v) => v.classList.toggle('active', v.id === 'view-' + view));
    $$('.nav-item').forEach((b) => b.classList.toggle('active', b.dataset.target === view));
    if (scroll) window.scrollTo({ top: 0 });
    if (view === 'chat') Chat.scrollBottom();
  }
};

/* ---------- Dashboard ---------- */
const Dashboard = {
  chLevel: 1,
  init() {
    this.chLevel = Number(Store.get('ch.level', 1)) || 1;
    const sel = $('#ch-select');
    sel.innerHTML = Array.from({ length: 25 }, (_, i) => `<option value="${i + 1}">CH ${i + 1}</option>`).join('');
    sel.value = String(this.chLevel);
    sel.addEventListener('change', () => {
      this.chLevel = Number(sel.value);
      Store.set('ch.level', this.chLevel);
      this.renderCH(); this.renderStats(); this.renderMilestones();
    });
    $('#ch-output').addEventListener('change', (e) => {
      const cb = e.target.closest('input[data-req]');
      if (!cb) return;
      const prog = Store.get('ch.progress', {});
      const key = String(this.chLevel + 1);
      prog[key] = prog[key] || {};
      prog[key][cb.dataset.req] = cb.checked;
      Store.set('ch.progress', prog);
      this.renderCH();
    });
    $('#daily-list').addEventListener('change', (e) => {
      const cb = e.target.closest('input[data-daily]');
      if (!cb) return;
      const st = this.dailyState();
      st.done[cb.dataset.daily] = cb.checked;
      Store.set('daily', st);
      this.renderDaily(); this.renderStats();
    });
    $('#daily-reset').addEventListener('click', () => {
      Store.set('daily', { date: todayKey(), done: {} });
      this.renderDaily(); this.renderStats();
    });
    this.renderCH(); this.renderDaily(); this.renderStats(); this.renderMilestones();
  },
  dailyState() {
    const st = Store.get('daily', null);
    if (!st || st.date !== todayKey()) {
      const fresh = { date: todayKey(), done: {} };
      Store.set('daily', fresh);
      return fresh;
    }
    return st;
  },
  renderCH() {
    const out = $('#ch-output');
    if (this.chLevel >= 25) {
      out.innerHTML = '<div class="callout good"><strong>Ayuntamiento 25 alcanzado.</strong> Ahora el progreso está en T5, equipamiento, comandantes y tecnologías.</div>';
      return;
    }
    const target = this.chLevel + 1;
    const info = chRequirements(target);
    if (info.missing) {
      out.innerHTML = `<div class="callout warn"><strong>CH ${target}:</strong> la guía de alianza aportada no incluye este nivel. Añádelo en <code>DATA.chGuide</code> cuando tengas la captura.</div>`;
      return;
    }
    const reqs = info.items;
    const prog = (Store.get('ch.progress', {})[String(target)]) || {};
    const done = reqs.filter((r) => prog[r.id]).length;
    const pct = reqs.length ? Math.round((done / reqs.length) * 100) : 100;
    const crit = reqs.filter((r) => r.critical && !prog[r.id]);
    let html = `<p>Para subir a <strong>CH ${target}</strong> necesitas:</p>
      <div class="progress-wrap"><div class="progress"><div class="progress-bar" style="width:${pct}%"></div></div><span class="small muted">${done}/${reqs.length}</span></div>`;
    if (crit.length) {
      html += `<div class="callout bad"><strong>Cuellos de botella críticos pendientes:</strong> ${crit.map((c) => `${esc(c.name)} ${c.level}`).join(' · ')}</div>`;
    } else if (reqs.length) {
      html += '<div class="callout good">Todos los cuellos de botella críticos están hechos. Solo quedan edificios secundarios.</div>';
    }
    html += '<ul class="req-list">' + reqs.map((r) => `
      <li class="req ${r.critical ? 'crit' : ''} ${prog[r.id] ? 'done' : ''}">
        <input type="checkbox" id="req-${esc(r.id)}" data-req="${esc(r.id)}" ${prog[r.id] ? 'checked' : ''}>
        <label for="req-${esc(r.id)}">${r.icon} <strong>${esc(r.name)}</strong>${r.critical ? ' <span class="badge crit">crítico</span>' : ''}
          <span class="small muted" style="display:block">${esc(r.note)}</span></label>
        <span class="lvl">Nv. ${r.level}</span>
      </li>`).join('') + '</ul>';
    if (info.note) html += `<div class="callout warn">${esc(info.note)}</div>`;
    html += `<p class="small muted">${esc(DATA.chGuideSource)}</p>`;
    out.innerHTML = html;
  },
  renderDaily() {
    const st = this.dailyState();
    $('#daily-list').innerHTML = DATA.daily.map((d) => `
      <li class="${st.done[d.id] ? 'done' : ''}"><label><input type="checkbox" data-daily="${esc(d.id)}" ${st.done[d.id] ? 'checked' : ''}>
        <span><span class="t">${esc(d.t)}</span><span class="tip">${esc(d.tip)}</span></span></label></li>`).join('');
    const total = DATA.daily.length;
    const done = DATA.daily.filter((d) => st.done[d.id]).length;
    $('#daily-bar').style.width = Math.round((done / total) * 100) + '%';
    $('#daily-text').textContent = `${done}/${total} hechas`;
  },
  renderStats() {
    const st = this.dailyState();
    const done = DATA.daily.filter((d) => st.done[d.id]).length;
    const favs = Store.get('favs', []).length;
    const hasKey = !!Store.get('chat.apikey', '');
    $('#stat-grid').innerHTML = [
      ['🏰 Ayuntamiento', 'CH ' + this.chLevel],
      ['✅ Rutina de hoy', Math.round((done / DATA.daily.length) * 100) + '%'],
      ['⭐ Comandantes favoritos', favs],
      ['🛡️ Comandantes que tengo', Account.ownedCount()],
      ['💬 Chat', hasKey ? 'IA con visión' : 'Guía local']
    ].map(([l, n]) => `<div class="stat"><div class="num">${esc(n)}</div><div class="lbl">${esc(l)}</div></div>`).join('');
  },
  renderMilestones() {
    const cur = this.chLevel;
    const inRange = (range) => {
      const [a, b] = String(range).split('-').map(Number);
      return cur >= a && cur <= (b || a);
    };
    $('#ch-milestones').innerHTML = '<thead><tr><th>CH</th><th>Qué priorizar</th></tr></thead><tbody>' +
      DATA.chNotes.map((n) => `<tr class="${inRange(n.ch) ? 'current' : ''}"><td><strong>${esc(n.ch)}</strong></td><td>${esc(n.text)}</td></tr>`).join('') + '</tbody>';
  }
};

/* ---------- Comandantes ---------- */
const Commanders = {
  filters: { q: '', rarity: 'all', spec: 'all', season: 'all', use: 'all', fav: false },
  favs: [],
  init() {
    this.favs = Store.get('favs', []);
    const f = Store.get('cmd.filters', null);
    if (f) this.filters = { ...this.filters, ...f };
    $('#cmd-search').value = this.filters.q;
    $('#cmd-rarity').value = this.filters.rarity;
    $('#cmd-spec').value = this.filters.spec;
    $('#cmd-season').value = this.filters.season;
    $('#cmd-use').value = this.filters.use;
    $('#cmd-fav').checked = this.filters.fav;
    const upd = () => {
      this.filters = {
        q: $('#cmd-search').value, rarity: $('#cmd-rarity').value, spec: $('#cmd-spec').value,
        season: $('#cmd-season').value, use: $('#cmd-use').value, fav: $('#cmd-fav').checked
      };
      Store.set('cmd.filters', this.filters);
      this.render();
    };
    $('#cmd-search').addEventListener('input', debounce(upd, 120));
    ['#cmd-rarity', '#cmd-spec', '#cmd-season', '#cmd-use', '#cmd-fav'].forEach((s) => $(s).addEventListener('change', upd));
    $('#cmd-grid').addEventListener('click', (e) => {
      const fav = e.target.closest('[data-fav]');
      if (fav) { e.stopPropagation(); this.toggleFav(fav.dataset.fav); return; }
      const card = e.target.closest('[data-cmd]');
      if (card) this.open(card.dataset.cmd, this.filters.use);
    });
    $('#modal-content').addEventListener('click', (e) => {
      const tab = e.target.closest('[data-build]');
      if (tab) this.switchBuild(tab);
      const st2 = e.target.closest('[data-sheet-tab]');
      if (st2) { this.sheet.tab = st2.dataset.sheetTab; this.renderSheet(); }
      const us = e.target.closest('[data-use]');
      if (us) { this.sheet.use = us.dataset.use; this.renderSheet(); }
      const sh = e.target.closest('[data-share]');
      if (sh) copyText(location.href.split('#')[0] + '#commanders/' + encodeURIComponent(sh.dataset.share)).then((ok) => toast(ok ? 'Enlace copiado' : 'No se pudo copiar'));
      const st = e.target.closest('[data-share-text]');
      if (st) {
        const cc = DATA.commanders.find((x) => x.id === st.dataset.shareText);
        if (cc) copyText(this.summaryText(cc)).then((ok) => toast(ok ? 'Resumen copiado' : 'No se pudo copiar'));
      }
      const fav = e.target.closest('[data-modal-fav]');
      if (fav) { this.toggleFav(fav.dataset.modalFav); fav.textContent = this.favs.includes(fav.dataset.modalFav) ? '★ Quitar de favoritos' : '☆ Añadir a favoritos'; }
    });
    this.render();
  },
  toggleFav(id) {
    const i = this.favs.indexOf(id);
    if (i >= 0) this.favs.splice(i, 1); else this.favs.push(id);
    Store.set('favs', this.favs);
    this.render();
    Dashboard.renderStats();
  },
  filtered() {
    const f = this.filters;
    const q = norm(f.q);
    return DATA.commanders.filter((c) =>
      (f.rarity === 'all' || c.rarity === f.rarity) &&
      (f.spec === 'all' || c.type === f.spec) &&
      (f.season === 'all' || c.seasons.includes(f.season)) &&
      (f.use === 'all' || c.roles.includes(f.use)) &&
      (!f.fav || this.favs.includes(c.id)) &&
      (!q || norm(c.name + ' ' + c.tags.join(' ')).includes(q))
    );
  },
  render() {
    const list = this.filtered();
    $('#cmd-count').textContent = `${list.length} de ${DATA.commanders.length} comandantes`;
    $('#cmd-grid').innerHTML = list.length ? list.map((c) => `
      <div class="cmd-card t-${c.type}" role="button" tabindex="0" data-cmd="${esc(c.id)}" aria-label="Abrir ficha de ${esc(c.name)}">
        <button class="fav ${this.favs.includes(c.id) ? 'on' : ''}" data-fav="${esc(c.id)}" aria-label="Favorito" aria-pressed="${this.favs.includes(c.id)}">★</button>
        <div class="name">${esc(c.name)}</div>
        <div class="row"><span class="badge ${c.rarity}">${c.rarity === 'legendary' ? 'Legendario' : 'Épico'}</span>
          <span class="sub"><span class="dot"></span>${esc(DATA.typeLabels[c.type])}</span>
          ${c.verify ? '<span class="badge verify">verificar</span>' : ''}</div>
        <div class="row">${c.roles.map((r) => `<span class="chip">${esc(DATA.roleLabels[r] || r)}</span>`).join('')}</div>
        <div class="sub">${c.seasons.map((s) => esc(DATA.seasonLabels[s])).join(' · ')}</div>
      </div>`).join('') : '<div class="empty">Ningún comandante coincide con estos filtros.</div>';
    $$('.cmd-card', $('#cmd-grid')).forEach((el) => el.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target === el) { e.preventDefault(); this.open(el.dataset.cmd); }
    }));
  },
  skillGuide(c) {
    const lv = parseSkillOrder(c.skill);
    const names = ['Habilidad 1 (activa)', 'Habilidad 2', 'Habilidad 3', 'Habilidad 4'];
    const boxes = lv.map((n, i) => `<div class="sk"><b>${n || '—'}</b><span>${esc(names[i] || 'H' + (i + 1))}</span></div>`).join('') +
      (c.type === 'gather' ? '' : '<div class="sk exp"><b>★</b><span>Pericia</span></div>');
    let why;
    if (c.type === 'gather') {
      why = 'Para un recolector solo importa su habilidad de recolección: sube únicamente lo indicado y no gastes esculturas en habilidades de combate.';
    } else {
      const maxed = lv.filter((n) => n === 5).length;
      why = `Orden <strong>${esc(c.skill)}</strong>: sube primero la habilidad 1 a nivel 5` +
        (maxed > 1 ? `, luego completa hasta ${maxed} habilidades a 5` : '') +
        '. <strong>Por qué bloquear habilidades:</strong> las esculturas se reparten <em>al azar</em> entre las habilidades que ya están desbloqueadas. ' +
        'Si desbloqueas la 2.ª, 3.ª o 4.ª demasiado pronto (al subir estrellas), parte de tus esculturas irá a habilidades que aún no necesitas. ' +
        'Mantén las demás bloqueadas hasta que la 1.ª esté a 5. La pericia se desbloquea al tener las 4 habilidades al máximo: no la persigas antes.';
    }
    return `<div class="sk-row">${boxes}</div><p>${why}</p>`;
  },
  talentVis(c, role) {
    const tpl = DATA.talentTemplates[role];
    if (!tpl) return '';
    const names = [c.tags[0], c.tags[1], c.tags[2]];
    const cls = ['r', 'y', 'b'];
    const keys = ['r', 'y', 'b'];
    const total = 74;
    return `<div class="talent-vis" data-build-body="${esc(role)}">` + keys.map((k, i) => {
      const pts = tpl.split[i];
      const node = tpl[k];
      return `<div class="branch ${cls[i]}">
        <div class="bn"><span>${esc(names[i])}</span><span>${pts} pts</span></div>
        <div class="bar"><i style="width:${Math.round((pts / total) * 100)}%"></i></div>
        <ul>${node.key.map((t) => `<li class="key">${esc(t)}</li>`).join('')}${node.avoid.map((t) => `<li class="avoid">${esc(t)}</li>`).join('')}</ul>
      </div>`;
    }).join('') + '</div>';
  },
  switchBuild(tab) {
    const c = DATA.commanders.find((x) => x.id === tab.dataset.cmdid);
    if (!c) return;
    $$('[data-build]', $('#modal-content')).forEach((t) => t.classList.toggle('active', t === tab));
    $('#build-holder').innerHTML = this.talentVis(c, tab.dataset.build);
  },
  summaryText(c) {
    const lv = c.rarity === 'legendary' ? 'Legendario' : 'Épico';
    const nm = norm(c.name.replace(/\(.*?\)/g, '').trim());
    const pairs = DATA.pairings.filter((p) => norm(p.primary + ' ' + p.secondary).includes(nm)).map((p) => `${p.primary} + ${p.secondary}`);
    return [
      `${c.name} — ${lv}, ${DATA.typeLabels[c.type]} (${c.tags.join(' / ')})`,
      c.why,
      c.type === 'gather' ? '' : `Orden de habilidades: ${c.skill}`,
      `Roles: ${c.roles.map((r) => DATA.roleLabels[r] || r).join(', ')}`,
      pairs.length ? 'Parejas: ' + pairs.join('; ') : ''
    ].filter(Boolean).join('\n');
  },
  treeDetails(c) {
    const ids = [...new Set(c.tags.map((t) => DATA.treeByTag[t]).filter(Boolean))];
    if (!ids.length) return '';
    const li = (a) => a.map((x) => `<li>${esc(x)}</li>`).join('');
    const blocks = ids.map((id, i) => {
      const t = DATA.talentTrees[id];
      const none = !t.must.length && !t.ok.length && !t.avoid.length;
      return `<details class="tree" ${i === 0 ? 'open' : ''}><summary>${esc(t.name)}</summary>
        ${t.must.length ? `<h4>★ Prioriza</h4><ul class="plain">${li(t.must)}</ul>` : ''}
        ${t.ok.length ? `<h4>Útil o según el caso</h4><ul class="plain">${li(t.ok)}</ul>` : ''}
        ${t.avoid.length ? `<h4>✖ Evita</h4><ul class="plain">${li(t.avoid)}</ul>` : ''}
        ${none ? '<p class="small muted">Sin recomendaciones en la guía.</p>' : ''}
        ${t.note ? `<p class="small muted">${esc(t.note)}</p>` : ''}</details>`;
    }).join('');
    const [sl, su] = DATA.talentTreesSource;
    return `<h2>Guía de cada árbol</h2>
      <p class="small muted">Nodos en inglés, como aparecen en el juego. Fuente: <a href="${esc(su)}" target="_blank" rel="noopener noreferrer">${esc(sl)}</a>. La guía no publica cuántos puntos lleva cada nodo.</p>${blocks}`;
  },
  /* ----- Ficha con pestañas y selector de uso ----- */
  sheet: { id: null, tab: 'overview', use: 'open' },
  usesOf(c) {
    const list = c.type === 'gather' ? ['gather'] : c.roles.filter((r) => DATA.uses[r]);
    return list.length ? list : ['open'];
  },
  pairUses(p) {
    const m = norm(p.mode);
    const u = [];
    if (/campo abierto/.test(m)) u.push('open');
    if (/rally|ataque a ciudades/.test(m)) u.push('rally');
    if (/guarnicion/.test(m)) u.push('garrison');
    if (/pve|barbaros/.test(m)) u.push('pve');
    if (/recoleccion/.test(m)) u.push('gather');
    if (/marcha rapida/.test(m)) u.push('fast');
    return u;
  },
  relatedPairs(c) {
    const nm = norm(c.name.replace(/\(.*?\)/g, '').trim());
    return DATA.pairings.filter((p) => norm(p.primary + ' ' + p.secondary).includes(nm));
  },
  open(id, use) {
    const c = DATA.commanders.find((x) => x.id === id);
    if (!c) return;
    const uses = this.usesOf(c);
    this.sheet = { id, tab: 'overview', use: uses.includes(use) ? use : uses[0] };
    const html = `
      <h1 style="margin-bottom:.3rem">${esc(c.name)}</h1>
      <div class="row" style="display:flex;gap:.4rem;flex-wrap:wrap;align-items:center">
        <span class="badge ${c.rarity}">${c.rarity === 'legendary' ? 'Legendario' : 'Épico'}</span>
        <span class="chip"><span class="dot"></span>${esc(DATA.typeLabels[c.type])}</span>
        ${c.tags.map((t) => `<span class="chip">${esc(t)}</span>`).join('')}
        ${c.verify ? '<span class="badge verify">datos por verificar en el juego</span>' : ''}
      </div>
      <div class="use-picker" role="group" aria-label="Para qué lo quieres">
        <span class="small muted">¿Para qué lo quieres?</span>
        ${uses.map((u) => `<button type="button" class="use-chip" data-use="${u}">${DATA.uses[u].icon} ${esc(DATA.uses[u].label)}</button>`).join('')}
      </div>
      <div class="tabs sheet-tabs" role="tablist">
        ${[['overview', 'Resumen'], ['talents', 'Talentos'], ['equip', 'Equipo'], ['pairs', 'Parejas y formación']]
          .map(([k, l]) => `<button type="button" class="tab" role="tab" data-sheet-tab="${k}">${l}</button>`).join('')}
      </div>
      <div id="sheet-pane"></div>`;
    Modal.open(html, 't-' + c.type);
    this.renderSheet();
  },
  renderSheet() {
    const c = DATA.commanders.find((x) => x.id === this.sheet.id);
    if (!c) return;
    const { tab, use } = this.sheet;
    const root = $('#modal-content');
    $$('[data-use]', root).forEach((b) => { const on = b.dataset.use === use; b.classList.toggle('active', on); b.setAttribute('aria-pressed', String(on)); });
    $$('[data-sheet-tab]', root).forEach((b) => { const on = b.dataset.sheetTab === tab; b.classList.toggle('active', on); b.setAttribute('aria-selected', String(on)); });
    const fn = { overview: 'paneOverview', talents: 'paneTalents', equip: 'paneEquip', pairs: 'panePairs' }[tab];
    $('#sheet-pane').innerHTML = this[fn](c, use);
  },
  srcLine(list) {
    const l = (list || []).filter(Boolean);
    if (!l.length) return '';
    return `<p class="small muted">Fuentes: ${l.map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(n)}</a>`).join(' · ')}</p>`;
  },
  pairsForUse(c, use) {
    const rel = this.relatedPairs(c);
    const hit = rel.filter((p) => this.pairUses(p).includes(use));
    return { list: hit.length ? hit : rel, exact: hit.length > 0 };
  },
  useSummary(c, use) {
    const cb = DATA.commanderBuilds[c.id];
    const b = cb && cb.builds && cb.builds[use] && cb.builds[use][0];
    const tpl = DATA.talentTemplates[use];
    const path = DATA.gearPaths[c.type];
    const acc = DATA.accessoriesByUse[use];
    const pr = this.pairsForUse(c, use);
    const rows = [];
    rows.push(['Talentos', b ? b.name : (tpl ? `plantilla general de ${tpl.label.toLowerCase()} (${tpl.split.join(' / ')} puntos en ${c.tags.slice(0, 3).join(', ')})` : 'sin plantilla para este uso')]);
    if (path) rows.push(['Equipo', `${path.stages.map((x) => x.label).join(' → ')}`]);
    if (acc && acc.groups.length) rows.push(['Accesorios', acc.groups[0].items.slice(0, 2).map((i) => i[0]).join(' + ')]);
    if (cb && cb.formation) rows.push(['Formación', cb.formation]);
    if (pr.list.length) rows.push(['Parejas', pr.list.slice(0, 3).map((p) => (norm(p.primary).includes(norm(c.name.replace(/\(.*?\)/g, '').trim())) ? p.secondary : p.primary)).join(', ')]);
    return `<ul class="plain">${rows.map(([k, v]) => `<li><strong>${esc(k)}:</strong> ${esc(v)}</li>`).join('')}</ul>`;
  },
  paneOverview(c, use) {
    return `
      <p style="margin-top:.7rem">${esc(c.why)}</p>
      <p class="small muted">Roles: ${c.roles.map((r) => esc(DATA.roleLabels[r] || r)).join(', ')} · Temporadas: ${c.seasons.map((s) => esc(DATA.seasonLabels[s])).join(', ')}</p>
      <button class="btn ghost small" data-modal-fav="${esc(c.id)}">${this.favs.includes(c.id) ? '★ Quitar de favoritos' : '☆ Añadir a favoritos'}</button>
      <button class="btn ghost small" data-share="${esc(c.id)}">🔗 Copiar enlace</button>
      <button class="btn ghost small" data-share-text="${esc(c.id)}">📋 Copiar resumen</button>
      <h2>Para ${esc(DATA.uses[use].label.toLowerCase())}</h2>
      <p class="small muted">${esc(DATA.uses[use].desc)} Cambia el uso arriba para ver otra recomendación.</p>
      ${this.useSummary(c, use)}
      <h2>Orden óptimo de subida de habilidades</h2>
      ${this.skillGuide(c)}
      ${c.notes && c.notes.length ? `<h2>Notas</h2><ul class="plain">${c.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}`;
  },
  paneTalents(c, use) {
    const cb = DATA.commanderBuilds[c.id];
    const builds = (cb && cb.builds && cb.builds[use]) || [];
    const tpl = DATA.talentTemplates[use];
    const nodes = DATA.commanderNodes[c.id] || [];
    const li = (a) => a.map((x) => `<li>${esc(x)}</li>`).join('');
    return `<h2>Talentos para ${esc(DATA.uses[use].label.toLowerCase())}</h2>
      ${builds.length
        ? builds.map((b) => `<div class="build-card"><h3>${esc(b.name)}</h3><ol class="plain">${li(b.steps)}</ol>${b.note ? `<p class="small muted">${esc(b.note)}</p>` : ''}</div>`).join('') + this.srcLine([cb.src])
        : `<div class="callout">Las guías que he consultado no tienen una build de ${esc(DATA.uses[use].label.toLowerCase())} para ${esc(c.name)}. Usa el reparto orientativo de abajo y la guía de cada árbol.</div>`}
      ${tpl ? `<h3>Reparto orientativo: ${esc(tpl.label)}</h3>
        <p class="small muted">Plantilla general de 74 puntos (nivel 60), no específica de este comandante. ★ nodos a buscar · ✖ nodos a evitar.</p>
        ${this.talentVis(c, use)}` : ''}
      ${nodes.length && !builds.length ? `<h3>Nodos concretos citados por las guías</h3><ul class="plain">${li(nodes)}</ul>` : ''}
      ${this.treeDetails(c)}`;
  },
  paneEquip(c, use) {
    const u = DATA.uses[use];
    const acc = DATA.accessoriesByUse[use] || { groups: [], budget: [] };
    const path = DATA.gearPaths[c.type];
    const focus = (DATA.statFocus[c.type] || {})[use];
    const items = (a) => a.map(([n, e]) => `<li><strong>${esc(n)}</strong>${e ? ' — ' + esc(e) : ''}</li>`).join('');
    const accHtml = acc.groups.length
      ? acc.groups.map((g) => `<div class="acc-group"><h4>${esc(g.label)}</h4><ul class="plain">${items(g.items)}</ul></div>`).join('') +
        (acc.budget.length ? `<div class="acc-group"><h4>Opción económica</h4><ul class="plain">${items(acc.budget)}</ul>${acc.budgetNote ? `<p class="small muted">${esc(acc.budgetNote)}</p>` : ''}</div>` : '')
      : '<p class="small muted">Las guías que consulté no recomiendan accesorios para este uso.</p>';
    let gearHtml;
    if (path) {
      gearHtml = `<h3>Camino de equipo (${esc(DATA.typeLabels[c.type].toLowerCase())})</h3>
        <ol class="stage-list">${path.stages.map((st) => `<li><strong>${esc(st.label)}</strong><ul class="plain">${st.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></li>`).join('')}</ol>
        <h4>Prioridades</h4><ul class="plain">${path.priority.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
        <h4>Bonos de set</h4><ul class="plain">${path.sets.map(([n, e]) => `<li><strong>${esc(n)}</strong>: ${esc(e)}</li>`).join('')}</ul>`;
    } else {
      const g = DATA.gear[c.type] || DATA.gear.mixed;
      gearHtml = `<h3>Consejos generales</h3><div class="gear-grid">
        <div><h4>💚 F2P</h4><ul class="plain">${g.f2p.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
        <div><h4>👑 Óptimo</h4><ul class="plain">${g.best.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div></div>
        <p class="small muted">Para este tipo de comandante no he encontrado un camino de equipo detallado.</p>`;
    }
    return `<h2>Equipo para ${esc(u.label.toLowerCase())}</h2>
      ${focus ? `<p><strong>Estadísticas a priorizar:</strong> ${esc(focus)}</p>` : ''}
      <h3>Accesorios</h3>${accHtml}
      ${gearHtml}
      <p class="small muted">Los nombres de objetos están en inglés, como aparecen en el juego.</p>
      ${this.srcLine(DATA.gearSources)}`;
  },
  panePairs(c, use) {
    const cb = DATA.commanderBuilds[c.id];
    const pr = this.pairsForUse(c, use);
    const notes = (cb && cb.pairNotes) || [];
    return `<h2>Formación y tropas</h2>
      <ul class="plain">
        <li><strong>Tropas:</strong> ${esc((cb && cb.troops) || DATA.troopAdvice[c.type] || '')}</li>
        <li><strong>Formación:</strong> ${cb && cb.formation ? esc(cb.formation) : 'las guías consultadas no la indican para este comandante.'}</li>
      </ul>
      <h2>Parejas para ${esc(DATA.uses[use].label.toLowerCase())}</h2>
      ${pr.list.length
        ? (pr.exact ? '' : `<p class="small muted">Ninguna pareja está marcada para este uso; estas son todas las que tengo de ${esc(c.name)}.</p>`) +
          pr.list.map((p) => `<div class="pair-mini t-${esc(p.troop)}"><div class="names"><strong>${esc(p.primary)}</strong> + ${esc(p.secondary)} <span class="badge ${p.tier}">${p.tier === 'f2p' ? 'F2P' : 'Meta'}</span>${p.verify ? ' <span class="badge verify">verificar</span>' : ''}</div>
              <div class="small muted">${esc(p.mode)}</div>
              <p>${esc(p.why)}</p><p class="small"><strong>Evita:</strong> ${esc(p.avoid)}</p></div>`).join('')
        : '<p class="small muted">No tengo parejas guardadas para este comandante.</p>'}
      ${notes.length ? `<h3>Qué dicen las guías de cada compañero</h3><ul class="plain">${notes.map(([n, t]) => `<li><strong>${esc(n)}</strong>: ${esc(t)}</li>`).join('')}</ul>${this.srcLine([cb.src])}` : ''}`;
  }
};

/* ---------- Plantilla inicial de «Mi cuenta» (se aplica una vez por versión, sin pisar lo que ya marcaste) ---------- */
DATA.accountSeed = { version: 1, cmds: { 'sun-tzu': { lv: 43 }, bjorn: { lv: 30 }, joan: { lv: 27 }, keira: { lv: 1 } } };

/* ---------- Mi cuenta ---------- */
const Account = {
  cmds: {}, filters: { q: '', owned: false },
  int(v, min, max, def) {
    const n = parseInt(v, 10);
    return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : def;
  },
  ownedCount() { return Object.values(Store.get('account.cmds', {})).filter((r) => r && r.own).length; },
  rec(id) {
    const r = this.cmds[id] || {};
    return { own: !!r.own, lv: this.int(r.lv, 1, 60, 1), stars: this.int(r.stars, 0, 5, 0), sk: [0, 1, 2, 3].map((i) => this.int((r.sk || [])[i], 1, 5, 1)) };
  },
  target(c) { return parseSkillOrder(c.skill).slice(0, 4).map((n) => Math.max(1, Number(n) || 1)); },
  /** Progreso 0-100 frente al orden de habilidades recomendado. */
  progress(c, r) {
    const t = this.target(c);
    const denom = t.reduce((a, n) => a + (n - 1), 0);
    const skillPct = denom ? t.reduce((a, n, i) => a + (Math.min(r.sk[i], n) - 1), 0) / denom : 1;
    const lvPct = r.lv / 60, starPct = r.stars / 5;
    const pct = c.type === 'gather' ? 0.6 * skillPct + 0.4 * lvPct : 0.5 * skillPct + 0.3 * lvPct + 0.2 * starPct;
    return Math.round(pct * 100);
  },
  nextStep(c, r) {
    const t = this.target(c);
    const i = t.findIndex((n, k) => r.sk[k] < n);
    if (i >= 0) return `Sube la habilidad ${i + 1} al nivel ${t[i]} (ahora ${r.sk[i]}).`;
    if (r.lv < 60) return `Sube el comandante al nivel 60 (ahora ${r.lv}).`;
    if (c.type !== 'gather' && r.stars < 5) return `Sube estrellas con esculturas (ahora ${r.stars} de 5).`;
    return 'Completo según el orden recomendado.';
  },
  init() {
    this.cmds = Store.get('account.cmds', {});
    if (Store.get('account.seed', 0) < DATA.accountSeed.version) {
      Object.entries(DATA.accountSeed.cmds).forEach(([id, r]) => {
        if (!this.cmds[id]) this.cmds[id] = { own: true, lv: r.lv, stars: r.stars || 0, sk: [1, 1, 1, 1] };
      });
      Store.set('account.cmds', this.cmds);
      Store.set('account.seed', DATA.accountSeed.version);
    }
    this.filters = { ...this.filters, ...Store.get('account.filters', {}) };
    $('#acc-search').value = this.filters.q;
    $('#acc-owned').checked = !!this.filters.owned;
    const upd = () => {
      this.filters = { q: $('#acc-search').value, owned: $('#acc-owned').checked };
      Store.set('account.filters', this.filters);
      this.renderList();
    };
    $('#acc-search').addEventListener('input', debounce(upd, 120));
    $('#acc-owned').addEventListener('change', upd);
    const list = $('#acc-list');
    list.addEventListener('click', (e) => {
      const b = e.target.closest('[data-acc-open]');
      if (b) Commanders.open(b.dataset.accOpen);
    });
    list.addEventListener('change', (e) => {
      const el = e.target.closest('[data-acc]');
      if (!el) return;
      const id = el.dataset.id, k = el.dataset.acc;
      const c = DATA.commanders.find((x) => x.id === id);
      if (!c) return;
      const r = this.rec(id);
      if (k === 'own') r.own = el.checked;
      else if (k === 'lv') r.lv = this.int(el.value, 1, 60, 1);
      else if (k === 'stars') r.stars = this.int(el.value, 0, 5, 0);
      else if (k === 'sk') r.sk[Number(el.dataset.i)] = this.int(el.value, 1, 5, 1);
      this.cmds[id] = r;
      Store.set('account.cmds', this.cmds);
      const card = el.closest('[data-card]');
      if (k === 'own' && this.filters.owned && !r.own) this.renderList();
      else if (card) {
        card.outerHTML = this.card(c);
        const sel = `[data-id="${id}"][data-acc="${k}"]` + (k === 'sk' ? `[data-i="${el.dataset.i}"]` : '');
        const again = $(sel, list);
        if (again) again.focus();
      }
      this.renderStats();
      Dashboard.renderStats();
    });
    this.render();
  },
  render() { this.renderStats(); this.renderList(); },
  renderStats() {
    const owned = DATA.commanders.filter((c) => this.rec(c.id).own);
    const prog = owned.map((c) => this.progress(c, this.rec(c.id)));
    const avg = prog.length ? Math.round(prog.reduce((a, b) => a + b, 0) / prog.length) : 0;
    const stars = owned.reduce((a, c) => a + this.rec(c.id).stars, 0);
    $('#acc-stats').innerHTML = [
      ['🛡️ Comandantes que tienes', `${owned.length} / ${DATA.commanders.length}`],
      ['📈 Progreso medio', avg + '%'],
      ['⭐ Estrellas en total', stars],
      ['🏁 Completos', prog.filter((p) => p >= 100).length]
    ].map(([l, n]) => `<div class="stat"><div class="num">${esc(n)}</div><div class="lbl">${esc(l)}</div></div>`).join('');
  },
  card(c) {
    const r = this.rec(c.id), t = this.target(c), id = esc(c.id);
    const pct = this.progress(c, r);
    const opts = (from, to, cur, suffix) => Array.from({ length: to - from + 1 }, (_, i) => from + i)
      .map((n) => `<option value="${n}" ${n === cur ? 'selected' : ''}>${n}${suffix}</option>`).join('');
    const body = r.own ? `
      <div class="acc-fields">
        <label>Nivel<input type="number" min="1" max="60" step="1" inputmode="numeric" value="${r.lv}" data-acc="lv" data-id="${id}"></label>
        <label>Estrellas<select data-acc="stars" data-id="${id}">${opts(0, 5, r.stars, '★')}</select></label>
        ${r.sk.map((v, i) => `<label>Hab. ${i + 1} <span class="muted small">(meta ${t[i]})</span><select data-acc="sk" data-i="${i}" data-id="${id}">${opts(1, 5, v, '')}</select></label>`).join('')}
      </div>
      <div class="progress-wrap"><div class="progress"><div class="progress-bar" style="width:${pct}%"></div></div><span class="small muted">${pct}%</span></div>
      <p class="small acc-next">➡️ ${esc(this.nextStep(c, r))}</p>` : '';
    return `<article class="acc-card t-${c.type} ${r.own ? 'owned' : ''}" data-card="${id}">
      <div class="acc-head">
        <label class="check-inline"><input type="checkbox" data-acc="own" data-id="${id}" ${r.own ? 'checked' : ''}> <strong>${esc(c.name)}</strong></label>
        <span class="badge ${c.rarity}">${c.rarity === 'legendary' ? 'Legendario' : 'Épico'}</span>
        <span class="chip">${esc(DATA.typeLabels[c.type])}</span>
        <button class="btn ghost small" type="button" data-acc-open="${id}">Ver ficha</button>
      </div>${body}</article>`;
  },
  renderList() {
    const q = norm(this.filters.q || '');
    const list = DATA.commanders.filter((c) =>
      (!this.filters.owned || this.rec(c.id).own) && (!q || norm(c.name + ' ' + c.tags.join(' ')).includes(q)));
    $('#acc-list').innerHTML = list.length ? list.map((c) => this.card(c)).join('')
      : `<div class="empty">${this.filters.owned ? 'Aún no has marcado ningún comandante. Desmarca «Solo los que tengo» para verlos todos.' : 'Sin resultados.'}</div>`;
  }
};

/* ---------- Parejas ---------- */
const Pairings = {
  state: { stage: 'all', troop: 'all', tier: 'all' },
  init() {
    const saved = Store.get('pair.state', null);
    if (saved) this.state = { ...this.state, ...saved };
    const stages = [['all', 'Todas'], ['kvk1', 'KvK 1'], ['kvk2', 'KvK 2'], ['kvk3', 'KvK 3'], ['soc', 'Conquista']];
    $('#pair-stage').innerHTML = stages.map(([k, l]) => `<button class="tab" role="tab" data-stage="${k}">${l}</button>`).join('');
    $('#pair-stage').addEventListener('click', (e) => {
      const b = e.target.closest('[data-stage]');
      if (!b) return;
      this.state.stage = b.dataset.stage; this.save(); this.render();
    });
    $('#pair-troop').value = this.state.troop;
    $('#pair-tier').value = this.state.tier;
    $('#pair-troop').addEventListener('change', (e) => { this.state.troop = e.target.value; this.save(); this.render(); });
    $('#pair-tier').addEventListener('change', (e) => { this.state.tier = e.target.value; this.save(); this.render(); });
    $('#pair-grid').addEventListener('click', (e) => {
      const b = e.target.closest('[data-copy-pair]');
      if (!b) return;
      const p = DATA.pairings.find((x) => x.id === b.dataset.copyPair);
      if (!p) return;
      const txt = `${p.primary} + ${p.secondary} (${p.tier === 'f2p' ? 'F2P' : 'Meta'}, ${p.mode})\nPor qué funciona: ${p.why}\nEvita: ${p.avoid}`;
      copyText(txt).then((ok) => toast(ok ? 'Marcha copiada' : 'No se pudo copiar'));
    });
    this.render();
  },
  save() { Store.set('pair.state', this.state); },
  render() {
    const s = this.state;
    $$('#pair-stage .tab').forEach((b) => {
      const on = b.dataset.stage === s.stage;
      b.classList.toggle('active', on); b.setAttribute('aria-selected', String(on));
    });
    const list = DATA.pairings.filter((p) =>
      (s.stage === 'all' || p.stages.includes(s.stage)) &&
      (s.troop === 'all' || p.troop === s.troop) &&
      (s.tier === 'all' || p.tier === s.tier));
    $('#pair-grid').innerHTML = list.length ? list.map((p) => `
      <article class="pair-card t-${p.troop}" id="pair-${esc(p.id)}">
        <div class="names">${esc(p.primary)} <small>(principal)</small><br>+ ${esc(p.secondary)} <small>(secundario)</small></div>
        <div class="row">
          <span class="badge ${p.tier}">${p.tier === 'f2p' ? 'F2P / bajo coste' : 'Meta / ballena'}</span>
          <span class="chip">${esc(DATA.typeLabels[p.troop] || (p.troop === 'pve' ? 'PvE / Bárbaros' : p.troop))}</span>
          <span class="chip">${esc(p.mode)}</span>
          ${p.verify ? '<span class="badge verify">verificar</span>' : ''}
        </div>
        <div class="why"><strong>Por qué funciona:</strong> ${esc(p.why)}</div>
        <div class="err"><strong>Evita:</strong> ${esc(p.avoid)}</div>
        <div class="small muted">${p.stages.map((x) => esc(DATA.seasonLabels[x])).join(' · ')}</div>
        <div><button class="btn ghost small" data-copy-pair="${esc(p.id)}">📋 Copiar marcha</button></div>
      </article>`).join('') : '<div class="empty">No hay parejas con estos filtros. Prueba con otra etapa o tropa.</div>';
  }
};

/* ---------- Eventos ---------- */
const Events = {
  allOpen: false,
  init() {
    $('#event-search').addEventListener('input', debounce(() => this.render(), 120));
    $('#events-toggle').addEventListener('click', () => {
      this.allOpen = !this.allOpen;
      $$('#event-list details').forEach((d) => { d.open = this.allOpen; });
    });
    this.render();
  },
  list(items) { return `<ul class="plain">${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`; },
  sections(e) {
    return [['Paso a paso', e.steps, false], ['Consejos F2P', e.f2p, false], ['Gemas', e.gems, false],
      ['Aceleradores', e.speed, false], ['Qué priorizar en la tienda', e.shop, true]]
      .filter(([, items]) => items && items.length)
      .map(([t, items, full]) => `<div${full ? ' class="full"' : ''}><h4>${t}</h4>${this.list(items)}</div>`).join('');
  },
  sources(e) {
    if (e.unverified) return '<div class="full"><p class="small muted">Esta ficha es orientativa: no he podido contrastarla con guías. Compárala con la pestaña del evento en el juego.</p></div>';
    if (!e.src || !e.src.length) return '';
    return `<div class="full"><p class="small muted">Fuentes: ${e.src.map(([l, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(l)}</a>`).join(' · ')}</p></div>`;
  },
  render() {
    const q = norm($('#event-search').value || '');
    const list = DATA.events.filter((e) => !q || norm(e.name + ' ' + e.summary).includes(q));
    $('#event-list').innerHTML = list.length ? list.map((e) => `
      <details class="event" id="ev-${esc(e.id)}">
        <summary><span class="ico">${e.icon}</span>${esc(e.name)}${e.unverified ? ' <span class="badge verify">sin fuente contrastada</span>' : ''}</summary>
        <div class="body">
          <div class="full"><p>${esc(e.summary)}</p><p class="small muted">🗓 ${esc(e.freq)}</p></div>
          ${this.sections(e)}
          ${this.sources(e)}
        </div>
      </details>`).join('') : '<div class="empty">Sin resultados.</div>';
  }
};

/* ---------- Calculadoras ---------- */
function stepperHTML(attrs, label, value) {
  return `<div class="stepper"><div class="lab">${esc(label)}</div>
    <div class="ctl"><button type="button" data-step="-1" aria-label="Restar ${esc(label)}">−</button>
    <input type="number" min="0" step="1" inputmode="numeric" value="${value || 0}" ${attrs} aria-label="Cantidad ${esc(label)}">
    <button type="button" data-step="1" aria-label="Sumar ${esc(label)}">+</button></div></div>`;
}
function bindSteppers(root, onChange) {
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-step]');
    if (!b) return;
    const input = b.parentElement.querySelector('input');
    const step = Number(b.dataset.step) * (e.shiftKey ? 10 : 1);
    input.value = String(Math.max(0, (parseInt(input.value, 10) || 0) + step));
    onChange(input);
  });
  root.addEventListener('input', (e) => {
    const i = e.target.closest('input[type="number"]');
    if (i) {
      if (i.value !== '' && Number(i.value) < 0) i.value = '0';
      onChange(i);
    }
  });
}

const RSS = {
  state: null,
  init() {
    const def = { packs: {}, city: {}, protect: {} };
    this.state = Store.get('calc.rss', def);
    this.state.packs = this.state.packs || {}; this.state.city = this.state.city || {}; this.state.protect = this.state.protect || {};
    const body = $('#rss-body');
    body.innerHTML = '<div class="res-grid">' + DATA.rssTypes.map((r) => `
      <div class="res-card">
        <h3><span>${r.icon} ${esc(r.name)}</span><span class="tot" data-tot="${r.id}">0</span></h3>
        <div class="steppers">${DATA.rssPacks.map((p) => stepperHTML(`data-res="${r.id}" data-pack="${p}"`, fmtCompact(p), (this.state.packs[r.id] || {})[p])).join('')}</div>
        <div class="mini-fields">
          <label>En la ciudad (opcional)<input type="text" data-city="${r.id}" placeholder="ej. 2.5m" value="${esc(this.state.city[r.id] || '')}"></label>
          <label>Protección del almacén<input type="text" data-protect="${r.id}" placeholder="ej. 1.2m" value="${esc(this.state.protect[r.id] || '')}"></label>
        </div>
      </div>`).join('') + '</div>';
    bindSteppers(body, (input) => this.onInput(input));
    body.addEventListener('input', (e) => {
      const t = e.target;
      if (t.dataset.city) { this.state.city[t.dataset.city] = t.value; this.save(); this.calc(); }
      if (t.dataset.protect) { this.state.protect[t.dataset.protect] = t.value; this.save(); this.calc(); }
    });
    $('[data-reset="rss"]').addEventListener('click', () => { Store.del('calc.rss'); this.init(); toast('Recursos reiniciados'); });
    this.calc();
  },
  save() { Store.set('calc.rss', this.state); },
  onInput(input) {
    if (!input.dataset.res) return;
    const r = input.dataset.res;
    this.state.packs[r] = this.state.packs[r] || {};
    this.state.packs[r][input.dataset.pack] = Math.max(0, parseInt(input.value, 10) || 0);
    this.save(); this.calc();
  },
  /** Calcula totales (pura, útil para pruebas). */
  compute(state) {
    const rows = DATA.rssTypes.map((r) => {
      const packs = state.packs[r.id] || {};
      const bag = DATA.rssPacks.reduce((a, p) => a + p * (Math.max(0, parseInt(packs[p], 10) || 0)), 0);
      const city = parseAmount(state.city[r.id]);
      const protect = parseAmount(state.protect[r.id]);
      const total = bag + city;
      const exposed = protect > 0 ? Math.max(0, total - protect) : null;
      return { id: r.id, name: r.name, icon: r.icon, bag, city, protect, total, exposed };
    });
    return { rows, bag: rows.reduce((a, r) => a + r.bag, 0), total: rows.reduce((a, r) => a + r.total, 0) };
  },
  calc() {
    const res = this.compute(this.state);
    res.rows.forEach((r) => {
      const el = $(`[data-tot="${r.id}"]`);
      if (el) el.textContent = fmt(r.bag);
    });
    const alerts = res.rows.filter((r) => r.exposed !== null && r.exposed > 0);
    $('#rss-summary').innerHTML = `<div class="sum-box">
      <div class="table-wrap"><table class="table"><thead><tr><th>Recurso</th><th>Mochila</th><th>Ciudad</th><th>Total real</th><th>Protección</th><th>Expuesto</th></tr></thead><tbody>
      ${res.rows.map((r) => `<tr><td>${r.icon} ${esc(r.name)}</td><td>${fmt(r.bag)}</td><td>${fmt(r.city)}</td><td><strong>${fmt(r.total)}</strong></td>
        <td>${r.protect ? fmt(r.protect) : '—'}</td>
        <td>${r.exposed === null ? '—' : (r.exposed > 0 ? `<span style="color:var(--bad)">${fmt(r.exposed)}</span>` : '<span style="color:var(--ok)">0</span>')}</td></tr>`).join('')}
      </tbody></table></div>
      <p>Total combinado: <span class="big-total">${fmt(res.total)}</span> <span class="muted small">(${fmtCompact(res.total)}) · solo mochila: ${fmt(res.bag)}</span></p>
      ${alerts.length
        ? `<div class="callout bad"><strong>⚠️ Por encima de la protección del almacén:</strong> ${alerts.map((a) => `${a.icon} ${esc(a.name)} (+${fmt(a.exposed)})`).join(' · ')}. Si abres todo de golpe, esa parte quedaría expuesta a saqueos. Gasta, escuda o abre por tandas.</div>`
        : '<div class="callout good">Sin alertas. Si no has indicado la protección del almacén, introdúcela para recibir avisos.</div>'}
    </div>`;
    Troops.render();
  }
};

const Speed = {
  state: null, tab: 'universal',
  init() {
    this.state = Store.get('calc.speed', {});
    this.tab = Store.get('calc.speed.tab', 'universal');
    const tabs = $('#speed-tabs');
    tabs.innerHTML = DATA.speedCats.map((c) => `<button class="tab" role="tab" data-cat="${c.id}">${c.icon} ${esc(c.name)}</button>`).join('');
    tabs.addEventListener('click', (e) => {
      const b = e.target.closest('[data-cat]');
      if (!b) return;
      this.tab = b.dataset.cat; Store.set('calc.speed.tab', this.tab); this.renderBody();
    });
    const body = $('#speed-body');
    bindSteppers(body, (input) => {
      const cat = input.dataset.cat;
      this.state[cat] = this.state[cat] || {};
      this.state[cat][input.dataset.min] = Math.max(0, parseInt(input.value, 10) || 0);
      Store.set('calc.speed', this.state);
      this.summary();
    });
    $('[data-reset="speed"]').addEventListener('click', () => { Store.del('calc.speed'); this.state = {}; this.renderBody(); toast('Aceleradores reiniciados'); });
    this.renderBody();
  },
  renderBody() {
    $$('#speed-tabs .tab').forEach((b) => b.classList.toggle('active', b.dataset.cat === this.tab));
    const cat = this.tab;
    $('#speed-body').innerHTML = '<div class="steppers">' + DATA.speedDenoms.map((d) =>
      stepperHTML(`data-cat="${cat}" data-min="${d.min}"`, d.label, (this.state[cat] || {})[d.min])).join('') + '</div>';
    this.summary();
  },
  catMinutes(state, cat) {
    const s = state[cat] || {};
    return DATA.speedDenoms.reduce((a, d) => a + d.min * (Math.max(0, parseInt(s[d.min], 10) || 0)), 0);
  },
  /** Totales por categoría y combinables por actividad (pura, útil para pruebas). */
  compute(state) {
    const own = {};
    DATA.speedCats.forEach((c) => { own[c.id] = this.catMinutes(state, c.id); });
    const combined = {};
    DATA.speedCats.forEach((c) => { combined[c.id] = own[c.id] + c.combos.reduce((a, k) => a + own[k], 0); });
    const all = Object.values(own).reduce((a, b) => a + b, 0);
    return { own, combined, all };
  },
  summary() {
    const r = this.compute(this.state);
    $('#speed-summary').innerHTML = `<div class="sum-box"><div class="table-wrap"><table class="table">
      <thead><tr><th>Categoría</th><th>Solo esta categoría</th><th>Total utilizable (con universales)</th></tr></thead><tbody>
      ${DATA.speedCats.map((c) => `<tr><td>${c.icon} ${esc(c.name)}</td><td>${minsToDHM(r.own[c.id]).text}</td>
        <td><strong>${minsToDHM(r.combined[c.id]).text}</strong>${c.combos.length ? ' <span class="muted small">(incluye universal)</span>' : ''}</td></tr>`).join('')}
      </tbody></table></div>
      <p>Total absoluto: <span class="big-total">${minsToDHM(r.all).text}</span> <span class="muted small">(${fmt(r.all)} minutos)</span></p>
      <p class="small muted">Los universales sirven para cualquier actividad: no los sumes dos veces al planificar. Mantén Mayús pulsado al hacer clic en ± para sumar de 10 en 10.</p></div>`;
    Plan.render();
    Troops.render();
  }
};

/* ---------- Entrenamiento de tropas ---------- */
DATA.troopPower = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 10 };
const Troops = {
  state: null,
  def() { return { n: '', tier: '4', from: '0', bonus: '', food: '', wood: '', stone: '', gold: '', secs: '' }; },
  num(v) { const n = parseFloat(String(v === undefined || v === null ? '' : v).replace(',', '.')); return Number.isFinite(n) && n > 0 ? n : 0; },
  /** Cálculo puro. unit = coste por tropa; have = recursos disponibles; speedMin = minutos de aceleradores utilizables. */
  compute({ n, tier, from, bonus, unit, secs }, have, speedMin) {
    const res = ['food', 'wood', 'stone', 'gold'].map((id) => {
      const need = (unit[id] || 0) * n, h = have[id] || 0;
      return { id, need, have: h, missing: Math.max(0, need - h) };
    });
    const timeSecs = (secs * n) / (1 + (bonus || 0) / 100);
    const timeMin = Math.ceil(timeSecs / 60);
    const costed = ['food', 'wood', 'stone', 'gold'].filter((id) => (unit[id] || 0) > 0);
    const afford = costed.length ? Math.min(...costed.map((id) => Math.floor((have[id] || 0) / unit[id]))) : null;
    const power = tier > from ? n * (DATA.troopPower[tier] - (from ? DATA.troopPower[from] : 0)) : 0;
    return { res, timeMin, afford, power, remainMin: Math.max(0, timeMin - speedMin), spareMin: Math.max(0, speedMin - timeMin) };
  },
  init() {
    this.state = { ...this.def(), ...Store.get('calc.troops', {}) };
    const tierOpts = (from) => [1, 2, 3, 4, 5].map((t) => `<option value="${t}">T${t}</option>`).join('');
    $('#troops-body').innerHTML = `
      <div class="callout">No he encontrado tablas de costes fiables, así que los introduces tú. En la pantalla de entrenamiento pon <strong>cantidad 1</strong> y apunta lo que pide y el tiempo que marca (en segundos).</div>
      <div class="form-grid">
        <label>Cantidad de tropas<input type="text" id="tr-n" placeholder="ej. 50k"></label>
        <label>Tier a entrenar<select id="tr-tier">${tierOpts()}</select></label>
        <label>Mejora desde<select id="tr-from"><option value="0">Entrenamiento nuevo</option>${[1, 2, 3, 4].map((t) => `<option value="${t}">T${t} → mejora</option>`).join('')}</select></label>
        <label>Bonus de velocidad de entrenamiento (%)<input type="text" id="tr-bonus" placeholder="ej. 45"></label>
        <label>🌾 Comida por tropa<input type="text" id="tr-food" placeholder="0"></label>
        <label>🪵 Madera por tropa<input type="text" id="tr-wood" placeholder="0"></label>
        <label>🪨 Piedra por tropa<input type="text" id="tr-stone" placeholder="0"></label>
        <label>🪙 Oro por tropa<input type="text" id="tr-gold" placeholder="0"></label>
        <label>Segundos por tropa<input type="text" id="tr-secs" placeholder="ej. 6"></label>
      </div>
      <div id="troops-result"></div>`;
    const map = { 'tr-n': 'n', 'tr-tier': 'tier', 'tr-from': 'from', 'tr-bonus': 'bonus', 'tr-food': 'food', 'tr-wood': 'wood', 'tr-stone': 'stone', 'tr-gold': 'gold', 'tr-secs': 'secs' };
    Object.entries(map).forEach(([id, k]) => { $('#' + id).value = this.state[k]; });
    $('#troops-body').addEventListener('input', (e) => {
      const k = map[e.target.id];
      if (!k) return;
      this.state[k] = e.target.value;
      Store.set('calc.troops', this.state);
      this.render();
    });
    $('[data-reset="troops"]').addEventListener('click', () => { Store.del('calc.troops'); this.init(); toast('Entrenamiento reiniciado'); });
    this.render();
  },
  render() {
    if (!this.state || !RSS.state || !Speed.state || !$('#troops-result')) return;
    const st = this.state;
    const have = {};
    RSS.compute(RSS.state).rows.forEach((r) => { have[r.id] = r.total; });
    const o = Speed.compute(Speed.state).own;
    const speedMin = (o.train || 0) + (o.universal || 0);
    const input = {
      n: parseAmount(st.n), tier: Number(st.tier) || 4, from: Number(st.from) || 0, bonus: this.num(st.bonus), secs: this.num(st.secs),
      unit: { food: this.num(st.food), wood: this.num(st.wood), stone: this.num(st.stone), gold: this.num(st.gold) }
    };
    const box = $('#troops-result');
    if (!input.n) { box.innerHTML = '<p class="small muted">Escribe cuántas tropas quieres entrenar y lo que cuesta cada una.</p>'; return; }
    const r = this.compute(input, have, speedMin);
    const names = { food: '🌾 Comida', wood: '🪵 Madera', stone: '🪨 Piedra', gold: '🪙 Oro' };
    const rows = r.res.filter((x) => x.need > 0).map((x) => `<tr><td>${names[x.id]}</td><td>${fmt(x.need)}</td><td>${fmt(x.have)}</td>
      <td>${x.missing > 0 ? `<span style="color:var(--bad)">${fmt(x.missing)}</span>` : '✅'}</td></tr>`).join('');
    const timeTxt = input.secs ? minsToDHM(r.timeMin).text : null;
    box.innerHTML = `<div class="sum-box">
      ${rows ? `<div class="table-wrap"><table class="table"><thead><tr><th>Recurso</th><th>Necesitas</th><th>Tienes (mochila + ciudad)</th><th>Faltan</th></tr></thead><tbody>${rows}</tbody></table></div>` : '<p class="small muted">Introduce el coste por tropa para comparar con tus recursos.</p>'}
      ${r.afford !== null ? `<p>Con tus recursos actuales podrías entrenar como máximo <strong>${fmt(r.afford)}</strong> tropas.</p>` : ''}
      ${timeTxt ? `<p>Tiempo de entrenamiento: <span class="big-total">${timeTxt}</span>${input.bonus ? ` <span class="muted small">(con +${input.bonus}% de velocidad)</span>` : ''}</p>
        <p>Aceleradores de entrenamiento + universales: <strong>${minsToDHM(speedMin).text}</strong> → ${r.remainMin > 0 ? `te faltan <strong>${minsToDHM(r.remainMin).text}</strong>` : `te sobran <strong>${minsToDHM(r.spareMin).text}</strong>`}.</p>` : ''}
      <p>Poder ganado: ${input.tier > input.from ? `≈ <strong>${fmt(r.power)}</strong>` : '<span style="color:var(--bad)">el tier destino debe ser mayor que el de origen</span>'} <span class="muted small">(poder por tropa: T1 = 1, T2 = 2, T3 = 3, T4 = 4, T5 = 10)</span></p>
    </div>`;
  }
};

const VIP = {
  state: null,
  def() { return { current: '', target: '6', daily: '', gems: '', rate: '1', overrides: {} }; },
  points(level) {
    const ov = this.state.overrides[level];
    if (ov !== undefined && ov !== '') return parseAmount(ov);
    const row = DATA.vip.find((v) => v.level === Number(level));
    return row ? row.points : 0;
  },
  /** Cálculo puro. */
  compute({ current, targetPts, daily, gems, rate }) {
    const missing = Math.max(0, targetPts - current);
    const gemsNeeded = rate > 0 ? Math.ceil(missing / rate) : null;
    const perDay = daily + gems * rate;
    const days = missing === 0 ? 0 : (perDay > 0 ? Math.ceil(missing / perDay) : null);
    return { missing, gemsNeeded, perDay, days };
  },
  init() {
    this.state = { ...this.def(), ...Store.get('calc.vip', {}) };
    this.state.overrides = this.state.overrides || {};
    const body = $('#vip-body');
    body.innerHTML = `
      <div class="callout">Los puntos son los <strong>acumulados desde 0</strong> hasta cada nivel (1 gema gastada = 1 punto VIP). Si tu pantalla VIP muestra otro valor, escríbelo en «Puntos necesarios»: se guarda y manda sobre la tabla.</div>
      <div class="form-grid">
        <label>Puntos VIP actuales<input type="text" id="vip-current" placeholder="ej. 2.350"></label>
        <label>VIP objetivo<select id="vip-target">${DATA.vip.map((v) => `<option value="${v.level}">VIP ${v.level}${DATA.vipKeyLevels.includes(v.level) ? ' ★' : ''}</option>`).join('')}</select></label>
        <label>Puntos necesarios para ese VIP<input type="text" id="vip-need" placeholder="de tu pantalla VIP"></label>
        <label>Puntos VIP diarios (login/misiones)<input type="text" id="vip-daily" placeholder="ej. 200 (máximo con racha)"></label>
        <label>Gemas que gastas al día en VIP<input type="text" id="vip-gems" placeholder="ej. 300"></label>
        <label>Puntos VIP por gema gastada<input type="text" id="vip-rate" placeholder="1"></label>
      </div>
      <div id="vip-result"></div>`;
    $('#vip-current').value = this.state.current; $('#vip-target').value = this.state.target;
    $('#vip-daily').value = this.state.daily; $('#vip-gems').value = this.state.gems; $('#vip-rate').value = this.state.rate;
    this.syncNeed();
    body.addEventListener('input', (e) => {
      const id = e.target.id;
      if (id === 'vip-current') this.state.current = e.target.value;
      else if (id === 'vip-target') { this.state.target = e.target.value; this.syncNeed(); }
      else if (id === 'vip-need') this.state.overrides[this.state.target] = e.target.value;
      else if (id === 'vip-daily') this.state.daily = e.target.value;
      else if (id === 'vip-gems') this.state.gems = e.target.value;
      else if (id === 'vip-rate') this.state.rate = e.target.value;
      else return;
      Store.set('calc.vip', this.state);
      this.render();
    });
    $('[data-reset="vip"]').addEventListener('click', () => { Store.del('calc.vip'); this.init(); toast('VIP reiniciado'); });
    this.render();
  },
  syncNeed() {
    const ov = this.state.overrides[this.state.target];
    $('#vip-need').value = (ov !== undefined && ov !== '') ? ov : String(this.points(this.state.target));
  },
  inputs() {
    return {
      current: parseAmount(this.state.current), daily: parseAmount(this.state.daily),
      gems: parseAmount(this.state.gems), rate: this.state.rate === '' ? 1 : (parseFloat(String(this.state.rate).replace(',', '.')) || 0)
    };
  },
  dateIn(days) {
    const d = new Date(); d.setDate(d.getDate() + days);
    return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
  },
  render() {
    const inp = this.inputs();
    const targetPts = this.points(this.state.target);
    const r = this.compute({ ...inp, targetPts });
    const pct = targetPts > 0 ? Math.min(100, Math.round((inp.current / targetPts) * 100)) : 0;
    let daysTxt;
    if (r.missing === 0) daysTxt = '¡Ya alcanzas ese nivel!';
    else if (r.days === null) daysTxt = 'Introduce tus puntos diarios o gemas al día para estimar los días.';
    else daysTxt = `≈ <strong>${r.days}</strong> días (${this.dateIn(r.days)}) a ${fmt(r.perDay)} puntos/día`;
    const keyRows = DATA.vipKeyLevels.map((lv) => {
      const need = this.points(lv);
      const k = this.compute({ ...inp, targetPts: need });
      return `<tr><td>VIP ${lv}</td><td class="small">${esc(DATA.vipNotes[lv] || '')}</td><td>${fmt(need)}</td><td>${fmt(k.missing)}</td><td>${k.gemsNeeded === null ? '—' : fmt(k.gemsNeeded)}</td>
        <td>${k.missing === 0 ? '✅' : (k.days === null ? '—' : k.days + ' d')}</td></tr>`;
    }).join('');
    $('#vip-result').innerHTML = `
      <div class="progress-wrap"><div class="progress"><div class="progress-bar" style="width:${pct}%"></div></div><span class="small muted">${pct}%</span></div>
      <p>Te faltan <span class="big-total">${fmt(r.missing)}</span> puntos VIP${r.gemsNeeded !== null ? ` · ≈ <strong>${fmt(r.gemsNeeded)}</strong> gemas (si todo el avance viniera de gastar gemas)` : ''}.</p>
      <p>${daysTxt}</p>
      <h3>Metas clave (cabezas doradas diarias, etc.)</h3>
      <div class="table-wrap"><table class="table"><thead><tr><th>Meta</th><th>Qué da</th><th>Puntos totales</th><th>Faltan</th><th>Gemas</th><th>Días</th></tr></thead><tbody>${keyRows}</tbody></table></div>
      <p class="small muted">Estimación simple: no tiene en cuenta cambios en tu ingreso diario ni ofertas de VIP. Puntos según guías de la comunidad (${DATA.vipSources.map(([l, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(l)}</a>`).join(', ')}); el juego puede cambiarlos.</p>`;
  }
};

/* ---------- Glosario & Secretos ---------- */
const Glossary = {
  init() {
    $('#gloss-search').addEventListener('input', debounce(() => this.render(), 120));
    this.render();
    const f = DATA.farm;
    $('#farm-guide').innerHTML = `<h2>${esc(f.title)}</h2><p>${esc(f.intro)}</p><ol class="plain">${f.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>`;
    $('#mistakes').innerHTML = `<h2>☠️ Errores fatales de principiante</h2><ul class="plain">${DATA.mistakes.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>`;
  },
  render() {
    const q = norm($('#gloss-search').value || '');
    const list = DATA.glossary.filter((g) => !q || norm(g.t + ' ' + g.d).includes(q));
    $('#gloss-list').innerHTML = list.length
      ? list.map((g) => `<div><dt>${esc(g.t)}</dt><dd>${esc(g.d)}</dd></div>`).join('')
      : '<div class="empty">Sin resultados.</div>';
  }
};

/* ---------- Exportar / Importar ---------- */
const Backup = {
  init() {
    $('#btn-export').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(Store.all(), null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'rok-centro-de-mando-datos.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      toast('Datos exportados (la API Key no se incluye)');
    });
    $('#file-import').addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        const obj = JSON.parse(await file.text());
        let n = 0;
        Object.keys(obj).forEach((k) => {
          if (k.startsWith(Store.prefix) && !k.endsWith('chat.apikey') && typeof obj[k] === 'string') { localStorage.setItem(k, obj[k]); n++; }
        });
        toast(`Importadas ${n} entradas. Recargando…`);
        setTimeout(() => location.reload(), 900);
      } catch (err) { toast('Archivo no válido'); }
      e.target.value = '';
    });
  }
};

/* =====================================================================
   4) CHAT: PREGUNTAS & CAPTURAS
   ===================================================================== */

/* ---------- Base de conocimiento del modo local ----------
   keys: palabras clave (sin tildes, en minúsculas). Añade entradas libremente. */
DATA.kb = [
  { id: 'martel', title: 'Charles Martel', keys: ['martel', 'charles'],
    a: ['**Charles Martel** (infantería, guarnición/defensa):',
      '- Orden de habilidades: **5511**. Sube la 1.ª a 5, luego la 2.ª a 5 y deja la 3.ª y 4.ª en 1 hasta que tengas esculturas de sobra.',
      '- **Bloquea** las demás: las esculturas se reparten al azar entre habilidades desbloqueadas.',
      '- Rol: guarnición y tanque de la marcha. Con Richard I forma una guarnición sólida.',
      '- Talentos: árbol de infantería + guarnición; busca salud, defensa y reducción de daño.'] },
  { id: 'suntzu', title: 'Sun Tzu', keys: ['sun tzu', 'suntzu', 'sun-tzu'],
    a: ['**Sun Tzu** (épico, infantería/guarnición):',
      '- Es el comandante inicial de China y base de tu primera marcha de infantería.',
      '- Sube primero la habilidad 1 a nivel 5 (**5111**); no desbloquees las demás pronto.',
      '- Úsalo en guarnición temprana y como principal hasta tener un legendario de infantería.',
      '- Pareja F2P: Escipión Africano como secundario.'] },
  { id: 'kvk1', title: 'KvK 1', keys: ['kvk1', 'kvk 1', 'primer kvk', 'primera kvk'],
    a: ['**KvK 1 (enfoque F2P):**',
      '- Prioriza Muralla, Academia y Hospital; no gastes aceleradores universales fuera de plan.',
      '- Una marcha rápida de caballería (Cao Cao / Minamoto) y una de PvE (Lohar / Boudica).',
      '- Guarda aceleradores de entrenamiento y curación para las fases de guerra.',
      '- No gastes cabezas doradas en comandantes de llaves ni subas estrellas antes de la 1.ª habilidad.'] },
  { id: 'kvk23', title: 'KvK 2, KvK 3 y Conquista', keys: ['kvk2', 'kvk 2', 'kvk3', 'kvk 3', 'soc', 'conquista', 'temporada de conquista'],
    a: ['**KvK 2-3 y Conquista:**',
      '- KvK 2: estabiliza T4, hospitales y una marcha principal por tropa.',
      '- KvK 3: añade un secundario de apoyo y piensa en la guarnición.',
      '- Conquista: campo abierto con varias marchas coordinadas; caballería y arquería suelen rendir más que infantería.',
      '- Revisa la pestaña **Marchas & Parejas** para ver opciones por etapa y coste.'] },
  { id: 'vip', title: 'VIP', keys: ['vip'],
    a: ['**VIP (F2P / low spender):**',
      '- Reclama el cofre y los puntos VIP cada día: con racha dan hasta 200 puntos diarios.',
      '- 1 gema gastada = 1 punto VIP. Acumulados: VIP 6 = 11.500 · VIP 10 = 150.000 · VIP 12 = 350.000 · VIP 14 = 750.000.',
      '- VIP 6: segunda cola de construcción permanente. VIP 10: escultura universal legendaria diaria. VIP 12: +5% ataque y defensa. VIP 14: 3 esculturas universales legendarias diarias.',
      '- Usa la calculadora **Gemas & VIP** para estimar los días que te faltan.',
      '- No gastes gemas solo para subir de VIP si luego te faltan aceleradores.'] },
  { id: 'farm', title: 'Granjas', keys: ['granja', 'farm', 'cuenta granja'],
    a: ['**Cuentas granja:**',
      '- Una principal con tropas y 1-3 granjas con lo mínimo.',
      '- Recolectores baratos como principales y recolectores legendarios como secundarios.',
      '- Lleva los recolectores a nivel 37 (suficiente para el árbol de recolección) y no gastes en combate.',
      '- Tecnologías: recolección, velocidad de marcha y capacidad de carga.'] },
  { id: 'speed', title: 'Aceleradores', keys: ['acelerador', 'aceleradores', 'speedup', 'speedups'],
    a: ['**Aceleradores:**',
      '- Guarda los universales para saltos grandes de CH y de tier.',
      '- Usa los específicos (construcción, investigación...) antes que los universales.',
      '- Reserva entrenamiento y curación para KvK.',
      '- Usa la calculadora de **Aceleradores** para saber tu total en días, horas y minutos.'] },
  { id: 'talents', title: 'Talentos', keys: ['talento', 'talentos', 'talent', 'arbol'],
    a: ['**Talentos:**',
      '- Un reinicio es caro: si dudas, no gastes puntos.',
      '- Tres ramas: tropa, rol y estilo de combate.',
      '- Campo abierto: árbol de tropa a tope + rol; PvE: Pacificación + estilo; recolección: solo el árbol de recolección.',
      '- Abre la ficha de cada comandante para ver el reparto orientativo.'] },
  { id: 'mtg', title: 'Más que Gemas', keys: ['mtg', 'mas que gemas', 'more than gems'],
    a: ['**Más que Gemas:**',
      '- Dura 2 días y se repite cada 2-3 meses, sin fecha fija.',
      '- Con unas 25.000 gemas al día se desbloquean todas las recompensas (50.000 en total).',
      '- Ahorra gemas y canjea códigos antes del evento.',
      '- Orden de gasto según las guías: Libros del Pacto si no tienes CH 25, luego VIP 14, y después Rueda, tienda VIP o mensajero.',
      '- 50.000 gemas en VIP y tienda VIP equivalen a unas 26 esculturas universales doradas.',
      '- Si tu VIP está por debajo de 6, no esperes al evento para subirlo.'] },
  { id: 'wheel', title: 'Rueda de la Fortuna', keys: ['rueda', 'fortuna', 'wheel'],
    a: ['**Rueda de la Fortuna:**',
      '- Tienes 1 tirada gratis al empezar: úsala siempre.',
      '- Las guías recomiendan centrarte en las primeras 10 tiradas.',
      '- El cofre de hitos cuenta las tiradas totales y no se reinicia cada día.',
      '- Se repite cada pocas semanas y la rueda de comandante cada 56 días.',
      '- No pude confirmar el precio de las tiradas: míralo en el juego antes de gastar.'] },
  { id: 'gear', title: 'Equipamiento', keys: ['equipo', 'equipos', 'equipamiento', 'set ', 'forja', 'gear'],
    a: ['**Equipamiento:**',
      '- F2P: equipo morado con bono de set para tu tropa principal.',
      '- Prioriza arma, casco y pecho (más estadística).',
      '- Óptimo: set legendario completo y accesorios con efecto especial.',
      '- No repartas equipo entre muchos comandantes: concentra en una marcha.'] },
  { id: 'mge', title: 'MGE', keys: ['mge', 'gobernador mas poderoso'],
    a: ['**MGE (Gobernador Más Poderoso):**',
      '- 6 etapas: Entrenamiento, Bárbaros, Recolección, Poder, Bajas y Sprint final (48 h).',
      '- Mejorar de T4 a T5 es lo que más puntos da por acelerador; sin T5 las guías aconsejan saltarse el evento.',
      '- Si eres F2P, prepárate 3 meses o más y activa la reserva de tropas 7 días antes.',
      '- Manda a Juana de Arco o a Sarka a recolectar oro 2-3 días antes.',
      '- Premio: elegir las esculturas de 1 de 3 comandantes legendarios.'] },
  { id: 't4', title: 'T4 de infantería', keys: ['t4', 't5', 'tier 4', 'infanteria t4'],
    a: ['**Camino a T4 de infantería:**',
      '- Sube los edificios militares y la Academia al nivel exigido.',
      '- Investiga tecnologías de infantería (ataque, defensa, salud) y mejoras de entrenamiento.',
      '- Guarda aceleradores de entrenamiento y recursos antes de empezar.',
      '- Mantén hospitales y almacén al día para sostener la tropa.',
      '- Comprueba los requisitos exactos en el juego antes de gastar.'] },
  { id: 'gems', title: 'Gemas', keys: ['gema', 'gemas', 'gems'],
    a: ['**Cuándo gastar gemas:**',
      '- En ofertas que de verdad den aceleradores o recursos que necesites.',
      '- En cabezas doradas si el comandante forma parte de tu plan.',
      '- No en eventos de ranking si no puedes quedar arriba, ni en comandantes de llaves.',
      '- Guarda un colchón para escudos y emergencias.'] },
  { id: 'heads', title: 'Cabezas doradas', keys: ['cabeza', 'cabezas doradas', 'cabeza dorada', 'llaves', 'llave'],
    a: ['**Cabezas doradas:**',
      '- Guárdalas para legendarios que vayas a usar de verdad.',
      '- Evita gastarlas en comandantes de llaves o de baja utilidad.',
      '- Si dudas, espera a una oferta o a un evento de recompensa.'] },
  { id: 'barbs', title: 'Bárbaros', keys: ['barbaro', 'barbaros', 'fuerte', 'fuertes'],
    a: ['**Bárbaros y fuertes:**',
      '- Usa pacificadores (Lohar, Boudica...) con bono de daño a bárbaros.',
      '- Para fuertes, apila tus dos mejores pacificadores.',
      '- Chain: ataca seguidos para aprovechar el AP.'] },
  { id: 'ch', title: 'Ayuntamiento', keys: ['ayuntamiento', 'city hall', 'ch '],
    a: ['**Ayuntamiento:**',
      '- Ve al **Panel & Ayuntamiento** y elige tu CH actual para ver qué edificios necesitas.',
      '- Los cuellos de botella críticos están marcados en rojo (Muralla, Academia, Hospital, Taberna, Torre de Vigilancia, Castillo).',
      '- No subas un edificio secundario si el crítico aún no está.'] },
  { id: 'pairs', title: 'Parejas de marchas', keys: ['pareja', 'parejas', 'marcha', 'marchas', 'pairing', 'sinergia'],
    a: ['**Parejas de marchas:**',
      '- Principal y secundario deben compartir tropa o liderazgo.',
      '- Una pareja funciona por ciclos de ira, debuff antes del daño, o escudo más contraataque.',
      '- Consulta **Marchas & Parejas** y filtra por etapa y coste.'] },
  { id: 'report', title: 'Informes de batalla', keys: ['informe', 'batalla', 'pelea', 'report'],
    a: ['**Cómo leer un informe de batalla:**',
      '- Tropas enviadas frente a tropas perdidas (muertas, gravemente heridas, heridas).',
      '- Comandantes del rival y su equipo, para ajustar tu pareja.',
      '- Buffs activos (escudos, bonos de alianza o de evento).',
      '- Proporción de tropas por tipo: piedra-papel-tijera (caballería > arqueros > infantería > caballería).'] },
  { id: 'shield', title: 'Escudo y hospitales', keys: ['escudo', 'hospital', 'curar', 'curacion'],
    a: ['**Escudo y hospitales:**',
      '- Mantén escudo cuando no puedas defender.',
      '- Sube hospitales según los requisitos de tu CH.',
      '- Guarda aceleradores de curación para después de una batalla.'] },
  { id: 'early', title: 'Empezar bien', keys: ['empezar', 'principiante', 'nuevo', 'early'],
    a: ['**Early game:**',
      '- Completa misiones y construye siempre: no dejes colas vacías.',
      '- Sube el comandante inicial y una marcha de caballería rápida.',
      '- Únete a una alianza activa y pide ayuda en todo.',
      '- No gastes gemas salvo en cabezas doradas muy puntuales.'] }
];

DATA.imageHints = [
  { id: 'commander', keys: ['comandante', 'habilidad', 'estrella', 'talento', 'skill', 'pericia', 'build'],
    a: ['Parece una captura de **comandante**. Revisa en ella:',
      '- Nivel, estrellas y nivel de cada habilidad (¿1.ª a 5 antes de desbloquear las demás?).',
      '- Si tiene pericia desbloqueada.',
      '- Reparto de talentos por ramas y puntos sin gastar.',
      '- Equipo equipado y su rareza.'] },
  { id: 'report', keys: ['informe', 'batalla', 'pelea', 'combate', 'report', 'heridos', 'muertes', 'kill'],
    a: ['Parece un **informe de batalla**. Revisa en él:',
      '- Proporción de tropas por tipo (infantería, caballería, arquería) y su tier.',
      '- Severamente heridos, heridos y muertos de cada bando.',
      '- Comandantes y talentos del rival, y los buffs activos (escudos, bonos de alianza).',
      '- Si el rival te contrarrestó por tipo de tropa.'] },
  { id: 'inventory', keys: ['mochila', 'inventario', 'acelerador', 'recursos', 'rss', 'objetos'],
    a: ['Parece una captura de **mochila / recursos**. Revisa en ella:',
      '- Cantidad y tipo de aceleradores (universales vs. específicos).',
      '- Paquetes de recursos y la protección de tu almacén.',
      '- Úsala con las calculadoras de **Recursos** y **Aceleradores**.'] },
  { id: 'city', keys: ['ciudad', 'edificio', 'ayuntamiento', 'muralla'],
    a: ['Parece una captura de **ciudad / edificios**. Revisa en ella:',
      '- Nivel del Ayuntamiento y de los edificios críticos (Muralla, Academia, Hospital, Taberna).',
      '- Colas de construcción e investigación vacías.',
      '- Compara con el **Panel & Ayuntamiento**.'] },
  { id: 'event', keys: ['evento', 'mge', 'mtg', 'ranking', 'puntos', 'rueda'],
    a: ['Parece una captura de **evento**. Revisa en ella:',
      '- Hitos y recompensas de cada tramo.',
      '- Si tu puntuación es suficiente para el siguiente hito.',
      '- Si el gasto compensa antes de usar gemas o aceleradores.'] },
  { id: 'map', keys: ['mapa', 'kvk', 'paso', 'fortaleza', 'altar'],
    a: ['Parece una captura de **mapa / KvK**. Revisa en ella:',
      '- Posición de estructuras (pasos, altares, fortalezas) y control de la alianza.',
      '- Marchas enemigas cercanas y tiempos de llegada.',
      '- Estado de tu escudo y de tus hospitales.'] }
];

DATA.systemPrompt = [
  'Eres un experto jugador veterano y estratega de Rise of Kingdoms (RoK) que responde en español.',
  'Ayudas sobre todo a jugadores F2P / low spender, desde early game hasta KvK y Temporada de Conquista.',
  'Responde con consejos prácticos, ordenados por prioridad y concisos.',
  'Si recibes una captura, describe primero lo que ves (comandante, informe, mochila, ciudad, evento...) y luego da recomendaciones concretas.',
  'No inventes cifras exactas ni datos que no veas o no conozcas: indica cuándo algo depende del parche y que conviene verificarlo en el juego.',
  'Usa listas cortas y negritas con moderación.'
].join(' ');

/* ---------- Motor local ---------- */
const LocalEngine = {
  score(text) {
    const t = ' ' + norm(text) + ' ';
    return DATA.kb.map((e) => {
      let s = 0;
      e.keys.forEach((k) => { if (t.includes(norm(k))) s += norm(k).length; });
      return { e, s };
    }).filter((x) => x.s > 0).sort((a, b) => b.s - a.s);
  },
  imageContext(text, fileName) {
    const t = norm((text || '') + ' ' + (fileName || ''));
    for (const h of DATA.imageHints) {
      if (h.keys.some((k) => t.includes(norm(k)))) return h;
    }
    return null;
  },
  commanderMatches(text) {
    const t = norm(text);
    if (!t.trim()) return [];
    const alias = { pelagio: 'pelagius' };
    const raw = t.split(/[^a-z0-9]+/).filter(Boolean);
    const words = raw
      .filter((w, i) => !(w === 'mina' && ['de', 'del', 'oro'].includes(raw[i + 1])))
      .map((w) => alias[w] || w);
    const stop = ['prime', 'magno', 'grande', 'great', 'the'];
    const out = [];
    DATA.commanders.forEach((c) => {
      const full = norm(c.name).replace(/\(.*?\)/g, '').trim();
      let score = 0;
      if (full && t.includes(full)) score = 100;
      else {
        norm(c.name).split(/[^a-z0-9]+/).filter((w) => w.length >= 3 && !stop.includes(w))
          .forEach((w) => { if (words.includes(w)) score += w.length; });
      }
      if (score > 0) out.push({ c, score });
    });
    return out.sort((a, b) => b.score - a.score).slice(0, 2).map((x) => x.c);
  },
  commanderAnswer(c) {
    const rarity = c.rarity === 'legendary' ? 'legendario' : 'épico';
    const roles = c.roles.map((r) => DATA.roleLabels[r] || r).join(', ');
    const lines = [
      `**${c.name}** (${rarity}, ${DATA.typeLabels[c.type]}; ${c.tags.join(' / ')}):`,
      c.why,
      c.type === 'gather'
        ? '- Sube solo su habilidad de recolección y su árbol de recolección.'
        : `- Orden de habilidades: **${c.skill}** (la 1.ª a 5 antes de desbloquear las demás).`,
      `- Roles: ${roles}.`
    ];
    (c.notes || []).slice(0, 3).forEach((n) => lines.push('- ' + n));
    const nm = norm(c.name.replace(/\(.*?\)/g, '').trim());
    const pairs = DATA.pairings.filter((p) => norm(p.primary + ' ' + p.secondary).includes(nm));
    if (pairs.length) lines.push('- Parejas: ' + pairs.slice(0, 3).map((p) => `${p.primary} + ${p.secondary}`).join('; ') + '.');
    if (c.verify) lines.push('- ⚠️ Algunos datos de este comandante están por verificar en el juego.');
    return lines.join('\n');
  },
  reply(text, image) {
    const parts = [];
    const ranked = this.score(text || '');
    const cmds = this.commanderMatches(text || '');
    if (ranked.length) {
      parts.push(ranked[0].e.a.join('\n'));
      const extra = ranked.slice(1, 3).map((x) => x.e.title);
      if (extra.length) parts.push('También puede interesarte: ' + extra.join(', ') + '.');
      if (cmds.length) parts.push('Tienes también la ficha de ' + cmds.map((c) => c.name).join(', ') + ' en la pestaña Comandantes.');
    } else if (cmds.length) {
      cmds.forEach((c) => parts.push(this.commanderAnswer(c)));
    }
    if (image) {
      const hint = this.imageContext(text, image.name);
      if (hint) parts.push(hint.a.join('\n'));
      else if (!ranked.length) {
        parts.push([
          'He recibido tu captura. En **modo guía local no puedo leer la imagen**, pero esto es lo que conviene revisar según el tipo:',
          '- **Comandante:** nivel, estrellas, habilidades (¿1.ª a 5?), talentos y equipo.',
          '- **Informe o pelea:** proporción de tropas, severamente heridos, comandantes del rival y buffs.',
          '- **Mochila:** aceleradores y paquetes de recursos (usa las calculadoras).',
          'Dime qué es (por ejemplo "informe de batalla" o "comandante") y te guío mejor.'
        ].join('\n'));
      }
      parts.push('💡 Para un análisis real de la imagen, configura tu API Key de Gemini en "Configuración de API".');
    }
    if (!parts.length) {
      parts.push([
        'No he encontrado una respuesta exacta en la guía local. Prueba con palabras como: **sun tzu, martel, kvk1, vip, granja, aceleradores, talentos, mtg, rueda, equipos, t4, gemas, bárbaros, ayuntamiento**.',
        'También puedes pulsar una de las preguntas rápidas de arriba o configurar la API de Gemini para respuestas libres.'
      ].join('\n'));
    }
    return parts.join('\n\n');
  }
};

/* ---------- Imágenes ---------- */
function scaleImage(img, max, quality) {
  const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
  const ratio = Math.min(1, max / Math.max(w, h));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * ratio)); c.height = Math.max(1, Math.round(h * ratio));
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', quality);
}

async function prepareImage(file) {
  if (!file || !/^image\/(png|jpeg|webp)$/.test(file.type)) throw new Error('Formato no admitido. Usa PNG, JPG o WebP.');
  if (file.size > 15 * 1024 * 1024) throw new Error('La imagen supera los 15 MB.');
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error('No se pudo leer la imagen.'));
      i.src = url;
    });
    const full = scaleImage(img, 1568, 0.86);
    return {
      mime: 'image/jpeg', base64: full.split(',')[1],
      preview: scaleImage(img, 480, 0.8), thumb: scaleImage(img, 240, 0.7),
      name: file.name || 'captura'
    };
  } finally { URL.revokeObjectURL(url); }
}

/* ---------- Chat ---------- */
const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
const Chat = {
  messages: [], pending: null, busy: false,
  init() {
    this.messages = Store.get('chat.messages', []);
    if (Store.get('chat.model', '') === 'gemini-2.5-flash') Store.set('chat.model', DEFAULT_MODEL); // Google lo retiró para cuentas nuevas
    $('#api-model').value = Store.get('chat.model', DEFAULT_MODEL);
    $('#api-ctx').checked = !!Store.get('chat.ctx', true);
    $('#api-ctx').addEventListener('change', (e) => Store.set('chat.ctx', e.target.checked));
    this.refreshMode();

    $('#quick-questions').innerHTML = DATA.quickQuestions.map((q) => `<button type="button" data-q="${esc(q)}">${esc(q)}</button>`).join('');
    $('#quick-questions').addEventListener('click', (e) => {
      const b = e.target.closest('[data-q]');
      if (b) this.send(b.dataset.q);
    });

    const input = $('#chat-input');
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); this.sendFromInput(); }
    });
    input.addEventListener('input', () => { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, 160) + 'px'; });
    $('#chat-send').addEventListener('click', () => this.sendFromInput());
    $('#chat-file').addEventListener('change', (e) => { const f = e.target.files && e.target.files[0]; if (f) this.attach(f); e.target.value = ''; });
    $('#attach-remove').addEventListener('click', () => this.clearAttachment());

    const comp = $('#composer');
    ['dragenter', 'dragover'].forEach((ev) => comp.addEventListener(ev, (e) => { e.preventDefault(); comp.classList.add('drag'); }));
    ['dragleave', 'drop'].forEach((ev) => comp.addEventListener(ev, (e) => { e.preventDefault(); comp.classList.remove('drag'); }));
    comp.addEventListener('drop', (e) => {
      const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) this.attach(f);
    });
    document.addEventListener('paste', (e) => {
      if (!$('#view-chat').classList.contains('active')) return;
      const items = e.clipboardData && e.clipboardData.items ? Array.from(e.clipboardData.items) : [];
      const it = items.find((x) => x.kind === 'file' && x.type.startsWith('image/'));
      if (it) { e.preventDefault(); const f = it.getAsFile(); if (f) this.attach(f); }
    });

    $('#chat-clear').addEventListener('click', () => {
      if (!this.messages.length || confirm('¿Borrar todo el historial del chat?')) {
        this.messages = []; Store.del('chat.messages'); this.render(); this.welcome(); toast('Chat limpiado');
      }
    });

    $('#api-save').addEventListener('click', () => {
      const k = $('#api-key').value.trim();
      const model = $('#api-model').value.trim() || DEFAULT_MODEL;
      if (k) Store.set('chat.apikey', k);
      Store.set('chat.model', model);
      $('#api-key').value = '';
      this.refreshMode(); Dashboard.renderStats();
      toast(k || Store.get('chat.apikey', '') ? 'Configuración guardada: modo IA activo' : 'Modelo guardado (sin clave: modo local)');
    });
    $('#api-clear').addEventListener('click', () => {
      Store.del('chat.apikey'); $('#api-key').value = '';
      this.refreshMode(); Dashboard.renderStats(); toast('Clave borrada: modo guía local');
    });

    if (!this.messages.length) this.welcome(); else this.render();
  },
  hasKey() { return !!String(Store.get('chat.apikey', '')).trim(); },
  refreshMode() {
    const on = this.hasKey();
    const b = $('#chat-mode');
    b.textContent = on ? 'Modo IA con visión (Gemini)' : 'Modo guía local';
    b.classList.toggle('ai', on);
    const k = String(Store.get('chat.apikey', ''));
    $('#api-key').placeholder = on ? `Clave guardada (••••${k.slice(-4)}). Pega otra para reemplazarla` : 'Pega tu clave (queda solo en este navegador)';
  },
  welcome() {
    this.add({ role: 'bot', text: [
      '¡Bienvenido, gobernador! Pregúntame sobre comandantes, KvK, eventos, aceleradores o VIP.',
      '- Adjunta una captura con 📎, arrastrándola o con **Ctrl+V**.',
      '- Sin clave: respondo con la guía local por palabras clave.',
      '- Con tu API Key de Gemini: analizo de verdad la imagen y respondo libremente.'
    ].join('\n') }, false);
  },
  add(msg, persist = true) {
    msg.ts = Date.now();
    this.messages.push(msg);
    if (this.messages.length > 60) this.messages = this.messages.slice(-60);
    if (persist) this.save();
    this.render();
  },
  save() {
    const slim = this.messages.filter((m) => !m.transient);
    if (!Store.set('chat.messages', slim)) {
      Store.set('chat.messages', slim.map((m) => ({ ...m, thumb: null })));
    }
  },
  render() {
    const box = $('#messages');
    box.innerHTML = this.messages.map((m) => {
      const time = new Date(m.ts).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
      const cls = m.role === 'user' ? 'user' : 'bot';
      const meta = m.role === 'bot' ? `${time} · ${m.mode === 'ai' ? 'Gemini' : 'Guía local'}` : time;
      if (m.typing) return '<div class="msg bot"><span class="typing"><i></i><i></i><i></i></span></div>';
      return `<div class="msg ${cls} ${m.error ? 'error' : ''}">
        ${safeThumb(m.thumb) ? `<img src="${safeThumb(m.thumb)}" alt="Captura adjunta">` : ''}
        ${m.text ? mdLite(m.text) : ''}
        <div class="meta">${esc(meta)}</div></div>`;
    }).join('');
    this.scrollBottom();
  },
  scrollBottom() {
    const box = $('#messages');
    if (box) requestAnimationFrame(() => { box.scrollTop = box.scrollHeight; });
  },
  async attach(file) {
    try {
      this.pending = await prepareImage(file);
      $('#attach-img').src = this.pending.preview;
      $('#attach-name').textContent = this.pending.name;
      $('#attach-preview').hidden = false;
      $('#chat-input').focus();
    } catch (err) { toast(err.message || 'No se pudo adjuntar la imagen'); }
  },
  clearAttachment() {
    this.pending = null;
    $('#attach-preview').hidden = true;
    $('#attach-img').removeAttribute('src');
  },
  sendFromInput() {
    const input = $('#chat-input');
    const text = input.value;
    this.send(text);
  },
  async send(text) {
    text = String(text || '').trim();
    const img = this.pending;
    if (this.busy || (!text && !img)) return;
    this.busy = true;
    $('#chat-send').disabled = true;
    const history = this.messages.filter((m) => !m.transient);
    this.add({ role: 'user', text, thumb: img ? img.thumb : null });
    $('#chat-input').value = ''; $('#chat-input').style.height = 'auto';
    this.clearAttachment();

    try {
      if (this.hasKey()) {
        this.messages.push({ role: 'bot', typing: true, transient: true, ts: Date.now() });
        this.render();
        try {
          const reply = await this.askGemini(text, img, history);
          this.messages = this.messages.filter((m) => !m.typing);
          this.add({ role: 'bot', text: reply, mode: 'ai' });
        } catch (err) {
          this.messages = this.messages.filter((m) => !m.typing);
          this.add({ role: 'bot', text: '⚠️ ' + (err.message || 'Error al consultar la API.'), error: true, mode: 'ai' });
          const fallback = LocalEngine.score(text).length ? LocalEngine.reply(text, null) : '';
          if (fallback) this.add({ role: 'bot', text: 'Mientras tanto, desde la guía local:\n' + fallback, mode: 'local' });
        }
      } else {
        await new Promise((r) => setTimeout(r, 250));
        this.add({ role: 'bot', text: LocalEngine.reply(text, img), mode: 'local' });
      }
    } finally {
      this.busy = false;
      $('#chat-send').disabled = false;
    }
  },
  playerContext() {
    if (!Store.get('chat.ctx', true)) return '';
    const favs = Commanders.favs.map((id) => (DATA.commanders.find((c) => c.id === id) || {}).name).filter(Boolean);
    const mine = DATA.commanders.map((c) => [c, Account.rec(c.id)]).filter(([, r]) => r.own).slice(0, 25)
      .map(([c, r]) => `${c.name} (nivel ${r.lv}, ${r.stars} estrellas, habilidades ${r.sk.join('/')})`);
    return `\n\nContexto del jugador (úsalo solo si ayuda): Ayuntamiento ${Dashboard.chLevel}` +
      (favs.length ? `; comandantes favoritos: ${favs.join(', ')}` : '') +
      (mine.length ? `; comandantes que tiene: ${mine.join(', ')}` : '') + '.';
  },
  buildHistory(msgs) {
    const out = [];
    msgs.slice(-8).forEach((m) => {
      if (m.error || m.typing) return;
      const role = m.role === 'user' ? 'user' : 'model';
      const t = m.text || (m.thumb ? '[captura enviada]' : '');
      if (!t) return;
      const last = out[out.length - 1];
      if (last && last.role === role) last.parts[0].text += '\n' + t;
      else out.push({ role, parts: [{ text: t }] });
    });
    while (out.length && out[0].role !== 'user') out.shift();
    if (out.length && out[out.length - 1].role === 'user') out.pop();
    return out;
  },
  async askGemini(text, image, history) {
    const key = String(Store.get('chat.apikey', '')).trim();
    const model = String(Store.get('chat.model', DEFAULT_MODEL)).trim() || DEFAULT_MODEL;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    const parts = [{ text: text || 'Analiza esta captura de Rise of Kingdoms y dime qué debería revisar o mejorar.' }];
    if (image) parts.push({ inlineData: { mimeType: image.mime, data: image.base64 } });
    const body = {
      systemInstruction: { parts: [{ text: DATA.systemPrompt + this.playerContext() }] },
      contents: [...this.buildHistory(history), { role: 'user', parts }],
      generationConfig: { temperature: 0.6, maxOutputTokens: 4096 }
    };
    let res;
    try {
      res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify(body) });
    } catch (e) {
      throw new Error('No se pudo conectar con la API (revisa tu conexión).');
    }
    let data = null;
    try { data = await res.json(); } catch (e) { /* sin cuerpo JSON */ }
    if (!res.ok) {
      const apiMsg = data && data.error && data.error.message ? data.error.message : '';
      if (res.status === 404 && /no longer available|not found/i.test(apiMsg)) {
        const sug = ((apiMsg.match(/use models\/([a-z0-9][a-z0-9.-]*)/i) || [])[1] || DEFAULT_MODEL).replace(/[.-]+$/, '');
        throw new Error(`El modelo «${model}» ya no está disponible para tu cuenta. Cámbialo en «Configuración de API» por ${sug} y pulsa Guardar.`);
      }
      const map = { 400: 'Petición o clave no válida', 401: 'Clave no autorizada', 403: 'Clave sin permiso o región no admitida', 404: 'Modelo no encontrado (revisa el nombre)', 429: 'Cuota agotada o demasiadas peticiones' };
      throw new Error(`${map[res.status] || 'Error ' + res.status}${apiMsg ? ': ' + apiMsg : ''}`);
    }
    if (data && data.promptFeedback && data.promptFeedback.blockReason) {
      throw new Error('La API bloqueó la petición (' + data.promptFeedback.blockReason + ').');
    }
    const cand = data && data.candidates && data.candidates[0];
    const out = cand && cand.content && cand.content.parts ? cand.content.parts.map((p) => p.text || '').join('').trim() : '';
    if (!out) throw new Error('La API no devolvió texto' + (cand && cand.finishReason ? ' (' + cand.finishReason + ')' : '') + '.');
    return out;
  }
};

/* ---------- Tema claro / oscuro ---------- */
const Theme = {
  get() { return Store.get('theme', 'dark'); },
  apply(t) {
    document.documentElement.setAttribute('data-theme', t);
    const m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', t === 'light' ? '#f3efe4' : '#0b0f19');
    $$('[data-theme-toggle]').forEach((b) => {
      b.textContent = (t === 'light' ? '🌙' : '☀️') + (b.classList.contains('icon-btn') ? '' : ' Cambiar tema');
      b.setAttribute('aria-label', t === 'light' ? 'Cambiar a tema oscuro' : 'Cambiar a tema claro');
    });
  },
  init() {
    this.apply(this.get());
    $$('[data-theme-toggle]').forEach((b) => b.addEventListener('click', () => {
      const t = this.get() === 'light' ? 'dark' : 'light';
      Store.set('theme', t); this.apply(t);
    }));
  }
};

/* ---------- Cuentas atrás de eventos ---------- */
const Countdowns = {
  items: [],
  remaining(ts, now) {
    const d = ts - (now === undefined ? Date.now() : now);
    return d > 0 ? minsToDHM(d / 60000).text : null;
  },
  init() {
    const cutoff = Date.now() - 7 * 86400000;
    this.items = Store.get('countdowns', []).filter((i) => i && i.ts > cutoff);
    $('#cd-add').addEventListener('click', () => this.add());
    $('#cd-quick').addEventListener('click', (e) => {
      const b = e.target.closest('[data-name]');
      if (b) { $('#cd-name').value = b.dataset.name; $('#cd-when').focus(); }
    });
    $('#cd-list').addEventListener('click', (e) => {
      const b = e.target.closest('[data-del]');
      if (!b) return;
      this.items = this.items.filter((i) => i.id !== b.dataset.del);
      this.save(); this.render();
    });
    this.render();
    setInterval(() => this.render(), 30000);
  },
  save() { Store.set('countdowns', this.items); },
  add() {
    const name = $('#cd-name').value.trim();
    const ts = new Date($('#cd-when').value).getTime();
    if (!name) { toast('Escribe un nombre'); return; }
    if (!isFinite(ts)) { toast('Elige fecha y hora'); return; }
    this.items.push({ id: Date.now() + '-' + Math.random().toString(36).slice(2, 6), name: name.slice(0, 60), ts });
    this.save();
    $('#cd-name').value = '';
    this.render();
  },
  render() {
    const list = [...this.items].sort((a, b) => a.ts - b.ts);
    $('#cd-list').innerHTML = list.length ? list.map((i) => {
      const rem = this.remaining(i.ts);
      const when = new Date(i.ts).toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' });
      return `<li class="cd-item ${rem ? '' : 'past'}"><span class="cd-name">${esc(i.name)}</span>
        <span class="small muted">${esc(when)}</span>
        <strong class="cd-rem">${rem ? esc(rem) : 'ya empezó o terminó'}</strong>
        <button type="button" class="icon-btn" data-del="${esc(i.id)}" aria-label="Borrar ${esc(i.name)}">✕</button></li>`;
    }).join('') : '<li class="muted small">Aún no tienes cuentas atrás. Añade las fechas que veas en el juego (MGE, KvK, Arca...).</li>';
  }
};

/* ---------- Planificador de aceleradores ---------- */
const Plan = {
  state: null,
  acts: [
    { id: 'build', name: 'Construcción', icon: '🏗️' },
    { id: 'research', name: 'Investigación', icon: '🔬' },
    { id: 'train', name: 'Entrenamiento', icon: '🛡️' },
    { id: 'heal', name: 'Curación', icon: '❤️‍🩹' }
  ],
  /** needs: minutos por actividad; own: minutos de aceleradores específicos por categoría + universal. */
  compute(needs, own) {
    const rows = this.acts.map((a) => {
      const need = Math.max(0, needs[a.id] || 0);
      const specific = own[a.id] || 0;
      return { ...a, need, specific, gap: Math.max(0, need - specific), spare: Math.max(0, specific - need) };
    });
    const universalNeeded = rows.reduce((t, r) => t + r.gap, 0);
    const universalHave = own.universal || 0;
    return { rows, universalNeeded, universalHave, ok: universalNeeded <= universalHave, diff: Math.abs(universalHave - universalNeeded) };
  },
  needMinutes(id) {
    const v = (this.state && this.state[id]) || {};
    return (v.d || 0) * 1440 + (v.h || 0) * 60 + (v.m || 0);
  },
  init() {
    this.state = Store.get('calc.plan', {});
    const body = $('#plan-body');
    body.innerHTML = '<div class="table-wrap"><table class="table"><thead><tr><th>Actividad</th><th>Tiempo que necesitas</th></tr></thead><tbody>' +
      this.acts.map((a) => {
        const v = this.state[a.id] || {};
        const unit = { d: 'días', h: 'horas', m: 'min' };
        return `<tr><td>${a.icon} ${esc(a.name)}</td><td><div class="plan-in">` +
          ['d', 'h', 'm'].map((u) => `<label>${unit[u]}<input type="number" min="0" step="1" inputmode="numeric" data-plan="${a.id}" data-unit="${u}" value="${v[u] || ''}" placeholder="0"></label>`).join('') +
          '</div></td></tr>';
      }).join('') + '</tbody></table></div>';
    body.addEventListener('input', (e) => {
      const i = e.target.closest('input[data-plan]');
      if (!i) return;
      const st = this.state[i.dataset.plan] = this.state[i.dataset.plan] || {};
      st[i.dataset.unit] = Math.max(0, parseInt(i.value, 10) || 0);
      Store.set('calc.plan', this.state);
      this.render();
    });
    $('[data-reset="plan"]').addEventListener('click', () => {
      Store.del('calc.plan'); this.state = {};
      $$('input[data-plan]').forEach((i) => { i.value = ''; });
      this.render(); toast('Planificador reiniciado');
    });
    this.render();
  },
  render() {
    if (!this.state) return;
    const own = Speed.compute(Speed.state).own;
    const needs = {};
    this.acts.forEach((a) => { needs[a.id] = this.needMinutes(a.id); });
    const r = this.compute(needs, own);
    const box = $('#plan-result');
    if (!r.rows.some((x) => x.need > 0)) {
      box.innerHTML = '<p class="small muted">Introduce el tiempo que necesitas en alguna actividad (por ejemplo, lo que pide la mejora que vas a hacer) para ver si te alcanza.</p>';
      return;
    }
    box.innerHTML = `<div class="table-wrap"><table class="table"><thead><tr><th>Actividad</th><th>Necesitas</th><th>Tus específicos</th><th>Faltan (universales)</th><th>Sobran (no transferibles)</th></tr></thead><tbody>
      ${r.rows.map((x) => `<tr><td>${x.icon} ${esc(x.name)}</td><td>${minsToDHM(x.need).text}</td><td>${minsToDHM(x.specific).text}</td>
        <td>${x.gap ? `<strong>${minsToDHM(x.gap).text}</strong>` : '—'}</td><td>${x.spare ? minsToDHM(x.spare).text : '—'}</td></tr>`).join('')}
      </tbody></table></div>
      ${r.ok
        ? `<div class="callout good">✅ Te alcanza. Necesitas <strong>${minsToDHM(r.universalNeeded).text}</strong> de universales y tienes ${minsToDHM(r.universalHave).text}; te sobran <strong>${minsToDHM(r.diff).text}</strong>.</div>`
        : `<div class="callout bad">❌ No te alcanza. Necesitas <strong>${minsToDHM(r.universalNeeded).text}</strong> de universales y tienes ${minsToDHM(r.universalHave).text}: te faltan <strong>${minsToDHM(r.diff).text}</strong>.</div>`}
      <p class="small muted">Se usan primero tus aceleradores específicos de cada categoría y los universales cubren lo que falte. Los específicos que sobran en una actividad no sirven para otra.</p>`;
  }
};

/* ---------- Búsqueda global (Ctrl+K) ---------- */
const Search = {
  find(q) {
    const t = norm(q).trim();
    if (t.length < 2) return [];
    const has = (s) => norm(s).includes(t);
    const out = [];
    DATA.commanders.forEach((c) => {
      if (has(c.name + ' ' + c.tags.join(' ') + ' ' + c.why)) {
        out.push({ kind: 'Comandante', icon: '🛡️', title: c.name, sub: `${DATA.typeLabels[c.type]} · ${c.rarity === 'legendary' ? 'Legendario' : 'Épico'}`, go: 'commander', id: c.id, rank: has(c.name) ? 0 : 1 });
      }
    });
    DATA.pairings.forEach((p) => {
      if (has(p.primary + ' ' + p.secondary + ' ' + p.why + ' ' + p.mode)) {
        out.push({ kind: 'Pareja', icon: '⚔️', title: `${p.primary} + ${p.secondary}`, sub: p.mode, go: 'pairings', id: p.id, rank: has(p.primary + ' ' + p.secondary) ? 0 : 1 });
      }
    });
    DATA.events.forEach((e) => {
      if (has(e.name + ' ' + e.summary)) {
        out.push({ kind: 'Evento', icon: e.icon, title: e.name, sub: e.freq, go: 'event', id: e.id, rank: has(e.name) ? 0 : 1 });
      }
    });
    DATA.glossary.forEach((g) => {
      if (has(g.t + ' ' + g.d)) {
        out.push({ kind: 'Glosario', icon: '📖', title: g.t, sub: g.d, go: 'glossary', id: g.t, rank: has(g.t) ? 0 : 1 });
      }
    });
    return out.sort((a, b) => a.rank - b.rank).slice(0, 30);
  },
  init() {
    $('#btn-search').addEventListener('click', () => this.open());
    $('#topbar-search').addEventListener('click', () => this.open());
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); this.open(); }
    });
    const mc = $('#modal-content');
    mc.addEventListener('input', (e) => { if (e.target.id === 'gs-input') this.render(e.target.value); });
    mc.addEventListener('keydown', (e) => {
      if (e.target.id === 'gs-input' && e.key === 'Enter') { const f = $('.gs-item', mc); if (f) f.click(); }
    });
    mc.addEventListener('click', (e) => {
      const r = e.target.closest('.gs-item');
      if (r) this.go(r.dataset.go, r.dataset.id);
    });
  },
  open() {
    Router.toggleMenu(false);
    Modal.open('<h2 style="margin-top:0">🔎 Buscar en toda la guía</h2><input type="search" id="gs-input" class="gs-input" placeholder="Comandante, pareja, evento o término…" aria-label="Buscar" autocomplete="off"><div id="gs-results"></div>', '');
    $('#gs-input').focus();
    this.render('');
  },
  render(q) {
    const res = this.find(q);
    $('#gs-results').innerHTML = q.trim().length < 2
      ? '<p class="small muted">Escribe al menos 2 letras. Atajo: Ctrl+K.</p>'
      : (res.length
        ? res.map((r) => `<button type="button" class="gs-item" data-go="${esc(r.go)}" data-id="${esc(r.id)}"><span class="gs-ico">${r.icon}</span><span class="gs-main"><strong>${esc(r.title)}</strong><span class="small muted">${esc(r.kind)} · ${esc(r.sub)}</span></span></button>`).join('')
        : '<p class="small muted">Sin resultados.</p>');
  },
  go(kind, id) {
    Modal.close();
    if (kind === 'commander') { Router.go('commanders'); Commanders.open(id); }
    else if (kind === 'pairings') {
      Router.go('pairings');
      Pairings.state = { stage: 'all', troop: 'all', tier: 'all' };
      $('#pair-troop').value = 'all'; $('#pair-tier').value = 'all';
      Pairings.render();
      setTimeout(() => { const el = $('#pair-' + id); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 80);
    } else if (kind === 'event') {
      Router.go('events');
      $('#event-search').value = '';
      Events.render();
      const d = $('#ev-' + id);
      if (d) { d.open = true; setTimeout(() => d.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80); }
    } else if (kind === 'glossary') {
      Router.go('glossary');
      $('#gloss-search').value = id;
      Glossary.render();
    }
  }
};

/* =====================================================================
   5) ARRANQUE
   ===================================================================== */
function boot() {
  const mods = [Theme, Modal, Router, Dashboard, Commanders, Account, Pairings, Events, Countdowns, RSS, Speed, Plan, Troops, VIP, Glossary, Search, Backup, Chat];
  mods.forEach((m) => {
    try { m.init(); } catch (err) { console.error('Error iniciando módulo', err); }
  });
  try { Router.handleDeep(); } catch (err) { console.error(err); }
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
}

/* Exportación para pruebas en Node (no afecta al navegador) */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { DATA, Account, Troops, parseAmount, minsToDHM, RSS, Speed, VIP, Plan, Search, Countdowns, chRequirements, mdLite, LocalEngine, norm };
}
