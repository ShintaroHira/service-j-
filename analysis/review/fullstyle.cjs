// Full computed style of every element that the comparison can pair (text-bearing elements, links, buttons,
// icons, labels, form fields, dialog, html, body), with ::before, ::after, ::placeholder and ::selection.
// usage: node fullstyle.cjs BASE PATH OUT.json [WIDTHS] [STATE]
//   STATE: "" (resting) or "filled" (form fields filled, every checkbox checked, then one failed submit attempt
//   with the e-mail invalid, so :user-invalid / :invalid styles show).
// SAFETY: requests that are not GET/HEAD are answered locally (never sent); service workers blocked.
const { chromium } = require('/home/ari/.npm/_npx/e41f203b7505f1fb/node_modules/playwright');
const fs = require('fs');
const [base, path, out, widthsArg = '1440,390', state = ''] = process.argv.slice(2);
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

(async () => {
  const browser = await chromium.launch();
  const result = {};
  for (const w of widthsArg.split(',').map(Number)) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, userAgent: UA, serviceWorkers: 'block', reducedMotion: 'reduce' });
    await ctx.route('**/*', (r) => (['GET', 'HEAD'].includes(r.request().method()) ? r.continue() : r.fulfill({ status: 200, contentType: 'application/json', body: '{}' })));
    const page = await ctx.newPage();
    page.on('dialog', (d) => d.dismiss());
    await page.goto(base + path, { waitUntil: 'networkidle' });
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < h; y += 400) { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(60); }
    await page.waitForTimeout(1200);
    if (state === 'filled') {
      const inputs = page.locator('form input[type="text"], form input[type="email"], form input[type="tel"]');
      const vals = ['テスト株式会社', 'テスト太郎', 'not-an-email', '000-0000-0000'];
      for (let k = 0; k < Math.min(await inputs.count(), 4); k++) await inputs.nth(k).fill(vals[k]);
      const boxes = page.locator('form input[type="checkbox"], form input[type="radio"]');
      for (let k = 0; k < await boxes.count(); k++) await boxes.nth(k).check({ force: true });
      await page.locator('form button', { hasText: '入力内容を送信する' }).first().click();
      await page.waitForTimeout(800);
      await page.mouse.click(2, 2); // move focus/hover away from the button
      await page.waitForTimeout(800);
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);
    result[w] = await page.evaluate(() => {
      const all = (cs) => { const o = {}; for (let i = 0; i < cs.length; i++) { const p = cs[i]; o[p] = cs.getPropertyValue(p); } return o; };
      const els = [document.documentElement, document.body, ...document.body.querySelectorAll('*')].filter((e) => !e.closest('.apps-studio-banner,script,noscript,template,style'));
      const outl = [];
      for (const e of els) {
        const tag = e.tagName.toLowerCase();
        const cls = [...e.classList].join(' ');
        const own = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.replace(/^[ \t\n\r\f]+|[ \t\n\r\f]+$/g, '')).filter(Boolean).join('|');
        const isIcon = / icon |material|fa-/.test(` ${cls} `);
        let kind = null;
        if (['html', 'body'].includes(tag)) kind = tag;
        else if (['a', 'button', 'input', 'textarea', 'label', 'dialog', 'select', 'img'].includes(tag)) kind = tag;
        else if (isIcon) kind = 'icon';
        if (!own && !kind) continue;
        const r = e.getBoundingClientRect();
        const hidden = r.width === 0 && r.height === 0;
        const o = { tag, kind, text: own || undefined, hidden, box: [r.left, r.top + scrollY, r.width, r.height].map((v) => Math.round(v * 10) / 10), cs: all(getComputedStyle(e)) };
        for (const pseudo of ['::before', '::after']) {
          const ps = getComputedStyle(e, pseudo);
          if (ps.content && ps.content !== 'none' && ps.content !== 'normal') o[pseudo] = all(ps);
        }
        if (tag === 'input' || tag === 'textarea') o['::placeholder'] = all(getComputedStyle(e, '::placeholder'));
        if (own) { const s = getComputedStyle(e, '::selection'); o['::selection'] = { color: s.color, 'background-color': s.backgroundColor }; }
        outl.push(o);
      }
      return outl;
    });
    await ctx.close();
  }
  fs.writeFileSync(out, JSON.stringify(result));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
