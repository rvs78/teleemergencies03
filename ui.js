// Utilitats d'interfície: selecció, escapament, text amb **negreta**, icones, figures, diàlegs, retroacció i arrossegar-deixar
// (punter, tàctil, tocar-tocar i teclat). Arrossegar-deixar adaptat de Sentits Clínic (anatomofisiologia04).
import { sound, reduced } from './audio.js';

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/** **negreta** i codis 3.xx en monoespai, sempre escapat. */
export const rich = s => esc(s).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
export const ic = (name, cls = 'icon') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
export const stars = n => `<span class="stars" role="img" aria-label="${n} de 3 estrelles">${[0, 1, 2].map(i => `<svg viewBox="0 0 24 24" class="${i < n ? 'on' : ''}"><use href="#i-star"/></svg>`).join('')}</span>`;

let MANIFEST = {};
export async function loadManifest() { try { MANIFEST = await (await fetch('./assets/img/manifest.json')).json(); } catch { MANIFEST = {}; } }
export const imgSrc = id => `./assets/img/${id}.webp`;
export const meta = id => MANIFEST[id] || {};
/** Figura amb text alternatiu del manifest i marca d'IA si escau. */
export function figure(id, cls = '') {
  if (!id) return '';
  const m = meta(id);
  return `<figure class="fig ${cls}"><img src="${imgSrc(id)}" alt="${esc(m.alt || '')}" loading="lazy" decoding="async">${m.ai ? '<figcaption>Imatge generada amb IA</figcaption>' : ''}</figure>`;
}

export function dialog(title, html, { onClose, wide = false, cls = '' } = {}) {
  const d = document.createElement('dialog');
  d.className = `dlg ${wide ? 'wide' : ''} ${cls}`;
  d.innerHTML = `<div class="dlg-head"><h2>${title}</h2><button class="iconbtn" data-close aria-label="Tanca">${ic('x')}</button></div><div class="dlg-body">${html}</div>`;
  document.body.append(d);
  const close = () => d.open && d.close();
  d.addEventListener('close', () => { d.remove(); onClose?.(); });
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) close(); });
  d.showModal();
  return { el: d, close };
}
export function confirmBox(title, text, yes = 'D’acord', no = 'Cancel·la') {
  return new Promise(res => {
    let ok = false;
    const d = dialog(title, `<p>${text}</p><div class="row end"><button class="btn ghost" data-close>${no}</button><button class="btn" data-yes>${yes}</button></div>`, { onClose: () => res(ok) });
    $('[data-yes]', d.el).onclick = () => { ok = true; d.close(); };
  });
}

export function say(el, ok, html) {
  el.className = `feedback ${ok === true ? 'ok' : ok === false ? 'err' : 'info'}`;
  el.innerHTML = `${ok === true ? ic('check') : ok === false ? ic('x') : ic('bulb')}<div>${html}</div>`;
}
export function toast(html, kind = 'info') {
  document.querySelectorAll('.toast').forEach(x => x.remove());
  const t = document.createElement('div'); t.className = `toast ${kind}`; t.innerHTML = html; t.setAttribute('role', 'status');
  document.body.append(t); setTimeout(() => t.classList.add('out'), 2600); setTimeout(() => t.remove(), 3200);
}
export function shake(el) { if (!el || reduced()) return; el.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(-3px)' }, { transform: 'none' }], { duration: 320 }); }
export function blink(el) { if (!el) return; el.classList.remove('blink'); void el.offsetWidth; el.classList.add('blink'); setTimeout(() => el.classList.remove('blink'), 2600); }
/** «+10» que vola cap al marcador. */
export function burst(el, text, loss = false) {
  if (!el || reduced()) return;
  const r = el.getBoundingClientRect(), b = document.createElement('div');
  b.className = `burst ${loss ? 'loss' : ''}`; b.textContent = text; b.style.left = `${r.left + r.width / 2}px`; b.style.top = `${r.top}px`;
  document.body.append(b);
  b.animate([{ transform: 'translate(-50%,0)', opacity: 1 }, { transform: 'translate(-50%,-44px)', opacity: 0 }], { duration: 900, easing: 'cubic-bezier(.22,1,.36,1)' }).onfinish = () => b.remove();
}

/* ---------- Arrossegar i deixar ----------
   root conté [data-chip] i [data-target]. onPlace(chip, target). Arrossegar (ratolí o dit), tocar-tocar o teclat (Enter). */
const TOL = 24;
export function dnd(root, { onPlace }) {
  let selected = null;
  const select = c => {
    $$('[data-chip].sel', root).forEach(x => { x.classList.remove('sel'); x.setAttribute('aria-pressed', 'false'); });
    selected = c;
    if (c) { c.classList.add('sel'); c.setAttribute('aria-pressed', 'true'); root.classList.add('picking'); sound.play('open'); }
    else root.classList.remove('picking');
  };
  const nearest = (x, y) => {
    let best = null, bd = Infinity;
    for (const tg of $$('[data-target]:not([disabled])', root)) {
      const r = tg.getBoundingClientRect();
      const d = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
      if (d < bd) { bd = d; best = tg; }
    }
    return bd <= TOL ? best : null;
  };
  const drags = new Map();
  const onDown = e => {
    const chip = e.target.closest('[data-chip]');
    if (!chip || chip.disabled || !root.contains(chip) || (e.button && e.button !== 0)) return;
    drags.set(e.pointerId, { chip, x0: e.clientX, y0: e.clientY, ghost: null });
  };
  const onMove = e => {
    const d = drags.get(e.pointerId); if (!d) return;
    if (!d.ghost) {
      if (Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 7) return;
      const r = d.chip.getBoundingClientRect();
      d.ghost = d.chip.cloneNode(true); d.ghost.classList.add('ghost'); d.ghost.style.width = r.width + 'px';
      d.dx = e.clientX - r.left; d.dy = e.clientY - r.top; document.body.append(d.ghost); d.chip.classList.add('lifting');
    }
    e.preventDefault();
    d.ghost.style.transform = `translate(${e.clientX - d.dx}px, ${e.clientY - d.dy}px) rotate(-2deg)`;
    $$('[data-target].hover', root).forEach(x => x.classList.remove('hover'));
    nearest(e.clientX, e.clientY)?.classList.add('hover');
  };
  const onUp = e => {
    const d = drags.get(e.pointerId); if (!d) return;
    drags.delete(e.pointerId);
    $$('[data-target].hover', root).forEach(x => x.classList.remove('hover'));
    if (!d.ghost) return;
    d.ghost.remove(); d.chip.classList.remove('lifting');
    d.chip.dataset.dragged = '1'; setTimeout(() => delete d.chip.dataset.dragged, 0);
    const tg = nearest(e.clientX, e.clientY);
    if (tg) { select(null); onPlace(d.chip, tg); }
  };
  const onClick = e => {
    const chip = e.target.closest('[data-chip]');
    if (chip && root.contains(chip)) { if (chip.dataset.dragged) return; select(selected === chip ? null : chip); return; }
    const tg = e.target.closest('[data-target]');
    if (tg && root.contains(tg) && selected) { const c = selected; select(null); onPlace(c, tg); }
  };
  root.addEventListener('pointerdown', onDown);
  addEventListener('pointermove', onMove, { passive: false });
  addEventListener('pointerup', onUp); addEventListener('pointercancel', onUp);
  root.addEventListener('click', onClick);
  return {
    select, get selected() { return selected; },
    destroy() { root.removeEventListener('pointerdown', onDown); root.removeEventListener('click', onClick); removeEventListener('pointermove', onMove); removeEventListener('pointerup', onUp); removeEventListener('pointercancel', onUp); },
  };
}
