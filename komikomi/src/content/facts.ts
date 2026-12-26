/*
 * Facts the copy depends on, kept in one place so that every page, the
 * brochure (/brochure → PDF) and the metadata stay consistent.
 *
 *  - Plain strings are facts published on the original site.
 *  - TBD(…) are facts only the client can supply: they are empty, and the
 *    pages leave their lines out until the real wording is filled in.
 *  - ASSUMED(…) are reasonable assumptions: shown as normal text, but listed
 *    by `npm run check:content` so that the client confirms them.
 *
 * Never replace a TBD with an invented value (prices, terms, company details,
 * customer cases): ask the client. The exception is TERMS: at the owner's
 * request (2026-12-25) they are recommended terms, written as ASSUMED, so they
 * read as normal text but stay listed until the contract confirms them.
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

/** Completes 「表示価格は…です。」 Prices are before tax (confirmed 2026-12-23). */
export const TAX_STATUS = "税別";

export const PRICE_TAX_NOTE = `表示価格は${TAX_STATUS}です。`;

/** What the monthly fee does not cover (from the original FAQ). */
export const EXTRA_COST_NOTE = "大幅なページ追加や特殊な機能の開発は、事前にお見積もりいたします。";

/** Reply time for enquiries (from the original contact page). */
export const REPLY_DAYS = "3営業日以内";
export const REPLY_TIME = `土日祝を除く${REPLY_DAYS}`;

/** Time from the order to the launch, for a site of this size (from the client, 2026-12-27). */
export const LEAD_TIME = { size: "5ページ程度", time: "約1週間" } as const;

/** The brand name's reading, used in the home page title for search. */
export const BRAND_READING = ASSUMED("コミコミ");

/* ---- Contract terms: the questions buyers of a monthly website service ask first ---- */

/*
 * Slots complete a sentence (「最低契約期間は…です。」); sentences are whole
 * sentences: replace them with wording that ends in 「。」.
 *
 * All of them are recommended terms (2026-12-25; see the header): what buyers
 * of monthly-fee websites check first, in line with common practice or on its
 * buyer-friendly side. The ASSURANCE cards also show six of them in a few
 * words (`assurance.items[].point` in home.ts): change both together.
 */
export const TERMS = {
  /** Slot: 「最低契約期間は…です。」「…の最低契約期間」 The original's template example. */
  minimumTerm: ASSUMED("12ヶ月"),
  /** Sentence. The original states this, inside template text. */
  afterTerm: ASSUMED("期間満了後は、1ヶ月単位でいつでもご解約いただけます。"),
  /** Slot: 「反映までの目安は…です。」 */
  updateTurnaround: ASSUMED("3営業日以内"),
  /** Slot: 「お申し込みから公開までの目安は…です。」 */
  leadTime: `${LEAD_TIME.size}で${LEAD_TIME.time}`,
  /** Sentence. Also answers the FAQ 「月に何回まで」 and completes 「更新の目安：」 on the price section. */
  updateScope: ASSUMED("テキストや画像の差し替えなど、簡単な更新は月5回まで、追加料金なしで承ります。"),
  /** Sentence. The FAQ puts it after afterCancel. */
  domain: ASSUMED("ドメインはお客様の名義で取得しますので、ご解約後もそのままお使いいただけます。"),
  /** Sentence. */
  afterCancel: ASSUMED("ご解約後は、当社のサーバーでの公開を終了します。文章や画像など、ホームページのデータ一式は無償でお渡しします。"),
  /** Sentence. */
  priceChange: ASSUMED("ご契約中の料金が、予告なく変わることはありません。改定する場合は、3ヶ月前までにお知らせします。"),
  /** Sentence. */
  contractType: ASSUMED("リース会社や信販会社を通さない、当社との直接のご契約です。"),
  /** Sentence. */
  payment: ASSUMED("請求書をお送りしますので、銀行振込でお支払いください。初期制作費はご契約時に、月額料金はホームページの公開後、毎月のお支払いとなります。"),
  /** Sentence. */
  meetings: ASSUMED("お電話やメール、オンライン会議など、ご都合のよい方法で行います。ご来社いただく必要はなく、全国どこからでもご依頼いただけます。"),
} as const;

/* ---- Operator ---- */

/*
 * name, representative, address and founded are the client's to supply. While
 * one is empty, every page and the brochure leave its line out. Without the
 * name, /company is titled サービス概要 instead of 会社概要, and the privacy
 * policy says that the operator's details are given on request.
 */
export const COMPANY = {
  name: TBD("会社名"),
  representative: TBD("代表者名"),
  address: TBD("所在地"),
  founded: TBD("設立年月"),
  /** From the original site's description of the service. */
  business: "ホームページの制作・更新代行・保守管理",
  /** Matches TERMS.meetings. */
  area: ASSUMED("全国"),
} as const;

/** Title of /company: what the page can show. */
export const COMPANY_PAGE_TITLE = COMPANY.name ? "会社概要" : "サービス概要";
