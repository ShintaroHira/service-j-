"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Phrases } from "@/components/ui/Phrases";
import { dismissNotice, readNotice, subscribeNotice, type Notice } from "@/lib/notice";
import styles from "./NoticeArea.module.css";

const ICONS = {
  success: <path d="M5.4 12.6L10 17L18.6 7.8" pathLength="1" />,
  error: <path d="M12 6V13.2M12 17.4V17.5" />,
};

function Card({ notice }: { notice: Notice }) {
  const { tone, title, body, duration, leaving } = notice;
  /** While the pointer or the focus is on it, it waits. */
  const [held, setHeld] = useState(false);

  useEffect(() => {
    if (duration === undefined || held || leaving) return;
    const timer = setTimeout(() => dismissNotice(), duration);
    return () => clearTimeout(timer);
  }, [duration, held, leaving]);

  return (
    <div
      className={`${styles.card} ${styles[tone]} ${leaving ? styles.leaving : ""}`}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      <span className={styles.disc} aria-hidden="true">
        <svg className={tone === "success" ? "m-draw" : undefined} viewBox="0 0 24 24" focusable="false">
          {ICONS[tone]}
        </svg>
      </span>
      <div className={styles.words}>
        <p className={styles.title}>
          <Phrases text={title} />
        </p>
        {body && (
          <p className={styles.body}>
            <Phrases text={body} />
          </p>
        )}
      </div>
      <button type="button" className={styles.close} onClick={() => dismissNotice()} aria-label="通知を閉じる">
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M7 7L17 17M17 7L7 17" />
        </svg>
      </button>
    </div>
  );
}

/**
 * The place of the notices (src/lib/notice.ts), under the header at the right.
 * Both regions are always there, empty: screen readers announce what is put
 * into a region they already know. An error interrupts, a success waits.
 */
export function NoticeArea() {
  const notice = useSyncExternalStore(subscribeNotice, readNotice, () => null);
  const card = notice && <Card key={notice.id} notice={notice} />;
  return (
    <div className={styles.area}>
      <div role="status">{notice?.tone === "success" && card}</div>
      <div role="alert">{notice?.tone === "error" && card}</div>
    </div>
  );
}
