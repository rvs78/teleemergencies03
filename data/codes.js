// Fitxa de codis: Codi 3 (SEM), INTERCO, frases de procediment, codi Q, codi 10 i codi RS.
// Fonts: «CODI 3 MODIFICAT. Codificacions de transmissió de dades pels recursos SEM» (U100.U00.0.D6.008, v1, 23/09/2021),
// tal com es recull a l'app Codi 3 (rvs78/teleemergencies01); UD2 Part 2, diapositives 29–37.

export const CODES = [
  ['3.0', 'Aturada cardiorespiratòria', 'acr', true],
  ['3.01', 'Aturada cardiorespiratòria recuperada', 'acr'],
  ['3.02', 'Aturada cardiorespiratòria no recuperada', 'acr'],
  ['3.03', 'ACR perllongada. Activació del Protocol de Cor Aturat', 'acr'],
  ['3.05', 'ACR amb criteris de RCP extracorpòria', 'acr'],
  ['3.8', 'Èxitus', 'acr'],
  ['3.1', 'Trucada telefònica', 'com'],
  ['3.1 O', 'Trucada telefònica operativa', 'com'],
  ['3.1 S', 'Trucada telefònica sanitària', 'com'],
  ['3.1 M', 'Trucada telefònica de suport mèdic des de CECOS', 'com'],
  ['3.1 E', 'Trucada a 3 amb CECOS i ECO', 'com'],
  ['3.1 MC', 'Trucada a metge de CECOS de crítics adult / pediàtric', 'com'],
  ['3.2', 'Recurs no operatiu per descans', 'rec'],
  ['3.3', 'Recurs operatiu', 'rec'],
  ['3.4', 'Arribada al lloc de l’incident', 'srv'],
  ['3.5', 'Informació de la situació o dades de l’afectat', 'srv'],
  ['3.6', 'Finalització del servei. La unitat es troba operativa', 'rec'],
  ['3.7', 'Es precisa ajut policial', 'aju'],
  ['3.7 GU/PL', 'Es precisa ajut policial: Guàrdia Urbana / Policia local', 'aju'],
  ['3.7 ME', 'Es precisa ajut policial: Mossos d’Esquadra', 'aju'],
  ['3.70', 'Es precisa ajut policial URGENT. Situació de risc físic', 'aju', true],
  ['3.9', 'Recurs no operatiu per accident', 'rec'],
  ['3.9 F', 'Recurs no operatiu per accident amb personal assistencial lesionat', 'rec', true],
  ['3.10', 'Retorn a base', 'rec'],
  ['3.11', 'Anul·lació del servei', 'srv'],
  ['3.13', 'Fer ús correcte de l’equip de ràdio', 'com'],
  ['3.14', 'Es precisa ajut d’una altra unitat (s’especificarà el tipus)', 'aju'],
  ['3.15', 'Relleu de l’equip assistencial', 'rec'],
  ['3.16', 'Recurs no operatiu per reposar combustible', 'rec'],
  ['3.17', 'Recurs no operatiu per reposar material sanitari', 'rec'],
  ['3.18', 'Es precisa ajut de Bombers', 'aju'],
  ['3.19', 'Es precisa una unitat de transport sanitari (USVB)', 'aju'],
  ['3.20', 'Resteu atents en espera de noves dades o informació', 'com'],
  ['3.21', 'Donar coordenades de situació o localització de la unitat', 'srv'],
  ['3.22 M', 'Alta mèdica', 'pac'],
  ['3.22', 'Alta voluntària / Rebuig de l’assistència', 'pac'],
  ['3.23', 'Accident de trànsit', 'pac'],
  ['3.24', 'Indigent / Sociopatia', 'pac'],
  ['3.25', 'Intoxicació enòlica', 'pac'],
  ['3.26', 'Sobredosi per drogues', 'pac'],
  ['3.28', 'Pacient amb patologia psiquiàtrica. Es troba agitat', 'pac'],
  ['3.29', 'Caiguda / Trauma a via pública / domicili', 'pac'],
  ['3.30', 'IAM / Angor', 'pac'],
  ['3.31', 'Intent d’autòlisi', 'pac'],
  ['3.32', 'Pacient inconscient', 'pac'],
  ['3.33', 'Pacient amb dispnea aguda', 'pac'],
  ['3.34', 'Pacient intoxicat. Exposició potencial a tòxics de risc per als assistencials', 'pac', true],
  ['3.35', 'Mobilització', 'srv'],
  ['3.40', 'Silenci a la xarxa, comunicat d’emergència', 'com', true],
  ['3.43', 'Arribada de la unitat a punt de trobada segur', 'srv'],
  ['3.50', 'Indiqueu el temps estimat per arribar al lloc de l’incident', 'srv'],
  ['3.51', 'Trasllat assistit per metge / infermer', 'srv'],
  ['3.52', 'Trasllat no assistit per metge / infermer', 'srv'],
  ['3.53', 'Unitat assistint i operativa per a noves necessitats de servei', 'rec'],
  ['3.54', 'Unitat operativa, cobrint zona fora de la base habitual', 'rec'],
  ['3.60', 'La unitat sol·licita temps de disposició lliure', 'rec'],
  ['3.62', 'Unitat finalitza servei i resta inoperativa temporalment per contingut d’alt impacte emocional', 'rec'],
  ['3.71', 'Incident amb possible afectat per violència sexual', 'pac', true],
  ['3.73', 'Punt de seguretat indicat per CECOS. Trobada amb cossos policials', 'aju'],
  ['3.78', 'S’informa les unitats d’activació per incident IMV', 'com'],
  ['3.79', 'S’informa les unitats per incident IMVi', 'com'],
].map(([code, text, fam, prio]) => ({ code, text, fam, prio: !!prio }));

export const CODE = Object.fromEntries(CODES.map(c => [c.code, c]));

export const FAMILIES = {
  srv: { name: 'Fases del servei', hint: 'En quin moment del servei som?' },
  rec: { name: 'Estat del recurs', hint: 'Està operativa la unitat?' },
  pac: { name: 'Tipus de pacient o incident', hint: 'Què li passa al pacient?' },
  aju: { name: 'Demanda d’ajuda', hint: 'Qui ha de venir a ajudar?' },
  acr: { name: 'Aturada i èxitus', hint: 'Què ha passat amb el cor del pacient?' },
  com: { name: 'Comunicació i xarxa', hint: 'Com ens comuniquem?' },
};

/* INTERCO = alfabet ICAO en anglès (UD2 P2, diap. 33). «say»: com sona (per a la veu del navegador). */
export const INTERCO = [
  ['A', 'Alfa'], ['B', 'Bravo'], ['C', 'Charlie'], ['D', 'Delta'], ['E', 'Echo'], ['F', 'Foxtrot'], ['G', 'Golf'],
  ['H', 'Hotel'], ['I', 'India'], ['J', 'Juliett'], ['K', 'Kilo'], ['L', 'Lima'], ['M', 'Mike'], ['N', 'November'],
  ['O', 'Oscar'], ['P', 'Papa'], ['Q', 'Quebec'], ['R', 'Romeo'], ['S', 'Sierra'], ['T', 'Tango'], ['U', 'Uniform'],
  ['V', 'Victor'], ['W', 'Whiskey'], ['X', 'X-ray'], ['Y', 'Yankee'], ['Z', 'Zulu'],
].map(([l, w]) => ({ l, w }));

/* Variants de transcripció acceptades per a cada lletra (de Codi 3). */
export const HEAR = {
  A: ['alfa', 'alpha', 'alba'], B: ['bravo', 'brabo'], C: ['charlie', 'charli', 'xarli', 'txarli', 'xarly', 'charly'], D: ['delta'],
  E: ['echo', 'eko', 'eco', 'ecco'], F: ['foxtrot', 'fox trot', 'fostrot', 'foxtrott'], G: ['golf', 'golfo'], H: ['hotel', 'jotel', 'otel'],
  I: ['india'], J: ['juliett', 'juliet', 'yuliet', 'julieta', 'juliette'], K: ['kilo', 'quilo'], L: ['lima'], M: ['mike', 'maik', 'mai', 'maic', 'mic'],
  N: ['november', 'nouvember', 'novembre', 'novenber'], O: ['oscar'], P: ['papa'], Q: ['quebec', 'kebek', 'quebek'],
  R: ['romeo', 'romeu'], S: ['sierra', 'serra'], T: ['tango'], U: ['uniform', 'iuniform', 'uniforme', 'iuniforme'], V: ['victor', 'bictor'],
  W: ['whisky', 'whiskey', 'uiski', 'guiski', 'wiski'], X: ['x-ray', 'xray', 'x ray', 'eksrey', 'ex rei', 'ecs rei', 'raigs x', 'x rai', 'eks rei'],
  Y: ['yankee', 'yanki', 'ianqui', 'yanqui', 'ianki'], Z: ['zulu', 'sulu', 'zulú'],
};

/* Alfabet ICAO en castellà (UD2 P2, diap. 32). */
export const ICAO_ES = { A: 'América', B: 'Brasil', C: 'Canadá', D: 'Dinamarca', E: 'España', F: 'Francia', G: 'Guatemala', H: 'Holanda',
  I: 'Italia', J: 'Japón', K: 'Kilómetro', L: 'Londres', M: 'México', N: 'Nicaragua', O: 'Ontario', P: 'Portugal', Q: 'Quito', R: 'Roma',
  S: 'Santiago', T: 'Toronto', U: 'Uruguay', V: 'Victoria', W: 'Washington', X: 'Xilófono', Y: 'Yucatán', Z: 'Zelandia' };

/* Frases de procediment (UD2 P2, diap. 29–30). */
export const PHRASES = [
  ['AFIRMATIU', 'Sí / correcte'],
  ['NEGATIU', 'No / incorrecte'],
  ['ROGER', 'He rebut la seva última transmissió'],
  ['WILCO', 'He rebut el seu missatge i el compliré'],
  ['REPETEIXI', 'Repeteixi tota la transmissió tal com l’ha rebuda'],
  ['REPETEIXO', 'Repeteixo per claredat o èmfasi'],
  ['CORRECTE', 'El que s’ha transmès és correcte'],
  ['INCORRECTE', 'L’última transmissió és incorrecta. La versió correcta és…'],
  ['FI DE MISSATGE', 'Final del missatge; s’espera resposta'],
  ['FI DE TRANSMISSIÓ', 'Final de la transmissió; no s’espera resposta'],
  ['TALL', 'Interrompo l’intercanvi per transmetre un missatge urgent'],
  ['CANCEL·LI', 'Anul·li el missatge transmès abans'],
  ['NO EN FACI CAS', 'Consideri que aquesta transmissió no s’ha enviat'],
  ['NO RESPONGUI', 'No contesti ni acusi recepció d’aquest missatge'],
  ['SEGUEIX MISSATGE', 'Tinc un missatge formal que s’ha de registrar'],
  ['ESCOLTI', 'Faci escolta en… (freqüència)'],
  ['SILENCI', 'Interrompin tota transmissió'],
  ['SILENCI SUPRIMIT', 'Ja es pot tornar a transmetre'],
];

/* Codi Q (UD2 P2, diap. 35): [codi, com a pregunta, com a resposta]. */
export const QCODE = [
  ['QRA', 'Quin és el nom de la seva estació?', 'La meva estació es diu…'],
  ['QRG', 'Quina és la meva freqüència exacta?', 'La seva freqüència exacta és…'],
  ['QRK', 'Són intel·ligibles els meus senyals?', 'La intel·ligibilitat és…'],
  ['QRL', 'Està ocupat?', 'Estic ocupat. No m’interrompi'],
  ['QRO', 'He d’augmentar la potència?', 'Augmenti la potència'],
  ['QRP', 'He de disminuir la potència?', 'Disminueixi la potència'],
  ['QRT', 'He de deixar de transmetre?', 'Deixi de transmetre'],
  ['QRZ', 'Qui em crida?', 'El crida…'],
  ['QTH', 'Quina és la seva ubicació?', 'La meva ubicació és…'],
];

/* Codi 10 (UD2 P2, diap. 36). */
export const TENCODE = [
  ['10-1', 'Recepció feble'], ['10-2', 'Recepció bona'], ['10-3', 'Deixar de transmetre'], ['10-4', 'OK, missatge rebut'],
  ['10-9', 'Repetir missatge'], ['10-13', 'Informar de carreteres'], ['10-17', 'Assumpte urgent'], ['10-20', 'Posició i coordenades'],
  ['10-38', 'Cal ambulància a…'], ['10-42', 'Accident de trànsit'], ['10-70', 'Foc a…'], ['10-77', 'Contacte negatiu'],
  ['10-99', 'Missió completada'], ['10-200', 'Cal policia a…'],
];

/* Codi RS (UD2 P2, diap. 37). */
export const RS = {
  R: ['Inintel·ligible', 'Amb prou feines s’entén', 'S’entén amb dificultat', 'S’entén', 'Perfectament entenedor'],
  S: ['Amb prou feines perceptible', 'Feble', 'Acceptable', 'Moderadament fort', 'Fort'],
};
