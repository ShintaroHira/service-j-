import { useId } from "react";

/** Pale blue ribbons sweeping out of the upper right corner; rotate or mirror them for another corner. */
export function Ribbons({ className }: { className: string }) {
  const id = useId();
  return (
    <svg className={className} viewBox="0 0 640 320" aria-hidden="true" focusable="false">
      <linearGradient id={`${id}a`} x1="0" y1="0" x2="1" y2="0.35">
        <stop offset="0" stopColor="#e6f5fe" stopOpacity="0" />
        <stop offset="1" stopColor="#c3e6fc" />
      </linearGradient>
      <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="0.5">
        <stop offset="0" stopColor="#d6eefd" stopOpacity="0.2" />
        <stop offset="1" stopColor="#9ed6fa" stopOpacity="0.85" />
      </linearGradient>
      <path fill={`url(#${id}a)`} d="M0 0C190 26 330 74 440 150C530 212 592 262 640 320V0Z" />
      <path fill={`url(#${id}b)`} d="M250 0C370 26 470 70 545 128C590 163 620 194 640 222V120C590 72 520 28 430 0Z" />
    </svg>
  );
}
