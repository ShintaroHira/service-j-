import Link from "next/link";
import { Img } from "@/components/ui/Img";
import { ActionButton } from "@/components/inner/ActionButton";
import { DownloadGate } from "@/components/inner/DownloadGate";
import { InnerPage } from "@/components/inner/InnerPage";
import { downloadHero, downloadThanksPage as page } from "@/content/pages";
import { BROCHURE_PDF_PATH } from "@/lib/form-schema";
import { pageMetadata } from "@/lib/metadata";
import styles from "../../thanks.module.css";

export const metadata = pageMetadata({ path: "/download/thanks", title: "資料ダウンロード", noindex: true });

export default function DownloadThanksPage() {
  return (
    <InnerPage hero={downloadHero} panelClassName={`${styles.panel} ${styles.panelDownload}`}>
      <DownloadGate
        granted={
          <>
            <div className={`box ${styles.message} ${styles.messageDownload}`}>
              <div className={`box ${styles.heading}`}>
                <Img src={page.image} alt="" sizes="48px" className={`img ${styles.icon}`} />
                <h2 className={`text t-heading ${styles.title}`}>{page.heading}</h2>
              </div>
              <p className={`text t-body ${styles.body} ${styles.bodyDownload}`}>{page.body}</p>
            </div>
            <ActionButton
              href={BROCHURE_PDF_PATH}
              download
              label={page.downloadLabel}
              tone="yellow"
              icon="file_download"
              cta="download-thanks-pdf"
            />
          </>
        }
        denied={
          <>
            <div className={`box ${styles.message} ${styles.messageDownload}`}>
              <p className={`text t-body ${styles.body} ${styles.bodyDownload}`}>{page.missing.body}</p>
            </div>
            <ActionButton href={page.missing.href} label={page.missing.label} tone="yellow" icon="navigate_next" cta="download-thanks-form" />
          </>
        }
      />
      <div className={`box ${styles.next}`}>
        <p className={`text t-body-bold ${styles.nextText}`}>{page.next.text}</p>
        <ActionButton href={page.next.href} label={page.next.label} tone="mint" icon="navigate_next" cta="download-thanks-contact" />
      </div>
      <Link href="/" className={`text t-body ${styles.back}`}>
        {page.backLabel}
      </Link>
    </InnerPage>
  );
}
