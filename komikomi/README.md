# KOMIKOMI — website (Next.js 16)

The KOMIKOMI website (月額制のホームページ制作・更新代行サービス) in Next.js 16 and
React 19.

It started as a faithful rebuild of komikomi-service.com, which was built with
STUDIO and captured in December 2026. On 2026-12-22 its content was
strengthened to win more enquiries and brochure requests (see "Content
enhancement"). The faithful rebuild is kept unchanged in
`../analysis/faithful-rebuild`, with its own README. That README covers how
the original was measured, reproduced and verified.

**Before publishing, the client must supply and confirm some facts.** Until
then the site shows them as orange 〔要確認：…〕 placeholders (see "Content to
confirm").

## Pages

| Route | Page |
| --- | --- |
| `/` | Home |
| `/contact` | Contact form |
| `/contact/thanks` | Contact form sent; offers the brochure PDF (noindex) |
| `/download` | Brochure request form |
| `/download/thanks` | Brochure request sent; PDF download (noindex) |
| `/company` | 会社概要 (new) |
| `/privacy` | プライバシーポリシー (new; the forms link to it) |
| `/brochure` | Source page of the brochure PDF: seven A4 sheets (noindex) |
| `/share-card` | Source page of the share image and the icons (noindex) |
| `/documents/komikomi-service-guide.pdf` | The brochure (served with `X-Robots-Tag: noindex, nofollow`) |
| `/robots.txt` | As on the original |
| `/sitemap.xml` | Generated: `/`, `/contact`, `/download`, `/company`, `/privacy` |
| `/icon.png`, `/apple-icon.png`, `/og-image.png`, `/logo.png` | Favicon, Apple touch icon, share image, logo for structured data |
| `POST /api/forms/contact`, `POST /api/forms/download` | Form endpoint (see Forms) |
| any other path | 404 |

## Running

```bash
npm install
npm run dev                          # http://localhost:3000
npm run build && npm run start       # production build
npm run lint
npm run check:content                # lists the facts still to confirm
npm run check:content -- --strict    # the same, exits 1 while any remain
```

Environment variables:

| Name | Purpose |
| --- | --- |
| `FORM_WEBHOOK_URL` | Where form submissions are forwarded (see Forms). **Not set → submissions are only written to the server log.** |
| `NEXT_PUBLIC_GA_ID` | Optional Google Analytics 4 measurement ID (`G-…`), read at build time. Not set → no analytics script is loaded. |

## Content enhancement (2026-12-22)

Goal: more enquiries and brochure requests. Every claim either comes from the
original site or is marked for the client to confirm. Nothing was invented:
no prices, terms, company details, cases or customer quotes.

**First screen.** The original showed only the wordmark and a lead. The hero
now has:
- the service category;
- the headline 「制作も、更新も、管理も。ホームページは、まるごとお任せ。」;
- three selling points;
- both prices: 初期制作費（1ページ）15,000円〜 and 公開後の更新・管理 月額9,800円〜;
- the two calls to action, 「無料で資料をダウンロード」 and 「無料で相談する」.

On phones the buttons come right after the prices, so they are on the first
screen.

**Price story.** The original's headline (「ぜんぶ…で月額9,800円」) and FAQ said the
build was included in the monthly fee; its price card charged per page. The
copy now follows the price card everywhere. The price section now shows:
- the three plans;
- the monthly fee as its own block, listing what it includes and what costs
  extra;
- a worked example (5 pages: 75,000円〜 + 月額9,800円〜);
- the tax note;
- a call to action.

The client must confirm this model (see Content to confirm).

**New sections on the home page:**
- COMPARE: KOMIKOMI against a production company and an in-house web person,
  built from the original's own claims.
- WORKS: case studies and customer voices. These are placeholders until the
  client supplies real, approved cases. With no cases the section disappears.
- ASSURANCE: the contract terms buyers of monthly-fee websites ask about
  first: minimum term, domain ownership, what happens on cancellation, price
  changes, contract type, monthly scope.
- A closing call-to-action band with both actions.

**Sections reworked:**
- FLOW now has six steps, from enquiry to after-launch support.
- FAQ grew from 4 to 11 questions.
- Support icons were remapped; a security icon was added in the same style.

**Calls to action everywhere.** The header buttons and the closing band stay.
On phones and tablets (≤900px), a bar with both buttons stays at the bottom of
the screen. It hides while the hero or the closing band is on screen.

**Brochure that exists.** On the original, the download thanks page's button
led nowhere. It now downloads a real seven-page PDF. The PDF is generated from
`/brochure` and built from the same copy as the site. Both thanks pages offer
it (see Forms → Brochure access).

**Forms:**
- Fields: company (任意), name, e-mail, phone (任意), current website URL (任意,
  contact only), topic (required, as its 必須 badge always said), details
  (任意, with an example).
- Every field shows 必須 or 任意, and the browser can autofill them.
- Each form links to the privacy policy.
- A honeypot field and a rate limit filter spam.
- Failures show clear Japanese messages, and the visitor's input is kept.

**Trust pages.** 会社概要 and プライバシーポリシー are new, and the footer links to
both. The privacy policy covers the APPI basics and Google Analytics. It
still needs the operator's details and a professional's review.

**Search and sharing:**
- Each page has its own title, description and canonical URL.
- A share image (`og-image.png`), a favicon and an Apple touch icon.
- JSON-LD (WebSite + Organization).
- A sitemap with the five public pages.
- Thanks pages, `/brochure` and `/share-card` are noindex.

**The original's leftovers were fixed:**
- the TOTONOU texts from another brand;
- the FAQ editing note 「（※期間は…ご記入ください）」;
- typos;
- the 「紙飛行機」 alt texts;
- the missing `/privacy` page;
- the dead brochure button;
- the optional-but-必須 topic;
- the inner pages' FAQ link that did nothing;
- the input corner radius;
- the no-break spaces;
- the empty `og:image`.

**Typography and layout:**
- Japanese line breaking is strict: no line starts with ー or a small kana.
- Key copy wraps only between phrases.
- On narrow screens the header drops 「特徴」 (still in the menu and footer),
  so the two buttons always fit.
- Paragraph margins were reset where rich text is used.

## Content to confirm

### The price model (decide first)

The original contradicted itself. The copy now uses an initial production
fee of 1ページ15,000円〜 plus 月額9,800円〜 for updates and management. If the
build is in fact included in the monthly fee, the hero, price section,
comparison, FAQ 1, the brochure and `src/content/facts.ts` must change
together.

### Markers

Facts only the client can give are written with two helpers from
`src/content/markers.ts`:

| In the source | On the site | Meaning |
| --- | --- | --- |
| `TBD("…")` | orange box 〔要確認：…〕 | Unknown: the client must supply it |
| `ASSUMED("…")` | normal text | A reasonable assumption: the client must confirm it |

Most of them are in `src/content/facts.ts`, so one change updates the home
page, the FAQ, the brochure and the metadata together. To resolve a marker,
replace `TBD("…")` or `ASSUMED("…")` with the confirmed wording as a plain
string.

- **Slots** complete a sentence (`最低契約期間は${…}です。`).
- **Sentences** are whole sentences ending in 「。」.

`npm run check:content` lists what remains. On 2026-12-22 it listed 24 to
supply and 10 to confirm.

**To supply (要確認, 24):**
- Price: 税込 or 税別 (1).
- Contract terms (10): minimum term; how fast updates are made; time from
  order to launch; how many updates the monthly fee covers; domain ownership
  and transfer; the site and data after cancellation; price-change rule;
  contract type (direct, not a lease or credit contract); payment method and
  timing; how meetings are held and the area covered.
- Company (5): name, representative, address, founding date, contact point
  for personal-data requests.
- Works (5 fields, shown on three cards): industry and area, pages and launch
  date, background and what was done, the customer's own words (with their
  permission), a screenshot. With no real cases, set `works.items` to `[]`
  in `src/content/home.ts`; the section is then hidden.
- Privacy policy (3): a professional's review (then set `reviewNote` in
  `src/content/legal.ts` to `""`); the safety measures in place, including
  外的環境の把握 if personal data is stored with a foreign service (e.g. the
  form webhook); the date the policy takes effect.

**To confirm (仮, 10):**
- The reading コミコミ (home page title, company page).
- 「期間満了後は、1ヶ月単位でいつでもご解約いただけます。」 The original's template text
  said this.
- The name means 「込み込み」: the two lines under the solution section.
- Enterprise: 「月60時間までの更新・運用作業」. The original said only 「月60時間まで」.
- The monthly fee includes お知らせ・ブログ記事の投稿代行 and Web運用・改善のチャット相談.
  The original listed both as services, but did not say whether the fee
  covers them.
- Flow step 4: 「制作の途中でも、内容をご確認いただけます。」
- FAQ: renewals of existing sites are accepted.
- 「無料で」相談する: consultations are free.

**Provisional assets:**
- The icon is a "K" in the wordmark's typeface on the brand's dark teal. It
  is used for the favicon, the Apple touch icon and `logo.png`. Replace it
  with the client's logo if they have one.
- The PDF and the share image contain the current copy, placeholders
  included. Regenerate them after the facts are filled in.

## Regenerating the brochure, share image and icons

`scripts/build-assets.mjs` renders them from the site's own pages with
Playwright (Chromium). Playwright is not a dependency of the site. Install
it once outside the project and point `PLAYWRIGHT_PATH` at it (see the
script's header).

```bash
npm run build && npx next start -p 3100       # in one terminal
PLAYWRIGHT_PATH=/path/to/node_modules/playwright \
  node scripts/build-assets.mjs --only pages  # in another
# stop the server, then build again so the new files are included
npm run build
```

`--only pages` writes:
- `public/documents/komikomi-service-guide.pdf` (A4, 7 pages, about 1.4 MB);
- `public/og-image.png` (1200×630);
- `public/logo.png` (512px);
- `src/app/icon.png` (192px, transparent corners);
- `src/app/apple-icon.png` (180px, full square: iOS rounds it).

`--only icon` redraws the support section's security icon
(`src/assets/images/support-security.png`).

The PDF uses the system font Noto Sans CJK JP, so it stays small. Generate it
on a machine that has that font.

## Before going live

1. Settle the price model and resolve every marker:
   `npm run check:content -- --strict` exits 0.
2. Regenerate the PDF, the share image and the icons, then build (see above).
3. Set `FORM_WEBHOOK_URL`, and send a test from both forms. The rate limit is
   kept in memory (per server instance), so it slows spam down but does not
   guarantee a limit. Add a captcha (for example Cloudflare Turnstile) if spam
   gets through.
4. Have the privacy policy checked. It must name the operator, and it must
   cover any foreign service that receives form data.
5. Optional: set `NEXT_PUBLIC_GA_ID`, and mark `generate_lead` as a key event
   in GA4.
6. Confirm the image rights:
   - The four photos from STUDIO's stock library (Studio.Stock, AI-generated):
     `hero-slide-man-pc.webp`, `feature-01-woman.webp`,
     `feature-03-meeting.webp` and `download-document.webp`. STUDIO says they
     are free for commercial use without attribution
     (https://help.studio.design/en/articles/12761189-studio-stock), but not
     whether that covers a site no longer built with STUDIO.
   - The original's other images are stored under two other STUDIO projects
     (`EXawebkyOD`, `XKOk8pAPq4`), which suggests a template. Check that the
     client may use them off STUDIO.
   - `og-image.png` and the brochure reuse the hero photo.
7. Check that `SITE_URL` in `src/content/site.ts` is the production address.

## Structure

```
scripts/
  check-content.mjs     lists 要確認 / 仮 markers (npm run check:content)
  build-assets.mjs      PDF, share image, icons (see above)
src/
  app/
    layout.tsx          <html>, fonts, the original's #hash jump script, analytics
    (site)/             pages with the header and footer: home, contact,
                        download, both thanks pages, company, privacy
    brochure/           the PDF's source page (A4 sheets)
    share-card/         the share image's and icons' source page
    api/forms/[form]/   form endpoint
    not-found.tsx, sitemap.ts, robots.txt, icon.png, apple-icon.png
  components/
    layout/             header, menu dialog, footer, SiteChrome (header + main + footer)
    home/               the home sections, StickyCta, InlineCta
    inner/              page hero, inner-page frame, action buttons, DownloadGate
    forms/              contact and download forms, fields
    ui/                 CtaButton, Rich (renders markers), Img, Appear, Lines
    analytics/          GA4 loader and CTA click events
  content/
    facts.ts            prices, terms, company: the single source of facts
    markers.ts          TBD / ASSUMED helpers
    site.ts             name, URL, navigation, CTA labels, home title and description
    home.ts             home page copy (also used by the brochure)
    pages.ts            forms, thanks pages, 404
    legal.ts            company page, privacy policy
  lib/
    form-schema.ts      field names, required fields, honeypot, brochure path
    forms.ts            submission, error messages, brochure access
    analytics.ts        GA_ID, track()
    metadata.ts         root metadata, pageMetadata()
    appear.ts, toggle.ts, modal.ts   scroll-in, FAQ, menu (ported from STUDIO)
  assets/images/        images
  fonts/                icon font subsets (see Icons)
```

The STUDIO-derived base is unchanged:
- `globals.css` has a `base` layer (STUDIO's reset and box/text primitives)
  and a `theme` layer (the text styles).
- Component CSS Modules are unlayered, so they win over both.
- The breakpoints are 1140, 900, 540 and 360px. The header also has one at
  1023px.
- `.text` elements are flex rows: inline children become flex items. So text
  that contains a marker uses the block `.rich-text` class.

## Forms

Both forms post JSON (`{ formName, data }`, with `data` as `[name, value,
TYPE]` entries) to `/api/forms/{contact|download}`. The route handler:

- answers 404 for an unknown form;
- answers 400 for invalid JSON or entries (at most 50 entries, length limits,
  known field types);
- answers 413 for a body over 256 KB;
- if the honeypot field `website` is filled in: answers 200 and drops the
  submission;
- otherwise removes the honeypot field;
- checks required fields and the e-mail address (400);
- limits each address to 5 submissions per form in 10 minutes (429, with
  `Retry-After: 600`);
- forwards `{ form, formName, data, submittedAt }` to `FORM_WEBHOOK_URL`, with
  a 10-second timeout (502 if that fails).

Without `FORM_WEBHOOK_URL`, submissions are only logged.

Required fields:
- contact: お名前, メールアドレス, お問い合わせ内容;
- download: お名前, メールアドレス, プライバシーポリシーへの同意.

Field names are the Japanese labels in `src/lib/form-schema.ts`. A receiving
service sees them as they are.

In the browser:
- On success, the form sends the GA event `generate_lead`, grants brochure
  access and opens the thanks page.
- On failure, it shows one of three messages (429, invalid input, network or
  server) and keeps the input.

**Brochure access.** A successful submission sets a `sessionStorage` flag.
The thanks pages show the PDF link only with that flag; without it they link
to the request form. If storage is unavailable, the link is shown anyway.
This is a courtesy gate, not protection. The PDF's address is public, but it
is noindex, and it is linked only from the thanks pages.

## Analytics

Analytics is off unless `NEXT_PUBLIC_GA_ID` is set. When it is set, GA4
loads and records page views and two events:

| Event | When | Parameters |
| --- | --- | --- |
| `cta_click` | an element with `data-cta` is clicked | `cta` (e.g. `hero-download`, `sticky-contact`, `price-contact`), `page_path` |
| `generate_lead` | a form was sent successfully | `form_id` (`contact` or `download`) |

The privacy policy already mentions Google Analytics and cookies.

## Icons

The icon fonts in `src/fonts/` are subsets with only the glyphs the site uses:

| File | Glyphs |
| --- | --- |
| `material-symbols-outlined.woff2` | clear_all, file_download, check |
| `material-symbols-rounded.woff2` | close, navigate_next, done, brightness_1 |
| `material-icons-subset.woff2` | arrow_drop_up |
| `fa-solid-subset.woff2` | question, circle (plus the font's other ASCII glyphs) |

Any other glyph name shows as plain text: a new icon needs a new subset
(`../analysis/tools/fonts.mjs`). The faithful rebuild's README explains how
the subsets were made. Licences: Material Symbols and Material Icons are
Apache 2.0; the Font Awesome Free font files are SIL OFL 1.1.

## Verification (2026-12-22)

On a production build (`next start`), in headless Chromium:

- **Build:** `npm run lint`, `tsc --noEmit` and `next build` pass. Every page
  is prerendered.
- **Layout:**
  - Screenshots of every page at 1440 and 390px. The home page was also
    checked at 1024, 768 and 360px.
  - No horizontal overflow, and no console errors.
  - The header fits at every width from 901 to 1280px.
  - The hero's buttons fit on one line where they sit side by side.
- **Forms, end to end:**
  - Empty and unconsented submissions are blocked.
  - Valid submissions reach the thanks pages.
  - The PDF downloads.
  - A new session gets the form link instead of the PDF.
  - Simulated 429, 400 and network failures show the right message and keep
    the input.
- **Endpoint, with curl:** unknown form 404, invalid JSON 400, missing field
  400, invalid e-mail 400, honeypot 200 and dropped, body over 256 KB 413, the
  sixth submission in 10 minutes 429 with `Retry-After: 600`.
- **Head and files:**
  - Titles, descriptions and canonical URLs are per page.
  - noindex is on the thanks pages, `/brochure`, `/share-card` and the 404.
  - The `X-Robots-Tag` header is on the PDF.
  - The share image and icons are present, and the JSON-LD parses.
  - The sitemap lists the five public pages.
  - All internal links and `#section` targets resolve. The two external links
    in the privacy policy answer 200.
- **Audit** (`../analysis/review/audit-scrolled.cjs`, six pages at 390 and
  1440px):
  - No text smaller than the threshold.
  - The only low-contrast flags are the white labels on the inner pages' hero
    photos, measured against the page instead of the photo.
  - The remaining small tap targets are radios and a checkbox inside
    44px-tall labels, links inside sentences, the logo (30px tall) and the
    desktop links (at least 24px tall).
- **PDF:** 7 A4 pages, about 1.4 MB, text selectable and searchable.
