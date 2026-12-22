// Pre-redesign audit: text contrast, small text, tap targets, first view, page weight.
// usage: node audit.cjs BASE OUT.json
const { chromium } = require('/home/ari/.npm/_npx/e41f203b7505f1fb/node_modules/playwright');
const fs = require('fs');
const [base, out] = process.argv.slice(2);
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const PAGES = (process.env.PAGES || '/').split(',');
const R = {};

(async () => {
  const browser = await chromium.launch();
  for (const [w, h] of [[390, 844], [1440, 900]]) for (const path of PAGES) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, userAgent: UA, serviceWorkers: 'block', reducedMotion: 'reduce' });
    const bytes = { document: 0, script: 0, stylesheet: 0, image: 0, font: 0, other: 0 };
    const counts = { document: 0, script: 0, stylesheet: 0, image: 0, font: 0, other: 0 };
    const hosts = new Set();
    await ctx.route('**/*', (r) => (['GET', 'HEAD'].includes(r.request().method()) ? r.continue() : r.fulfill({ status: 200, body: '{}' })));
    const page = await ctx.newPage();
    page.on('requestfinished', async (req) => {
      try {
        const s = await req.sizes();
        const t = ['document', 'script', 'stylesheet', 'image', 'font'].includes(req.resourceType()) ? req.resourceType() : 'other';
        bytes[t] += s.responseBodySize; counts[t] += 1; hosts.add(new URL(req.url()).host);
      } catch {}
    });
    await page.addInitScript(() => {
      window.__lcp = null;
      new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp = { t: Math.round(e.startTime), el: e.element ? (e.element.tagName + ' ' + (e.element.currentSrc || e.element.src || e.element.textContent || '').slice(0, 60)) : null, size: e.size }; }).observe({ type: 'largest-contentful-paint', buffered: true });
      window.__cls = 0;
      new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
    });
    await page.goto(base + path, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.querySelectorAll('.apps-studio-banner').forEach((a) => a.remove()));
    await page.waitForTimeout(1500);
    // reveal every scroll-in element first
    await page.evaluate(async () => { for (let y = 0; y <= document.documentElement.scrollHeight; y += 300) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); } });
    await page.waitForTimeout(1500);
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(300);
    R.__hidden = await page.evaluate(() => [...document.querySelectorAll('body *')].filter((el) => { let o = 1; for (let n = el; n; n = n.parentElement) o *= parseFloat(getComputedStyle(n).opacity); return o < 0.99 && el.getBoundingClientRect().height > 0 && [...el.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim()); }).length);

    const res = await page.evaluate(({ w, h }) => {
      const parse = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
      const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
      const blend = (top, bottom) => ({ r: top.r * top.a + bottom.r * (1 - top.a), g: top.g * top.a + bottom.g * (1 - top.a), b: top.b * top.a + bottom.b * (1 - top.a), a: 1 });
      const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
      const visible = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && !el.closest('[aria-hidden="true"], dialog:not([open]), .apps-studio-banner'); };
      const ownText = (el) => [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').replace(/\s+/g, ' ').trim();
      // effective background: walk up; stop at an image/gradient (unknown) or an opaque colour
      const bgOf = (el) => {
        let layers = [];
        for (let n = el; n; n = n.parentElement) {
          const cs = getComputedStyle(n);
          if (cs.backgroundImage && cs.backgroundImage !== 'none') return { image: true };
          const c = parse(cs.backgroundColor);
          if (c && c.a > 0) { layers.push(c); if (c.a >= 1) break; }
          // an <img> painted under this element's box (positioned siblings) is not detected here
        }
        let col = { r: 255, g: 255, b: 255, a: 1 };
        for (const l of layers.reverse()) col = blend(l, col);
        return { color: col };
      };
      // is there an <img> or video under the text's centre (photo behind text)?
      const overImg = (el) => { const r = el.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; if (y < 0 || y > innerHeight) return false; return document.elementsFromPoint(x, y).some((e) => e.tagName === 'IMG' && !el.contains(e) && !e.contains(el)); };

      const low = [], small = [], sizes = {};
      const els = [...document.querySelectorAll('body *')].filter((el) => ownText(el) && visible(el));
      for (const el of els) {
        const cs = getComputedStyle(el); const fs = parseFloat(cs.fontSize); const bold = parseInt(cs.fontWeight) >= 700;
        const t = ownText(el).slice(0, 40);
        sizes[fs] = (sizes[fs] || 0) + 1;
        if (fs < 12) small.push(`${fs}px "${t}"`);
        const fg = parse(cs.color); if (!fg) continue;
        const bg = bgOf(el);
        if (bg.image) continue;
        let fgc = fg.a < 1 ? blend(fg, bg.color) : fg;
        const op = (() => { let o = 1; for (let n = el; n; n = n.parentElement) o *= parseFloat(getComputedStyle(n).opacity); return o; })();
        if (op < 0.99) continue; // mid-animation or deliberately faded
        const cr = ratio(fgc, bg.color);
        const large = fs >= 24 || (bold && fs >= 18.66);
        const need = large ? 3 : 4.5;
        if (cr < need) low.push(`${cr.toFixed(2)}:1 (needs ${need}) ${fs}px${bold ? ' bold' : ''} "${t}"${overImg(el) ? ' [over image]' : ''}`);
      }
      // tap targets
      const taps = [];
      for (const el of document.querySelectorAll('a[href], button, input, textarea, select, label')) {
        if (!visible(el)) continue;
        const r = el.getBoundingClientRect();
        if (el.tagName === 'LABEL' && !el.querySelector('input[type=radio], input[type=checkbox]')) continue;
        if (r.width < 44 || r.height < 44) taps.push(`${Math.round(r.width)}x${Math.round(r.height)} ${el.tagName.toLowerCase()}${el.type ? '[' + el.type + ']' : ''} "${(el.innerText || el.value || el.getAttribute('aria-label') || el.name || '').replace(/\s+/g, ' ').trim().slice(0, 30)}"`);
      }
      // first view: what is fully inside the first screen
      const inView = (re) => [...document.querySelectorAll('body *')].filter((el) => visible(el) && re.test(ownText(el))).map((el) => { const r = el.getBoundingClientRect(); return { t: ownText(el).slice(0, 30), top: Math.round(r.top + scrollY), bottom: Math.round(r.bottom + scrollY), inFirstScreen: r.bottom <= h }; });
      return {
        pageHeight: document.documentElement.scrollHeight, screens: +(document.documentElement.scrollHeight / h).toFixed(1),
        fontSizes: sizes, small, lowContrast: low, taps,
        firstView: { price: inView(/9,800/), cta: [...document.querySelectorAll('a[href="/contact"], a[href="/download"]')].filter(visible).map((a) => { const r = a.getBoundingClientRect(); return { t: a.innerText.replace(/\s+/g, ' ').trim().slice(0, 20), top: Math.round(r.top + scrollY), inFirstScreen: r.bottom <= h }; }) },
        h1: [...document.querySelectorAll('h1')].map((e) => e.innerText.trim()), title: document.title,
        lcp: window.__lcp, cls: +window.__cls.toFixed(4),
      };
    }, { w, h });
    R[`${path}@${w}`] = { ...res, transferKB: Object.fromEntries(Object.entries(bytes).map(([k, v]) => [k, Math.round(v / 1024)])), requests: counts, hosts: [...hosts] };
    const r = R[`${path}@${w}`];
    console.log(`[faded text left: ${R.__hidden}] ${path}@${w}: ${r.screens} screens, ${Object.values(r.transferKB).reduce((a, b) => a + b, 0)} KB in ${Object.values(r.requests).reduce((a, b) => a + b, 0)} requests, LCP ${r.lcp && r.lcp.t}ms (${r.lcp && r.lcp.el}), CLS ${r.cls}; small text ${r.small.length}, low contrast ${r.lowContrast.length}, small tap targets ${r.taps.length}`);
    await ctx.close();
  }
  await browser.close();
  fs.writeFileSync(out, JSON.stringify(R, null, 1));
})();
