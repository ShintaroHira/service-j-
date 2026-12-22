/*
 * Optional Google Analytics 4. Set NEXT_PUBLIC_GA_ID (e.g. G-XXXXXXXXXX) at
 * build time to turn it on; without it nothing is loaded or sent.
 *
 * Events sent:
 *  - cta_click      a link or button marked with data-cta="…" was clicked
 *  - generate_lead  a form was sent successfully (form_id: contact | download)
 * Mark generate_lead as a key event in GA4 to count enquiries and requests.
 */

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

const id = process.env.NEXT_PUBLIC_GA_ID ?? "";

/** The measurement ID, if it is set and well-formed. */
export const GA_ID = /^G-[A-Z0-9]{4,20}$/.test(id) ? id : undefined;

export function track(event: string, params: Record<string, string | number> = {}) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  window.gtag("event", event, params);
}
