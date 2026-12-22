import { Img } from "@/components/ui/Img";
import { DownloadForm } from "@/components/forms/DownloadForm";
import { InnerPage } from "@/components/inner/InnerPage";
import { downloadHero, downloadPage } from "@/content/pages";
import { pageMetadata } from "@/lib/metadata";
import styles from "./page.module.css";

export const metadata = pageMetadata("/download");

export default function DownloadPage() {
  const { document } = downloadPage;

  return (
    <InnerPage hero={downloadHero} panelClassName={styles.panel}>
      <div className={`box ${styles.row}`}>
        <div className={`box ${styles.aside}`}>
          <p className={`text t-body ${styles.intro}`}>{downloadPage.intro}</p>
          <div className={`box ${styles.details}`}>
            <Img
              src={document.image}
              alt={document.alt}
              sizes="(max-width: 540px) 100vw, (max-width: 900px) 50vw, 450px"
              className={`img ${styles.document}`}
            />
            <div className={`box ${styles.contents}`}>
              <h2 className={`text t-subheading ${styles.contentsTitle}`}>{downloadPage.contentsTitle}</h2>
              <ul className={`box ${styles.contentsList}`}>
                {downloadPage.contents.map((item) => (
                  <li key={item} className={`box ${styles.contentsItem}`}>
                    <span className={`icon material-symbols-rounded ${styles.bullet}`} aria-hidden="true">
                      brightness_1
                    </span>
                    <p className={`text t-body ${styles.contentsText}`}>{item}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <DownloadForm />
      </div>
    </InnerPage>
  );
}
