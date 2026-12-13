// Genera specs/001-repas-teleemergencies/content-map.md a partir de data/ (font única de veritat).
import { writeFileSync } from 'node:fs';
import { STATIONS, LEVEL_NAMES } from '../data/stations.js';
import { INCIDENTS } from '../data/incidents.js';
import { CA } from '../data/ca.js';

const strip = t => String(t).replace(/\*\*/g, '');
const count = t => t.items?.length || t.pairs?.length || t.steps?.length || t.cities?.length || t.cases?.length || t.checks?.length || t.words?.length || t.rounds?.length || t.scenes?.length || t.goals?.length || 1;
const desc = t => ({ mcq: 'Test', tf: 'Vertader/fals', classify: 'Classificar', match: 'Relacionar', order: 'Ordenar', call: 'Trucada', regions: 'Mapa de regions', wavelab: 'Laboratori d’ones', duplex: 'Direcció del senyal', radiocheck: 'Prova de ràdio RS', spell: 'Lletrejar INTERCO (veu)', sig: 'SIG / AVL', saycode: 'Parla en codi (veu)', decode: 'Descodifica CECOS', news: 'Actualització' }[t.type]);
let md = `# Mapa de continguts — Torn 112\n\n> Generat amb \`node scripts/content-map.mjs\` a partir de \`data/\`. No l’editis a mà.\n\n`;
for (const s of STATIONS) {
  md += `## E${s.n} · ${s.title}\n\n- **Font**: ${s.src}\n- **Resum**: ${s.lead}\n\n### Fitxes de teoria\n\n| # | Fitxa | Imatge | Origen |\n| --- | --- | --- | --- |\n`;
  s.cards.forEach((c, i) => md += `| ${i + 1} | ${c.title} | \`${c.img}\` | ${c.src} |\n`);
  md += `\n### Reptes\n\n| Nivell | Activitat | Ítems | Títol / primer ítem |\n| --- | --- | --- | --- |\n`;
  [1, 2, 3].forEach(n => s.levels[n].forEach(t => md += `| ${n} · ${LEVEL_NAMES[n - 1]} | ${desc(t)} | ${count(t)} | ${strip(t.title || t.items?.[0]?.q || t.items?.[0]?.s || '').slice(0, 90)} |\n`));
  md += '\n';
}
md += `## Incidents\n\n| Incident | Es desbloqueja amb | Passos | Font |\n| --- | --- | --- | --- |\n`;
INCIDENTS.forEach(x => md += `| ${x.no} · ${x.title} | ${x.unlock.map(u => 'E' + STATIONS.find(s => s.id === u).n).join(', ')} | ${x.steps.map(desc).join(' → ')} | ${x.src} |\n`);
md += `\n## Criteris d’avaluació\n\n| CA | Criteri |\n| --- | --- |\n` + Object.entries(CA).map(([k, v]) => `| ${k} | ${v} |`).join('\n') + '\n';
writeFileSync('specs/001-repas-teleemergencies/content-map.md', md);
console.log('content-map.md generat');
