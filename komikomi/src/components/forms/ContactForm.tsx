"use client";

import { useId } from "react";
import { useRouter } from "next/navigation";
import { SubmitButton } from "@/components/ui/Button";
import { contactPage, personFields } from "@/content/pages";
import { grantBrochureAccess, submitForm } from "@/lib/forms";
import { FieldHead, Honeypot, PrivacyNote, TextField } from "./FormField";
import styles from "./Form.module.css";
import contactStyles from "./ContactForm.module.css";

export function ContactForm() {
  const router = useRouter();
  const topicLabelId = useId();
  const { topic, details } = contactPage;

  return (
    <form
      className={`box ${contactStyles.form}`}
      name={contactPage.formName}
      method="post"
      onSubmit={(event) =>
        submitForm({
          event,
          formId: "contact",
          onSuccess: () => {
            // The thank-you page offers the brochure without a second form.
            grantBrochureAccess();
            router.push(contactPage.successPath);
          },
        })
      }
    >
      {personFields.map((spec) => (
        <TextField key={spec.name} spec={spec} />
      ))}
      <TextField spec={contactPage.url} />
      <div className={`box ${contactStyles.choiceField}`} role="radiogroup" aria-labelledby={topicLabelId} aria-required="true">
        <FieldHead label={topic.label} required id={topicLabelId} />
        <div className={`box ${contactStyles.choices}`}>
          {topic.options.map((option) => (
            <label key={option} className={`box ${contactStyles.choice}`}>
              <input className={`input ${contactStyles.radio}`} name={topic.name} value={option} type="radio" required />
              <span className={`text t-body ${contactStyles.choiceLabel}`}>{option}</span>
            </label>
          ))}
        </div>
      </div>
      <label className={`box ${styles.field}`}>
        <FieldHead label={details.label} required={false} />
        <textarea
          className={`input ${styles.input} ${styles.textarea}`}
          name={details.name}
          placeholder={details.placeholder}
        />
      </label>
      <Honeypot />
      <div className={`box ${styles.submitArea}`}>
        <PrivacyNote />
        <SubmitButton className={styles.submit}>{contactPage.submitLabel}</SubmitButton>
      </div>
    </form>
  );
}
