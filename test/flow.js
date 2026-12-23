// Targeted test: start, trade, battle, retire as millionaire, resume after reload, back button; screenshots.
const { chromium } = require('playwright');
const path = require('path');
const url = 'file://' + path.resolve(__dirname, '../assets/index.html');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport:{width:360,height:760}, deviceScaleFactor:2, isMobile:true, hasTouch:true });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { if (!localStorage.getItem('taipan.v1')) localStorage.setItem('taipan.v1', JSON.stringify({ set:{ speed:'fast', sound:false, vibrate:false } })) });
  await p.goto(url); await p.waitForTimeout(300);
  const ask = () => p.$eval('#ask', e => e.textContent);
  const click = async t => { const b = p.locator('#acts button', { hasText: t }).first(); await b.click(); await p.waitForTimeout(120); };
  const shot = n => p.screenshot({ path: path.join(__dirname, 'shot_' + n + '.png') });
  await shot('title');
  await p.fill('#entry input', 'Jardine Vogel'); await click('OK');
  await click('1) With cash');
  // answer port events until the port menu
  const toMenu = async () => { for (let i = 0; i < 40; i++) { const a = await ask(); if (a.startsWith('Shall I')) return true;
      const labels = await p.$$eval('#acts button:not([disabled])', bs => bs.map(b => b.textContent));
      if (labels.includes('No')) await click('No'); else if (labels.includes('Continue')) await click('Continue'); else if (labels.includes('Cancel')) await click('Cancel'); else await p.waitForTimeout(200); } return false };
  console.log('port menu reached:', await toMenu(), '|', await ask());
  console.log('state:', await p.evaluate(() => ({ cash:G.cash, debt:G.debt, hold:G.hold, guns:G.guns, port:G.port, prices:G.price })));
  await shot('port');
  // buy general cargo, max that fits
  await click('Buy'); await click('General Cargo'); await shot('keypad');
  await p.locator('#acts .quick button', { hasText: 'Fits' }).click(); await p.waitForTimeout(150);
  console.log('after buy:', await p.evaluate(() => ({ cash:G.cash, hold:G.hold, hg:G.hg })));
  // pirates guaranteed: battle screenshot
  await p.evaluate(() => { G.bp = 1; G.guns = 3; });
  await click('Quit trading'); await shot('map');
  await click('2) Shanghai');
  for (let i = 0; i < 30 && !(await p.$eval('#battle', e => e.classList.contains('on'))); i++) await p.waitForTimeout(150);
  await p.waitForTimeout(200); await shot('battle');
  // fight until the battle ends
  for (let i = 0; i < 60; i++) { const labels = await p.$$eval('#acts button:not([disabled])', bs => bs.map(b => b.textContent));
    if ((await ask()).startsWith('Shall I')) break;
    if (labels.some(l => l.startsWith('Fight'))) await click('Fight'); else if (labels.includes('Continue')) await click('Continue');
    else if (labels.includes('No')) await click('No'); else if (labels.includes('Play again')) { console.log('sunk in test battle'); break } else await p.waitForTimeout(200); }
  console.log('after voyage:', await p.evaluate(() => G && ({ port:G.port, month:G.month, cash:G.cash, damage:G.damage, debt:G.debt })));
  // resume after reload
  const before = await p.evaluate(() => G && JSON.stringify([G.port, G.month, G.cash, G.hg]));
  await p.reload(); await p.waitForTimeout(400);
  const after = await p.evaluate(() => G && JSON.stringify([G.port, G.month, G.cash, G.hg]));
  console.log('resume same game:', before === after, '|', await p.$eval('#report', e => e.textContent.slice(0, 40)));
  // back button closes the menu
  await p.click('#bmenu'); await p.waitForTimeout(150);
  const open1 = await p.$eval('#paneel', e => !e.hidden);
  await p.goBack({ waitUntil:'commit' }).catch(() => {}); await p.waitForTimeout(200);
  console.log('menu opened:', open1, 'closed by back:', await p.$eval('#paneel', e => e.hidden));
  // millionaire: retire
  await toMenu();
  await p.evaluate(() => { G.port = 1; G.cash = 1500000; }); await click('Buy'); await click('Never mind');
  console.log('retire offered:', await ask());
  await click('Retire'); await p.waitForTimeout(200);
  console.log('end:', (await p.$eval('#report', e => e.innerText)).replace(/\n+/g, ' | '));
  await shot('end');
  // landscape + tablet
  await click('Play again');
  await p.fill('#entry input', 'Second Firm'); await click('OK'); await click('2) With five guns'); await toMenu();
  await p.setViewportSize({ width:760, height:360 }); await p.waitForTimeout(300); await shot('landscape');
  await click('Quit trading'); await p.waitForTimeout(200); await shot('landscape_map'); await click('Stay in port');
  const t = await b.newContext({ viewport:{width:800,height:1280}, deviceScaleFactor:1.5, isMobile:true, hasTouch:true });
  const tp = await t.newPage(); await tp.addInitScript(() => localStorage.setItem('taipan.v1', JSON.stringify({ set:{ speed:'fast', sound:false } })));
  await tp.goto(url); await tp.waitForTimeout(200); await tp.fill('#entry input', 'Tablet & Sons'); await tp.locator('#acts button', { hasText:'OK' }).click();
  await tp.waitForTimeout(100); await tp.locator('#acts button', { hasText:'1) With cash' }).click(); await tp.waitForTimeout(300);
  await tp.screenshot({ path: path.join(__dirname, 'shot_tablet.png') });
  // overflow check
  for (const [n, pg] of [['phone', p], ['tablet', tp]]) console.log(n, 'horizontal overflow:', await pg.evaluate(() => document.documentElement.scrollWidth > innerWidth));
  console.log('errors:', errs.length ? errs : 'none');
  await b.close();
})();
