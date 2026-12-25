"use client";

import { createElement, useCallback, type HTMLAttributes, type ReactNode } from "react";
import { observeAppear } from "@/lib/appear";

type AppearProps = HTMLAttributes<HTMLElement> & {
  as?: "div" | "ul" | "li";
  children: ReactNode;
};

/**
 * A block whose parts animate in when it scrolls into view: the parts carry
 * the `m-…` classes of src/app/motion.css (the block itself may, too).
 */
export function Appear({ as = "div", className = "", children, ...rest }: AppearProps) {
  // Callback ref with cleanup (React 19): observe while mounted.
  const observe = useCallback((node: HTMLElement | null) => {
    if (!node) return;
    return observeAppear(node);
  }, []);

  return createElement(as, { ...rest, ref: observe, className: `${className} appear` }, children);
}
