# KOMIKOMI — website (Next.js 16)

The KOMIKOMI website (月額制のホームページ制作・更新代行サービス) in Next.js 16 and
React 19.

It started as a faithful rebuild of komikomi-service.com, which was built with
STUDIO and captured in December 2026. On 2026-12-22 its content was
strengthened to win more enquiries and brochure requests (see "Content
enhancement"). The faithful rebuild is kept unchanged in
`../analysis/faithful-rebuild`, with its own README. That README covers how
the original was measured, reproduced and verified.

**Before publishing, the client must supply and confirm some facts.** The
site shows no placeholders: recommended wording reads as normal text, and
lines whose fact is unknown are left out (see "Content to confirm").

## Pages

| Route | Page |
| --- | --- |
| `/` | Home |
| `/contact` | Contact form |
| `/contact/thanks` | Contact form sent; offers the brochure PDF (noindex) |
| `/download` | Brochure request form |
| `/download/thanks` | Brochure request sent; PDF download (noindex) |
| `/company` | サービス概要; becomes 会社概要 once the company name is filled in (new) |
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
| `CONTACT_MAIL_TO` | Where enquiries and brochure requests arrive (see Forms). |
| `SMTP_USER`, `SMTP_PASSWORD` | The account that sends the forms' e-mails. Gmail: the address and a 16-letter app password. **While one of these three is missing, both forms answer with an error.** |
| `SMTP_HOST`, `SMTP_PORT`, `MAIL_FROM` | Optional: a mail server other than Gmail (`smtp.gmail.com`, 465), and a sender's address other than `SMTP_USER`. |
| `FORM_WEBHOOK_URL` | Optional: forwards brochure requests as JSON as well, for example to a CRM (see Forms). |
| `NEXT_PUBLIC_GA_ID` | Optional Google Analytics 4 measurement ID (`G-…`), read at build time. Not set → no analytics script is loaded. |

On a computer they go into `.env.local` (`.env.example` is its template; it is
never committed). On the hosting service, set the same names there. All but
`NEXT_PUBLIC_GA_ID` are read when the server starts: restart it after a change.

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
- WORKS: the sites KOMIKOMI built. Placeholders at first; since 2026-12-24
  real sites (see [WORKS section](#works-section-2026-12-26)). With no
  cases the section disappears.
- ASSURANCE: the contract terms buyers of monthly-fee websites ask about
  first: minimum term, domain ownership, what happens on cancellation, price
  changes, contract type, monthly scope.
- A closing call-to-action band with both actions (redesigned, see
  [Closing call to action](#closing-call-to-action-2026-12-26)).

**Sections reworked:**
- PROBLEM was redesigned (2026-12-23) from the client's mock-up: see
  [PROBLEM section](#problem-section-2026-12-23).
- SOLUTION was redesigned (2026-12-23) from the client's mock-up: see
  [SOLUTION section](#solution-section-2026-12-23).
- SUPPORT was redesigned again (2026-12-25), as a list beside one picture: see
  [SUPPORT section](#support-section-2026-12-25).
- COMPARE was redesigned (2026-12-24) from the client's mock-up: see
  [COMPARE section](#compare-section-2026-12-24).
- FEATURE was redesigned (2026-12-24) from the client's mock-up: see
  [FEATURE section](#feature-section-2026-12-24).
- PRICE, ASSURANCE and FLOW were redesigned (2026-12-25) from the client's
  mock-ups: see [PRICE, ASSURANCE and FLOW](#price-assurance-and-flow-2026-12-25).
  FLOW has a new design since 2026-12-26: see [FLOW section](#flow-section-2026-12-26).
- ASSURANCE's placeholders became recommended contract terms: see
  [ASSURANCE terms](#assurance-terms-2026-12-25).
- FLOW now has six steps, from enquiry to after-launch support.
- FAQ grew from 4 to 11 questions.
- The brochure's support icons were remapped; a security icon was added in
  the same style. (On the site, SUPPORT shows a drawn picture for each service.)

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
- Text wraps only between phrases, and the browser avoids a last line of one
  or two characters. This applies from 768px up and in the brochure; phones
  have their own rule (see [Phones](#phones-2026-12-27)).
- Between 541 and 900px the three plan cards are narrow, so their prices
  shrink to fit (「個別お見積もり」 used to wrap).
- On narrow screens the header drops 「特徴」 (still in the menu and footer),
  so the two buttons always fit.
- Paragraph margins were reset where rich text is used.

**Accessibility:**
- The hero slideshow has a pause / play button, and it does not rotate for
  visitors who prefer reduced motion (WCAG 2.2.2). (The slideshow was
  replaced by a video on 2026-12-23; see "Hero video".)
- Icon glyphs are hidden from screen readers, so button names read cleanly.

## PROBLEM section (2026-12-23)

Rebuilt to match the client's mock-up (1920 × 819): a gold 「PROBLEM」 label,
a serif 「よくある**お悩み**」 (Noto Serif JP 800, 「お悩み」 in gold) and a
sub-line, four frosted cards with gold line icons, and the photo of three
people standing on the section's lower edge, on a pale sky with glass
buildings in the lower corners. The section has its own navy and gold palette
(as in the mock-up); the sections after it are light blue (see
[Colours](#colours-2026-12-25)).

- **Scaling.** From 1200px up, every size is the mock-up's px times `--u`
  (one mock-up px at a 1920px-wide section), so the composition matches the
  mock-up at 1920px and scales down with the window. Below 1200px the cards
  form a 2 × 2 grid (one column at 800px and below) with the photo underneath.
- **Card copy.** The line breaks and the gold phrases are part of the content
  (`problem.items` in `src/content/home.ts`). The longest line is checked to
  fit its card at every width from 1200px (`text-rendering:
  geometricPrecision` keeps Chrome on Linux from rounding glyph widths up).
- **Assets.** `problem-team.webp` is the supplied photo (its people were made
  fully opaque; they were stored at 99%). `problem-city-left.svg` and
  `problem-city-right.svg` are drawn by `node scripts/build-problem-city.mjs`.
  To use photographs instead, replace them with images of the same size; they
  are anchored to the lower corners.
- The old illustration and the grey divider below the section were removed.

## SOLUTION section (2026-12-23)

Rebuilt to match the client's mock-up (1920 × 819): on a light panel, a navy
「SOLUTION」 label with a gold rule, the heading 「そのお悩み、／KOMIKOMIに
**お任せください！**」 (oblique heavy gothic, 「KOMIKOMI」 in Noto Serif JP 900,
the promise in gold), the body in the mock-up's five lines, and a cream card
with a monitor-and-sync icon: 「更新も、管理も、月額料金に「込み込み」。／だから、
**KOMIKOMI**。」. Across a gold diagonal, the supplied photo of a man on the
phone at his laptop sits in a dark, out-of-focus office; his laptop crosses
the line, and leaves blur in front of him. Same navy and gold palette as
PROBLEM.

- **Scaling.** As in PROBLEM: from 1200px up every size is the mock-up's px
  times `--u`, so the composition matches the mock-up at 1920px and scales
  down with the window (above 1920px it stays centred; the office runs on to
  the right edge). The body keeps the mock-up's line breaks
  (`solution.bodyLines`; `solution.body` is the same text in one string, for
  the brochure).
- **Below 1200px** the copy comes first, the body as one paragraph, and the
  picture side of the composition (gold line included) stands under it,
  scaled to the width; above 880px it stops growing and shows a little more
  of the light panel. On phones the whole is one white card.
- **Assets** (`node scripts/build-solution-scene.mjs <mock-up.png>
  <photo.png>`, from the two images the client supplied):
  `solution-man.webp` is the photo (his body made fully opaque; it was stored
  at 99%). `solution-office.webp` and `solution-leaves.webp` are cut from the
  mock-up: it shows a similar man in the same place, so he is painted out of
  the office (filled from the colours around him and softened, as the room
  is out of focus) and the supplied photo stands in front instead. The
  window light on the light panel is drawn in CSS.
- The closing lines now come from the client's mock-up, so they are no longer
  marked as assumptions. The old photo (`solution-woman-phone.jpg`) was
  removed.

## SUPPORT section (2026-12-25)

A calm list of the six services beside one large picture of a customer's
website. The website stays; the part that a service takes care of changes as
the service opens. It replaces two earlier looks which the client did not
want: the cards of the mock-up of 2026-12-24 and six tiles of 2026-12-25.

- **From 1024px** (`SupportTour.tsx`, `Support.module.css`). One service is open
  at a time. While the section is in view they open one after another, once
  (5.6 s each), then the list returns to 01 and stays. The tour waits while
  the pointer or the keyboard focus is on the list; a click opens a service
  and ends the tour. The line under the open service shows the time left, and
  its CSS animation is the tour's clock. Every open text is given the same
  height (`--lines`), so the section never changes its height.
- **768 to 1023px.** Every service is open, with its picture beside the text. 01
  shows the whole website, 02–06 only the part that matters.
- **Phones (redesign, 2026-12-28): a row of cards that scrolls sideways.** Six cards
  of the same shape, one below the other, had made the section long and monotonous.
  - Six buttons with line icons (`SupportIcon.tsx`) give the overview; their short
    names are `opening.words`. A blue plate marks the open service, which is the
    first card in view.
  - Under them the cards: title, large number, text, then the picture, which runs
    over the card's lower edge. A card is 64% of the window wide (`--card`), so
    nearly one and a half can be seen. The first version showed one at a time and
    stopped at each; the client found the others hard to see.
  - The row scrolls freely (`scroll-snap-type: x proximity`) and shows no scroll
    bar. Fingers, trackpads and arrow keys scroll it by themselves; a mouse can
    pull it (`src/lib/drag-scroll.ts`), for windows made narrow on a computer.
  - `SupportTour.tsx` reads which card is the first (`onSlide`) and brings up the
    one whose button was pressed (`bringUp`). The last cards share the end of the
    way (`getStops`).
  - Each picture is composed anew from the same parts, closer to its subject:
    a phone before the window (01), message and new hours (02), files and the new
    entry (03), address and checks (04), a shield (05), a chat on a phone (06).
    Their measures are the pixels of a card 326px wide times `--p`, so a picture
    keeps its proportions on every phone.
- **Copy.** Each service's `body` in `support.items` (`src/content/home.ts`) is
  used here and in the brochure. 02 says 「スピーディーに」, not 「すぐに」, because
  the FAQ gives 3営業日以内 for an update.
- **Pictures** (`SupportScene.tsx`, `SupportScene.module.css`). Drawn in HTML,
  CSS and SVG, so they are sharp at any size. The website is joined by a phone
  (01), a request and the changed opening hours (02), files and a new entry in
  the news (03), the server and domain work (04), https and backups (05), a
  chat (06). They are illustrations: the shop's name, hours, news,
  `example.co.jp` and the chat's answer are sample text, and screen readers
  skip them. Every size is a drawing unit times `--u`.
- **Photos.** The website shows `hero-slide-man-pc.webp`; the chat shows
  `logo-mark.png`. The brochure keeps its flat icons (`support-01`, `02`, `03`, `05`
  and `06.webp`, `support-security.png`).
- **Without motion or JavaScript.** With reduced motion there is no tour and
  nothing slides. Without JavaScript all six texts are open; on phones the cards
  can still be scrolled, and the buttons are not shown.

## COMPARE section (2026-12-24)

Rebuilt to match the client's mock-up (1536 × 1024). From the top:

- a 「COMPARE」 label between two gold rules;
- the serif heading 「ほかの方法との**比較**」 (Noto Serif JP 700; 「比較」 is
  in gold and one size larger, as in the mock-up);
- the lead in the mock-up's two lines;
- the table. The criteria stand on a cream card at the left, each with a
  gold line icon. The two alternatives are white cells under cream headers
  with icons. KOMIKOMI's column is a cream card with a gold frame and a gold
  header, 12.5px taller than the other headers; each of its values has a
  gold tick.

Details:

- **Scaling.** From 1024px up, every size is the mock-up's px times `--m`
  (one mock-up px at a 1536px-wide section), so the section matches the
  mock-up at 1536px and scales with the window. Above 1920px it stops
  growing and stays centred. From 768 to 1023px the same table has fixed
  sizes: the icons stand above the column names and the criteria, and the
  values may wrap. Up to 767px it is still a table, with three columns: each
  criterion is a strip over its row (`--strip`), and KOMIKOMI's column keeps
  its frame.
- **Table.** It stays a real `<table>`, with column and row headers, at
  every width. KOMIKOMI's card is drawn by decorative layers: its cream
  under the table, and its frame and shadow over it. The layers find the
  last column through `--w0`…`--w3`, the columns' widths.
- **Rows.** All rows are 81 mock-up px tall. In the mock-up they vary from
  76.5 to 91px.
- **Copy.** The words are unchanged. `compare.rows[].lines` holds the
  mock-up's line breaks, and `values` the same text on one line, for the
  brochure. The heading is `{ lead, accent }`; the brochure uses
  `compareHeading`. Two departures from the mock-up:
  - it sets 「不要」 larger than the other values; here all values are one
    size;
  - its first note reads 「お見積り」; the site keeps its 「お見積もり」.
- **KOMIKOMI's column** is headed by the client's logo on an almost white
  ground (see "Logo"); the mock-up's own mark was removed.
- **Icons** are drawn in SVG in `Compare.tsx`, after the mock-up's.
- **Fonts.**
  - Noto Serif JP 600 (the label) and 700 (the heading) were added. Google
    serves one variable file for all its weights, so the other serif
    headings are unchanged.

## FEATURE section (2026-12-24)

Rebuilt to match the client's mock-up (1199 × 1312). From the top:

- faint teal ribbons behind the top left of the section;
- a 「FEATURE」 label between two teal rules;
- the serif heading 「サービスの**特徴**」 (Noto Serif JP 800, 「特徴」 in teal);
- the lead 「KOMIKOMIの主な特徴をご紹介します」 (the mock-up has 「特長」; the site
  says 「特徴」 everywhere);
- three white cards. Each has its number in serif, a short rule and
  「POINT」; a line icon in a pale teal circle; the title in two lines; the
  text; and a photo cut by a slanted edge, with a pale teal band along the
  cut. The second card is mirrored, with its photo on the left.

Details:

- **Scaling.** From 1024px up, every size is the mock-up's px times `--m`
  (one mock-up px at a 1199px-wide section), so the section matches the
  mock-up at 1199px and scales with the window. Above 1920px it stops
  growing and stays centred. From 768 to 1023px each card is one column:
  the photo on top with a slanted lower edge, then the text beside the icon.
  Up to 767px the icon stands beside the number, and the title and the text
  take the card's full width, `--inner` at most.
- **Slanted edge.** The photo's frame is skewed by 20° and the photo inside
  it is skewed back, so it stands straight. The edge keeps its angle at any
  card height, and the teal band along it is part of the frame.
- **Lines.** From 1024px up, titles and texts break where the mock-up breaks
  them (`features.items[].title` and `.lines`). Below 1024px they flow.
  `body` is the same text in one string, for the brochure.
- **Copy.** Card 2 is the mock-up's wording. Cards 1 and 3 follow it, except:
  - Card 1: the mock-up's 「初期費用なし」 contradicts the per-page fee, so the
    site keeps 「初期制作費は1ページ15,000円〜」 (see
    [The price model](#the-price-model-decide-first)).
  - Card 3: the mock-up's 「その数分の1のコスト」 would change the claim, so
    the site keeps 「数十分の1」.
  - The mock-up narrows its punctuation. The site keeps full-width
    punctuation, so a few words were cut for the lines to fit:
    - card 1: 「公開後の更新・保守も…定額制です。」 became
      「更新・保守は…定額制。」;
    - card 3: 「一切不要で、」 became 「一切不要。」.
  - As in the mock-up, card 3's title now reads 「置くより」 (it was
    「雇うより」). Card 1's text now ends 「無駄なコストを抑え、…」 and card 2's
    text is new.
- **Cards** are all 310 mock-up px tall. In the mock-up they are 321, 307
  and 300px.
- **Photos.** The site's own photos:
  - Cards 1 and 3 can't zoom out as far as the mock-up does, because the
    photos are already as wide as their frames.
  - Card 2's photo in the mock-up is a different shot. The site keeps its
    laptop photo. It is only 640 × 427px, so it is enlarged about 1.33× on
    a 1920px screen. A larger copy would be sharper.
- **Icons** are drawn in SVG in `Features.tsx`, traced from the mock-up's.
- **Fonts.** Noto Serif JP 800 was already loaded for PROBLEM, so no font
  was added.
- **Removed:** the old striped background (`feature-stripes.png`) and the
  `point` field (「POINT 01」…). The brochure now builds it from the number.

## WORKS section (2026-12-26)

120 sites, named by the client as KOMIKOMI's own work (three on 2026-12-24,
Karino and あけぼの薬局 on 2026-12-28, the others on 2026-12-26). **Before going
live, the client has to confirm that the customers agree** to their names and
screenshots being shown. Some screenshots show actors or models, whose agreement
is a matter of its own.

Each card has a picture (the site's first view on a computer, with a phone in
front of it, on a pale blue panel), the industry and area, the site's and the
customer's names, two or three sentences on the site, its page count or type,
and 「サイトを見る」. The link covers the whole card and opens the site in a new
tab.

- **Content** (`src/content/works.json`, types in `works.ts`; the order there is
  the order on the page). Everything on the cards was read off the live sites.
  The text says only what a site offers. It says nothing about why the customer
  came to KOMIKOMI, what KOMIKOMI did besides building the site, or any results.
  The customer's name is left out where the title already says it or the site
  doesn't. The first three cards give the page count (`scope`), the others the
  type of site (`kind`).
- **Not on the page**, from the client's list of 143:
  - dead links: slowtrain.tbs.co.jp, reversecell.or.jp, fullacera.com,
    kyouto-gashinkai.jp (404), saloevo.com (no answer); the AQUA and SEIKO
    special pages (they forward to the brand's general page);
  - other makers' own sites: NASA, Lusion, 14islands, monopo, homunculus,
    kirifuda, crack, Forest Dali, and the web production companies IHJ,
    ハジメルWEB, ウェブナラ, チェンジ, TANOMATO and SEO-FREE;
  - removed at the client's request: fine-tuning.com (2026-12-27), labnote.site
    and luckybronzecoin.com (2026-12-28);
  - crossoffice, aderans, suguro and biophilia are in `works.json` but refuse
    automated screenshots. Each one appears as soon as it has a picture.
- **No customer voices.** `voice` is ready for the customers' own words about
  KOMIKOMI. With them, the heading can become 「制作実績・お客様の声」 again.
- **Layout.** Three cards in a row from 1024px up, two below that. On phones
  they are small: picture, line of business, name, customer and link; the
  description, area and page count stay on wider screens. No name is cut off.
  Picture, name, text and foot line up across a row (CSS subgrid).
- **Fields** (`WorksFilter.tsx`, `FIELDS` in `works.ts`). The panel over the
  cards shows the works of one field: twelve lines of business, because the
  visitors are owners looking for a site like theirs. Each site is in one field,
  by what the business does, not by the type of site.
  - The numbers are counted from the works on the page, so they can't be wrong. A
    field without works isn't shown.
  - `FIELDS` has the names and the order. A new field also needs an icon in
    `WorkFieldIcon.tsx`, and the panel is drawn for twelve (6 × 2, 4 × 3, 2 × 6).
  - They are radio buttons: the arrow keys work, and the choice is announced.
    The blue plate glides to the chosen field (not with reduced motion).
  - If the cards can't be loaded, the choice goes back to where it was.
  - On phones the fields are two rows of chips that can be pushed sideways; the
    chosen one comes to the middle.
  - Without JavaScript and on paper the panel is left out.
- **Pages** (`WorksList.tsx`, `WorksPager.tsx`; since 2026-12-27, instead of
  「もっと見る」, which made the page some 22,000px longer). The cards come in
  pages of two rows: six on a computer, four on a tablet or phone (`WIDE` in
  `WorksList.tsx`). 「← 前へ　1 / 20　次へ →」 turns them in place, so PRICE is always near.
  - The pager stands under the cards. Once a page has been turned it stays at
    the window's lower edge while the cards are there: the button is always at
    the same place. A new page begins at its first card, below the header.
  - On touch screens a swipe turns the page too.
  - The pages go round in a circle, both ways: after the last comes the first.
  - **The light.** A white light goes round the pager's edge, clockwise from
    「→」 and back to it; then the next page comes by itself. One round is
    `--lap` in `WorksPager.module.css` (12 seconds). The light is as fine as the
    line it runs on (1px, with a long tail and hardly any glow): the client found
    the first one, 4px on a white pager, far too thick. White needs a dark
    ground to be seen that fine, so the pager has the blue of the chosen field,
    with white text (4.6 : 1 or more). It is an SVG stroke, so that
    it has the same speed on the straight parts and in the bends, and the page
    turns when its CSS animation ends: the two can't drift apart.
    - It moves only while the whole pager is in the window. It waits while the
      mouse has moved onto a card, a finger is on one, or a card has the
      keyboard's focus. A mouse that only lies over a card after scrolling
      doesn't count.
    - Any turn, a chosen field, a failed load and coming back from another tab
      start a new round.
    - A page that turns by itself doesn't scroll to its first card and isn't
      announced. The window is scrolled by the difference in height, so that the
      pager and PRICE stay where they are (`holdPager`).
    - 「自動切り替えを止める」 comes first in the pager for keyboards and screen
      readers, and is seen when it has the focus (WCAG 2.2.2). With reduced
      motion there is no light, and no page turns by itself.
  - A field starts at its first page; with one page there is no pager. When the
    window changes its width, the page with the same work is shown.
  - The page itself carries only six cards (`FIRST_WORKS`). The others are
    loaded with the first turn or field (`WorksPage.tsx`), because all of them
    together would more than double the page's weight. The pictures of the next
    page are loaded ahead, unless the visitor saves data.
  - Without JavaScript the first six are shown.
- **Adding a work.** Only sites KOMIKOMI made, with the customer's permission:
  the heading and the lead tell visitors so.
  1. Add an entry to `src/content/works.json`, with its `field` (the ids are in
     `FIELDS`; the build stops at an unknown one).
  2. Make its pictures and the list of pictures:

     ```bash
     PLAYWRIGHT_PATH=/path/to/node_modules/playwright \
       node scripts/build-works-shots.mjs          # the works without pictures
     PLAYWRIGHT_PATH=… node scripts/build-works-shots.mjs enman fpc   # again
     ```

     For a site that refuses the script, put your own screenshot at
     `src/assets/images/works/<id>-pc.webp` first. Slow openings need a longer
     wait (`SETTLE=20000`).

## PRICE, ASSURANCE and FLOW (2026-12-25)

Built from the client's three mock-ups (PRICE 1218 × 1292, ASSURANCE and FLOW
1536 × 1024). FLOW no longer follows its mock-up, see the next chapter. All text
is live and every icon, wave and ribbon is SVG or CSS; only the laptop is a
picture.

**Scaling.** Sizes are the mock-up's px times `--m`, which follows the
section's width up to 1920px. Below 1100px (ASSURANCE: 1200px) `--m` is fixed,
so the text stays readable, and the layout changes:

| Section | Tablet | Phone |
| --- | --- | --- |
| PRICE | three narrow cards from 860px, then one per row; the monthly panel's photo and price on top of its list | one column |
| ASSURANCE | two columns from 860px, then one | one card, its terms divided by hairlines; details under the icon |

**Wording from the mock-ups.** 「料金プラン」; the 「おすすめ」 badge on Standard
(`recommended` in `pricing.plans`); 「MONTHLY SUPPORT」; バックアップ as its own
item; FLOW's lead (still used). 「別途お見積もり」 is no longer on the page (the notes say the
same) but stays in the brochure.

**Differences from the mock-ups.**
- The section backgrounds fade in and out, and there is more space above the
  headings, so that the sections join without hard edges.
- The ASSURANCE mock-up reads 「データー式」 (a long-vowel mark); the site keeps
  「データ一式」.
- `MEASURE` in `Assurance.tsx` sets where each card's details wrap on wide
  screens. Adjust it if a term's wording changes.

**Photograph.** The laptop is cut from the mock-up by
`scripts/build-price-art.mjs <price.png>`, so it is small (215px wide in the
design) and a little soft on large screens. Replace it with the original if the
client has it.

## FLOW section (2026-12-26)

A flight of six stairs with an object on each, standing on a white sheet that
holds the text (`components/home/Flow.tsx`, `Flow.module.css`). The client
turned down three designs (white cards, icons on a thin stream, a picture per
step on two bands). The stairs came close, but their names stood at six
heights and the text was long. This version is made to be understood at a
glance:

- **One line of names.** Each step has a short name and three short lines
  (`name` and `brief` in `flow.steps`, `content/home.ts`), all at the same
  height. The brochure keeps the longer `title` and `lines`. Change both
  together. `brief` of step 4 contains the `ASSUMED` statement of its `lines`.
- **What to expect.** Three arrows sum up the way (`flow.phases`): reply within
  3営業日, launch about 1週間 after the order, 月額9,800円〜 afterwards. The values
  come from `content/facts.ts` (`REPLY_DAYS`, `LEAD_TIME`, `PRICES`).
- **The pictures** are rendered by `scripts/build-flow-scene.mjs`, a small ray
  marcher that needs only Node and sharp. Shapes, colours and light are in that
  file. `flow-stairs.webp` is the whole flight, `flow-object-01…06.webp` each
  object on a slab. A full render takes several minutes; add a low sample count
  and a folder for a quick look: `node scripts/build-flow-scene.mjs objects 8 /tmp/look`.
- **The stairs' edges are the text's columns.** One step is a sixth of the
  picture (`STAIRS.width`), one column a sixth of the sheet.
- **Layouts.** From 1200px: the title in the space over the lower stairs, one
  column under each stair. 700–1199px: the stairs, then two rows of three
  steps. Below 700px: each step beside its own object, each arrow on top of
  its steps (by `order`; the document order stays steps, then arrows).

## ASSURANCE terms (2026-12-25)

The owner asked for the placeholders to go: they made the site look
unfinished. Each one now holds a recommended term. These are the terms
buyers of monthly-fee websites check first, set on the buyer-friendly side
of common practice. **They are written as `ASSUMED`**: on the page they are
ordinary text, but `check:content` still lists them. They must match the
real contract (or terms of service) before the site goes live.

| Term | Recommended wording (`TERMS` in `src/content/facts.ts`) | Why |
| --- | --- | --- |
| Minimum term | 12ヶ月; afterwards, cancellable month by month | The original's own template example; the second part was already on the site |
| Domain | Registered in the customer's name; theirs to keep after cancelling | Buyers are told to check exactly this |
| After cancelling | Hosting ends; all text and image data is handed over free of charge | Answers 「解約したらサイトが消える？」 |
| Price changes | Never without notice; at least 3 months ahead | Answers the fear of price rises during the contract |
| Contract type | Directly with the company, with no lease or credit company in between | Lease contracts for websites are a known source of disputes |
| Monthly scope | Simple text and image updates, up to 5 a month, at no extra charge | Gives 「修正のたびに費用はかからない」 a clear limit |

The same wording reaches every place that uses these terms: the FAQ (four
answers), the price section's 「更新の目安」 and the brochure.
Each card also shows the answer in a few words (`assurance.items[].point` in
`src/content/home.ts`, also `ASSUMED`). Change it together with the term.

The remaining placeholders followed the same day: see "No placeholders left".

## Colours (2026-12-25)

The whole site is light blue, except the main visual (the hero, with the
header over it) and PROBLEM below it, which keep their own colours. This
replaces the gold, teal, royal blue, yellow and mint that the notes on single
sections and the older check results in this file still mention.

- **Tokens** (`src/app/globals.css`):

| Token | Colour | For |
| --- | --- | --- |
| `--color-navy` | `#0b2a4a` | headings, text on light blue |
| `--color-blue` | `#0b74b5` | logo, links, small accents and icons |
| `--color-sky` | `#1c93d8` | large accents, lines |
| `--color-sky-fill` | `#6cbff0` | main buttons, badges |
| `--color-sky-soft` | `#b4e0fa` | second buttons, the closing band |
| `--color-sky-pale` | `#dff1fd` | the forms' 「任意」 tags |
| `--footer-tone` | `#6cbff0` | the footer's lower edge |
| `--color-sky-mist` | `#f0f8fe` | panels, table heads |

- **Rule:** light blue surfaces carry navy text; white is not readable there.
- **Main visual:** `--hero-dark`, `--hero-teal` and `--hero-mint` are its own,
  so a change of the site's palette does not reach it. On upright phones it has a
  blue-black shade and the site's blues instead.
- **Pictures:** the flat icons, the closing band's waves and the edge of the
  PRICE laptop were recoloured; photographs keep their colours, except the
  sub-pages' banners, which have a blue cast (a CSS filter). The WORKS
  screenshots show the clients' own sites and are untouched.
- The PDF, share image, logo and icons were regenerated.

## Layout and section titles (2026-12-25)

The home page's layout follows the client's second reference page. Where the
section chapters above describe a full-width layout, a section label
(「SUPPORT」 …), a serif or two-colour heading, or a background picture, this
chapter replaces them.

- **Column.** Every section's content is `--inner` wide: at most 1160px,
  centred, with at least `--gutter` (20–64px) at the sides. The tokens are in
  `globals.css`. Each section's scale is `--inner` divided by its design width.
- **Frames.** Gone since 2026-12-25: every section stands directly on the
  page's background, see [Background](#background-2026-12-26).
- **Titles** (`components/ui/SectionTitle.tsx`). One component for all
  sections: a bold title over a brush stroke that is drawn in on entrance,
  then a centred lead. In the FAQ it stands inside the panel. A section can
  override `--title-color`, `--title-brush`, `--title-brush-end` and
  `--title-lead`, as PROBLEM (gold) does.
- **Removed.** The English labels, `SectionHeading`, the dot grid, the closing
  band's waves and `support-bg.webp`.

## Background (2026-12-26)

In the style of the client's own site, company-site-xi-vert.vercel.app
(`css/sky.css`), at the client's request: white to pale sky with a fine grid of
dots, Japan in dots, large soft shapes that lean in from the margins, waves
between sections, and thin streaks of light. It lies behind everything below
PROBLEM and behind the inner pages. The hero, PROBLEM and the footer have their
own backgrounds.

(Six earlier versions were rejected: flat hills and circles; one rendered
picture of folded cloth per section; an own drawing after the same reference;
that site's background copied as it is; three-dimensional clouds with soap
bubbles, which do not suit a company's site; and pale diagonal planes.)

What differs from the reference, and why:

- **Composition.** The copy looked muddled here, because shapes, waves and
  lines met in one place and the sections' tones lay over them. Now every
  section has its own few shapes, mostly one on each side at a time, and the
  tones lie under them.
- **Finish.** The shapes have a gradient and a fine white edge; some have a thin
  line beside them. A wave is two ribbons that cross.
- **No mark at Tokyo.** On the reference it stands for that company's office.
- **Calmer.** Three meteors instead of five, fewer stars, no ripple.

The code is in `components/ui/Scenery.tsx` and `Scenery.module.css`:

- **`Sky`** (in `SiteChrome`, on every page) stays in place while the page
  scrolls: the ground, the 30px dot grid, the map (`japan-dots.svg`;
  `japan-dots-s.svg` below 1024px; from Natural Earth's public-domain
  coastlines), the meteors and the shapes' colours (`Paint`).
- **`Scenery`** goes around the content. `opening` (home page) lets PROBLEM's
  lower edge melt into the page's white.
- **`Scene look="…"`** goes around one section and draws its shapes from the
  list `LOOKS`: `blob`, `wave`, `beam` (streak of light) and `spark` (star).
  FLOW and the closing call to action have no `Scene`: they have their own
  stairs and band.

| Value | Meaning |
| --- | --- |
| `y` | The shape's centre, in % of the section's height, or as a length from its upper edge |
| `side`, `out` | The side of the window, and how far the shape lies outside it (negative: inside) |
| `size` | A blob's width |
| `form`, `look` | Which of the three outlines, and which colour (`sky`, `aqua`, `lilac`) |
| `line` | A thin line beside the blob's edge |
| `flip` | A wave the other way round |
| `tone` | A soft tone behind the whole section (`sky`) |

`out` and `size` count in `--unit`, which is 1% of the window, but at least
7.2px and at most 21px.

Rules to keep when changing it:

- One large shape on each side at a time, none on top of another, none under a
  title.
- No section gets a ground of its own, except the closing call to action, whose
  band has curved edges like the waves. A tone ends at zero on both sides,
  otherwise a line appears between two sections.
- WORKS and the FAQ place their shapes by length, because their height changes
  when the page is turned or the category is switched.
- Below 768px only the blobs, the waves and the dots show, because streaks and
  stars would run through the text.
- Measure the contrast of text again after making a colour deeper.
- Reduced motion has no meteors; print and forced colours show a plain page.

No containers: the white sheets of SUPPORT, COMPARE, PRICE, FLOW and the inner
pages are gone since the first version. The FAQ is one white panel, and FLOW's stairs
stand on a white sheet; the PRICE example, the company table and the panels of the inner pages are
translucent white.

PROBLEM's building drawings (`scripts/build-problem-city.mjs`) fade out by a
mask. Before, their haze coloured the wall behind them and ended in a visible
vertical edge beside the photograph.

## Logo (2026-12-25)

The client's logo replaces the typed 「KOMIKOMI」 in the header, the footer,
the COMPARE table, the brochure and the share image. Text inside sentences
stays text.

- `scripts/build-logo.mjs <logo.png>` makes `src/assets/images/logo.png`,
  `logo-mark.png` (the initial K, for the favicon and touch icon),
  `logo-white.webp` (for the footer) and `public/logo.png` (structured data)
  from the client's 2172 × 724 PNG. It removes faint specks around the letters;
  shapes and colours are unchanged. For a new logo, run it, then regenerate the
  icons, share image and PDF.
- `components/ui/Logo.tsx` shows it; `className` sets the height.
- Over the hero video the logo is white (a CSS filter), because its dark blue
  can't be read there. It turns blue with the white header.
- `HeaderOverHero.tsx`: a long jump down on a phone used to leave the header
  in its white-on-transparent state. Its observer now catches such jumps.

## FAQ section (2026-12-26)

One panel, chosen by the client from three proposals. It replaces the version
of 2026-12-25, which followed a reference page (handwritten title, questions
gliding in from both sides, random ？ and ！ marks).

- **Look:** a white panel with a light blue side. On the side the title and the
  four categories, on the white the questions of the chosen category, divided
  by thin lines. From 640 to 899px the categories stand in one row above the
  questions, below that two by two.
- **Content:** `faq` in `src/content/home.ts`. Each question names its
  `group`; `FAQ_GROUPS` sets the order and the wording of the categories. The
  numbers beside them are counted. The first question of each category is open
  at the start, so put the most important one first. The brochure uses the
  same questions in the order of `items`.
- **Switching** (`FaqPanel.tsx`): tabs with arrow keys, Home and End. The blue
  plate glides to the chosen category, the panel eases to its new height and
  the questions fade in one after another (about half a second). With reduced
  motion it changes at once.
- **Nothing is lost by hiding:** all questions are in the HTML. The browser's
  "find in page" finds the hidden ones and opens their category
  (`hidden="until-found"`, where the browser has it). Without JavaScript and in
  print all categories stand below one another; print also shows every answer.
- **Opening:** native `<details>`; several can be open at a time.
- **Background:** the shapes of the `faq` scene are placed by length, because
  the panel's height changes.
- **Removed:** `FaqMotion.tsx`, `faq-motion.ts`, the Yusei Magic subset
  (`src/fonts/`) and `look="hand"` of `SectionTitle`.

## Closing call to action (2026-12-26)

「ホームページのこと、まずはお気軽にご相談ください」, between FLOW and the FAQ
(`components/home/CtaBand.tsx`, copy in `cta`, `content/home.ts`).

- **Band.** Light blue from side to side with curved edges. The curve is written
  down in two places that must match: the mask (`--edge`, `--edge-end` in
  `CtaBand.module.css`) and the white lines along it (`Edge` in `CtaBand.tsx`).
- **Pages.** Three pages of the real brochure (cover, FEATURE, PRICE), as
  pictures: `guide-cover.webp`, `guide-feature.webp`, `guide-price.webp`. Render
  them again whenever the brochure changes (see
  [Regenerating](#regenerating-the-brochure-share-image-and-icons)). They
  lie in one pile and fan out when the section scrolls into view.
- **Under the buttons.** `PDF・全7ページ` counts `BROCHURE_PAGES`
  (`content/site.ts`), which the brochure's page numbers use too, and the reply
  time is `REPLY_TIME` (`content/facts.ts`).
- **Widths.** From 1160px the text is at the left and the pages at the right;
  below, everything is centred, with the pages between text and buttons.
- `StickyCta` watches this section by its id, `cta-band`.

## Opening (2026-12-27)

`components/home/Opening.tsx`, `lib/opening.ts`, `lib/opening-scene.ts`. When the
home page is loaded, a light blue stage covers it for about 3.5 s. Modelled on
the opening of the client's reference site, written for this one:

1. A light goes round on a thin orbit until the script is ready (CSS only).
2. About 400 pieces of glass, cut from the logo, come in on that orbit and land
   in the order in which a hand writes the logo. The six services ride on the
   orbit and go into the logo: 込み込み, everything included.
3. A ring closes round the logo; under it 「更新も、管理も、込み込み。」.
4. The stage opens inside the ring, the logo goes to its place in the header
   (white over the film), and the hero's copy, the header's links and the film
   follow.

- **When.** On every load of `/`, also with a #hash (it opens onto that section).
  From the second time of a visit (`sessionStorage`) it takes half the time. Not
  on links within the site, on the browser's "back", with "reduce motion", high
  contrast, data saving, without JavaScript or on paper.
- **Ending it.** A click, a tap, a key, scrolling or SKIP, from the first paint on.
- **If something is missing.** The page shows after 5 s without the script, after
  2.5 s without the logo's picture, and at once if the canvas fails.
- **State.** `<html data-opening>`, set before the first paint by the script in
  `app/layout.tsx`. `onOpened()` lets others wait for it (scroll-in, film).
  `--entrance` in `motion.css` delays the hero's parts.
- **Search and speed.** The page lies complete under the stage. In a test its
  largest picture still counted as shown after 0.6 s (LCP), layout shift 0.
- **Changing it.** Words: `opening` in `content/home.ts`. Times: `FIRST`, `PEN`
  and `OPENING` in `opening-scene.ts`, `STAND` and `HURRY` in `Opening.tsx` (then
  also the bar's 3.45 s in the CSS). A new logo needs new strokes in
  `logo-strokes.ts`. To remove the opening, take `<Opening>` out of the home page
  and `OPENING_SCRIPT` out of `app/layout.tsx`.
- Do not scale the film while the stage opens: without a graphics card that alone
  took the rate from about 30 pictures a second to 10.

Checked 2026-12-27 in headless Chrome only, at eleven sizes from 320 × 568 to
2560 × 1300: 36–58 pictures a second while the pieces fly and about 30 while the
stage opens, on a machine without a graphics card. Safari and Firefox are not checked.

## Hero video (2026-12-23)

The client's 10-second clip (two people talking in an office, with music)
fills the hero, looped, in place of the photo slideshow, from the top of the
window: the header is transparent over it. The buttons, prices and points
were restyled to sit on it. Code: `src/components/home/Hero.tsx`,
`HeroVideo.tsx` and `HeaderOverHero.tsx`, with their CSS Modules, and the
header's CSS (`src/components/layout/SiteHeader.module.css`).

**Two films (2026-12-28).** Phones held upright show a clip of their own, a
9-second portrait film (9:16) from the client. Everything else keeps the
landscape film: computers, tablets, and a phone turned on its side, which is
wider than it is tall.
- The phone film is for windows up to 767px wide, the phone layout. The exception
  is a phone lying on its side (541 to 767px wide, less than 520px high): the copy
  would cover the faces.
  The condition is written three times and must stay the same: `PHONE_FILM` in
  `HeroVideo.tsx` (with its opposite, `WIDE_FILM`), and a media query each in
  `Hero.module.css` and `HeroVideo.module.css`.
- The phone film fills the first screen, from the ceiling to the table, with the
  copy over its lower half, as on computers. (First it was cut to a window at the
  top, like the landscape film; more than a third of it could not be seen.)
- Both films are listed in `hero.films` in `src/content/home.ts`.
- A visitor downloads only the film and the first frame of their own screen. The
  film is chosen by script, because older browsers ignore `media` on a video's
  `<source>`; the first frame by `<picture>`, which works without script.
- Turning the phone changes the film; the sound and pause choices stay.

**When it plays.**
- It plays while the hero fills at least half of the window (its bottom edge
  is below the middle of the window). Once the next sections take over, it
  pauses, and its sound fades out with it. Scrolling back resumes it.
- It pauses at once while the tab is in the background.
- After an opening (see above) it starts once the stage is open.
- When the visitor opens another page, Next keeps the home page in memory,
  hidden. The video is paused there and resumes on return, if the hero is
  on screen.
- The pause button stops it until the visitor presses play (WCAG 2.2.2).
  Media keys and the phone's media notification follow the same rules.
- Visitors who prefer reduced motion see the first frame and a play button;
  it does not start by itself.

**Sound.**
- Browsers don't allow sound before the visitor has clicked, tapped or
  pressed a key on the page. So the video starts muted, and the visitor's
  first click, tap or key press anywhere turns the sound on (it fades in over
  0.8 s). Where the browser already allows sound (for example Firefox with
  autoplay allowed), it starts with sound.
- The SOUND button, next to the pause button, turns the sound off and back
  on. The choice is kept for the visit (`sessionStorage`,
  `komikomi:hero-sound`), so a visitor who turned it off is not surprised
  again on the next page view.
- iPhone and iPad ignore volume changes from scripts, so there the sound
  starts and stops without the fade.

**Files.**

| | Computers, tablets | Phones, upright |
| --- | --- | --- |
| AV1 + Opus (`public/videos/`) | `hero.webm`, 1.24 MB | `hero-phone.webm`, 1.02 MB |
| H.264 + AAC (`public/videos/`) | `hero.mp4`, 1.84 MB | `hero-phone.mp4`, 1.42 MB |
| First frame (`src/assets/images/`) | `hero-video-poster.webp` | `hero-phone-poster.webp` |
| Client's source file | 1280 × 720, 10 s, 3.16 MB | 720 × 1280, 9 s, 3.30 MB |

- Browsers that can play AV1 take the WebM (Chrome and Firefox; Safari only on
  recent Apple devices), every other browser the MP4.
- The first frame is shown until the video plays and for reduced motion.
- All encodes look the same as their source (SSIM 0.99). The first and last
  frames match, so the picture loops without a jump. The source's sound starts
  mid-waveform, which clicks at every loop; the encodes fade the sound in and
  out over 10 ms at the ends.

**Replacing a video.** Run `scripts/encode-hero-video.sh path/to/new.mp4`, for
the phone film with `phone` at the end (needs ffmpeg with libsvtav1, libx264,
libopus and libwebp), then build. Then check the layout: it was fitted to these
clips. The crop is set by `--focus` in `HeroVideo.module.css`:
- Computers: bottom centre. On screens wider than 16:9 the crop moves down to
  keep the heads below the header; that formula uses where the heads start in
  this clip (row 150 of 720), so update it with a new clip.
- Tablets, and phones on their side: 56% across.
- Phones, upright: the whole height of the film. The copy starts 56px below the
  lower chin. Where the screen is too short for that, the film and the copy move
  up together until the first button fits (from 760px high also the second one), at
  most until the taller head is just below the header. The numbers are in
  `Hero.module.css` (`--chin`: 50.4% down the film; 19.2% from the hair to that
  chin; `--copy-need`: the height of the copy down to the button); update the first
  two with a new clip, the last one with new copy.

**Layout.**
- Desktop and landscape tablets: the video fills the whole first screen,
  behind the header. The copy and the two buttons sit at the lower left, the
  price card at the lower right, and the video controls under the card. A
  dark gradient rises from the bottom behind the text. Type and spacing step
  down at 1439px (and on short windows up to 1679px) and at 1140px.
- The hero uses the header's grid (a 1280px box with 40px sides, 20px from
  1140px down; the footer uses it too): the logo sits above the headline,
  and the header's two buttons end above the price card's right edge.
- Portrait tablets (windows up to 1023px wide, or no wider than 6:5) and phones on
  their side: the video is a window at the top, behind the header, that fades into
  the dark background; the copy, buttons and price card follow below it. The
  controls sit just below the header, between the two people.
- Phones, upright (redesign, 2026-12-28): a cinema title. The film fills the first
  screen; over its lower half, on a shade that lets it through, stand
  「ホームページは、まるごとお任せ。」 from edge to edge, the two prices between
  hairlines and the buttons, the first with its arrow in a round of its own. What
  takes reading (the lead, whose last sentence is the title there, the three
  promises and the first note) is on a white sheet that lies over the film's end
  and ends in the tone of the next section. The controls are one slim capsule below
  the menu button; on screens up to 600px high it lies over the copy instead.
  The HTML is the same for all screens: on phones `.copy` and `.offer` have
  `display: contents`, and a grid puts their parts in this order.
- The buttons are two `Button` tones: `light` (white, for the
  brochure) and `glass` (frosted outline, for the consultation).

**Header over the video.**
- While the hero is behind the header, the header is transparent: white
  logo and links (with a mint underline on hover), a white 「資料ダウンロード」
  and a frosted 「お問い合わせ」 (the same pair as the hero's buttons). A soft
  shade runs down from the top of the window, so the white text stays
  readable over the bright ceiling of the film.
- Once the hero has scrolled up past the header (the next section is behind
  it), the header fades back to its usual white bar with the brand colours.
  Scrolling back up makes it transparent again. On phones the menu button
  follows the same rule.
- How: `HeaderOverHero.tsx` puts a 1px marker one header height above the
  hero's bottom edge and sets `data-header-overlay` on it while it is below
  the top of the window. The header's CSS reads
  `html:has([data-header-overlay])`. The attribute is in the server HTML, so
  the first paint already has the transparent header, and it is removed
  when the visitor leaves the home page (Next keeps the page hidden in the
  DOM), so other pages always get the white header.
- With Windows' high-contrast mode the header stays a solid bar.

**Known limits.**
- Tested only in Google Chrome on Linux. Check Safari (iPhone, Mac) and
  Firefox before launch: that it plays muted on load, that the first tap
  turns the sound on, and that Safari plays the MP4.
- The video adds about 1.2 MB to the home page (phones: 1.0 MB, Safari: 1.4 MB). It starts loading after the
  page is shown, so it does not delay the first paint.

The three-slide carousel (`HeroCarousel`) and two of its photos were removed.
`hero-slide-man-pc.webp` stays: the brochure, the share image and SUPPORT use it.

## No placeholders left (2026-12-25)

The owner asked for every remaining placeholder label to go.

**Recommended wording, as `ASSUMED`.** On the site it is normal text;
`check:content` still lists it. It must match what the business really does.

| Fact | Wording | Shown in |
| --- | --- | --- |
| Update turnaround | 3営業日以内 | FAQ, brochure |
| Time to launch | 5ページ程度で約1週間 (`LEAD_TIME`; given by the client on 2026-12-27, no longer `ASSUMED`) | Flow, FAQ, brochure |
| Meetings | Phone, e-mail or online; no visit needed; nationwide | FAQ, brochure, `/company` (対応エリア) |
| Payment | Bank transfer on invoice; build fee at the contract, monthly fee after launch | FAQ, brochure |
| Safety measures | Five basic measures for personal data | Privacy policy, section 5 |

**Left out until supplied (`TBD`).** The company name, representative,
address, founding date and the policy's date cannot be recommended, only
known. `TBD()` now returns an empty string and the pages skip the line. Fill
them in `COMPANY` (`src/content/facts.ts`) and `POLICY_DATE`
(`src/content/legal.ts`), and they appear by themselves. Without the name:
- `/company`, its footer link and the brochure's last page say サービス概要,
  and list the service, area, prices and contact;
- the privacy policy speaks of the service's operator (運営者), and says that
  the name, address and representative are given on request without delay.
  Someone must be ready to answer such requests.

The policy's contact point is the contact form. The note asking for a
professional's review was for the client, so it moved off the page to
"Before going live".

## Content to confirm

### The price model (decide first)

The original contradicted itself. The copy now uses an initial production
fee of 1ページ15,000円〜 plus 月額9,800円〜 for updates and management. If the
build is in fact included in the monthly fee, the hero, price section,
comparison, FEATURE card 1, FAQ 1, the brochure and `src/content/facts.ts`
must change together. (The FEATURE mock-up says 「初期費用なし」; the site
does not, for this reason.)

### Markers

Facts only the client can give are written with two helpers from
`src/content/markers.ts`:

| In the source | On the site | Meaning |
| --- | --- | --- |
| `TBD("…")` | nothing: its line is left out | Unknown: the client must supply it. Not for use inside a sentence |
| `ASSUMED("…")` | normal text | A reasonable assumption: the client must confirm it |

Most of them are in `src/content/facts.ts`, so one change updates the home
page, the FAQ, the brochure and the metadata together. To resolve a marker,
replace `TBD("…")` or `ASSUMED("…")` with the confirmed wording as a plain
string.

- **Slots** complete a sentence (`最低契約期間は${…}です。`).
- **Sentences** are whole sentences ending in 「。」.

`npm run check:content` lists what remains. On 2026-12-27 it listed 5 to
supply and 29 to confirm.

Settled so far: prices are shown before tax, 「表示価格は税別です。」
(`TAX_STATUS` in `src/content/facts.ts`, 2026-12-23). The name's meaning,
「更新も、管理も、月額料金に「込み込み」。だから、KOMIKOMI。」, is the client's own
wording in the SOLUTION mock-up (2026-12-23). The time to launch,
「5ページ程度で約1週間」 (`LEAD_TIME`), is the client's own figure (2026-12-27).

**To supply (要確認, 5):**
- Company (4): name, representative, address, founding date.
- Privacy policy (1): the date it takes effect (the day the site goes live).

**To confirm (仮, 29):**
- Added with "No placeholders left" (9): update turnaround,
  meetings, payment, the area covered, and the five safety measures.
- Recommended contract terms (11; 2026-12-25, see ASSURANCE terms):
  - six terms: minimum term 12ヶ月; the domain in the customer's name; data
    handed over free on cancelling; 3 months' notice of price changes; a
    direct contract; up to 5 simple updates a month;
  - the five short answers on the ASSURANCE cards. The sixth, 「12ヶ月」, is
    the term itself.
- The reading コミコミ (home page title, company page).
- PROBLEM: 「多くの企業・ご担当者様から、こんなお悩みを伺います」 (from the mock-up;
  it says many companies have told them so).
- 「期間満了後は、1ヶ月単位でいつでもご解約いただけます。」 The original's template text
  said this.
- Enterprise: 「月60時間までの更新・運用作業」. The original said only 「月60時間まで」.
- The monthly fee includes お知らせ・ブログ記事の投稿代行 and Web運用・改善のチャット相談.
  The original listed both as services, but did not say whether the fee
  covers them.
- Flow step 4: 「制作の途中でも、内容をご確認いただけます。」
- FAQ: renewals of existing sites are accepted.
- 「無料で」相談する: consultations are free.

**Provisional assets:**
- The PDF and the share image contain the current copy. Regenerate them
  after the facts are filled in.
- The glass buildings in the PROBLEM section's lower corners are vector
  drawings: the mock-up's building photographs were not supplied. A
  photograph can replace them (see PROBLEM section).

## Phones (2026-12-27)

Everything up to 767px was laid out anew, page by page. **From 768px up nothing
was changed**: the rules stand in `@media (max-width: 767px)` blocks at the end
of each CSS module.

- **Measures** (`:root` in `globals.css`): `--gutter` 20px at the sides,
  `--inner` for the content (560px at most), `--section-pad`, and one card
  (`--card-radius`, `--card-shadow`) for all sections and the inner pages.
- **Type.** Text is 14–15px, titles 21–30px by the window's width.
- **Line breaks.** A phone's line holds about twenty characters.
  - Titles, centred texts, notes and short lists break between phrases only.
    `<Phrases>` splits the text (`src/lib/phrases.ts`) into inline blocks, because
    Safari doesn't know `word-break: auto-phrase`. From 768px up the spans have no
    style.
  - Running text fills its lines, left-aligned (justified, it had gaps).
  - A new text that breaks badly: add the case to `ENDS`, or shorten the text.
- **Header.** A bar over the full width; the menu opens out of it.
- **Hero.** Upright phones have a film of their own, which fills the first screen
  with title, prices and the first button over it (see "Hero video", Layout).
- **SUPPORT.** Six buttons and one row of cards that scrolls sideways (see "SUPPORT
  section").
- **「ページの先頭へ」** lies over the text on a phone, so there it only comes when
  the visitor scrolls back up (`PageTop.tsx`).
- **Background.** Only the soft light, the shapes and the waves; no dots and lines.
- The home page is about 15,200px long at 390px (20,700 before 2026-12-27).
- Landscape phones wider than 767px get the tablet's layout.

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
- `src/app/icon.png` (192px, transparent corners);
- `src/app/apple-icon.png` (180px, full square: iOS rounds it).

`--only icon` redraws the support section's security icon
(`src/assets/images/support-security.png`).

`--only guide` writes the brochure pages shown in the closing call to action
(`src/assets/images/guide-cover.webp`, `guide-feature.webp`,
`guide-price.webp`, 900px wide).

The PDF uses the system font Noto Sans CJK JP, so it stays small. Generate it
on a machine that has that font.

## Before going live

1. Settle the price model and resolve every marker:
   `npm run check:content -- --strict` exits 0. In particular, the contract
   terms on the site (ASSURANCE, FAQ) are recommendations: make the real
   contract say the same, or change the site.
2. Regenerate the PDF, the share image and the icons, then build (see above).
3. Set the mail settings (`CONTACT_MAIL_TO`, `SMTP_USER`, `SMTP_PASSWORD`) on
   the hosting service, and send a test from both forms:
   the enquiry, the automatic reply and the brochure request must arrive. The
   rate limit is kept in memory (per server instance), so it slows spam down but does not
   guarantee a limit. Add a captcha (for example Cloudflare Turnstile) if spam
   gets through.
4. Fill in the company details, and have the privacy policy checked by a
   professional. It must cover any foreign service that receives form data
   (外的環境の把握), and its safety measures must be the ones in place.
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
   - `og-image.png` and the brochure (also its pages in the closing call to
     action) reuse the hero photo (`hero-slide-man-pc.webp`), as does the drawn
     site in SUPPORT.
   - The redesign's pictures came with the client's mock-ups: the PROBLEM
     and SOLUTION photos; the PRICE laptop; the SOLUTION office and leaves,
     which are cut from the mock-ups themselves. Confirm where they come from and that the site may use
     them. The FEATURE
     redesign uses the site's existing photos; its mock-up's photo for card
     2 is not on the site.
   - The hero video, including its music: confirm the client may use both
     on the website (the music's licence in particular).
   - WORKS: every customer shown (120 sites) agrees to it, with their
     names, their site's screenshots and a link. The screenshots show their
     photos and copy.
7. Check that `SITE_URL` in `src/content/site.ts` is the production address.

## Motion, buttons, header, footer and sub-pages (2026-12-25)

**Motion** (`src/app/motion.css`). One easing and a few quiet moves (`m-rise`,
`m-side`, `m-soft`, `m-fade`, `m-pop`, `m-settle`, `m-wipe`, `m-draw`). They
wait inside an `<Appear>` block until it scrolls into view, then play once.
`--i`, `--step`, `--d` and `--move` set order and distance; note that they
inherit. Each section's choices are in the "Motion" block at the end of its
CSS Module. Without JavaScript, with "reduce motion" set and on paper the
finished page shows at once. The FAQ's switching is
in `FaqPanel.tsx`.

**Buttons.** `components/ui/Button.tsx` is the one button: tones `solid`,
`line`, and for the hero `light` and `glass`; `SubmitButton` for forms. PRICE keeps the
buttons of its mock-up.

**Header** (`components/layout/SiteHeader`). A floating bar: clear over the
hero, frosted white elsewhere. `HeaderNav.tsx` underlines the link of the
section on screen. Up to 900px a card menu opens instead of the links; it
closes by itself when the window gets wider.

**Footer** (`components/layout/SiteFooter`, redesigned 2026-12-26). It has a
light blue ground of its own with round upper corners, so the waves and the map
end above it. From 1180px three columns: logo and tagline (`SITE_TAGLINE`,
`SERVICE_CATEGORY`), three groups of links (`FOOTER_LINKS` in
`content/site.ts`), both buttons. Below them KOMIKOMI in white brush letters, then the
copyright and "back to top". Up to 700px every group has a line of its own with
its links in two columns, so an even number of links per group leaves no gap.
With `stickyCta` (home page) the footer leaves its buttons out up to 900px,
because the bar of `StickyCta` shows the same ones.

**The footer's lights** (`FooterLights.tsx`, `lib/footer-lights.ts`,
`lib/footer-lettering.ts`). Modelled on the footer of the client's reference
site, written for this one: a slanted band of light sweeps over a field of dots.
Where it meets KOMIKOMI, light writes the word in the logo's own brush letters,
in the order of a hand (K, its tail, the small letters, the sweep on top); the
next band puts it out (about every 15 s). The dots near the mouse light up.
- The letters are `assets/images/logo-white.webp`, made from the logo by
  `scripts/build-logo.mjs`. The order of the strokes, their ways and seconds are
  in `STROKES` and `LETTERS` in `lib/logo-strokes.ts`, in the logo's pixels. A
  new logo needs new ones; `.stage` in `SiteFooter.module.css` has its proportions.
- Dots behind text and thin rules stay dim. The places are measured from the
  page, so new links need no change here. Around the word there are none (`GROUND`).
- The timing of the band is at the top of `footer-lights.ts` (`HOLD`, `PAUSE`,
  `FRONT`, `TAIL`).
- The picture is loaded when the footer comes into view, and the writing starts
  when the word does. All of it runs only while the footer is on screen, at 30
  pictures a second (15 while nothing moves). Reduced motion: one still picture
  with the word lit. Without JavaScript, on paper and in forced colours there are
  no lights and no gap.

**Page-top button** (`components/layout/PageTop`, 2026-12-27). The round button
at the lower right of every page, after the one on the client's reference site:
a 58px circle with a fine chevron, in a ring that fills as the page is read; on
hover the circle fills. It scrolls to the top.
- It has a ground of white glass, so that it can be seen on every section and
  on the blue footer.
- It shows from 100px down; on the home page once the header has turned white,
  so never over the film. At the end of the page it makes way for the footer's
  own 「ページの先頭へ」; the ring is full there.
- From about 1360px up it stands beside the content without touching it. Up to
  900px it sits above the bar of `StickyCta` while that is there (its
  `data-visible`).
- It scrolls by script and leaves no `#top` in the address, so that 「戻る」 leads to
  the page before, not down the same page again.

**Section links and 「戻る」** (`components/layout/SectionHistory.tsx`, 2026-12-27).
Links like `/#price` are plain anchors, so that they glide. The browser's history
entry for them lacks the state by which Next's router knows its entries, and the
router skips those: after `/#price` and then 「お問い合わせ」, 「戻る」 changed the
address, but the page stayed. `SectionHistory` gives such an entry the state of
the one before it (the same page).

**Sub-pages** (`components/inner`). `InnerPage` puts a breadcrumb, the home
page's brush-stroke title and the content on the same background as the home
page. The 404 page uses it too. The photo banners were removed.

## Structure

```
scripts/
  check-content.mjs     lists 要確認 / 仮 markers (npm run check:content)
  build-assets.mjs      PDF, share image, icons, the brochure's pages as pictures (see above)
  build-logo.mjs        the logo, its K for the icons, the white one, logo.png, from the client's file
  build-problem-city.mjs  the PROBLEM section's building drawings (SVG)
  build-solution-scene.mjs  the SOLUTION section's photo, office and leaves (WebP)
  build-flow-scene.mjs  FLOW's stairs and objects, rendered in 3D (WebP)
  build-price-art.mjs   the PRICE photograph, cut from the mock-up (WebP)
  build-works-shots.mjs  the WORKS section's screenshots of the customers' sites (WebP)
  encode-hero-video.sh  the hero video (WebM, MP4) and its poster from a source file
src/
  app/
    globals.css, motion.css  tokens, base and text styles; animations
    layout.tsx          <html>, fonts, the original's #hash jump script, analytics
    (site)/             pages with the header and footer: home, contact,
                        download, both thanks pages, company, privacy
    brochure/           the PDF's source page (A4 sheets)
    share-card/         the share image's and icons' source page
    api/forms/[form]/   form endpoint
    not-found.tsx, sitemap.ts, robots.txt, icon.png, apple-icon.png
  components/
    layout/             header, its links and menu, footer, PageTop, NoticeArea, SectionHistory,
                        SiteChrome (the frame around every page)
    home/               the opening, the home sections, StickyCta
    inner/              title block, inner-page frame, SuccessMark, DownloadGate
    forms/              contact and download forms, fields
    ui/                 Button, SectionTitle, Logo, Appear, Scenery, Img, Lines,
                        Rich (renders markers)
    analytics/          GA4 loader and CTA click events
  content/
    facts.ts            prices, terms, company: the single source of facts
    markers.ts          TBD / ASSUMED helpers
    site.ts             name, URL, navigation, CTA labels, home title and description
    home.ts             home page copy (also used by the brochure)
    pages.ts            forms and their notices, thanks pages, 404
    mail.ts             the forms' e-mails
    legal.ts            company page, privacy policy
  lib/
    form-schema.ts      field names, required fields, honeypot, brochure path
    forms.ts            submission, error messages, brochure access
    contact-mail.ts     the forms' e-mails: settings, layout, sending (server)
    notice.ts           the notice after a form
    analytics.ts        GA_ID, track()
    metadata.ts         root metadata, pageMetadata()
    appear.ts, modal.ts scroll-in, menu (ported from STUDIO)
    footer-lights.ts    the footer's dots and band of light
    footer-lettering.ts KOMIKOMI in the footer, written stroke by stroke
    logo-strokes.ts     how a hand writes the logo (footer and opening)
    opening.ts          whether there is an opening, and its state
    opening-scene.ts    the opening's picture (canvas)
  assets/images/        images
```

The STUDIO-derived base is unchanged:
- `globals.css` has a `base` layer (STUDIO's reset and box/text primitives)
  and a `theme` layer (the text styles).
- Component CSS Modules are unlayered, so they win over both.
- The breakpoints are 1140, 900, 540 and 360px. The header also has one at
  1060px.
- `.text` elements are flex rows: inline children become flex items. So text
  that contains a marker uses the block `.rich-text` class.

## Forms

Both forms post JSON (`{ formName, data }`, with `data` as `[name, value,
TYPE]` entries) to `/api/forms/{contact|download}`.

| Form | What becomes of it |
| --- | --- |
| Contact | One e-mail to `CONTACT_MAIL_TO`, and an automatic reply to the visitor |
| Brochure request | One e-mail to `CONTACT_MAIL_TO`; the visitor gets the PDF on the thanks page, no e-mail |

The route handler:

- answers 404 for an unknown form;
- answers 400 for invalid JSON or entries (at most 50 entries, known field
  types);
- answers 413 for a body over 256 KB or a field over 10,000 characters: the
  visitor is told that the text is too long;
- if the honeypot field `website` is filled in: answers 200 and drops the
  submission;
- otherwise removes the honeypot field;
- checks required fields and the e-mail address (400);
- limits each client IP address (from `X-Forwarded-For` or `X-Real-IP`) to
  5 submissions per form in 10 minutes (429, with `Retry-After: 600`). The
  contact form has the same limit per e-mail address, however it is spelled
  (capitals, a Japanese domain, `+tag`), so that the automatic reply can't be
  used to fill someone else's inbox. A
  submission that could not be delivered does not count. At most 5,000
  addresses are remembered (the least recently used are forgotten first).
  A client can forge these headers unless the host overwrites them, so the
  limit slows spam down but does not guarantee it;
- delivers it (502 if that fails). With `FORM_WEBHOOK_URL` set, a brochure
  request also goes there as `{ form, formName, data, submittedAt }`, with a
  10-second timeout; it counts as sent when the e-mail or the webhook worked.

**The e-mails** (`src/lib/contact-mail.ts`, words in `src/content/mail.ts`) are
sent with Nodemailer over SMTP, as text and HTML. A brochure request gives one,
to `CONTACT_MAIL_TO`, with the visitor as Reply-To. An enquiry gives two, both
on one connection:

1. The notification to `CONTACT_MAIL_TO`, with every field and the time. If it
   can't be sent, the visitor is told so and nothing else is sent.
2. The automatic reply to the address entered in the form, with a copy of what
   was entered. If only this one is refused (an address with a slip in it), the
   enquiry still counts as sent; the notice then doesn't mention a reply.

- **Answering a visitor:** click the address in the notification; that starts a
  new e-mail to them. Not 「返信」: Gmail ignores Reply-To when an e-mail comes
  from one's own address, so while `SMTP_USER` and `CONTACT_MAIL_TO` are the same
  account the answer would go to the operator. The e-mails say so. With another
  account as `SMTP_USER`, 「返信」 writes to the visitor.
- Changing the Google account's password cancels its app passwords: make a new
  one and set `SMTP_PASSWORD` again, or both forms answer with an error.
- Gmail needs 2-Step Verification and an app password
  (https://myaccount.google.com/apppasswords); the sign-in password doesn't
  work. Visitors see `SMTP_USER` as the sender. A personal account may send to
  about 500 addresses a day.
- The log says what went wrong (`EAUTH`: wrong address or app password), never
  what the visitor wrote.
- Nodemailer is pinned to 10.6.7: no known advisories, and two weeks old when
  it was added (2026-12-27); 11 was five days old and still changing daily.

Required fields:
- contact: お名前, メールアドレス, お問い合わせ内容;
- download: お名前, メールアドレス, プライバシーポリシーへの同意.

Field names are the Japanese labels in `src/lib/form-schema.ts`. A receiving
service sees them as they are.

In the browser:
- Before sending, values are trimmed (spaces alone do not fill in a required
  field), and the e-mail address must have the same shape the server checks
  (`name@example.com`; the browser alone would accept `name@example`).
- On success, the form sends the GA event `generate_lead`, grants brochure
  access and opens the thanks page.
- On failure, it says why (429, invalid input, network or server) and keeps
  the input: the contact form in a notice, the brochure form in an alert.

**Notices** (`src/lib/notice.ts`, `NoticeArea` in `components/layout/`): a card
at the window's upper right corner, under the header.
- Blue: 「お問い合わせが正常に送信されました」, for 3 seconds. It stays while the
  thanks page opens.
- Red: 「お問い合わせを送信できませんでした」 and the reason. It stays until it is
  closed, the form is sent again or the page is left. If the browser stopped the
  form (a required field is empty), it goes after 6 seconds.
- The time waits while the pointer or the focus is on the card. Screen readers
  announce it (`role="status"`, `role="alert"`).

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

Every icon is an inline SVG; the original's icon fonts are gone.

## Verification (2026-12-22)

On a production build (`next start`), in headless Chromium:

- **Build:** `npm run lint`, `tsc --noEmit` and `next build` pass. Every page
  is prerendered.
- **Layout:**
  - Screenshots of every page at 1440 and 390px. The home page was also
    checked at 1024, 768, 600 and 360px.
  - No horizontal overflow, and no console errors.
  - The header fits at every width from 901 to 1280px.
  - Line breaks were measured on every page at 1440, 1280, 1024, 768, 600,
    390 and 360px: text wraps between phrases, and no short text ends on a
    lone character. (Chrome's phrase splitting still divides a few compounds
    at their natural joint, e.g. 「お問い／合わせ」.)
  - Button labels stay on one line at every width from 360 to 1440px
    (checked every 10px). Below 360px a few wrap onto two lines, between
    phrases.
- **Forms, end to end:**
  - Empty and unconsented submissions are blocked.
  - Valid submissions reach the thanks pages.
  - The PDF downloads.
  - A new session gets the form link instead of the PDF.
  - Simulated 429, 400 and network failures show the right message and keep
    the input.
  - A name of spaces only and an address such as `name@example` are stopped
    in the browser, before anything is sent.
  - Opening a thanks page first, then sending the form, still unlocks the
    PDF.
- **Endpoint, with curl:** unknown form 404, invalid JSON 400, missing field
  400, invalid e-mail 400, honeypot 200 and dropped, body over 256 KB 413, the
  sixth submission in 10 minutes 429 with `Retry-After: 600`. With a failing
  webhook, seven attempts all answer 502 (failures do not count). 5,200
  submissions from forged addresses did not slow the handler down.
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
- **Accessibility:** the slideshow (since replaced by the video) pauses and
  resumes with its button (also by keyboard) and stays still with reduced
  motion; FAQ answers open and
  close once per Enter or Space; no duplicate ids, broken ARIA references,
  skipped heading levels or unnamed controls.
- **PDF:** 7 A4 pages, about 1.4 MB, text selectable and searchable.

**PROBLEM section (2026-12-23),** on a production build in headless
Chromium:

- At 1920px the section was laid over the mock-up: it is 820px tall against
  819, and the label, title, cards, icons and photo sit in the same places.
  The photo's scale and position were fitted to the mock-up (0.508 ×, top at
  293px).
- Every card line stays on one line: every 20px from 1200 to 1920px, at
  1366, 1536 and 2560px, and at 22 widths from 340 to 1199px (2 × 2 grid and
  one column). At 320px one line wraps, between phrases.
- No horizontal overflow at 17 widths from 320 to 2560px; no console errors
  or failed requests; the serif font and the photo load (750px wide, 64 KB on
  a 1920px desktop; 1200px wide, 128 KB on a 3× phone).
- Contrast: card text 16.2 : 1, gold card phrases and label 5.6 : 1, sub-line
  7.7 : 1, title 15.1 : 1 (navy) and at least 3.2 : 1 (gold, large text).
- With reduced motion the cards and photo appear without moving. The DOM
  audit is clean on all pages, and the brochure's text is unchanged.

**Hero video (2026-12-23),** on a production build in Google Chrome (Playwright's
Chromium can't play H.264), with Chrome's real autoplay rules:

- **Behaviour:** 32 checks pass. It plays muted on load; the first click or
  tap turns the sound on; it pauses when the hero is above the middle of the
  window and resumes with sound when scrolled back; the pause and SOUND
  buttons work (also by keyboard) and their choices hold while scrolling and
  after a reload; it pauses at once in a background tab; it is paused while
  the page is hidden after navigating away, stays paused on return below the
  hero and plays when scrolled up; reduced motion shows the first frame until
  play is pressed; no console errors or warnings.
- **Files:** Chrome downloads only the WebM and the poster. With the WebM
  blocked, the MP4 plays with sound. Both files answer range requests (206).
- **Header:** 17 checks pass on desktop and phone. It is transparent at the
  top, still transparent while the hero's last pixels are behind it, white
  once the next section is, transparent again back at the top; white on
  another page after leaving the home page, transparent again on returning;
  white after a reload part-way down; white on an inner page loaded
  directly and after a section link from the transparent header; the phone
  menu opens over it; no console messages.
- **Layout:** 37 window sizes from 320 × 568 to 3440 × 1440 were checked for
  the copy, card, video controls, header logo, links or buttons over a face,
  and for any gap in the video's frame: all clear, with both faces fully in
  view (only the woman on phones, by design). Screenshots were reviewed at
  18 sizes.
- **Contrast:** every hero and header text was measured at 12 sizes over 5
  frames of the video, against the brightest 1% of the pixels behind it: at
  least 4.8 : 1 for normal text (the header links on a 1366 × 657 window)
  and 3.1 : 1 for large text (the logo), without counting text shadows.
- **Speed:** CLS 0. The largest paint is the poster (phone) or the dot-grid
  background (desktop), both loaded eagerly. The home page now transfers
  2.8 MB, of which the video is 1.2 MB.
- The poster matches the video's first frame (mean difference 2 of 255), so
  nothing jumps when the video fades in.
- `tsc`, lint and the build pass; the dev server shows no React warnings; the
  DOM audit is clean on all pages; `check:content` lists 23 + 11 markers.
- The brochure PDF was regenerated for 「税別」: still 7 A4 pages, and its text
  differs only in the two tax lines. The share image and icons came out
  pixel-identical, so they were left as they were.

**SOLUTION section (2026-12-23),** on a production build in Google Chrome:

- At 1920px the section was laid over the mock-up and the ink of every text
  measured: label, title, body lines, card text and icon sit within 1–4px of
  the mock-up (the body lines within 9px in length). It is 819px tall, as is
  the mock-up.
- At 12 widths from 1200 to 3200px: the section keeps the mock-up's
  proportions, no line of the heading or body reaches the gold line or the
  laptop, the card stays clear of both (13–21px), the card text stays inside
  the card, and nothing overflows. At 14 widths from 320 to 1199px (stacked):
  the heading, body and card fit the column and nothing overflows.
- Contrast, against the darkest pixel behind each text (with the copy hidden):
  navy text at least 17 : 1, body 17 : 1, gold heading and card name at least
  3.2 : 1 (large text; the window light fades out before the heading's second
  line for this).
- Pictures: about 100 KB on a 1920px desktop (photo 70 KB, office 12 KB,
  leaves 18 KB), 140 KB on a 2× laptop. They load lazily. Rebuilding them
  from the supplied images gives identical files.
- With reduced motion the copy and photo appear without moving; in forced
  colours the gold text falls back to the text colour.
- The header (17) and hero (32) checks still pass, the DOM audit is clean on
  all pages, `tsc`, lint and the build pass, the dev server and production
  show no console warnings from the section, and `check:content` lists
  23 + 9 markers.
- The brochure's text is unchanged (its solution text matches the current
  PDF), so the PDF was not regenerated.

**SUPPORT section (2026-12-25),** on a production build in Google Chrome:

- At 16 widths from 320 to 1920px: no sideways overflow. From 1024px the
  section has the same height whichever service is open.
- The tour opens 01 to 06 once and returns to 01. It waits under the pointer;
  a click ends it; Tab and Enter work; reduced motion stops it.
- Without JavaScript every text can be read.
- The text is the same, character for character, as before the redesign.
- All text is at least 4.5 : 1 (the heading 3 : 1).
- `tsc`, lint and the build pass, with no console errors.

**COMPARE section (2026-12-24),** on a production build in Google Chrome:

- At 1536px, laid over the mock-up:
  - The label and its rules are within 1px. The heading is within 1px
    vertically and 3px horizontally.
  - The lead's lines differ in width by 9px and 11px, because the mock-up's
    glyph widths vary; vertically they are within 1px.
  - The column headers' icons and names are within 2px, except the second
    column. Its name is 12px wider (the mock-up condenses 「Web」), so it
    starts 5px further left.
  - The mark and 「KOMIKOMI」 are within 1px; the wordmark is exact.
  - The first row's icon, criterion, cells and tick are within 4px.
  - The notes are within 1px vertically.
  - The table spans 41–1495px (mock-up 42–1496), with a 91.5px header and
    81px rows; KOMIKOMI's card is 515px tall.
- Colours, sampled at the same points as in the mock-up:
  - the gold header within about 10 levels inside the frame;
  - the cream within 9;
  - the card's shadow within about 5 at every distance, below and beside it.
- At 27 widths from 320 to 2560px:
  - nothing overflows;
  - every text stays inside its cell;
  - from 1024px up, single-line texts stay on one line and the rows are
    even;
  - KOMIKOMI's frame lines up with its column, also 250ms after a resize.
- Contrast:
  - criteria, cells and the lead are at least 16.5 : 1;
  - KOMIKOMI's values 5.2 : 1 at their darkest cream;
  - the gold 「比較」 3.08 : 1 (large text needs 3 : 1);
  - the label 6.4 : 1;
  - on phones, the column labels 5.3 : 1 and 「KOMIKOMI」 4.6 : 1.
- With reduced motion the table appears without moving. In forced colours,
  the accent, the frame, the mark and the row lines take the system's text
  colour, and the gold header is dropped.
- Other checks:
  - The header (17) and hero (32) checks still pass, and the DOM audit is
    clean on all pages.
  - `tsc`, lint and the build pass, with no console warnings.
  - `check:content` lists 23 + 9 markers.
- The brochure's text is unchanged. A fresh render of it is pixel-identical
  to the current PDF on all 7 pages, so the PDF was not regenerated.

**FEATURE section (2026-12-24),** on a production build in Google Chrome:

- At 1199px, laid over the mock-up:
  - The label, heading and lead are within 2px.
  - Card 1's number, rule, 「POINT」, icon and title are within 2px. Its text
    starts within 1px; its lines end where the copy differs (see above).
  - Cards 2 and 3 are offset only by the mock-up's uneven card heights.
- Colours, sampled at the same points as in the mock-up:
  - the white fading over the photos within about 2 levels;
  - the cards' shadow within about 3 at every distance;
  - the ribbons within about 2 on average.
- At 27 widths from 320 to 2560px:
  - nothing overflows;
  - from 1024px up, every title and text line stays on one line;
  - the photos fill their frames, with no gap along the slanted edge;
  - the cards are 310px tall at 1199px and stop at 497px from 1920px up;
  - the text keeps clear of the slanted edge. The closest is card 3 at
    1024px, 13.4px, in proportion to the mock-up's 14.6px at 1199px.
- Contrast:
  - title 18.9 : 1, text 12.3 : 1 (11.3 : 1 where the photo fades in);
  - heading 16.8 : 1, lead 10.5 : 1, 「POINT」 8.9 : 1, label 4.6 : 1;
  - the numbers 5.1 : 1; the teal 「特徴」 4.5 : 1 (large text);
  - the icons at least 4.2 : 1 on their circles.
- With reduced motion the cards appear without moving. In forced colours,
  the ribbons, the teal band and the fade are dropped, each card has an
  outline, and the icons, numbers and 「特徴」 take the system's text colour.
- Other checks:
  - The header (17) and hero (32) checks still pass, and the DOM audit is
    clean on all pages.
  - `tsc`, lint and the build pass, with no console warnings.
  - `check:content` lists 23 + 9 markers.
- The brochure PDF was regenerated: still 7 A4 pages. Only page 3's text
  differs, in the three features' wording.

**WORKS section (2026-12-24),** on a production build in Google Chrome:

- Every fact on the cards was checked against the live sites: names, areas,
  services, the ways to get in touch, and the page counts (from each site's
  menu and sitemap).
- At 32 widths from 320 to 2560px:
  - nothing overflows, and every text stays inside its card;
  - both screenshots stay inside their panel and keep their ratio;
  - the cards in a row have the same height, their titles line up, and
    their footers are the same height;
  - the link covers the picture and the text of every card.
- Contrast: titles 12.6 : 1, text 7.5 : 1, the industry tags 4.6 : 1, the
  link 4.7 : 1, the grey details 5.3 : 1.
- Keyboard: one Tab stop per card. The ring is drawn around the whole card.
  The link is announced as 「サイトを見る（<site>、新しいタブで開きます）」.
- With reduced motion the cards don't lift on hover. In forced colours each
  card, the tags and the phone frame take the system's text colour.
- Screenshots: 50–121 KB each (WebP). The page loads versions sized to the
  screen: for the computer shots 384px on a 1× screen, 640px on a 2× screen
  and 828px on a 3× phone; for the phone shots 96–128px on 1× and 256px on
  2× and 3×.
- Other checks:
  - The header (17) and hero (32) checks still pass, and the DOM audit is
    clean on all pages.
  - `tsc`, lint and the build pass, with no console warnings.
  - `check:content` lists 18 + 9 markers (the five WORKS markers are gone).
- The brochure has no WORKS page, so the PDF is unchanged.

**WORKS pages (2026-12-27),** on a production build in headless Chrome:

- With six, four and three cards on a page: turning through 「すべて」 and every
  field shows each of its works once, in order (120 in all). Checked again in the
  same way on 2026-12-28, after two works were replaced by two others.
- In 「すべて」 the section is between 1905 and 2032px high at 1440px (2366 and
  2646px on a 375px phone), whatever the page; the opened list was some 22,000px
  longer. The pager's place in the window doesn't change.
- The light: 12.0 seconds from page to page; all pages come in order and begin
  again at the first (at 1440, 768 and 375px, and in every field at 1440px). The
  pager and the next section move by less than 1px when a page turns by itself.
  It waits, goes on and stops as described above. 60 frames a second, 54 with the
  processor slowed down to a quarter.
- Quick clicks never open a customer's site by accident. Swiping, scrolling and
  tapping don't get in each other's way.
- Keyboard, going away and back, changing the width, a failed load, reduced
  motion, no JavaScript, print and forced colours.
- From 320 to 2560px the pager keeps clear of the page-top button. No card is
  wider than its place any more (before, long names pushed some out of it).

**Contact form's e-mails and notices (2026-12-27),** on a production build in
headless Chromium, with a mail server on the same computer in Gmail's place, and
at the end once through Gmail itself:

- Gmail, with the app password set: one enquiry sent from the form's page. Gmail
  accepted both e-mails, the notice and the thanks page came after 3.5 s. The
  password is in no file but `.env.local`, the build included. That the e-mails
  are in the inbox can only be seen there.
- One enquiry gives two e-mails over one connection, the right sender,
  recipient and Reply-To each; line breaks, emoji, `<script>` and a line with
  only a dot arrive as typed. Line breaks in the name add no header.
- Wrong password, refused operator's address, no settings: 502, nothing sent to
  the visitor, red notice, input kept; sending again works. Refused visitor's
  address or a connection lost before the second e-mail: counts as sent.
- The sixth enquiry in 10 minutes for one e-mail address, from six different
  clients: 429.
- With the default settings: port 465 over TLS to `smtp.gmail.com`, spaces
  taken out of the app password. Google's server answers, its certificate is
  valid.
- The blue notice is there for 3.3 s, its move in and out included, and stays
  while the thanks page opens. From 320 to 2560px it keeps 7px or more from the
  header, and nothing overflows. White text is at least 4.6 : 1.
- The operator's address and the settings are in no file sent to browsers. The
  brochure form works as before. `tsc`, lint and the build pass.
- That mail programs open the visitor's address with 「返信」, as an earlier version
  of the notification said, is not true in Gmail for mail from one's own address:
  corrected (see Forms → Answering a visitor).

**Brochure request's e-mail (2026-12-27),** in the same way, and at the end once
through Gmail (accepted; the thanks page came after 2.9 s):

- One request, one e-mail with the right sender, recipient and Reply-To, also
  after a double click. Line breaks in the name add no header.
- Wrong password, refused address, no settings: 502, the visitor is told, the
  input is kept; sending again works. With `FORM_WEBHOOK_URL` set as well, one of
  the two is enough.
- No consent or an invalid address: 400. Honeypot filled in: dropped. The sixth
  request in 10 minutes from one client: 429; failures do not count.
- The contact form's two e-mails are as before.

**Second look at both forms' e-mails (2026-12-27),** in the same way:

- One inbox under nine spellings: five e-mails, then 429 or 400 (before the
  correction seven more got through). Addresses that must work do: two dots in a
  row or one before the @ (`docomo.ne.jp`, `ezweb.ne.jp`), `+tag`, `'`, `/`, a
  Japanese domain.
- 10,000 characters arrive; 10,001 and 90,000: 413, the notice says the text is
  too long, the text is kept. Line breaks from Office programs stay line breaks.
- A mail server that never answers: an error after 10 s.
- In the browser: thanks page first, then the form; back and send again; the Enter
  key twice; failure, another page and back. Each time the right page, one
  submission, no stale notice, no error.

**Review of the whole site (2026-12-27),** on a production build in headless
Chromium:

- Ten pages at 320, 390, 768, 901, 1024, 1100, 1440, 1920 and 2560px: no text outside the
  window, no broken picture, link, `#section` target or ARIA reference, no duplicate
  id, no skipped heading level, no console error. `/brochure` and `/share-card` are
  wider than a phone by design (print and picture sources).
- axe-core (WCAG 2.2 A and AA, best practice) finds nothing on the eight site pages at
  1440 and 390px, with reduced motion.
- 「戻る」 and 「進む」 after section links in the header, the phone menu and the footer:
  the right page, title and scroll position each time.
- Screenshots before and after the clean-up: the same, pixel for pixel, except for
  the three corrected texts.
- WORKS: 120 works, each once, with six, four and three cards on a page; the fields
  add up to 120; all addresses answer.
- The contact form's and the FAQ's checks above were run again. The PDF was regenerated:
  7 pages, only the sentence of support service 02 differs.
- Chrome's console notes one or two preloaded CSS files as unused. They belong to the
  pages that Next's links load ahead.

**WORKS fields (2026-12-26),** on a production build in headless Chrome:

- In all twelve fields and in 「すべて」: the number on the panel is the number of
  cards, only that field's sites are shown, 「もっと見る」 and 「閉じる」 work, and the
  focus moves on. The twelve together are all the sites, each once (121 then,
  120 since one was removed).
- At 24 widths from 320 to 2560px nothing overflows or wraps in the panel or its
  button, and every field is at least 52px high. Names and numbers keep 6px or
  more apart. Choosing a field doesn't move the page.
- Arrow keys, focus ring, fast switching, a failed load, reduced motion, no
  JavaScript, print and forced colours.
- `tsc`, lint and the build pass, with no console messages.

**No placeholders left (2026-12-25),** on a production build in headless
Chromium:

- No 〔要確認〕 or 〔仮〕 text on any of the 10 pages (the 404 included), nor in
  their page source.
- No horizontal overflow at 12 widths from 320 to 1920px on the eight site
  pages.
- The policy's contact link opens the contact form. No console errors.
- On phones the `/company` table's cells used to run past the table to the
  screen's edge; `box-sizing` fixes it.
- The brochure PDF was regenerated: still 7 A4 pages; pages 5–7 changed.

**PRICE, ASSURANCE and FLOW (2026-12-25),** on a production build in headless
Chromium:

- Compared side by side with the mock-ups at their own widths: text and boxes
  are within a few px. A second pass the same day corrected the remaining
  offsets, text widths and wave shapes.
- At 34 widths from 320 to 2560px: no overflow, no text outside its card, no
  overlapping text or icons, and the monthly price clears the slanted photo.
- Both buttons and the FAQ link work and show a focus ring; forced colours keep
  outlines; no console errors; `tsc`, lint and the build pass.
- The brochure PDF was regenerated: still 7 pages; only バックアップ moved to its
  own line on page 4.

**FAQ section (2026-12-26),** on a production build in headless Chromium:

- All four categories with every answer open, at 15 widths from 320 to 2560px:
  no overflow, no question runs into its plus, no line ends on a lone
  character, and the plate fits every tab.
- Text on the panel is at least 5 : 1.
- Arrow keys, Home, End, Tab and Enter; fast repeated switching; a link into a
  hidden category; reduced motion; no JavaScript; print; forced colours.
- No console errors; `tsc`, lint and the build pass. The PDF is unchanged.

**Light blue palette (2026-12-25),** against a build of the version before it:

- 14,646 elements on 10 pages at 5 widths (390 to 1920px): same position,
  size, type, spacing and effects; only colours differ.
- The hero and PROBLEM are pixel-identical at 1440, 820 and 390px.
- No colour outside the blue range is left in the CSS or the inline SVGs of
  the other sections.
- Text is at least 4.5 : 1 (large text 3 : 1), except the white titles over
  the sub-pages' banner photographs.
- The PDF still has 7 pages and the same text. `tsc`, lint and the build pass.

**Phones (2026-12-27),** on a production build in headless Chromium:

- Screenshots of eight pages at 1440 and 768px, and of the home and contact pages
  at 1024 and 1920px, against the version before: every page has the same height.
  Nine of the 20 pictures are identical; in the others single letters are drawn up
  to about 1px aside, where `<Phrases>` splits a line. Enlarged, they look the same.
- Eight pages at 320 to 767px: nothing wider than the window, no text outside its
  box, no overlaps, no last line of one or two characters.
- The home, contact and thanks pages also without `auto-phrase`, as Safari has it.
- Menu, chips, pages, swiping, pages that turn by themselves (PRICE stays in its
  place), FAQ tabs, video buttons, 「ページの先頭へ」, 「戻る」, and the contact form's
  notices with a faked server.
- axe finds no violations on eight pages. Text is at least 4.5 : 1 (large text
  3 : 1), measured on the pixels behind it.
- Corrected on the way: after the opening, the menu (up to 900px) stayed invisible
  for 0.8 seconds, because the header's entrance also applied to it.
- `tsc`, lint and the build pass. **Not tested on a real iPhone or in Safari.**

**Phone film (2026-12-28),** on a production build in Google Chrome:

- **Computers and tablets look the same:** 20 full-page screenshots (eight pages at
  1440 and 768px, the home and contact pages at 1024 and 1920px) against the version
  before. The 16 of the other pages are identical. On the home page one character of
  the lead is drawn up to 1px aside at 768 and 1024px (not on 2× screens), and
  the shade over the film differs by about 1 of 255, which is rounding: the video
  element now has its file before it plays. They still load `hero.webm`.
- **One film per screen:** 390, 540 and 767px upright load only `hero-phone`; 768 to
  1920px and 844 × 390 only `hero`. With the WebM blocked, the phone's MP4 plays.
- **Behaviour at 390px:** starts muted where the browser demands it, the first tap
  turns the sound on, both buttons, pause when scrolled away, turning the phone,
  switching a computer's window to a phone's size and back (also during the
  opening), leaving and coming back, loop, reduced motion, no script, the entrance
  after the opening. It also plays with `npm run dev`.
- **Faces and copy** at 14 sizes from 320 × 568 to 767 × 1000: both faces are clear
  of the header, the controls and the copy, and the first button is whole on the
  first screen (not on windows wider than 540px and lower than about 700px).
- **Contrast** over five moments of the film, against the brightest pixel behind the
  text: title 6.0 : 1, the small line above it 5.2 : 1, prices 10.7 : 1; the logo
  3.7 : 1.
- axe finds no violations; `tsc`, lint and the build pass. **Not tested on a real
  iPhone or in Safari.**

**SUPPORT on phones (2026-12-28),** on a production build in headless Chromium:

- **From 768px nothing changed.** The section at 1100, 1200 and 1440px with each of
  the six services open, and at 768, 900, 1023 and 1024px, is pixel-identical to the
  version before.
- 21 widths from 320 to 760px: no sideways overflow, titles on two lines at most.
- The row by finger, mouse, trackpad and arrow keys, there and back; every button,
  two in quick succession, a hand on the moving cards, up and down over a card,
  leaving and coming back, a window from 390 to 1280px and back: the open card, its
  button and the plate always agree. No scroll bar at 390, 500 and 767px.
- Reduced motion, no JavaScript. axe finds no violations. Text is at least 4.5 : 1
  (the large numbers are decoration).
- `tsc`, lint and the build pass, with no console errors. **Not tested on a real
  iPhone or in Safari.**
