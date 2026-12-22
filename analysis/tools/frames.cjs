// Frame-by-frame animation curves, triggered in-page (no driver latency).
// usage: node tools/frames.cjs BASE OUT.json
const { chromium } = require('/home/ari/.npm/_npx/e41f203b7505f1fb/node_modules/playwright');
const fs = require('fs');
const [base, out] = process.argv.slice(2);
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const R = {};

// Samples fn() every animation frame for ms milliseconds after trigger().
const sampler = `window.__sample = (trigger, fn, ms) => new Promise((resolve) => {
  const out = []; let t0;
  const tick = () => { const t = performance.now() - t0; out.push([Math.round(t), fn()]); if (t < ms) requestAnimationFrame(tick); else resolve(out); };
  // trigger at the start of a frame, so both sites start in the same vsync phase
  requestAnimationFrame(() => { t0 = performance.now(); trigger(); requestAnimationFrame(tick); });
});`;

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 900 }, userAgent: UA, serviceWorkers: 'block' });
  await ctx.route('**/*', (r) => (['GET', 'HEAD'].includes(r.request().method()) ? r.continue() : r.fulfill({ status: 200, body: '{}' })));
  const page = await ctx.newPage();
  await page.addInitScript(sampler);
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // menu open, then close with Escape
  const opacity = `() => { const c = document.querySelector('dialog .modal-container'); return c ? +(+getComputedStyle(c).opacity).toFixed(3) : null; }`;
  R.menuOpen = await page.evaluate(`window.__sample(() => [...document.querySelectorAll('header button')].find((b) => b.textContent.includes('clear_all')).click(), ${opacity}, 520)`);
  await page.waitForTimeout(300);
  R.menuEscape = await page.evaluate(`window.__sample(() => (document.activeElement || document.body).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })), ${opacity}, 560)`);
  await page.waitForTimeout(300);

  // FAQ (desktop width)
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.evaluate(() => document.querySelector('.toggle button[aria-expanded]').scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(1200);
  const faq = `() => { const b = document.querySelector('.toggle button[aria-expanded]'); const c = document.getElementById(b.getAttribute('aria-controls')); const m = new DOMMatrix(getComputedStyle(b.querySelector('.material-icons')).transform); return [+c.getBoundingClientRect().height.toFixed(1), Math.round(Math.atan2(m.b, m.a) * 180 / Math.PI)]; }`;
  R.faqOpen = await page.evaluate(`window.__sample(() => document.querySelector('.toggle button[aria-expanded]').click(), ${faq}, 700)`);
  await page.waitForTimeout(300);
  R.faqClose = await page.evaluate(`window.__sample(() => document.querySelector('.toggle button[aria-expanded]').click(), ${faq}, 700)`);

  // carousel: positions of the slides through one autoplay change
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);
  R.carousel = await page.evaluate(`new Promise((resolve) => {
    const host = document.querySelector('sd-carousel') || document.querySelector('[class*="carousel"]');
    const slides = () => [...host.querySelectorAll('[role="img"][aria-label], img[alt]')].filter((e) => e.getClientRects().length);
    const hr = host.getBoundingClientRect();
    const read = () => slides().map((e) => { const r = e.getBoundingClientRect(); return [(e.getAttribute('aria-label') || e.getAttribute('alt')).slice(0, 6), Math.round(r.x - hr.x), +r.width.toFixed(1), +(+getComputedStyle(e).opacity).toFixed(2)]; }).filter((s) => s[1] > -hr.width && s[1] < hr.width);
    let prev = JSON.stringify(read()), start = null; const out = []; const t0 = performance.now();
    const tick = () => { const now = performance.now(); const cur = read(); const s = JSON.stringify(cur);
      if (start === null && s !== prev) start = now;
      if (start !== null) out.push([Math.round(now - start), cur]);
      prev = s;
      if ((start !== null && now - start > 1500) || now - t0 > 7000) resolve(out); else requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  })`);
  fs.writeFileSync(out, JSON.stringify(R));
  await browser.close();
  console.log('done', out);
})().catch((e) => { console.error(e); process.exit(1); });
