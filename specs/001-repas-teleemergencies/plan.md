# Pla tècnic 001 — Torn 112

## 1. Arquitectura

Web estàtica amb mòduls ES (sense compilació), servida per GitHub Pages des de `main`.

| Fitxer | Paper |
| --- | --- |
| `index.html` | esquelet, icones SVG (`<symbol>`), càrrega d'`app.js` |
| `config.js` | empremta de la contrasenya, domini del correu, servei de veu, desbloquejos, pesos de la nota |
| `logic.js` | lògica pura: puntuació, encert, estrelles, nota, correcció tolerant, suma de control, verificació |
| `voice.js` | micròfon, gravació temporal, servei `codi3-stt` o reconeixement del navegador, nombres en català → codis (adaptat de Codi 3) |
| `audio.js` | reproducció de clips amb efecte de ràdio o de telèfon (Web Audio), sons d'interfície |
| `ui.js` | utilitats DOM, diàlegs, retroacció, arrossegar-deixar (punter, toc, teclat), figures amb marca IA |
| `engines.js` | motors d'activitat (§3) |
| `app.js` | estat, entrada, briefing, panell, fitxes, nivells, incidents, fitxa de codis, desat, resultats |
| `report.js` | informe PDF amb jsPDF |
| `data/stations.js` | estacions: fitxes, objectius i ítems N1–N3 |
| `data/incidents.js` | incidents ramificats |
| `data/codes.js` | Codi 3, INTERCO, frases, Q, 10, RS |
| `data/ca.js` | criteris d'avaluació RA1/RA2 |
| `assets/img/manifest.json` | origen, text alternatiu i marca IA de cada imatge |

## 2. Estat (localStorage `tes-repas-torn112-v1`)

```js
{ v:1, name, email, start, end,
  points, streak, correct, errors, hints, codeLookups,
  cards: { e1: [true,true,…] },             // fitxes enteses
  levels: { 'e1.1': { done, acc, stars, tally, ms, tries } },
  incidents: { inc1: { done, acc, tally, log:[{step, choice, ok}], ms } },
  ca: { '1.1': {ok,err,hints} }, concepts: { 'aml': {ok,err,hints} },
  seen: { intro:true, unlock:{inc1:true} }, view: { screen:'map' } }
```

Fitxer exportat `.torn112`: `{ app:'torn112', v:1, state, sum }` amb `sum = fnv1a(JSON.stringify(state)+salt)`. Detecta edicions casuals, no és seguretat.

## 3. Motors (`engines.js`)

Cada motor rep `(host, cfg, ctx)` i crida `ctx.hit(meta, el)`, `ctx.miss(meta, el)`, `ctx.setHint(fn)`, `ctx.done()`. `meta = { ca, c }` (criteri i concepte).

| Motor | Ús |
| --- | --- |
| `mcq` | test amb 3–4 opcions i explicació per distractor |
| `tf` | vertader/fals amb justificació |
| `classify` | arrossegar fitxes a 2–5 categories |
| `match` | relacionar sigla ↔ definició (arrossegar) |
| `order` | ordenar passos o missatges de ràdio |
| `interview` | fitxa On/Què/Com/Contacte a partir d'una trucada (E1) |
| `regions` | mapa de les 10 regions sanitàries (E2) |
| `wavelab` | lliscador de freqüència amb λ i energia + preguntes (E3) |
| `duplex` | animació simplex/dúplex/semidúplex + triar (E3) |
| `radiocheck` | prova R·S, frases de procediment i comunicació (E4) |
| `spell` | lletrejar en INTERCO per veu o amb fitxes (E4) |
| `sig` | mapa SIG: triar sistema i activar la unitat més propera (E5) |
| `saycode` | escena → dir el codi (veu) o triar-lo (E6) |
| `decode` | missatge de ràdio amb codis → llenguatge planer (E6) |
| `incident` | casos ramificats amb àudio, vídeo i fitxa CAD |

## 4. Pipeline de mitjans (`scripts/`)

| Què | Com | Cost |
| --- | --- | --- |
| Imatges de les presentacions | PDF exportats de Canva → `pdfimages` → `cwebp` | 0 |
| Imatges de Codi 3 | còpia de `teleemergencies01/assets/img` | 0 |
| Imatges noves (portada, incidents) | Seedream 5.5 via OpenRouter, 16:9, 1K | ≈ 0,25 $ |
| Veus (trucades 112, CECOS, narració) | ElevenLabs v3 via OpenRouter; `ffmpeg` aplica filtre telefònic (300–3400 Hz) o de ràdio | ≈ 0,8 $ |
| Vídeos | Remotion (`video/remotion`), 1280 × 720, H.264 CRF 23 `-preset veryfast`, subtítols VTT | 0 |

Total previst < 1,5 $ (límit 3 $). Cap clau al repositori: l'MCP d'OpenRouter s'usa en temps de construcció.

## 5. Proves

- `node tests/check.mjs`: integritat de dades, fórmula de nota, parser de codis per veu, suma de control.
- `node tests/e2e.mjs`: Playwright (Chromium), partida completa amb respostes correctes (hook de prova `?test=1`), captures a `tests/shots/`.

## 6. Publicació

`.nojekyll`, Pages des de `main` (arrel). URL: `https://rvs78.github.io/teleemergencies03/`.
