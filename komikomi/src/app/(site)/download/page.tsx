import { Img } from "@/components/ui/Img";
import { DownloadForm } from "@/components/forms/DownloadForm";
import { InnerPage } from "@/components/inner/InnerPage";
import { downloadPage } from "@/content/pages";
import { Lines } from "@/components/ui/Lines";
import { pageMetadata } from "@/lib/metadata";
import styles from "./page.module.css";

export const metadata = pageMetadata({
  path: "/download",
  title: "サービス資料ダウンロード（無料）",
  description:
    "KOMIKOMIのサービス内容・料金プラン・ご利用の流れをまとめた資料を、無料でダウンロードいただけます。月額制のホームページ制作・更新代行サービスのご検討にお役立てください。",
});

export default function DownloadPage() {
  const { document } = downloadPage;

  return (
    <InnerPage title={downloadPage.title} panelClassName={styles.panel}>
      <div className={`box ${styles.row}`}>
        <div className={`box ${styles.aside}`}>
          <p className={`text t-body ${styles.intro}`}>
            <Lines lines={downloadPage.intro} />
          </p>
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
                    <svg className={styles.bullet} viewBox="0 0 22 22" aria-hidden="true" focusable="false">
                      <circle cx="11" cy="11" r="11" />
                      <path d="M6.6 11.4L9.8 14.4L15.4 8.2" />
                    </svg>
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
