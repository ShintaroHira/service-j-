"use client";

import { useRouter } from "next/navigation";
import { companyFields, downloadPage } from "@/content/pages";
import { submitForm } from "@/lib/forms";
import { SubmitButton, TextField } from "./FormField";
import styles from "./Form.module.css";
import downloadStyles from "./DownloadForm.module.css";

export function DownloadForm() {
  const router = useRouter();
  const { consent } = downloadPage;

  return (
    <form
      className={`box ${downloadStyles.form}`}
      name={downloadPage.formName}
      method="post"
      onSubmit={(event) =>
        submitForm({ event, formId: "download", onSuccess: () => router.push(downloadPage.successPath) })
      }
    >
      {companyFields.map((field, index) => (
        <TextField
          key={field.name}
          {...field}
          // On this form the original sets Noto Sans JP on every field but the first.
          inputClassName={index === 0 ? styles.inputFirst : downloadStyles.inputNoto}
        />
      ))}
      <label className={`box ${downloadStyles.consent}`}>
        <input className={`input ${downloadStyles.checkbox}`} name={consent.name} required type="checkbox" />
        <div className={`box ${downloadStyles.consentText}`}>
          <a href={consent.linkHref} className={`text t-body ${downloadStyles.consentLink}`}>
            {consent.linkLabel}
          </a>
          <span className={`text t-body ${downloadStyles.consentAfter}`}>{consent.after}</span>
        </div>
      </label>
      <SubmitButton>{downloadPage.submitLabel}</SubmitButton>
    </form>
  );
}
