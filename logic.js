// Lògica pura (sense DOM): puntuació, encert, nota, correcció tolerant, sumes de control i nombres dits en català.
// La fan servir app.js, voice.js i tests/check.mjs. Puntuació idèntica a la família Quest (anatomofisiologia02/04).
import { PASS, WEIGHTS } from './config.js';

export const SCORE = { hit: 10, miss: -3, hint: -5, streakEvery: 3, streakBonus: 15 };

export const normalize = t => String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/l·l|l\.l/g, 'll').replace(/[^a-z0-9]+/g, ' ').trim();

export function lev(a, b) {
  const m = a.length, n = b.length; let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) { const cur = [i]; for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; }
  return prev[n];
}

export function shuffle(list, rnd = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** Aplica una acció. s = {points, streak, correct, errors, hints}. Retorna {gained, bonus}. */
export function applyScore(s, kind) {
  let gained = SCORE[kind];
  if (kind === 'hit') { s.correct++; s.streak++; if (s.streak % SCORE.streakEvery === 0) gained += SCORE.streakBonus; }
  else { s.streak = 0; if (kind === 'hint') s.hints++; else s.errors++; }
  s.points = Math.max(0, s.points + gained);
  return { gained, bonus: kind === 'hit' && gained > SCORE.hit };
}

export const accuracy = ({ ok = 0, err = 0, hints = 0 } = {}) => { const d = ok + err + 0.5 * hints; return d ? ok / d : null; };
export const passed = acc => acc != null && acc >= PASS;
export const starsFor = acc => acc == null ? 0 : acc >= 0.9 ? 3 : acc >= 0.75 ? 2 : acc >= PASS ? 1 : 0;
export const addTally = (a = {}, b = {}) => ({ ok: (a.ok || 0) + (b.ok || 0), err: (a.err || 0) + (b.err || 0), hints: (a.hints || 0) + (b.hints || 0) });
export const mastery = acc => acc == null ? 'none' : acc >= 0.75 ? 'done' : acc >= 0.5 ? 'mid' : 'no';
const round1 = x => Math.round(x * 10) / 10;
export const toGrade = acc => round1(1 + 9 * Math.min(1, Math.max(0, acc ?? 0)));
const mean = xs => xs.length ? xs.reduce((a, b) => a + (b ?? 0), 0) / xs.length : 0;

/** Nota 1–10 = 1 + 9 × (0,7 × mitjana d'estacions + 0,3 × mitjana d'incidents). */
export function grade(stationAccs, incidentAccs, w = WEIGHTS) {
  const st = mean(stationAccs), inc = mean(incidentAccs);
  const final = toGrade(w.stations * st + w.incidents * inc);
  return { final, stations: toGrade(st), incidents: toGrade(inc), level: final < 5 ? 'Insuficient' : final < 6 ? 'Suficient' : final < 7 ? 'Bé' : final < 9 ? 'Notable' : 'Excel·lent' };
}

export function formatTime(ms) {
  const s = Math.max(0, Math.round(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
  return h ? `${h} h ${String(m).padStart(2, '0')} min` : `${m} min ${String(s % 60).padStart(2, '0')} s`;
}

/* ---------- Sumes de control (desat i verificació de l'informe) ---------- */
export function fnv1a(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h >>> 0;
}
const SALT = 'torn112·TES1AA·MP0060';
export const stateSum = state => fnv1a(SALT + JSON.stringify(state)).toString(36);
/** Codi de verificació de l'informe: correu + punts + nota (el professor el pot recalcular). */
export const verifyCode = (email, points, gradeValue) => {
  const h = fnv1a(`${SALT}|${String(email).toLowerCase()}|${points}|${Number(gradeValue).toFixed(1)}`).toString(36).toUpperCase().padStart(7, '0');
  return `T112-${h.slice(0, 4)}-${h.slice(4, 8)}`;
};

/* ---------- Nombres dits en català → codis (adaptat de Codi 3) ----------
   «tres punt vint-i-tres» → 3.23 · «tres punt zero u» → 3.01 · «tres punt u sierra» → 3.1 S · «set-cents vint-i-set» → 727 */
const NUM = { zero: 0, u: 1, un: 1, una: 1, dos: 2, dues: 2, tres: 3, quatre: 4, cinc: 5, sis: 6, set: 7, vuit: 8, nou: 9, deu: 10, onze: 11, dotze: 12, tretze: 13, catorze: 14, quinze: 15, setze: 16,
  disset: 17, divuit: 18, dinou: 19, vint: 20, trenta: 30, quaranta: 40, cinquanta: 50, seixanta: 60, setanta: 70, vuitanta: 80, noranta: 90 };
export function sayTokens(text) {
  const raw = String(text).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/(\d)[.,](\d)/g, '$1 punt $2').replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean);
  const out = []; let cur = null, kind = '';
  const flush = () => { if (cur !== null) out.push(String(cur)); cur = null; kind = ''; };
  for (const t of raw) {
    if (/^\d+$/.test(t)) { flush(); out.push(t); continue; }
    if (t === 'cent') { flush(); cur = 100; kind = 'H'; continue; }
    if (t === 'cents' && kind === 'U' && cur >= 2 && cur <= 9) { cur *= 100; kind = 'H'; continue; }
    if (t === 'i' && kind === 'T') continue;
    if (t in NUM) {
      const v = NUM[t];
      if (v >= 20) { if (kind === 'H') cur += v; else { flush(); cur = v; } kind = 'T'; }
      else if (kind === 'T' && v < 10 && cur % 10 === 0) { cur += v; kind = 'X'; }
      else if (kind === 'H') { cur += v; kind = 'X'; }
      else { flush(); cur = v; kind = 'U'; }
      continue;
    }
    flush(); out.push(t);
  }
  flush();
  const j = [];
  for (let i = 0; i < out.length; i++) {
    const dot = out[i + 1] === 'punt' || out[i + 1] === 'coma';
    if (/^\d+$/.test(out[i]) && dot && out[i + 2] === '0' && /^\d$/.test(out[i + 3] || '')) { j.push(out[i] + '.0' + out[i + 3]); i += 3; }
    else if (/^\d+$/.test(out[i]) && dot && /^\d+$/.test(out[i + 2] || '')) { j.push(out[i] + '.' + out[i + 2]); i += 2; }
    else j.push(out[i]);
  }
  return j;
}
const SUFFIX = { s: 'S', sierra: 'S', serra: 'S', m: 'M', mike: 'M', maik: 'M', o: 'O', oscar: 'O', e: 'E', echo: 'E', eko: 'E', eco: 'E', f: 'F', foxtrot: 'F', me: 'ME', mossos: 'ME' };
/** Retorna els codis que apareixen en un text dit o escrit ('3.23', '3.1 S', '3.7 ME', '3.1 MC'…). */
export function codesIn(text, known) {
  const tk = sayTokens(text), found = [];
  for (let i = 0; i < tk.length; i++) {
    if (!/^3\.\d+$/.test(tk[i])) continue;
    let code = tk[i];
    const a = tk[i + 1], b = tk[i + 2];
    const s1 = SUFFIX[a], s2 = SUFFIX[b];
    if (s1 === 'M' && (b === 'c' || b === 'charlie' || b === 'ce')) code += ' MC';
    else if (s1 === 'M' && s2 === 'E') code += ' ME';
    else if (s1 && known?.includes(`${code} ${s1}`)) code += ` ${s1}`;
    else if (a === 'gu' || (a === 'guardia' && b === 'urbana')) code += ' GU/PL';
    found.push(code);
  }
  return found;
}
