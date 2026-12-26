import type { ReactNode } from "react";
import { Img } from "@/components/ui/Img";
import type { SupportSceneName } from "@/content/home";
import logoMark from "@/assets/images/logo-mark.png";
import sitePhoto from "@/assets/images/hero-slide-man-pc.webp";
import styles from "./SupportScene.module.css";

/*
 * The pictures of SUPPORT. All six show the same website in the same window;
 * the part a service is about stays clear while the rest steps back, and one
 * more thing (a phone, a message, a file …) lies over it. They only illustrate
 * the text beside them, so screen readers skip them.
 */
export function SupportScene({ scene }: { scene: SupportSceneName }) {
  return (
    <div className={`${styles.scene} ${styles[scene]}`} aria-hidden="true">
      <div className={styles.canvas}>
        <div className={styles.window}>
          <div className={styles.bar}>
            <i />
            <i />
            <i />
            <span className={`${styles.address} ${styles.partAddress}`}>
              <Glyph name="lock" />
              <span>
                <span className={styles.scheme}>https://</span>example.co.jp
              </span>
            </span>
          </div>
          <Site scene={scene} />
        </div>
        <div className={styles.over}>{OVER[scene]}</div>
      </div>
    </div>
  );
}

/** The customer's website: a sample page. */
function Site({ scene }: { scene: SupportSceneName }) {
  return (
    <div className={styles.site}>
      <div className={styles.siteHeader}>
        <SiteLogo />
        <span>サービス</span>
        <span>お知らせ</span>
        <span>アクセス</span>
        <b>お問い合わせ</b>
      </div>
      <div className={styles.siteHero}>
        <Img src={sitePhoto} alt="" sizes="(min-width: 1024px) 620px, 100vw" className={styles.sitePhoto} />
        <Headline />
      </div>
      <div className={styles.siteBody}>
        <div className={`${styles.news} ${styles.partNews}`}>
          <span className={styles.siteTitle}>お知らせ</span>
          <ul>
            {scene === "posting" && (
              <li className={`${styles.newEntry} m-rise`}>
                <span className={styles.chip}>お知らせ</span>新しいメニューのご案内<em>NEW</em>
              </li>
            )}
            <li>
              <span className={styles.chip}>ブログ</span>スタッフの一日をご紹介します
            </li>
            <li>
              <span className={styles.chip}>お知らせ</span>定休日変更のお知らせ
            </li>
            {scene !== "posting" && (
              <li>
                <span className={styles.chip}>お知らせ</span>ホームページを公開しました
              </li>
            )}
          </ul>
        </div>
        <div className={`${styles.hours} ${styles.partHours}`}>
          <span className={styles.siteTitle}>営業時間</span>
          <span className={styles.time}>10:00〜18:00</span>
          {scene === "update" && <span className={`${styles.time} ${styles.newTime} m-rise`}>9:00〜19:00</span>}
          <span className={styles.closed}>定休日　水曜日</span>
        </div>
      </div>
    </div>
  );
}

function SiteLogo() {
  return (
    <span className={styles.siteLogo}>
      <svg viewBox="0 0 20 20" focusable="false">
        <path d="M10 1.5 18.5 10 10 18.5 1.5 10Z" fill="#6cbff0" />
        <path d="M10 1.5 18.5 10H1.5Z" fill="#0b74b5" />
      </svg>
      SAMPLE
    </span>
  );
}

function Headline() {
  return (
    <span className={styles.headline}>
      <b>強みが伝わる、</b>
      <b>魅力が届く。</b>
    </span>
  );
}

/** What lies over the website in each picture. */
const OVER: Record<SupportSceneName, ReactNode> = {
  website: (
    <div className={`${styles.phone} m-rise`}>
      <div className={styles.screen}>
        <div className={styles.siteHeader}>
          <SiteLogo />
          <i />
        </div>
        <div className={styles.siteHero}>
          <Img src={sitePhoto} alt="" sizes="360px" className={styles.sitePhoto} />
          <Headline />
        </div>
        <div className={styles.phoneBody}>
          <span className={styles.siteTitle}>営業時間</span>
          <span className={styles.time}>10:00〜18:00</span>
          <span className={styles.closed}>定休日　水曜日</span>
        </div>
      </div>
    </div>
  ),
  update: (
    <div className={`${styles.request} m-rise`}>
      営業時間を9:00〜19:00に
      <br />
      変更してください。
    </div>
  ),
  posting: (
    <div className={`${styles.card} ${styles.files} m-rise`}>
      <span className={styles.file}>
        <Glyph name="document" />
        原稿
      </span>
      <span className={styles.file}>
        <span className={styles.filePhoto}>
          <Img src={sitePhoto} alt="" sizes="160px" />
        </span>
        写真
      </span>
    </div>
  ),
  server: (
    <div className={`${styles.card} ${styles.checks} m-rise`}>
      <Glyph name="server" />
      <Check>サーバー契約</Check>
      <Check>ドメインの更新手続き</Check>
      <Check>システム管理</Check>
    </div>
  ),
  security: (
    <div className={`${styles.card} ${styles.checks} m-rise`}>
      <Glyph name="shield" />
      <Check>常時SSL化（https化）</Check>
      <Check>定期的なバックアップ</Check>
    </div>
  ),
  chat: (
    <div className={`${styles.card} ${styles.chatCard} m-rise`}>
      <span className={styles.chatName}>
        <span className={styles.avatar}>
          <Img src={logoMark} alt="" sizes="48px" />
        </span>
        KOMIKOMI
      </span>
      <span className={`${styles.bubble} ${styles.mine} m-rise`}>もっとアクセスを増やしたい</span>
      <span className={`${styles.bubble} ${styles.mine} m-rise`}>こんなページを追加したい</span>
      <span className={`${styles.bubble} m-rise`}>はい、お気軽にご相談ください。</span>
    </div>
  ),
};

function Check({ children }: { children: ReactNode }) {
  return (
    <span className={`${styles.check} m-rise`}>
      <svg viewBox="0 0 24 24" focusable="false">
        <circle cx="12" cy="12" r="12" fill="#dff1fd" />
        <path d="m7 12.4 3.4 3.4L17.2 9" fill="none" stroke="#0b74b5" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {children}
    </span>
  );
}

const GLYPHS = {
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="10" rx="2.4" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
    </>
  ),
  document: (
    <>
      <path d="M6 3h8.5L19 7.5V21H6Z" />
      <path d="M14.5 3v4.5H19M9 12h7M9 15.5h7" />
    </>
  ),
  server: (
    <>
      <rect x="3" y="3.5" width="18" height="7.5" rx="2" />
      <rect x="3" y="13" width="18" height="7.5" rx="2" />
      <path d="M7 7.25h.01M7 16.75h.01M11 7.25h6M11 16.75h6" />
    </>
  ),
  shield: (
    <>
      <path d="M12 2.5 20 5.4v6.1c0 4.7-3 8.2-8 10-5-1.8-8-5.3-8-10V5.4Z" />
      <path d="m8.4 11.9 2.6 2.6 4.8-5" />
    </>
  ),
};

function Glyph({ name }: { name: keyof typeof GLYPHS }) {
  return (
    <svg className={styles.glyph} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" focusable="false">
      {GLYPHS[name]}
    </svg>
  );
}
