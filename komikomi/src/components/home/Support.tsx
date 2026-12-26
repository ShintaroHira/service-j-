import { SectionTitle } from "@/components/ui/SectionTitle";
import frame from "@/components/ui/SectionFrame.module.css";
import { support, supportHeading } from "@/content/home";
import styles from "./Support.module.css";
import { SupportScene } from "./SupportScene";
import { SupportTour } from "./SupportTour";

/*
 * SUPPORT (サポート内容): the six services beside one large picture of a
 * customer's website. The site stays; what happens to it changes with the
 * service that is open (SupportTour.tsx, SupportScene.tsx).
 */
export function Support() {
  return (
    <section id="support" className={frame.section} aria-labelledby="support-heading">
      <div className={styles.inner}>
        <SectionTitle id="support-heading" title={supportHeading} lead={support.intro} />
        <SupportTour
          items={support.items.map(({ number, title, body, scene }) => ({
            number,
            title,
            // A word joiner: 「といった」 is not split over two lines.
            body: body.replace("といった", "と\u2060いった"),
            scene: <SupportScene scene={scene} />,
          }))}
        />
      </div>
    </section>
  );
}
