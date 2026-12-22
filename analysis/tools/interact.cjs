// Behaviour checks run identically on the live site and the rebuild.
// usage: node tools/interact.cjs BASE OUT.json
// SAFETY: every request that is not GET/HEAD is answered locally (never sent),
// and service workers are blocked, so no form data ever reaches a server.
const { chromium } = require('/home/ari/.npm/_npx/e41f203b7505f1fb/node_modules/playwright');
const fs = require('fs');
const [base, out] = process.argv.slice(2);
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const R = {};

async function newPage(browser, width, extra = {}) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, userAgent: UA, serviceWorkers: 'block', ...extra });
  const sent = [];
  await ctx.route('**/*', (route) => {
    const req = route.request();
    if (req.method() === 'GET' || req.method() === 'HEAD') return route.continue();
    sent.push({ method: req.method(), url: req.url(), headers: req.headers(), body: req.postData() });
    return route.fulfill({ status: ctx.__failPosts ? 500 : 200, contentType: 'application/json', body: '{}' });
  });
  const page = await ctx.newPage();
  page.on('dialog', (d) => { (ctx.__dialogs ||= []).push(d.message()); d.dismiss(); });
  return { ctx, page, sent };
}

const focusDesc = (page) => page.evaluate(() => {
  const a = document.activeElement;
  if (!a) return null;
  return `${a.tagName.toLowerCase()}${a.textContent ? ':' + a.textContent.trim().replace(/\s+/g, ' ').slice(0, 20) : ''}`;
});

(async () => {
  const browser = await chromium.launch();

  const ONLY = process.env.ONLY || '';
  const HW = +(process.env.HOVER_WIDTH || 1440);
  // ---------- menu (mobile header) ----------
  if (!ONLY || ONLY === 'menu') {
    const { ctx, page } = await newPage(browser, 390);
    await page.goto(base + '/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(800);
    const burger = page.locator('header button', { hasText: 'clear_all' }).first();
    const dlg = page.locator('dialog').first();
    const state = async () => page.evaluate(() => {
      const d = document.querySelector('dialog');
      const c = d.querySelector('.modal-container');
      const b = d.querySelector('.modal-backdrop');
      return { open: d.open, display: getComputedStyle(d).display, containerOpacity: c && +(+getComputedStyle(c).opacity).toFixed(2), containerTransform: c && getComputedStyle(c).transform, backdropOpacity: b && +(+getComputedStyle(b).opacity).toFixed(2), scrollY: Math.round(scrollY) };
    });
    const m = {};
    await burger.click();
    m.t0 = await state();
    await page.waitForTimeout(200); m.t200 = await state();
    await page.waitForTimeout(400); m.t600 = await state();
    m.focusAfterOpen = await focusDesc(page);
    m.panelRect = await page.evaluate(() => { const p = [...document.querySelectorAll('dialog *')].find((e) => /お問い合わせ/.test(e.textContent) && e.querySelector('ul')); const r = p && p.getBoundingClientRect(); return r && [r.x, r.y, r.width, r.height].map((v) => Math.round(v)); });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(100); m.escT100 = await state();
    await page.waitForTimeout(600); m.escT700 = await state();
    m.focusAfterEsc = await focusDesc(page);
    // click beside the panel (on the backdrop area, left side, below the panel)
    await burger.click(); await page.waitForTimeout(700);
    await page.mouse.click(20, 880); await page.waitForTimeout(700);
    m.afterBackdropClick = await state();
    // close button
    await burger.click(); await page.waitForTimeout(700);
    await dlg.locator('button', { hasText: 'close' }).first().click(); await page.waitForTimeout(700);
    m.afterCloseButton = await state();
    m.focusAfterCloseButton = await focusDesc(page);
    // a section link inside the menu
    await burger.click(); await page.waitForTimeout(700);
    await dlg.locator('a[href="/#feature"]').first().click(); await page.waitForTimeout(1500);
    m.afterLinkClick = await state();
    m.featureTop = await page.evaluate(() => Math.round(document.getElementById('feature').getBoundingClientRect().top));
    R.menu = m;
    await ctx.close();
  }

  // ---------- FAQ toggle ----------
  if (!ONLY || ONLY === 'faq') {
    const { ctx, page } = await newPage(browser, 1440);
    await page.goto(base + '/', { waitUntil: 'networkidle' });
    const btn = page.locator('.toggle button[aria-expanded]').first();
    await btn.scrollIntoViewIfNeeded(); await page.waitForTimeout(800);
    const st = async () => page.evaluate(() => {
      const b = document.querySelector('.toggle button[aria-expanded]');
      const c = document.getElementById(b.getAttribute('aria-controls'));
      const arrow = b.querySelector('.material-icons');
      return { expanded: b.getAttribute('aria-expanded'), height: +c.getBoundingClientRect().height.toFixed(1), inert: c.inert, ariaHidden: c.getAttribute('aria-hidden'), arrow: getComputedStyle(arrow).rotate + ' ' + getComputedStyle(arrow).transform };
    });
    const f = { t0: await st() };
    await btn.click();
    f.open50 = await st(); await page.waitForTimeout(150); f.open200 = await st(); await page.waitForTimeout(700); f.open900 = await st();
    await btn.click();
    f.close50 = await st(); await page.waitForTimeout(150); f.close200 = await st(); await page.waitForTimeout(700); f.close900 = await st();
    await btn.focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(900); f.enter = await st();
    await page.keyboard.press('Space'); await page.waitForTimeout(900); f.space = await st();
    R.faq = f;
    await ctx.close();
  }

  // ---------- carousel timing ----------
  if (!ONLY || ONLY === 'carousel') {
    const { ctx, page } = await newPage(browser, 1440);
    await page.goto(base + '/', { waitUntil: 'networkidle' });
    const t0 = Date.now();
    const seq = [];
    let last = null;
    while (Date.now() - t0 < 10500) {
      const label = await page.evaluate(() => {
        const host = document.querySelector('sd-carousel') || document.querySelector('[class*="carousel"]');
        if (!host) return 'no-carousel';
        const r = host.getBoundingClientRect();
        const els = document.elementsFromPoint(r.x + r.width / 2, r.y + r.height / 2);
        for (const e of els) {
          const l = e.getAttribute('aria-label') || e.getAttribute('alt');
          if (l) return l;
          const im = e.querySelector && e.querySelector('[role="img"][aria-label], img[alt]');
          if (im && host.contains(e)) return im.getAttribute('aria-label') || im.getAttribute('alt');
        }
        return '?';
      });
      if (label !== last) { seq.push([Math.round((Date.now() - t0) / 100) / 10, label]); last = label; }
      await page.waitForTimeout(100);
    }
    R.carousel = seq;
    await ctx.close();
  }

  // ---------- hover states ----------
  for (const path of (!ONLY || ONLY === 'hover') ? ['/', '/contact', '/download', '/download/thanks'] : []) {
    const { ctx, page } = await newPage(browser, HW);
    await page.goto(base + path, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.querySelectorAll('a.apps-studio-banner').forEach((a) => a.remove()));
    const count = await page.evaluate(() => {
      window.__targets = [...document.querySelectorAll('a, button, label:has(input)')].filter((e) => !e.closest('dialog') && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden');
      return window.__targets.length;
    });
    const res = [];
    for (let i = 0; i < count; i++) {
      const snap = () => page.evaluate((i) => {
        const t = window.__targets[i];
        const props = ['color', 'backgroundColor', 'transform', 'translate', 'scale', 'boxShadow', 'opacity', 'borderTopColor', 'textDecorationLine', 'filter'];
        return [t, ...t.querySelectorAll('*')].map((e) => { const cs = getComputedStyle(e); return Object.fromEntries(props.map((p) => [p, cs[p]])); });
      }, i);
      const label = await page.evaluate((i) => { const t = window.__targets[i]; return `${t.tagName.toLowerCase()} ${t.textContent.trim().replace(/\s+/g, ' ').slice(0, 24)}`; }, i);
      await page.evaluate((i) => window.__targets[i].scrollIntoView({ block: 'center' }), i);
      await page.mouse.move(5, 5); await page.waitForTimeout(450);
      const before = await snap();
      const box = await page.evaluate((i) => { const r = window.__targets[i].getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, i);
      await page.mouse.move(box[0], box[1]); await page.waitForTimeout(600);
      const after = await snap();
      const changes = [];
      before.forEach((b, k) => { for (const p in b) if (after[k] && b[p] !== after[k][p]) changes.push(`${k}.${p}: ${b[p]} → ${after[k][p]}`); });
      res.push({ label, changes });
    }
    R['hover' + path] = res;
    await ctx.close();
  }

  // ---------- forms (payload captured, never sent) ----------
  for (const [path, fill] of (ONLY && ONLY !== 'forms') ? [] : [
    ['/contact', async (page) => {
      const inputs = page.locator('form input[type="text"], form input[type="email"], form input[type="tel"]');
      const vals = ['テスト株式会社', 'テスト太郎', 'test@example.com', '000-0000-0000'];
      for (let k = 0; k < 4; k++) await inputs.nth(k).fill(vals[k]);
      await page.locator('form label', { hasText: '導入について' }).first().click();
      await page.locator('form textarea').first().fill('テスト本文');
    }],
    ['/download', async (page) => {
      const inputs = page.locator('form input[type="text"], form input[type="email"], form input[type="tel"]');
      const vals = ['テスト株式会社', 'テスト太郎', 'test@example.com', '000-0000-0000'];
      for (let k = 0; k < 4; k++) await inputs.nth(k).fill(vals[k]);
      await page.locator('form input[type="checkbox"]').first().check();
    }],
  ]) {
    for (const fail of [false, true]) {
      const { ctx, page, sent } = await newPage(browser, 1440);
      ctx.__failPosts = fail;
      await page.goto(base + path, { waitUntil: 'networkidle' });
      await fill(page);
      await page.locator('form button', { hasText: '入力内容を送信する' }).first().click();
      await page.waitForTimeout(2500);
      const parsed = sent.map((s) => { let body = s.body; try { body = JSON.parse(s.body); } catch {} return { method: s.method, path: new URL(s.url).pathname, contentType: s.headers['content-type'], body }; });
      R[`form${path}${fail ? ' (server error)' : ''}`] = { sent: parsed, urlAfter: new URL(page.url()).pathname, dialogs: ctx.__dialogs || [], submitDisabled: await page.locator('form button', { hasText: '入力内容を送信する' }).first().isDisabled().catch(() => 'n/a') };
      await ctx.close();
    }
  }

  fs.writeFileSync(out, JSON.stringify(R, null, 1));
  await browser.close();
  console.log('done', out);
})().catch((e) => { console.error(e); process.exit(1); });
