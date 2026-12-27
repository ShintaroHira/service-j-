"use client";

import { useEffect, useId } from "react";
import { useRouter } from "next/navigation";
import { SubmitButton } from "@/components/ui/Button";
import { contactPage, personFields } from "@/content/pages";
import { grantBrochureAccess, submitForm } from "@/lib/forms";
import { dismissNotice, showNotice } from "@/lib/notice";
import { FieldHead, Honeypot, PrivacyNote, TextField } from "./FormField";
import styles from "./Form.module.css";
import contactStyles from "./ContactForm.module.css";

const { sent, failed } = contactPage.notices;

/** A failure stays until it is closed or the form is sent again; a slip in the form is soon put right. */
function showFailure(reason: keyof typeof failed.reasons, duration?: number) {
  showNotice({ tone: "error", title: failed.title, body: failed.reasons[reason], duration });
}

export function ContactForm() {
  const router = useRouter();
  const topicLabelId = useId();
  const { topic, details } = contactPage;

  // On another page, a failure to send this form means nothing any more.
  useEffect(() => () => dismissNotice("error"), []);

  return (
    <form
      className={`box ${contactStyles.form}`}
      name={contactPage.formName}
      method="post"
      // The browser points to the first field that is not right; the notice says, once, why nothing was sent.
      onInvalidCapture={(event) => {
        if (event.target === event.currentTarget.querySelector(":invalid")) showFailure("incomplete", 6000);
      }}
      onSubmit={(event) => {
        dismissNotice("error");
        submitForm({
          event,
          formId: "contact",
          onSuccess: ({ autoReply }) => {
            showNotice({ tone: "success", title: sent.title, body: autoReply ? sent.autoReply : undefined, duration: 3000 });
            // The thank-you page offers the brochure without a second form.
            grantBrochureAccess();
            router.push(contactPage.successPath);
          },
          onFailure: (kind) => showFailure(kind),
        });
      }}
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
