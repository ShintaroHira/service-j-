import Link from "next/link";
import { DownloadGate } from "@/components/inner/DownloadGate";
import { InnerPage } from "@/components/inner/InnerPage";
import { SuccessMark } from "@/components/inner/SuccessMark";
import { Button } from "@/components/ui/Button";
import { downloadPage, downloadThanksPage as page } from "@/content/pages";
import { BROCHURE_PDF_PATH } from "@/lib/form-schema";
import { pageMetadata } from "@/lib/metadata";
import styles from "../../thanks.module.css";

export const metadata = pageMetadata({ path: "/download/thanks", title: "資料ダウンロード", noindex: true });

export default function DownloadThanksPage() {
  return (
    <InnerPage title={downloadPage.title} panelClassName={styles.panel}>
      <DownloadGate
        granted={
          <>
            <div className={`box ${styles.message}`}>
              <div className={`box ${styles.heading}`}>
                <SuccessMark />
                <h2 className={`text t-heading ${styles.title}`}>{page.heading}</h2>
              </div>
              <p className={`text t-body ${styles.body}`}>{page.body}</p>
            </div>
            <Button
              href={BROCHURE_PDF_PATH}
              download
              label={page.downloadLabel}
             
              icon="download"
              cta="download-thanks-pdf"
            />
          </>
        }
        denied={
          <>
            <div className={`box ${styles.message}`}>
              <p className={`text t-body ${styles.body}`}>{page.missing.body}</p>
            </div>
            <Button href={page.missing.href} label={page.missing.label} cta="download-thanks-form" />
          </>
        }
      />
      <div className={`box ${styles.next}`}>
        <p className={`text t-body-bold ${styles.nextText}`}>{page.next.text}</p>
        <Button href={page.next.href} label={page.next.label} tone="line" cta="download-thanks-contact" />
      </div>
      <Link href="/" className={`text t-body ${styles.back}`}>
        {page.backLabel}
      </Link>
    </InnerPage>
  );
}
