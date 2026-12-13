# Especificació 001 — Torn 112 · Repàs general de Teleemergències

- **Estat**: v1.0 (13-12-2026) · decisions del professor incorporades (§7)
- **Mòdul**: MP0060 Teleemergències · RA1 i RA2
- **Grup**: TES 1AA · CFGM Emergències Sanitàries · Institut d'FP Sanitària Vall d'Hebron
- **Repositori**: `rvs78/teleemergencies03` (GitHub Pages des de `main`)

Notació: `REQ-xx` requisit; criteris d'acceptació **Donat / Quan / Aleshores**. Prioritat **M** (v1), **S** (convenient), **C** (si hi ha temps).

---

## 1. Històries d'usuari

| ID | Com a… | vull… | per… |
| --- | --- | --- | --- |
| HU-1 | alumne | entrar amb el meu nom i correu del centre | que l'informe surti al meu nom |
| HU-2 | alumne | veure en un vídeo curt com funciona el repàs | començar sense dubtes |
| HU-3 | alumne | llegir unes fitxes de teoria abans de cada bloc | recordar el que vam fer a classe abans de respondre |
| HU-4 | alumne | tenir els codis a mà (Codi 3, INTERCO, Q, 10, RS, frases) | no bloquejar-me quan no en recordo un |
| HU-5 | alumne | demanar pistes graduades | avançar sense que em donin la resposta |
| HU-6 | alumne | dir els codis en veu alta com a la ràdio | practicar com a la pràctica del walkie |
| HU-7 | alumne | resoldre incidents reals de principi a fi | aplicar-ho tot com en un torn |
| HU-8 | alumne | desar la partida i continuar en un altre ordinador | no perdre el progrés |
| HU-9 | alumne | rebre un informe amb la nota i què he de repassar | preparar l'examen |
| HU-10 | professor | rebre un PDF uniforme i verificable a Classroom | avaluar i detectar errors del grup |

## 2. Requisits funcionals

### 2.1 Entrada, introducció i sessió

**REQ-01 (M) Entrada.** Nom i cognoms, correu `@isvh.cat` i contrasenya d'aula `tes1aa` (comparada per empremta SHA-256, com a Codi 3).
- Donat un correu d'un altre domini, quan premo *Comença el torn*, aleshores veig «Fes servir el correu del centre (@isvh.cat)».
- Donada una contrasenya incorrecta, aleshores veig l'error i no s'accedeix.
- La contrasenya és una barrera d'aula, no de seguretat (es diu al README).

**REQ-02 (M) Introducció.** En entrar per primer cop s'obre el *briefing del torn*: vídeo Remotion (≈ 45 s, subtitulat, amb narració), i quatre targetes: com funciona (fitxes → reptes → incidents), puntuació, ajudes (pistes i fitxa de codis) i informe. Es pot reobrir des de la capçalera.

**REQ-03 (M) Grabar la partida.**
- Desat automàtic a `localStorage` (`tes-repas-torn112-v1`) després de cada acció puntuada.
- Botó **Desa la partida** a la capçalera: descarrega un fitxer `.torn112` (JSON signat amb una suma de control) amb tot l'estat.
- A l'entrada, **Continua una partida desada** carrega el fitxer; si la suma no quadra, el fitxer es rebutja amb un missatge clar.
- En tornar a entrar amb el mateix correu s'ofereix *Continua* o *Comença de nou*.

### 2.2 Estructura i desbloqueig

**REQ-04 (M) Panell de sala.** Sis estacions (llocs de treball) i una cua de quatre incidents.

| Estació | Contingut | Font |
| --- | --- | --- |
| E1 · El CCE i el 112 | urgència/emergència, 112 i marc normatiu, CAT112, funcions, procediment, entrevista, perfils | UD1 blocs A–C |
| E2 · Tecnologia i models de CCE | plataforma, components, CAD, SIG/GNSS/AML, requisits, continuïtat, models, 061, regions sanitàries, My112, accessibilitat | UD1 blocs D–F |
| E3 · Senyals, canals i telefonia | comunicacions d'emergència, senyal analògic/digital, canal, cables, ones, espectre, CNAF, direcció del senyal, telefonia | UD2 P1 |
| E4 · Ràdio i llenguatge radiofònic | estació de ràdio, AM/FM, TETRA/RESCAT, repetidors, estacions, EMBARCAT, walkie i PTT, protocol, 4 C, frases, ICAO, Q, 10, RS | UD2 P2 §2.3 |
| E5 · Geolocalització | satèl·lits, GPS/Galileo, AVL, AML, eCall, My112, quadre resum | UD2 P2 §2.4 |
| E6 · Codi 3 i INTERCO | codis del SEM, INTERCO, missatges CECOS–unitat | Codi 3, prova RA2 |

**REQ-05 (M) Fitxes de teoria abans d'iniciar.** Cada estació s'obre amb 4–6 fitxes (imatge de la presentació, idees clau, analogia o consell d'operador, diapositiva d'origen). El nivell 1 queda bloquejat fins que l'alumne marca totes les fitxes com a *Entesa*. Les fitxes es poden tornar a consultar sempre.

**REQ-06 (M) Tres nivells per estació** (estats de l'anell de l'EMBARCAT):

| Nivell | Nom | Bloom | Activitat tipus | Puntua |
| --- | --- | --- | --- | --- |
| N1 | Recorda | recordar | test i vertader/fals amb justificació | sí |
| N2 | Classifica | comprendre | arrossegar a categories, relacionar sigles, ordenar fluxos | sí |
| N3 | Aplica | aplicar | simulador propi de l'estació (§2.3) | sí |

- Un nivell se supera amb ≥ 60 % d'encert (`encert = ok / (ok + err + ½ pistes)`); si no, es repeteix amb els ítems remenats.
- Donat un nivell no superat, el següent es veu bloquejat (l'alumne veu el camí).

**REQ-07 (M) Desbloqueig dels casos pràctics** (cua d'incidents):

| Incident | Situació | Es desbloqueja amb | Font |
| --- | --- | --- | --- |
| INC-01 · Caiguda a Vic | dona avís la filla d'un home de 78 anys | E1 i E2 | cas pràctic de l'examen RA1 |
| INC-02 · Excursionista al Montseny | trucada amb poca cobertura | E3 i E5 | repte inicial UD2 |
| INC-03 · La Bravo 727 demana trasllat | servei per ràdio amb CECOS | E4 i E6 | prova RA2, pràctica de ràdio |
| INC-04 · Vehicle bolcat a la C-58 | incident multisectorial amb evolució | les sis estacions | CECOR SIM C58-01 |

- Donat un incident bloquejat, la cua mostra quines estacions falten.
- L'**informe final** s'obre quan s'han resolt els quatre incidents (es pot consultar l'informe provisional abans).

### 2.3 Simuladors del nivell 3

| Estació | Simulador |
| --- | --- |
| E1 | **Entrevista de demanda**: escoltar la trucada i omplir la fitxa On? / Què passa? / Com està? / Contacte, i classificar urgència o emergència |
| E2 | **Mapa de regions**: situar ciutats a les 10 regions sanitàries i triar el model de CCE (integrat, no integrat, sectorial) per a casos |
| E3 | **Laboratori d'ones i canals**: lliscador de freqüència (λ i energia), triar simplex/dúplex/semidúplex i el tipus de telefonia per a situacions |
| E4 | **Emissora**: prova de ràdio amb RS, ordenar una comunicació CECOS–unitat, frases de procediment, lletrejar en INTERCO per veu |
| E5 | **SIG del CCE**: triar el sistema de posicionament (AVL, AML, My112, eCall, fix) i activar la unitat més propera amb AVL |
| E6 | **Parla en codi**: veure l'escena i dir el codi en veu alta (o triar-lo), i descodificar missatges de ràdio |

### 2.4 Ajudes

**REQ-08 (M) Pistes en tres graus**: (1) recordatori de la fitxa de teoria, (2) pista focalitzada, (3) eliminació d'un distractor o assenyalament. Cada pista resta 5 punts.

**REQ-09 (M) Fitxa de codis** (calaix lateral sempre disponible): Codi 3 (61 codis per famílies, cercador, prioritaris en vermell), INTERCO (amb escolta), frases de procediment, codi Q, codi 10, codi RS.
- Fora d'una pregunta puntuada és gratuïta.
- Si s'obre amb una pregunta puntuada activa, s'avisa abans i compta com a pista (−5).

**REQ-10 (M) Retroacció específica**: cada distractor té la seva explicació (concepció errònia + correcció), presa de les notes del ponent o del solucionari.

### 2.5 Veu

**REQ-11 (M) Reconeixement de veu** a E4-N3 (lletrejar), E6-N3 (dir el codi) i INC-03:
- Botó PTT (mantenir premut, o tocar per començar i acabar). Motor: servei `codi3-stt` si està configurat i respon; si no, reconeixement del navegador (`ca-ES`); si no n'hi ha, fitxes per clicar.
- Interpretació de nombres en català («tres punt vint-i-tres» → `3.23`, «tres punt u M C» → `3.1 MC`).
- L'àudio és temporal i no es desa enlloc.

### 2.6 Puntuació, informe i lliurament

**REQ-12 (M) Puntuació** (família *Quest*): encert **+10**, error **−3**, pista **−5**, **+15** cada 3 encerts seguits, mínim 0. Estrelles per nivell: 3 (≥ 90 %), 2 (≥ 75 %), 1 (≥ 60 %).

**REQ-13 (M) Nota de 1 a 10** amb un decimal: `nota = 1 + 9 × (0,70 × mitjana_estacions + 0,30 × mitjana_incidents)`. Joc perfecte sense pistes → 10,0; cap encert → 1,0 (comprovat a `tests/check.mjs`).

**REQ-14 (M) Informe final en PDF** (jsPDF, A4):
- capçalera del centre, nom, correu, grup, data, durada;
- nota, punts, estrelles i taula per estació i nivell;
- incidents amb les decisions preses;
- **domini per criteri d'avaluació** (RA1 1.1–1.6, RA2 2.1–2.7) i els **5 conceptes amb més errors** amb la fitxa a repassar;
- pistes i consultes de codis;
- **codi de verificació** (empremta del correu, punts i nota) i peu «Lliura aquest PDF a la tasca de Google Classroom».

**REQ-15 (M) Enviament.** Pantalla final amb tres passos: *Descarrega l'informe* → *Obre Classroom* (enllaç general a classroom.google.com) → *Adjunta el PDF i marca Lliurat*. Sense enviament automàtic (fora d'abast).

### 2.7 Multimèdia

**REQ-16 (M) Imatges** de les presentacions de la UD1 i la UD2 i de Codi 3, convertides a WebP; noves amb Seedream 5.5 (OpenRouter) en temps de construcció. Manifest amb `alt`, origen i marca IA.

**REQ-17 (M) Àudio**: trucades al 112 dels incidents i veu de CECOS (ElevenLabs v3, català), amb filtre telefònic o de ràdio; clips de Codi 3 reutilitzats; transcripció visible de tot el que s'escolta.

**REQ-18 (M) Vídeo**: tutorial del briefing i presentació de cada incident (Remotion, H.264, subtítols WebVTT); vídeo *Flux d'un incident al CCE* de la UD1 a la fitxa corresponent.

**REQ-19 (S) Gràfics interactius** dibuixats en SVG: ona amb freqüència variable, simplex/dúplex/semidúplex animat, espectre, diagrama del 112 integrat, anell d'estats.

## 3. Requisits no funcionals

| ID | Requisit |
| --- | --- |
| RNF-1 | Primera càrrega < 2,5 MB sense vídeos; vídeos i àudios sota demanda. |
| RNF-2 | Chrome, Edge, Firefox i Safari recents; ordinador, pantalla tàctil i mòbil (390 × 844). |
| RNF-3 | Cap dada personal surt del navegador (excepte l'àudio temporal cap al servei de transcripció, si està actiu). |
| RNF-4 | Cap clau d'API al repositori ni al client. |
| RNF-5 | `tests/check.mjs`: cada estació té fitxes i ítems a N1–N3, cada distractor té explicació, cada imatge té `alt`, cada ítem té `ca` (criteri), fórmula de la nota, interpretació de codis per veu. |
| RNF-6 | `tests/e2e.mjs` (Playwright): partida completa a 1366 × 768 i 390 × 844, sense errors de consola. |

## 4. Fora d'abast (v1)

- RA3 i RA4 (recepció i valoració de la demanda, codificació, telemedicina).
- Backend, comptes reals o enviament automàtic a Classroom.
- Mode equip (és CECOR SIM) i servei en parella (és Codi 3 F7).

## 5. Traçabilitat amb la programació (MP0060, curs 2026-27)

| CA | Criteri | On s'avalua |
| --- | --- | --- |
| 1.1 | Descriu els objectius d'un centre coordinador d'emergències | E1, INC-01 |
| 1.2 | Enumera els elements que componen un centre de coordinació | E1 (perfils), E2 (components) |
| 1.3 | Classifica els tipus de recursos d'una central de coordinació | E1 (sectors), INC-04 |
| 1.4 | Valora les característiques d'un centre 112 integrat i d'un 061 | E2 (models), INC-04 |
| 1.5 | Defineix funcions i elements d'un sistema de despatx | E2 (CAD, SIG), INC-01 |
| 1.6 | Identifica les plataformes tecnològiques | E2, E5 |
| 2.1 | Descriu els canals de comunicació | E3 |
| 2.2 | Descriu les barreres de la radiocomunicació | E3 (soroll, atenuació), E4 (túnel), INC-02 |
| 2.3 | Classifica els mitjans de transmissió | E3 (alàmbric, sense fils, satèl·lit) |
| 2.4 | Descriu els tipus d'ona i els elements d'una estació de ràdio | E3 (ones), E4 (estació) |
| 2.5 | Defineix el llenguatge radiofònic | E4, E6 |
| 2.6 | Tècniques de recepció de missatges i interrogatori | E1 (entrevista), INC-01, INC-04 |
| 2.7 | Utilitza el llenguatge i les normes de comunicació via ràdio | E4, E6, INC-03 |

Cada ítem de `data/*.js` porta el camp `ca`; l'informe calcula el percentatge per CA: **assolit** (≥ 75 %), **en procés** (50–74 %), **no assolit** (< 50 %).

## 6. Criteris d'acceptació globals

- Donat un alumne nou, quan entra, aleshores veu el briefing, i en tancar-lo, el panell amb les sis estacions i els incidents bloquejats.
- Donada una estació amb fitxes pendents, quan prem N1, aleshores el sistema li demana acabar les fitxes.
- Donades E1 i E2 completades, aleshores INC-01 passa a «obert» amb so d'avís i animació de la llum.
- Donada una pregunta activa, quan obre la fitxa de codis i confirma, aleshores perd 5 punts i el comptador de pistes augmenta.
- Donat un fitxer `.torn112` vàlid, quan el carrega a l'entrada, aleshores recupera punts, nivells i incidents exactament.

## 7. Decisions del professor (13-12-2026)

| Pregunta | Decisió |
| --- | --- |
| Repositori | Nou: `rvs78/teleemergencies03` (creat pel professor) |
| Abast | UD1 (RA1), UD2 part 1 i part 2 (RA2) i el contingut de CECOR SIM |
| Idioma | Només català |
| Pressupost de generació | ≤ 3 $ d'OpenRouter; es reutilitza tot el material existent |
| Disseny | Estructura de `anatomofisiologia04` (entrada, introducció, fitxes, desbloqueig, pistes, punts, desat, informe) i família visual de Codi 3 |
