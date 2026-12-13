// Motors d'activitat. Cada motor rep (host, cfg, ctx) i crida:
//   ctx.item(meta)            · comença un ítem puntuable (meta = { ca, c }): reinicia pistes i activa el cost de la fitxa de codis
//   ctx.hit(meta, el) / ctx.miss(meta, el) · encert / error
//   ctx.idle()                · l'ítem s'ha resolt (la fitxa de codis torna a ser gratuïta)
//   ctx.setHint(fn)           · fn() → text de la pista o null
//   ctx.setAuto(fn)           · fn() fa un pas correcte (proves automàtiques amb ?test=1)
//   ctx.done()                · tasca acabada
import { $, $$, esc, rich, ic, figure, dnd, say, shake, blink } from './ui.js';
import { shuffle, normalize, lev, codesIn } from './logic.js';
import { CODES, CODE, INTERCO, HEAR } from './data/codes.js';
import * as audio from './audio.js';
import * as voice from './voice.js';

const nextBtn = (label = 'Següent') => `<div class="row end next-row" hidden><button class="btn" data-next>${label} ${ic('arrow')}</button></div>`;
const showNext = (host, label) => { const r = $('.next-row', host); if (label) $('[data-next]', r).innerHTML = `${label} ${ic('arrow')}`; r.hidden = false; $('[data-next]', r).focus({ preventScroll: true }); };
const knownCodes = CODES.map(c => c.code);
const meaning = code => CODE[code]?.text || '';

export const ENGINES = {};

/* ================================================================ Test */
ENGINES.mcq = (host, cfg, ctx) => {
  const items = cfg.items; let i = 0;
  const render = () => {
    const it = items[i], meta = { ca: it.ca || cfg.ca, c: it.c || cfg.c };
    const order = shuffle(it.a.map((_, k) => k));
    let elim = 0, answered = false;
    host.innerHTML = `
      <article class="qcard ${it.img ? 'withimg' : ''}">
        ${it.img ? figure(it.img, 'qimg') : ''}
        <div class="qbody">
          ${cfg.lead ? `<p class="lead-sm">${rich(cfg.lead)}</p>` : ''}
          <p class="qcount">Pregunta ${i + 1} de ${items.length}</p>
          <h3 class="q">${rich(it.q)}</h3>
          <div class="choices">${order.map((k, n) => `<button class="choice" data-k="${k}"><span class="key">${n + 1}</span><span>${rich(it.a[k])}</span></button>`).join('')}</div>
          <div class="feedback" aria-live="polite"></div>
          ${nextBtn(i < items.length - 1 ? 'Següent' : 'Continua')}
        </div>
      </article>`;
    ctx.item(meta);
    const choose = btn => {
      if (answered || !btn || btn.disabled) return;
      answered = true; const k = +btn.dataset.k, ok = k === 0;
      $$('.choice', host).forEach(x => { x.disabled = true; if (+x.dataset.k === 0) x.classList.add('right'); });
      if (ok) ctx.hit(meta, btn); else { btn.classList.add('wrong'); ctx.miss(meta, btn); }
      say($('.feedback', host), ok, ok ? `<b>Correcte.</b> ${rich(it.why)}` : `<b>No és correcte.</b> ${it.no?.[k] ? rich(it.no[k]) + ' ' : ''}La resposta és: <b>${rich(it.a[0])}</b>. ${rich(it.why)}`);
      ctx.idle(); showNext(host);
    };
    $('.choices', host).onclick = e => choose(e.target.closest('.choice'));
    host.onkeydown = e => { const n = +e.key; if (n >= 1 && n <= order.length && !e.target.closest('input')) choose($$('.choice', host)[n - 1]); };
    $('[data-next]', host).onclick = () => { host.onkeydown = null; if (++i < items.length) render(); else ctx.done(); };
    ctx.setHint(() => {
      if (answered) return null;
      const wrongs = $$('.choice', host).filter(x => +x.dataset.k !== 0 && !x.disabled);
      if (elim === 0 && wrongs.length > 1) { elim++; wrongs[0].disabled = true; wrongs[0].classList.add('elim'); return 'He descartat una opció incorrecta.'; }
      if (elim === 1) { elim++; blink($$('.choice', host).find(x => +x.dataset.k === 0)); return 'Fixa’t en l’opció que parpelleja.'; }
      return null;
    });
    ctx.setAuto(() => answered ? $('[data-next]', host).click() : choose($$('.choice', host).find(x => +x.dataset.k === 0)));
  };
  render();
};

/* ================================================================ Vertader o fals */
ENGINES.tf = (host, cfg, ctx) => {
  const items = cfg.items; let i = 0;
  const render = () => {
    const it = items[i], meta = { ca: it.ca || cfg.ca, c: it.c || cfg.c }; let answered = false;
    host.innerHTML = `
      <article class="qcard tf">
        <div class="qbody">
          <p class="qcount">Afirmació ${i + 1} de ${items.length}</p>
          <h3 class="q">${rich(it.s)}</h3>
          <div class="choices two"><button class="choice" data-v="1"><span class="key">V</span>Vertader</button><button class="choice" data-v="0"><span class="key">F</span>Fals</button></div>
          <div class="feedback" aria-live="polite"></div>
          ${nextBtn(i < items.length - 1 ? 'Següent' : 'Continua')}
        </div>
      </article>`;
    ctx.item(meta);
    const choose = btn => {
      if (answered || !btn) return; answered = true;
      const ok = (btn.dataset.v === '1') === it.v;
      $$('.choice', host).forEach(x => { x.disabled = true; if ((x.dataset.v === '1') === it.v) x.classList.add('right'); });
      if (ok) ctx.hit(meta, btn); else { btn.classList.add('wrong'); ctx.miss(meta, btn); }
      say($('.feedback', host), ok, `<b>${ok ? 'Correcte.' : 'No és correcte.'}</b> És <b>${it.v ? 'vertader' : 'fals'}</b>: ${rich(it.why)}`);
      ctx.idle(); showNext(host);
    };
    $('.choices', host).onclick = e => choose(e.target.closest('.choice'));
    host.onkeydown = e => { const k = e.key.toLowerCase(); if (k === 'v') choose($('[data-v="1"]', host)); if (k === 'f') choose($('[data-v="0"]', host)); };
    $('[data-next]', host).onclick = () => { host.onkeydown = null; if (++i < items.length) render(); else ctx.done(); };
    ctx.setHint(() => null);
    ctx.setAuto(() => answered ? $('[data-next]', host).click() : choose($(`[data-v="${it.v ? 1 : 0}"]`, host)));
  };
  render();
};

/* ================================================================ Classificar (arrossegar a categories) */
ENGINES.classify = (host, cfg, ctx) => {
  const meta = { ca: cfg.ca, c: cfg.c };
  const items = shuffle(cfg.items.map(([label, bin], k) => ({ k, label, bin })));
  const byK = Object.fromEntries(items.map(x => [x.k, x]));
  host.innerHTML = `
    <article class="classify ${cfg.img ? 'withimg' : ''}">
      ${cfg.img ? figure(cfg.img, 'clsimg') : ''}
      <div class="clsbody">
        <h3>${rich(cfg.title)}</h3>
        <p class="muted small">${rich(cfg.lead || 'Arrossega cada fitxa a la seva categoria, o toca la fitxa i després la categoria.')}</p>
        <div class="tray">${items.map(x => `<button class="chip" data-chip="${x.k}" aria-pressed="false">${rich(x.label)}</button>`).join('')}</div>
        <div class="bins" style="--n:${Math.min(cfg.bins.length, 5)}">${cfg.bins.map(([id, lab]) => `<button class="bin" data-target="${esc(id)}"><b>${rich(lab)}</b><span class="binlist"></span></button>`).join('')}</div>
        <div class="feedback" aria-live="polite"></div>
        ${nextBtn('Continua')}
      </div>
    </article>`;
  ctx.item(meta);
  const D = dnd(host, {
    onPlace(chip, tg) {
      const it = byK[chip.dataset.chip]; if (!it) return;
      if (tg.dataset.target === it.bin) {
        chip.remove(); $('.binlist', tg).insertAdjacentHTML('beforeend', `<i>${rich(it.label)}</i>`);
        ctx.hit(meta, tg); say($('.feedback', host), true, 'Ben classificat.');
        if (!$('[data-chip]', host)) { ctx.idle(); say($('.feedback', host), true, `<b>Tot classificat.</b> ${cfg.note ? rich(cfg.note) : ''}`); showNext(host); }
      } else { ctx.miss(meta, chip); shake(chip); say($('.feedback', host), false, `«${rich(it.label)}» no va a «${rich(cfg.bins.find(b => b[0] === tg.dataset.target)?.[1])}». Torna-ho a provar.`); }
    },
  });
  ctx.setHint(() => { const chip = D.selected || $('[data-chip]', host); if (!chip) return null; D.select(chip); blink($(`[data-target="${byK[chip.dataset.chip].bin}"]`, host)); return 'He seleccionat una fitxa: la seva categoria parpelleja.'; });
  ctx.setAuto(() => { const chip = $('[data-chip]', host); if (!chip) return $('[data-next]', host).click(); chip.click(); $(`[data-target="${byK[chip.dataset.chip].bin}"]`, host).click(); });
  $('[data-next]', host).onclick = () => { D.destroy(); ctx.done(); };
  return () => D.destroy();
};
ENGINES.regions = (host, cfg, ctx) => ENGINES.classify(host, { ...cfg, bins: cfg.regions.map(r => [r, r]), items: cfg.cities, lead: 'Arrossega cada ciutat a la seva regió sanitària. Pots fer servir el mapa.' }, ctx);

/* ================================================================ Relacionar (sigla ↔ definició) */
ENGINES.match = (host, cfg, ctx) => {
  const meta = { ca: cfg.ca, c: cfg.c };
  const pairs = cfg.pairs.map(([l, r], k) => ({ k, l, r }));
  const right = shuffle(pairs);
  host.innerHTML = `
    <article class="match">
      <h3>${rich(cfg.title)}</h3>
      <p class="muted small">Arrossega cada definició al seu terme (o toca la definició i després el terme).</p>
      <div class="matchgrid">
        <ul class="mterms">${pairs.map(p => `<li><button class="mterm" data-target="${p.k}"><b>${rich(p.l)}</b><span class="mslot">…</span></button></li>`).join('')}</ul>
        <div class="tray col">${right.map(p => `<button class="chip" data-chip="${p.k}" aria-pressed="false">${rich(p.r)}</button>`).join('')}</div>
      </div>
      <div class="feedback" aria-live="polite"></div>
      ${nextBtn('Continua')}
    </article>`;
  ctx.item(meta);
  const D = dnd(host, {
    onPlace(chip, tg) {
      if (chip.dataset.chip === tg.dataset.target) {
        $('.mslot', tg).textContent = chip.textContent; tg.classList.add('done'); tg.disabled = true; chip.remove(); ctx.hit(meta, tg);
        if (!$('[data-chip]', host)) { ctx.idle(); say($('.feedback', host), true, '<b>Tot relacionat.</b>'); showNext(host); }
      } else { ctx.miss(meta, chip); shake(chip); say($('.feedback', host), false, 'Aquesta parella no és correcta.'); }
    },
  });
  ctx.setHint(() => { const chip = D.selected || $('[data-chip]', host); if (!chip) return null; D.select(chip); blink($(`[data-target="${chip.dataset.chip}"]`, host)); return 'El terme que correspon a la definició seleccionada parpelleja.'; });
  ctx.setAuto(() => { const chip = $('[data-chip]', host); if (!chip) return $('[data-next]', host).click(); chip.click(); $(`[data-target="${chip.dataset.chip}"]`, host).click(); });
  $('[data-next]', host).onclick = () => { D.destroy(); ctx.done(); };
  return () => D.destroy();
};

/* ================================================================ Ordenar */
ENGINES.order = (host, cfg, ctx) => {
  const meta = { ca: cfg.ca, c: cfg.c };
  const steps = cfg.steps.map((s, k) => ({ k, s })); let next = 0;
  host.innerHTML = `
    <article class="ordertask">
      <h3>${rich(cfg.title)}</h3>
      <p class="muted small">${rich(cfg.lead || 'Toca els elements en l’ordre correcte.')}</p>
      <ol class="orderdone"></ol>
      <div class="tray col">${shuffle(steps).map(x => `<button class="chip" data-k="${x.k}">${rich(x.s)}</button>`).join('')}</div>
      <div class="feedback" aria-live="polite"></div>
      ${nextBtn('Continua')}
    </article>`;
  ctx.item(meta);
  const pick = c => {
    if (!c) return;
    if (+c.dataset.k === next) {
      next++; $('.orderdone', host).insertAdjacentHTML('beforeend', `<li>${c.innerHTML}</li>`); c.remove(); ctx.hit(meta, $('.orderdone li:last-child', host));
      if (next === steps.length) { ctx.idle(); say($('.feedback', host), true, `<b>Ordre correcte.</b> ${cfg.note ? rich(cfg.note) : ''}`); showNext(host); }
    } else { ctx.miss(meta, c); shake(c); say($('.feedback', host), false, 'Aquest no va ara. Pensa què ve just després de l’últim pas.'); }
  };
  $('.tray', host).onclick = e => pick(e.target.closest('[data-k]'));
  ctx.setHint(() => { const c = $(`.tray [data-k="${next}"]`, host); if (!c) return null; blink(c); return 'El següent element parpelleja.'; });
  ctx.setAuto(() => { const c = $(`.tray [data-k="${next}"]`, host); c ? pick(c) : $('[data-next]', host).click(); });
  $('[data-next]', host).onclick = () => ctx.done();
};

/* ================================================================ Seqüència de subtasques (trucades i incidents) */
export function runSequence(host, steps, ctx, onDone) {
  let k = 0, stop = () => {};
  const next = () => {
    stop();
    if (k >= steps.length) return onDone();
    const sub = document.createElement('div'); sub.className = 'substep'; host.replaceChildren(sub);
    const step = steps[k++];
    const r = ENGINES[step.type](sub, step, { ...ctx, done: next });
    stop = typeof r === 'function' ? r : () => {};
  };
  next();
  return () => stop();
}

/* ================================================================ Trucada (E1-N3) */
ENGINES.call = (host, cfg, ctx) => {
  host.innerHTML = `
    <article class="callcard">
      <header class="callhead">
        <span class="ring">${ic('phone')}</span>
        <div><h3>${rich(cfg.title)}</h3><p class="muted small">${esc(cfg.who)} · trucada al 112</p></div>
        <button class="btn small" data-play>${ic('play')} Escolta la trucada</button>
        <button class="btn ghost small" data-tr>${ic('text')} Transcripció</button>
      </header>
      <blockquote class="transcript" hidden>${rich(cfg.transcript)}</blockquote>
      <div class="callsteps"></div>
    </article>`;
  const tr = $('.transcript', host);
  $('[data-tr]', host).onclick = () => { tr.hidden = !tr.hidden; };
  $('[data-play]', host).onclick = async () => { tr.hidden = false; try { await audio.play(cfg.audio, { fx: 'phone', text: cfg.transcript }); } catch { /* sense àudio: queda la transcripció */ } };
  return runSequence($('.callsteps', host), cfg.steps, ctx, () => ctx.done());
};

/* ================================================================ Actualització d'incident (no puntua) */
ENGINES.news = (host, cfg, ctx) => {
  host.innerHTML = `
    <article class="news ${cfg.radio ? 'radio' : ''}">
      <span class="newsicon">${ic(cfg.radio ? 'radio' : 'phone')}</span>
      <div><h3>${rich(cfg.title)}</h3><p>${rich(cfg.text)}</p></div>
      ${cfg.audio ? `<button class="btn ghost small" data-play>${ic('sound')} Escolta</button>` : ''}
      <div class="row end"><button class="btn" data-next>Continua ${ic('arrow')}</button></div>
    </article>`;
  audio.sound.play('alert');
  const p = $('[data-play]', host);
  if (p) { p.onclick = () => audio.play(cfg.audio, { fx: cfg.radio ? 'radio' : 'phone', text: cfg.text }).catch(() => {}); p.click(); }
  ctx.setHint(() => null);
  $('[data-next]', host).onclick = () => { audio.stop(); ctx.done(); };
  ctx.setAuto(() => $('[data-next]', host).click());
};

/* ================================================================ Laboratori d'ones (E3-N3) */
ENGINES.wavelab = (host, cfg, ctx) => {
  const meta = { ca: cfg.ca, c: cfg.c }; let g = 0;
  host.innerHTML = `
    <article class="wavelab">
      <h3>${rich(cfg.title)}</h3>
      <div class="wavebox">
        <svg viewBox="0 0 600 160" class="wave" role="img" aria-label="Ona amb la freqüència triada"><line x1="0" y1="80" x2="600" y2="80" class="axis"/><path class="wpath"/></svg>
        <div class="readouts">
          <div><span>Freqüència (f)</span><b class="code" data-f></b></div>
          <div><span>Longitud d’ona (λ = c / f)</span><b class="code" data-l></b></div>
          <div><span>Energia</span><span class="ebar"><i data-e></i></span></div>
        </div>
        <label class="slider">Mou la freqüència<input type="range" min="0" max="1000" value="300" aria-label="Freqüència"></label>
        <p class="muted small">c ≈ 3 × 10⁸ m/s · 1 MHz = 1.000.000 Hz</p>
      </div>
      <div class="goal"><p class="q"></p><button class="btn" data-check>${ic('check')} Comprova</button></div>
      <div class="feedback" aria-live="polite"></div>
      <div class="after"></div>
    </article>`;
  const inp = $('input', host);
  const fOf = v => Math.round(Math.pow(10, Math.log10(1) + (Math.log10(3000) - Math.log10(1)) * v / 1000) * 10) / 10; // 1–3000 MHz
  const draw = () => {
    const f = fOf(+inp.value), lambda = 300 / f, cycles = 1.2 + Math.log10(f) * 3.2;
    let d = ''; for (let x = 0; x <= 600; x += 3) d += `${x ? 'L' : 'M'}${x},${(80 - 56 * Math.sin(x / 600 * cycles * 2 * Math.PI)).toFixed(1)}`;
    $('.wpath', host).setAttribute('d', d);
    $('[data-f]', host).textContent = f >= 1000 ? `${(f / 1000).toFixed(2)} GHz` : `${f} MHz`;
    $('[data-l]', host).textContent = lambda >= 1 ? `${lambda.toFixed(2)} m` : `${(lambda * 100).toFixed(1)} cm`;
    $('[data-e]', host).style.width = `${Math.min(100, 8 + Math.log10(f) / Math.log10(3000) * 92)}%`;
    return { f, lambda };
  };
  inp.oninput = draw; draw();
  const showGoal = () => { $('.goal .q', host).innerHTML = rich(cfg.goals[g].q); ctx.item(meta); };
  const check = () => {
    const { f, lambda } = draw(), G = cfg.goals[g];
    const ok = Function('f', 'lambda', `return ${G.test}`)(f, lambda);
    if (ok) {
      ctx.hit(meta, $('[data-check]', host)); say($('.feedback', host), true, `<b>Molt bé.</b> ${rich(G.why)}`); ctx.idle();
      if (++g < cfg.goals.length) showGoal();
      else { $('.goal', host).hidden = true; ENGINES.mcq($('.after', host), { items: cfg.after }, ctx); }
    } else { ctx.miss(meta, $('[data-check]', host)); say($('.feedback', host), false, 'Encara no. Observa com canvien λ i l’energia quan mous la freqüència.'); }
  };
  $('[data-check]', host).onclick = check;
  showGoal();
  ctx.setHint(() => { const t = cfg.goals[g]?.test || ''; if (!t) return null; return t.includes('lambda') ? 'Per allargar l’ona, mou el control cap a l’esquerra (menys freqüència).' : 'Mou el control cap a la dreta (més freqüència).'; });
  ctx.setAuto(() => {
    if (g < cfg.goals.length) { inp.value = cfg.goals[g].test.includes('lambda') ? 100 : 900; draw(); check(); }
  });
};

/* ================================================================ Simplex / dúplex / semidúplex (E3-N3) */
ENGINES.duplex = (host, cfg, ctx) => {
  const meta = { ca: cfg.ca, c: cfg.c }; let i = 0;
  const LAB = { simplex: 'Simplex', duplex: 'Dúplex', semi: 'Semidúplex' };
  host.innerHTML = `
    <article class="duplex">
      <h3>${rich(cfg.title)}</h3>
      <div class="dxdemo" aria-hidden="true">
        <div class="dxrow" data-m="simplex"><b>Simplex</b><span class="lane"><i class="pkt r"></i></span><small>un sol sentit</small></div>
        <div class="dxrow" data-m="duplex"><b>Dúplex</b><span class="lane"><i class="pkt r"></i><i class="pkt l"></i></span><small>dos sentits alhora</small></div>
        <div class="dxrow" data-m="semi"><b>Semidúplex</b><span class="lane"><i class="pkt turn"></i></span><small>dos sentits, per torns</small></div>
      </div>
      <div class="dxq"></div>
    </article>`;
  const render = () => {
    const [text, ans] = cfg.cases[i]; let answered = false;
    $('.dxq', host).innerHTML = `
      <p class="qcount">Situació ${i + 1} de ${cfg.cases.length}</p><h4 class="q">${rich(text)}</h4>
      <div class="choices three">${Object.entries(LAB).map(([k, l]) => `<button class="choice" data-m="${k}">${l}</button>`).join('')}</div>
      <div class="feedback" aria-live="polite"></div>${nextBtn(i < cfg.cases.length - 1 ? 'Següent' : 'Continua')}`;
    ctx.item(meta);
    const q = $('.dxq', host);
    const choose = b => {
      if (answered || !b) return; answered = true; const ok = b.dataset.m === ans;
      $$('.choice', q).forEach(x => { x.disabled = true; if (x.dataset.m === ans) x.classList.add('right'); });
      ok ? ctx.hit(meta, b) : (b.classList.add('wrong'), ctx.miss(meta, b));
      say($('.feedback', q), ok, `${ok ? '<b>Correcte.</b>' : '<b>No és correcte.</b>'} És <b>${LAB[ans]}</b>.`);
      ctx.idle(); showNext(q);
    };
    $('.choices', q).onclick = e => choose(e.target.closest('.choice'));
    $('[data-next]', q).onclick = () => { if (++i < cfg.cases.length) render(); else ctx.done(); };
    ctx.setHint(() => { if (answered) return null; blink($(`.dxrow[data-m="${ans}"]`, host)); return 'L’animació que correspon a aquesta situació parpelleja.'; });
    ctx.setAuto(() => answered ? $('[data-next]', q).click() : choose($(`.choice[data-m="${ans}"]`, q)));
  };
  render();
};

/* ================================================================ Prova de ràdio R·S (E4-N3) */
ENGINES.radiocheck = (host, cfg, ctx) => {
  const meta = { ca: cfg.ca, c: cfg.c }; let i = 0;
  const render = () => {
    const ch = cfg.checks[i]; let r = 0, s = 0, answered = false;
    host.innerHTML = `
      <article class="radiocheck">
        <h3>${rich(cfg.title)} · ${i + 1} de ${cfg.checks.length}</h3>
        <p class="muted">Una unitat fa una prova de ràdio. Escolta-la i respon amb el codi RS: <b>R</b> = claredat, <b>S</b> = intensitat del senyal.</p>
        <button class="btn" data-play>${ic('radio')} Escolta la unitat</button>
        <div class="rsgrid">
          <div><b>R · Claredat</b><div class="rsbtns" data-k="r">${[1, 2, 3, 4, 5].map(n => `<button class="rs" data-n="${n}">R${n}</button>`).join('')}</div></div>
          <div><b>S · Intensitat</b><div class="rsbtns" data-k="s">${[1, 2, 3, 4, 5].map(n => `<button class="rs" data-n="${n}">S${n}</button>`).join('')}</div></div>
        </div>
        <div class="row"><button class="btn" data-answer disabled>${ic('radio')} Respon «R<span data-r>?</span> S<span data-s>?</span>»</button></div>
        <div class="feedback" aria-live="polite"></div>${nextBtn(i < cfg.checks.length - 1 ? 'Següent prova' : 'Continua')}
      </article>`;
    ctx.item(meta);
    $('[data-play]', host).onclick = () => audio.play(ch.audio, { fx: 'radio', noise: ch.noise, gain: ch.gain }).catch(() => say($('.feedback', host), null, rich(ch.desc)));
    $$('.rsbtns', host).forEach(g => g.onclick = e => {
      const b = e.target.closest('.rs'); if (!b || answered) return;
      $$('.rs', g).forEach(x => x.classList.toggle('on', x === b));
      if (g.dataset.k === 'r') r = +b.dataset.n; else s = +b.dataset.n;
      $('[data-r]', host).textContent = r || '?'; $('[data-s]', host).textContent = s || '?'; $('[data-answer]', host).disabled = !(r && s);
    });
    const answer = () => {
      if (answered) return; answered = true; const ok = r === ch.r && s === ch.s;
      ok ? ctx.hit(meta, $('[data-answer]', host)) : ctx.miss(meta, $('[data-answer]', host));
      say($('.feedback', host), ok, `${ok ? '<b>Correcte.</b>' : `<b>No és ben bé així.</b>`} La resposta és <b class="code">R${ch.r} S${ch.s}</b>: ${rich(ch.desc)}`);
      ctx.idle(); showNext(host);
    };
    $('[data-answer]', host).onclick = answer;
    $('[data-next]', host).onclick = () => { audio.stop(); if (++i < cfg.checks.length) render(); else ctx.done(); };
    ctx.setHint(() => answered ? null : rich(ch.desc));
    ctx.setAuto(() => { if (answered) return $('[data-next]', host).click(); r = ch.r; s = ch.s; answer(); });
  };
  render();
};

/* ---------- PTT reutilitzable ---------- */
function pttHTML(label = 'Mantén premut per parlar') {
  return `<div class="ptt-wrap"><button class="ptt" data-ptt aria-label="${label}"><span class="lamp"></span>${ic('mic')}<b>PTT</b></button><p class="ptt-cap muted small" aria-live="polite">${label}</p></div>`;
}
function bindPTT(host, onResult) {
  const btn = $('[data-ptt]', host), cap = $('.ptt-cap', host); if (!btn) return;
  let cur = null, busy = false;
  const start = async e => {
    e?.preventDefault(); if (busy || cur) return;
    audio.squelch(); btn.classList.add('tx'); cap.textContent = 'Transmetent… deixa anar en acabar.';
    cur = await voice.capture(t => { cap.textContent = `TX · ${t}`; });
    if (cur.error) { btn.classList.remove('tx'); cap.textContent = cur.error; cur = null; }
  };
  const end = async e => {
    e?.preventDefault(); if (!cur) return; busy = true;
    const c = cur; cur = null; btn.classList.remove('tx'); cap.textContent = 'Processant…'; audio.squelch();
    const r = await c.stop(); busy = false;
    if (r.error && voice.MIC_ERRORS.includes(r.error)) { cap.textContent = 'No es pot fer servir el micròfon: tria la resposta amb les opcions.'; return; }
    cap.textContent = r.alts?.length ? `Has dit: «${r.alts[0]}»` : 'No t’he sentit. Torna-ho a provar o tria l’opció.';
    if (r.alts?.length) onResult(r.alts);
  };
  btn.addEventListener('pointerdown', start); btn.addEventListener('pointerup', end); btn.addEventListener('pointerleave', e => cur && end(e));
  btn.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) start(e); });
  btn.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') end(e); });
}

/* ================================================================ Lletrejar en INTERCO (E4-N3) */
function matchSpell(text, letters) {
  const tk = normalize(text).split(' ').filter(Boolean); let i = 0, ok = 0;
  for (const L of letters) {
    const cands = (HEAR[L] || []).map(c => normalize(c).replace(/ /g, '')); let found = -1, span = 1;
    for (let k = i; k < tk.length && found < 0; k++) for (const sp of [2, 1]) {
      if (k + sp > tk.length) continue; const t = tk.slice(k, k + sp).join('');
      if (cands.some(c => c === t || (t.length > 2 && lev(c, t) <= (c.length > 5 ? 2 : 1)))) { found = k; span = sp; break; }
    }
    if (found >= 0) { ok++; i = found + span; }
  }
  return ok === letters.length;
}
ENGINES.spell = (host, cfg, ctx) => {
  const meta = { ca: cfg.ca, c: cfg.c }; let i = 0;
  const render = () => {
    const word = cfg.words[i], letters = [...word]; let pos = 0, done = false;
    const pool = shuffle([...new Set([...letters, ...shuffle(INTERCO.map(x => x.l).filter(l => !letters.includes(l))).slice(0, 4)])]);
    host.innerHTML = `
      <article class="spell">
        <h3>${rich(cfg.title)} · ${i + 1} de ${cfg.words.length}</h3>
        <p class="muted">Lletreja la paraula com ho faries per ràdio. ${voice.available() ? 'Prem el PTT i digues les paraules INTERCO, o toca-les en ordre.' : 'Toca les paraules INTERCO en ordre.'}</p>
        <div class="spellword">${letters.map((l, k) => `<span class="sl" data-k="${k}"><b>${l}</b><i></i></span>`).join('')}</div>
        ${voice.available() ? pttHTML('Mantén premut el PTT i lletreja') : ''}
        <div class="tray">${pool.map(l => `<button class="chip" data-l="${l}">${INTERCO.find(x => x.l === l).w}</button>`).join('')}</div>
        <div class="feedback" aria-live="polite"></div>${nextBtn(i < cfg.words.length - 1 ? 'Següent paraula' : 'Continua')}
      </article>`;
    ctx.item(meta);
    const finish = () => { done = true; letters.forEach((l, k) => { $(`.sl[data-k="${k}"] i`, host).textContent = INTERCO.find(x => x.l === l).w; $(`.sl[data-k="${k}"]`, host).classList.add('ok'); }); say($('.feedback', host), true, `<b>${word}</b>: ${letters.map(l => INTERCO.find(x => x.l === l).w).join(' · ')}`); ctx.idle(); showNext(host); };
    $('.tray', host).onclick = e => {
      const b = e.target.closest('[data-l]'); if (!b || done) return;
      if (b.dataset.l === letters[pos]) {
        $(`.sl[data-k="${pos}"] i`, host).textContent = b.textContent; $(`.sl[data-k="${pos}"]`, host).classList.add('ok'); pos++;
        if (pos === letters.length) { ctx.hit(meta, $('.spellword', host)); finish(); }
      } else { ctx.miss(meta, b); shake(b); say($('.feedback', host), false, `Ara toca la lletra <b>${letters[pos]}</b>.`); }
    };
    bindPTT(host, alts => {
      if (done) return;
      if (alts.some(a => matchSpell(a, letters))) { ctx.hit(meta, $('.spellword', host)); finish(); }
      else { ctx.miss(meta, $('[data-ptt]', host)); say($('.feedback', host), false, 'No coincideix amb les lletres de la paraula. Recorda: una paraula INTERCO per lletra.'); }
    });
    $('[data-next]', host).onclick = () => { if (++i < cfg.words.length) render(); else ctx.done(); };
    ctx.setHint(() => done ? null : `${letters[pos]} = ${INTERCO.find(x => x.l === letters[pos]).w}`);
    ctx.setAuto(() => { if (done) return $('[data-next]', host).click(); $(`.tray [data-l="${letters[pos]}"]`, host).click(); });
  };
  render();
};

/* ================================================================ SIG del CCE (E5-N3, INC-02) */
ENGINES.sig = (host, cfg, ctx) => {
  const meta = { ca: cfg.ca, c: cfg.c }; let i = 0;
  const ago = s => s >= 60 ? `fa ${Math.round(s / 60)} min` : `fa ${s} s`;
  const render = () => {
    const R = cfg.rounds[i]; let answered = false;
    host.innerHTML = `
      <article class="sig">
        <h3>${rich(cfg.title)}${cfg.rounds.length > 1 ? ` · ${i + 1} de ${cfg.rounds.length}` : ''}</h3>
        <p class="muted">Activa la unitat <b>disponible</b> més propera a l’incident. Mira l’estat i l’hora de l’última posició (AVL).</p>
        <div class="sigmap">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 35 C25 30 45 42 100 28 M10 100 C20 70 40 60 55 0 M0 72 C35 70 60 85 100 78" class="road"/>
            <circle cx="${R.incident[0]}" cy="${R.incident[1]}" r="9" class="halo"/>
          </svg>
          <span class="pin" style="left:${R.incident[0]}%;top:${R.incident[1]}%">${ic('pin')}<b>Incident</b></span>
          ${R.units.map(u => `<button class="unit ${u.st}" data-u="${u.id}" style="left:${u.at[0]}%;top:${u.at[1]}%"><span class="dot"></span><b>${u.id}</b><small>${u.st === 'disp' ? 'disponible' : 'ocupada'} · ${ago(u.upd)}</small></button>`).join('')}
        </div>
        <div class="feedback" aria-live="polite"></div>${nextBtn(i < cfg.rounds.length - 1 ? 'Següent' : 'Continua')}
      </article>`;
    ctx.item(meta);
    const choose = b => {
      if (answered || !b) return;
      const ok = b.dataset.u === R.answer;
      if (ok) { answered = true; b.classList.add('chosen'); ctx.hit(meta, b); say($('.feedback', host), true, `<b>${R.answer} activada.</b> ${rich(R.why)}`); ctx.idle(); showNext(host); }
      else { ctx.miss(meta, b); shake(b); const u = R.units.find(x => x.id === b.dataset.u); say($('.feedback', host), false, u.st !== 'disp' ? `${u.id} està ocupada.` : u.upd > 120 ? `La posició de ${u.id} és massa antiga per fiar-s’hi.` : `${u.id} no és la disponible més propera.`); }
    };
    $('.sigmap', host).onclick = e => choose(e.target.closest('[data-u]'));
    $('[data-next]', host).onclick = () => { if (++i < cfg.rounds.length) render(); else ctx.done(); };
    ctx.setHint(() => answered ? null : 'Descarta primer les unitats ocupades i les que tenen una posició de fa molts minuts.');
    ctx.setAuto(() => answered ? $('[data-next]', host).click() : choose($(`[data-u="${R.answer}"]`, host)));
  };
  render();
};

/* ================================================================ Parla en codi (E6-N3, INC-03, INC-04) */
ENGINES.saycode = (host, cfg, ctx) => {
  const meta = { ca: cfg.ca, c: cfg.c }; let i = 0;
  const scenes = cfg.scenes;
  const render = () => {
    const sc = scenes[i]; let answered = false;
    const opts = shuffle([sc.code, ...sc.opts]);
    host.innerHTML = `
      <article class="saycode">
        ${figure(sc.img, 'scimg')}
        <div class="scbody">
          ${cfg.lead ? `<p class="lead-sm">${rich(cfg.lead)}</p>` : ''}
          ${scenes.length > 1 ? `<p class="qcount">Escena ${i + 1} de ${scenes.length}</p>` : ''}
          <h3 class="q">${rich(sc.desc)}</h3>
          ${voice.available() ? pttHTML('Mantén premut el PTT i digues el codi (p. ex. «tres punt trenta-cinc»)') : ''}
          <p class="muted small">${voice.available() ? 'O tria el codi:' : 'Tria el codi que passaries per ràdio:'}</p>
          <div class="choices codes">${opts.map(c => `<button class="choice code" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div>
          <div class="feedback" aria-live="polite"></div>${nextBtn(i < scenes.length - 1 ? 'Següent escena' : 'Continua')}
        </div>
      </article>`;
    ctx.item(meta);
    const resolve = (code, el) => {
      if (answered) return; answered = true; const ok = code === sc.code;
      $$('.choice', host).forEach(x => { x.disabled = true; if (x.dataset.c === sc.code) x.classList.add('right'); if (x.dataset.c === code && !ok) x.classList.add('wrong'); });
      ok ? ctx.hit(meta, el) : ctx.miss(meta, el);
      say($('.feedback', host), ok, `${ok ? '<b>Correcte.</b>' : `<b>No és correcte.</b> ${code ? `<span class="code">${esc(code)}</span> és «${esc(meaning(code))}». ` : ''}`} <span class="code">${esc(sc.code)}</span>: ${esc(meaning(sc.code))}.`);
      ctx.idle(); showNext(host);
    };
    $('.choices', host).onclick = e => { const b = e.target.closest('.choice'); if (b) resolve(b.dataset.c, b); };
    bindPTT(host, alts => {
      const said = alts.flatMap(a => codesIn(a, knownCodes));
      if (!said.length) return say($('.feedback', host), null, 'No he reconegut cap codi. Digues «tres punt…» i el número.');
      resolve(said.includes(sc.code) ? sc.code : said[0], $('[data-ptt]', host));
    });
    $('[data-next]', host).onclick = () => { if (++i < scenes.length) render(); else ctx.done(); };
    let h = 0;
    ctx.setHint(() => {
      if (answered) return null;
      if (h++ === 0) { const fam = CODE[sc.code]?.fam; return { srv: 'Pensa en quina fase del servei sou.', rec: 'Pensa en l’estat del recurs.', pac: 'Pensa en què li passa al pacient.', aju: 'Pensa en qui ha de venir a ajudar.', acr: 'Pensa en què passa amb el cor.', com: 'Pensa en com us comuniqueu.' }[fam] || null; }
      const w = $$('.choice', host).find(x => x.dataset.c !== sc.code && !x.disabled); if (!w) return null; w.disabled = true; w.classList.add('elim'); return 'He descartat un codi.';
    });
    ctx.setAuto(() => answered ? $('[data-next]', host).click() : resolve(sc.code, $(`.choice[data-c="${sc.code}"]`, host)));
  };
  render();
};

/* ================================================================ Descodifica (E6-N3, INC-03) */
ENGINES.decode = (host, cfg, ctx) => {
  const meta = { ca: cfg.ca, c: cfg.c }; let i = 0;
  const render = () => {
    const it = cfg.items[i]; let answered = false;
    const order = shuffle(it.a.map((_, k) => k));
    host.innerHTML = `
      <article class="decode">
        ${cfg.lead ? `<p class="lead-sm">${rich(cfg.lead)}</p>` : ''}
        ${cfg.items.length > 1 ? `<p class="qcount">Missatge ${i + 1} de ${cfg.items.length}</p>` : ''}
        <div class="radiomsg"><button class="btn" data-play>${ic('radio')} Escolta CECOS</button><p class="code msg" hidden>${esc(it.msg)}</p><button class="btn ghost small" data-show>${ic('text')} Mostra el text</button></div>
        <div class="choices">${order.map((k, n) => `<button class="choice" data-k="${k}"><span class="key">${n + 1}</span><span>${esc(it.a[k])}</span></button>`).join('')}</div>
        <div class="feedback" aria-live="polite"></div>${nextBtn(i < cfg.items.length - 1 ? 'Següent' : 'Continua')}
      </article>`;
    ctx.item(meta);
    $('[data-play]', host).onclick = () => audio.play(it.audio, { fx: 'radio' }).catch(() => { $('.msg', host).hidden = false; });
    $('[data-show]', host).onclick = () => { $('.msg', host).hidden = false; };
    const choose = b => {
      if (answered || !b) return; answered = true; const ok = +b.dataset.k === 0;
      $$('.choice', host).forEach(x => { x.disabled = true; if (+x.dataset.k === 0) x.classList.add('right'); });
      ok ? ctx.hit(meta, b) : (b.classList.add('wrong'), ctx.miss(meta, b));
      $('.msg', host).hidden = false;
      const codes = codesIn(it.msg, knownCodes);
      say($('.feedback', host), ok, `${ok ? '<b>Correcte.</b>' : '<b>No és correcte.</b>'} ${codes.map(c => `<span class="code">${esc(c)}</span> ${esc(meaning(c))}`).join(' · ')}`);
      ctx.idle(); showNext(host);
    };
    $('.choices', host).onclick = e => choose(e.target.closest('.choice'));
    $('[data-next]', host).onclick = () => { audio.stop(); if (++i < cfg.items.length) render(); else ctx.done(); };
    ctx.setHint(() => { if (answered) return null; $('.msg', host).hidden = false; const c = codesIn(it.msg, knownCodes)[0]; return c ? `${c} = ${meaning(c)}` : null; });
    ctx.setAuto(() => answered ? $('[data-next]', host).click() : choose($('.choice[data-k="0"]', host)));
  };
  render();
};
