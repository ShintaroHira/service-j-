/*
 * Form submission, ported from the original site's `sendAndMove`:
 *
 *  - one submission at a time per form;
 *  - submit buttons are disabled and marked aria-busy while sending;
 *  - every field is sent as [name, value, TYPE] (TYPE = input type in upper
 *    case, or TEXTAREA / SELECT); unchecked radios and checkboxes are left
 *    out, but each name still appears once, with an empty value;
 *  - on failure: logged, buttons restored, alert("送信に失敗しました");
 *  - on success: the form is reset and the visitor goes to the thank-you page.
 *
 * The original posted to its site builder's API; this rebuild posts to its own
 * route handler (src/app/api/forms/[form]/route.ts).
 */

export type FormEntry = [name: string, value: string, type: string];

export type FormPayload = { formName: string; data: FormEntry[] };

export const FORM_IDS = ["contact", "download"] as const;
export type FormId = (typeof FORM_IDS)[number];

type Field = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

function fieldType(field: Field): string {
  if (field instanceof HTMLTextAreaElement || field instanceof HTMLSelectElement) return field.tagName;
  return field.type.toUpperCase();
}

export function serializeForm(form: HTMLFormElement): FormEntry[] {
  const fields = [...form.querySelectorAll<Field>("input, textarea, select")];
  const perField = fields.map((field): FormEntry[] => {
    const type = fieldType(field);
    if (field instanceof HTMLInputElement && (field.type === "radio" || field.type === "checkbox")) {
      return field.checked ? [[field.name, field.value, type]] : [];
    }
    return [[field.name, field.value, type]];
  });

  const named = new Set(perField.flat().map(([name]) => name));
  return fields.flatMap((field, index) => {
    const entries = perField[index] ?? [];
    if (entries.length > 0) return entries;
    if (named.has(field.name)) return [];
    named.add(field.name);
    return [[field.name, "", fieldType(field)] satisfies FormEntry];
  });
}

const sending = new WeakSet<HTMLFormElement>();

function isSubmitControl(element: Element) {
  if (element instanceof HTMLButtonElement) return element.type === "submit";
  if (element instanceof HTMLInputElement) return element.type === "submit" || element.type === "image";
  return false;
}

/** Disables the submit controls; returns a function that restores them. */
function lockSubmitControls(form: HTMLFormElement, submitter: HTMLElement | null) {
  const controls = [...form.querySelectorAll<HTMLButtonElement | HTMLInputElement>("button, input")].filter(
    isSubmitControl,
  );
  const focused = submitter !== null && document.activeElement === submitter;
  const saved = controls.map((control) => ({
    control,
    wasDisabled: control.disabled,
    ariaBusy: control.getAttribute("aria-busy"),
  }));
  for (const control of controls) {
    control.disabled = true;
    control.setAttribute("aria-busy", "true");
  }
  let restored = false;
  return () => {
    if (restored) return;
    restored = true;
    for (const { control, wasDisabled, ariaBusy } of saved) {
      control.disabled = wasDisabled;
      if (ariaBusy === null) control.removeAttribute("aria-busy");
      else control.setAttribute("aria-busy", ariaBusy);
    }
    const nothingFocused = document.activeElement === null || document.activeElement === document.body;
    if (focused && submitter && nothingFocused) submitter.focus();
  };
}

/**
 * Sends the form, then calls `onSuccess` (the caller navigates).
 * Call from the form's submit handler.
 */
export async function submitForm({
  event,
  formId,
  onSuccess,
}: {
  event: { preventDefault(): void; currentTarget: HTMLFormElement; nativeEvent: Event };
  formId: FormId;
  onSuccess: () => void;
}) {
  event.preventDefault();
  const form = event.currentTarget;
  if (sending.has(form)) return;
  sending.add(form);

  const native = event.nativeEvent;
  const submitter =
    native instanceof SubmitEvent && native.submitter instanceof HTMLElement
      ? native.submitter
      : ([...form.querySelectorAll("button, input")].find(isSubmitControl) as HTMLElement | undefined) ?? null;
  const unlock = lockSubmitControls(form, submitter);

  try {
    const payload: FormPayload = {
      formName: (form.getAttribute("name") ?? "").normalize("NFC"),
      data: serializeForm(form),
    };
    const response = await fetch(`/api/forms/${formId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error(response.statusText || `HTTP ${response.status}`);
  } catch (error) {
    console.error(error);
    unlock();
    sending.delete(form);
    alert("送信に失敗しました");
    return;
  } finally {
    unlock();
    sending.delete(form);
  }

  form.reset();
  onSuccess();
}
