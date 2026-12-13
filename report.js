// Informe PDF (jsPDF, A4) per lliurar a Google Classroom.
import { accuracy, mastery, formatTime } from './logic.js';
import { AUTHOR, GROUP } from './config.js';

export async function buildReport({ s, g, final, code, weak, STATIONS, INCIDENTS, CA, levelRec, ringStage, RING, LEVEL_NAMES }) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const W = 210, M = 16; let y = 0;
  const NIGHT = [11, 21, 48], SUN = [255, 197, 61], INK = [11, 21, 48], MUTED = [95, 105, 130], LINE = [221, 226, 236];
  const text = (t, x, yy, { size = 10, bold = false, color = INK, align = 'left', max } = {}) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal'); doc.setFontSize(size); doc.setTextColor(...color);
    const lines = max ? doc.splitTextToSize(String(t), max) : [String(t)];
    doc.text(lines, x, yy, { align }); return lines.length * size * 0.42;
  };
  const need = h => { if (y + h > 282) { footer(); doc.addPage(); y = 18; } };
  const footer = () => {
    doc.setDrawColor(...LINE); doc.line(M, 287, W - M, 287);
    text(`Torn 112 · Teleemergències · CFGM Emergències Sanitàries · Institut d’FP Sanitària Vall d’Hebron · Dissenyada per ${AUTHOR}`, M, 291, { size: 7, color: MUTED });
    text(`Pàgina ${doc.getNumberOfPages()}`, W - M, 291, { size: 7, color: MUTED, align: 'right' });
  };
  const h2 = t => { need(14); y += 4; text(t, M, y, { size: 12, bold: true }); y += 2; doc.setDrawColor(...SUN); doc.setLineWidth(.8); doc.line(M, y, M + 18, y); doc.setLineWidth(.2); y += 6; };

  // capçalera
  doc.setFillColor(...NIGHT); doc.rect(0, 0, W, 34, 'F');
  text('Institut d’FP Sanitària Vall d’Hebron · MP0060 Teleemergències', M, 10, { size: 8, color: [200, 208, 230] });
  text(`Torn 112 · ${final ? 'Informe final' : 'Informe provisional'}`, M, 20, { size: 18, bold: true, color: [255, 255, 255] });
  text('Repàs general de la UD1 (RA1) i la UD2 (RA2) · Lliura aquest PDF a la tasca de Google Classroom', M, 28, { size: 8.5, color: SUN });
  y = 44;
  const info = [['Alumne/a', s.name], ['Correu', s.email], ['Grup', GROUP], ['Data', new Date().toLocaleString('ca-ES')], ['Temps actiu', formatTime(s.active)], ['Codi de verificació', code]];
  info.forEach(([k, v], i) => { const x = M + (i % 2) * 92, yy = y + Math.floor(i / 2) * 6.5; text(k, x, yy, { size: 8, color: MUTED }); text(v, x + 30, yy, { size: 9.5, bold: k === 'Codi de verificació' }); });
  y += 22;

  // nota
  doc.setFillColor(243, 245, 250); doc.roundedRect(M, y, W - 2 * M, 26, 3, 3, 'F');
  text('Nota', M + 6, y + 8, { size: 9, color: MUTED });
  text(g.final.toFixed(1), M + 6, y + 21, { size: 26, bold: true });
  text(g.level, M + 32, y + 21, { size: 11, bold: true, color: MUTED });
  const stats = [['Punts', s.points], ['Encerts', s.correct], ['Errors', s.errors], ['Pistes', s.hints], ['Consultes de codis', s.codeLookups]];
  stats.forEach(([k, v], i) => { const x = M + 78 + i * 20; text(String(v), x, y + 14, { size: 13, bold: true }); text(k, x, y + 20, { size: 6.5, color: MUTED, max: 19 }); });
  y += 32;
  text(`Nota = 1 + 9 × (0,70 × mitjana dels llocs de treball + 0,30 × mitjana dels incidents). Llocs: ${g.stations.toFixed(1)} · Incidents: ${g.incidents.toFixed(1)}.`, M, y, { size: 8, color: MUTED, max: W - 2 * M }); y += 6;

  // estacions
  h2('Llocs de treball');
  const cols = [M, M + 80, M + 110, M + 140, M + 166];
  text('Lloc', cols[0], y, { size: 8, bold: true, color: MUTED }); LEVEL_NAMES.forEach((n, i) => text(n, cols[i + 1], y, { size: 8, bold: true, color: MUTED })); text('Estat', cols[4], y, { size: 8, bold: true, color: MUTED }); y += 5;
  STATIONS.forEach(x => {
    need(7);
    text(`E${x.n} · ${x.title}`, cols[0], y, { size: 9 });
    [1, 2, 3].forEach((n, i) => { const r = levelRec(x.id, n); text(r ? `${Math.round(r.acc * 100)} % ${'*'.repeat(r.stars)}` : '—', cols[i + 1], y, { size: 9 }); });
    const st = ringStage(x.id); text(st ? RING[st - 1] : 'Pendent', cols[4], y, { size: 9 });
    y += 6; doc.setDrawColor(...LINE); doc.line(M, y - 4, W - M, y - 4);
  });

  // incidents
  h2('Incidents');
  INCIDENTS.forEach(x => {
    const r = s.incidents[x.id]; need(12);
    text(`${x.no} · ${x.title}`, M, y, { size: 9.5, bold: true }); text(r ? `${Math.round(r.acc * 100)} % · ${r.tries} intent${r.tries > 1 ? 's' : ''}` : 'No resolt', W - M, y, { size: 9, align: 'right' }); y += 5;
    if (r?.log?.length) { const ok = r.log.filter(l => l.ok).length; y += text(`Decisions: ${ok} encertades de ${r.log.length}.`, M + 4, y, { size: 8, color: MUTED }); y += 2; }
  });

  // criteris
  h2('Domini per criteri d’avaluació');
  Object.entries(CA).forEach(([k, t]) => {
    need(6); const a = accuracy(s.ca[k]), m = mastery(a);
    text(k, M, y, { size: 9, bold: true }); text(t, M + 12, y, { size: 8.5, max: 120 });
    text(a == null ? 'sense dades' : `${Math.round(a * 100)} % · ${{ done: 'assolit', mid: 'en procés', no: 'no assolit' }[m]}`, W - M, y, { size: 8.5, bold: true, align: 'right', color: m === 'no' ? [201, 42, 48] : m === 'mid' ? [150, 100, 0] : m === 'done' ? [10, 127, 87] : MUTED });
    y += 5.5;
  });

  // repàs
  h2('Recomanació de repàs');
  if (!weak.length) { text('Sense errors destacables.', M, y, { size: 9, color: MUTED }); y += 6; }
  weak.forEach((w, i) => { need(6); text(`${i + 1}. ${w.card.card.title} — E${w.card.st.n} ${w.card.st.title} (${w.card.card.src})`, M, y, { size: 9, max: W - 2 * M }); y += 5.5; });

  footer();
  doc.save(`Informe_Torn112_${s.name.replace(/[^\p{L}\p{N}]+/gu, '_')}.pdf`);
}
