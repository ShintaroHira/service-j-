import Link from "next/link";
import { Img } from "@/components/ui/Img";
import { ActionButton } from "@/components/inner/ActionButton";
import { DownloadGate } from "@/components/inner/DownloadGate";
import { InnerPage } from "@/components/inner/InnerPage";
import { Lines } from "@/components/ui/Lines";
import { contactHero, contactThanksPage as page, downloadThanksPage } from "@/content/pages";
import { BROCHURE_PDF_PATH } from "@/lib/form-schema";
import { pageMetadata } from "@/lib/metadata";
import styles from "../../thanks.module.css";

export const metadata = pageMetadata({ path: "/contact/thanks", title: "お問い合わせ完了", noindex: true });

export default function ContactThanksPage() {
  return (
    <InnerPage hero={contactHero} panelClassName={styles.panel}>
      <div className={`box ${styles.message}`}>
        <div className={`box ${styles.heading}`}>
          <Img src={page.image} alt="" sizes="48px" className={`img ${styles.icon}`} />
          <h2 className={`text t-heading ${styles.title}`}>{page.heading}</h2>
        </div>
        <p className={`text t-body ${styles.body}`}>
          <Lines lines={page.body} />
        </p>
      </div>
      <div className={`box ${styles.next}`}>
        <p className={`text t-body-bold ${styles.nextText}`}>{page.next.text}</p>
        {/* Visitors who just sent the form get the PDF without filling in another one. */}
        <DownloadGate
          granted={
            <ActionButton
              href={BROCHURE_PDF_PATH}
              download
              label={downloadThanksPage.downloadLabel}
              tone="yellow"
              icon="file_download"
              cta="contact-thanks-pdf"
            />
          }
          denied={
            <ActionButton href={page.next.href} label={page.next.label} tone="yellow" icon="navigate_next" cta="contact-thanks-download" />
          }
        />
      </div>
      <Link href="/" className={`text t-body ${styles.back}`}>
        {page.backLabel}
      </Link>
    </InnerPage>
  );
}
