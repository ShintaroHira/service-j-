# KOMIKOMI — Next.js rebuild of komikomi-service.com

A faithful rebuild of the current KOMIKOMI site (built with STUDIO, captured
in December 2026) in Next.js 16 and React 19. It is the starting point for the
revamp: every page, breakpoint, animation and interaction of the original was
measured and reproduced, and the original's known defects are kept on purpose
(listed below) so that each one can be fixed as a deliberate change.

## Pages

| Route | Page |
| --- | --- |
| `/` | Home |
| `/contact` | Contact form |
| `/contact/thanks` | Contact form sent |
| `/download` | Brochure request form |
| `/download/thanks` | Brochure request sent |
| any other path | 404 (this includes `/privacy`, which the download form links to; it does not exist on the original either) |
| `/robots.txt`, `/sitemap.xml`, `/sitemap-static.xml` | The original's files, byte for byte (`sitemap.xml` is an index that points to `sitemap-static.xml`, which lists the five pages) |
| `POST /api/forms/contact`, `POST /api/forms/download` | Form endpoint (see Forms) |

## Running

```bash
npm install
npm run dev                       # http://localhost:3000
npm run build && npm run start    # production build
npm run lint
```

Environment variables:

| Name | Purpose |
| --- | --- |
| `FORM_WEBHOOK_URL` | Where form submissions are forwarded (see Forms). **Not set → submissions are only written to the server log.** |

## Structure

```
public/
  sitemap-static.xml    the original's page list (robots.txt and sitemap.xml are in src/app)
src/
  app/                  routes, globals.css, fonts.ts, the form route handler
  components/
    layout/             header, menu dialog, footer
    home/               the home page sections
    inner/              page hero, inner-page frame, action buttons
    forms/              contact and download forms
    ui/                 Img, Appear (scroll-in), Lines (<br>-separated copy)
  content/              all copy, verbatim from the original
  lib/                  appear, toggle (FAQ), modal (menu), forms, metadata
  assets/images/        the original images, full size
  fonts/                icon font subsets (see Icons)
```

### How the original is reproduced

- **CSS.** `globals.css` has two cascade layers. `base` is STUDIO's runtime CSS:
  the reset, the box/text/icon/image primitives (every element transitions
  `all 0.3s cubic-bezier(0.4, 0.4, 0, 1)` as on the original), the modal and
  toggle rules. `theme` holds the site's eight text styles. Each component has
  a CSS Module (unlayered, so it wins) with the element's own rules at the
  original breakpoints: max-width 1140, 900, 540 and 360px.
- **Behaviour** is ported from the original's runtime scripts: scroll-in
  animations (`lib/appear.ts`), the hero carousel (3 s autoplay, swipe), the
  menu dialog (`lib/modal.ts`), the FAQ disclosure (`lib/toggle.ts`) and form
  submission (`lib/forms.ts`).
- **Links.** Section links (`/#support`, `/#feature`, …) are plain `<a>`
  elements, as on the original, so in-page jumps scroll smoothly. Links
  between pages use `next/link`. The original's small inline script in
  `<head>` is kept verbatim (`app/layout.tsx`): a page opened with a `#hash`
  jumps straight to the section instead of gliding down from the top.
- **Images** go through `components/ui/Img.tsx`, which pins each image to the
  aspect ratio of its source file (see "Comparing with the original").

## Forms

Both forms post JSON to `/api/forms/{contact|download}`. The body is
`{ formName, data }`, where `data` lists `[name, value, TYPE]` entries in the
same order and format as the original sends them. The route handler validates
the submission (known form, at most 50 entries, length limits, known field
types) and forwards
`{ form, formName, data, submittedAt }` as JSON to `FORM_WEBHOOK_URL`, with a
10-second timeout. It answers 400 for invalid input, 404 for an unknown form,
413 for a body over 256 KB (it stops reading there), 502 when the webhook
fails, and 405 for anything but POST.

As on the original, on success the form is reset and the visitor goes to the
thanks page; on failure the browser shows `alert("送信に失敗しました")`.

On the original, submissions go to STUDIO's form service
(`/api/v2/projects/…/form`), which handles delivery. Here, choose a delivery
target (mail service, Slack/Zapier/Make webhook, CRM) and set
`FORM_WEBHOOK_URL` **before going live**; until then submissions only reach the
server log.

Spam: STUDIO's form script supports reCAPTCHA, but it is not switched on for
this site (no key is configured), so the original's forms have no visible
spam check either. Whatever STUDIO filters on its own servers is not carried
over. Consider a honeypot field, rate limiting or a captcha such as Cloudflare
Turnstile on the new endpoint.

## Intentional differences from the original

- Not carried over: the "Created in Studio" banner, STUDIO's analytics beacon
  (`/event`), STUDIO's default favicon, and its `generator`
  (`Studio.Design.HRC`) and per-request `date` meta tags.
- Form submissions go to this app's route handler (see Forms).
- Page changes after a form is sent use client-side navigation
  (`router.push`) instead of a full page load.
- The FAQ uses a `div.toggle` element instead of the `<sd-toggle>` custom
  element, and the menu dialog is rendered inside the header instead of at
  the end of the page. Both behave identically, and the dialog opens in the
  browser's top layer either way.
- After the menu closes, the original replaces the dialog's content with a
  fresh copy. Here the same visible result (inline animation styles cleared,
  scroll position inside the panel reset) is produced on the elements React
  keeps.
- Accessibility additions: `aria-label`s on the menu's open and close
  buttons and on the menu dialog (「メニュー」), `aria-haspopup="dialog"` on the
  open button, and `aria-hidden` on icon glyphs (so screen readers do not read
  out words like "clear_all"). The carousel's slide descriptions are the
  images' `alt` text, where the original puts them in `aria-label`s on
  `div`s. Decorative icons have `alt=""` (on the original, the support icons'
  alt text is an image URL). The `aria-label="problem"` on a plain `<div>` in
  the problem section and the empty `aria-label=""` attributes on image boxes
  are dropped (ARIA does not allow naming an element without a role). The
  same texts as on the original are hidden from screen readers (the English
  section labels and the closed FAQ answers).
- Markup: the inner pages' hero photo is an `<img alt="">` (via `next/image`)
  instead of a CSS background; it looks the same. It and the carousel photos
  (also CSS backgrounds on the original) have `pointer-events: none` and
  `user-select: none`, so they still behave like backgrounds: select-all
  does not highlight them or add blank lines to the copied text, they cannot
  be dragged, and a right-click opens the page's menu, not an image menu.
  The submit buttons have `type="submit"` (the default the original relies
  on), and the textarea has no `type` attribute (the original's `type="text"`
  is not valid there).
- Without JavaScript, scroll-in elements are shown in their final state.
- The carousel does not reproduce the original's one-millisecond flicker
  when a slide changes. The `data-current` attribute on links is not set
  (nothing styles it).
- `<head>`: the empty `og:image` and `twitter:image` tags are left out.
  Next.js adds `twitter:title` and `twitter:description`, and on the 404 page
  its own `noindex` tag next to the page's `noindex, nofollow`. It writes
  `twitter:card` with `name=` (the documented form; the original uses
  `property=`, which X also reads), and orders the tags its own way.
- A trailing slash (`/contact/`) or a doubled one (`//contact`) redirects
  (308) to the plain address. The original serves the page at those
  addresses too, with the canonical URL pointing to the plain one.

## Kept from the original — to decide on in the revamp

These are reproduced exactly so that the rebuild can be compared with the
original. Each one should be fixed or confirmed with the client.

- FAQ question 4's answer still contains the editing note
  「（※期間はご契約条件に合わせてご記入ください）」.
- Leftovers from another brand ("TOTONOU"):
  - the inner pages' footer reads 「日々の業務を、もっと効率的に」 and
    「©︎ 2026 TOTONOU」;
  - the e-mail placeholder is `totonou@example.jp`;
  - the download page's image alt is 「TOTONOUのサービス内容の資料」;
  - two carousel descriptions mention TOTONOU.
- Typos: 「パソコンでデータの入力をすTOTONOUの男性」 (carousel) and
  「お問い合わせただき」 (contact thanks page).
- Both thanks pages describe their icon as 「紙飛行機」.
- `/privacy` (linked from the download form's consent text) does not exist.
- The download thanks page's 「資料ダウンロード」 button links nowhere: no
  brochure file is attached.
- The contact form's topic group is marked 必須 but is not required.
- The inner pages' footer links FAQ to a bare `#faq`, which does nothing
  outside the home page.
- Only the first input of each form gets the 8px corner radius at ≤1140px.
- The download thanks page's hero label ends with a no-break space, and the
  「TOPページへ戻る」 buttons start with one, which shifts them by a few pixels.
- `og:image` is empty, so shared links have no preview image.

## Before going live

1. Set `FORM_WEBHOOK_URL` and send a test submission from both forms; decide
   on spam protection (see Forms).
2. Decide on the items above, especially the FAQ placeholder, the TOTONOU
   leftovers, `/privacy` and the brochure link.
3. Add a favicon, an `og:image`, and analytics if wanted.
4. Confirm the licence of the four photos from STUDIO's stock library
   (Studio.Stock, AI-generated): `hero-slide-man-pc.webp`,
   `feature-01-woman.webp`, `feature-03-meeting.webp` and
   `download-document.webp`. STUDIO's help centre says they are free for
   commercial use without attribution
   (https://help.studio.design/en/articles/12761189-studio-stock), but it does
   not say whether that covers a site no longer built with STUDIO.
5. Confirm the rights to the other images too. The site's own STUDIO project
   is `brqEE31wq4`, but all its other images are stored under two other
   projects (`EXawebkyOD`, `XKOk8pAPq4`), which, with the TOTONOU leftovers,
   suggests the site was built from a template or copied from another
   project. Check that the client may use them off STUDIO.

## Icons

The original loads Material Symbols (Outlined and Rounded), Material Icons
and Font Awesome 6 Free Solid as web fonts. `src/fonts/` holds subsets with
only the glyphs the site uses:

| File | Glyphs | Axes |
| --- | --- | --- |
| `material-symbols-outlined.woff2` | clear_all, file_download, check | opsz 20–48, wght 100–700 |
| `material-symbols-rounded.woff2` | close, navigate_next, done, brightness_1 | opsz 20–48, FILL 0–1 |
| `material-icons-subset.woff2` | arrow_drop_up | — |
| `fa-solid-subset.woff2` | question (U+003F), circle (U+F111), plus the font's other ASCII glyphs (see below) | — |

The two Material Symbols subsets come from Google Fonts' `text=` endpoint,
which adds a `prep` (hinting control) table that the files the original loads
do not have. That table changes how FreeType (Linux, Android) draws the icons,
so it was removed; the icons now render pixel for pixel like the original.

The Font Awesome subset keeps every ASCII glyph of the full font (Font Awesome
maps letters, digits and a few symbols to icons), not only the two in use. The
font has no hinting of its own, so FreeType's auto-hinter works out its Latin
metrics from reference letters such as o, x, H and O. Without them it hinted
the FAQ's "?" differently: 11px wide instead of the original's 12px at 18px,
with different pixels at every size. With them the "?" matches the original at
every size from 10 to 40px. The extra glyphs cost about 2.8 KB, and nothing
else uses this font. `../analysis/tools/fonts.mjs` builds the subset.

Licences: Material Symbols and Material Icons are Apache 2.0; the Font Awesome
Free font files are SIL OFL 1.1.

Adding an icon means making a new subset that includes it; otherwise it shows
as plain text.

## Comparing with the original

The analysis and comparison tools are in `../analysis` (not part of the app).
Four things matter when comparing:

- **Fonts.** Google Fonts serves different font files depending on the
  browser's user agent. `next/font` downloads the macOS build and serves it
  to everyone. A browser on another platform may get a differently hinted
  build from the original, so Latin text there can differ from this rebuild
  by a few pixels in width; on macOS the two are identical. Compare with a
  macOS user agent. If matching the original on every platform matters more
  than self-hosting, load the same Google Fonts CSS `<link>` the original uses
  instead of `next/font`.
- **Images.** STUDIO serves resized copies of each image (600, 1200 or 1800px
  wide, heights rounded down) and picks one by rendered size × device pixel
  ratio. The original's image heights therefore vary by up to 0.8px between
  screens. The rebuild uses the source aspect ratio, which is what STUDIO
  declares and what the original shows when it loads the full image (for
  example on high-DPI screens). On a 1× screen the home page's lower sections
  sit up to 2.3px lower than on the original; at 2× they match.
- **Pixels in photos** differ slightly because the two sites resize them with
  different encoders. Shapes, positions and colours are the same.
- **Timing right after load.** The original starts its carousel timer at
  `DOMContentLoaded`; the rebuild starts it when React hydrates the carousel.
  When a page is opened at a section (`/#flow`), both sites jump there once
  the HTML has been parsed; in the rebuild, Next.js's `async` scripts can run
  before parsing ends and so delay the jump (with JavaScript off, the local
  rebuild's HTML was parsed in about 0.1s; with it on, in about 1s). Both gaps
  grow with CPU load. On the heavily loaded test machine, the first slide
  change came 3.1–4.2s after `DOMContentLoaded` (original: 3.0–3.1s), and the
  jump to a section came about 1.0s after navigation start (median; original
  about 0.65s). The slide order, the 3-second interval, the jump without a
  glide and the final position are the same.

## Verification

Live site and rebuild were compared in headless Chromium (macOS user agent):

- **Layout and typography.** Box and computed type of every text element, and
  the box of every visible link, button, icon, label and form field, at 1440,
  1100, 860, 500 and 350px. Contact, download, both thanks pages and
  the 404: no differences, identical page heights. Home: no differences at
  2× DPR; at 1× only the image-height drift described above (≤2.3px,
  vertical only).
- **Pixels.** Full-page screenshots of all six pages at 1440, 1141, 1140, 901,
  900, 541, 540, 390, 360 and 320px, with carousels frozen and STUDIO's image
  sizes applied. All 60 pairs have identical page sizes. The 404 page
  matches to the pixel at every width. On the other pages 0.000–0.110% of
  pixels differ (home 0.052–0.110%, the rest at most 0.069%), and every one
  of them lies inside an image or background-image box: photo and
  illustration resampling, as described above. Outside images, the pages
  match pixel for pixel. Three captures of the original (contact 900px,
  download 360px, download/thanks 320px) once came out with slightly
  different text anti-aliasing; re-captured, the original matched the
  rebuild there too. In those repeated captures the rebuild's screenshots
  never changed.
- **Behaviour.** Frame-by-frame curves of the menu opening and closing and of
  the FAQ opening and closing are identical. The carousel's interval and zoom
  match (for when it starts after load, see Comparing with the original). All
  of these also match: the menu's closing gestures (Escape, click beside,
  close button, link) and where focus returns; the hover state of every link
  and button at 1440, 1100 and 860px; the keyboard tab order and focus
  outlines of all six pages at 1440 and 390px; and the form payloads, the
  thanks-page redirects and the failure alert.
- **Head.** Title, description, canonical, Open Graph, robots,
  `format-detection` and `apple-mobile-web-app-title` match per page (with the
  exceptions listed above).

A second review (2026-12-21) added these checks. Before it, the live site was
fetched again: all five pages were byte-identical to the snapshot the rebuild
was made from, and the 404 page differed only in its per-request `date` tag.

- **More widths.** Layout and typography at 1920, 1280, 1024, 768, 600, 430
  and 375px: no differences on the inner pages and the 404; on home only the
  image-height drift (0.6–2.2px, vertical). Screenshots at 1920, 1280, 768
  and 375px: all 24 pairs have identical sizes, at most 0.093% of pixels
  differ, all inside image boxes. (One capture of the original's download
  page at 1920px had 101 differing pixels outside images. In three
  re-captures the original's screenshot changed and had none; the
  rebuild's never changed.)
- **Computed styles.** Every computed property of every element, with its
  `::before` and `::after`, on all six pages at 1440 and 390px, also with
  the forms filled in and after a failed validation: no difference that
  changes what is drawn. The remaining ones have no effect: the original's
  `transition-property` also lists STUDIO's `--g-*` gradient variables;
  `overflow-wrap: anywhere` on icons that never wrap; `background-position`
  `0% 0%` vs `0px 0px` without a background image; `z-index: 0` vs `auto`
  and `translate: 0px` vs `none` on a few elements; a `min-height` that
  never applies; `list-style` on the dialog; border styles of zero-width
  borders.
- **Text and links.** On all six pages at 1440 and 390px: the same body text,
  headings, links (`href`, `target`, `rel`), form attributes, element ids,
  titles and `lang`. Select-all copies exactly the same text on every page.
  The rebuild requests nothing from other hosts, logs no errors and has no
  failed requests. At desktop widths Chrome warns on the inner pages that a
  preloaded stylesheet was not used: Next.js preloads the 404 page's CSS on
  every page. It is harmless.
- **Selection.** Select-all screenshots of every page at 1440 and 390px: no
  differing pixels outside images; inside images, no more difference than
  without a selection.
- **Photos under the pointer.** On the hero and carousel photos of every
  page at 1440 and 390px: the same element under the pointer, the same
  cursor, no drag, and the same selection after dragging across them.
- **Scroll-in animations.** All 25 elements start from the same position,
  size, opacity and offset, with the same duration, easing and delay, and are
  revealed at the same scroll positions (within one 40px scroll step).
- **Links to sections.** Every link containing `#` (header, menu, footer and
  page), clicked on every page at 1440 and 390px after scrolling down: the
  same URL, menu state and scroll position (±3px) in all 180 cases. Opening
  `/#support`, `/#feature`, `/#flow`, `/#price` and `/#faq` directly: both
  jump without a smooth glide and stop at the same position (±2px).
- **Carousel swipes** of ±40, ±51 and ±120px (the threshold is 50px) at 1440
  and 390px change slides identically.
- **Form validation.** Empty form, invalid e-mail, missing topic or consent,
  at 1440 and 390px: the same invalid fields, messages, focus, scroll
  position and URL. Nothing was sent to either site.
- **Hover** of every link and button now also at 500 and 350px, and on the
  contact thanks page and the 404 at 1440, 1100 and 860px: no differences,
  cursor included.
- **Files.** `robots.txt`, `sitemap.xml` and `sitemap-static.xml` are served
  byte for byte. All 28 images are byte-identical to the original's
  full-size files, and every image the original uses is present (except
  STUDIO's default favicon).
- **Addresses.** Capitalised paths, `/index.html` and unknown subpaths return
  404 on both sites. Slash variants: see Intentional differences.
- **Form endpoint.** A valid submission (also with a 10,000-character
  message) returns 200; invalid JSON, a missing body or empty data 400; an
  unknown form 404; `GET` 405; a body over 256 KB 413, with or without a
  `Content-Length` header.
- `npm run lint` and `tsc --noEmit` pass; `next build` prerenders every page
  statically.
