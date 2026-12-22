const { chromium } = require('/home/ari/.npm/_npx/e41f203b7505f1fb/node_modules/playwright');
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
(async () => {
  const browser = await chromium.launch();
  for (let r = 0; r < 4; r++) for (const [site, base] of r % 2 ? [['local', 'http://localhost:3100'], ['live', 'https://komikomi-service.com']] : [['live', 'https://komikomi-service.com'], ['local', 'http://localhost:3100']]) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, userAgent: UA, serviceWorkers: 'block' });
    await ctx.route('**/*', (rt) => (['GET', 'HEAD'].includes(rt.request().method()) ? rt.continue() : rt.fulfill({ status: 200, body: '{}' })));
    await ctx.addInitScript(() => {
      window.__chg = [];
      let last = null;
      const label = () => {
        const host = document.querySelector('sd-carousel') || document.querySelector('[class*="carousel"]');
        if (!host) return null;
        const b = host.getBoundingClientRect();
        // the slide painted on top at the centre: walk all elements there, pointer-events or not
        const cands = [...host.querySelectorAll('[role="img"][aria-label], img[alt]')].filter((e) => { const q = e.getBoundingClientRect(); return q.width > 0 && q.left <= b.x + b.width / 2 && q.right >= b.x + b.width / 2; });
        // topmost by z-order: the element whose closest positioned ancestor chain has the highest z-index and later DOM order
        const z = (e) => { let s = 0, f = 1; for (let n = e; n && n !== host; n = n.parentElement) { const zi = parseInt(getComputedStyle(n).zIndex); if (!isNaN(zi)) s += zi * f; f *= 0.001; } return s; };
        cands.sort((a, c) => z(c) - z(a));
        return cands[0] ? (cands[0].getAttribute('aria-label') || cands[0].getAttribute('alt')) : '?';
      };
      const poll = () => { const l = label(); if (l && l !== last) { window.__chg.push([Math.round(performance.now()), l]); last = l; } if (performance.now() < 9000) setTimeout(poll, 25); };
      poll();
    });
    const page = await ctx.newPage();
    await page.goto(base + '/', { waitUntil: 'load' });
    await page.waitForTimeout(9000 - 0);
    const res = await page.evaluate(() => ({ dcl: Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventStart), load: Math.round(performance.getEntriesByType('navigation')[0].loadEventStart), chg: window.__chg }));
    const t = res.chg.map((c) => c[0]);
    console.log(r, site.padEnd(5), 'DCL', res.dcl, 'load', res.load, 'changes at', JSON.stringify(t), ' first change - DCL =', t[1] != null ? t[1] - res.dcl : null, ' gaps', JSON.stringify(t.slice(2).map((x, i) => x - t[i + 1])), ' labels', res.chg.length);
    await ctx.close();
  }
  await browser.close();
})();
