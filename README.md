# Torn 112 · Repàs de Teleemergències

Aplicació web de **repàs general** de **MP0060 Teleemergències** (CFGM Emergències Sanitàries, grup TES 1AA, Institut d’FP Sanitària Vall d’Hebron). L’alumnat fa un *torn* complet en un centre coordinador: llegeix les fitxes de teoria de les presentacions de classe, supera tres reptes a cada lloc de treball i resol els incidents que es van desbloquejant. Al final descarrega un informe PDF i el lliura a Google Classroom.

Cobreix la **UD1 · Centres coordinadors d’emergències (RA1)**, la **UD2 · El CCE com a centre de telecomunicacions (RA2)** (part 1 i part 2), el **Codi 3 del SEM i l’INTERCO** i el cas **C58-01 de CECOR SIM**.

- **Jugar:** https://rvs78.github.io/teleemergencies03/ · contrasenya d’aula **`tes1aa`** (la de Codi 3)
- Dissenyada per **Rubén Vallejo**.

> La contrasenya és una barrera d’aula, no una autenticació: es compara per empremta SHA-256 al navegador.

## Recorregut

```
Entrada (nom · correu @isvh.cat · contrasenya)  ─ o ─  Continua una partida desada (.torn112)
  └─ Briefing del torn (vídeo Remotion + 4 targetes)
       └─ Sala de coordinació
            ├─ 6 llocs de treball ─ fitxes de teoria (obligatòries) → 1 Recorda → 2 Classifica → 3 Aplica
            │    E1 El CCE i el 112 · E2 Tecnologia i models · E3 Senyals i telefonia
            │    E4 Ràdio i llenguatge · E5 Geolocalització · E6 Codi 3 i INTERCO
            ├─ Cua d’incidents (es desbloquegen) ─ INC-01 Vic · INC-02 Montseny · INC-03 Bravo 727 · INC-04 C-58
            └─ Informe (nota 1–10, criteris RA1/RA2, repàs) → PDF → Classroom
```

| Element | Com funciona |
| --- | --- |
| Fitxes de teoria | 4–6 per lloc, amb imatge, idees clau, consell o analogia i diapositiva d’origen. Cal marcar-les totes com a *Entesa* per obrir el repte 1. |
| Reptes | Recorda (test, V/F), Classifica (arrossegar, relacionar, ordenar) i Aplica (simulador propi). Cal un 60 % per avançar. |
| Anell d’estat | Els cinc estats de l’EMBARCAT: Mobilitzat (fitxes) → Assistència (R1) → Transport (R2) → Arribada (R3) → Transferit (domini ≥ 75 %). |
| Incidents | INC-01 (E1+E2), INC-02 (E3+E5), INC-03 (E4+E6), INC-04 (les sis). Trucada o ràdio, vídeo, fitxa CAD i decisions encadenades. |
| Pistes | 1a: recordatori de la fitxa; 2a i 3a: pista focalitzada i descart. Cada pista −5. |
| Fitxa de codis | Codi 3, INTERCO (amb escolta), frases de procediment, codi Q, codi 10 i RS. Gratuïta, excepte si hi ha una pregunta oberta (compta com a pista). |
| Veu | PTT a E4 (lletrejar), E6 i INC-03/04 (dir el codi). Servei `codi3-stt` si respon; si no, reconeixement del navegador; si no, opcions amb clic. L’àudio és temporal. |
| Puntuació | +10 encert · −3 error · −5 pista · +15 cada 3 encerts seguits. Nota = 1 + 9 × (0,70 × llocs + 0,30 × incidents). |
| Desar | Automàtic al navegador; **Desa** descarrega un fitxer `.torn112` per continuar en un altre ordinador. |
| Informe | PDF A4 amb nota, taules, domini per criteri (1.1–1.6, 2.1–2.7), 5 conceptes a repassar i codi de verificació. |

## Repositori

| Fitxer | Paper |
| --- | --- |
| [`PRODUCT.md`](PRODUCT.md) · [`DESIGN.md`](DESIGN.md) | Context de producte i sistema visual «La sala de coordinació» |
| [`specs/001-repas-teleemergencies/`](specs/001-repas-teleemergencies/) | `spec.md` (requisits i criteris d’acceptació), `plan.md`, `tasks.md`, `content-map.md` (generat) |
| `app.js` | estat, entrada, briefing, sala, fitxes, reptes, incidents, fitxa de codis, desat i resultats |
| `engines.js` | motors: test, V/F, classificar, relacionar, ordenar, trucada, regions, laboratori d’ones, simplex/dúplex, prova RS, lletrejar, SIG, parla en codi, descodifica |
| `logic.js` · `config.js` | puntuació, nota, sumes de control, nombres dits en català → codis · configuració d’aula |
| `voice.js` · `audio.js` | micròfon i transcripció (de Codi 3) · clips amb efecte de ràdio o telèfon |
| `report.js` | informe PDF (jsPDF a `vendor/`) |
| `data/` | estacions (`st-ud1.js`, `st-ud2.js`, `st-codi3.js`), incidents, codis i criteris |
| `video/` | projecte Remotion (briefing i presentacions d’incidents) i `render.sh` |
| `scripts/` | extracció d’imatges dels PDF, manifest d’imatges, mapa de continguts |
| `tests/` | `check.mjs` (contingut i lògica) i `e2e.mjs` (partida completa amb Playwright) |

## Execució i proves

```bash
python3 -m http.server 3000        # http://localhost:3000
node tests/check.mjs               # integritat del contingut, fórmula de la nota i parser de codis
node tests/e2e.mjs                 # partida completa a 1366×768 i 390×844 (mode ?test=1)
node scripts/content-map.mjs       # regenera specs/…/content-map.md
sh video/render.sh                 # renderitza els vídeos (Remotion + ffmpeg)
```

## Fonts i mitjans

- Presentacions de classe (Canva): *Teleemergencies_UD1_CAT112_2026_v3*, *UD2 · Part 1 · Telecomunicacions i telefonia* i *UD2 · Part 2 · Radiocomunicació i geolocalització* (Rubén Vallejo), amb les referències que s’hi citen (BOE, EUR-Lex, CAT112, SEM, CatSalut).
- Solucionaris de la prova RA1 (19-10-2026) i de la prova RA2 Codi 3; guions de la pràctica de radiocomunicació (Bravo 727).
- *CODI 3 MODIFICAT* del SEM (U100.U00.0.D6.008) tal com es recull a l’app Codi 3 (`rvs78/teleemergencies01`), d’on es reutilitzen escenes, missatges i veus.
- Cas C58-01 de **CECOR SIM** (recursos i evolucions fictícies).
- Imatges generades amb IA (Seedream) marcades com a tals; veus ElevenLabs v3 en català; vídeos Remotion propis. Cap clau d’API al repositori.

Publicació: GitHub Pages des de la branca `main` (arrel).
