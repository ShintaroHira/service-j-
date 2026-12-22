import { ContactForm } from "@/components/forms/ContactForm";
import { InnerPage } from "@/components/inner/InnerPage";
import { Lines } from "@/components/ui/Lines";
import { REPLY_TIME } from "@/content/facts";
import { contactHero, contactPage } from "@/content/pages";
import { pageMetadata } from "@/lib/metadata";
import styles from "./page.module.css";

export const metadata = pageMetadata({
  path: "/contact",
  title: "お問い合わせ・ご相談",
  description: `KOMIKOMIへのお問い合わせ・ご相談はこちらから。ホームページの制作や料金のことなど、お気軽にご相談ください。${REPLY_TIME}にご連絡いたします。`,
});

export default function ContactPage() {
  return (
    <InnerPage hero={contactHero} panelClassName={styles.panel}>
      <p className={`text t-body ${styles.intro}`}>
        <Lines lines={contactPage.intro} />
      </p>
      <ContactForm />
    </InnerPage>
  );
}
