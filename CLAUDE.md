# CLAUDE.md — Torn 112

## Flux de treball (spec-driven)
1. Llegeix `PRODUCT.md`, `DESIGN.md` i `specs/001-repas-teleemergencies/` abans d’escriure codi.
2. Treballa tasca a tasca segons `tasks.md`; marca `[x]` i cita l’ID (`T0xx`) al missatge de commit.
3. El contingut viu a `data/`. Cap contingut sanitari o normatiu que no surti de les presentacions, les notes del ponent o els solucionaris; si dubtes, pregunta.
4. Després de tocar `data/`: `node tests/check.mjs` i `node scripts/content-map.mjs`.
5. Abans de publicar: `node tests/e2e.mjs` (partida completa sense errors de consola).

## Regles
- Només català. Web estàtica sense dependències en temps d’execució fora de `vendor/`.
- Cada ítem porta `ca` (criteri de `data/ca.js`) i `c` (id de fitxa, o `estació:fitxa` als incidents).
- `a[0]` és sempre la resposta correcta als tests (es remena en pantalla); `no` explica cada distractor.
- Puntuació de la família Quest: no la canviïs (`logic.js`).
- Cap clau d’API al codi ni als commits. Imatges i veus es generen amb OpenRouter en temps de construcció.
- Imatges: WebP, amb `alt` al manifest (`node scripts/manifest.mjs`).
- Vídeo: H.264, CRF 23, `-preset veryfast`, subtítols WebVTT.
- Contrasenya d’aula: `tes1aa` (empremta a `config.js`). Autoria visible: Rubén Vallejo.
