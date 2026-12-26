import type { ReactNode } from "react";
import type { FieldChoice } from "./WorksFilter";

/*
 * The fields' line icons on a 32-unit grid. The shape with `soft` has a light
 * ground (--icon-ground).
 */
const soft = { fill: "var(--icon-ground)" };

const GLYPHS: Record<FieldChoice, ReactNode> = {
  all: (
    <>
      <rect x="4.5" y="4.5" width="9.6" height="9.6" rx="2.6" {...soft} />
      <rect x="17.9" y="4.5" width="9.6" height="9.6" rx="2.6" />
      <rect x="4.5" y="17.9" width="9.6" height="9.6" rx="2.6" />
      <rect x="17.9" y="17.9" width="9.6" height="9.6" rx="2.6" {...soft} />
    </>
  ),
  // A bowl with steam.
  food: (
    <>
      <path d="M4 15.5H28C28 21 24.6 25.2 19.8 26.5H12.2C7.4 25.2 4 21 4 15.5Z" {...soft} />
      <path d="M11.6 11.4C10.4 9.6 12.8 8.4 11.6 6.4M16.2 11.4C15 9.2 17.4 7.6 16.2 5.2M20.8 11.4C19.6 9.6 22 8.4 20.8 6.4" />
    </>
  ),
  // A pump bottle with a sparkle.
  beauty: (
    <>
      <rect x="5" y="13.4" width="14.6" height="14.2" rx="3.2" {...soft} />
      <path d="M12.3 13.4V5.4M15.4 9.6H9.2M16.6 5.4H8.6A2.6 2.6 0 0 0 6 8" />
      <path d="M25 5.4C25.5 8.6 26.4 9.5 29.6 10C26.4 10.5 25.5 11.4 25 14.6C24.5 11.4 23.6 10.5 20.4 10C23.6 9.5 24.5 8.6 25 5.4Z" />
    </>
  ),
  medical: (
    <>
      <path d="M16 27.2C8.6 21.8 4 17.6 4 12.2C4 8.4 6.9 5.6 10.4 5.6C12.7 5.6 14.8 6.8 16 8.8C17.2 6.8 19.3 5.6 21.6 5.6C25.1 5.6 28 8.4 28 12.2C28 17.6 23.4 21.8 16 27.2Z" {...soft} />
      <path d="M16 12V19M12.5 15.5H19.5" />
    </>
  ),
  housing: (
    <>
      <path d="M7 13.4V24.6A2 2 0 0 0 9 26.6H23A2 2 0 0 0 25 24.6V13.4L16 5.8Z" {...soft} />
      <path d="M3.8 16L16 5.8L28.2 16M13 26.6V19.4H19V26.6" />
    </>
  ),
  // A factory.
  making: (
    <>
      <path d="M4.5 26.5V14.2L11.5 18.6V14.2L18.5 18.6V6H23.8L25.4 18.2H27.5V26.5Z" {...soft} />
      <path d="M9.6 22.6H10.4M15.6 22.6H16.4M21.6 22.6H22.4" />
    </>
  ),
  goods: (
    <>
      <path d="M7.4 11H24.6L26.2 25.2A1.6 1.6 0 0 1 24.6 27H7.4A1.6 1.6 0 0 1 5.8 25.2Z" {...soft} />
      <path d="M11.4 15V9.4A4.6 4.6 0 0 1 20.6 9.4V15" />
    </>
  ),
  it: (
    <>
      <rect x="6" y="6" width="20" height="14.6" rx="2.2" {...soft} />
      <path d="M3.4 25.4H28.6M13.6 10.4L10.8 13.3L13.6 16.2M18.4 10.4L21.2 13.3L18.4 16.2" />
    </>
  ),
  finance: (
    <>
      <circle cx="16" cy="16" r="11.6" {...soft} />
      <path d="M11.8 9.8L16 15.4L20.2 9.8M16 15.4V22.6M12 16H20M12 19.4H20" />
    </>
  ),
  business: (
    <>
      <circle cx="12.4" cy="10.4" r="4.6" />
      <path d="M3.8 26.4C3.8 21.4 7.4 18.2 12.4 18.2S21 21.4 21 26.4Z" {...soft} />
      <path d="M20.6 6.2A4.6 4.6 0 0 1 20.6 14.6M23.4 18.9C26.4 20.1 28.2 22.8 28.2 26.4" />
    </>
  ),
  // An open book.
  education: (
    <>
      <path d="M16 9.2C13.2 7.2 9.4 6.2 4.4 6.4V23.6C9.4 23.4 13.2 24.4 16 26.4C18.8 24.4 22.6 23.4 27.6 23.6V6.4C22.6 6.2 18.8 7.2 16 9.2Z" {...soft} />
      <path d="M16 9.2V26.4" />
    </>
  ),
  // A ticket.
  leisure: (
    <>
      <path d="M4 10.4A1.8 1.8 0 0 1 5.8 8.6H26.2A1.8 1.8 0 0 1 28 10.4V13A3 3 0 0 0 28 19V21.6A1.8 1.8 0 0 1 26.2 23.4H5.8A1.8 1.8 0 0 1 4 21.6V19A3 3 0 0 0 4 13Z" {...soft} />
      <path d="M19.6 12.4V13M19.6 15.7V16.3M19.6 19V19.6" />
    </>
  ),
  // A flower.
  ceremony: (
    <>
      {[0, 72, 144, 216, 288].map((angle) => (
        <path key={angle} d="M16 13C10.4 11.6 10.6 3.6 16 3.6S21.6 11.6 16 13Z" transform={`rotate(${angle} 16 16.6)`} {...soft} />
      ))}
      <circle cx="16" cy="16.6" r="2.4" fill="currentColor" stroke="none" />
    </>
  ),
};

export function WorkFieldIcon({ id, className }: { id: FieldChoice; className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {GLYPHS[id]}
    </svg>
  );
}
