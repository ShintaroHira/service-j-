import { CTA } from "@/content/site";
import { CtaButton } from "@/components/ui/CtaButton";
import styles from "./InlineCta.module.css";

/** A short call to action inside a section (e.g. right after the prices). */
export function InlineCta({ text, place }: { text: string; place: string }) {
  return (
    <div className={`box ${styles.cta}`}>
      <p className={`text ${styles.text}`}>{text}</p>
      <div className={`box ${styles.actions}`}>
        <CtaButton href="/contact" label={CTA.contact} tone="teal" cta={`${place}-contact`} />
        <CtaButton href="/download" label={CTA.download} tone="yellow" cta={`${place}-download`} />
      </div>
    </div>
  );
}
