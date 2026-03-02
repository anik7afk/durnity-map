"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { supabase } from "@/lib/supabase";
import type { Incident, IncidentCategory } from "@/lib/types";
import { CATEGORY_LABELS } from "@/lib/types";
import IncidentDrawer from "@/components/IncidentDrawer";

const Map = dynamic(() => import("@/components/Map"), { ssr: false });

export default function HomePage() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<IncidentCategory | null>(null);
  const [timeRange, setTimeRange] = useState<"all" | "30days">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);

  useEffect(() => {
    loadIncidents();
  }, []);

  const loadIncidents = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("incidents")
        .select("*")
        .eq("status", "Verified")
        .order("incident_date", { ascending: false });

      if (error) throw error;
      setIncidents((data || []) as unknown as Incident[]);
    } catch (error) {
      console.error("Error loading incidents:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredIncidents = incidents.filter((incident) => {
    if (selectedCategory && incident.category !== selectedCategory) return false;
    
    if (timeRange === "30days") {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const incidentDate = new Date(incident.incident_date);
      if (incidentDate < thirtyDaysAgo) return false;
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const matchesTitle = incident.title.toLowerCase().includes(query);
      const matchesDistrict = incident.district?.toLowerCase().includes(query);
      const matchesThana = incident.thana?.toLowerCase().includes(query);
      if (!matchesTitle && !matchesDistrict && !matchesThana) return false;
    }

    return true;
  });

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-white">
      {/* Controls Overlay */}
      <div className="absolute top-4 left-4 right-4 z-[1000] flex flex-col gap-4 md:flex-row md:items-start">
        {/* Search Bar */}
        <div className="flex-1 max-w-md">
          <input
            type="text"
            placeholder="Search by district, thana, or office name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2">
          {/* Category Filter */}
          <div className="bg-white dark:bg-gray-800 p-2 rounded-lg border border-gray-300 dark:border-gray-700">
            <select
              value={selectedCategory ?? ""}
              onChange={(e) =>
                setSelectedCategory(
                  e.target.value ? (e.target.value as IncidentCategory) : null
                )
              }
              className="min-w-[220px] px-3 py-1 text-xs rounded bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Parties/Entities</option>
              {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          {/* Time Range Filter */}
          <div className="flex gap-2 bg-white dark:bg-gray-800 p-2 rounded-lg border border-gray-300 dark:border-gray-700">
            <button
              onClick={() => setTimeRange("all")}
              className={`px-3 py-1 text-xs rounded ${
                timeRange === "all"
                  ? "bg-blue-500 text-white"
                  : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
              }`}
            >
              All Time
            </button>
            <button
              onClick={() => setTimeRange("30days")}
              className={`px-3 py-1 text-xs rounded ${
                timeRange === "30days"
                  ? "bg-blue-500 text-white"
                  : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
              }`}
            >
              Last 30 Days
            </button>
          </div>
        </div>
      </div>

      {/* Submit Button (floating icon) */}
      <div className="absolute bottom-4 right-4 z-[1000]">
        <a
          href="/submit"
          aria-label="Report incident"
          className="flex h-14 w-14 items-center justify-center rounded-full bg-red-600 hover:bg-red-700 text-white shadow-lg transition-colors"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-7 w-7"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="16" />
            <line x1="8" y1="12" x2="16" y2="12" />
          </svg>
        </a>
      </div>

      {/* Map */}
      <div className="h-full w-full">
        {loading ? (
          <div className="flex items-center justify-center h-full text-gray-700">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-800 mx-auto mb-4"></div>
              <p>Loading map...</p>
            </div>
          </div>
        ) : (
          <Map
            incidents={filteredIncidents}
            selectedCategory={selectedCategory}
            timeRange={timeRange}
            onIncidentClick={setSelectedIncident}
          />
        )}
      </div>

      {/* Stats */}
      <div className="absolute bottom-4 left-4 z-[1000] bg-white/90 border border-gray-200 text-gray-800 px-4 py-2 rounded-lg text-sm shadow-sm">
        <p>
          Showing <strong>{filteredIncidents.length}</strong> of{" "}
          <strong>{incidents.length}</strong> verified incidents
        </p>
      </div>

      <IncidentDrawer
        incident={selectedIncident}
        open={!!selectedIncident}
        onClose={() => setSelectedIncident(null)}
      />
    </div>
  );
}
