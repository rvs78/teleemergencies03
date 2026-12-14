// Torn 112 · Repàs de Teleemergències — estat, entrada, briefing, panell de sala, fitxes, nivells, incidents, fitxa de codis,
// desat de la partida i resultats. Estructura de Sentits Clínic (anatomofisiologia04) i família visual de Codi 3 (teleemergencies01).
import { PASS_SHA256, EMAIL_RE, GROUP, STORE, CLASSROOM, AUTHOR } from './config.js';
import { applyScore, accuracy, passed, starsFor, addTally, grade, mastery, formatTime, stateSum, verifyCode } from './logic.js';
import { $, $$, esc, rich, ic, stars, figure, dialog, confirmBox, toast, burst, loadManifest } from './ui.js';
import { STATIONS, STATION, LEVELS, LEVEL_NAMES, RING } from './data/stations.js';
import { INCIDENTS } from './data/incidents.js';
import { CODES, FAMILIES, INTERCO, ICAO_ES, PHRASES, QCODE, TENCODE, RS } from './data/codes.js';
import { CA } from './data/ca.js';
import { ENGINES, runSequence } from './engines.js';
import * as audio from './audio.js';
import * as voice from './voice.js';
import { buildReport } from './report.js';

const app = $('#app');
const TEST = new URLSearchParams(location.search).has('test');
const INC = Object.fromEntries(INCIDENTS.map(x => [x.id, x]));
/** Color de cada fitxa de teoria (contrast AA sobre blanc). */
const CARD_COLORS = ['#2456F0', '#0E7C86', '#7A4FD1', '#C2410C', '#0A7F57', '#B7791F'];
const cc = i => CARD_COLORS[i % CARD_COLORS.length];

/* ================================================================ Estat */
const fresh = (name, email) => ({
  v: 1, name, email, start: Date.now(), end: null, active: 0,
  points: 0, streak: 0, correct: 0, errors: 0, hints: 0, codeLookups: 0,
  cards: {}, levels: {}, incidents: {}, ca: {}, concepts: {},
  seen: {}, view: { screen: 'map' },
});
let s = null;
try { s = JSON.parse(localStorage.getItem(STORE)); if (!s || s.v !== 1) s = null; } catch { s = null; }
let lastTick = Date.now();
const save = () => {
  if (!s) return;
  const now = Date.now(); s.active += Math.min(now - lastTick, 120000); lastTick = now;
  try { localStorage.setItem(STORE, JSON.stringify(s)); } catch { /* mode privat */ }
};
let cleanup = () => {};

const lvKey = (st, n) => `${st}.${n}`;
const levelRec = (st, n) => s.levels[lvKey(st, n)];
const levelDone = (st, n) => !!levelRec(st, n)?.done;
const cardsDone = st => STATION[st].cards.every((_, i) => s.cards[st]?.[i]);
const levelOpen = (st, n) => cardsDone(st) && (n === 1 || levelDone(st, n - 1));
const stationDone = st => LEVELS.every(n => levelDone(st, n));
const stationAcc = st => { const a = LEVELS.map(n => levelRec(st, n)?.acc ?? 0); return a.reduce((x, y) => x + y, 0) / a.length; };
const ringStage = st => (cardsDone(st) ? 1 : 0) + LEVELS.filter(n => levelDone(st, n)).length + (stationDone(st) && stationAcc(st) >= 0.75 ? 1 : 0);
const incidentOpen = id => INC[id].unlock.every(stationDone);
const incidentDone = id => !!s.incidents[id]?.done;
const allIncidentsDone = () => INCIDENTS.every(x => incidentDone(x.id));
const conceptKey = (stId, c) => c ? (c.includes(':') ? c : `${stId}:${c}`) : null;
const cardOf = key => { if (!key) return null; const [st, id] = key.split(':'); const S = STATION[st]; const i = S?.cards.findIndex(c => c.id === id); return i >= 0 ? { st: S, card: S.cards[i], i } : null; };
function currentGrade() {
  return grade(STATIONS.map(x => stationDone(x.id) ? stationAcc(x.id) : LEVELS.reduce((a, n) => a + (levelRec(x.id, n)?.acc ?? 0), 0) / LEVELS.length),
    INCIDENTS.map(x => s.incidents[x.id]?.acc ?? 0));
}

/* ================================================================ Capçalera */
function header() {
  const on = audio.sound.enabled();
  $('#hud').innerHTML = s ? `
    <span class="who" title="${esc(s.email)}">${esc(s.name.split(' ')[0])}</span>
    <span class="pts" title="Punts">${ic('star')}<b id="pts" class="code">${s.points}</b></span>
    <span class="streak" title="Ratxa d’encerts seguits (cada 3: +15)">${ic('bolt')}<b class="code">${s.streak}</b></span>
    <button class="hbtn" id="codes" title="Fitxa de codis">${ic('radio')}<span>Codis</span></button>
    <button class="hbtn" id="savebtn" title="Desa la partida en un fitxer">${ic('save')}<span>Desa</span></button>
    <button class="iconbtn" id="howto" aria-label="Com funciona" title="Com funciona">${ic('help')}</button>
    <button class="iconbtn" id="sound" aria-pressed="${on}" aria-label="${on ? 'Silencia els sons' : 'Activa els sons'}">${ic(on ? 'sound' : 'mute')}</button>
    <button class="iconbtn" id="logout" aria-label="Surt" title="Surt">${ic('exit')}</button>` : `<button class="iconbtn" id="sound" aria-pressed="${on}" aria-label="Sons">${ic(on ? 'sound' : 'mute')}</button>`;
  $('#sound').onclick = () => { audio.sound.toggle(); header(); };
  if (!s) return;
  $('#codes').onclick = () => codeDrawer();
  $('#savebtn').onclick = exportGame;
  $('#howto').onclick = () => briefing();
  $('#logout').onclick = async () => {
    if (await confirmBox('Sortir del torn', 'La partida queda desada en aquest navegador. Si vols continuar en un altre ordinador, abans prem «Desa».', 'Surt'))
    { save(); s = null; render(); }
  };
}

function render() {
  cleanup(); cleanup = () => {}; audio.stop();
  document.body.dataset.screen = '';
  if (!s) return login();
  header();
  const v = s.view;
  if (v.screen === 'station' && STATION[v.st]) stationScreen(v.st);
  else if (v.screen === 'level' && STATION[v.st] && levelOpen(v.st, v.lv)) levelScreen(v.st, v.lv);
  else if (v.screen === 'incident' && INC[v.id] && incidentOpen(v.id)) incidentScreen(v.id);
  else if (v.screen === 'report') reportScreen();
  else mapScreen();
  if (!s.seen.intro) briefing();
}
const go = view => { s.view = view; save(); render(); scrollTo({ top: 0 }); };

/* ================================================================ Entrada */
async function sha256(t) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
function login() {
  header();
  document.body.dataset.screen = 'login';
  let saved = null; try { saved = JSON.parse(localStorage.getItem(STORE)); } catch { /* */ }
  app.innerHTML = `
  <section class="welcome">
    <div class="w-text">
      <p class="w-kicker">Teleemergències · ${GROUP}</p>
      <h1>Torn 112</h1>
      <p class="lead">Repàs general del mòdul: fes un torn complet al centre coordinador, de la primera trucada a l’última comunicació per ràdio.</p>
      <ol class="w-steps">
        <li><b>Llegeix</b> les fitxes de teoria de cada lloc de treball.</li>
        <li><b>Supera</b> els reptes: recorda, classifica i aplica.</li>
        <li><b>Resol</b> els incidents de la cua i lliura l’informe a Classroom.</li>
      </ol>
      <form id="login" class="loginform" novalidate>
        <label class="field">Nom i cognoms<input name="name" autocomplete="name" required></label>
        <label class="field">Correu del centre<input name="email" type="email" autocomplete="email" placeholder="nom.cognom@isvh.cat" required></label>
        <label class="field">Contrasenya d’aula<input name="password" type="password" autocomplete="current-password" required></label>
        <button class="btn big">${ic('play')} Comença el torn</button>
        <p class="feedback err" id="fb" role="alert" hidden></p>
      </form>
      <div class="w-alt">
        <label class="btn ghost small">${ic('upload')} Continua una partida desada<input type="file" accept=".torn112,application/json" id="loadfile" hidden></label>
        ${saved?.email ? `<span class="muted small">Partida en aquest navegador: ${esc(saved.email)}</span>` : ''}
      </div>
    </div>
    <div class="w-art">
      ${figure('hero-torn', 'cover')}
      <ul class="w-board" aria-hidden="true">${STATIONS.map(x => `<li style="--st:${x.color}"><span class="lamp"></span>${esc(x.title)}</li>`).join('')}</ul>
      <p class="credit">Dissenyada per ${AUTHOR} · Institut d’FP Sanitària Vall d’Hebron</p>
    </div>
  </section>`;
  $('#login').onsubmit = async e => {
    e.preventDefault();
    const f = new FormData(e.target), name = String(f.get('name')).trim(), email = String(f.get('email')).trim().toLowerCase();
    const fail = m => { const fb = $('#fb'); fb.hidden = false; fb.innerHTML = `${ic('x')}<span>${m}</span>`; audio.sound.play('miss'); };
    if (name.length < 3) return fail('Escriu el teu nom i cognoms.');
    if (!EMAIL_RE.test(email)) return fail('Fes servir el correu del centre (@isvh.cat).');
    if (await sha256(String(f.get('password'))) !== PASS_SHA256) return fail('La contrasenya d’aula no és correcta.');
    if (saved?.email === email && saved.v === 1) {
      const keep = await confirmBox('Tens una partida començada', `Hi ha una partida de ${esc(email)} amb ${saved.points} punts en aquest navegador.`, 'Continua', 'Comença de nou');
      s = keep ? saved : fresh(name, email); if (!keep) s.seen = {};
    } else s = fresh(name, email);
    s.name = name; lastTick = Date.now(); save(); audio.sound.play('level'); render();
  };
  $('#loadfile').onchange = e => importGame(e.target.files[0]);
}

/* ---------- Desa i carrega la partida ---------- */
function exportGame() {
  save();
  const blob = new Blob([JSON.stringify({ app: 'torn112', v: 1, saved: new Date().toISOString(), state: s, sum: stateSum(s) })], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
  a.download = `Torn112_${s.name.replace(/[^\p{L}\p{N}]+/gu, '_')}_${new Date().toISOString().slice(0, 10)}.torn112`;
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast(`${ic('check')} Partida desada al fitxer. Obre’l des de la pantalla d’entrada per continuar.`, 'ok');
}
async function importGame(file) {
  if (!file) return;
  try {
    const j = JSON.parse(await file.text());
    if (j.app !== 'torn112' || j.v !== 1 || stateSum(j.state) !== j.sum) throw new Error('fitxer');
    s = j.state; lastTick = Date.now(); save(); toast(`${ic('check')} Partida recuperada: ${s.points} punts.`, 'ok'); render();
  } catch { const fb = $('#fb'); fb.hidden = false; fb.innerHTML = `${ic('x')}<span>Aquest fitxer no és una partida vàlida del Torn 112 o s’ha modificat.</span>`; }
}

/* ================================================================ Briefing */
function briefing() {
  s.seen.intro = true; save();
  const d = dialog('Briefing del torn', `
    <div class="brief">
      <video class="tutorial" controls playsinline preload="metadata" poster="./assets/video/briefing.webp" aria-label="Vídeo del briefing">
        <source src="./assets/video/briefing.mp4" type="video/mp4"><track kind="captions" srclang="ca" label="Català" src="./assets/video/briefing.vtt" default></video>
      <div class="briefcards">
        <div><span>${ic('book')}</span><h3>Fitxes abans de començar</h3><p>Cada lloc de treball té fitxes de teoria de les presentacions. Marca-les com a enteses per obrir els reptes.</p></div>
        <div><span>${ic('layers')}</span><h3>Tres reptes per lloc</h3><p>Recorda, Classifica i Aplica. Cal un 60 % d’encert per avançar. L’anell s’omple amb els estats de l’EMBARCAT.</p></div>
        <div><span>${ic('bulb')}</span><h3>Ajudes</h3><p>Pistes (−5) i la fitxa de codis. Consultar els codis amb una pregunta oberta també compta com a pista.</p></div>
        <div><span>${ic('siren')}</span><h3>Incidents</h3><p>En completar llocs de treball s’obren incidents reals. Al final, descarrega l’informe i lliura’l a Classroom.</p></div>
      </div>
      <p class="muted small">Puntuació: encert +10 · error −3 · pista −5 · cada 3 encerts seguits +15. La partida es desa sola; amb «Desa» la pots portar a un altre ordinador.</p>
      <div class="row end"><button class="btn big" data-close>${ic('play')} Comença</button></div>
    </div>`, { wide: true, onClose: () => { s.seen.intro = true; save(); } });
  const v = $('video', d.el); $('source', v).onerror = () => v.remove();
  audio.sound.play('open');
}

/* ================================================================ Panell de sala */
function ringSVG(st, size = 64) {
  const stage = ringStage(st.id), r = 26, C = 2 * Math.PI * r, seg = C / 5;
  return `<svg class="ring" viewBox="0 0 64 64" width="${size}" height="${size}" role="img" aria-label="Estat: ${stage ? RING[stage - 1] : 'Pendent'}">
    ${RING.map((_, k) => `<circle cx="32" cy="32" r="${r}" class="seg ${k < stage ? 'on' : ''}" stroke-dasharray="${seg - 3} ${C - seg + 3}" stroke-dashoffset="${-k * seg}" transform="rotate(-90 32 32)"/>`).join('')}
    <text x="32" y="37" text-anchor="middle" class="ringn">${st.n}</text></svg>`;
}
function mapScreen() {
  document.body.dataset.screen = 'map';
  const g = currentGrade(), done = STATIONS.filter(x => stationDone(x.id)).length;
  app.innerHTML = `
  <section class="room">
    <div class="roomhead">
      <div><h1>Sala de coordinació</h1><p class="muted">Sis llocs de treball i una cua d’incidents. Comença per on vulguis; els incidents s’obren quan completes els llocs que indiquen.</p></div>
      <div class="roomstats"><span><b class="code">${done}/6</b> llocs</span><span><b class="code">${INCIDENTS.filter(x => incidentDone(x.id)).length}/4</b> incidents</span><span>Nota provisional <b class="code">${g.final.toFixed(1)}</b></span></div>
    </div>
    <div class="roomgrid">
      <div class="stations">
        ${STATIONS.map(st => { const stage = ringStage(st.id); return `
        <button class="station" data-st="${st.id}" style="--st:${st.color}">
          ${ringSVG(st)}
          <span class="sttext"><small>${esc(st.ud)}</small><b>${esc(st.title)}</b><em>${stage ? RING[stage - 1] : 'Pendent de començar'}</em></span>
          <span class="stlv">${LEVELS.map(n => `<i class="${levelDone(st.id, n) ? 'ok' : ''}" title="${LEVEL_NAMES[n - 1]}"></i>`).join('')}</span>
        </button>`; }).join('')}
      </div>
      <aside class="queue" aria-label="Cua d’incidents">
        <h2>${ic('siren')} Cua d’incidents</h2>
        <ol>${INCIDENTS.map(x => { const open = incidentOpen(x.id), d = incidentDone(x.id); return `
          <li><button class="inc ${open ? 'open' : 'locked'} ${d ? 'done' : ''}" data-inc="${x.id}" ${open ? '' : 'aria-disabled="true"'}>
            <span class="incno code">${x.no}</span>
            <span class="inctext"><b>${esc(x.title)}</b><small>${esc(x.place)}</small>
            ${open ? `<em>${d ? `Resolt · ${Math.round((s.incidents[x.id].acc || 0) * 100)} %` : 'Obert · pendent'}</em>` : `<em>${ic('lock')} Falten: ${x.unlock.filter(u => !stationDone(u)).map(u => 'E' + STATION[u].n).join(', ')}</em>`}</span>
            <span class="prio ${x.prio === 'Alta' ? 'hi' : ''}">${x.prio}</span>
          </button></li>`; }).join('')}</ol>
        <button class="btn ${allIncidentsDone() ? '' : 'ghost'} wide" id="toreport">${ic('pdf')} ${allIncidentsDone() ? 'Informe final i lliurament' : 'Informe provisional'}</button>
      </aside>
    </div>
  </section>`;
  $$('[data-st]').forEach(b => b.onclick = () => go({ screen: 'station', st: b.dataset.st }));
  $$('[data-inc]').forEach(b => b.onclick = () => {
    const x = INC[b.dataset.inc];
    if (incidentOpen(x.id)) go({ screen: 'incident', id: x.id });
    else toast(`${ic('lock')} ${x.no} s’obre quan completis ${x.unlock.map(u => `E${STATION[u].n} · ${STATION[u].title}`).join(' i ')}.`);
  });
  $('#toreport').onclick = () => go({ screen: 'report' });
  // llums que s'encenen en obrir (una sola seqüència)
  if (!audio.reduced()) $$('.station .seg.on').forEach((c, i) => c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: 40 * i, fill: 'backwards' }));
  // avís d'incident desbloquejat
  const newly = INCIDENTS.filter(x => incidentOpen(x.id) && !s.seen['unlock_' + x.id]);
  if (newly.length) {
    newly.forEach(x => s.seen['unlock_' + x.id] = true); save();
    audio.sound.play('alert');
    newly.forEach(x => { const el = $(`[data-inc="${x.id}"]`); el?.classList.add('flash'); });
    toast(`${ic('siren')} Nou incident a la cua: ${newly.map(x => `${x.no} · ${esc(x.title)}`).join(', ')}`, 'alert');
  }
}

/* ================================================================ Lloc de treball: fitxes i reptes */
function stationScreen(stId) {
  const st = STATION[stId]; document.body.dataset.screen = 'station';
  s.cards[stId] ||= st.cards.map(() => false);
  let k = Math.max(0, s.cards[stId].findIndex(x => !x)); if (cardsDone(stId)) k = 0;
  app.innerHTML = `
  <section class="stationview" style="--st:${st.color}">
    <div class="levelbar">
      <button class="btn ghost small" id="tomap">${ic('back')} Sala</button>
      <div class="lvtitle"><small>${esc(st.ud)} · ${esc(st.src)}</small><h1>E${st.n} · ${esc(st.title)}</h1></div>
      ${ringSVG(st, 54)}
    </div>
    <p class="lead">${esc(st.lead)}</p>
    <div class="cardsdeck">
      <div class="cardside"><nav class="cardtabs" aria-label="Fitxes de teoria">${st.cards.map((c, i) => `<button data-card="${i}" style="--cc:${cc(i)}" class="${s.cards[stId][i] ? 'read' : ''}"><span class="tabn">${s.cards[stId][i] ? ic('check') : i + 1}</span><em>${esc(c.title)}</em></button>`).join('')}</nav>
      <p class="cardprog muted small"><b>${s.cards[stId].filter(Boolean).length}</b> de ${st.cards.length} fitxes enteses</p></div>
      <div id="card"></div>
    </div>
    <h2 class="sub">Reptes</h2>
    <ol class="levels">${LEVELS.map(n => { const r = levelRec(stId, n), open = levelOpen(stId, n); return `
      <li><button class="levelbtn ${r?.done ? 'done' : ''}" data-lv="${n}" ${open ? '' : 'aria-disabled="true"'}>
        <span class="lvn">${n}</span><span><b>${LEVEL_NAMES[n - 1]}</b><small>${esc(st.goals[n])}</small></span>
        <span class="lvres">${r ? `${stars(r.stars)}<small>${Math.round(r.acc * 100)} %</small>` : open ? `<em>Obert</em>` : ic('lock')}</span>
      </button></li>`; }).join('')}</ol>
  </section>`;
  $('#tomap').onclick = () => go({ screen: 'map' });
  const showCard = i => {
    k = i; const c = st.cards[i];
    $$('.cardtabs button').forEach((b, j) => b.setAttribute('aria-current', j === i ? 'true' : 'false'));
    $('#card').innerHTML = `
      <article class="theory" style="--cc:${cc(i)}">
        <div class="thimg">${figure(c.img)}${c.video ? `<button class="btn ghost small" data-video>${ic('play')} Vídeo: flux d’un incident al CCE</button>` : ''}</div>
        <div class="thbody">
          <p class="muted small">Fitxa ${i + 1} de ${st.cards.length} · ${esc(c.src)}</p>
          <h2>${esc(c.title)}</h2>
          <ul class="points">${c.points.map(p => `<li>${rich(p)}</li>`).join('')}</ul>
          ${c.tip ? `<aside class="tip ${c.tip[0]}"><b>${{ consell: 'Consell d’operador', analogia: 'Analogia', compte: 'Compte!', pregunta: 'Pensa-hi' }[c.tip[0]]}</b><p>${rich(c.tip[1])}</p></aside>` : ''}
          <div class="row end">
            ${i > 0 ? `<button class="btn ghost" data-prev>${ic('back')} Anterior</button>` : ''}
            <button class="btn accent" data-ok>${s.cards[stId][i] ? 'Següent' : 'Entesa'} ${ic(i < st.cards.length - 1 ? 'arrow' : 'check')}</button>
          </div>
        </div>
      </article>`;
    $('[data-prev]', app)?.addEventListener('click', () => showCard(i - 1));
    $('[data-video]', app)?.addEventListener('click', () => videoBox(c.video));
    $('[data-ok]').onclick = () => {
      const was = cardsDone(stId); s.cards[stId][i] = true; save();
      if (!was && cardsDone(stId)) { audio.sound.play('level'); toast(`${ic('check')} Fitxes llegides: el repte 1 ja és obert.`, 'ok'); return stationScreen(stId); }
      $$('.cardtabs button')[i].classList.add('read'); $('.tabn', $$('.cardtabs button')[i]).innerHTML = ic('check');
      $('.cardprog b').textContent = s.cards[stId].filter(Boolean).length;
      if (i < st.cards.length - 1) showCard(i + 1); else document.querySelector('.levels')?.scrollIntoView({ behavior: 'smooth' });
    };
  };
  $$('[data-card]').forEach(b => b.onclick = () => showCard(+b.dataset.card));
  $$('[data-lv]').forEach(b => b.onclick = () => {
    const n = +b.dataset.lv;
    if (levelOpen(stId, n)) go({ screen: 'level', st: stId, lv: n });
    else toast(`${ic('lock')} ${!cardsDone(stId) ? 'Primer llegeix totes les fitxes i marca-les com a enteses.' : `Supera el repte ${n - 1} per obrir aquest.`}`);
  });
  showCard(k);
}
function videoBox(id) {
  const d = dialog('Vídeo', `<video controls autoplay playsinline class="tutorial" src="./assets/video/${id}.mp4"><track kind="captions" srclang="ca" src="./assets/video/${id}.vtt" default></video>`, { wide: true });
  $('video', d.el).onerror = () => { d.close(); toast('Aquest vídeo no està disponible.'); };
}

/* ================================================================ Context comú de puntuació (nivells i incidents) */
function makeCtx(run, onHintText) {
  let hintFn = null, autoFn = null, hintN = 0, metaNow = null;
  const tally = (meta, kind) => {
    run.tally[kind] = (run.tally[kind] || 0) + 1;
    if (meta?.ca) (s.ca[meta.ca] ||= {})[kind] = (s.ca[meta.ca][kind] || 0) + 1;
    const ck = conceptKey(run.st, meta?.c); if (ck) (s.concepts[ck] ||= {})[kind] = (s.concepts[ck][kind] || 0) + 1;
  };
  const ctx = {
    active: false,
    item(meta) { metaNow = meta; hintN = 0; ctx.active = true; },
    idle() { ctx.active = false; },
    hit(meta, el) {
      const r = applyScore(s, 'hit'); tally(meta, 'ok'); save(); header();
      burst(el, r.bonus ? '+25' : '+10'); audio.sound.play(r.bonus ? 'bonus' : 'hit');
      if (r.bonus) toast(`${ic('bolt')} Ratxa de 3 encerts: +15`, 'ok');
    },
    miss(meta, el) { applyScore(s, 'miss'); tally(meta, 'err'); save(); header(); burst(el, '−3', true); audio.sound.play('miss'); },
    setHint(fn) { hintFn = fn; },
    setAuto(fn) { autoFn = fn; },
    done() {},
    /** Pista: 1a = recordatori de la fitxa; després, la del motor. */
    hint() {
      if (!ctx.active) return onHintText('Ara no hi ha cap pregunta oberta.', false);
      const card = hintN === 0 ? cardOf(conceptKey(run.st, metaNow?.c)) : null;
      let text = null;
      if (card) text = `<b>Recorda la fitxa «${esc(card.card.title)}»:</b> ${rich(card.card.points[0])}`;
      else text = hintFn?.() ?? null;
      if (!text) { hintN++; return onHintText('No queden més pistes per a aquesta pregunta.', false); }
      hintN++; applyScore(s, 'hint'); tally(metaNow, 'hints'); save(); header(); audio.sound.play('hint');
      onHintText(text, true);
    },
    chargeLookup() { applyScore(s, 'hint'); tally(metaNow, 'hints'); s.codeLookups++; save(); header(); },
    auto() { autoFn?.(); },
  };
  return ctx;
}
let liveCtx = null;

/* ================================================================ Nivell */
function levelScreen(stId, lv) {
  const st = STATION[stId]; document.body.dataset.screen = 'level';
  const tasks = st.levels[lv];
  const run = { st: stId, tally: { ok: 0, err: 0, hints: 0 }, start: Date.now() };
  app.innerHTML = `
  <section class="level" style="--st:${st.color}">
    <div class="levelbar">
      <button class="btn ghost small" id="back">${ic('back')} E${st.n}</button>
      <div class="lvtitle"><small>E${st.n} · ${esc(st.title)}</small><h1>Repte ${lv} · ${LEVEL_NAMES[lv - 1]}</h1></div>
      <div class="lvtools">
        <button class="btn small hint" id="hint">${ic('bulb')} Pista <small>−5</small></button>
        <button class="btn ghost small" id="cards">${ic('book')} Fitxes</button>
      </div>
    </div>
    <p class="objective"><b>Objectiu:</b> ${esc(st.goals[lv])}</p>
    <div class="hintbox" id="hintbox" hidden aria-live="polite"></div>
    <div class="taskhost" id="task"></div>
    <ol class="taskdots" aria-hidden="true">${tasks.map((_, n) => `<li data-n="${n}"></li>`).join('')}</ol>
  </section>`;
  const hb = $('#hintbox');
  const ctx = liveCtx = makeCtx(run, (html, ok) => { hb.hidden = false; hb.className = `hintbox ${ok ? '' : 'muted'}`; hb.innerHTML = `${ic('bulb')}<div>${html}</div>`; });
  $('#back').onclick = () => go({ screen: 'station', st: stId });
  $('#hint').onclick = () => ctx.hint();
  $('#cards').onclick = () => cardsPeek(st);
  let k = 0, stop = () => {};
  cleanup = () => { stop(); liveCtx = null; };
  const next = () => {
    stop(); $$('.taskdots li').forEach((d, n) => { d.classList.toggle('past', n < k); d.classList.toggle('now', n === k); });
    if (k >= tasks.length) return finish();
    hb.hidden = true;
    const host = $('#task'); host.innerHTML = '';
    const r = ENGINES[tasks[k].type](host, tasks[k], Object.assign(ctx, { done: () => { k++; next(); } }));
    stop = typeof r === 'function' ? r : () => {};
    if (!audio.reduced()) host.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.22,1,.36,1)' });
  };
  const finish = () => {
    ctx.idle();
    const acc = accuracy(run.tally) ?? 1, ok = passed(acc), st3 = starsFor(acc), key = lvKey(stId, lv), prev = s.levels[key];
    const better = !prev || acc >= (prev.acc ?? 0);
    s.levels[key] = { done: ok || !!prev?.done, acc: better ? acc : prev.acc, stars: better ? st3 : prev.stars, tally: addTally(prev?.tally, run.tally), ms: (prev?.ms || 0) + Date.now() - run.start, tries: (prev?.tries || 0) + 1 };
    save(); header(); audio.sound.play(ok ? 'level' : 'miss');
    const nextLv = lv < 3 && ok, stDone = stationDone(stId);
    $('#task').innerHTML = `
      <article class="result ${ok ? 'ok' : 'ko'}">
        <h2>${ok ? 'Repte superat' : 'Encara no'}</h2>
        ${stars(st3)}
        <p class="big code">${Math.round(acc * 100)} %</p>
        <p class="muted">${run.tally.ok} encerts · ${run.tally.err} errors · ${run.tally.hints} pistes${ok ? '' : ' · Cal un 60 % per superar-lo. Repassa les fitxes i torna-hi: els ítems es remenen.'}</p>
        ${stDone && lv === 3 ? `<p class="badge">${ic('check')} Lloc de treball E${st.n} completat${stationAcc(stId) >= 0.75 ? ' · estat «Transferit»' : ''}</p>` : ''}
        <div class="row center">
          <button class="btn ghost" id="again">${ic('rotate')} Repeteix</button>
          ${nextLv ? `<button class="btn" id="nextlv">Repte ${lv + 1} ${ic('arrow')}</button>` : `<button class="btn" id="tomap2">${ic('grid')} Torna a la sala</button>`}
        </div>
      </article>`;
    $('#again').onclick = () => levelScreen(stId, lv);
    $('#nextlv')?.addEventListener('click', () => go({ screen: 'level', st: stId, lv: lv + 1 }));
    $('#tomap2')?.addEventListener('click', () => go({ screen: 'map' }));
  };
  next();
}
function cardsPeek(st) {
  dialog(`Fitxes · E${st.n} ${esc(st.title)}`, st.cards.map(c => `<section class="peek"><h3>${esc(c.title)}</h3><ul>${c.points.map(p => `<li>${rich(p)}</li>`).join('')}</ul></section>`).join(''), { wide: true });
}

/* ================================================================ Incident */
function incidentScreen(id) {
  const x = INC[id]; document.body.dataset.screen = 'incident';
  const run = { st: 'e1', tally: { ok: 0, err: 0, hints: 0 }, start: Date.now(), log: [] };
  app.innerHTML = `
  <section class="incident">
    <div class="levelbar">
      <button class="btn ghost small" id="back">${ic('back')} Sala</button>
      <div class="lvtitle"><small>Cua d’incidents · ${esc(x.src)}</small><h1>${x.no} · ${esc(x.title)}</h1></div>
      <div class="lvtools"><button class="btn small hint" id="hint">${ic('bulb')} Pista <small>−5</small></button></div>
    </div>
    <div class="cad">
      <div class="cadfields">
        <div><span>Incident</span><b class="code">${x.no}</b></div><div><span>Hora</span><b class="code">${x.time}</b></div>
        <div><span>Lloc</span><b>${esc(x.place)}</b></div><div><span>Prioritat inicial</span><b class="prio ${x.prio === 'Alta' ? 'hi' : ''}">${x.prio}</b></div>
      </div>
      <div class="cadmedia">
        ${figure(x.img, 'cadimg')}
        <div class="cadcall">
          <p class="muted small">${ic(x.call.radio ? 'radio' : 'phone')} ${esc(x.call.who)}</p>
          <div class="row"><button class="btn" id="play">${ic('play')} ${x.call.radio ? 'Escolta la ràdio' : 'Escolta la trucada'}</button>
          <button class="btn ghost small" id="vid">${ic('film')} Vídeo</button></div>
          <blockquote class="transcript">${rich(x.call.transcript)}</blockquote>
        </div>
      </div>
    </div>
    <div class="hintbox" id="hintbox" hidden aria-live="polite"></div>
    <div class="taskhost" id="task"></div>
  </section>`;
  const hb = $('#hintbox');
  const ctx = liveCtx = makeCtx(run, (html, ok) => { hb.hidden = false; hb.className = `hintbox ${ok ? '' : 'muted'}`; hb.innerHTML = `${ic('bulb')}<div>${html}</div>`; });
  const origItem = ctx.item, origHit = ctx.hit, origMiss = ctx.miss;
  ctx.item = meta => { origItem(meta); hb.hidden = true; run.st = (meta?.c || 'e1:').split(':')[0]; };
  ctx.hit = (m, el) => { run.log.push({ c: m?.c, ok: true }); origHit(m, el); };
  ctx.miss = (m, el) => { run.log.push({ c: m?.c, ok: false }); origMiss(m, el); };
  $('#back').onclick = () => go({ screen: 'map' });
  $('#hint').onclick = () => ctx.hint();
  $('#play').onclick = () => audio.play(x.call.audio, { fx: x.call.radio ? 'radio' : 'phone', text: x.call.transcript }).catch(() => toast('No s’ha pogut reproduir l’àudio: llegeix la transcripció.'));
  $('#vid').onclick = () => videoBox(x.video);
  const stop = runSequence($('#task'), x.steps, ctx, () => {
    ctx.idle();
    const acc = accuracy(run.tally) ?? 1, prev = s.incidents[id];
    const best = !prev || acc >= (prev.acc ?? 0);
    s.incidents[id] = { done: true, acc: best ? acc : prev.acc, tally: addTally(prev?.tally, run.tally), log: best ? run.log : prev.log, ms: (prev?.ms || 0) + Date.now() - run.start, tries: (prev?.tries || 0) + 1 };
    if (allIncidentsDone() && !s.end) s.end = Date.now();
    save(); header(); audio.sound.play('level');
    $('#task').innerHTML = `
      <article class="result ok">
        <h2>Incident tancat</h2>
        <p class="big code">${Math.round(acc * 100)} %</p>
        <p class="muted">${run.tally.ok} encerts · ${run.tally.err} errors · ${run.tally.hints} pistes</p>
        <div class="row center"><button class="btn ghost" id="again">${ic('rotate')} Torna-hi</button><button class="btn" id="tomap2">${ic('grid')} Torna a la sala</button></div>
      </article>`;
    $('#again').onclick = () => incidentScreen(id);
    $('#tomap2').onclick = () => go({ screen: allIncidentsDone() && !s.seen.reportHint ? 'report' : 'map' });
  });
  cleanup = () => { stop(); liveCtx = null; };
}

/* ================================================================ Fitxa de codis */
function codeDrawer() {
  const open = async () => {
    if (liveCtx?.active) {
      const ok = await confirmBox('Consultar els codis', 'Tens una pregunta oberta. Consultar la fitxa de codis ara compta com una pista (−5 punts).', 'Consulta (−5)', 'Ara no');
      if (!ok) return; liveCtx.chargeLookup();
    }
    const tabs = [['c3', 'Codi 3'], ['ic', 'INTERCO'], ['ph', 'Frases'], ['q', 'Codi Q'], ['10', 'Codi 10'], ['rs', 'Codi RS']];
    const d = dialog(`${ic('radio')} Fitxa de codis`, `
      <div class="codes">
        <div class="ctabs" role="tablist">${tabs.map(([k, l], i) => `<button role="tab" data-t="${k}" aria-selected="${i === 0}">${l}</button>`).join('')}</div>
        <input type="search" class="csearch" placeholder="Cerca un codi o una paraula" aria-label="Cerca">
        <div class="cbody"></div>
      </div>`, { cls: 'drawer' });
    const body = $('.cbody', d.el), q = $('.csearch', d.el); let tab = 'c3';
    const say = t => { try { const u = new SpeechSynthesisUtterance(t); u.lang = 'en-GB'; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch { /* */ } };
    const draw = () => {
      const f = q.value.trim().toLowerCase(), m = t => !f || t.toLowerCase().includes(f);
      if (tab === 'c3') body.innerHTML = Object.entries(FAMILIES).map(([k, F]) => {
        const rows = CODES.filter(c => c.fam === k && m(c.code + ' ' + c.text));
        return rows.length ? `<h3>${esc(F.name)} <small>${esc(F.hint)}</small></h3><table>${rows.map(c => `<tr class="${c.prio ? 'prio' : ''}"><td class="code">${esc(c.code)}</td><td>${esc(c.text)}${c.prio ? ' <b class="ptag">prioritari</b>' : ''}</td></tr>`).join('')}</table>` : '';
      }).join('') || '<p class="muted">Cap codi coincideix.</p>';
      if (tab === 'ic') body.innerHTML = `<p class="muted small">INTERCO = alfabet ICAO en anglès. Toca per escoltar-lo.</p><div class="icgrid">${INTERCO.filter(x => m(x.l + ' ' + x.w)).map(x => `<button data-say="${x.w}"><b>${x.l}</b><span>${x.w}</span><small>${ICAO_ES[x.l]}</small></button>`).join('')}</div>`;
      if (tab === 'ph') body.innerHTML = `<table>${PHRASES.filter(p => m(p.join(' '))).map(([a, b]) => `<tr><td class="code">${a}</td><td>${esc(b)}</td></tr>`).join('')}</table>`;
      if (tab === 'q') body.innerHTML = `<table><tr><th>Codi</th><th>Pregunta</th><th>Resposta</th></tr>${QCODE.filter(p => m(p.join(' '))).map(([a, b, c]) => `<tr><td class="code">${a}</td><td>${esc(b)}</td><td>${esc(c)}</td></tr>`).join('')}</table>`;
      if (tab === '10') body.innerHTML = `<table>${TENCODE.filter(p => m(p.join(' '))).map(([a, b]) => `<tr><td class="code">${a}</td><td>${esc(b)}</td></tr>`).join('')}</table>`;
      if (tab === 'rs') body.innerHTML = `<div class="rstab"><table><tr><th colspan="2">R · Claredat</th></tr>${RS.R.map((t, i) => `<tr><td class="code">R${i + 1}</td><td>${esc(t)}</td></tr>`).join('')}</table><table><tr><th colspan="2">S · Intensitat</th></tr>${RS.S.map((t, i) => `<tr><td class="code">S${i + 1}</td><td>${esc(t)}</td></tr>`).join('')}</table></div><p class="muted small">«R5 S5»: t’entenc perfectament i el senyal és fort.</p>`;
    };
    $$('[data-t]', d.el).forEach(b => b.onclick = () => { tab = b.dataset.t; $$('[data-t]', d.el).forEach(x => x.setAttribute('aria-selected', x === b)); draw(); });
    q.oninput = draw; body.onclick = e => { const b = e.target.closest('[data-say]'); if (b) say(b.dataset.say); };
    draw();
  };
  open();
}

/* ================================================================ Resultats, informe i lliurament */
function weakConcepts(n = 5) {
  return Object.entries(s.concepts).map(([k, t]) => ({ k, t, acc: accuracy(t), card: cardOf(k) })).filter(x => x.card && (x.t.err || x.t.hints))
    .sort((a, b) => (a.acc ?? 1) - (b.acc ?? 1) || (b.t.err - a.t.err)).slice(0, n);
}
function reportScreen() {
  document.body.dataset.screen = 'report'; s.seen.reportHint = true; save();
  const g = currentGrade(), final = allIncidentsDone() && STATIONS.every(x => stationDone(x.id));
  const code = verifyCode(s.email, s.points, g.final);
  app.innerHTML = `
  <section class="report">
    <div class="levelbar"><button class="btn ghost small" id="back">${ic('back')} Sala</button><div class="lvtitle"><small>${final ? 'Informe final' : 'Informe provisional'}</small><h1>Resultats del torn</h1></div></div>
    <div class="repgrid">
      <div class="gradebox"><span>Nota</span><b class="code">${g.final.toFixed(1)}</b><em>${g.level}</em><small>Llocs ${g.stations.toFixed(1)} · Incidents ${g.incidents.toFixed(1)}</small></div>
      <div class="repstats"><div><b class="code">${s.points}</b><span>punts</span></div><div><b class="code">${s.correct}</b><span>encerts</span></div><div><b class="code">${s.errors}</b><span>errors</span></div><div><b class="code">${s.hints}</b><span>pistes</span></div><div><b class="code">${formatTime(s.active)}</b><span>temps actiu</span></div></div>
    </div>
    <h2 class="sub">Llocs de treball</h2>
    <table class="reptable"><tr><th>Lloc</th>${LEVEL_NAMES.map(n => `<th>${n}</th>`).join('')}<th>Estat</th></tr>
      ${STATIONS.map(x => `<tr><td><b>E${x.n}</b> ${esc(x.title)}</td>${LEVELS.map(n => { const r = levelRec(x.id, n); return `<td>${r ? `${stars(r.stars)} <span class="code">${Math.round(r.acc * 100)} %</span>` : '—'}</td>`; }).join('')}<td>${ringStage(x.id) ? RING[ringStage(x.id) - 1] : 'Pendent'}</td></tr>`).join('')}</table>
    <h2 class="sub">Incidents</h2>
    <table class="reptable"><tr><th>Incident</th><th>Resultat</th><th>Intents</th></tr>${INCIDENTS.map(x => { const r = s.incidents[x.id]; return `<tr><td><b>${x.no}</b> ${esc(x.title)}</td><td>${r ? `<span class="code">${Math.round(r.acc * 100)} %</span>` : '—'}</td><td>${r?.tries || 0}</td></tr>`; }).join('')}</table>
    <h2 class="sub">Domini per criteri d’avaluació</h2>
    <ul class="calist">${Object.entries(CA).map(([k, t]) => { const a = accuracy(s.ca[k]), m = mastery(a); return `<li class="${m}"><span class="code">${k}</span><span>${esc(t)}</span><b>${a == null ? 'sense dades' : `${Math.round(a * 100)} % · ${{ done: 'assolit', mid: 'en procés', no: 'no assolit' }[m]}`}</b></li>`; }).join('')}</ul>
    <h2 class="sub">Què has de repassar</h2>
    ${weakConcepts().length ? `<ol class="weak">${weakConcepts().map(w => `<li><b>${esc(w.card.card.title)}</b> <span class="muted">E${w.card.st.n} · ${esc(w.card.card.src)}</span> <span class="code">${Math.round((w.acc ?? 0) * 100)} %</span></li>`).join('')}</ol>` : '<p class="muted">Encara no hi ha errors registrats.</p>'}
    <div class="deliver">
      <h2>${ic('send')} Lliurament a Classroom</h2>
      <ol class="delsteps">
        <li><button class="btn" id="pdf">${ic('pdf')} Descarrega l’informe en PDF</button></li>
        <li><a class="btn ghost" href="${CLASSROOM}" target="_blank" rel="noopener">${ic('external')} Obre Google Classroom</a></li>
        <li>Adjunta el PDF a la tasca del Torn 112 i prem <b>Lliura</b>.</li>
      </ol>
      <p class="muted small">Codi de verificació: <b class="code">${code}</b>${final ? '' : ' · Encara tens llocs o incidents pendents: l’informe sortirà com a provisional.'}</p>
    </div>
  </section>`;
  $('#back').onclick = () => go({ screen: 'map' });
  $('#pdf').onclick = async () => {
    $('#pdf').disabled = true;
    try { await buildReport({ s, g, final, code, weak: weakConcepts(), STATIONS, INCIDENTS, CA, levelRec, stationDone, ringStage, RING, LEVEL_NAMES }); toast(`${ic('check')} Informe descarregat. Ara adjunta’l a Classroom.`, 'ok'); }
    catch (e) { console.error(e); toast('No s’ha pogut generar el PDF. Torna-ho a provar.', 'alert'); }
    $('#pdf').disabled = false;
  };
}

/* ================================================================ Arrencada */
addEventListener('visibilitychange', () => { if (document.hidden) save(); else lastTick = Date.now(); });
if (TEST) window.__torn = { auto: () => liveCtx?.auto(), state: () => s, go, unlockAll() { STATIONS.forEach(x => { s.cards[x.id] = x.cards.map(() => true); }); save(); render(); } };
(async () => {
  await loadManifest();
  voice.detect().catch(() => {});
  render();
})();
