"use client";

import { showToast } from "nextjs-toast-notify";

const notificationOptions = {
  duration: 5000,
  position: "top-right" as const,
  progress: true,
  transition: "fadeIn" as const,
};

/** Shows a recoverable warning without turning successful actions into toast noise. */
export function notifyWarning(message: string): void {
  showToast.warning(message, notificationOptions);
}

/** Shows an unexpected or blocking error through the repository toast provider. */
export function notifyError(message: string): void {
  showToast.error(message, notificationOptions);
}

