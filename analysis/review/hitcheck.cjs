const { chromium } = require('/home/ari/.npm/_npx/e41f203b7505f1fb/node_modules/playwright');
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
(async () => {
  const browser = await chromium.launch();
  for (const [path, pts] of [['/', [[0.5, 0.35], [0.75, 0.3], [0.25, 0.45]]], ['/contact', [[0.5, 0.12], [0.15, 0.1]]], ['/download', [[0.5, 0.12]]], ['/contact/thanks', [[0.5, 0.15]]]]) for (const w of [1440, 390]) {
    const rows = [];
    for (const [site, base] of [['live', 'https://komikomi-service.com'], ['local', 'http://localhost:3100']]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, userAgent: UA, reducedMotion: 'reduce', serviceWorkers: 'block' });
      await ctx.route('**/*', (rt) => (['GET', 'HEAD'].includes(rt.request().method()) ? rt.continue() : rt.fulfill({ status: 200, body: '{}' })));
      await ctx.addInitScript(() => { const si = window.setInterval; window.setInterval = (fn, ms, ...a) => (ms >= 2000 ? 0 : si(fn, ms, ...a)); });
      const page = await ctx.newPage();
      await page.goto(base + path, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.querySelectorAll('.apps-studio-banner').forEach((a) => a.remove()));
      await page.waitForTimeout(800);
      const r = [];
      for (const [fx, fy] of pts) {
        const x = Math.round(w * fx), y = Math.round(900 * fy);
        const info = await page.evaluate(([x, y]) => {
          const el = document.elementFromPoint(x, y);
          const stack = document.elementsFromPoint(x, y).filter((e) => e.tagName === 'IMG').length;
          const cs = getComputedStyle(el);
          return { tag: el.tagName, cursor: cs.cursor, imgUnderPointer: el.tagName === 'IMG', imgsInHitStack: stack, text: (el.innerText || '').trim().slice(0, 20) };
        }, [x, y]);
        // try a drag from the point: does a dragstart fire?
        const dragged = await page.evaluate(() => new Promise((res) => { let d = false; const h = () => { d = true; }; addEventListener('dragstart', h, { once: true }); window.__dr = () => { removeEventListener('dragstart', h); res(d); }; }).then((v) => v) && null);
        await page.evaluate(() => { window.__drag = false; addEventListener('dragstart', () => { window.__drag = true; }, { once: true }); });
        await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + 40, y + 30, { steps: 6 }); await page.mouse.move(x + 80, y + 60, { steps: 6 }); await page.mouse.up();
        info.dragstart = await page.evaluate(() => window.__drag);
        info.selection = await page.evaluate(() => getSelection().toString().length);
        await page.evaluate(() => getSelection().removeAllRanges());
        r.push(`${info.tag}${info.imgsInHitStack ? '(img in stack)' : ''} cursor=${info.cursor} drag=${info.dragstart} sel=${info.selection} "${info.text}"`);
      }
      rows.push([site, r]);
      await ctx.close();
    }
    const same = JSON.stringify(rows[0][1]) === JSON.stringify(rows[1][1]);
    console.log(`${path}@${w}: ${same ? 'SAME' : 'DIFF'}`);
    for (const [s, r] of rows) console.log('  ', s.padEnd(5), r.join(' | '));
  }
  await browser.close();
})();
