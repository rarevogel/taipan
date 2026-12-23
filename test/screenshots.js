// Makes the README screenshots in docs/screenshots/ (Playwright + Chromium).
const { chromium } = require('playwright');
const path = require('path');
const url = 'file://' + path.resolve(__dirname, '../assets/index.html');
const out = n => path.resolve(__dirname, '../docs/screenshots', n + '.png');
(async () => {
  const b = await chromium.launch();
  const mk = async (w, h) => { const p = await (await b.newContext({ viewport:{ width:w, height:h }, deviceScaleFactor:2, isMobile:true, hasTouch:true })).newPage();
    await p.addInitScript(() => { if (!localStorage.getItem('taipan.v1')) localStorage.setItem('taipan.v1', JSON.stringify({ set:{ speed:'fast', sound:false, vibrate:false } })) });
    await p.goto(url); await p.waitForTimeout(300); return p };
  const p = await mk(390, 844);
  const ask = () => p.$eval('#ask', e => e.textContent);
  const click = async t => { await p.locator('#acts button', { hasText: t }).first().click(); await p.waitForTimeout(120) };
  const toMenu = async () => { for (let i = 0; i < 60; i++) { if ((await ask()).startsWith('Shall I')) return;
    const l = await p.$$eval('#acts button:not([disabled])', bs => bs.map(b => b.textContent));
    if (l.includes('No')) await click('No'); else if (l.includes('Continue')) await click('Continue'); else if (l.includes('Cancel')) await click('Cancel'); else await p.waitForTimeout(150) } };
  await p.fill('#entry input', 'Jardine & Vogel'); await click('OK'); await click('1) With cash'); await toMenu();
  // a firm a year and a half into the game, in Hong Kong
  const mid = () => p.evaluate(() => { Object.assign(G, { cash: 48250, bank: 120000, debt: 0, guns: 8, capacity: 160, hold: 160 - 80 - 45 - 20, damage: 6, month: 7, year: 1861, hg: [0, 45, 20, 0], hkw: [120, 0, 0, 340] }); setPrices(); render(); clearLog();
    log('Arriving at Hong Kong...', 'h'); log('Taipan!! The price of Opium has dropped to 2,200!!'); G.price[0] = 2200; render() });
  await mid(); await p.waitForTimeout(150); await p.screenshot({ path: out('taipan-port') });
  await click('Buy'); await click('Opium'); await p.locator('#acts button').filter({ hasText: /^2$/ }).click(); await p.locator('#acts button').filter({ hasText: /^0$/ }).click();
  await p.waitForTimeout(120); await p.screenshot({ path: out('taipan-buy') });
  await click('Cancel'); await toMenu();
  await click('Quit trading'); await p.waitForTimeout(150); await p.screenshot({ path: out('taipan-map') });
  // a battle: pirates are certain on this voyage
  await p.evaluate(() => { G.bp = 1; G.li = 1 }); await click('5) Manila');
  for (let i = 0; i < 30 && !(await p.$eval('#battle', e => e.classList.contains('on'))); i++) await p.waitForTimeout(150);
  await p.waitForTimeout(300); await click('Fight'); await p.waitForTimeout(1500);
  for (let i = 0; i < 10 && !(await ask()).startsWith('Shall we'); i++) await p.waitForTimeout(200);
  await p.screenshot({ path: out('taipan-battle') });
  // retiring as a millionaire
  for (let i = 0; i < 40; i++) { const l = await p.$$eval('#acts button:not([disabled])', bs => bs.map(b => b.textContent)); if ((await ask()).startsWith('Shall I')) break;
    if (l.some(t => t.startsWith('Fight'))) await click('Fight'); else if (l.includes('Continue')) await click('Continue'); else if (l.includes('No')) await click('No'); else await p.waitForTimeout(200) }
  await p.evaluate(() => { G.port = 1; G.cash = 1650000; G.bank = 410000; clearLog(); log('Arriving at Hong Kong...', 'h') }); await click('Buy'); await click('Never mind'); await click('Retire'); await p.waitForTimeout(300);
  await p.screenshot({ path: out('taipan-retire') });
  // landscape
  const l = await mk(844, 390); const lclick = async t => { await l.locator('#acts button', { hasText: t }).first().click(); await l.waitForTimeout(120) };
  await l.fill('#entry input', 'Dent & Co.'); await lclick('OK'); await lclick('2) With five guns');
  for (let i = 0; i < 40; i++) { if ((await l.$eval('#ask', e => e.textContent)).startsWith('Shall I')) break; const t = await l.$$eval('#acts button:not([disabled])', bs => bs.map(b => b.textContent)); if (t.includes('No')) await lclick('No'); else if (t.includes('Continue')) await lclick('Continue'); else await l.waitForTimeout(150) }
  await l.evaluate(() => { Object.assign(G, { cash: 9400, month: 3, hg: [10, 0, 0, 0], hold: 0 }); render() }); await l.waitForTimeout(150); await l.screenshot({ path: out('taipan-landscape') });
  await b.close();
})();
