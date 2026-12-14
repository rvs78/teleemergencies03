# DESIGN — Torn 112 · «La sala de coordinació»

Hereta la família visual de **Codi 3 · Parla com el SEM** (`rvs78/teleemergencies01`) i l'estructura de recorregut de **Sentits Clínic** (`rvs78/anatomofisiologia04`). L'alumne fa un **torn de guàrdia** en un CCE: el mapa és el panell de la sala, les estacions són llocs de treball i els casos pràctics arriben com a **incidents a la cua**.

## 1. Idea central

Un sol element memorable: **l'anell d'estat de l'EMBARCAT**. Cada estació mostra el seu progrés amb els cinc estats que l'alumnat ja coneix de la UD2 (Mobilitzat → Assistència → Transport → Arribada → Transferit), que aquí equivalen a fitxes → nivell 1 → nivell 2 → nivell 3 → estació completada. La resta de la interfície és quieta i disciplinada.

## 2. Tokens

| Token | Valor | Ús |
| --- | --- | --- |
| `--night` | `#0B1530` | capçalera, panell de sala, ràdio, codis grans |
| `--paper` | `#F3F5FA` | fons de lectura |
| `--surface` | `#FFFFFF` | fitxes i tasques |
| `--sun` | `#FFC53D` | groc SEM: codis sobre fosc, focus, ratxa |
| `--blue` | `#2456F0` | acció principal |
| `--rx` | `#3DDC97` | llum d'estat «disponible», encert |
| `--ok` / `--bad` | `#0A7F57` / `#C92A30` | encert / error (sempre amb icona i text) |

Color per estació (vora de la fitxa, anell d'estat, pestanya):

| Estació | Color | Motiu |
| --- | --- | --- |
| E1 · El CCE i el 112 | `#2456F0` | blau 112 |
| E2 · Tecnologia i models | `#0E7C86` | SIG / mapa |
| E3 · Senyals i telefonia | `#7A4FD1` | espectre |
| E4 · Ràdio i llenguatge | `#C2410C` | emissora |
| E5 · Geolocalització | `#0A7F57` | GPS |
| E6 · Codi 3 i INTERCO | `#B7791F` | groc SEM fosc (contrast AA) |

## 3. Tipografia

- **Plus Jakarta Sans** 500–800 per a tot el text (mín. 17 px; 20 px a la pantalla d'aula).
- **JetBrains Mono** només quan el contingut **és** un codi o una lectura d'aparell: `3.23`, `R5 S1`, `QTH`, `10-20`, rellotge del torn, punts.
- Sense etiquetes en majúscules espaiades; títols en frase normal.

## 4. Composició

```
Escriptori ≥ 1100 px
┌──────────────────────────────────────────────────────────────┐
│ Torn 112 · nom   ⏱ 00:24   punts 140   ratxa 2   [Codis][Desa]│
├────────────────────────────────────┬─────────────────────────┤
│ Panell de sala (2 × 3 llocs)       │ Cua d'incidents          │
│  ┌E1──┐ ┌E2──┐ ┌E3──┐              │  ▸ INC-01 Vic  (obert)   │
│  │anell│ │anell│ │anell│            │  ▸ INC-02 Montseny 🔒E3E5│
│  └────┘ └────┘ └────┘              │  ▸ INC-03 Bravo 727 🔒   │
│  ┌E4──┐ ┌E5──┐ ┌E6──┐              │  ▸ INC-04 C-58  🔒 totes │
│                                    │  [Informe final]         │
└────────────────────────────────────┴─────────────────────────┘
Nivell: barra (tornar · títol · N1 N2 N3 · pista · codis) / objectiu / tasca
Mòbil: panell en una columna, cua a sota; tasca a pantalla completa.
```

Alineació a l'esquerra; només les pantalles de resultat centren la nota.

## 5. Components

- **Pestanyes de fitxes per colors**: cada fitxa té un color propi (blau, verd blavós, violeta, taronja, verd i ocre, tots amb contrast AA); la fitxa oberta s’omple del seu color i la targeta de teoria, les vinyetes, el consell i el botó «Entesa» el reprenen.
- **Botons amb relleu** (com les tecles d’una consola): primari blau, secundari blanc, pista en groc SEM i, dins d’un repte, el color de l’estació.

- **Fitxa de teoria**: targeta amb imatge de la presentació, 3–5 idees clau, analogia o «Consell d'operador» i referència a la diapositiva. Cal passar-les totes (botó «Entesa») per obrir el nivell 1.
- **Fitxa de codis** (calaix lateral): pestanyes Codi 3 · INTERCO · Frases · Codi Q · Codi 10 · RS; cercador; botó d'escolta.
- **Incident**: capçalera tipus fitxa CAD (número, hora, lloc, prioritat), àudio de la trucada o de la ràdio, vídeo de presentació, decisions ramificades amb conseqüència.
- **Ràdio**: botó PTT gran (mantenir premut) amb llum TX/RX, per a les activitats de veu.

## 6. Moviment

- Una sola seqüència orquestrada: en obrir el panell, les llums d'estat s'encenen d'esquerra a dreta.
- Resposta a l'acció: anell que avança, «+10» que vola al marcador, sacsejada curta en errar.
- `prefers-reduced-motion`: tot instantani.

## 7. Imatges, àudio i vídeo

- Imatges de les presentacions de la UD1 i la UD2 (fotografia realista generada amb IA i diagrames propis) i de Codi 3. Les noves, amb Seedream 5.5, mateix estil fotogràfic. Totes porten la marca «Imatge generada amb IA» quan escau.
- Veus ElevenLabs v3 en català amb efecte de línia telefònica (112) o de ràdio (CECOS); narració femenina al vídeo d'introducció.
- Vídeos Remotion: tutorial d'entrada i presentació de cada incident, amb subtítols.

## 8. Accessibilitat

Contrast AA en tots els colors d'estació sobre blanc; focus visible groc sobre fosc i blau sobre clar; objectius tàctils ≥ 44 px; textos alternatius i transcripcions.
