// Cua d'incidents (casos pràctics). Cada pas fa servir els mateixos motors que els nivells.
// Pas «news»: actualització de l'incident (no puntua). Fonts indicades a cada incident.

export const INCIDENTS = [
  {
    id: 'inc1', no: 'INC-01', title: 'Caiguda a Vic', place: 'Domicili · Vic (Osona)', time: '10:42', prio: 'Mitjana',
    unlock: ['e1', 'e2'], img: 'inc1', video: 'inc1', src: 'Cas pràctic de l’examen RA1 (19-10-2026) · UD1',
    call: { audio: 'inc1-call', who: 'Filla de l’afectat',
      transcript: 'Bon dia, truco perquè el meu pare ha caigut a la cuina de casa. Som a Vic, al carrer de la Riera, número 8, primer pis. Té setanta-vuit anys. Està conscient, em parla i respira bé, però diu que li fa molt mal el maluc i no es pot aixecar. A casa no hi ha cap perill. Sóc la seva filla, l’Anna, i aquest és el meu mòbil.' },
    steps: [
      { type: 'mcq', items: [
        { q: 'A quina regió sanitària i comarca pertany Vic?', a: ['Catalunya Central · Osona', 'Girona · Osona', 'Barcelona Metropolitana Nord · Vallès Oriental', 'Catalunya Central · Bages'],
          why: 'Vic és la capital d’Osona, a la regió sanitària Catalunya Central.', ca: '1.3', c: 'e2:regions' },
        { q: 'És una urgència o una emergència?', a: ['Urgència: conscient, parla i respira; dolor i impotència, sense risc vital imminent', 'Emergència: té 78 anys', 'Emergència: no es pot aixecar', 'Cap de les dues: és un problema social'],
          why: 'No hi ha risc vital imminent; l’edat i el dolor no ho canvien per si sols.', ca: '1.1', c: 'e1:urg' },
      ] },
      { type: 'classify', title: 'Completa la fitxa de l’entrevista', bins: [['on', 'On?'], ['que', 'Què passa?'], ['com', 'Com està?'], ['tel', 'Contacte']],
        items: [['Carrer de la Riera, 8, 1r, Vic · a la cuina', 'on'], ['Caiguda d’un home de 78 anys, un afectat', 'que'], ['Sense perills a la casa', 'que'], ['Conscient, parla i respira bé', 'com'], ['Dolor al maluc, no es pot aixecar', 'com'], ['Anna (filla), mòbil des d’on truca', 'tel']],
        ca: '2.6', c: 'e1:proc' },
      { type: 'mcq', items: [
        { q: 'Sector i tipus de demanda?', a: ['Sanitari · demanda usual protocol·litzada', 'Multisectorial · demanda no usual', 'Seguretat · demanda usual', 'Sanitari · cal consultar el tècnic sectorial'],
          why: 'És una situació habitual que es resol amb el protocol: l’operador de resposta activa una ambulància.', ca: '1.4', c: 'e2:models' },
      ] },
      { type: 'news', title: 'Segona trucada · 10:51', audio: 'inc1-call2', text: 'Torna a trucar l’Anna, molt nerviosa: «El meu pare ja no em respon i respira amb molta dificultat!»' },
      { type: 'mcq', items: [
        { q: 'Què has de fer amb aquesta nova dada?', a: ['Reclassificar a emergència, actualitzar la fitxa, informar i adequar els recursos i donar indicacions a la filla', 'Mantenir la classificació inicial: la fitxa ja està oberta', 'Dir a la filla que esperi l’ambulància que ja ve', 'Tancar l’incident i obrir-ne un de nou sense relació'],
          why: 'La nova dada (no respon, respiració difícil) obliga a reclassificar i actualitzar la fitxa comuna, informar els recursos activats i fer-ne el seguiment.', ca: '1.5', c: 'e1:urg' },
      ] },
      { type: 'mcq', items: [
        { q: 'L’ambulància arriba al domicili. Quin codi passarà a CECOS i quin tipus d’incident és?', a: ['3.4 arribada al lloc · incident 3.29 (caiguda a domicili)', '3.35 mobilització · incident 3.23', '3.6 finalització · incident 3.29', '3.43 punt de trobada · incident 3.32'],
          why: '3.4 en arribar; 3.29 és caiguda o trauma a la via pública o al domicili. Després ampliarà amb un 3.5.', ca: '2.7', c: 'e6:servei' },
      ] },
    ],
  },
  {
    id: 'inc2', no: 'INC-02', title: 'Excursionista al Montseny', place: 'Corriol del Montseny', time: '16:05', prio: 'Mitjana',
    unlock: ['e3', 'e5'], img: 'p1-excursionista', video: 'inc2', src: 'Repte inicial i cas del túnel de la UD2',
    call: { audio: 'inc2-call', who: 'Excursionista',
      transcript: 'Hola? Em sents? He caigut en un corriol… sóc al Montseny, però no sé dir-te on, exactament. Estic bé, conscient, però tinc el turmell fatal i no puc caminar. Tinc poca cobertura… la trucada es pot tallar.' },
    steps: [
      { type: 'order', title: 'Com arriba la seva veu fins a l’operador?', steps: ['El mòbil envia la veu en ones fins a l’antena més propera', 'L’estació base la passa a la xarxa de l’operador (cable i fibra)', 'La xarxa la porta fins al CCE', 'L’operador la rep al lloc VoIP integrat a la plataforma'], ca: '2.3', c: 'e3:tel' },
      { type: 'mcq', items: [
        { q: 'Com sap l’operador on és, si ella no ho sap dir?', a: ['Per l’AML (o l’app My112), que envia la posició al SIG', 'Per l’AVL de les ambulàncies', 'Per la base de dades del telèfon fix', 'Per l’eCall'],
          why: 'L’AML envia automàticament la posició del mòbil en trucar al 112; My112 ho fa si truca des de l’app. L’AVL ubica els recursos.', ca: '1.6', c: 'e5:aml' },
        { q: 'La trucada es talla de cop. Per què una trucada digital es talla en lloc de sentir-se cada cop pitjor?', a: ['Amb poca cobertura, el senyal digital deixa de poder-se regenerar i es perd', 'Perquè el mòbil és simplex', 'Perquè l’espectre no té prou freqüències', 'Perquè la VoIP no funciona a la muntanya'],
          why: 'Digital no vol dir perfecte: amb recepció deficient hi ha talls o pèrdua de la comunicació.', ca: '2.2', c: 'e3:senyal' },
      ] },
      { type: 'sig', title: 'Activa el recurs més proper', ca: '1.6', c: 'e5:avl',
        rounds: [{ incident: [48, 30], units: [{ id: 'SVB-M1', at: [30, 45], st: 'disp', upd: 7 }, { id: 'SVB-M2', at: [52, 36], st: 'ocupat', upd: 4 }, { id: 'GRAE-1', at: [70, 20], st: 'disp', upd: 10 }, { id: 'SVB-M3', at: [20, 80], st: 'disp', upd: 6 }],
          answer: 'SVB-M1', why: 'SVB-M2 és ocupada. De les disponibles, SVB-M1 és la més propera i té la posició actualitzada.' }] },
      { type: 'mcq', items: [
        { q: 'Com parla el CCE amb l’equip que hi va?', a: ['Per ràdio digital TETRA (RESCAT), en semidúplex i amb llenguatge radiofònic', 'Per telèfon fix', 'Per correu electrònic', 'Per ràdio simplex, sense resposta'],
          why: 'Els equips fan servir TETRA, per torns amb el PTT.', ca: '2.4', c: 'e4:tetra' },
        { q: 'L’equip et contesta la prova de ràdio amb «R5 S1». Què li recomanes?', a: ['Apropar-se a un punt més alt, revisar l’antena o fer servir un repetidor', 'Canviar de canal immediatament', 'Parlar més fort', 'Deixar de transmetre'],
          why: 'T’entén perfectament però el senyal és molt feble.', ca: '2.7', c: 'e4:llengua' },
        { q: 'L’equip de rescat baixa a un barranc sense cobertura mòbil i ha de fer servir el telèfon satel·litari. Què ha de tenir en compte?', a: ['Desplegar l’antena i buscar cel lliure', 'Activar el 5G', 'Fer servir el mode dúplex del walkie', 'Trucar des de dins d’una cova'],
          why: 'El satèl·lit ha de «veure» el telèfon: barrancs estrets i edificis el bloquegen.', ca: '2.3', c: 'e3:tel' },
      ] },
    ],
  },
  {
    id: 'inc3', no: 'INC-03', title: 'La Bravo 727 a la Ronda de Dalt', place: 'Ronda de Dalt · alçada Vall d’Hebron', time: '08:17', prio: 'Mitjana',
    unlock: ['e4', 'e6'], img: 's3-23', video: 'inc3', src: 'Prova RA2 Codi 3 · pràctica de radiocomunicació (Bravo 727) · app Codi 3',
    call: { audio: 'd1', who: 'CECOS → Bravo 727', radio: true,
      transcript: 'Bravo 727 de CECOS. Servei, 3.23 camió-cotxe Ronda de Dalt, alçada hospital Vall d’Hebron.' },
    steps: [
      { type: 'decode', lead: 'Ets el TES de la Bravo 727. Què t’acaba de dir CECOS?', items: [
        { audio: 'd1', msg: 'Bravo 727 de CECOS. Servei, 3.23 camió-cotxe Ronda de Dalt, alçada hospital Vall d’Hebron.', a: ['Teniu un servei: accident de trànsit entre un camió i un cotxe a la Ronda de Dalt, a l’altura de l’hospital.', 'Torneu a la base: s’anul·la el servei de la Ronda de Dalt.', 'Hi ha una caiguda a la via pública a la Ronda de Dalt.'] }], ca: '2.7', c: 'e6:com' },
      { type: 'saycode', lead: 'Surts de la base cap a l’adreça. Què passes a CECOS?', scenes: [{ img: 's3-35', code: '3.35', desc: 'L’equip s’asseu, es posa el cinturó i surt de la base cap a la Ronda de Dalt.', opts: ['3.4', '3.3', '3.50'] }], ca: '2.7', c: 'e6:servei' },
      { type: 'saycode', lead: 'Ja sou al lloc de l’accident. Quin codi passes?', scenes: [{ img: 's3-4', code: '3.4', desc: 'L’ambulància s’atura al lloc de l’accident i l’equip baixa amb el material.', opts: ['3.43', '3.6', '3.35'] }], ca: '2.7', c: 'e6:servei' },
      { type: 'mcq', items: [
        { q: 'CECOS et demana «ampliïn 3.5». Quin missatge és correcte?', a: ['3.5: home d’uns 40 anys, conscient i orientat, traumatisme a la cama dreta, escena segura, sol·licitem 3.52.', '3.5: el conductor es diu Pere Soler i té el DNI a la cartera.', '3.5: hem arribat.', '3.5: tornem a la base.'],
          why: 'Edat i sexe, estat, lesió, seguretat de l’escena i necessitats; cap dada identificativa per ràdio.', ca: '2.5', c: 'e6:missatge' },
      ] },
      { type: 'order', title: 'Demana el trasllat a Sant Pau', steps: ['UNITAT: CECOS de la Bravo 727.', 'CECOS: Endavant Bravo 727.', 'UNITAT: 3.1 Sierra per sol·licitar 3.52 a l’Hospital de Sant Pau, on té la història clínica.', 'CECOS: Rebut. 3.20, consultem el centre de destí.', 'CECOS: Bravo 727 de CECOS.', 'UNITAT: Endavant CECOS, per la Bravo 727.', 'CECOS: Endavant 3.52 a l’Hospital de Sant Pau. Quan finalitzeu, passeu el 3.6.', 'UNITAT: Rebut CECOS.'], ca: '2.7', c: 'e6:missatge' },
      { type: 'news', title: 'Ràdio · 08:46', audio: 'd6', radio: true, text: 'Durant el trasllat se sent per la xarxa: «A totes les unitats de CECOS: 3.40».' },
      { type: 'mcq', items: [
        { q: 'Què fas?', a: ['No transmeto fins que CECOS indiqui «silenci suprimit»', 'Passo el 3.6 de seguida per no oblidar-lo', 'Demano un 3.50', 'Pregunto «QRZ?» per saber qui crida'],
          why: '3.40: silenci a la xarxa per un comunicat d’emergència.', ca: '2.7', c: 'e6:com' },
      ] },
      { type: 'saycode', lead: 'El pacient ja és a urgències de Sant Pau i la llitera és neta. Quin codi passes?', scenes: [{ img: 's3-6', code: '3.6', desc: 'Pacient transferit a urgències. L’equip neteja la llitera i torna a estar disponible.', opts: ['3.10', '3.3', '3.53'] }], ca: '2.7', c: 'e6:servei' },
    ],
  },
  {
    id: 'inc4', no: 'INC-04', title: 'Vehicle bolcat a la C-58', place: 'C-58 sentit Vallès · Montcada i Reixac', time: '13:28', prio: 'Alta',
    unlock: ['e1', 'e2', 'e3', 'e4', 'e5', 'e6'], img: 'inc4', video: 'inc4', src: 'Cas C58-01 de CECOR SIM · exercicis 1 i 2 de la UD1',
    call: { audio: 'inc4-call', who: 'Conductor testimoni',
      transcript: 'Hola! Ajuda, sisplau! Hi ha hagut un accident, un cotxe ha bolcat! Som a la C-58… acabem de passar la sortida de Montcada, cap al Vallès. Hi ha dos cotxes: un ha quedat bolcat de costat i el conductor no pot sortir. L’altre conductor és fora, diu que li fa mal el pit. Fa una olor molt forta de gasolina!' },
    steps: [
      { type: 'mcq', items: [
        { q: 'Quina és la primera dada que has d’assegurar?', a: ['On és exactament: via, sentit, referència i un telèfon de contacte', 'Les matrícules dels vehicles', 'La causa del xoc', 'El nom dels ocupants'],
          why: 'Sense ubicar l’incident i poder tornar a contactar, no es pot activar cap recurs.', ca: '2.6', c: 'e1:proc' },
        { q: 'El sistema situa la trucada amb una incertesa de ±1.200 m. Què fas?', a: ['Contrastar amb l’alertant: sentit de circulació, punt quilomètric i referències visibles, i mantenir les hipòtesis fins que quadrin', 'Enviar els recursos al punt que marca el mapa', 'Esperar que l’AML sigui més precisa abans de fer res', 'Demanar l’adreça postal de l’alertant'],
          why: 'La ubicació automàtica sempre s’ha de contrastar amb el relat i els punts de referència.', ca: '1.6', c: 'e2:cad' },
        { q: 'Com classifiques inicialment l’incident?', a: ['Multisectorial: trànsit, persona atrapada, olor de combustible i ferits', 'Sanitari: hi ha dolor toràcic', 'Seguretat: és un accident de trànsit', 'Extinció: fa olor de gasolina'],
          why: 'Calen sanitaris, bombers i policia alhora.', ca: '1.3', c: 'e2:models' },
      ] },
      { type: 'classify', title: 'Quins recursos actives ara?', lead: 'Recursos fictícis del cas C58-01. Arrossega cada recurs.', bins: [['si', 'Activar ara'], ['no', 'No cal ara']],
        items: [['SVB-214 · suport vital bàsic', 'si'], ['SVA-12 · suport vital avançat', 'si'], ['B-31 · Bombers: excarceració i control de riscos', 'si'], ['M-42 · Mossos: seguretat viària', 'si'], ['AR-3 · Agents Rurals: suport ambiental', 'no']],
        ca: '1.3', c: 'e1:cce' },
      { type: 'mcq', items: [
        { q: 'Quina indicació d’autoprotecció dones al testimoni?', a: ['Que no s’acosti al vehicle que fa olor de gasolina, es mantingui fora de la calçada i no hi hagi foc ni ningú fumant', 'Que intenti treure el conductor atrapat', 'Que mogui el cotxe bolcat', 'Que pengi i torni a trucar d’aquí a deu minuts'],
          why: 'L’alertant no s’ha de posar en risc; cal protegir-lo i facilitar la intervenció.', ca: '2.6', c: 'e1:proc' },
      ] },
      { type: 'news', title: 'Evolució · 13:34', audio: 'inc4-upd', text: 'El testimoni informa: «La persona que tenia dolor al pit ja no respon!» I una segona trucada, des de l’altra banda, parla de tres persones implicades.' },
      { type: 'classify', title: 'Separa fets confirmats d’indicis', bins: [['conf', 'Confirmat'], ['ind', 'Indici pendent de verificar']],
        items: [['Un turisme bolcat amb el conductor atrapat', 'conf'], ['La persona amb dolor toràcic ja no respon', 'conf'], ['Hi ha tres persones implicades', 'ind'], ['Hi ha vessament de combustible', 'ind']],
        ca: '2.6', c: 'e1:proc' },
      { type: 'mcq', items: [
        { q: 'Què has de fer davant de la persona que ja no respon?', a: ['Reclassificar la prioritat, actualitzar la fitxa i informar els recursos (cal el suport vital avançat)', 'Esperar que arribi la SVB per confirmar-ho', 'Anul·lar els Bombers per enviar una altra ambulància', 'No fer res fins que truqui algú altre'],
          why: 'Cada canvi de risc s’ha d’actualitzar a la fitxa comuna i comunicar-se als recursos.', ca: '1.5', c: 'e1:urg' },
      ] },
      { type: 'news', title: 'Ràdio · 13:37', text: 'La SVB-214 informa que l’accés principal (nord) està bloquejat per vehicles aturats.', radio: true },
      { type: 'mcq', items: [
        { q: 'Com respons?', a: ['Informar els recursos, proposar l’accés alternatiu (sud) i demanar als Mossos que regulin el trànsit', 'Ordenar a la SVB que esperi que es desbloquegi', 'Anul·lar el servei', 'Enviar l’helicòpter a buscar la SVB'],
          why: 'Coordinar vol dir compartir lloc, accessos i riscos amb tots els sectors i protegir l’accés.', ca: '1.5', c: 'e2:models' },
      ] },
      { type: 'saycode', lead: 'Ets la SVB-214: el conductor està atrapat i cal excarceració. Quin codi demanes?', scenes: [{ img: 's3-18', code: '3.18', desc: 'Cotxe bolcat amb el conductor atrapat a dins: cal excarcerar-lo.', opts: ['3.23', '3.14', '3.7'] }], ca: '2.7', c: 'e6:ajuda' },
      { type: 'mcq', items: [
        { q: 'L’incident es tanca. Què ha de quedar registrat?', a: ['Cada canvi d’ubicació, risc, recursos i comunicacions a la fitxa comuna (traça)', 'Només l’hora de la primera trucada', 'Només la conversa amb l’alertant', 'Res: el CAD s’esborra en tancar'],
          why: 'El resultat depèn d’una traça comuna que permet decidir, actuar i revisar.', ca: '1.5', c: 'e2:cad' },
      ] },
    ],
  },
];
