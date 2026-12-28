import { SectionTitle } from "@/components/ui/SectionTitle";
import frame from "@/components/ui/SectionFrame.module.css";
import { opening, support, supportHeading } from "@/content/home";
import styles from "./Support.module.css";
import { SupportScene } from "./SupportScene";
import { SupportTour } from "./SupportTour";

/*
 * SUPPORT (サポート内容): the six services beside one large picture of a
 * customer's website. The site stays; what happens to it changes with the
 * service that is open (SupportTour.tsx, SupportScene.tsx). On phones each
 * service is a card, with a picture of its own from the same parts.
 */
export function Support() {
  return (
    <section id="support" className={frame.section} aria-labelledby="support-heading">
      <div className={styles.inner}>
        <SectionTitle id="support-heading" title={supportHeading} lead={support.intro} />
        <SupportTour
          items={support.items.map(({ number, title, body, scene }, index) => ({
            number,
            title,
            short: opening.words[index],
            // A word joiner: 「といった」 is not split over two lines.
            body: body.replace("といった", "と\u2060いった"),
            name: scene,
            scene: <SupportScene scene={scene} />,
          }))}
        />
      </div>
    </section>
  );
}
