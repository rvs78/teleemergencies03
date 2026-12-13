// Veu de l'alumnat (adaptat de Codi 3 · rvs78/teleemergencies01).
// Mentre es prem el PTT es grava un àudio temporal a la memòria; es transcriu amb el servei configurat (config.js → STT)
// o amb el reconeixement del navegador, i s'elimina. Si no hi ha cap motor, l'activitat es fa amb clics.
import { STT } from './config.js';
import { ctx as audioCtx } from './audio.js';

const SR = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
const ENDPOINT = String(STT || '').replace(/\/+$/, '');
let engine = null;          // 'endpoint' | 'webspeech' | null
let checked = false;

export async function detect() {
  if (checked) return engine;
  checked = true;
  engine = SR ? 'webspeech' : null;
  if (ENDPOINT && navigator.mediaDevices?.getUserMedia && window.MediaRecorder) {
    try {
      const r = await fetch(`${ENDPOINT}/status`, { signal: AbortSignal.timeout(6000) });
      const j = r.ok ? await r.json() : {};
      if (j.ok) engine = 'endpoint';
    } catch { /* servei no disponible: es queda el navegador */ }
  }
  return engine;
}
export const available = () => !!engine;
export const engineName = () => engine === 'endpoint' ? 'servei de transcripció' : engine === 'webspeech' ? 'reconeixement del navegador' : 'sense micròfon';

let stream = null;
async function openMic() {
  if (stream) return { ok: true };
  if (!navigator.mediaDevices?.getUserMedia) return { ok: false, why: 'Aquest navegador no permet fer servir el micròfon.' };
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 } }); return { ok: true }; }
  catch (e) {
    return { ok: false, why: e.name === 'NotAllowedError' ? 'Cal donar permís al micròfon: prem el cadenat de la barra d’adreces i permet-lo.' : e.name === 'NotFoundError' ? 'No s’ha trobat cap micròfon connectat.' : `No s’ha pogut obrir el micròfon (${e.name}).` };
  }
}

async function toWav(blob) {
  const au = await audioCtx().decodeAudioData(await blob.arrayBuffer()), rate = 16000, n = Math.max(1, Math.ceil(au.duration * rate));
  const off = new OfflineAudioContext(1, n, rate), src = off.createBufferSource(); src.buffer = au; src.connect(off.destination); src.start();
  const pcm = (await off.startRendering()).getChannelData(0), v = new DataView(new ArrayBuffer(44 + pcm.length * 2));
  const W = (o, t) => [...t].forEach((ch, i) => v.setUint8(o + i, ch.charCodeAt(0)));
  W(0, 'RIFF'); v.setUint32(4, 36 + pcm.length * 2, true); W(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); W(36, 'data'); v.setUint32(40, pcm.length * 2, true);
  for (let i = 0; i < pcm.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, pcm[i])) * 32767, true);
  return new Blob([v], { type: 'audio/wav' });
}

function listenOnce(onText) {
  const rec = new SR(); rec.lang = 'ca-ES'; rec.continuous = true; rec.interimResults = true; rec.maxAlternatives = 3;
  const finals = [[], [], []]; let interim = '', error = null, ended = false, resolve;
  rec.onresult = e => {
    interim = '';
    for (let r = e.resultIndex; r < e.results.length; r++) { const R = e.results[r];
      if (R.isFinal) for (let a = 0; a < 3; a++) finals[a].push((R[a] || R[0]).transcript); else interim += R[0].transcript + ' '; }
    onText?.((finals[0].join(' ') + ' ' + interim).trim());
  };
  rec.onerror = e => { if (e.error !== 'no-speech' && e.error !== 'aborted') error = e.error; };
  rec.onend = () => { ended = true; resolve?.(out()); };
  const out = () => ({ alts: finals.map(f => (f.join(' ') + ' ' + interim).trim()).filter((t, i, a) => t && a.indexOf(t) === i), error });
  try { rec.start(); } catch { error = 'start'; ended = true; }
  return { stop: () => new Promise(res => { if (ended) return res(out()); resolve = res; try { rec.stop(); } catch { res(out()); } setTimeout(() => res(out()), 3000); }) };
}

/** Comença a escoltar. stop() → { alts:[text…], error } i descarta l'àudio. onText rep el text provisional. */
export async function capture(onText) {
  if (engine === 'endpoint') {
    const m = await openMic(); if (!m.ok) return { error: m.why };
    const chunks = []; const rec = new MediaRecorder(stream); rec.ondataavailable = e => e.data.size && chunks.push(e.data); rec.start();
    onText?.('…');
    return { async stop() {
      const blob = await new Promise(res => { rec.onstop = () => res(new Blob(chunks, { type: rec.mimeType })); rec.stop(); });
      try {
        const r = await fetch(ENDPOINT + '/', { method: 'POST', headers: { 'Content-Type': 'audio/wav' }, body: await toWav(blob), signal: AbortSignal.timeout(20000) });
        if (!r.ok) throw new Error(r.status);
        const j = await r.json(); return { alts: j.text ? [j.text] : [] };
      } catch { engine = SR ? 'webspeech' : null; return { alts: [], error: 'stt' }; }
    } };
  }
  if (engine === 'webspeech') { const l = listenOnce(onText); return { stop: () => l.stop() }; }
  return { error: 'Aquest navegador no té reconeixement de veu: fes servir les opcions de sota.' };
}
export const MIC_ERRORS = ['not-allowed', 'service-not-allowed', 'audio-capture'];
