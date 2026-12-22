import { Img } from "@/components/ui/Img";
import { ActionButton } from "@/components/inner/ActionButton";
import { InnerPage } from "@/components/inner/InnerPage";
import { Lines } from "@/components/ui/Lines";
import { contactHero, contactThanksPage as page } from "@/content/pages";
import { pageMetadata } from "@/lib/metadata";
import styles from "../../thanks.module.css";

export const metadata = pageMetadata("/contact/thanks");

export default function ContactThanksPage() {
  return (
    <InnerPage hero={contactHero} panelClassName={styles.panel}>
      <div className={`box ${styles.message}`}>
        <div className={`box ${styles.heading}`}>
          <Img src={page.image} alt={page.imageAlt} sizes="48px" className={`img ${styles.icon}`} />
          <h2 className={`text t-heading ${styles.title}`}>{page.heading}</h2>
        </div>
        <p className={`text t-body ${styles.body}`}>
          <Lines lines={page.body} />
        </p>
      </div>
      <ActionButton href="/" label={page.backLabel} tone="mint" icon="navigate_next" />
    </InnerPage>
  );
}
