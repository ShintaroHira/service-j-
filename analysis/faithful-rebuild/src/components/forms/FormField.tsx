import type { ReactNode } from "react";
import styles from "./Form.module.css";

/** Field label with the 必須 (required) badge. */
export function FieldHead({ label, trailingBreak }: { label: string; trailingBreak: boolean }) {
  return (
    <div className={`box ${styles.head}`}>
      <p className={`text t-body-bold ${styles.label}`}>
        {label}
        {trailingBreak && <br />}
      </p>
      <p className={`text t-body-bold ${styles.badge}`}>必須</p>
    </div>
  );
}

type TextFieldProps = {
  label: string;
  name: string;
  placeholder: string;
  type: "text" | "email";
  trailingBreak: boolean;
  /** Extra class for the input (the original styles some inputs individually). */
  inputClassName?: string;
};

export function TextField({ label, name, placeholder, type, trailingBreak, inputClassName = "" }: TextFieldProps) {
  return (
    <label className={`box ${styles.field}`}>
      <FieldHead label={label} trailingBreak={trailingBreak} />
      <input
        className={`input ${styles.input} ${inputClassName}`}
        name={name}
        placeholder={placeholder}
        required
        type={type}
      />
    </label>
  );
}

export function SubmitButton({ children }: { children: ReactNode }) {
  return (
    <button type="submit" className={`box ${styles.submit}`}>
      <p className={`text t-subheading ${styles.submitLabel}`}>{children}</p>
    </button>
  );
}
