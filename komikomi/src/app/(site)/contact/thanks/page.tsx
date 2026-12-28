import Link from "next/link";
import { DownloadGate } from "@/components/inner/DownloadGate";
import { InnerPage } from "@/components/inner/InnerPage";
import { SuccessMark } from "@/components/inner/SuccessMark";
import { Button } from "@/components/ui/Button";
import { Lines } from "@/components/ui/Lines";
import { contactPage, contactThanksPage as page, downloadThanksPage } from "@/content/pages";
import { BROCHURE_PDF_PATH } from "@/lib/form-schema";
import { pageMetadata } from "@/lib/metadata";
import styles from "../../thanks.module.css";

export const metadata = pageMetadata({ path: "/contact/thanks", title: "お問い合わせ完了", noindex: true });

export default function ContactThanksPage() {
  return (
    <InnerPage title={contactPage.title} panelClassName={styles.panel}>
      <div className={`box ${styles.message}`}>
        <div className={`box ${styles.heading}`}>
          <SuccessMark />
          <h2 className={`text t-heading ${styles.title}`}>
              <Lines lines={[page.heading]} />
            </h2>
        </div>
        <p className={`text t-body ${styles.body}`}>
          <Lines lines={page.body} />
        </p>
      </div>
      <div className={`box ${styles.next}`}>
        <p className={`text t-body-bold ${styles.nextText}`}>
          <Lines lines={[page.next.text]} />
        </p>
        {/* Visitors who just sent the form get the PDF without filling in another one. */}
        <DownloadGate
          granted={
            <Button
              href={BROCHURE_PDF_PATH}
              download
              label={downloadThanksPage.downloadLabel}
             
              icon="download"
              cta="contact-thanks-pdf"
            />
          }
          denied={
            <Button href={page.next.href} label={page.next.label} cta="contact-thanks-download" />
          }
        />
      </div>
      <Link href="/" className={`text t-body ${styles.back}`}>
        {page.backLabel}
      </Link>
    </InnerPage>
  );
}
