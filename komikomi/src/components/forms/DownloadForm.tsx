"use client";

import { useRouter } from "next/navigation";
import { SubmitButton } from "@/components/ui/Button";
import { downloadPage, personFields } from "@/content/pages";
import { grantBrochureAccess, submitForm } from "@/lib/forms";
import { Honeypot, TextField } from "./FormField";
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
        submitForm({
          event,
          formId: "download",
          onSuccess: () => {
            grantBrochureAccess();
            router.push(downloadPage.successPath);
          },
        })
      }
    >
      {personFields.map((spec) => (
        <TextField key={spec.name} spec={spec} />
      ))}
      <label className={`box ${downloadStyles.consent}`}>
        <input
          className={`input ${downloadStyles.checkbox}`}
          name={consent.name}
          value="同意する"
          required
          type="checkbox"
        />
        <span className={`rich-text t-body ${downloadStyles.consentText}`}>
          <a href={consent.linkHref} target="_blank" rel="noopener" className={downloadStyles.consentLink}>
            {consent.linkLabel}
          </a>
          {consent.after}
        </span>
      </label>
      <Honeypot />
      <SubmitButton className={styles.submit}>{downloadPage.submitLabel}</SubmitButton>
    </form>
  );
}
