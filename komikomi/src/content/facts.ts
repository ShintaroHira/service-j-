/*
 * Facts the copy depends on, kept in one place so that every page, the
 * brochure (/brochure → PDF) and the metadata stay consistent.
 *
 *  - Plain strings are facts published on the original site.
 *  - TBD(…) are facts only the client can supply: they show as highlighted
 *    placeholders until replaced with the real wording.
 *  - ASSUMED(…) are reasonable assumptions: shown as normal text, but listed
 *    by `npm run check:content` so that the client confirms them.
 *
 * Never replace a TBD with an invented value (prices, terms, company details,
 * customer cases): ask the client.
 */
import { ASSUMED, TBD } from "./markers";

/** "9800" → "9,800円" */
export const yen = (amount: number) => `${String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}円`;

const MONTHLY_FROM = 9800;
const PER_PAGE_FROM = 15000;
const EXAMPLE_PAGES = 5;

/**
 * Prices as published on the original site (all "from" prices: 〜).
 *
 * Price model, to be confirmed by the client: an initial production fee per
 * page plus the monthly fee, as on the original's price card. The original's
 * headline (「ぜんぶ「KOMIKOMI」で月額9,800円」) and first FAQ answer implied that
 * the build was included in the monthly fee; the copy now follows the price
 * card everywhere. See README.md → Content to confirm.
 */
export const PRICES = {
  /** 公開後の更新・管理（月額） */
  monthly: yen(MONTHLY_FROM),
  /** 初期制作費・1ページあたりの目安 */
  perPage: yen(PER_PAGE_FROM),
  /** Worked example on the price section: a site of this many pages … */
  examplePages: EXAMPLE_PAGES,
  /** … has this initial production fee (from). */
  exampleInitial: yen(PER_PAGE_FROM * EXAMPLE_PAGES),
} as const;

/** Completes 「表示価格は…です。」 */
export const TAX_STATUS = TBD("税込／税別");

export const PRICE_TAX_NOTE = `表示価格は${TAX_STATUS}です。`;

/** What the monthly fee does not cover (from the original FAQ). */
export const EXTRA_COST_NOTE = "大幅なページ追加や特殊な機能の開発は、事前にお見積もりいたします。";

/** Reply time for enquiries (from the original contact page). */
export const REPLY_TIME = "土日祝を除く3営業日以内";

/** The brand name's reading, used in the home page title for search. */
export const BRAND_READING = ASSUMED("コミコミ");

/* ---- Contract terms: the questions buyers of a monthly website service ask first ---- */

/*
 * Slots complete a sentence (「最低契約期間は…です。」); sentences are whole
 * sentences: replace them with wording that ends in 「。」.
 */
export const TERMS = {
  /** Slot: 「最低契約期間は…です。」 The original's template example was 12ヶ月. */
  minimumTerm: TBD("期間（例：12ヶ月）"),
  /** Sentence. The original states this, inside template text. */
  afterTerm: ASSUMED("期間満了後は、1ヶ月単位でいつでもご解約いただけます。"),
  /** Slot: 「反映までの目安は…です。」 */
  updateTurnaround: TBD("日数（例：◯営業日以内）"),
  /** Slot: 「お申し込みから公開までの目安は…です。」 */
  leadTime: TBD("期間（例：5ページで約1ヶ月）"),
  /** Sentence. */
  updateScope: TBD("月額料金内で対応できる更新の回数・作業量の目安"),
  /** Sentence. */
  domain: TBD("ドメインの名義（お客様名義で取得するか）と、解約時のお引き渡しの可否"),
  /** Sentence. */
  afterCancel: TBD("解約後のホームページ・データの扱い（お引き渡しの可否・費用・形式）"),
  /** Sentence. */
  priceChange: TBD("料金を改定する場合のルール（例：◯ヶ月前までにご連絡）"),
  /** Sentence. */
  contractType: TBD("リース契約・信販契約ではなく、当社との直接のご契約であるか"),
  /** Sentence. */
  payment: TBD("お支払い方法（請求書払い・口座振替・クレジットカードなど）とお支払いのタイミング"),
  /** Sentence. */
  meetings: TBD("打ち合わせの方法（オンライン・電話・対面など）と対応エリア"),
} as const;

/* ---- Operator ---- */

export const COMPANY = {
  name: TBD("会社名"),
  representative: TBD("代表者名"),
  address: TBD("所在地"),
  founded: TBD("設立年月"),
  /** From the original site's description of the service. */
  business: "ホームページの制作・更新代行・保守管理",
  /** Address shown in the privacy policy for requests about personal data. */
  privacyContact: TBD("個人情報のお問い合わせ窓口（部署名・メールアドレスなど）"),
} as const;
