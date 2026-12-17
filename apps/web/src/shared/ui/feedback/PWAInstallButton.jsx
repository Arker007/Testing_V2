import React, { useState } from "react";
import { Icon } from "@iconify/react";
import { usePWAInstall } from "../../hooks/usePWAInstall";

export default function PWAInstallButton({ className = "", compact = false }) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        aria-label="Install Vishal Enterprise app"
        title="Install app for instant offline catalog access"
        className={`inline-flex items-center justify-center gap-1.5 rounded-[var(--radius-btn,6px)] border border-[var(--border-brand)] bg-[var(--brand-soft)] text-[var(--text-brand)] hover:bg-[var(--brand-primary)] hover:text-[var(--brand-btn-text)] transition-colors duration-150 font-bold text-xs cursor-pointer ${
          compact ? "px-2.5 py-1.5" : "px-3 py-2"
        } ${className}`.trim()}
      >
        <Icon icon="hugeicons:download-01" className="w-4 h-4 shrink-0" />
        <span>Install App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          aria-label="Install Vishal Enterprise on iOS"
          className={`inline-flex items-center justify-center gap-1.5 rounded-[var(--radius-btn,6px)] border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-brand)] hover:text-[var(--text-brand)] transition-colors duration-150 font-semibold text-xs cursor-pointer ${
            compact ? "px-2.5 py-1.5" : "px-3 py-2"
          } ${className}`.trim()}
        >
          <Icon icon="hugeicons:download-01" className="w-4 h-4 shrink-0" />
          <span>Install on iOS</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--bg-modal-backdrop)] p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-guide-title"
          >
            <div className="w-full max-w-sm rounded-[var(--radius-card,12px)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-xl)]">
              <div className="flex items-center justify-between gap-2 mb-3">
                <h3
                  id="ios-install-guide-title"
                  className="text-base font-extrabold text-[var(--text-primary)] m-0"
                >
                  Install on iPhone / iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close installation guide"
                  className="p-1 rounded-[var(--radius-sm,6px)] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <Icon icon="hugeicons:cancel-circle" className="w-5 h-5" />
                </button>
              </div>
              <ol className="text-sm text-[var(--text-secondary)] space-y-2 pl-4 m-0 list-decimal">
                <li>
                  Tap the{" "}
                  <span className="inline-flex items-center gap-1 font-bold text-[var(--text-primary)]">
                    <Icon icon="hugeicons:share-01" className="w-4 h-4" />
                    Share
                  </span>{" "}
                  button in Safari toolbar.
                </li>
                <li>
                  Scroll down and tap{" "}
                  <strong className="text-[var(--text-primary)]">Add to Home Screen</strong>.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full rounded-[var(--radius-btn,6px)] bg-[var(--brand-primary)] text-[var(--brand-btn-text)] py-2 text-xs font-extrabold uppercase tracking-wider cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
