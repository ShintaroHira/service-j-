# Second review (2026-12-21): tools and results

Scripts used to re-check the rebuild against komikomi-service.com. They all
run headless Chromium with a macOS user agent, answer every non-GET request
locally (no form data is ever sent), and expect the rebuild on
`http://localhost:3100` (`npm run build && npx next start -p 3100` in
`../../komikomi`). Run one at a time: each opens its own browser.

| Script | What it checks | Usage |
| --- | --- | --- |
| `review.cjs` | inventory (text, links, forms, ids, console, requests), scroll-in animations, links to sections, landing on `/#section`, form validation, hover, carousel swipes | `ONLY=hashload,swipe node review.cjs BASE OUT.json` (omit `ONLY` for all) |
| `cmp_review.py` | compares two `review.cjs` results | `python3 cmp_review.py results/r-live.json results/r-local.json SECTIONS` |
| `fullstyle.cjs` | every computed property of every element and pseudo-element | `node fullstyle.cjs BASE PATH OUT.json 1440,390 [filled]` |
| `fullcompare.py` | compares two `fullstyle.cjs` results (ignores custom properties and geometry) | `python3 fullcompare.py LIVE.json LOCAL.json` |
| `run3.sh` | layout specs at 1920–375px, screenshots, full styles for all pages; writes to `out/` | `bash run3.sh` |
| `outside.cjs` | counts differing pixels outside image boxes in a pixdiff result | `node outside.cjs SPEC.json WIDTH DIFF.png 1` |
| `selcheck.cjs` | select-all screenshots, differences outside images | `node selcheck.cjs PATH WIDTH OUTDIR` |
| `selcheck-nosel.cjs` | the same without a selection (baseline) | `NOSEL=1 node selcheck-nosel.cjs PATH WIDTH OUTDIR` |
| `seltext.cjs` | text copied after select-all | `PAGES=/,/contact node seltext.cjs OUT.json` |
| `hitcheck.cjs`, `hitcheck2.cjs` | element under the pointer, cursor, drag and drag-selection on the photos | `node hitcheck.cjs` |
| `hitimg.cjs` | which images are under the pointer on home | `node hitimg.cjs` |
| `hashtime.cjs` | when the jump to `/#section` happens, interleaved live/local | `node hashtime.cjs ROUNDS OUT.json` |
| `parsetime.cjs` | HTML parse end with JavaScript on and off | `node parsetime.cjs` |
| `carphase.cjs`, `carphase2.cjs` | first carousel change after `DOMContentLoaded` (`carphase2` hit-tests the visible slide) | `node carphase2.cjs` |
| `heads.py` | `<head>` tags of two saved HTML files | `python3 heads.py LIVE.html LOCAL.html` |
| `audit.cjs`, `audit-scrolled.cjs` | pre-redesign audit (2026-12-22): text contrast, text sizes, tap targets, first screen, page weight (`audit-scrolled` reveals scroll-in elements first; `PAGES=/,/contact`) | `node audit.cjs BASE OUT.json` |
| `look.cjs`, `ctacheck.cjs` | screenshots of key screens; button colours on home | `node look.cjs` |

`results/`:

- `r-live.json`: `review.cjs` on the live site.
- `r-local-prefix.json`: on the rebuild before the hash-jump script was added.
- `r-local.json`: on the rebuild after it.
- `r-local-after.json`: `hashload` and `swipe` after the photo
  `pointer-events`/`user-select` change.
- `seltext2.json`, `seltext3.json`: copied text (home and contact; all six pages).
- `hashtime.json`: hash-jump timing, three interleaved rounds.
- `car-live.json`, `car-local.json`: carousel sequence from `../tools/interact.cjs`.
- `audit-live.json`, `audit-local.json`, `audit-local-scrolled.json`: the
  pre-redesign audit behind `../../komikomi/REDESIGN-REVIEW.md`.

What was found and fixed is summarised in `../../komikomi/README.md`
(Intentional differences, Comparing with the original, Verification).
