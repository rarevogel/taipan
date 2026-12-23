// Fuzz test: presses random buttons for many steps and reports every distinct message and any error.
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const steps = +process.argv[2] || 20000;
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport:{width:390,height:800}, isMobile:true, hasTouch:true });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()) });
  await p.addInitScript(() => localStorage.setItem('taipan.v1', JSON.stringify({ set:{ speed:'instant', sound:false, vibrate:false, theme:'green', scan:false } })));
  await p.goto('file://' + path.resolve(__dirname, '../assets/index.html'));
  const out = await p.evaluate(async (steps) => {
    const seen = {}, rec = t => { const k = t.replace(/[\d,.]+( Million)?/g, '#').slice(0, 60); seen[k] = (seen[k] || 0) + 1 };
    new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.textContent) rec(n.textContent) }).observe(document.getElementById('report'), { childList:true });
    new MutationObserver(() => { const t = document.getElementById('ask').textContent; if (t) rec('? ' + t) }).observe(document.getElementById('ask'), { childList:true, characterData:true, subtree:true });
    let ends = 0, retires = 0, battles = 0, maxYear = 1860, maxCash = 0;
    for (let i = 0; i < steps; i++) {
      await new Promise(r => setTimeout(r, 0));
      if (typeof G !== 'undefined' && G) { maxYear = Math.max(maxYear, G.year); maxCash = Math.max(maxCash, G.cash + G.bank); if (i % 3000 === 1500) G.cash += 2e6; }
      if (document.getElementById('battle').classList.contains('on')) battles++;
      const inp = document.querySelector('#entry input');
      const bs = [...document.querySelectorAll('#acts button:not([disabled])')];
      if (!bs.length) continue;
      if (inp) { inp.value = 'Fuzz ' + i; bs[bs.length - 1].click(); continue; }
      let btn;
      if (document.getElementById('entry')) {
        const quick = [...document.querySelectorAll('#acts .quick button')], r = Math.random();
        if (r < .55 && quick.length) btn = quick[Math.floor(Math.random() * quick.length)];
        else if (r < .85) { const d = String(Math.floor(Math.random() * Math.pow(10, 1 + Math.floor(Math.random() * 5))));
          for (const ch of d) bs.find(x => x.textContent === ch)?.click(); btn = bs.find(x => x.textContent === 'OK'); }
        else btn = bs.find(x => x.textContent === 'Cancel');
      } else {
        const lab = bs.map(x => x.textContent);
        if (lab.some(t => t.startsWith('Play again'))) { ends++; btn = bs[0]; }
        else if (lab.some(t => t.startsWith('Retire')) && Math.random() < .3) { retires++; btn = bs.find(x => x.textContent.startsWith('Retire')); }
        else { const q = bs.find(x => x.textContent.startsWith('Quit trading')); btn = q && Math.random() < .35 ? q : bs[Math.floor(Math.random() * bs.length)]; }
      }
      btn && btn.click();
    }
    return { seen, ends, retires, battles, maxYear, maxCash, stuck: document.getElementById('acts').innerHTML.length === 0 };
  }, steps);
  console.log(`steps ${steps}  game overs ${out.ends}  retire presses ${out.retires}  battle steps ${out.battles}  latest year ${out.maxYear}  max worth ${out.maxCash}`);
  console.log('distinct messages:', Object.keys(out.seen).length);
  for (const [k, v] of Object.entries(out.seen).sort((a, b) => b[1] - a[1])) console.log(String(v).padStart(6), k);
  console.log('errors:', errs.length ? [...new Set(errs)] : 'none');
  await b.close();
})();
