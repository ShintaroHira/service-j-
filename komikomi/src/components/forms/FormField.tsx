import type { ReactNode } from "react";
import { privacyNote, type TextFieldSpec } from "@/content/pages";
import { HONEYPOT_FIELD } from "@/lib/form-schema";
import styles from "./Form.module.css";

/** Field label with its 必須 (required) or 任意 (optional) badge. */
export function FieldHead({ label, required, id }: { label: string; required: boolean; id?: string }) {
  return (
    <span className={`box ${styles.head}`}>
      <span id={id} className={`text t-body-bold ${styles.label}`}>
        {label}
      </span>
      <span className={`text t-body-bold ${required ? styles.badge : styles.badgeOptional}`}>
        {required ? "必須" : "任意"}
      </span>
    </span>
  );
}

export function TextField({ spec }: { spec: TextFieldSpec }) {
  return (
    <label className={`box ${styles.field}`}>
      <FieldHead label={spec.label} required={spec.required} />
      <input
        className={`input ${styles.input}`}
        name={spec.name}
        placeholder={spec.placeholder}
        type={spec.type}
        autoComplete={spec.autoComplete}
        inputMode={spec.inputMode}
        required={spec.required}
      />
    </label>
  );
}

/** Hidden from people (and screen readers); bots that fill it in are ignored. */
export function Honeypot() {
  return (
    <div className={styles.honeypot} aria-hidden="true">
      <label>
        この欄は空欄のままにしてください
        <input type="text" name={HONEYPOT_FIELD} tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </div>
  );
}

/** States how the details will be used, with a link to the privacy policy. */
export function PrivacyNote() {
  return (
    <p className={styles.privacyNote}>
      {privacyNote.before}
      {/* A new tab, so that what has been typed in is not lost. */}
      <a href={privacyNote.href} target="_blank" rel="noopener" className={styles.privacyLink}>
        {privacyNote.link}
      </a>
      {privacyNote.after}
    </p>
  );
}

export function SubmitButton({ children }: { children: ReactNode }) {
  return (
    <button type="submit" className={`box ${styles.submit}`}>
      <span className={`text t-subheading ${styles.submitLabel}`}>{children}</span>
    </button>
  );
}
