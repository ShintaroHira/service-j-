import { Img } from "@/components/ui/Img";
import { ActionButton } from "@/components/inner/ActionButton";
import { InnerPage } from "@/components/inner/InnerPage";
import { downloadThanksHero, downloadThanksPage as page } from "@/content/pages";
import { pageMetadata } from "@/lib/metadata";
import styles from "../../thanks.module.css";

export const metadata = pageMetadata("/download/thanks");

export default function DownloadThanksPage() {
  return (
    <InnerPage hero={downloadThanksHero} panelClassName={`${styles.panel} ${styles.panelDownload}`}>
      <div className={`box ${styles.message} ${styles.messageDownload}`}>
        <div className={`box ${styles.heading}`}>
          <Img src={page.image} alt={page.imageAlt} sizes="48px" className={`img ${styles.icon}`} />
          <h2 className={`text t-heading ${styles.title}`}>{page.heading}</h2>
        </div>
        <p className={`text t-body ${styles.body} ${styles.bodyDownload}`}>{page.body}</p>
      </div>
      <div className={`box ${styles.actions}`}>
        {/* On the original this button has no link and no file behind it. */}
        <ActionButton label={page.downloadLabel} tone="yellow" icon="file_download" />
        <ActionButton href="/" label={page.backLabel} tone="mint" icon="navigate_next" />
      </div>
    </InnerPage>
  );
}
