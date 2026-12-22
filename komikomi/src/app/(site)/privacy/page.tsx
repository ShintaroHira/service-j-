import { InnerPage } from "@/components/inner/InnerPage";
import { Rich } from "@/components/ui/Rich";
import { privacyHero, privacyPage as page } from "@/content/legal";
import { pageMetadata } from "@/lib/metadata";
import styles from "../legal.module.css";

export const metadata = pageMetadata({
  path: "/privacy",
  title: "プライバシーポリシー",
  description: "KOMIKOMIにおける個人情報の取り扱いについてのご案内です。",
});

export default function PrivacyPage() {
  return (
    <InnerPage hero={privacyHero} panelClassName={styles.panel}>
      <div className={`box ${styles.content}`}>
        {page.reviewNote && (
          <p className={styles.reviewNote}>
            <Rich text={page.reviewNote} />
          </p>
        )}
        <p className={styles.paragraph}>
          <Rich text={page.intro} />
        </p>
        {page.sections.map((section) => (
          <section key={section.heading} className={`box ${styles.section}`}>
            <h2 className={styles.heading}>{section.heading}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph} className={styles.paragraph}>
                <Rich text={paragraph} />
              </p>
            ))}
            {section.list && (
              <ol className={styles.list}>
                {section.list.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ol>
            )}
            {section.links && (
              <ul className={styles.links}>
                {section.links.map((link) => (
                  <li key={link.href}>
                    <a href={link.href} target="_blank" rel="noopener noreferrer" className={styles.link}>
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
        <div className={`box ${styles.signature}`}>
          {page.footer.map((line) => (
            <p key={line} className={styles.paragraph}>
              <Rich text={line} />
            </p>
          ))}
        </div>
      </div>
    </InnerPage>
  );
}
