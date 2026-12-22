// Independent review checks, run identically on the live site and the rebuild.
// usage: ONLY=inventory,appear,anchors,hashload,validation,hover,swipe node review.cjs BASE OUT.json
// SAFETY: every request that is not GET/HEAD is answered locally (never sent); service workers blocked.
const { chromium } = require('/home/ari/.npm/_npx/e41f203b7505f1fb/node_modules/playwright');
const fs = require('fs');
const [base, out] = process.argv.slice(2);
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
const want = (k) => !ONLY.length || ONLY.includes(k);
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const PAGES = ['/', '/contact', '/download', '/contact/thanks', '/download/thanks', '/zz-review-404'];
const R = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, 'utf8')) : {};
const save = () => fs.writeFileSync(out, JSON.stringify(R, null, 1));

async function open(browser, width, extra = {}) {
  const ctx = await browser.newContext({ viewport: { width, height: width < 600 ? 844 : 900 }, userAgent: UA, serviceWorkers: 'block', ...extra });
  const sent = [];
  await ctx.route('**/*', (route) => {
    const req = route.request();
    if (req.method() === 'GET' || req.method() === 'HEAD') return route.continue();
    sent.push({ method: req.method(), url: req.url() });
    return route.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
  });
  const page = await ctx.newPage();
  const log = { console: [], pageErrors: [], failed: [], bad: [], hosts: new Set(), dialogs: [] };
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) log.console.push(`${m.type()}: ${m.text().slice(0, 300)}`); });
  page.on('pageerror', (e) => log.pageErrors.push(String(e).slice(0, 300)));
  page.on('requestfailed', (r) => log.failed.push(`${r.failure()?.errorText} ${r.url().slice(0, 150)}`));
  page.on('response', (r) => { if (r.status() >= 400) log.bad.push(`${r.status()} ${r.url().slice(0, 150)}`); });
  page.on('request', (r) => { try { log.hosts.add(new URL(r.url()).host); } catch {} });
  page.on('dialog', (d) => { log.dialogs.push(d.message()); d.dismiss(); });
  return { ctx, page, sent, log };
}

const scrollThrough = async (page, step = 300, wait = 120) => {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += step) { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(wait); }
};
const removeBanner = (page) => page.evaluate(() => document.querySelectorAll('.apps-studio-banner').forEach((a) => a.remove()));

(async () => {
  const browser = await chromium.launch();

  // ---------- 1. inventory + console/network health ----------
  if (want('inventory')) {
    R.inventory = {};
    for (const w of [1440, 390]) for (const path of PAGES) {
      const { ctx, page, log } = await open(browser, w);
      const resp = await page.goto(base + path, { waitUntil: 'networkidle' });
      await scrollThrough(page); await page.waitForTimeout(1500);
      const inv = await page.evaluate(() => {
        const skip = (e) => e.closest('.apps-studio-banner, script, style, noscript, template');
        const vis = (e) => !!e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' && !e.closest('[aria-hidden="true"]');
        const txt = (e) => (e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 50);
        const attrs = (e, names) => Object.fromEntries(names.filter((n) => e.hasAttribute(n)).map((n) => [n, e.getAttribute(n)]));
        const q = (s) => [...document.querySelectorAll(s)].filter((e) => !skip(e));
        const where = (e) => (e.closest('dialog') ? 'dialog' : e.closest('header') ? 'header' : e.closest('footer') ? 'footer' : 'main');
        return {
          title: document.title, lang: document.documentElement.lang, dir: document.documentElement.dir,
          headings: q('h1,h2,h3,h4,h5,h6').map((e) => `${e.tagName} ${txt(e)}`),
          links: q('a').map((e) => ({ t: txt(e), where: where(e), vis: vis(e), ...attrs(e, ['href', 'target', 'rel', 'aria-label', 'title', 'tabindex', 'download', 'hreflang', 'type']) })),
          images: q('img').map((e) => ({ alt: e.getAttribute('alt'), where: where(e), vis: vis(e), ratio: e.naturalWidth ? +(e.naturalWidth / e.naturalHeight).toFixed(2) : null, complete: e.complete && e.naturalWidth > 0, ...attrs(e, ['title', 'role', 'aria-hidden']) })),
          ariaImages: q('[role="img"]').map((e) => e.getAttribute('aria-label')),
          controls: q('input,textarea,select,button').map((e) => ({ tag: e.tagName.toLowerCase(), t: txt(e), where: where(e), labels: e.labels ? [...e.labels].map(txt) : null, ...attrs(e, ['type', 'name', 'required', 'placeholder', 'autocomplete', 'maxlength', 'minlength', 'pattern', 'inputmode', 'value', 'checked', 'disabled', 'readonly', 'aria-label', 'aria-expanded', 'aria-controls', 'aria-haspopup', 'aria-required', 'aria-describedby', 'tabindex', 'rows', 'cols', 'spellcheck', 'autocapitalize', 'multiple', 'accept', 'min', 'max', 'step', 'title', 'enterkeyhint', 'autofocus']) })),
          forms: q('form').map((e) => attrs(e, ['action', 'method', 'novalidate', 'autocomplete', 'enctype', 'name', 'target', 'accept-charset'])),
          ids: q('[id]').map((e) => e.id).filter((id) => !/^(«|:r|_R|radix|__next)/.test(id)),
          roles: q('[role]').map((e) => `${e.tagName.toLowerCase()}[role=${e.getAttribute('role')}]`),
          ariaLive: q('[aria-live]').map((e) => e.getAttribute('aria-live')),
          tags: Object.fromEntries(['header', 'nav', 'main', 'footer', 'section', 'article', 'aside', 'dialog', 'form', 'ul', 'ol', 'li', 'dl', 'table', 'p', 'h1', 'h2', 'h3', 'h4', 'label', 'fieldset', 'legend', 'iframe', 'video', 'svg', 'picture', 'br'].map((t) => [t, q(t).length])),
          bodyText: document.body.innerText.replace(/\s+/g, ' ').trim(),
          docTitle: document.title,
          scrollHeight: document.documentElement.scrollHeight,
        };
      });
      inv.status = resp.status();
      inv.health = { console: log.console, pageErrors: log.pageErrors, failed: log.failed, bad: log.bad, hosts: [...log.hosts].sort() };
      R.inventory[`${path}@${w}`] = inv;
      await ctx.close();
    }
    save();
  }

  // ---------- 2. scroll-in animations ----------
  if (want('appear')) {
    R.appear = {};
    for (const w of [1440, 390]) for (const path of PAGES) {
      // (a) start states: stop the observers so every .appear element stays in its start state
      {
        const { ctx, page } = await open(browser, w);
        await page.addInitScript(() => { window.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} takeRecords() { return []; } }; });
        await page.goto(base + path, { waitUntil: 'networkidle' }); await page.waitForTimeout(1500);
        R.appear[`${path}@${w} start`] = await page.evaluate(() => [...document.querySelectorAll('.appear')].filter((e) => !e.closest('dialog, .apps-studio-banner')).map((e) => {
          const cs = getComputedStyle(e); const r = e.getBoundingClientRect();
          return { top: Math.round(r.top + scrollY), h: Math.round(r.height), opacity: cs.opacity, translate: cs.translate, transform: cs.transform, scale: cs.scale, rotate: cs.rotate, filter: cs.filter, tp: cs.transitionProperty, td: cs.transitionDuration, tf: cs.transitionTimingFunction, tdl: cs.transitionDelay };
        }));
        await ctx.close();
      }
      // (b) when each element is revealed: relative to the load event, and the scroll position
      {
        const { ctx, page } = await open(browser, w);
        await page.addInitScript(() => {
          window.__rev = [];
          addEventListener('load', () => { window.__loadAt = performance.now(); }, { once: true });
          document.addEventListener('DOMContentLoaded', () => {
            window.__els = [...document.querySelectorAll('.appear')].filter((e) => !e.closest('dialog, .apps-studio-banner'));
            new MutationObserver((ms) => { for (const m of ms) if (/\bappear\b/.test(m.oldValue || '') && !m.target.classList.contains('appear') && window.__els.includes(m.target)) window.__rev.push([window.__els.indexOf(m.target), performance.now(), Math.round(scrollY)]); })
              .observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true });
          });
        });
        await page.goto(base + path, { waitUntil: 'load' }); await page.waitForTimeout(1500);
        const atLoad = await page.evaluate(() => window.__rev.map(([i, t]) => [i, Math.round(t - window.__loadAt)]));
        const total = await page.evaluate(() => window.__els.length);
        const h = await page.evaluate(() => document.documentElement.scrollHeight);
        for (let y = 0; y <= h; y += 40) { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(90); }
        await page.waitForTimeout(500);
        const rev = await page.evaluate(() => window.__rev.map(([i, , y]) => [i, y]));
        const never = await page.evaluate(() => window.__els.map((e, i) => (e.classList.contains('appear') ? i : -1)).filter((i) => i >= 0));
        R.appear[`${path}@${w} reveal`] = { total, beforeScroll: atLoad, scrollAtReveal: rev, neverRevealed: never };
        await ctx.close();
      }
    }
    save();
  }

  // ---------- 3. hash links: where a click lands ----------
  if (want('anchors')) {
    R.anchors = {};
    for (const w of [1440, 390]) for (const path of PAGES) {
      // list the hash links once
      let list;
      {
        const { ctx, page } = await open(browser, w);
        await page.goto(base + path, { waitUntil: 'networkidle' });
        list = await page.evaluate(() => {
          const seen = new Set(); const outl = [];
          for (const a of document.querySelectorAll('a[href*="#"]')) {
            if (a.closest('.apps-studio-banner')) continue;
            const where = a.closest('dialog') ? 'dialog' : a.closest('header') ? 'header' : a.closest('footer') ? 'footer' : 'main';
            const key = where + ' ' + a.getAttribute('href');
            if (seen.has(key)) continue; seen.add(key);
            outl.push({ where, href: a.getAttribute('href'), n: [...document.querySelectorAll('a')].filter((x) => !x.closest('.apps-studio-banner')).indexOf(a) });
          }
          return outl;
        });
        await ctx.close();
      }
      const res = [];
      for (const item of list) {
        const { ctx, page } = await open(browser, w);
        await page.goto(base + path, { waitUntil: 'networkidle' }); await removeBanner(page); await page.waitForTimeout(1200);
        // scroll a little so that "from here" matters, as a visitor would
        await page.evaluate(() => window.scrollTo(0, 600)); await page.waitForTimeout(600);
        const visible = await page.evaluate((n) => { const a = [...document.querySelectorAll('a')].filter((x) => !x.closest('.apps-studio-banner'))[n]; return !!a.getClientRects().length && getComputedStyle(a).visibility !== 'hidden'; }, item.n);
        if (!visible && item.where === 'dialog') {
          const burger = page.locator('header button', { hasText: 'clear_all' }).first();
          if (!(await burger.isVisible())) { res.push({ ...item, visible, skipped: 'menu button not shown at this width' }); await ctx.close(); continue; }
          await burger.click(); await page.waitForTimeout(700);
        }
        const target = page.locator('a').filter({ hasNot: page.locator('.apps-studio-banner') });
        let clicked = true;
        try { await page.evaluate((n) => { window.__a = [...document.querySelectorAll('a')].filter((x) => !x.closest('.apps-studio-banner'))[n]; }, item.n); const box = await page.evaluate(() => { const r = window.__a.getBoundingClientRect(); return r.width ? [r.x + r.width / 2, r.y + r.height / 2] : null; });
          if (!box) clicked = false; else { await page.evaluate(() => window.__a.scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(300); const b2 = await page.evaluate(() => { const r = window.__a.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }); await page.mouse.click(b2[0], b2[1]); }
        } catch (e) { clicked = 'error ' + e.message.slice(0, 80); }
        await page.waitForTimeout(2500);
        const st = await page.evaluate(() => { const id = decodeURIComponent(location.hash.slice(1)); const t = id && document.getElementById(id); return { url: location.pathname + location.hash, scrollY: Math.round(scrollY), targetTop: t ? Math.round(t.getBoundingClientRect().top) : null, dialogOpen: !!document.querySelector('dialog[open]') }; });
        res.push({ ...item, visible, clicked, ...st });
        await ctx.close();
      }
      R.anchors[`${path}@${w}`] = res;
    }
    save();
  }

  // ---------- 4. landing on a page with a #hash ----------
  if (want('hashload')) {
    R.hashload = {};
    for (const w of [1440, 390]) for (const hash of ['support', 'feature', 'flow', 'price', 'faq']) {
      const { ctx, page } = await open(browser, w);
      await page.addInitScript(() => { window.__ys = []; const t0 = performance.now(); const tick = () => { window.__ys.push([Math.round(performance.now() - t0), Math.round(scrollY)]); if (performance.now() - t0 < 3500) requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
      await page.goto(base + '/#' + hash, { waitUntil: 'load' }); await page.waitForTimeout(3600);
      const ys = await page.evaluate(() => window.__ys);
      const exists = await page.evaluate((h) => !!document.getElementById(h), hash);
      // compress: first time scrollY is non-zero, distinct values count, final
      const firstNZ = ys.find(([, y]) => y > 0);
      const distinct = [...new Set(ys.map(([, y]) => y))];
      const final = await page.evaluate((h) => { const t = document.getElementById(h); return { scrollY: Math.round(scrollY), targetTop: t ? Math.round(t.getBoundingClientRect().top) : null }; }, hash);
      R.hashload[`#${hash}@${w}`] = { exists, firstNonZeroAt: firstNZ ? firstNZ[0] : null, distinctPositions: distinct.length, glide: distinct.length > 3, ...final };
      await ctx.close();
    }
    save();
  }

  // ---------- 5. form validation (nothing is ever sent) ----------
  if (want('validation')) {
    R.validation = {};
    const snap = (page) => page.evaluate(() => ({
      active: (() => { const a = document.activeElement; return a ? `${a.tagName.toLowerCase()}[${a.getAttribute('name') || a.getAttribute('type') || ''}]` : null; })(),
      fields: [...document.querySelectorAll('form input, form textarea, form select')].map((e) => `${e.getAttribute('name') || e.type}:${e.validity.valid ? 'ok' : 'INVALID'}:${e.validationMessage}`),
      url: location.pathname, scrollY: Math.round(scrollY),
    }));
    const submit = (page) => page.locator('form button', { hasText: '入力内容を送信する' }).first().click();
    for (const path of ['/contact', '/download']) for (const w of [1440, 390]) {
      const steps = {};
      const { ctx, page, sent, log } = await open(browser, w);
      await page.goto(base + path, { waitUntil: 'networkidle' }); await removeBanner(page); await page.waitForTimeout(800);
      await submit(page); await page.waitForTimeout(1200); steps.empty = await snap(page);
      const inputs = page.locator('form input[type="text"], form input[type="email"], form input[type="tel"]');
      const n = await inputs.count();
      steps.textInputCount = n;
      const vals = ['テスト株式会社', 'テスト太郎', 'not-an-email', '000-0000-0000'];
      for (let k = 0; k < Math.min(n, 4); k++) await inputs.nth(k).fill(vals[k]);
      await submit(page); await page.waitForTimeout(1200); steps.badEmail = await snap(page);
      await page.locator('form input[type="email"]').first().fill('test@example.com');
      await submit(page); await page.waitForTimeout(1200); steps.withoutTopicOrConsent = await snap(page);
      steps.requestsSent = sent.map((s) => `${s.method} ${new URL(s.url).pathname}`);
      steps.dialogs = log.dialogs;
      R.validation[`${path}@${w}`] = steps;
      await ctx.close();
    }
    save();
  }

  // ---------- 6. hover states (pages and widths not covered before) ----------
  if (want('hover')) {
    R.hover = R.hover || {};
    const runs = [];
    for (const w of (process.env.HOVER_WIDTHS || '500,350').split(',').map(Number)) for (const path of PAGES) runs.push([w, path]);
    for (const w of [1440, 1100, 860]) for (const path of ['/contact/thanks', '/zz-review-404']) runs.push([w, path]);
    for (const [w, path] of runs) {
      const { ctx, page } = await open(browser, w);
      await page.goto(base + path, { waitUntil: 'networkidle' }); await removeBanner(page);
      const count = await page.evaluate(() => {
        window.__targets = [...document.querySelectorAll('a, button, label:has(input)')].filter((e) => !e.closest('dialog') && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden');
        return window.__targets.length;
      });
      const res = [];
      for (let i = 0; i < count; i++) {
        const snapS = () => page.evaluate((i) => {
          const t = window.__targets[i];
          const props = ['color', 'backgroundColor', 'transform', 'translate', 'scale', 'boxShadow', 'opacity', 'borderTopColor', 'textDecorationLine', 'filter', 'cursor'];
          return [t, ...t.querySelectorAll('*')].map((e) => { const cs = getComputedStyle(e); return Object.fromEntries(props.map((p) => [p, cs[p]])); });
        }, i);
        const label = await page.evaluate((i) => { const t = window.__targets[i]; return `${t.tagName.toLowerCase()} ${t.textContent.trim().replace(/\s+/g, ' ').slice(0, 24)}`; }, i);
        await page.evaluate((i) => window.__targets[i].scrollIntoView({ block: 'center' }), i);
        await page.mouse.move(2, 2); await page.waitForTimeout(450);
        const before = await snapS();
        const box = await page.evaluate((i) => { const r = window.__targets[i].getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, i);
        await page.mouse.move(box[0], box[1]); await page.waitForTimeout(600);
        const after = await snapS();
        const changes = [];
        before.forEach((b, k) => { for (const p in b) if (after[k] && b[p] !== after[k][p]) changes.push(`${k}.${p}: ${b[p]} → ${after[k][p]}`); });
        res.push({ label, cursor: before[0].cursor, changes });
      }
      R.hover[`${path}@${w}`] = res;
      await ctx.close();
    }
    save();
  }

  // ---------- 7. carousel swipe (touch) ----------
  if (want('swipe')) {
    R.swipe = {};
    for (const w of [390, 1440]) {
      const { ctx, page } = await open(browser, w, { hasTouch: true, isMobile: w < 600 });
      // freeze autoplay (intervals of 2 s or more), so only the swipes move the carousel
      await page.addInitScript(() => { const si = window.setInterval; window.setInterval = (fn, ms, ...a) => (ms >= 2000 ? 0 : si(fn, ms, ...a)); });
      await page.goto(base + '/', { waitUntil: 'networkidle' }); await page.waitForTimeout(400);
      const label = () => page.evaluate(() => {
        const host = document.querySelector('sd-carousel') || document.querySelector('[class*="carousel"]');
        const r = host.getBoundingClientRect();
        for (const e of document.elementsFromPoint(r.x + r.width / 2, r.y + r.height / 2)) {
          const l = e.getAttribute('aria-label') || e.getAttribute('alt'); if (l) return l;
          const im = e.querySelector && e.querySelector('[role="img"][aria-label], img[alt]');
          if (im && host.contains(e)) return im.getAttribute('aria-label') || im.getAttribute('alt');
        }
        return '?';
      });
      const swipe = (dx) => page.evaluate((dx) => {
        const host = document.querySelector('sd-carousel') || document.querySelector('[class*="carousel"]');
        const r = host.getBoundingClientRect(); const x = r.x + r.width / 2, y = r.y + r.height / 2;
        const t1 = new Touch({ identifier: 1, target: host, clientX: x, clientY: y });
        const t2 = new Touch({ identifier: 1, target: host, clientX: x - dx, clientY: y });
        host.dispatchEvent(new TouchEvent('touchstart', { touches: [t1], changedTouches: [t1], bubbles: true }));
        host.dispatchEvent(new TouchEvent('touchend', { touches: [], changedTouches: [t2], bubbles: true }));
      }, dx);
      const seq = [await label()];
      for (const dx of [120, 120, -120, 40, -40, 51, -51]) { await swipe(dx); await page.waitForTimeout(250); seq.push(`${dx}:${await label()}`); }
      R.swipe[w] = seq;
      await ctx.close();
    }
    save();
  }

  await browser.close();
  console.log('done', out);
})().catch((e) => { console.error(e); process.exit(1); });
