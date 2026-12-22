"use client";

import { useCallback, type HTMLAttributes, type ReactNode } from "react";
import { observeAppear } from "@/lib/appear";

type AppearProps = HTMLAttributes<HTMLElement> & {
  as?: "div" | "ul";
  className: string;
  children: ReactNode;
};

/**
 * Renders an element that animates in when it scrolls into view.
 * Its start state is styled by the component through `.x:global(.appear)`.
 */
export function Appear({ as = "div", className, children, ...rest }: AppearProps) {
  // Callback ref with cleanup (React 19): observe while mounted.
  const observe = useCallback((node: HTMLElement | null) => {
    if (!node) return;
    return observeAppear(node);
  }, []);

  const props = { ...rest, className: `${className} appear` };
  return as === "ul" ? (
    <ul ref={observe} {...props}>
      {children}
    </ul>
  ) : (
    <div ref={observe} {...props}>
      {children}
    </div>
  );
}
