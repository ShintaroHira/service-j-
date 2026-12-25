"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { setupFaqMarks, setupFaqReveal } from "@/lib/faq-motion";

type FaqMotionProps = { className: string; markClassName: string; children: ReactNode };

/**
 * The FAQ's sheet, with its scroll animations. With reduced motion nothing is
 * started, and turning it on during the visit stops both.
 */
export function FaqMotion({ className, markClassName, children }: FaqMotionProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sheet = ref.current;
    if (!sheet || !("IntersectionObserver" in window)) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let stop: (() => void) | undefined;

    const sync = () => {
      stop?.();
      stop = undefined;
      if (reduced.matches) return;
      const stopReveal = setupFaqReveal(sheet);
      const stopMarks = setupFaqMarks(sheet, markClassName);
      stop = () => {
        stopMarks();
        stopReveal();
      };
    };

    sync();
    reduced.addEventListener("change", sync);
    return () => {
      reduced.removeEventListener("change", sync);
      stop?.();
    };
  }, [markClassName]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
