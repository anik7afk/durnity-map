"use client";

import { useState } from "react";

/**
 * A collapsible safety info banner displayed on the submit page.
 * Provides operational security guidance for reporters in high-risk environments.
 */
export default function SafetyBanner() {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="mb-6 rounded-lg border border-amber-400/50 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-600/40 overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="w-full px-4 py-3 flex items-center justify-between text-left"
      >
        <span className="flex items-center gap-2 text-amber-800 dark:text-amber-300 font-semibold text-sm">
          <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
          Stay Safe — Read Before Submitting
        </span>
        <svg
          className={`w-5 h-5 text-amber-600 dark:text-amber-400 transition-transform ${expanded ? "rotate-180" : ""}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {expanded && (
        <div className="px-4 pb-4 space-y-2 text-sm text-amber-900 dark:text-amber-200">
          <ul className="space-y-2 list-none pl-0">
            <li className="flex items-start gap-2">
              <span className="mt-0.5">🛡️</span>
              <span>
                <strong>Use a VPN or Tor Browser</strong> if possible — this prevents your internet provider from seeing you visited this site.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-0.5">📱</span>
              <span>
                <strong>Avoid personal or work devices</strong> for high-risk reports. Use a public computer or a separate device if you can.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-0.5">✍️</span>
              <span>
                <strong>Do not include your name</strong> or any personally identifying details in the description.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-0.5">📷</span>
              <span>
                <strong>Photos may contain hidden GPS data</strong> — we automatically strip this metadata, but avoid uploading directly from a personal cloud account.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-0.5">🚪</span>
              <span>
                Press <kbd className="px-1.5 py-0.5 bg-amber-200 dark:bg-amber-800 rounded text-xs font-mono">Esc</kbd> or use the <strong>Quick Exit</strong> button to leave instantly.
              </span>
            </li>
          </ul>
        </div>
      )}
    </div>
  );
}
