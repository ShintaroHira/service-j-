import type { CSSProperties } from "react";
import { Appear } from "@/components/ui/Appear";
import { Img } from "@/components/ui/Img";
import type { Work } from "@/content/works";
import styles from "./Works.module.css";

/** One work: its site on a computer and a phone, in a card that links to it. */
export function WorkCard({ item, index }: { item: Work; index: number }) {
  return (
    <Appear
      as="li"
      className={`${styles.card} m-rise`}
      style={{ "--i": index % 3 } as CSSProperties}
    >
      <div className={styles.visual}>
        <div className={styles.stage}>
          <div className={`${styles.desktop} m-rise`}>
            <Img
              src={item.shot.desktop}
              alt={`${item.title}のトップページ`}
              sizes="(max-width: 560px) calc(82vw - 33px), (max-width: 767px) 427px, (max-width: 1023px) 380px, 302px"
              className={styles.shot}
            />
          </div>
          {item.shot.phone && (
            <div className={`${styles.phone} m-rise`}>
              <Img
                src={item.shot.phone}
                alt="同じページのスマートフォン表示"
                sizes="(max-width: 560px) calc(21vw - 9px), (max-width: 767px) 110px, (max-width: 1023px) 97px, 78px"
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
        {item.client && <p className={styles.client}>{item.client}</p>}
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
