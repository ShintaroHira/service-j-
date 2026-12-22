const { chromium } = require('/home/ari/.npm/_npx/e41f203b7505f1fb/node_modules/playwright');
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, userAgent: UA, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto('http://localhost:3100/', { waitUntil: 'networkidle' });
  await page.evaluate(async () => { for (let y = 0; y <= document.documentElement.scrollHeight; y += 300) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 100)); } });
  await page.waitForTimeout(1200);
  const info = await page.evaluate(() => [...document.querySelectorAll('a[href="/download"], a[href="/contact"]')].filter((a) => a.getBoundingClientRect().height > 0).map((a) => {
    const t = [...a.querySelectorAll('*')].find((e) => /資料ダウンロード|お問い合わせ|ご相談/.test([...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('')));
    const where = a.closest('header') ? 'header' : a.closest('footer') ? 'footer' : a.closest('dialog') ? 'menu' : 'main';
    const r = a.getBoundingClientRect();
    return `${where} y=${Math.round(r.top + scrollY)} "${(t || a).textContent.trim()}" text ${getComputedStyle(t || a).color} on ${getComputedStyle(a).backgroundColor}`;
  }));
  console.log(info.join('\n'));
  const band = page.locator('p', { hasText: 'まずはお気軽にご相談ください' }).first();
  const box = await band.evaluate((p) => { let n = p; while (n && n.getBoundingClientRect().width < 380) n = n.parentElement; const r = n.getBoundingClientRect(); return [r.top + scrollY, r.height]; });
  await page.evaluate((y) => scrollTo(0, y - 150), box[0]);
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'rv/look/cta-band-390.png' });
  await browser.close();
})();
