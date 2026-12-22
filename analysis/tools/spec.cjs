// Dump a per-element style/box spec for a page at several widths.
const { chromium } = require('/home/ari/.npm/_npx/e41f203b7505f1fb/node_modules/playwright');
const fs = require('fs');
const [,, url, out, widthsArg] = process.argv;
const widths = (widthsArg || '1440,1100,860,500,350').split(',').map(Number);
const PROPS = ['display','position','top','right','bottom','left','zIndex','flexDirection','flexWrap','justifyContent','alignItems','alignContent','alignSelf','flexGrow','flexShrink','flexBasis','rowGap','columnGap','paddingTop','paddingRight','paddingBottom','paddingLeft','marginTop','marginRight','marginBottom','marginLeft','borderTopWidth','borderRightWidth','borderBottomWidth','borderLeftWidth','borderTopStyle','borderTopColor','borderRightColor','borderBottomColor','borderLeftColor','borderTopLeftRadius','borderTopRightRadius','borderBottomRightRadius','borderBottomLeftRadius','backgroundColor','backgroundImage','backgroundSize','backgroundPosition','boxShadow','opacity','transform','translate','rotate','scale','filter','overflow','overflowX','overflowY','color','fontFamily','fontSize','fontWeight','fontStyle','lineHeight','letterSpacing','wordSpacing','textAlign','textDecorationLine','whiteSpace','wordBreak','overflowWrap','textWrap','objectFit','objectPosition','aspectRatio','cursor','transitionProperty','transitionDuration','transitionTimingFunction','transitionDelay','visibility','pointerEvents','fontVariationSettings','listStyleType','boxSizing','clipPath','mixBlendMode'];
const SIZE = ['width','height','min-width','max-width','min-height','max-height','flex','aspect-ratio'];
(async () => {
  const browser = await chromium.launch({ headless: true });
  const result = {};
  for (const w of widths) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, deviceScaleFactor: +(process.env.DPR || 1), reducedMotion: 'reduce', userAgent: process.env.UA || undefined });
    const page = await ctx.newPage();
    await page.goto(url, { waitUntil: 'networkidle', timeout: 90000 });
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < h; y += 400) { await page.evaluate(y => window.scrollTo(0, y), y); await page.waitForTimeout(60); }
    await page.waitForTimeout(1200);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);
    result[w] = await page.evaluate(({ PROPS, SIZE }) => {
      // collect style rules with media
      const rules = [];
      const walk = (list, media) => { for (const r of list) {
        if (r.type === 1) rules.push({ sel: r.selectorText, style: r.style, media });
        else if (r.media && r.cssRules) walk(r.cssRules, r.media.mediaText);
      }};
      for (const ss of document.styleSheets) { try { walk(ss.cssRules, null); } catch (e) {} }
      const active = rules.filter(r => !r.media || matchMedia(r.media).matches);
      const els = [...document.body.querySelectorAll('*')].filter(e => !e.closest('.apps-studio-banner,script,noscript,template,style,svg') || e.tagName === 'svg');
      const idx = new Map(); els.forEach((e, i) => idx.set(e, i));
      return els.map((e, i) => {
        const cs = getComputedStyle(e);
        const o = { i, tag: e.tagName.toLowerCase(), cls: [...e.classList].filter(c => /^_c\d+$|^theme-|appear|material|fa-|image--|^text$|^box$|^img$|^icon$|^richText$/.test(c)).join(' '), parent: idx.has(e.parentElement) ? idx.get(e.parentElement) : -1 };
        const t = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.replace(/^[ \t\n\r\f]+|[ \t\n\r\f]+$/g, '')).filter(Boolean).join('|'); if (t) o.text = t;
        for (const a of ['href','src','alt','aria-label','id','role','type','name','placeholder','required','value','for','aria-hidden','loading','width','height','target','autocomplete','maxlength','data-sd-img-src','inputmode']) if (e.hasAttribute(a)) o['@' + a] = (e.getAttribute(a) || '').slice(0, 200);
        const st = e.getAttribute('style'); if (st) o['@style'] = st.slice(0, 600);
        const r = e.getBoundingClientRect(); o.box = [Math.round(r.left * 10) / 10, Math.round((r.top + scrollY) * 10) / 10, Math.round(r.width * 10) / 10, Math.round(r.height * 10) / 10];
        const c = {}; for (const p of PROPS) c[p] = cs[p]; o.cs = c;
        const a = {}; for (const rule of active) { let m = false; try { m = e.matches(rule.sel); } catch (_) {} if (!m) continue; for (const p of SIZE) { const v = rule.style.getPropertyValue(p); if (v) a[p] = v; } }
        o.auth = a;
        for (const pe of ['::before', '::after', '::placeholder', '::marker']) { const s = getComputedStyle(e, pe); if (s.content && s.content !== 'none' && s.content !== 'normal') o[pe] = { content: s.content, bg: s.backgroundColor, bgi: s.backgroundImage, w: s.width, h: s.height, pos: s.position, color: s.color, font: s.fontFamily + ' ' + s.fontSize + ' ' + s.fontWeight }; if (pe === '::placeholder' && (e.tagName === 'INPUT' || e.tagName === 'TEXTAREA')) o[pe] = { color: s.color, font: s.fontSize + ' ' + s.fontWeight, ls: s.letterSpacing }; }
        return o;
      });
    }, { PROPS, SIZE });
    await ctx.close();
  }
  fs.writeFileSync(out, JSON.stringify(result));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
