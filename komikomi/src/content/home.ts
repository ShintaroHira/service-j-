/*
 * Home page copy.
 *
 * Rewritten for customer acquisition (December 2026) from the original site's
 * copy: claims stay within what the original states, prices and terms come
 * from ./facts, and anything only the client can confirm is a TBD / ASSUMED
 * marker (see ./markers.ts). The brochure (/brochure) reuses this copy.
 */
import heroManPc from "@/assets/images/hero-slide-man-pc.webp";
import heroMeeting from "@/assets/images/hero-slide-meeting.webp";
import heroWomanPhone from "@/assets/images/hero-slide-woman-phone.webp";
import feature01 from "@/assets/images/feature-01-woman.webp";
import feature02 from "@/assets/images/feature-02-laptop.jpg";
import feature03 from "@/assets/images/feature-03-meeting.webp";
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
import type { HeroSlide } from "@/components/home/HeroCarousel";
import { EXTRA_COST_NOTE, PRICE_TAX_NOTE, PRICES, TERMS } from "./facts";
import { ASSUMED, TBD } from "./markers";
import { SERVICE_CATEGORY } from "./site";

export const hero = {
  eyebrow: SERVICE_CATEGORY,
  /** Two lines, each split into phrases that are never broken inside. */
  title: [
    ["制作も、", "更新も、", "管理も。"],
    ["ホームページは、", "まるごとお任せ。"],
  ],
  lead: "初期費用を抑えたプロのホームページ制作から、公開後の文章・写真の更新、サーバー・ドメインの管理まで一気通貫でサポート。Webのことは、連絡ひとつでお任せください。",
  points: ["原稿・構成づくりからお任せOK", "修正のたびの追加費用なし※", "専門知識・Web担当者は不要"],
  prices: [
    { label: "初期制作費（1ページ）", value: `${PRICES.perPage}〜` },
    { label: "公開後の更新・管理", value: `月額${PRICES.monthly}〜` },
  ],
  notes: [`※${EXTRA_COST_NOTE}`, `※${PRICE_TAX_NOTE}`],
  slides: [
    { image: heroManPc, alt: "ノートパソコンで作業をする女性" },
    { image: heroWomanPhone, alt: "オフィスで電話応対をする女性" },
    { image: heroMeeting, alt: "書類を手に打ち合わせをする男性" },
  ] satisfies HeroSlide[],
};

export const problem = {
  label: "PROBLEM",
  heading: "よくあるお悩み",
  left: [
    "ホームページを作りたいが、初期費用が高くて手が出せない",
    "ちょっとした修正を頼むだけでも、毎回追加費用や時間がかかる",
  ],
  right: [
    "作ったきり放置しており、情報が古いままになっている",
    "サーバーやドメインなど、専門的な管理まで任せられる人が社内にいない",
  ],
};

export const solution = {
  headingBefore: "そのお悩み",
  headingBrand: "KOMIKOMI",
  headingAfter: "にお任せください！",
  body: `KOMIKOMIは、初期費用を抑えたプロ品質のホームページ制作から、公開後の日々の修正・保守管理までを一気通貫でサポートするサービスです。公開後の更新や管理は、月額${PRICES.monthly}〜の定額制。専門知識や社内のWeb担当者は不要ですので、面倒な運用はすべてお任せいただき、本業に集中していただけます。`,
  /** Explains the name: 込み込み = everything included. */
  closing: [ASSUMED("更新も、管理も、月額料金に「込み込み」。"), ASSUMED("だから、KOMIKOMI。")],
};

export type SupportItem = {
  number: string;
  icon: StaticImageData;
  title: readonly string[];
  body: string;
};

export const support = {
  label: "SUPPORT",
  heading: "サポート内容",
  items: [
    {
      number: "01",
      icon: iconLaptop,
      title: ["ホームページ制作"],
      body: "構成や文章づくりから、貴社の強みや魅力が伝わるデザインまで、スマホ対応（レスポンシブ）で一から丁寧に制作します。",
    },
    {
      number: "02",
      icon: iconPencil,
      title: ["テキスト・画像の更新代行"],
      body: "「営業時間を変えたい」「新しい写真を載せたい」といった日々の変更も、チャットやメールで伝えるだけですぐに反映します。",
    },
    {
      number: "03",
      icon: iconNotepad,
      title: ["お知らせ・ブログ記事の", "投稿代行"],
      body: "キャンペーン情報や日々の新着お知らせなど、原稿をお送りいただくだけでページへの更新作業をまるっと代行します。",
    },
    {
      number: "04",
      icon: iconFolder,
      title: ["サーバー・ドメインの", "保守管理"],
      body: "専門知識が必要なサーバー契約やドメインの更新手続き、システム管理まで、面倒なインフラ周りを一括でお任せいただけます。",
    },
    {
      number: "05",
      icon: iconShield,
      title: ["セキュリティ対策・SSL化対応"],
      body: "サイトの安全性を守る常時SSL化（https化）や定期的なバックアップなど、万が一のトラブルを防ぐ環境を整えます。",
    },
    {
      number: "06",
      icon: iconChart,
      title: ["Web運用・改善の", "チャット相談"],
      body: "「もっとアクセスを増やしたい」「こんなページを追加したい」など、公開後のちょっとした疑問や改善もいつでも気軽にご相談いただけます。",
    },
  ] satisfies SupportItem[],
};

export const features = {
  label: "FEATURE",
  heading: "サービスの特徴",
  items: [
    {
      point: "POINT 01",
      title: ["初期費用を抑えた定額制で、導入リスクを最小限に"],
      body: `制作会社に依頼すると数十万円かかることも多いホームページ。KOMIKOMIなら初期制作費は1ページ${PRICES.perPage}〜、公開後の更新・保守は月額${PRICES.monthly}〜の定額制です。浮いた資金を広告や本業の設備投資に回せるため、スモールスタートしたい企業様や個人事業主様でも安心して導入いただけます。`,
      image: feature01,
    },
    {
      point: "POINT 02",
      title: ["「作って終わり」にしない、", "スピード更新＆保守サポート"],
      body: "公開後のテキスト修正や画像の差し替え、面倒なサーバー・セキュリティ管理まで月額料金にすべて含まれています。修正のたびに追加見積もりを待つストレスがなく、連絡ひとつでプロが迅速に対応するため、常に最新の状態を維持できます。",
      image: feature02,
    },
    {
      point: "POINT 03",
      title: ["専任のWeb担当者を雇うより", "圧倒的に低コストで丸投げ可能"],
      body: "社内でWeb担当者を1名採用すれば月数十万円の人件費がかかりますが、KOMIKOMIならその数十分の1のコストで、制作から運用まで一気通貫でお任せいただけます。専門知識は一切不要ですので、貴社は本来の業務だけに集中できます。",
      image: feature03,
    },
  ],
};

export const compare = {
  label: "COMPARE",
  heading: "ほかの方法との比較",
  lead: "ホームページの制作・運用を、一般的な制作会社に依頼する場合や、社内でWeb担当者を採用する場合と比べてみました。",
  /** The last column is KOMIKOMI and is highlighted. */
  columns: ["一般的な制作会社に依頼", "社内でWeb担当者を採用", "KOMIKOMI"],
  rows: [
    { label: "初期費用", values: ["数十万円かかることも", "採用・育成のコストがかかる", `1ページ${PRICES.perPage}〜`] },
    { label: "毎月の費用", values: ["保守契約の内容による", "月数十万円の人件費", `月額${PRICES.monthly}〜`] },
    { label: "公開後の修正", values: ["そのつど見積もり・追加費用がかかることも", "担当者が対応", "月額料金内で対応※"] },
    { label: "サーバー・ドメインの管理", values: ["自社での手配が必要なことも", "担当者が対応", "まとめてお任せ"] },
    { label: "専門知識", values: ["打ち合わせなどで必要なことも", "担当者に必要", "不要"] },
  ],
  notes: [`※${EXTRA_COST_NOTE}`, "※比較は一般的な例です。費用や対応範囲は、依頼先やご契約の条件によって異なります。"],
};

export type WorkItem = {
  title: string;
  /** ページ数・公開時期など */
  meta: string;
  body: string;
  /** The customer's own words, with their permission. */
  voice: string;
  /** A screenshot of the site; a placeholder is shown without it. */
  image?: StaticImageData;
};

/*
 * Real cases only, with the customer's permission. If there are none yet,
 * empty `items` and the section is not shown (never invent cases or quotes).
 */
const workPlaceholder = (n: number): WorkItem => ({
  title: TBD(`制作実績${n}：業種・地域（例：〇〇市の飲食店）`),
  meta: TBD("ページ数・公開時期"),
  body: TBD("ご依頼の背景と、KOMIKOMIで行ったこと（2〜3行）"),
  voice: TBD("お客様の声（ご本人の了承を得たもの）"),
});

export const works = {
  label: "WORKS",
  heading: "制作実績・お客様の声",
  lead: "KOMIKOMIでホームページを制作・運用しているお客様の事例をご紹介します。",
  items: [workPlaceholder(1), workPlaceholder(2), workPlaceholder(3)] as WorkItem[],
  /** Shown in place of a screenshot of the customer's site. */
  imageLabel: TBD("サイトの画像"),
};

export type Plan = {
  name: string;
  audience: string;
  price: string;
  priceNote: string;
  /** `check` marks the plan's key item, drawn with a different icon. */
  items: readonly { text: string; icon?: "check" }[];
};

export const pricing = {
  label: "PRICE",
  heading: "料金",
  /** One sentence per line on wide screens. */
  intro: [
    "料金は、ホームページをつくるときの「初期制作費」と、公開後の更新・管理の「月額料金」の2つです。",
    "修正のたびに費用がかかることは、原則ありません。",
  ],
  plans: [
    {
      name: "Starter",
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
      audience: "業務量の多い企業向け",
      price: "要相談",
      priceNote: "",
      items: [{ text: ASSUMED("月60時間までの更新・運用作業") }, { text: "カスタマイズ対応" }, { text: "専属サポート" }],
    },
  ] satisfies Plan[],
  monthly: {
    title: "公開後の更新・管理",
    price: `月額${PRICES.monthly}〜`,
    includedTitle: "月額料金に含まれるサポート",
    included: [
      "テキスト・画像の更新代行",
      ASSUMED("お知らせ・ブログ記事の投稿代行"),
      "サーバー・ドメインの保守管理",
      "セキュリティ対策・SSL化・バックアップ",
      ASSUMED("Web運用・改善のチャット相談"),
    ],
    scope: `更新の目安：${TERMS.updateScope}`,
    extraTitle: "別途お見積もり",
    extra: ["大幅なページ追加", "予約機能などの特殊な機能の開発"],
  },
  example: {
    title: `たとえば、${PRICES.examplePages}ページのホームページなら`,
    initialLabel: "初期制作費",
    initial: `${PRICES.exampleInitial}〜`,
    initialDetail: `1ページ${PRICES.perPage}〜 × ${PRICES.examplePages}ページ`,
    monthlyLabel: "公開後の更新・管理",
    monthly: `月額${PRICES.monthly}〜`,
  },
  notes: [`※${PRICE_TAX_NOTE}`, `※${EXTRA_COST_NOTE}`, "※ページ数・内容に応じて、個別にお見積もりいたします。"],
};

export const assurance = {
  label: "ASSURANCE",
  heading: "ご契約前に知っておきたいこと",
  lead: "月額制のサービスを安心してお選びいただけるよう、ご契約の条件をわかりやすくご案内します。",
  items: [
    { title: "最低契約期間と解約", body: `最低契約期間は${TERMS.minimumTerm}です。${TERMS.afterTerm}` },
    { title: "ドメインの名義", body: TERMS.domain },
    { title: "解約後のホームページ", body: TERMS.afterCancel },
    { title: "料金の改定", body: TERMS.priceChange },
    { title: "ご契約の形態", body: TERMS.contractType },
    { title: "月額料金で対応する範囲", body: `${TERMS.updateScope}${EXTRA_COST_NOTE}` },
  ],
};

export const flow = {
  label: "FLOW",
  heading: "ご利用の流れ",
  steps: [
    {
      step: "STEP01",
      icon: flowStep01,
      title: "お問い合わせ・資料請求",
      body: "お問い合わせフォームから、お気軽にご相談ください。サービスの詳細は、無料の資料でもご覧いただけます。",
    },
    {
      step: "STEP02",
      icon: flowStep02,
      title: "ヒアリング",
      body: "事業の内容やホームページの目的、掲載したい内容をお伺いし、必要なページや機能を整理します。",
    },
    {
      step: "STEP03",
      icon: flowStep03,
      title: "ご提案・お見積もり",
      body: "最適なプランとお見積もりをご案内します。内容をご確認いただき、ご契約へ進みます。",
    },
    {
      step: "STEP04",
      icon: iconLaptop,
      title: "制作",
      body: `構成・文章・デザインをプロが制作します。${ASSUMED("制作の途中でも、内容をご確認いただけます。")}`,
    },
    {
      step: "STEP05",
      icon: flowStep04,
      title: "公開",
      body: `最終確認のうえ、ホームページを公開します。お申し込みから公開までの目安は、${TERMS.leadTime}です。`,
    },
    {
      step: "STEP06",
      icon: iconPerson,
      title: "更新・運用サポート",
      body: `公開後は、文章や写真の更新から、サーバー・ドメインの管理まで、月額${PRICES.monthly}〜でお任せいただけます。`,
    },
  ],
};

export const cta = {
  title: "ホームページのこと、まずはお気軽にご相談ください",
  subtitle: "サービス内容や料金をまとめた資料も、無料でダウンロードいただけます。",
};

/** The short call to action after the price section. */
export const priceCta = {
  text: "ページ数やご希望の内容に合わせて、お見積もりをご案内します。",
};

export const faq = {
  label: "FAQ",
  heading: "よくある質問",
  items: [
    {
      question: "月額料金以外に、後から追加費用がかかることはありますか？",
      answer:
        "初期制作費と月額料金のほかに、原則として追加費用はかかりません。公開後のテキスト・画像の更新や、サーバー・ドメインの保守管理は月額料金に含まれています。大幅なページ追加や特殊なシステム開発をご希望の場合のみ、事前にお見積もりをご提示いたしますのでご安心ください。",
    },
    {
      question: "Webの知識がなく、写真や文章も用意できていませんが大丈夫ですか？",
      answer:
        "もちろん大丈夫です。専門知識は一切不要です。ヒアリングでお伺いした内容をもとに、構成案や掲載する文章の作成からデザインまでプロがまるっと代行いたします。お持ちの写真がない場合も、貴社のイメージに合う素材をご提案いたします。",
    },
    {
      question: "公開後の修正や更新は、どのように依頼すればよいですか？",
      answer: `チャットやメールで「ここの文章を変えたい」「新しい写真を載せたい」とご連絡いただくだけで完了します。面倒な操作や管理画面の習得は必要なく、ご連絡をいただいてから迅速にプロが反映作業を行います。反映までの目安は${TERMS.updateTurnaround}です。`,
    },
    {
      question: "修正や更新は、月に何回までお願いできますか？",
      answer: `${TERMS.updateScope}大幅なページ追加など、大きな変更をご希望の場合は、事前にお見積もりをご提示いたします。`,
    },
    {
      question: "申し込みから公開まで、どのくらいかかりますか？",
      answer: `ページ数や内容によって異なりますが、${TERMS.leadTime}が目安です。ヒアリングの際に、公開までのスケジュールをご案内いたします。`,
    },
    {
      question: "最低契約期間や解約時の縛りはありますか？",
      answer: `初期費用を大幅に抑えてご提供しているため、最低契約期間を設けております。最低契約期間は${TERMS.minimumTerm}です。${TERMS.afterTerm}`,
    },
    {
      question: "解約したら、ホームページやドメインはどうなりますか？",
      answer: `${TERMS.afterCancel}${TERMS.domain}`,
    },
    {
      question: "今あるホームページのリニューアルもお願いできますか？",
      answer: ASSUMED(
        "はい、対応しております。現在のホームページの内容を活かしながら、デザインの刷新や構成の見直しをご提案いたします。",
      ),
    },
    {
      question: "スマートフォンにも対応していますか？",
      answer:
        "はい。ホームページはスマートフォン対応（レスポンシブデザイン）で制作しますので、パソコン・スマートフォン・タブレットのどの画面でも見やすく表示されます。",
    },
    {
      question: "打ち合わせはどのように行いますか？",
      answer: `${TERMS.meetings}公開後の更新のご依頼は、チャットやメールで承ります。`,
    },
    {
      question: "支払い方法を教えてください。",
      answer: TERMS.payment,
    },
  ],
};
