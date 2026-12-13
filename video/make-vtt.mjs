// Genera els subtítols WebVTT del briefing a partir de les escenes de Briefing.tsx (mateix text que la narració).
import { readFileSync, writeFileSync } from 'node:fs';
const src = readFileSync(new URL('./remotion/src/Briefing.tsx', import.meta.url), 'utf8');
const scenes = [...src.matchAll(/\{ id: "(\w+)", sec: ([\d.]+), say: "([^"]+)" \}/g)].map(m => ({ sec: +m[2], say: m[3] }));
const T = 12 / 25; let t = 0; const ts = s => { const m = Math.floor(s / 60), x = (s % 60).toFixed(3).padStart(6, '0'); return `00:${String(m).padStart(2, '0')}:${x}`; };
let vtt = 'WEBVTT\n\n';
scenes.forEach((s, i) => { const a = t, b = t + s.sec - (i < scenes.length - 1 ? T : 0); vtt += `${i + 1}\n${ts(a)} --> ${ts(b)}\n${s.say}\n\n`; t = b; });
writeFileSync(new URL('../assets/video/briefing.vtt', import.meta.url), vtt);
const { INCIDENTS } = await import('../data/incidents.js');
const DUR = { inc1: 24, inc2: 18, inc3: 12, inc4: 24 };
for (const x of INCIDENTS) {
  // la trucada es reparteix en frases al llarg del vídeo
  const parts = x.call.transcript.match(/[^.!?…]+[.!?…]+/g) || [x.call.transcript];
  const total = parts.reduce((a, p) => a + p.length, 0); let t0 = 0.3, out = 'WEBVTT\n\n';
  parts.forEach((p, i) => { const d = (DUR[x.id] - 0.6) * p.length / total; out += `${i + 1}\n${ts(t0)} --> ${ts(t0 + d)}\n${p.trim()}\n\n`; t0 += d; });
  writeFileSync(new URL(`../assets/video/${x.id}.vtt`, import.meta.url), out);
}
console.log('VTT fets');
