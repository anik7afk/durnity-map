"use client";

import Link from "next/link";
import type { Incident } from "@/lib/types";
import { CATEGORY_LABELS } from "@/lib/types";

interface IncidentDrawerProps {
  incident: Incident | null;
  open: boolean;
  onClose: () => void;
}

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("en-BD", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function IncidentDrawer({ incident, open, onClose }: IncidentDrawerProps) {
  if (!open || !incident) return null;

  const categoryLabel =
    CATEGORY_LABELS[incident.category as keyof typeof CATEGORY_LABELS] ??
    "Unknown/Other";

  const location =
    incident.district && incident.thana
      ? `${incident.thana}, ${incident.district}`
      : incident.district || "Unknown";

  return (
    <>
      <div
        className="fixed inset-0 z-[1000] bg-black/20"
        aria-hidden
        onClick={onClose}
      />
      <aside
        className="fixed top-0 right-0 bottom-0 z-[1001] w-96 max-w-full bg-white shadow-xl flex flex-col"
        role="dialog"
        aria-label="Incident details"
      >
        <div className="p-4 border-b border-gray-200 flex items-start justify-between gap-2">
          <h2 className="text-lg font-semibold text-gray-900 truncate flex-1">
            {incident.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 p-1 rounded text-gray-500 hover:bg-gray-100 hover:text-gray-700"
            aria-label="Close"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="p-4 flex-1 overflow-auto">
          <p className="text-sm text-gray-600 mb-1">
            {categoryLabel}
          </p>
          <p className="text-sm text-gray-600 mb-1">{location}</p>
          <p className="text-sm text-gray-500 mb-4">{formatDate(incident.incident_date)}</p>
          <Link
            href={`/report/${incident.id}`}
            className="inline-block text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline"
            onClick={onClose}
          >
            View Details →
          </Link>
        </div>
      </aside>
    </>
  );
}
