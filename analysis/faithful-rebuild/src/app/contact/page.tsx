import { ContactForm } from "@/components/forms/ContactForm";
import { InnerPage } from "@/components/inner/InnerPage";
import { Lines } from "@/components/ui/Lines";
import { contactHero, contactPage } from "@/content/pages";
import { pageMetadata } from "@/lib/metadata";
import styles from "./page.module.css";

export const metadata = pageMetadata("/contact");

export default function ContactPage() {
  return (
    <InnerPage hero={contactHero} panelClassName={styles.panel}>
      <p className={`text t-body ${styles.intro}`}>
        <Lines lines={contactPage.intro} trailingBreak />
      </p>
      <ContactForm />
    </InnerPage>
  );
}
