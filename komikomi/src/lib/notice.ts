/*
 * The notice at the window's upper right corner: what became of a form. One
 * at a time; a new one takes the place of the last. It lives outside React's
 * tree, so that it stays while the visitor goes on to the thank-you page.
 * Shown by src/components/layout/NoticeArea.tsx.
 */
export type NoticeTone = "success" | "error";

export type NoticeContent = {
  tone: NoticeTone;
  title: string;
  body?: string;
  /** Goes by itself after this time (ms); without it, stays until it is closed. */
  duration?: number;
};

export type Notice = NoticeContent & { id: number; leaving: boolean };

/** As long as the move out in NoticeArea.module.css. */
const LEAVE_MS = 280;

let current: Notice | null = null;
let count = 0;
const listeners = new Set<() => void>();

function set(next: Notice | null) {
  current = next;
  for (const listener of listeners) listener();
}

export function subscribeNotice(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const readNotice = () => current;

export function showNotice(content: NoticeContent) {
  set({ ...content, id: ++count, leaving: false });
}

/** Lets the notice go; with `tone`, only one of that kind. */
export function dismissNotice(tone?: NoticeTone) {
  if (!current || current.leaving || (tone && current.tone !== tone)) return;
  const { id } = current;
  set({ ...current, leaving: true });
  setTimeout(() => {
    if (current?.id === id) set(null);
  }, LEAVE_MS);
}
