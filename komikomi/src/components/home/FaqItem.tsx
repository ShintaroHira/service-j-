"use client";

import { useEffect, useId, useRef } from "react";
import { setupToggle } from "@/lib/toggle";
import { Rich } from "@/components/ui/Rich";
import styles from "./Faq.module.css";

/** One question: a button that expands the answer below it. Starts closed. */
export function FaqItem({ question, answer }: { question: string; answer: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const contentId = useId();

  useEffect(() => {
    const root = rootRef.current;
    const trigger = triggerRef.current;
    const content = contentRef.current;
    if (!root || !trigger || !content) return;
    return setupToggle(root, trigger, content);
  }, []);

  return (
    <div ref={rootRef} className={`box toggle ${styles.toggle}`}>
      <button
        ref={triggerRef}
        type="button"
        className={`box ${styles.trigger}`}
        aria-expanded="false"
        aria-controls={contentId}
      >
        <div className={`box ${styles.questionRow}`}>
          <div className={`box ${styles.badge}`}>
            <span className={`icon fa-solid fa-question ${styles.badgeIcon}`} />
          </div>
          <p className={`text t-body-bold ${styles.question}`}>{question}</p>
        </div>
        <span className={`icon material-icons ${styles.arrow}`} aria-hidden="true">
          arrow_drop_up
        </span>
      </button>
      <div
        ref={contentRef}
        id={contentId}
        className={`box ${styles.content}`}
        aria-hidden="true"
        inert
      >
        <div className={`box ${styles.answerBox}`}>
          <p className={`rich-text t-body ${styles.answer}`}>
            <Rich text={answer} />
          </p>
        </div>
      </div>
    </div>
  );
}
