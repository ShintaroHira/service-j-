import type { CSSProperties } from "react";
import { Appear } from "@/components/ui/Appear";
import { Img } from "@/components/ui/Img";
import type { Work } from "@/content/works";
import styles from "./Works.module.css";

/** The widths of the two pictures. */
export const SHOT_SIZES = {
  desktop: "(max-width: 600px) calc(41vw - 21px), (max-width: 767px) 225px, (max-width: 1023px) 380px, 302px",
  phone: "(max-width: 600px) calc(12vw - 6px), (max-width: 767px) 66px, (max-width: 1023px) 97px, 78px",
};

/**
 * One work: its site on a computer and a phone, in a card that links to it.
 * On a turned page it comes in from the side.
 */
export function WorkCard({ item, index, turned }: { item: Work; index: number; turned?: boolean }) {
  return (
    <Appear
      as="li"
      className={`${styles.card} ${turned ? "m-side" : "m-rise"}`}
      style={{ "--i": index % 3 } as CSSProperties}
    >
      <div className={styles.visual}>
        <div className={styles.stage}>
          <div className={`${styles.desktop} m-rise`}>
            <Img
              src={item.shot.desktop}
              alt={`${item.title}のトップページ`}
              sizes={SHOT_SIZES.desktop}
              className={styles.shot}
            />
          </div>
          {item.shot.phone && (
            <div className={`${styles.phone} m-rise`}>
              <Img
                src={item.shot.phone}
                alt="同じページのスマートフォン表示"
                sizes={SHOT_SIZES.phone}
                className={styles.shot}
              />
            </div>
          )}
        </div>
      </div>
      <div className={styles.head}>
        <p className={styles.tags}>
          <span className={styles.industry}>{item.industry}</span>
          {item.area && <span className={styles.area}>{item.area}</span>}
        </p>
        <h3 className={styles.title}>{item.title}</h3>
        {item.client && (
          <p className={styles.client}>
            {/* On a phone a long name goes under its 株式会社 as a whole. */}
            {item.client.split(/(?<=^株式会社)/).map((part) => (
              <span key={part} className="phrase">
                {part}
              </span>
            ))}
          </p>
        )}
      </div>
      <div className={styles.text}>
        <p className={styles.body}>{item.body}</p>
        {item.voice ? <blockquote className={styles.voice}>{item.voice}</blockquote> : null}
      </div>
      <div className={styles.foot}>
        <p className={styles.scope}>
          <span className={styles.scopeLabel}>{item.scope ? "ページ構成" : "サイトの種類"}</span>
          {item.scope ?? item.kind}
        </p>
        {/* The link covers the whole card (its ::after). */}
        <a href={item.url} target="_blank" rel="noopener" className={styles.link}>
          サイトを見る
          <span className="sr-only">（{item.title}、新しいタブで開きます）</span>
          <span className={styles.linkIcon} aria-hidden="true">
            <svg viewBox="0 0 16 16">
              <path d="M4.5 11.5L11.5 4.5M5.5 4.5H11.5V10.5" />
            </svg>
          </span>
        </a>
      </div>
    </Appear>
  );
}
