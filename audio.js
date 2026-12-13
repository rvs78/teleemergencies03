// Àudio: clips amb efecte de ràdio o de telèfon (Web Audio), soroll per a la prova de ràdio i sons d'interfície sintetitzats.
const SOUND_KEY = 'torn112-sound';
let ac = null;
export function ctx() {
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
  try { ac ||= new AC(); if (ac.state === 'suspended') ac.resume(); } catch { return null; }
  return ac;
}
export const reduced = () => !window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const sound = {
  enabled() { try { return localStorage.getItem(SOUND_KEY) !== 'off'; } catch { return true; } },
  toggle() { const on = !this.enabled(); try { localStorage.setItem(SOUND_KEY, on ? 'on' : 'off'); } catch { /* */ } return on; },
  play(kind) {
    if (!this.enabled()) return; const a = ctx(); if (!a) return;
    const R = {
      hit: [[660, .0, .09], [990, .07, .14]], miss: [[180, 0, .18, 'sawtooth', .06]], hint: [[880, 0, .08, 'triangle'], [740, .08, .1, 'triangle']],
      bonus: [[523, 0, .1], [659, .08, .1], [784, .16, .1], [1047, .24, .22]], level: [[392, 0, .14], [523, .14, .14], [659, .28, .14], [784, .42, .35]],
      alert: [[960, 0, .12, 'square', .05], [720, .16, .12, 'square', .05], [960, .32, .12, 'square', .05]], open: [[1200, 0, .05, 'triangle', .06], [900, .05, .06, 'triangle', .06]],
    }[kind];
    if (!R) return;
    for (const [f, t, d, type = 'sine', g = .14] of R) {
      const o = a.createOscillator(), v = a.createGain(), at = a.currentTime + t;
      o.type = type; o.frequency.setValueAtTime(f, at);
      v.gain.setValueAtTime(.0001, at); v.gain.exponentialRampToValueAtTime(g, at + .012); v.gain.exponentialRampToValueAtTime(.0001, at + d);
      o.connect(v).connect(a.destination); o.start(at); o.stop(at + d + .02);
    }
  },
};

function noiseBuffer(a, sec) {
  const b = a.createBuffer(1, a.sampleRate * sec, a.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}
/** Clic de ràdio (squelch) en obrir o tancar una transmissió. */
export function squelch(a = ctx()) {
  if (!a || !sound.enabled()) return;
  const s = a.createBufferSource(), g = a.createGain(), f = a.createBiquadFilter();
  s.buffer = noiseBuffer(a, .12); f.type = 'bandpass'; f.frequency.value = 2400; g.gain.value = .12;
  s.connect(f).connect(g).connect(a.destination); s.start();
}

const cache = new Map();
let current = null;
export function stop() { try { current?.stop(); } catch { /* */ } current = null; }

/** Reprodueix assets/audio/<id>.mp3. fx: 'radio' | 'phone' | null. noise 0–1, gain 0–1 (prova de ràdio). Retorna una promesa que acaba en acabar. */
/** Si falta el clip, llegeix el text amb una veu catalana del sistema (si n'hi ha). */
function speakFallback(text) {
  const synth = window.speechSynthesis; if (!synth || !text) return false;
  const v = synth.getVoices().find(x => /^ca/i.test(x.lang)); if (!v) return false;
  const u = new SpeechSynthesisUtterance(text.replace(/\*\*/g, '')); u.voice = v; u.lang = v.lang; synth.cancel(); synth.speak(u);
  current = { stop: () => synth.cancel() }; return true;
}
export async function play(id, { fx = null, noise = 0, gain = 1, onEnd, text } = {}) {
  stop();
  const a = ctx(); if (!a) return;
  let buf = cache.get(id);
  if (!buf) {
    const r = await fetch(`./assets/audio/${id}.mp3`);
    if (!r.ok) { if (speakFallback(text)) return; throw new Error('àudio'); }
    buf = await a.decodeAudioData(await r.arrayBuffer()); cache.set(id, buf);
  }
  const src = a.createBufferSource(); src.buffer = buf;
  const out = a.createGain(); out.gain.value = gain; out.connect(a.destination);
  let node = src;
  if (fx === 'radio' || fx === 'phone') {
    const hp = a.createBiquadFilter(), lp = a.createBiquadFilter();
    hp.type = 'highpass'; hp.frequency.value = fx === 'radio' ? 500 : 320; lp.type = 'lowpass'; lp.frequency.value = fx === 'radio' ? 2800 : 3300;
    const sh = a.createWaveShaper(), k = fx === 'radio' ? 12 : 3, n = 1024, c = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = i * 2 / n - 1; c[i] = (1 + k) * x / (1 + k * Math.abs(x)); }
    sh.curve = c; node.connect(hp); hp.connect(sh); sh.connect(lp); node = lp;
  }
  node.connect(out);
  let nz = null;
  if (noise > 0 || fx === 'radio') {
    nz = a.createBufferSource(); nz.buffer = noiseBuffer(a, 2); nz.loop = true;
    const ng = a.createGain(), bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1800; bp.Q.value = .6;
    ng.gain.value = Math.max(noise, fx === 'radio' ? .015 : 0); nz.connect(bp).connect(ng).connect(a.destination); nz.start();
  }
  if (fx === 'radio') squelch(a);
  current = { stop: () => { try { src.stop(); } catch { /* */ } try { nz?.stop(); } catch { /* */ } } };
  return new Promise(res => {
    src.onended = () => { try { nz?.stop(); } catch { /* */ } if (fx === 'radio') squelch(a); current = null; onEnd?.(); res(); };
    src.start();
  });
}
