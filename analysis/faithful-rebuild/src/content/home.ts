/*
 * Home page copy, verbatim from https://komikomi-service.com/ (December 2026).
 * Known issues in the original copy are kept on purpose and listed in
 * README.md → "Content issues carried over".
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
import support01 from "@/assets/images/support-01.webp";
import support02 from "@/assets/images/support-02.webp";
import support03 from "@/assets/images/support-03.webp";
import support04 from "@/assets/images/support-04.webp";
import support05 from "@/assets/images/support-05.webp";
import support06 from "@/assets/images/support-06.webp";
import type { HeroSlide } from "@/components/home/HeroCarousel";
import { SITE_TAGLINE } from "./site";

export const hero = {
  tagline: SITE_TAGLINE,
  title: "KOMIKOMI",
  lead: [
    "初期費用を抑えて、プロのホームページ制作から、",
    "日々の修正・保守管理まで一気通貫でサポート。",
    "Webのことはすべてお任せください。",
  ],
  slides: [
    { image: heroManPc, alt: "パソコンでデータの入力をすTOTONOUの男性" },
    { image: heroWomanPhone, alt: "オフィスで電話応対をするTOTONOUの女性" },
    { image: heroMeeting, alt: "顧客と打ち合わせをする男性" },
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
  body: "KOMIKOMIは、初期費用を抑えたプロ品質のホームページ制作から、公開後の日々の修正・保守管理まで、すべて月額9,800円〜の定額制で一気通貫サポートいたします。専門知識や社内のWeb担当者は不要ですので、面倒な運用はすべて丸投げして本業に集中していただけます。",
};

export type SupportItem = {
  number: string;
  icon: typeof support01;
  title: readonly string[];
  body: string;
  /** The original ends some descriptions with an empty line break. */
  trailingBreak?: boolean;
};

export const support = {
  label: "SUPPORT",
  heading: "サポート内容",
  items: [
    {
      number: "01",
      icon: support01,
      title: ["ホームページ制作"],
      body: "貴社の強みや魅力が伝わる、スマホ対応（レスポンシブ）の洗練されたデザインを一から丁寧に制作します。",
    },
    {
      number: "02",
      icon: support02,
      title: ["テキスト・画像の更新代行"],
      body: "「営業時間を変えたい」「新しい写真を載せたい」といった日々の変更も、チャットやメールで伝えるだけですぐに反映します。",
    },
    {
      number: "03",
      icon: support03,
      title: ["お知らせ・ブログ記事の", "投稿代行"],
      body: "キャンペーン情報や日々の新着お知らせなど、原稿をお送りいただくだけでページへの更新作業をまるっと代行します。",
    },
    {
      number: "04",
      icon: support04,
      title: ["サーバー・ドメインの", "保守管理"],
      body: "専門知識が必要なサーバー契約やドメインの更新手続き、システム管理まで、面倒なインフラ周りを一括でお任せいただけます。",
      trailingBreak: true,
    },
    {
      number: "05",
      icon: support05,
      title: ["セキュリティ対策・SSL化対応"],
      body: "サイトの安全性を守る常時SSL化（https化）や定期的なバックアップなど、万が一のトラブルを防ぐ環境を整えます。",
      trailingBreak: true,
    },
    {
      number: "06",
      icon: support06,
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
      body: "制作会社に依頼すると数十万円かかる初期費用を大幅に抑え、月額9,800円〜の定額制を実現しました。浮いた資金を広告や本業の設備投資に回せるため、スモールスタートしたい企業様や個人事業主様でも安心して導入いただけます。",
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
      body: "社内でWeb担当者を1名採用すれば月数十万円の人件費がかかりますが、KOMIKOMIならその何十分の1のコストで制作から運用まで一気通貫でお任せいただけます。専門知識は一切不要ですので、貴社は本来の業務だけに集中できます。",
      image: feature03,
    },
  ],
};

export type Plan = {
  name: string;
  audience: string;
  price: string;
  priceNote: string;
  /** `check` marks the last item of the first two plans, drawn with a different icon. */
  items: readonly { text: string; icon?: "check" }[];
};

export const pricing = {
  label: "PRICE",
  heading: "料金",
  plans: [
    {
      name: "Starter",
      audience: "初期費用を抑えて始めたい方向け",
      price: "15,000円〜",
      priceNote: "初期制作費・1ページあたりの目安",
      items: [
        { text: "テンプレートを活用したホームページ制作" },
        { text: "ページ数・内容に応じて個別見積もり" },
        { text: "スマートフォン対応" },
        { text: "月額9,800円〜の維持管理・更新サポート", icon: "check" },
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
      items: [{ text: "月60時間まで" }, { text: "カスタマイズ対応" }, { text: "専属サポート" }],
    },
  ] satisfies Plan[],
};

export const flow = {
  label: "FLOW",
  heading: "支援の流れ",
  steps: [
    {
      step: "STEP01",
      icon: flowStep01,
      title: "お問い合わせ",
      body: "お問い合わせフォームより、ご相談ください。ご依頼内容やお悩みをお伺いします",
    },
    {
      step: "STEP02",
      icon: flowStep02,
      title: "ヒアリング",
      body: "業務内容や現在の状況をヒアリングします。課題や必要なサポート内容を整理します",
    },
    {
      step: "STEP03",
      icon: flowStep03,
      title: "ご提案",
      body: "最適なプランとお見積りをご案内します。内容をご確認いただき、ご契約へ進みます",
    },
    {
      step: "STEP04",
      icon: flowStep04,
      title: "サポート開始",
      body: "担当スタッフが業務を開始します。運用状況を確認しながら継続的にサポートします",
    },
  ],
};

export const cta = {
  title: SITE_TAGLINE,
  subtitle: "まずはお気軽にご相談ください",
};

export const faq = {
  label: "FAQ",
  heading: "よくある質問",
  items: [
    {
      question: "月額料金以外に、後から追加費用がかかることはありますか？",
      answer:
        "いいえ、原則ございません。制作費から日々のテキスト・画像更新、サーバー・ドメインの保守管理まで月額料金にすべて含まれております。大幅なページ追加や特殊なシステム開発をご希望の場合のみ、事前にお見積りをご提示いたしますのでご安心ください。",
    },
    {
      question: "Webの知識がなく、写真や文章も用意できていませんが大丈夫ですか？",
      answer:
        "もちろん大丈夫です。専門知識は一切不要です。ヒアリングでお伺いした内容をもとに、構成案や掲載する文章の作成からデザインまでプロがまるっと代行いたします。お持ちの写真がない場合も、貴社のイメージに合う素材をご提案いたします。",
    },
    {
      question: "公開後の修正や更新は、どのように依頼すればよいですか？",
      answer:
        "チャットやメールで「ここの文章を変えたい」「新しい写真を載せたい」とご連絡いただくだけで完了します。面倒な操作や管理画面の習得は必要なく、ご連絡をいただいてから迅速にプロが反映作業を行います。",
    },
    {
      question: "最低契約期間や解約時の縛りはありますか？",
      answer:
        "初期費用を大幅に抑えてご提供しているため、12ヶ月間の最低契約期間を設けております（※期間はご契約条件に合わせてご記入ください）。期間満了後は1ヶ月単位でいつでもご解約いただけますので、まずはスモールスタートで始めたい企業様にも安心です。",
    },
  ],
};
