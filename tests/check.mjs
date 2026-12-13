// Comprovacions de contingut i lògica. Ús: node tests/check.mjs
import { existsSync, readFileSync } from 'node:fs';
import { STATIONS, LEVELS } from '../data/stations.js';
import { INCIDENTS } from '../data/incidents.js';
import { CODE, CODES } from '../data/codes.js';
import { CA } from '../data/ca.js';
import { grade, accuracy, applyScore, codesIn, stateSum, verifyCode, sayTokens } from '../logic.js';

let fails = 0;
const ok = (cond, msg) => { if (!cond) { fails++; console.log('✗', msg); } };
const manifest = JSON.parse(readFileSync('assets/img/manifest.json', 'utf8'));
const img = (id, where) => { ok(existsSync(`assets/img/${id}.webp`), `${where}: falta la imatge ${id}`); ok(manifest[id]?.alt, `${where}: la imatge ${id} no té alt`); };
const aud = (id, where) => ok(existsSync(`assets/audio/${id}.mp3`), `${where}: falta l'àudio ${id}`);
const cardIds = new Set(STATIONS.flatMap(s => s.cards.map(c => `${s.id}:${c.id}`)));
const known = CODES.map(c => c.code);
const ENG = new Set(['mcq', 'tf', 'classify', 'match', 'order', 'call', 'regions', 'wavelab', 'duplex', 'radiocheck', 'spell', 'sig', 'saycode', 'decode', 'news']);

function checkTask(t, where, st) {
  ok(ENG.has(t.type), `${where}: motor desconegut ${t.type}`);
  const metaOk = (m, w) => {
    const ca = m.ca || t.ca, c = m.c || t.c;
    if (t.type === 'news' || t.type === 'call') return;
    ok(ca && CA[ca], `${w}: criteri d'avaluació invàlid (${ca})`);
    ok(c && cardIds.has(c.includes(':') ? c : `${st}:${c}`), `${w}: concepte sense fitxa (${c})`);
  };
  if (t.type === 'mcq') t.items.forEach((it, i) => { ok(it.a?.length >= 3 && it.why, `${where} mcq ${i}: opcions o explicació`); ok(new Set(it.a).size === it.a.length, `${where} mcq ${i}: opcions repetides`); metaOk(it, `${where} mcq ${i}`); if (it.img) img(it.img, where); });
  else if (t.type === 'tf') t.items.forEach((it, i) => { ok(typeof it.v === 'boolean' && it.why, `${where} tf ${i}`); metaOk(it, `${where} tf ${i}`); });
  else if (t.type === 'classify') { const bins = new Set(t.bins.map(b => b[0])); t.items.forEach(([l, b]) => ok(bins.has(b), `${where}: «${l}» va a una categoria inexistent`)); metaOk({}, where); }
  else if (t.type === 'regions') { t.cities.forEach(([c, r]) => ok(t.regions.includes(r), `${where}: regió ${r}`)); ok(t.regions.length === 10, `${where}: han de ser 10 regions`); img(t.img, where); metaOk({}, where); }
  else if (t.type === 'call') { aud(t.audio, where); t.steps.forEach((s, i) => checkTask(s, `${where}>${i}`, st)); }
  else if (t.type === 'saycode') t.scenes.forEach(s => { ok(CODE[s.code], `${where}: codi ${s.code}`); s.opts.forEach(o => ok(CODE[o], `${where}: opció ${o}`)); img(s.img, where); metaOk({}, where); });
  else if (t.type === 'decode') t.items.forEach(d => { aud(d.audio, where); ok(codesIn(d.msg, known).length, `${where}: el missatge no té codis`); metaOk({}, where); });
  else if (t.type === 'radiocheck') t.checks.forEach(c => aud(c.audio, where));
  else if (t.type === 'news') { if (t.audio) aud(t.audio, where); }
  else metaOk({}, where);
}

for (const s of STATIONS) {
  ok(s.cards.length >= 4 && s.cards.length <= 6, `${s.id}: entre 4 i 6 fitxes`);
  s.cards.forEach(c => { img(c.img, `${s.id}/${c.id}`); ok(c.points.length >= 2 && c.src, `${s.id}/${c.id}: punts o font`); if (c.video) ok(existsSync(`assets/video/${c.video}.mp4`), `${s.id}: vídeo ${c.video}`); });
  for (const n of LEVELS) { ok(s.levels[n]?.length, `${s.id}: nivell ${n} buit`); ok(s.goals[n], `${s.id}: objectiu ${n}`); (s.levels[n] || []).forEach((t, i) => checkTask(t, `${s.id}.${n}.${i}`, s.id)); }
}
for (const x of INCIDENTS) {
  aud(x.call.audio, x.id); img(x.img, x.id); ok(existsSync(`assets/video/${x.video}.mp4`), `${x.id}: vídeo`);
  x.unlock.forEach(u => ok(STATIONS.some(s => s.id === u), `${x.id}: desbloqueig ${u}`));
  x.steps.forEach((t, i) => checkTask(t, `${x.id}.${i}`, 'e1'));
}
// cobertura dels criteris
const used = new Set(JSON.stringify([STATIONS, INCIDENTS]).match(/"ca":"[\d.]+"/g).map(x => x.slice(6, -1)));
Object.keys(CA).forEach(k => ok(used.has(k), `criteri ${k} sense cap ítem`));

// lògica
ok(grade([1, 1, 1, 1, 1, 1], [1, 1, 1, 1]).final === 10, 'joc perfecte = 10');
ok(grade([0, 0, 0, 0, 0, 0], [0, 0, 0, 0]).final === 1, 'cap encert = 1');
ok(grade([1, 1, 1, 1, 1, 1], [0, 0, 0, 0]).final === 7.3, 'només estacions = 7,3');
ok(Math.abs(accuracy({ ok: 6, err: 2, hints: 4 }) - 0.6) < 1e-9, 'encert amb pistes');
const s = { points: 0, streak: 0, correct: 0, errors: 0, hints: 0 };
applyScore(s, 'hit'); applyScore(s, 'hit'); applyScore(s, 'hit'); ok(s.points === 45, 'ratxa +15'); applyScore(s, 'miss'); applyScore(s, 'hint'); ok(s.points === 37 && s.streak === 0, 'error i pista');
const say = { 'tres punt vint-i-tres': '3.23', 'tres punt zero u': '3.01', 'tres punt trenta-cinc': '3.35', 'tres punt quaranta': '3.40', 'tres punt u sierra': '3.1 S', 'tres punt u M C': '3.1 MC', 'tres punt set M E': '3.7 ME', 'tres punt sis': '3.6', 'tres punt cinquanta-dos': '3.52', '3.18': '3.18' };
for (const [t, c] of Object.entries(say)) ok(codesIn(t, known)[0] === c, `veu «${t}» → ${c} (surt ${codesIn(t, known)[0]}, ${sayTokens(t)})`);
const st = { a: 1, b: [1, 2] }; ok(stateSum(st) === stateSum(JSON.parse(JSON.stringify(st))) && stateSum(st) !== stateSum({ a: 2, b: [1, 2] }), 'suma de control');
ok(/^T112-[0-9A-Z]{4}-[0-9A-Z]{3,4}$/.test(verifyCode('a@isvh.cat', 100, 7.25)), 'codi de verificació');

console.log(fails ? `\n${fails} problemes` : `Tot correcte: ${STATIONS.length} estacions, ${STATIONS.reduce((a, s) => a + s.cards.length, 0)} fitxes, ${INCIDENTS.length} incidents.`);
process.exit(fails ? 1 : 0);
