# KOMIKOMI — review before the redesign (2026-12-22)

Working notes for the redesign. The rebuild in this folder has the same
content as komikomi-service.com (re-checked on 2026-12-22: unchanged apart
from STUDIO's timestamp tag), so everything below applies to both.

**How it was checked:**
- All copy was read in full.
- All five pages and the 404 were measured in headless Chromium at 390px
  and 1440px: text contrast, text sizes, tap targets, the first screen and
  page weight.
- The live site was checked for `/privacy`, the sitemap, the `robots` tags and
  the brochure button.
- Two market articles on monthly-fee website services were read (sources at
  the end).

**Priorities:** **P1**: fix before relaunch (broken, contradictory or risky).
**P2**: the biggest gains in enquiries. **P3**: polish.

## Status after the content enhancement (2026-12-22)

The sections after this one describe the site **before** the enhancement.
README.md → "Content enhancement" describes what was built. Where the
client's facts were needed, the site shows recommended wording to confirm, or
leaves the line out (README.md → "Content to confirm").

**Done:**
- **§1 Offer and price:**
  - The price story follows the original's price card everywhere: build fee
    per page plus a monthly fee. The client must confirm this model.
  - There is a worked example (5 pages), and a monthly-fee block that lists
    what is included and what costs extra.
  - The hero leads with what is included.
  - The name is explained as 込み込み (the client's own wording since the
    SOLUTION mock-up, 2026-12-23).
  - FAQ 4's editor's note is gone.
  - An ASSURANCE block covers minimum term, domain, cancellation, price
    changes, contract type and monthly scope. Since 2026-12-25 it shows
    recommended terms in place of placeholders (README.md → "ASSURANCE
    terms"). They are listed for confirmation and must match the real
    contract.
- **§2 Trust and proof:**
  - A company page. Until the company name is supplied it is titled
    サービス概要 and leaves the unknown details out.
  - The TOTONOU footers are gone.
  - A WORKS section (it hides itself when empty). Since 2026-12-24 it shows
    three real sites the client named (README.md → "WORKS section"), with
    screenshots and links, and only facts read off the sites.
  - The brochure no longer promises 「ご利用事例」.
- **§3 Template copy:**
  - The TOTONOU texts, the typos and the business-support wording (flow,
    brochure contents) are fixed.
  - The flow has six web steps.
  - Wording is consistent (お見積もり, お問い合わせ, 3営業日以内, 月額9,800円〜).
  - The copyright has no year, so it never goes stale.
  - The labels are now サービス内容 and ご利用の流れ.
- **§4 Turning visitors into enquiries:**
  - A real brochure PDF, offered on both thanks pages after sending.
  - A privacy policy, linked from both forms and the footer.
  - noindex on the thanks pages; they are also out of the sitemap.
  - Company and phone are optional, the phone field brings up the number
    pad, and fields have autocomplete hints.
  - The topic is truly required.
  - A honeypot field and a rate limit.
  - A fixed bottom bar on phones and tablets.
- **§5 Search and sharing:**
  - Titles, descriptions and canonical URLs per page.
  - The offer is in the home title and the `h1`.
  - A share image, a favicon and an Apple touch icon (a provisional "K" mark).
  - `Organization` structured data.
- **§6 Readability:**
  - Every text listed there now passes WCAG AA.
  - Footer links and the consent label are 44px tall.
  - Flow step names are `h3`.
  - Text wraps between phrases at every width, not only on phones.
  - The hero (a slideshow then, a video since 2026-12-23) has a pause button
    and stays still for visitors who prefer reduced motion.
- **§8 Measurement:**
  - GA4 is ready (`NEXT_PUBLIC_GA_ID`), with `cta_click` and
    `generate_lead` events.
  - The privacy policy mentions analytics.
- **Design (2026-12-23):**
  - The PROBLEM section follows the client's mock-up (README.md → "PROBLEM
    section").
  - The SOLUTION section follows the client's mock-up, with the photo they
    supplied (README.md → "SOLUTION section").
  - The SUPPORT section follows the client's mock-up (2026-12-24; README.md
    → "SUPPORT section"). Two card texts take the mock-up's wording, and the
    brochure PDF was regenerated for them.
  - The COMPARE section follows the client's mock-up (2026-12-24; README.md
    → "COMPARE section"): a cream-and-gold table with KOMIKOMI's column as a
    gold-framed card. Its wording is unchanged.
  - The FEATURE section follows the client's mock-up (2026-12-24; README.md
    → "FEATURE section"): three white cards, each with a photo behind a
    slanted edge. The texts take the mock-up's wording, except where it
    would change a price or a claim. The brochure PDF was regenerated for
    them.
  - The PRICE, ASSURANCE and FLOW sections follow the client's mock-ups
    (2026-12-25; README.md → "PRICE, ASSURANCE and FLOW").
  - The hero is the client's video, with sound, in place of the slideshow
    (README.md → "Hero video").
  - The header is transparent over the video and turns white below it; the
    hero is on the header's grid.
- **Prices (2026-12-23):** shown before tax, 「表示価格は税別です。」 (site and
  brochure PDF).

**Waiting for the client:**
- the answers to the questions at the end (they fill in or confirm the facts);
- the delivery target for form submissions (`FORM_WEBHOOK_URL`), and whether
  to send an automatic confirmation e-mail;
- a phone number, an e-mail address or LINE, if they want more ways to get
  in touch;
- a faster reply promise than 3 business days, if possible;
- for WORKS: each customer's agreement to be shown, and their own words
  about KOMIKOMI, if they will give them (the section has no customer voices
  yet); more cases, and team photos;
- a starting price for Standard;
- the image rights, and the rights to the hero video and its music (and to
  the mock-ups' pictures: the SOLUTION office and the SUPPORT background and
  card pictures are cut from the mock-ups);
- whether the brush-stroke mark beside 「KOMIKOMI」 in the COMPARE mock-up is
  theirs: it is not part of the current logo. It was traced from the
  mock-up and is easy to remove;
- the FEATURE mock-up's wording where the site departs from it (README.md →
  "FEATURE section"):
  - 「初期費用なし」 (card 1) contradicts the per-page fee, so it waits for
    the price model;
  - 「その数分の1のコスト」 (card 3): the site keeps 「数十分の1」 until they
    say which is right;
- a larger copy of FEATURE card 2's laptop photo (640px wide now), or the
  photo in the mock-up, if they own it;
- the building photographs of the PROBLEM mock-up, if they are to replace the
  vector drawings, and whether its sub-line 「多くの企業・ご担当者様から、
  こんなお悩みを伺います」 is true for them;
- a professional's review of the privacy policy;
- Search Console, and optionally Microsoft Clarity.

**Not done:**
- Extra pages (料金, 制作実績, お知らせ／コラム, 業種別). They need content from
  the client.
- Service and price structured data. It waits until the price model is
  confirmed.
- Enterprise's 「業務量の多い企業向け」 is the original wording, kept until
  question 5 is answered.

## Verdict

**What works:** the page follows a sound sales order (problem → solution →
services → features → price → flow → FAQ → call to action). The offer itself
is attractive: a website built, updated and looked after for one monthly fee.

**What holds it back:**
1. The price story contradicts itself.
2. Nothing proves the service is real: no work samples, people, company
   details or reviews.
3. Both ways to become a lead are broken or unfinished.
4. Much of the copy and imagery still belongs to another brand's template.

Settle the content decisions below with the client before designing.

## 1. Offer and price

- **P1: the price contradicts itself.** The headline 「ぜんぶ「KOMIKOMI」で月額9,800円」
  and FAQ 1 (「制作費から…月額料金にすべて含まれております」,
  `src/content/home.ts:229`) say the build is included. The Starter price card
  charges 「15,000円〜 初期制作費・1ページあたりの目安」 (`home.ts:155`). Ask which
  is true, then make the headline, price table and FAQ agree.
- **P2: the total can't be worked out.**
  - The Starter card headlines the per-page build fee; the monthly fee is
    its last bullet.
  - Standard (「個別お見積もり」) and Enterprise (「要相談」) show no figure.
  - Nowhere says whether prices include tax.

  Show a worked example (e.g. 5 pages = 75,000円 + 月額9,800円), a starting
  price for Standard, and 税込/税抜.
- **P2: terms are vague.**
  - Enterprise's 「月60時間まで」: 60 hours of what?
  - How many update requests the fee covers, and how fast they are done.
  - Page limits, and what costs extra.
- **P2: the positioning is weak against similar services.**
  - Monthly-fee websites typically cost 5,000–20,000円 a month (most
    5,000–15,000円) with 0–30,000円 up front, and many rivals advertise
    初期費用0円.
  - KOMIKOMI's 9,800円 a month is mid-market. But a 5-page site's build fee
    (at least 75,000円) is above the usual up-front fee, so 「初期費用を抑えて」 only
    holds against a traditional build, not against these rivals.
  - Lead instead with what the copy says is included and rivals often
    charge for: writing the text and structure (FAQ 2), updates by chat or
    email with no extra charge (FAQ 1 and 3), and news and blog posting
    (サポート 03). The brand name already reads as 込み込み ("all
    included"); use it.
- **P1/P2: contract terms.**
  - FAQ 4 shows visitors an editor's note:
    「（※期間はご契約条件に合わせてご記入ください）」 (`home.ts:244`).
  - Buyers of monthly-fee sites worry about:
    - minimum terms and penalties;
    - who owns the domain;
    - whether they keep the site and data after cancelling;
    - update limits;
    - price rises;
    - hidden lease contracts.

    The site answers only the minimum term.
  - Add a short "安心ポイント" block with the client's real terms, e.g.
    ドメインはお客様名義 or データお渡し, only if true.

## 2. Trust and proof

- **P1: no operator information.** There is no company name, address,
  representative, phone or e-mail, and no 会社概要. Every page except home
  (the forms, both thank-you pages and the 404) has another company's footer:
  「日々の業務を、もっと効率的に」 / 「©︎ 2026 TOTONOU」.
- **P2: no proof.**
  - There are no work samples, testimonials, client names or numbers.
  - The brochure page promises 「ご利用事例」 that don't exist.
  - Show sample sites (demo sites made for the launch are fine if labelled
    as samples), and add testimonials as they come in.
- **P2: the images don't show the product.**
  - The hero carousel shows data entry, phone answering and a meeting. Its
    alt texts name 「TOTONOUの男性／女性」, a business-support (BPO) template.
  - Four photos are AI-generated Studio.Stock images. The others are stored
    in two other STUDIO projects (rights still to confirm, see README).
  - Use device mock-ups of real sites, and photos of the real team.
- **P2: no people.** The copy says 「担当スタッフ」, but nobody is shown.

## 3. Copy left over from the template (P1)

- **"TOTONOU":**
  - inner-page footer;
  - e-mail placeholder `totonou@example.jp` on both forms (`src/content/pages.ts:23`);
  - brochure image alt 「TOTONOUのサービス内容の資料」;
  - two carousel alts.
- **Business-support wording, not web wording:**
  - 支援の流れ: 「業務内容や現在の状況をヒアリング」 and 「担当スタッフが業務を開始」.
  - Brochure: 「対応業務」 and 「対応できる業務」.
  - Enterprise: 「業務量の多い企業向け」 and 「月60時間まで」.
- **The flow never mentions building the site.** Rewrite it as
  ヒアリング → 構成・原稿 → デザイン確認 → 公開 → 更新・運用, with how long each
  step takes (e.g. 最短◯週間で公開).
- **Typos:** 「お問い合わせただき」 and 「データの入力をすTOTONOUの男性」.
- **Inconsistent wording:**
  - お見積もり / お見積り;
  - お問い合わせ / お問合せ;
  - 3営業日以内 / ３営業日内;
  - 月額9,800円 / 月額9,800円〜.
- **Fixed copyright year:** "© 2026" goes stale in January; generate it.
- **Vague labels:** 「内容」 → 「サービス内容」; 「支援の流れ」 → 「ご利用の流れ」.

## 4. Turning visitors into enquiries

- **P1: the brochure doesn't exist.** 資料ダウンロード is the first and
  brightest button everywhere. After the form, the thank-you page's
  「資料ダウンロード」 is a box with no link and no file. Every brochure lead
  is let down today. Produce the PDF (its contents are listed on the page),
  or change the button.
- **P1: privacy.**
  - The brochure form requires consent to a privacy policy, but `/privacy`
    returns 404.
  - The contact form collects the same personal data with no notice at all.
  - Publish a privacy policy (purpose of use, contact) and link it from
    both forms and the footer.
- **P1: the thank-you pages are searchable.** Both have `robots: all` and
  are listed in `sitemap-static.xml`. Once a PDF is linked there, anyone can
  skip the form. Set `noindex`, drop them from the sitemap, and send the PDF
  by e-mail (or show the link only after sending).
- **P1: the rebuild's forms aren't connected.** Nothing is sent until
  `FORM_WEBHOOK_URL` is set. Add a notification, an automatic confirmation
  e-mail and spam protection (README → Forms).
- **P2: the forms ask too much.**
  - Every field is required, including phone and 会社・組織名, yet the site
    targets 個人事業主 (サービスの特徴 POINT 01).
  - The brochure needs only name and e-mail; make company and phone optional.
  - The phone field is plain text (phones show letters, not the number
    pad), and no field has an `autocomplete` hint, so phones fill them in
    poorly.
  - 「お問い合わせ内容」 is marked 必須 but isn't required.
- **P2: the reply is slow.** 「土日祝を除く３営業日内」 is slow for a warm lead.
  Promise 1 business day if possible, and say what happens next on the
  thank-you page.
- **P2: there's only one way to get in touch.** No phone, e-mail or LINE.
  LINE suits small shops and fits "updates by chat".
- **P2: phones have no call-to-action button in the header** (menu only).
  Add a fixed bottom bar: 資料ダウンロード / 無料相談.

## 5. Search and sharing (P2)

- **Same title and description on every page:** all are
  「KOMIKOMI｜制作も、更新も、管理も。…」. The home `h1` is only 「KOMIKOMI」.
  Give each page its own title and description, and put the offer
  (e.g. 月額制のホームページ制作・更新代行) in the home title and `h1`.
- **Shared links have no picture:** there is no `og:image`, no favicon and no
  logo mark.
- **One page has little to rank for.** Add pages that earn searches and
  trust: 制作実績, 料金・プラン, 会社概要, and お知らせ／コラム. The service sells
  blog posting, but the site has none. Industry pages (業種別) are optional.
- **Structured data:** only `WebSite`. Add `Organization` (and the service
  and price) once the facts are settled.

## 6. Readability and accessibility (P3)

These texts fall below the 4.5:1 contrast that WCAG AA requires for normal
text:

| Text | Where | Contrast |
| --- | --- | --- |
| 資料ダウンロード (teal on yellow) | call-to-action band | 2.92:1 |
| まずはお気軽にご相談ください | call-to-action band | 3.51:1 |
| 初期制作費・1ページあたりの目安 (13px) | Starter price card | 3.54:1 |
| この資料でわかること | brochure page | 3.67:1 |
| TOPページへ戻る / 資料ダウンロード | thank-you pages | 3.67:1 / 3.94:1 |

- The key price condition is the smallest, palest text on the price card.
- Footer links (24px tall) and the consent checkbox's label (23px tall) are
  at or just under WCAG 2.2's 24px minimum: fine for a mouse, small for
  thumbs.
- Headings: in 支援の流れ, the descriptions are `h3` while the step names are
  not headings.

## 7. Speed: already good

On a phone the rebuild's home page transfers about 1.1 MB, against 3.8 MB on
STUDIO (−70%). It has no layout shift, while STUDIO's brochure page shifts
(CLS 0.117 on phones, above Google's 0.1 "good" threshold). Keep it that way:
no video hero, no large carousels, and keep `next/image`.

Update (2026-12-23): at the client's request the hero is now a video. It adds
about 1.2 MB; the home page now transfers about 2.8 MB (phone or desktop,
including the video). The video starts loading after the page is shown, the
largest paint is still an image, and nothing shifts (CLS 0). Keep the clip
short and compressed (README.md → "Hero video").

## 8. Measurement (P1 for the relaunch)

There are no analytics; the rebuild drops STUDIO's. Before relaunch:

- an analytics tool (e.g. GA4) with events for button clicks and form sends;
- Search Console with the sitemap;
- optionally a free heatmap such as Microsoft Clarity;
- a note in the privacy policy that analytics is used.

Without these the redesign's results can't be shown to the client.

## Questions for the client

1. Is the build included in the monthly fee, or charged per page? What are
   the exact prices, and do they include tax? (Tax answered 2026-12-23:
   税別.)
2. What are the minimum term, the cancellation rules and the price-change
   policy?
3. Whose name is the domain in? What happens to the site and its data
   after cancellation?
4. What does the monthly fee cover: number of update requests, turnaround,
   page limit? What costs extra?
5. What does Enterprise's 「月60時間まで」 mean?
6. How long from contract to launch?
7. Operator details: company name, address, representative, phone, e-mail
   and LINE. Are they registered for invoices (適格請求書発行事業者)?
8. Do they have work samples, testimonials, numbers, and team photos and
   profiles?
9. What is the service area (nationwide or online-only?), and which
   industries do they target?
10. Is there a brochure PDF? What will it contain?
11. Who writes the privacy policy? What reply time can they promise?
12. Do they have the rights to the current images (Studio.Stock and the
    template's images)?

## Sources (market context)

- @SOHO, 「サブスク型(月額制)ホームページの相場」 (updated 2026-11-30):
  https://atsoho.com/blog/web-subscription-website-price
- オブライト, 「月額制・サブスク型ホームページ制作の契約に潜む落とし穴」
  (2026-08-16):
  https://www.oflight.co.jp/columns/subscription-homepage-contract-trap-2026
- Examples of 0円 up-front offers (vendors' own claims):
  https://www.lancers.jp/menu/detail/1235058,
  https://sogyotecho.jp/homepageseed-1
