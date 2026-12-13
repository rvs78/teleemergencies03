# Product

<!-- impeccable:product-schema 1 -->

## Platform

web (ordinador de l'aula, pantalla digital i mòbil personal)

## Stack

HTML, CSS i JavaScript estàtics amb mòduls ES, sense *bundler* ni backend. jsPDF vendoritzat a `vendor/` per a l'informe. Publicació a GitHub Pages des de la branca `main` (`rvs78/teleemergencies03`). Mateixa família tècnica que `rvs78/teleemergencies01` (Codi 3) i `rvs78/anatomofisiologia04` (Sentits Clínic).

## Users

- **Alumnat de TES 1AA** (CFGM Emergències Sanitàries, MP0060 Teleemergències, Institut d'FP Sanitària Vall d'Hebron). Adults joves de 16 a 25 anys, nivell lector heterogeni. Juga sol, a l'aula o a casa, sovint des del mòbil.
- **Professor** (especialitat 518, Processos Sanitaris). Rep l'informe en PDF a la tasca de Google Classroom i en verifica el codi.

## Product Purpose

Repàs general del mòdul abans de l'avaluació: tot el que s'ha treballat a la **UD1 · Centres coordinadors d'emergències (RA1)** i a la **UD2 · El CCE com a centre de telecomunicacions (RA2)**, part 1 (telecomunicacions i telefonia) i part 2 (radiocomunicació i geolocalització), més el **Codi 3 del SEM i l'INTERCO** i la coordinació multisectorial del simulador **CECOR SIM** (cas C58-01).

Èxit: l'alumne supera les sis estacions, resol els quatre incidents de la cua i l'informe mostra al professor quins continguts cal reforçar.

## Positioning

És la peça de **síntesi** del mòdul: Codi 3 ensenya a parlar per ràdio, CECOR SIM fa practicar la coordinació en equip i el Torn 112 lliga tota la teoria (presentacions de Canva) amb casos pràctics en un sol recorregut individual.

## Operating Context

- Sessions d'aula de 55 min; la partida es desa sola i es pot exportar per continuar en un altre dispositiu.
- Lliurament: PDF de l'informe a la tasca de Google Classroom (no Moodle).
- Fonts de contingut (Drive `TELEEMERGENCIES` i Canva):
  - *Teleemergencies_UD1_CAT112_2026_v3* (Canva `DAHVwE4SlUI`, 55 diapositives).
  - *Teleemergències · UD2 · Part 1 · Telecomunicacions i telefonia* (`DAHbr35zKyU`) i *Part 2 · Radiocomunicació i geolocalització* (`DAHbr56hjT4`), carpeta `RA2 - COMUNICACIONS/TEORIA`.
  - Examen RA1 (19-10-2026) i solucionari; prova RA2 Codi 3 i solucionari.
  - App Codi 3 (`teleemergencies01`): codis, guions Bravo 727, imatges i veus.
  - CECOR SIM (cas C58-01, vehicle bolcat a la C-58).

## Capabilities and Constraints

- Entrada amb nom, correu `@isvh.cat` i contrasenya d'aula **`tes1aa`** (la de Codi 3). Barrera d'aula, no autenticació.
- Només català.
- Puntuació de la família *Quest*: +10, −3, −5 per pista, +15 cada 3 encerts seguits, mínim 0; nota de 1 a 10.
- Fitxes de teoria obligatòries abans de cada estació; incidents pràctics que es desbloquegen en completar estacions.
- Fitxa de codis sempre a mà (Codi 3, INTERCO, frases de procediment, codi Q, codi 10, RS). Consultar-la durant una pregunta puntuada compta com a pista.
- Reconeixement de veu per dir codis i lletrejar (navegador o servei `codi3-stt`), sempre amb alternativa sense micròfon.
- Imatges, veus i vídeos pre-generats en temps de construcció; cap clau d'API al client ni al repositori.

## Brand Commitments

- Família visual de Codi 3: nit `#0B1530`, groc SEM `#FFC53D`, Plus Jakarta Sans i JetBrains Mono per als codis.
- Peu: «Teleemergències · CFGM Emergències Sanitàries · Institut d'FP Sanitària Vall d'Hebron».
- Autoria: «Dissenyada per Rubén Vallejo».

## Evidence on Hand

- Text, notes del ponent i referències de les tres presentacions de Canva (extretes el 13-12-2026).
- Imatges de les presentacions (PDF exportats) i de Codi 3; vídeo *Flux d'un incident al CCE* (UD1).
- Solucionaris dels exàmens RA1 i RA2.

## Product Principles

1. **La presentació mana**: cap contingut sanitari ni normatiu que no surti de les diapositives, les notes o els solucionaris.
2. **Primer llegir, després fer, al final decidir**: fitxes → reptes → incidents.
3. **El codi oficial no s'improvisa**: Codi 3 MODIFICAT (U100.U00.0.D6.008).
4. **Premiar saber, no endevinar**: cada error explica la confusió.
5. **Professional i sobri**: estètica de sala de coordinació, no de joc infantil.

## Accessibility & Inclusion

WCAG 2.1 AA. Tot arrossegament té alternativa de toc i de teclat; cada imatge té text alternatiu; vídeos subtitulats; tot el que s'escolta també es llegeix; `prefers-reduced-motion` respectat; la veu sempre té alternativa amb clic.
