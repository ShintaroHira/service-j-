"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { BROCHURE_SESSION_KEY } from "@/lib/form-schema";
import styles from "./DownloadGate.module.css";

type Access = "unknown" | "granted" | "denied";

const subscribe = () => () => {};

function readAccess(): Access {
  try {
    return sessionStorage.getItem(BROCHURE_SESSION_KEY) === "1" ? "granted" : "denied";
  } catch {
    // Storage unavailable (rare): do not lock the visitor out.
    return "granted";
  }
}

/**
 * Shows `granted` (the PDF link) to visitors who have just sent a form in
 * this tab, and `denied` (a way to the form) to anyone else. The server
 * renders neither, so the page never flashes the wrong one.
 */
export function DownloadGate({ granted, denied }: { granted: ReactNode; denied: ReactNode }) {
  const access = useSyncExternalStore<Access>(subscribe, readAccess, () => "unknown");
  if (access === "unknown") return <div className={styles.pending} aria-hidden="true" />;
  return <div className={`box ${styles.gate}`}>{access === "granted" ? granted : denied}</div>;
}
