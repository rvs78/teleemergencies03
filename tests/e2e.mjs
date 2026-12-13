// Partida completa automàtica (Playwright + Chrome). Ús: python3 -m http.server 3000 & node tests/e2e.mjs [url]
// Fa servir el mode de prova (?test=1), que exposa window.__torn.auto() per fer un pas correcte de la tasca actual.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const BASE = process.argv[2] || 'http://localhost:3000/';
const SHOTS = new globalThis.URL('./shots/', import.meta.url).pathname;
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
let failures = 0;
for (const vp of [{ width: 1366, height: 768, tag: 'desk' }, { width: 390, height: 844, tag: 'mob' }]) {
  const p = await b.newPage({ viewport: vp, deviceScaleFactor: vp.tag === 'mob' ? 2 : 1 });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await p.goto(BASE + '?test=1'); await p.waitForSelector('#login');
  await p.fill('[name=name]', 'Alumna de Prova'); await p.fill('[name=email]', 'prova@isvh.cat'); await p.fill('[name=password]', 'tes1aa');
  await p.click('#login button.big'); await p.waitForSelector('dialog [data-close].btn'); await p.click('dialog [data-close].btn');
  await p.evaluate(() => window.__torn.unlockAll());
  const shot = name => p.screenshot({ path: `${SHOTS}${vp.tag}_${name}.png` });
  await shot('map0');
  for (const st of ['e1', 'e2', 'e3', 'e4', 'e5', 'e6']) for (const lv of [1, 2, 3]) {
    await p.evaluate(([st, lv]) => window.__torn.go({ screen: 'level', st, lv }), [st, lv]);
    let guard = 0;
    while (!(await p.$('.result')) && guard++ < 200) { await p.evaluate(() => window.__torn.auto()); await p.waitForTimeout(15); if (guard === 3 && vp.tag === 'desk') await shot(`${st}_${lv}`); }
    const ok = await p.$('.result.ok'); if (!ok) { failures++; console.log('NO SUPERAT', vp.tag, st, lv, guard); await shot(`fail_${st}_${lv}`); }
  }
  await p.evaluate(() => window.__torn.go({ screen: 'map' })); await p.waitForTimeout(400); await shot('map1');
  for (const id of ['inc1', 'inc2', 'inc3', 'inc4']) {
    await p.evaluate(id => window.__torn.go({ screen: 'incident', id }), id);
    if (vp.tag === 'desk' || id === 'inc4') await shot(id);
    let guard = 0;
    while (!(await p.$('.result')) && guard++ < 200) { await p.evaluate(() => window.__torn.auto()); await p.waitForTimeout(15); }
    if (!(await p.$('.result'))) { failures++; console.log('INCIDENT NO TANCAT', id); }
  }
  await p.evaluate(() => window.__torn.go({ screen: 'report' })); await p.waitForTimeout(300); await shot('report');
  const st = await p.evaluate(() => window.__torn.state());
  console.log(vp.tag, 'punts', st.points, 'encerts', st.correct, 'errors', st.errors, 'nota', await p.textContent('.gradebox b'));
  if (errs.length) { failures++; console.log('ERRORS', vp.tag, errs.slice(0, 8)); }
  await p.close();
}
await b.close();
console.log(failures ? `${failures} problemes` : 'Partida completa sense errors');
process.exit(failures ? 1 : 0);
