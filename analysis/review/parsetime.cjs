const { chromium } = require('/home/ari/.npm/_npx/e41f203b7505f1fb/node_modules/playwright');
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
(async () => {
  const browser = await chromium.launch();
  const res = { 'local js': [], 'local nojs': [], 'live js': [], 'live nojs': [] };
  for (let r = 0; r < 6; r++) for (const [site, base] of [['local', 'http://localhost:3100'], ['live', 'https://komikomi-service.com']]) for (const js of [true, false]) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, userAgent: UA, javaScriptEnabled: js, serviceWorkers: 'block' });
    await ctx.route('**/*', (rt) => (['GET', 'HEAD'].includes(rt.request().method()) ? rt.continue() : rt.fulfill({ status: 200, body: '{}' })));
    const page = await ctx.newPage();
    await page.goto(base + '/#flow', { waitUntil: 'load' });
    await page.waitForTimeout(800);
    const t = await page.evaluate(() => { const n = performance.getEntriesByType('navigation')[0]; return [Math.round(n.responseEnd), Math.round(n.domInteractive), Math.round(scrollY)]; });
    res[`${site} ${js ? 'js' : 'nojs'}`].push(t);
    await ctx.close();
  }
  await browser.close();
  const med = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
  for (const [k, v] of Object.entries(res)) console.log(k.padEnd(11), 'responseEnd med', med(v.map((x) => x[0])), ' domInteractive med', med(v.map((x) => x[1])), ' all', JSON.stringify(v.map((x) => x[1])), ' finalY', [...new Set(v.map((x) => x[2]))]);
})();
