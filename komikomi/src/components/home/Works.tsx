import type { CSSProperties } from "react";
import { Appear } from "@/components/ui/Appear";
import { Img } from "@/components/ui/Img";
import { SectionTitle } from "@/components/ui/SectionTitle";
import frame from "@/components/ui/SectionFrame.module.css";
import { works } from "@/content/home";
import styles from "./Works.module.css";

/** Customer cases. Not rendered while there are none (see src/content/home.ts). */
export function Works() {
  if (works.items.length === 0) return null;

  return (
    <section id="works" className={`${frame.open} ${styles.section}`} aria-labelledby="works-heading">
      <div className={styles.inner}>
        <SectionTitle id="works-heading" title={works.heading} lead={works.lead} />
        {/* role="list": Safari drops the list semantics when markers are hidden. */}
        <ul className={styles.list} role="list">
          {works.items.map((item, index) => (
            <Appear
              as="li"
              key={item.url}
              className={`${styles.card} m-rise`}
              style={{ "--tint": item.tint, "--i": index % 3 } as CSSProperties}
            >
              <div className={styles.visual}>
                <div className={styles.stage}>
                  <Img
                    src={item.desktop}
                    alt={`${item.title}のトップページ`}
                    sizes="(max-width: 560px) calc(80vw - 38px), (max-width: 767px) 416px, (max-width: 1023px) 270px, 285px"
                    className={`${styles.desktop} m-rise`}
                  />
                  <Img
                    src={item.phone}
                    alt="同じページのスマートフォン表示"
                    sizes="(max-width: 560px) calc(22vw - 11px), (max-width: 767px) 115px, 80px"
                    className={`${styles.phone} m-rise`}
                  />
                </div>
              </div>
              <div className={styles.body}>
                <div className={styles.main}>
                  <p className={styles.tags}>
                    <span className={styles.industry}>{item.industry}</span>
                    <span className={styles.area}>{item.area}</span>
                  </p>
                  <h3 className={styles.title}>{item.title}</h3>
                  <p className={styles.client}>{item.client}</p>
                  <p className={styles.text}>{item.body}</p>
                  {item.voice ? <blockquote className={styles.voice}>{item.voice}</blockquote> : null}
                </div>
                <div className={styles.foot}>
                  <p className={styles.scope}>
                    <span className={styles.scopeLabel}>ページ構成</span>
                    {item.scope}
                  </p>
                  {/* The link covers the whole card (its ::after). */}
                  <a href={item.url} target="_blank" rel="noopener" className={styles.link}>
                    サイトを見る
                    <span className="sr-only">（{item.title}、新しいタブで開きます）</span>
                    <svg className={styles.linkIcon} viewBox="0 0 16 16" aria-hidden="true">
                      <path d="M6.5 3.5H3.5V12.5H12.5V9.5M9 3.5H12.5V7M12.5 3.5L7 9" />
                    </svg>
                  </a>
                </div>
              </div>
            </Appear>
          ))}
        </ul>
      </div>
    </section>
  );
}
