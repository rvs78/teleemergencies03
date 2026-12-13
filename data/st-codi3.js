// Estació E6 · Codi 3 i INTERCO (RA2).
// Fonts: CODI 3 MODIFICAT (SEM), app Codi 3 (rvs78/teleemergencies01: escenes, missatges i veus), prova RA2 Codi 3 i solucionari,
// UD2 Part 2 · diap. 33–38.

const SCENES = [
  ['s3-3', '3.3', 'Inici de guàrdia: l’equip ha revisat el vehicle i el material. Comuniquen a CECOS que estan disponibles.', ['3.6', '3.35', '3.53']],
  ['s3-35', '3.35', 'L’equip ha rebut el servei: s’asseu, es posa el cinturó i surt de la base cap a l’adreça.', ['3.4', '3.3', '3.50']],
  ['s3-4', '3.4', 'L’ambulància s’atura davant del portal de l’adreça del servei. L’equip baixa amb la motxilla.', ['3.43', '3.6', '3.35']],
  ['s3-29', '3.29', 'Un home de 78 anys ha caigut a la vorera del carrer Gran de Sant Andreu i es queixa del canell.', ['3.32', '3.23', '3.24']],
  ['s3-23', '3.23', 'Col·lisió entre un camió de repartiment i un turisme a la Ronda de Dalt, a l’alçada de l’hospital.', ['3.29', '3.9', '3.18']],
  ['s3-18', '3.18', 'Un cotxe ha bolcat a la carretera i la conductora està atrapada dins: cal excarcerar-la.', ['3.23', '3.14', '3.7']],
  ['s3-30', '3.30', 'Una dona de 62 anys té dolor opressiu al pit que li baixa pel braç esquerre, suada i pàl·lida.', ['3.33', '3.0', '3.32']],
  ['s3-32', '3.32', 'Un jove està estirat a terra al parc. Respira, però no respon quan li parlen ni quan el toquen.', ['3.0', '3.25', '3.29']],
  ['s3-6', '3.6', 'El pacient ja és a urgències de l’hospital. L’equip ha netejat la llitera i torna a estar disponible.', ['3.10', '3.3', '3.53']],
  ['s3-7me', '3.7 ME', 'Baralla acabada en un bar: la situació està calmada però cal que vinguin els Mossos d’Esquadra per fer l’atestat.', ['3.70', '3.7 GU/PL', '3.18']],
].map(([img, code, desc, opts]) => ({ img, code, desc, opts }));

const DECODE = [
  { audio: 'd1', msg: 'Bravo 727 de CECOS. Servei, 3.23 camió-cotxe Ronda de Dalt, alçada hospital Vall d’Hebron.', a: ['Teniu un servei: accident de trànsit entre un camió i un cotxe a la Ronda de Dalt, a l’altura de l’hospital.', 'Torneu a la base: s’anul·la el servei de la Ronda de Dalt.', 'Hi ha una caiguda a la via pública a la Ronda de Dalt.'] },
  { audio: 'd2', msg: 'B727, ampliïn 3.5 en realitzar 3.4.', a: ['Quan arribeu al lloc, doneu més informació de la situació i del pacient.', 'Doneu la vostra localització quan arribeu a la base.', 'Quan acabeu el servei, torneu a estar operatius.'] },
  { audio: 'd4', msg: 'CECOS de la Bravo 727. 3.1 Sierra per sol·licitar 3.52 a l’Hospital de Sant Pau.', a: ['La unitat demana una trucada sanitària per fer un trasllat sense metge ni infermer a l’Hospital de Sant Pau.', 'La unitat demana un trasllat amb metge a Sant Pau.', 'La unitat avisa que ha arribat a l’Hospital de Sant Pau.'] },
  { audio: 'd6', msg: 'A totes les unitats de CECOS: 3.40.', a: ['Silenci a la xarxa: hi ha un comunicat d’emergència i no s’ha de parlar per ràdio.', 'Totes les unitats han de tornar a la base.', 'Totes les unitats han de dir on són.'] },
];

export const E6 = {
  id: 'e6', n: 6, ud: 'Codi 3 · RA2', title: 'Codi 3 i INTERCO', color: '#B7791F', icon: 'code',
  lead: 'La codificació pròpia del SEM per parlar amb CECOS: fases del servei, demanda d’ajuda, tipus d’incident i comunicació.',
  src: 'CODI 3 MODIFICAT (SEM, 2021) · app Codi 3 · UD2 P2 diap. 33–38',
  cards: [
    { id: 'c3', title: 'Què és el Codi 3', img: 'p2-fitxa-sem', src: 'UD2 P2 · diap. 33–34 · document U100.U00.0.D6.008',
      points: [
        '**Codi INTERCO** = l’alfabet ICAO en anglès (Alfa, Bravo…). **Codi 3** = codificació pròpia del SEM.',
        'Cada codi comença per **3.** i s’agrupa en famílies: fases del servei, estat del recurs, tipus de pacient, demanda d’ajuda, aturada i comunicació.',
        'Els codis prioritaris (3.0, 3.70, 3.40, 3.34, 3.9 F, 3.71) s’han de comunicar de seguida.',
      ],
      tip: ['consell', 'Regla d’or de la pràctica: llegiu els codis, no els improviseu. Teniu la fitxa al botó «Codis».'] },
    { id: 'servei', title: 'Les fases del servei', img: 's3-35', src: 'Codi 3 · fases del servei i estat del recurs',
      points: [
        '**3.3** recurs operatiu → **3.35** mobilització → **3.4** arribada al lloc → **3.5** informació de la situació o de l’afectat.',
        'Trasllat: **3.51** assistit per metge/infermer · **3.52** no assistit.',
        '**3.6** finalització del servei, unitat operativa → **3.10** retorn a base.',
        '**3.50**: CECOS demana el temps estimat d’arribada. **3.11**: anul·lació del servei.',
      ],
      tip: ['consell', 'Pensa en la línia del temps del servei: cada fase té el seu codi.'] },
    { id: 'ajuda', title: 'Demanar ajuda', img: 's3-18', src: 'Codi 3 · demanda d’ajuda',
      points: [
        '**3.7** ajut policial (**3.7 GU/PL** Guàrdia Urbana o policia local · **3.7 ME** Mossos d’Esquadra) · **3.70** ajut policial URGENT, risc físic.',
        '**3.18** ajut de Bombers · **3.14** ajut d’una altra unitat · **3.19** unitat de transport sanitari.',
        '**3.73** punt de seguretat indicat per CECOS (trobada amb cossos policials) · **3.43** arribada al punt de trobada segur.',
      ],
      tip: ['compte', '3.7 i 3.70 no són el mateix: el 3.70 és prioritari perquè hi ha risc físic per a l’equip.'] },
    { id: 'incident', title: 'Tipus de pacient o d’incident', img: 's3-23', src: 'Codi 3 · tipus de pacient',
      points: [
        '**3.23** accident de trànsit · **3.29** caiguda o trauma a la via pública o al domicili.',
        '**3.30** IAM/angor · **3.32** pacient inconscient · **3.33** dispnea aguda.',
        '**3.0** aturada cardiorespiratòria · **3.01** recuperada · **3.02** no recuperada.',
        '**3.25** intoxicació enòlica · **3.26** sobredosi · **3.34** intoxicat amb risc per als assistencials.',
      ],
      tip: ['pregunta', 'Respira però no respon: 3.32. No respira: 3.0.'] },
    { id: 'com', title: 'Comunicació i xarxa', img: 'p2-midland', src: 'Codi 3 · comunicació',
      points: [
        '**3.1** trucada telefònica: **3.1 S** sanitària · **3.1 M** suport mèdic des de CECOS · **3.1 MC** metge de crítics.',
        '**3.20** resteu atents en espera de noves dades · **3.21** doneu coordenades.',
        '**3.40** silenci a la xarxa (comunicat d’emergència) · **3.13** feu ús correcte de l’equip de ràdio.',
        '**INTERCO**: «3.1 Sierra» = 3.1 S. Els indicatius també es lletregen: Bravo 727, EKO-ALFA 01.',
      ],
      tip: ['compte', 'Si trepitges CECOS o parles sense esperar torn, et poden passar un 3.13.'] },
    { id: 'missatge', title: 'Un missatge CECOS–unitat', img: 'p2-tetra', src: 'UD2 P2 · diap. 38 · prova RA2 (exercicis 2 i 3)',
      points: [
        'Crida: «**CECOS de la Bravo 727**» (destinatari + qui parla) → «**Endavant**, Bravo 727» → missatge → «**Rebut**».',
        '**3.5** (en arribar, o quan CECOS ho demana): situació i seguretat de l’escena, nombre d’afectats, edat i sexe, estat (consciència, respiració), lesió o problema principal i necessitats.',
        'Exemple: «CECOS de la Bravo 727. 3.5: home d’uns 40 anys, conscient i orientat, traumatisme a la cama dreta, escena segura, sol·licitem 3.52».',
      ],
      tip: ['compte', 'Ni noms ni cognoms del pacient per ràdio: edat, sexe i el mínim imprescindible.'] },
  ],
  goals: {
    1: 'Recordaràs el significat dels codis 3 més usats.',
    2: 'Classificaràs codis per família i ordenaràs una comunicació de trasllat.',
    3: 'Diràs el codi en veu alta davant de cada escena i descodificaràs missatges de CECOS.',
  },
  levels: {
    1: [
      { type: 'mcq', items: [
        { q: 'Què vol dir 3.3?', a: ['Recurs operatiu', 'Arribada al lloc de l’incident', 'Recurs no operatiu per descans', 'Mobilització'], why: 'Inici de torn: la unitat està disponible.', ca: '2.7', c: 'servei' },
        { q: 'Què vol dir 3.4?', a: ['Arribada al lloc de l’incident', 'Informació de la situació o dades de l’afectat', 'Retorn a base', 'Arribada al punt de trobada segur'], why: 'L’ambulància arriba a l’adreça del servei.', no: { 3: 'L’arribada al punt de trobada segur és el 3.43.' }, ca: '2.7', c: 'servei' },
        { q: 'Què vol dir 3.6?', a: ['Finalització del servei. La unitat es troba operativa', 'Retorn a base', 'Anul·lació del servei', 'Recurs no operatiu per accident'], why: 'Servei acabat i unitat disponible de nou.', ca: '2.7', c: 'servei' },
        { q: 'Quin codi indica que cal ajut de Bombers?', a: ['3.18', '3.14', '3.7', '3.19'], why: '3.14 és una altra unitat, 3.7 ajut policial i 3.19 transport sanitari.', ca: '2.7', c: 'ajuda' },
        { q: 'Què vol dir 3.52?', a: ['Trasllat no assistit per metge/infermer', 'Trasllat assistit per metge/infermer', 'Temps estimat d’arribada', 'Unitat assistint i operativa'], why: 'El 3.51 és el trasllat assistit.', ca: '2.7', c: 'servei' },
        { q: 'CECOS diu «A totes les unitats: 3.40». Què has de fer?', a: ['Deixar de transmetre: hi ha un comunicat d’emergència', 'Tornar a la base', 'Donar les coordenades', 'Repetir l’últim missatge'], why: '3.40: silenci a la xarxa.', ca: '2.7', c: 'com' },
        { q: 'Quin codi correspon a una caiguda o trauma a la via pública o al domicili?', a: ['3.29', '3.23', '3.32', '3.24'], why: '3.23 és accident de trànsit; 3.32, pacient inconscient.', ca: '2.7', c: 'incident' },
      ] },
      { type: 'tf', items: [
        { s: '3.51 vol dir trasllat no assistit per metge o infermer.', v: false, why: '3.51 és assistit; 3.52 és no assistit.', ca: '2.7', c: 'servei' },
        { s: '«3.1 Sierra» és una trucada telefònica sanitària (3.1 S).', v: true, why: 'Sierra és la S de l’INTERCO.', ca: '2.7', c: 'com' },
        { s: '3.70 és un codi prioritari perquè hi ha una situació de risc físic.', v: true, why: 'Ajut policial urgent.', ca: '2.7', c: 'ajuda' },
      ] },
    ],
    2: [
      { type: 'classify', title: 'A quina família pertany cada codi?', bins: [['srv', 'Fases del servei'], ['aju', 'Demanda d’ajuda'], ['pac', 'Pacient o incident'], ['com', 'Comunicació']],
        items: [['3.35 Mobilització', 'srv'], ['3.4 Arribada al lloc', 'srv'], ['3.52 Trasllat no assistit', 'srv'], ['3.7 ME Mossos', 'aju'], ['3.18 Bombers', 'aju'], ['3.73 Punt de seguretat', 'aju'], ['3.23 Accident de trànsit', 'pac'], ['3.30 IAM / angor', 'pac'], ['3.20 Resteu atents', 'com'], ['3.40 Silenci a la xarxa', 'com']],
        ca: '2.7', c: 'c3' },
      { type: 'order', title: 'La Bravo 727 demana un trasllat a CECOS', lead: 'Ordena els missatges tal com es diuen per ràdio.',
        steps: ['UNITAT: CECOS de la Bravo 727.', 'CECOS: Endavant Bravo 727.', 'UNITAT: 3.1 Sierra per sol·licitar 3.52 a l’Hospital de Sant Pau, on té la història clínica.', 'CECOS: Rebut. 3.20, consultem el centre de destí.', 'CECOS: Bravo 727 de CECOS.', 'UNITAT: Endavant CECOS, per la Bravo 727.', 'CECOS: Endavant 3.52 a l’Hospital de Sant Pau. Quan finalitzeu, passeu el 3.6.', 'UNITAT: Rebut CECOS.'],
        ca: '2.7', c: 'missatge' },
      { type: 'match', title: 'Codis menys habituals de la prova', pairs: [['3.1 MC', 'Trucada a metge de CECOS de crítics'], ['3.9 F', 'Recurs no operatiu per accident amb personal lesionat'], ['3.62', 'Inoperativa temporalment per contingut d’alt impacte emocional'], ['3.73', 'Punt de seguretat indicat per CECOS'], ['3.43', 'Arribada a punt de trobada segur']], ca: '2.7', c: 'ajuda' },
      { type: 'mcq', items: [
        { q: 'Quin és el millor missatge 3.5?', a: ['3.5: home d’uns 40 anys, conscient i orientat, traumatisme a la cama dreta, escena segura, sol·licitem 3.52.', '3.5: el pacient es diu Joan Garcia Puig i viu al número 12.', '3.5: tot bé, ja ho explicarem a l’hospital.', '3.5: arribem d’aquí a deu minuts.'],
          why: 'Edat i sexe, estat, lesió principal, seguretat de l’escena i necessitats, sense dades identificatives.', no: { 1: 'Mai noms ni adreces del pacient per ràdio.', 2: 'No dona cap informació útil a CECOS.', 3: 'El temps d’arribada respon a un 3.50.' }, ca: '2.5', c: 'missatge' },
      ] },
    ],
    3: [
      { type: 'saycode', title: 'Parla en codi', lead: 'Mira l’escena i digues el codi per ràdio (prem el PTT) o tria’l.', scenes: SCENES, ca: '2.7', c: 'incident' },
      { type: 'decode', title: 'Descodifica CECOS', lead: 'Escolta el missatge i tria què vol dir en llenguatge planer.', items: DECODE, ca: '2.7', c: 'com' },
    ],
  },
};
