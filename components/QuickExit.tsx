"use client";

import { useEffect } from "react";

/**
 * A floating panic button that instantly navigates the user away from the site.
 *
 * - Uses `window.location.replace()` so the Back button won't return here.
 * - Also bound to the Escape key for keyboard-first use.
 * - Shown on sensitive pages (submit, report detail).
 */
export default function QuickExit() {
  const exit = () => {
    // replace() ensures pressing the browser Back button won't return to this site.
    window.location.replace("https://www.google.com");
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        exit();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <button
      type="button"
      onClick={exit}
      className="fixed bottom-4 right-4 z-[9999] px-4 py-2 bg-gray-800 hover:bg-gray-900 dark:bg-gray-200 dark:hover:bg-white text-white dark:text-black text-sm font-semibold rounded-lg shadow-lg transition-colors"
      aria-label="Quick exit — leave this site immediately"
      title="Leave this site immediately (Esc)"
    >
      ✕ Quick Exit
    </button>
  );
}
