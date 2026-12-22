import Image, { type StaticImageData } from "next/image";
import styles from "./PageHero.module.css";

/** Photo banner at the top of the inner pages, with an English label and the page title. */
export function PageHero({ label, title, image }: { label: string; title: string; image: StaticImageData }) {
  return (
    <div className={`box ${styles.hero}`}>
      <div className={`box ${styles.content}`}>
        <p className={`text ${styles.label}`}>{label}</p>
        <h1 className={`text t-body-bold ${styles.title}`}>{title}</h1>
      </div>
      <div className={`box ${styles.background}`}>
        <Image
          src={image}
          alt=""
          fill
          sizes="100vw"
          loading="eager"
          fetchPriority="high"
          className={styles.backgroundImage}
        />
      </div>
    </div>
  );
}
