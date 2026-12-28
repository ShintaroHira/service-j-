/*
 * Home page copy.
 *
 * Rewritten for customer acquisition (December 2026) from the original site's
 * copy: claims stay within what the original states, prices and terms come
 * from ./facts, and anything only the client can confirm is a TBD / ASSUMED
 * marker (see ./markers.ts). The brochure (/brochure) reuses this copy.
 */
import heroPhonePoster from "@/assets/images/hero-phone-poster.webp";
import heroVideoPoster from "@/assets/images/hero-video-poster.webp";
import feature01 from "@/assets/images/feature-01-woman.webp";
import feature02 from "@/assets/images/feature-02-laptop.jpg";
import feature03 from "@/assets/images/feature-03-meeting.webp";
import flowObject01 from "@/assets/images/flow-object-01.webp";
import flowObject02 from "@/assets/images/flow-object-02.webp";
import flowObject03 from "@/assets/images/flow-object-03.webp";
import flowObject04 from "@/assets/images/flow-object-04.webp";
import flowObject05 from "@/assets/images/flow-object-05.webp";
import flowObject06 from "@/assets/images/flow-object-06.webp";
import flowStep01 from "@/assets/images/flow-step-01.webp";
import flowStep02 from "@/assets/images/flow-step-02.webp";
import flowStep03 from "@/assets/images/flow-step-03.webp";
import flowStep04 from "@/assets/images/flow-step-04.webp";
import iconFolder from "@/assets/images/support-01.webp";
import iconChart from "@/assets/images/support-02.webp";
import iconLaptop from "@/assets/images/support-03.webp";
import iconPerson from "@/assets/images/support-05.webp";
import iconNotepad from "@/assets/images/support-06.webp";
import iconShield from "@/assets/images/support-security.png";
import iconPencil from "@/assets/images/thanks-download.webp";
import type { StaticImageData } from "next/image";
import type { HeroFilm } from "@/components/home/HeroVideo";
import { EXTRA_COST_NOTE, LEAD_TIME, PRICE_TAX_NOTE, PRICES, REPLY_DAYS, REPLY_TIME, TERMS } from "./facts";
import { ASSUMED } from "./markers";
import { BROCHURE_PAGES, SERVICE_CATEGORY } from "./site";

export const hero = {
  eyebrow: SERVICE_CATEGORY,
  /** Two lines, each split into phrases that are never broken inside. */
  title: [
    ["制作も、", "更新も、", "管理も。"],
    ["ホームページは、", "まるごとお任せ。"],
  ],
  lead: "初期費用を抑えたプロのホームページ制作から、公開後の文章・写真の更新、サーバー・ドメインの管理まで一気通貫でサポート。",
  /** Ends the lead; on phones it is the title above it. */
  leadClose: ["Webのことは、", { em: "連絡ひとつで" }, "お任せください。"],
  points: ["原稿・構成づくりからお任せOK", "簡単な修正は追加費用なし※", "専門知識・Web担当者は不要"],
  prices: [
    { label: "初期制作費（1ページ）", value: `${PRICES.perPage}〜` },
    { label: "公開後の更新・管理", value: `月額${PRICES.monthly}〜` },
  ],
  notes: [`※${EXTRA_COST_NOTE}`, `※${PRICE_TAX_NOTE}`],
  /**
   * The background video, with sound, looped: `phone` upright (9 s) for phones,
   * `wide` (10 s) for everything else. Made from the client's files by
   * scripts/encode-hero-video.sh; `poster` is the first frame.
   */
  films: {
    wide: {
      sources: [
        { src: "/videos/hero.webm", type: 'video/webm; codecs="av01.0.05M.08, opus"' },
        { src: "/videos/hero.mp4", type: 'video/mp4; codecs="avc1.64001F, mp4a.40.2"' },
      ],
      poster: heroVideoPoster,
    },
    phone: {
      sources: [
        { src: "/videos/hero-phone.webm", type: 'video/webm; codecs="av01.0.05M.08, opus"' },
        { src: "/videos/hero-phone.mp4", type: 'video/mp4; codecs="avc1.64001F, mp4a.40.2"' },
      ],
      poster: heroPhonePoster,
    },
  } satisfies Record<string, HeroFilm>,
};

/** The opening of the home page (components/home/Opening.tsx). */
export const opening = {
  /** The name explained, after the client's 「更新も、管理も、月額料金に「込み込み」。」 (`solution` below). */
  caption: ["更新も、", "管理も、", "込み込み。"],
  line: SERVICE_CATEGORY,
  /** The six services of `support`, in short. */
  words: ["ホームページ制作", "更新代行", "投稿代行", "保守管理", "SSL化対応", "チャット相談"],
};

/** A phrase set in the accent colour, bold and larger on the home page. */
export type ProblemEmphasis = { em: string };

export type ProblemItem = {
  icon: "website" | "clock" | "database" | "team";
  /** The card's lines, as designed. Each line is text and emphasised phrases. */
  lines: readonly (readonly (string | ProblemEmphasis)[])[];
};

export const problem = {
  heading: { lead: "よくある", accent: "お悩み" },
  intro: ASSUMED("多くの企業・ご担当者様から、こんなお悩みを伺います"),
  /** Left column top to bottom, then the right column. */
  items: [
    {
      icon: "website",
      lines: [["ホームページを作りたいが、"], [{ em: "初期費用が高くて" }], ["手が出せない"]],
    },
    {
      icon: "clock",
      lines: [["ちょっとした修正を"], ["頼むだけでも、"], ["毎回", { em: "追加費用や時間" }, "がかかる"]],
    },
    {
      icon: "database",
      lines: [["作ったきり放置しており、"], [{ em: "情報が古いまま" }, "になっている"]],
    },
    {
      icon: "team",
      lines: [["サーバーやドメインなど、"], ["専門的な管理まで任せられる人が"], [{ em: "社内にいない" }]],
    },
  ] satisfies ProblemItem[],
};

/** 「よくあるお悩み」 */
export const problemHeading = `${problem.heading.lead}${problem.heading.accent}`;

/** A problem card as one plain sentence (the brochure lists them this way). */
export function problemText(item: ProblemItem): string {
  return item.lines
    .flat()
    .map((part) => (typeof part === "string" ? part : part.em))
    .join("");
}

/** The design's line breaks (desktop); on smaller screens the text runs on as one paragraph. */
const solutionBodyLines = [
  "KOMIKOMIは、初期費用を抑えたプロ品質のホームページ制作から、",
  "公開後の日々の修正・保守管理までを一気通貫でサポートする",
  `サービスです。公開後の更新や管理は、月額${PRICES.monthly}〜の定額制。`,
  "専門知識や社内のWeb担当者は不要ですので、面倒な運用は",
  "すべてお任せいただき、本業に集中していただけます。",
] as const;

export const solution = {
  /** 「そのお悩み、／KOMIKOMIにお任せください！」. */
  heading: { lead: "そのお悩み、", brand: "KOMIKOMI", particle: "に", accent: "お任せください！" },
  bodyLines: solutionBodyLines,
  body: solutionBodyLines.join(""),
  /**
   * Explains the name: 込み込み = everything included (wording from the
   * client's design, December 2026).
   */
  closing: {
    reason: "更新も、管理も、月額料金に「込み込み」。",
    name: { before: "だから、", brand: "KOMIKOMI", after: "。" },
  },
};

/** The closing as plain lines (the brochure). */
export const solutionClosingLines = [
  solution.closing.reason,
  `${solution.closing.name.before}${solution.closing.name.brand}${solution.closing.name.after}`,
] as const;

/** The picture beside a service of SUPPORT on the home page (SupportScene.tsx). */
export type SupportSceneName = "website" | "update" | "posting" | "server" | "security" | "chat";

export type SupportItem = {
  number: string;
  /** The brochure's icon. */
  icon: StaticImageData;
  scene: SupportSceneName;
  /** The title's phrases: on the home page a line breaks only between them. */
  title: readonly string[];
  body: string;
};

export const support = {
  heading: { lead: "サポート", accent: "内容" },
  intro: "KOMIKOMIが提供する主なサポートをご紹介します",
  items: [
    {
      number: "01",
      icon: iconLaptop,
      scene: "website",
      title: ["ホームページ制作"],
      body: "構成や文章づくりから、貴社の強みや魅力が伝わるデザインまで、スマホ対応（レスポンシブ）で一から丁寧に制作します。",
    },
    {
      number: "02",
      icon: iconPencil,
      scene: "update",
      title: ["テキスト・画像の", "更新代行"],
      body: "「営業時間を変えたい」「新しい写真を載せたい」といった日々の変更も、チャットやメールで伝えるだけでスピーディーに反映します。",
    },
    {
      number: "03",
      icon: iconNotepad,
      scene: "posting",
      title: ["お知らせ・ブログ記事の", "投稿代行"],
      body: "キャンペーン情報や日々の新着お知らせなど、原稿をお送りいただくだけでページの更新作業をまるっと代行します。",
    },
    {
      number: "04",
      icon: iconFolder,
      scene: "server",
      title: ["サーバー・ドメインの", "保守管理"],
      body: "専門知識が必要なサーバー契約やドメインの更新手続き、システム管理まで、面倒なインフラ周りを一括でお任せいただけます。",
    },
    {
      number: "05",
      icon: iconShield,
      scene: "security",
      title: ["セキュリティ対策・", "SSL化対応"],
      body: "サイトの安全性を守る常時SSL化（https化）や定期的なバックアップなど、万が一のトラブルを防ぐ環境を整えます。",
    },
    {
      number: "06",
      icon: iconChart,
      scene: "chat",
      title: ["Web運用・改善の", "チャット相談"],
      body: "「もっとアクセスを増やしたい」「こんなページを追加したい」など、公開後のちょっとした疑問や改善も、いつでも気軽にご相談いただけます。",
    },
  ] satisfies SupportItem[],
};

export const supportHeading = `${support.heading.lead}${support.heading.accent}`;

/** The line icons of the FEATURE cards (drawn in Features.tsx). */
export type FeatureGlyph = "coins" | "tools" | "people";

export type FeatureItem = {
  number: string;
  glyph: FeatureGlyph;
  title: readonly string[];
  /** The body text, in the lines set on wide screens (it flows on smaller ones). */
  lines: readonly string[];
  /** The same text in one string. */
  body: string;
  image: StaticImageData;
};

function featureItem(item: Omit<FeatureItem, "body">): FeatureItem {
  return { ...item, body: item.lines.join("") };
}

export const features = {
  heading: { lead: "サービスの", accent: "特徴" },
  lead: "KOMIKOMIの主な特徴をご紹介します",
  items: [
    featureItem({
      number: "01",
      glyph: "coins",
      title: ["初期費用を抑えた定額制で、", "導入リスクを最小限に"],
      lines: [
        "制作会社に依頼すると数十万円かかることも多い",
        "ホームページ。KOMIKOMIなら初期制作費は1ページ",
        `${PRICES.perPage}〜、更新・保守は月額${PRICES.monthly}〜の定額制。`,
        "無駄なコストを抑え、安心して導入いただけます。",
      ],
      image: feature01,
    }),
    featureItem({
      number: "02",
      glyph: "tools",
      title: ["「作って終わり」にしない、", "スピード更新＆保守サポート"],
      lines: [
        "公開後のテキスト修正や画像の差し替え、セキュリティ管理",
        "まで対応。修正のたびに追加見積もりを待つストレスがなく、",
        "ご要望に応じてスピーディーに対応します。常に最新の状態を",
        "維持できる、安心の運用サポートです。",
      ],
      image: feature02,
    }),
    featureItem({
      number: "03",
      glyph: "people",
      title: ["専任のWeb担当者を置くより", "圧倒的に低コストで丸投げ可能"],
      lines: [
        "社内でWeb担当者を1名採用すれば月数十万円の人件費が",
        "かかりますが、KOMIKOMIならその数十分の1のコストで、",
        "制作から運用まで一気通貫でお任せいただけます。",
        "専門知識は一切不要。貴社は本来の業務に集中できます。",
      ],
      image: feature03,
    }),
  ],
};

export const featuresHeading = `${features.heading.lead}${features.heading.accent}`;

/** The line icons of the COMPARE table (drawn in Compare.tsx). */
export type CompareGlyph = "company" | "staff" | "coins" | "calendar" | "tools" | "server" | "graduate";

export type CompareRow = {
  label: string;
  glyph: CompareGlyph;
  /** Each column's value, as its lines (the design's line breaks). */
  lines: readonly (readonly string[])[];
  /** The same values on one line each (the brochure). */
  values: readonly string[];
};

const compareRow = (row: Omit<CompareRow, "values">): CompareRow => ({
  ...row,
  values: row.lines.map((lines) => lines.join("")),
});

export const compare = {
  heading: { lead: "ほかの方法との", accent: "比較" },
  /** The design's two lines (desktop); on smaller screens the text runs on. */
  leadLines: [
    "ホームページの制作・運用を、一般的な制作会社に依頼する場合や、",
    "社内でWeb担当者を採用する場合と比べてみました。",
  ],
  /** The last column is KOMIKOMI and is highlighted. */
  columns: [
    { name: "一般的な制作会社に依頼", glyph: "company" },
    { name: "社内でWeb担当者を採用", glyph: "staff" },
    { name: "KOMIKOMI" },
  ] satisfies readonly { name: string; glyph?: CompareGlyph }[],
  rows: [
    compareRow({
      label: "初期費用",
      glyph: "coins",
      lines: [["数十万円かかることも"], ["採用・育成の", "コストがかかる"], [`1ページ${PRICES.perPage}〜`]],
    }),
    compareRow({
      label: "毎月の費用",
      glyph: "calendar",
      lines: [["保守契約の内容による"], ["月数十万円の人件費"], [`月額${PRICES.monthly}〜`]],
    }),
    compareRow({
      label: "公開後の修正",
      glyph: "tools",
      lines: [["そのつど見積もり・", "追加費用がかかることも"], ["担当者が対応"], ["月額料金内で対応※"]],
    }),
    compareRow({
      label: "サーバー・ドメインの管理",
      glyph: "server",
      lines: [["自社での手配が必要なことも"], ["担当者が対応"], ["まとめてお任せ"]],
    }),
    compareRow({
      label: "専門知識",
      glyph: "graduate",
      lines: [["打ち合わせなどで", "必要なことも"], ["担当者に必要"], ["不要"]],
    }),
  ],
  notes: [`※${EXTRA_COST_NOTE}`, "※比較は一般的な例です。費用や対応範囲は、依頼先やご契約の条件によって異なります。"],
};

export const compareHeading = `${compare.heading.lead}${compare.heading.accent}`;

/** The line icon drawn beside each plan's name (Pricing.tsx). */
export type PlanGlyph = "sprout" | "layers" | "building";

export type Plan = {
  name: string;
  glyph: PlanGlyph;
  audience: string;
  /** The highlighted card, with the 「おすすめ」 badge. */
  recommended?: true;
  price: string;
  priceNote: string;
  /** `check` marks the plan's key item: on the page it is set in bold, with a filled check. */
  items: readonly { text: string; icon?: "check" }[];
};

export const pricing = {
  heading: { lead: "料金", accent: "プラン" },
  recommendedLabel: "おすすめ",
  /** One sentence per line on wide screens. */
  intro: [
    "料金は、ホームページをつくるときの「初期制作費」と、公開後の更新・管理の「月額料金」の2つです。",
    "修正のたびに費用がかかることは、原則ありません。",
  ],
  plans: [
    {
      name: "Starter",
      glyph: "sprout",
      audience: "初期費用を抑えて始めたい方向け",
      price: `${PRICES.perPage}〜`,
      priceNote: "初期制作費（1ページあたりの目安）",
      items: [
        { text: "テンプレートを活用したホームページ制作" },
        { text: "ページ数・内容に応じて個別見積もり" },
        { text: "スマートフォン対応" },
        { text: `月額${PRICES.monthly}〜の維持管理・更新サポート`, icon: "check" },
      ],
    },
    {
      name: "Standard",
      glyph: "layers",
      recommended: true,
      audience: "機能やデザインにこだわりたい方向け",
      price: "個別お見積もり",
      priceNote: "",
      items: [
        { text: "オリジナルデザイン制作" },
        { text: "お問い合わせフォーム導入" },
        { text: "予約機能などの追加開発" },
        { text: "ご希望に応じたカスタマイズ", icon: "check" },
      ],
    },
    {
      name: "Enterprise",
      glyph: "building",
      audience: "業務量の多い企業向け",
      price: "要相談",
      priceNote: "",
      items: [{ text: ASSUMED("月60時間までの更新・運用作業") }, { text: "カスタマイズ対応" }, { text: "専属サポート" }],
    },
  ] satisfies Plan[],
  monthly: {
    label: "MONTHLY SUPPORT",
    title: "公開後の更新・管理",
    /** The title as the design breaks it. */
    titleLines: ["公開後の", "更新・管理"],
    price: `月額${PRICES.monthly}〜`,
    includedTitle: "月額料金に含まれるサポート",
    included: [
      "テキスト・画像の更新代行",
      ASSUMED("お知らせ・ブログ記事の投稿代行"),
      "サーバー・ドメインの保守管理",
      "セキュリティ対策・SSL化",
      ASSUMED("Web運用・改善のチャット相談"),
      "バックアップ",
    ],
    scopeTitle: "更新の目安",
    scope: TERMS.updateScope,
    /** In the brochure; on the page the notes cover it. */
    extraTitle: "別途お見積もり",
    extra: ["大幅なページ追加", "予約機能などの特殊な機能の開発"],
  },
  example: {
    title: ["たとえば、", `${PRICES.examplePages}ページのホームページなら`],
    initialLabel: "初期制作費",
    initial: `${PRICES.exampleInitial}〜`,
    initialDetail: `1ページ${PRICES.perPage}〜 × ${PRICES.examplePages}ページ`,
    monthlyLabel: "公開後の更新・管理",
    monthly: `月額${PRICES.monthly}〜`,
  },
  notes: [`※${PRICE_TAX_NOTE}`, `※${EXTRA_COST_NOTE}`, "※ページ数・内容に応じて、個別にお見積もりいたします。"],
};

/** The line icon of each ASSURANCE term (Assurance.tsx). */
export type AssuranceGlyph = "calendar" | "globe" | "handover" | "notice" | "contract" | "update";

export type AssuranceItem = {
  glyph: AssuranceGlyph;
  /** What the buyer asks about. */
  title: string;
  /** The answer in a few words, set large: keep it in step with the term in facts.ts. */
  point: string;
  body: string;
};

/* The contract terms buyers of a monthly website service check first (recommended terms: see TERMS in facts.ts). */
export const assurance = {
  heading: { lead: "ご契約前に", accent: "知っておきたいこと" },
  /** Two lines, each split into phrases that are never broken inside. */
  lead: [
    ["月額制のサービスを安心して", "お選びいただけるよう、"],
    ["ご契約の条件を", "わかりやすくご案内します。"],
  ],
  items: [
    {
      glyph: "calendar",
      title: "最低契約期間と解約",
      point: TERMS.minimumTerm,
      body: `最低契約期間は${TERMS.minimumTerm}です。${TERMS.afterTerm}`,
    },
    { glyph: "globe", title: "ドメインの名義", point: ASSUMED("お客様の名義"), body: TERMS.domain },
    { glyph: "handover", title: "解約後のホームページ", point: ASSUMED("データ一式を無償でお渡し"), body: TERMS.afterCancel },
    { glyph: "notice", title: "料金の改定", point: ASSUMED("3ヶ月前までにお知らせ"), body: TERMS.priceChange },
    { glyph: "contract", title: "ご契約の形態", point: ASSUMED("当社との直接契約"), body: TERMS.contractType },
    {
      glyph: "update",
      title: "月額料金で対応する範囲",
      point: ASSUMED("簡単な更新は月5回まで"),
      body: `${TERMS.updateScope}${EXTRA_COST_NOTE}`,
    },
  ] satisfies AssuranceItem[],
  /** Under the terms: where the other questions are answered. */
  more: { before: "そのほかのご質問は、", link: "よくある質問", after: "をご覧ください。", href: "#faq" },
};

export const assuranceHeading = `${assurance.heading.lead}${assurance.heading.accent}`;

type FlowStep = {
  number: string;
  /** On the page: a name to take in at a glance, and its text in three short lines. */
  name: string;
  brief: readonly [string, string, string];
  /** The object on the step (scripts/build-flow-scene.mjs). */
  object: StaticImageData;
  /** In the brochure. */
  title: string;
  lines: readonly string[];
  icon: StaticImageData;
};

type FlowPhase = {
  name: string;
  /** What to expect: 「お問い合わせから／3営業日以内／にご連絡」, the middle part large. */
  from: string;
  figure: string;
  until: string;
  note?: string;
};

export const flow = {
  heading: { lead: "ご利用の", accent: "流れ" },
  lead: ["お問い合わせから", "公開・運用まで、", "わかりやすいステップで", "ご案内します。"],
  /** `brief` is `lines` in short: change both together. */
  steps: [
    {
      number: "01",
      name: "お問い合わせ",
      brief: ["フォームから、", "お気軽にご相談ください。", "無料の資料もございます。"],
      object: flowObject01,
      title: "お問い合わせ・資料請求",
      lines: ["お問い合わせフォームから、お気軽にご相談ください。", "サービスの詳細は、無料の資料でもご覧いただけます。"],
      icon: flowStep01,
    },
    {
      number: "02",
      name: "ヒアリング",
      brief: ["事業のことや目的、", "掲載したい内容を", "お伺いします。"],
      object: flowObject02,
      title: "ヒアリング",
      lines: ["事業の内容やホームページの目的、掲載したい内容をお伺いし、", "必要なページや機能を整理します。"],
      icon: flowStep02,
    },
    {
      number: "03",
      name: "ご提案・お見積もり",
      brief: ["最適なプランをご案内。", "ご確認いただき、", "ご契約へ進みます。"],
      object: flowObject03,
      title: "ご提案・お見積もり",
      lines: ["最適なプランとお見積もりをご案内します。", "内容をご確認いただき、ご契約へ進みます。"],
      icon: flowStep03,
    },
    {
      number: "04",
      name: "制作",
      brief: ["構成・文章・デザインを", "プロが制作。途中でも", "ご確認いただけます。"],
      object: flowObject04,
      title: "制作",
      lines: ["構成・文章・デザインをプロが制作します。", ASSUMED("制作の途中でも、内容をご確認いただけます。")],
      icon: iconLaptop,
    },
    {
      number: "05",
      name: "公開",
      brief: ["最終確認のうえ、", "ホームページを", "公開します。"],
      object: flowObject05,
      title: "公開",
      lines: ["最終確認のうえ、ホームページを公開します。", `お申し込みから公開までの目安は、${TERMS.leadTime}です。`],
      icon: flowStep04,
    },
    {
      number: "06",
      name: "更新・運用サポート",
      brief: ["文章や写真の更新も、", "サーバー・ドメインの", "管理もお任せください。"],
      object: flowObject06,
      title: "更新・運用サポート",
      lines: ["公開後は、文章や写真の更新から、サーバー・ドメインの管理まで、", `月額${PRICES.monthly}〜でお任せいただけます。`],
      icon: iconPerson,
    },
  ] satisfies FlowStep[],
  /** The stretches of the way: steps 01–03, 04–05 and 06 (Flow.module.css knows which). */
  phases: [
    { name: "ご相談・ご契約", from: "お問い合わせから", figure: REPLY_DAYS, until: "にご連絡", note: "土日祝を除く" },
    { name: "制作・公開", from: "お申し込みから", figure: LEAD_TIME.time, until: "で公開", note: LEAD_TIME.size },
    { name: "公開後", from: "月額", figure: PRICES.monthly, until: "〜" },
  ] satisfies FlowPhase[],
};

export const flowHeading = `${flow.heading.lead}${flow.heading.accent}`;

export const cta = {
  /** Two lines on the page, the second one large. */
  title: ["ホームページのこと、", "まずはお気軽にご相談ください"],
  subtitle: "サービス内容や料金をまとめた資料も、無料でダウンロードいただけます。",
  /** Under the buttons. */
  downloadNote: `PDF・全${BROCHURE_PAGES}ページ`,
  contactNote: `${REPLY_TIME}にご連絡`,
};

const FAQ_GROUPS = ["料金・お支払い", "制作", "更新・サポート", "ご契約・解約"] as const;

export const faq = {
  heading: "よくある質問",
  /** The tabs on the page, in order; each question names its own. */
  groups: FAQ_GROUPS,
  items: [
    {
      group: "料金・お支払い",
      question: "月額料金以外に、後から追加費用がかかることはありますか？",
      answer:
        "初期制作費と月額料金のほかに、原則として追加費用はかかりません。公開後のテキスト・画像の更新や、サーバー・ドメインの保守管理は月額料金に含まれています。大幅なページ追加や特殊なシステム開発をご希望の場合のみ、事前にお見積もりをご提示いたしますのでご安心ください。",
    },
    {
      group: "制作",
      question: "Webの知識がなく、写真や文章も用意できていませんが大丈夫ですか？",
      answer:
        "もちろん大丈夫です。専門知識は一切不要です。ヒアリングでお伺いした内容をもとに、構成案や掲載する文章の作成からデザインまでプロがまるっと代行いたします。お持ちの写真がない場合も、貴社のイメージに合う素材をご提案いたします。",
    },
    {
      group: "更新・サポート",
      question: "公開後の修正や更新は、どのように依頼すればよいですか？",
      answer: `チャットやメールで「ここの文章を変えたい」「新しい写真を載せたい」とご連絡いただくだけで完了します。面倒な操作や管理画面の習得は必要なく、ご連絡をいただいてから迅速にプロが反映作業を行います。反映までの目安は${TERMS.updateTurnaround}です。`,
    },
    {
      group: "更新・サポート",
      question: "修正や更新は、月に何回までお願いできますか？",
      answer: `${TERMS.updateScope}大幅なページ追加など、大きな変更をご希望の場合は、事前にお見積もりをご提示いたします。`,
    },
    {
      group: "制作",
      question: "申し込みから公開まで、どのくらいかかりますか？",
      answer: `ページ数や内容によって異なりますが、${TERMS.leadTime}が目安です。ヒアリングの際に、公開までのスケジュールをご案内いたします。`,
    },
    {
      group: "ご契約・解約",
      question: "最低契約期間や解約時の縛りはありますか？",
      answer: `初期費用を大幅に抑えてご提供しているため、${TERMS.minimumTerm}の最低契約期間を設けております。${TERMS.afterTerm}`,
    },
    {
      group: "ご契約・解約",
      question: "解約したら、ホームページやドメインはどうなりますか？",
      answer: `${TERMS.afterCancel}${TERMS.domain}`,
    },
    {
      group: "制作",
      question: "今あるホームページのリニューアルもお願いできますか？",
      answer: ASSUMED(
        "はい、対応しております。現在のホームページの内容を活かしながら、デザインの刷新や構成の見直しをご提案いたします。",
      ),
    },
    {
      group: "制作",
      question: "スマートフォンにも対応していますか？",
      answer:
        "はい。ホームページはスマートフォン対応（レスポンシブデザイン）で制作しますので、パソコン・スマートフォン・タブレットのどの画面でも見やすく表示されます。",
    },
    {
      group: "制作",
      question: "打ち合わせはどのように行いますか？",
      answer: `${TERMS.meetings}公開後の更新のご依頼は、チャットやメールで承ります。`,
    },
    {
      group: "料金・お支払い",
      question: "支払い方法を教えてください。",
      answer: TERMS.payment,
    },
  ] satisfies { group: (typeof FAQ_GROUPS)[number]; question: string; answer: string }[],
};
