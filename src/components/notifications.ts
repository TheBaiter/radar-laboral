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
let toastObserverInstalled = false;

/** Applies live-region and keyboard semantics to toasts inserted by the approved provider. */
function enhanceToastAccessibility(): void {
  if (typeof document === "undefined" || typeof document.querySelectorAll !== "function") return;
  document.querySelectorAll<HTMLElement>(".toast-container.top-right > .toast-nextjs").forEach((toast) => {
    const isWarning = toast.classList.contains("warning");
    toast.setAttribute("role", isWarning ? "status" : "alert");
    toast.setAttribute("aria-live", isWarning ? "polite" : "assertive");
    toast.setAttribute("aria-atomic", "true");

    const close = toast.querySelector<HTMLElement>(".close-toast");
    if (!close || close.dataset.radarToastClose === "true") return;
    close.dataset.radarToastClose = "true";
    close.setAttribute("role", "button");
    close.setAttribute("tabindex", "0");
    close.setAttribute("aria-label", "Cerrar aviso");
    close.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      close.click();
    });
  });
}

/** Observes the body because the provider appends toast nodes after notification calls. */
function observeToastAccessibility(): void {
  if (toastObserverInstalled || typeof document === "undefined" || !document.body || typeof MutationObserver === "undefined") return;
  const observer = new MutationObserver(enhanceToastAccessibility);
  observer.observe(document.body, { childList: true, subtree: true });
  toastObserverInstalled = true;
}

function ensureToastLayout(): void {
  if (typeof document === "undefined") return;
  if (toastLayoutApplied) {
    observeToastAccessibility();
    return;
  }
  const style = document.createElement("style");
  style.id = toastLayoutStyleId;
  style.textContent = `
    .toast-container.top-right {
      position: fixed !important;
      top: 76px !important;
      right: 18px !important;
      left: auto !important;
      z-index: var(--layer-toast, 2147483000) !important;
      display: flex !important;
      flex-direction: column !important;
      gap: 10px !important;
      width: min(460px, calc(100vw - 36px)) !important;
      min-width: 0 !important;
      transform: none !important;
      pointer-events: none !important;
    }
    .toast-container.top-right > .toast-nextjs {
      box-sizing: border-box !important;
      position: relative !important;
      width: 100% !important;
      max-width: 100% !important;
      pointer-events: auto !important;
    }
    .toast-container.top-right > .toast-nextjs .close-toast {
      cursor: pointer !important;
    }
    .toast-container.top-right > .toast-nextjs .close-toast:focus-visible {
      outline: 3px solid rgba(13, 129, 118, 0.35) !important;
      outline-offset: 3px !important;
    }
    .toast-container.top-right .toast-content {
      align-items: flex-start !important;
      gap: 10px !important;
      min-width: 0 !important;
    }
    .toast-container.top-right .toast-content .message {
      flex: 1 1 auto !important;
      min-width: 0 !important;
      width: 100% !important;
      max-width: 280px !important;
      margin: 2px 24px 2px 0 !important;
    }
    .toast-container.top-right .toast-content .message .text {
      display: block !important;
      max-width: 280px !important;
      text-align: left !important;
      white-space: normal !important;
      overflow-wrap: anywhere !important;
      line-height: 1.45 !important;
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
  observeToastAccessibility();
  toastLayoutApplied = true;
}

/** Shows a recoverable warning without turning successful actions into toast noise. */
export function notifyWarning(message: string): void {
  ensureToastLayout();
  showToast.warning(message, notificationOptions);
  enhanceToastAccessibility();
}

/** Shows a warning once per browser runtime so persistent state does not spam navigation. */
export function notifyWarningOnce(key: string, message: string): void {
  if (emittedWarnings.has(key)) return;
  emittedWarnings.add(key);
  notifyWarning(message);
}

/** Shows an unexpected or blocking error through the repository toast provider. */
export function notifyError(message: string): void {
  ensureToastLayout();
  showToast.error(message, notificationOptions);
  enhanceToastAccessibility();
}

