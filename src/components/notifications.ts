"use client";

import { showToast } from "nextjs-toast-notify";

const notificationOptions = {
  duration: 5000,
  position: "top-right" as const,
  progress: true,
  transition: "fadeIn" as const,
};

const emittedWarnings = new Set<string>();
const toastLayoutStyleId = "radar-toast-layout";
let toastLayoutApplied = false;

function ensureToastLayout(): void {
  if (typeof document === "undefined" || toastLayoutApplied) return;
  const style = document.createElement("style");
  style.id = toastLayoutStyleId;
  style.textContent = `
    .toast-container.top-right {
      top: 76px !important;
      right: 18px !important;
      left: auto !important;
      width: min(380px, calc(100vw - 36px)) !important;
      min-width: 0 !important;
      transform: none !important;
    }
    @media (max-width: 680px) {
      .toast-container.top-right {
        top: 132px !important;
        right: 18px !important;
        left: auto !important;
        width: calc(100vw - 36px) !important;
        transform: none !important;
      }
    }
  `;
  document.head.append(style);
  toastLayoutApplied = true;
}

/** Shows a recoverable warning without turning successful actions into toast noise. */
export function notifyWarning(message: string): void {
  showToast.warning(message, notificationOptions);
  ensureToastLayout();
}

/** Shows a warning once per browser runtime so persistent state does not spam navigation. */
export function notifyWarningOnce(key: string, message: string): void {
  if (emittedWarnings.has(key)) return;
  emittedWarnings.add(key);
  notifyWarning(message);
}

/** Shows an unexpected or blocking error through the repository toast provider. */
export function notifyError(message: string): void {
  showToast.error(message, notificationOptions);
  ensureToastLayout();
}

