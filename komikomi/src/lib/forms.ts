/*
 * Form submission (ported from the original site's `sendAndMove`):
 *
 *  - one submission at a time per form;
 *  - submit buttons are disabled and marked aria-busy while sending;
 *  - every field is sent as [name, value, TYPE] (TYPE = input type in upper
 *    case, or TEXTAREA / SELECT); unchecked radios and checkboxes are left
 *    out, but each name still appears once, with an empty value;
 *  - on failure: logged, buttons restored, and the caller's notice (or else an
 *    alert) says what to do;
 *  - on success: a generate_lead event is reported (when analytics is on),
 *    the form is reset and the visitor goes to the thank-you page.
 *
 * Submissions go to the route handler src/app/api/forms/[form]/route.ts.
 */
import { track } from "./analytics";
import { BROCHURE_SESSION_KEY, MAX_VALUE_LENGTH_TEXT, type FormId } from "./form-schema";

export type FormEntry = [name: string, value: string, type: string];

export type FormPayload = { formName: string; data: FormEntry[] };

/** What the server answers when a form has arrived. */
export type FormReceipt = { ok: true; autoReply?: boolean };

export type FailureKind = "busy" | "invalid" | "tooLong" | "network" | "server";

function failureKind(status: number | null): FailureKind {
  if (status === null) return "network";
  if (status === 429) return "busy";
  if (status === 413) return "tooLong";
  return status === 400 ? "invalid" : "server";
}

function failureMessage(kind: FailureKind) {
  if (kind === "busy") {
    return "短時間に送信が続いたため、受け付けできませんでした。しばらく時間をおいてから、もう一度お試しください。";
  }
  if (kind === "invalid") {
    return "送信に失敗しました。入力内容をご確認のうえ、もう一度お試しください。";
  }
  if (kind === "tooLong") {
    return `送信に失敗しました。ご入力の文章が長すぎます。${MAX_VALUE_LENGTH_TEXT}以内に短くして、再度お試しください。`;
  }
  return "送信に失敗しました。通信環境をご確認のうえ、時間をおいてもう一度お試しください。";
}

class SubmitError extends Error {
  constructor(readonly status: number | null, message: string) {
    super(message);
  }
}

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
 * Sends the form, then calls `onSuccess` (the caller navigates) or
 * `onFailure`; without `onFailure`, an alert tells the visitor.
 * Call from the form's submit handler.
 */
export async function submitForm({
  event,
  formId,
  onSuccess,
  onFailure = (kind) => alert(failureMessage(kind)),
}: {
  event: { preventDefault(): void; currentTarget: HTMLFormElement; nativeEvent: Event };
  formId: FormId;
  onSuccess: (receipt: FormReceipt) => void;
  onFailure?: (kind: FailureKind) => void;
}) {
  event.preventDefault();
  const form = event.currentTarget;
  if (sending.has(form)) return;

  // Spaces alone do not fill in a required field (the server trims values too).
  for (const field of form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
    "input[type=text], input[type=email], input[type=tel], textarea",
  )) {
    const trimmed = field.value.trim();
    if (trimmed !== field.value) field.value = trimmed;
  }
  if (!form.reportValidity()) return;

  sending.add(form);

  const native = event.nativeEvent;
  const submitter =
    native instanceof SubmitEvent && native.submitter instanceof HTMLElement
      ? native.submitter
      : ([...form.querySelectorAll("button, input")].find(isSubmitControl) as HTMLElement | undefined) ?? null;
  const unlock = lockSubmitControls(form, submitter);

  let receipt: FormReceipt;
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
    if (!response.ok) throw new SubmitError(response.status, response.statusText || `HTTP ${response.status}`);
    receipt = (await response.json()) as FormReceipt;
  } catch (error) {
    console.error(error);
    unlock();
    sending.delete(form);
    onFailure(failureKind(error instanceof SubmitError ? error.status : null));
    return;
  } finally {
    unlock();
    sending.delete(form);
  }

  track("generate_lead", { form_id: formId });
  form.reset();
  onSuccess(receipt);
}

/**
 * Lets this tab's thank-you pages show the brochure PDF link (see
 * src/components/inner/DownloadGate.tsx). Call after a successful submission.
 */
export function grantBrochureAccess() {
  try {
    sessionStorage.setItem(BROCHURE_SESSION_KEY, "1");
  } catch {
    // Storage unavailable: the thank-you pages then show the link anyway.
  }
}
