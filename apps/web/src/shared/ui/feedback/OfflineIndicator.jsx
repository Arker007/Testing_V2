import React from "react";
import { Icon } from "@iconify/react";
import { useOnlineStatus } from "../../hooks/useOnlineStatus";

export default function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-16 sm:bottom-4 left-4 z-50 flex items-center gap-2 rounded-[var(--radius-btn,8px)] border border-[var(--warning-border)] bg-[var(--warning-bg)] px-3.5 py-2 text-xs font-bold text-[var(--warning-text)] shadow-[var(--shadow-lg)]"
    >
      <Icon icon="hugeicons:alert-02" className="w-4 h-4 shrink-0 text-[var(--warning-text)]" />
      <span>Offline Mode — Viewing cached catalog data</span>
    </div>
  );
}
