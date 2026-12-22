"use client";

import { useRouter } from "next/navigation";
import { companyFields, contactPage } from "@/content/pages";
import { submitForm } from "@/lib/forms";
import { FieldHead, SubmitButton, TextField } from "./FormField";
import styles from "./Form.module.css";
import contactStyles from "./ContactForm.module.css";

export function ContactForm() {
  const router = useRouter();
  const { topic, details } = contactPage;

  return (
    <form
      className={`box ${contactStyles.form}`}
      name={contactPage.formName}
      method="post"
      onSubmit={(event) =>
        submitForm({ event, formId: "contact", onSuccess: () => router.push(contactPage.successPath) })
      }
    >
      {companyFields.map((field, index) => (
        <TextField key={field.name} {...field} inputClassName={index === 0 ? styles.inputFirst : ""} />
      ))}
      {/* The original marks this group 必須 but does not make it required. */}
      <div className={`box ${contactStyles.choiceField}`}>
        <FieldHead label={topic.label} trailingBreak />
        <div className={`box ${contactStyles.choices}`}>
          {topic.options.map((option) => (
            <label key={option} className={`box ${contactStyles.choice}`}>
              <input className={`input ${contactStyles.radio}`} name={topic.name} value={option} type="radio" />
              <span className={`text t-body ${contactStyles.choiceLabel}`}>{option}</span>
            </label>
          ))}
        </div>
      </div>
      <label className={`box ${styles.field}`}>
        <FieldHead label={details.label} trailingBreak />
        <textarea
          className={`input ${styles.input} ${styles.textarea}`}
          name={details.name}
          placeholder={details.placeholder}
          required
        />
      </label>
      <SubmitButton>{contactPage.submitLabel}</SubmitButton>
    </form>
  );
}
