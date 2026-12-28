import type { ReactNode } from "react";
import type { SupportSceneName } from "@/content/home";

/** The services' line icons, on a 24-unit grid. The shape with `soft` has a light ground (--icon-ground). */
const soft = { fill: "var(--icon-ground)" };

const ICONS: Record<SupportSceneName, ReactNode> = {
  // A browser window, and the same page on a phone.
  website: (
    <>
      <path d="M12.6 18.6H5A2.2 2.2 0 0 1 2.8 16.4V6.2A2.2 2.2 0 0 1 5 4H18A2.2 2.2 0 0 1 20.2 6.2V7.6" />
      <path d="M2.8 8H13M5.6 6H5.7M7.9 6H8" />
      <rect x="14.6" y="10.4" width="6.8" height="10.4" rx="1.7" {...soft} />
    </>
  ),
  // A pencil.
  update: (
    <>
      <path d="M4.2 19.8L5.2 15.4L15.7 4.9A2.1 2.1 0 0 1 18.7 4.9L19.1 5.3A2.1 2.1 0 0 1 19.1 8.3L8.6 18.8Z" {...soft} />
      <path d="M13.6 7L17 10.4M13.4 20H20" />
    </>
  ),
  // A sheet with a picture and lines.
  posting: (
    <>
      <rect x="4.4" y="3.2" width="15.2" height="17.6" rx="2.3" />
      <rect x="7.6" y="6.6" width="8.8" height="5" rx="1" {...soft} />
      <path d="M7.6 14.6H16.4M7.6 17.4H12.8" />
    </>
  ),
  server: (
    <>
      <rect x="3.2" y="4" width="17.6" height="7" rx="2" {...soft} />
      <rect x="3.2" y="13" width="17.6" height="7" rx="2" />
      <path d="M6.9 7.5H7M6.9 16.5H7M10.6 7.5H16.8M10.6 16.5H16.8" />
    </>
  ),
  security: (
    <>
      <path d="M12 2.8L19.6 5.6V11.4C19.6 15.9 16.8 19.3 12 21.2C7.2 19.3 4.4 15.9 4.4 11.4V5.6Z" {...soft} />
      <path d="M8.6 11.9L11.1 14.4L15.6 9.6" />
    </>
  ),
  // Two speech bubbles.
  chat: (
    <>
      <path d="M8.2 7.2V5.6A2.2 2.2 0 0 1 10.4 3.4H19A2.2 2.2 0 0 1 21.2 5.6V10.8A2.2 2.2 0 0 1 19 13" />
      <path d="M5 7.2H14A2.2 2.2 0 0 1 16.2 9.4V15A2.2 2.2 0 0 1 14 17.2H9.4L5.8 20.4V17.2H5A2.2 2.2 0 0 1 2.8 15V9.4A2.2 2.2 0 0 1 5 7.2Z" {...soft} />
      <path d="M6.6 12.2H6.7M9.45 12.2H9.55M12.3 12.2H12.4" />
    </>
  ),
};

export function SupportIcon({ name, className }: { name: SupportSceneName; className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {ICONS[name]}
    </svg>
  );
}
