/**
 * Modal dialog controller, ported from the original site's runtime so the
 * menu opens and closes the same way:
 *
 *  - opening: the container starts at opacity 0 and the dialog's transition
 *    offset (`data-modal-transition`, e.g. translateY(-100px)), the backdrop
 *    at opacity 0; `showModal()`, focus moves to the dialog itself, and on
 *    the next frame `modal-ready` lets both fade/slide in over 400ms;
 *  - closing: `modal-closing` runs the reverse; the dialog is closed when the
 *    container's opacity transition ends (or after 500ms), its content is
 *    reset (inline styles, scroll positions) and focus returns to the
 *    element that opened it, without scrolling;
 *  - it closes on Escape, on a click beside the panel (which lands on the
 *    <dialog> itself), and on a click on any link inside it whose href does
 *    not start with "#" (the link still navigates).
 */

type Transition = { transform: string };

const READY = "modal-ready";
const CLOSING = "modal-closing";
const FALLBACK_MS = 500;

const openers = new WeakMap<HTMLDialogElement, HTMLElement>();

function readTransition(dialog: HTMLDialogElement): Transition | null {
  const raw = dialog.dataset.modalTransition;
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as { transform?: unknown };
    return { transform: typeof parsed.transform === "string" ? parsed.transform : "none" };
  } catch {
    return null;
  }
}

function parts(dialog: HTMLDialogElement) {
  return {
    container: dialog.querySelector<HTMLElement>(":scope > .modal-container"),
    backdrop: dialog.querySelector<HTMLElement>(":scope > .modal-backdrop"),
  };
}

/** Runs `done` once the container's opacity transition ends, or after 500ms. */
function afterTransition(dialog: HTMLDialogElement, container: HTMLElement | null, done: () => void) {
  let finished = false;
  let timer: ReturnType<typeof setTimeout> | null = null;
  const finish = () => {
    if (finished) return;
    finished = true;
    dialog.removeEventListener("transitionend", handleEnd);
    if (timer !== null) clearTimeout(timer);
    done();
  };
  const handleEnd = (event: TransitionEvent) => {
    if (event.target === container && event.propertyName === "opacity") finish();
  };
  if (!container) {
    finish();
    return;
  }
  dialog.addEventListener("transitionend", handleEnd);
  timer = setTimeout(finish, FALLBACK_MS);
}

export function openModal(dialog: HTMLDialogElement) {
  if (dialog.open && !dialog.classList.contains(CLOSING)) return;

  const active = document.activeElement;
  if (active instanceof HTMLElement) openers.set(dialog, active);

  const transition = readTransition(dialog);
  const { container, backdrop } = parts(dialog);
  dialog.classList.remove(READY, CLOSING);

  if (transition) {
    dialog.style.display = "flex";
    dialog.style.visibility = "hidden";
    if (container) {
      container.style.opacity = "0";
      container.style.transform = transition.transform;
    }
    if (backdrop) backdrop.style.opacity = "0";
    void dialog.offsetHeight;
    if (!dialog.open) dialog.showModal();
    dialog.style.display = "";
    dialog.style.visibility = "";
  } else if (!dialog.open) {
    dialog.showModal();
  }

  // Focus the dialog itself rather than its first control.
  dialog.setAttribute("tabindex", "-1");
  dialog.focus();
  dialog.removeAttribute("tabindex");

  if (!transition) return;

  requestAnimationFrame(() => {
    dialog.classList.add(READY);
    if (container) {
      container.style.opacity = "1";
      container.style.transform = "none";
    }
    if (backdrop) backdrop.style.opacity = "1";
  });
  afterTransition(dialog, container, () => {
    if (container) {
      container.style.opacity = "";
      container.style.transform = "";
    }
    if (backdrop) backdrop.style.opacity = "";
  });
}

/**
 * Once closed, the original swaps the dialog's content for a fresh copy of
 * its markup: the inline animation styles go, and so does any scroll position
 * inside the panel. This does the same to the elements React keeps.
 */
function resetContent(dialog: HTMLDialogElement) {
  const { container, backdrop } = parts(dialog);
  for (const element of [container, backdrop]) {
    element?.style.removeProperty("opacity");
    element?.style.removeProperty("transform");
  }
  for (const element of dialog.querySelectorAll<HTMLElement>("*")) {
    if (element.scrollTop !== 0) element.scrollTop = 0;
    if (element.scrollLeft !== 0) element.scrollLeft = 0;
  }
}

export function closeModal(dialog: HTMLDialogElement) {
  const transition = readTransition(dialog);
  const finish = () => {
    dialog.classList.remove(READY, CLOSING);
    resetContent(dialog);
    const opener = openers.get(dialog);
    if (opener && document.contains(opener)) opener.focus({ preventScroll: true });
    openers.delete(dialog);
  };

  if (!transition) {
    dialog.close();
    finish();
    return;
  }

  const { container, backdrop } = parts(dialog);
  dialog.classList.add(CLOSING);
  dialog.classList.remove(READY);
  if (container) {
    container.style.opacity = "0";
    container.style.transform = transition.transform;
  }
  if (backdrop) backdrop.style.opacity = "0";
  afterTransition(dialog, container, () => {
    if (dialog.open) dialog.close();
    finish();
  });
}

/** Wires the closing gestures. Returns a cleanup function. */
export function setupModal(dialog: HTMLDialogElement) {
  const isClosing = () => dialog.classList.contains(CLOSING);

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Escape" || event.isComposing) return;
    if (!dialog.open || isClosing()) return;
    event.preventDefault();
    closeModal(dialog);
  };

  const handleCancel = (event: Event) => {
    event.preventDefault();
    if (!isClosing()) closeModal(dialog);
  };

  const handleBesideClick = (event: MouseEvent) => {
    if (event.target !== dialog) return;
    event.preventDefault();
    closeModal(dialog);
  };

  const handleLinkClick = (event: MouseEvent) => {
    const target = event.target;
    const element = target instanceof Element ? target : target instanceof Node ? target.parentElement : null;
    const link = element?.closest("a[href]");
    if (!(link instanceof HTMLAnchorElement) || link.closest("dialog") !== dialog) return;
    const href = link.getAttribute("href") ?? "";
    if (href === "" || href.startsWith("#")) return;
    closeModal(dialog);
  };

  document.addEventListener("keydown", handleKeyDown, { capture: true });
  dialog.addEventListener("cancel", handleCancel);
  dialog.addEventListener("click", handleBesideClick);
  dialog.addEventListener("click", handleLinkClick);

  return () => {
    document.removeEventListener("keydown", handleKeyDown, { capture: true });
    dialog.removeEventListener("cancel", handleCancel);
    dialog.removeEventListener("click", handleBesideClick);
    dialog.removeEventListener("click", handleLinkClick);
  };
}
