"use client";

import { useState } from "react";
import type { Incident } from "@/lib/types";
import { CATEGORY_LABELS, CATEGORY_COLORS } from "@/lib/types";
import Link from "next/link";
import QuickExit from "@/components/QuickExit";
import { isAudioEvidenceUrl, isImageEvidenceUrl } from "@/lib/evidence";

interface ReportClientProps {
  incident: Incident;
  corroborationCount: number;
}

/**
 * Creates a random, per-tab session identifier used for anti-spam actions.
 * This avoids persistent device fingerprinting while still allowing
 * short-lived duplicate detection in the current session.
 */
const getEphemeralSessionId = (): string => {
  // Guard against accidental SSR invocation — localStorage is browser-only.
  if (typeof window === "undefined") return crypto.randomUUID();

  // Use localStorage (not sessionStorage) so the ID survives tab close/reopen.
  // sessionStorage resets on every new tab, which would let a user corroborate
  // the same incident unlimited times by simply closing and reopening the page.
  // A random UUID in localStorage has no PII — it is strictly better than the
  // original timestamp-based fingerprint while preserving anti-spam durability.
  const key = "durniti_ephemeral_session_id";
  const existing = localStorage.getItem(key);
  if (existing) return existing;

  const created = crypto.randomUUID();
  localStorage.setItem(key, created);
  return created;
};

export default function ReportClient({ incident, corroborationCount: initialCount }: ReportClientProps) {
  const [corroborationCount, setCorroborationCount] = useState(initialCount);
  const [hasCorroborated, setHasCorroborated] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-BD", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const handleCorroborate = async () => {
    if (hasCorroborated || submitting) return;

    try {
      setSubmitting(true);

      const sessionId = getEphemeralSessionId();

      const response = await fetch("/api/corroborate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          incident_id: incident.id,
          fingerprint_hash: sessionId,
        }),
      });

      if (response.ok) {
        setCorroborationCount((prev) => prev + 1);
        setHasCorroborated(true);
      }
    } catch (error) {
      console.error("Error corroborating:", error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleFlag = async () => {
    const reason = prompt("Please provide a reason for flagging this report:");
    if (!reason) return;

    try {
      const sessionId = getEphemeralSessionId();

      await fetch("/api/flag", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          incident_id: incident.id,
          reason,
          fingerprint_hash: sessionId,
        }),
      });

      alert("Thank you for reporting. This will be reviewed by our team.");
    } catch (error) {
      console.error("Error flagging:", error);
      alert("Failed to submit flag. Please try again.");
    }
  };

  const categoryColor =
    CATEGORY_COLORS[incident.category as keyof typeof CATEGORY_COLORS] ??
    "#666666";
  const categoryLabel =
    CATEGORY_LABELS[incident.category as keyof typeof CATEGORY_LABELS] ??
    "Unknown/Other";

  const imageUrls = incident.evidence_urls.filter((url) => isImageEvidenceUrl(url));
  const audioUrls = incident.evidence_urls.filter((url) => isAudioEvidenceUrl(url));

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-black">
      <QuickExit />
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-6">
          <Link
            href="/"
            className="text-blue-600 dark:text-blue-400 hover:underline mb-4 inline-block"
          >
            ← Back to Map
          </Link>
          <div className="flex items-center gap-2 mb-2">
            <span
              className="inline-block w-4 h-4 rounded-full"
              style={{ backgroundColor: categoryColor }}
            />
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {categoryLabel}
            </span>
            <span className="text-gray-400">•</span>
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {formatDate(incident.incident_date)}
            </span>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            {incident.title}
          </h1>
          <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
            <span>
              {incident.district && incident.thana
                ? `${incident.thana}, ${incident.district}`
                : incident.district || "Unknown Location"}
            </span>
            <span className="px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400 rounded text-xs font-semibold">
              Verified
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <article className="bg-white dark:bg-gray-900 rounded-lg shadow-lg p-6 md:p-8">
              <div className="prose dark:prose-invert max-w-none mb-8">
                {incident.description.split("\n").map((line, i) => (
                  <span key={i}>
                    {line}
                    <br />
                  </span>
                ))}
              </div>

              {/* Evidence Gallery */}
              {imageUrls.length > 0 && (
                <div className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                    Evidence
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {imageUrls.map((url, index) => (
                      <ImageWithBlur key={index} src={url} alt={`Evidence ${index + 1}`} />
                    ))}
                  </div>
                </div>
              )}

              {/* Audio Evidence */}
              {audioUrls.length > 0 && (
                <div className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                    Audio Evidence
                  </h2>
                  <div className="space-y-4">
                    {audioUrls.map((url, index) => (
                      <audio
                        key={index}
                        controls
                        className="w-full"
                        src={url}
                      >
                        Your browser does not support the audio element.
                      </audio>
                    ))}
                  </div>
                </div>
              )}
            </article>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-900 rounded-lg shadow-lg p-6 sticky top-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Actions
              </h3>

              {/* Corroborate Button */}
              <button
                onClick={handleCorroborate}
                disabled={hasCorroborated || submitting}
                className="w-full mb-4 px-4 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg font-semibold transition-colors"
              >
                {hasCorroborated
                  ? "✓ You Corroborated This"
                  : submitting
                  ? "Submitting..."
                  : "I Witnessed This Too"}
              </button>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-6 text-center">
                {corroborationCount} {corroborationCount === 1 ? "person has" : "people have"}{" "}
                corroborated this report
              </p>

              {/* Report Issue Button */}
              <button
                onClick={handleFlag}
                className="w-full px-4 py-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg font-semibold transition-colors text-sm"
              >
                Report Issue
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ImageWithBlur({ src, alt }: { src: string; alt: string }) {
  const [isBlurred, setIsBlurred] = useState(true);

  return (
    <div className="relative cursor-pointer" onClick={() => setIsBlurred(false)}>
      <img
        src={src}
        alt={alt}
        className={`w-full h-64 object-cover rounded-lg border border-gray-300 dark:border-gray-700 transition-all ${
          isBlurred ? "blur-md" : ""
        }`}
      />
      {isBlurred && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/20 rounded-lg">
          <span className="text-white text-sm font-semibold bg-black/50 px-4 py-2 rounded">
            Click to View
          </span>
        </div>
      )}
    </div>
  );
}
