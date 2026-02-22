"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import type { Incident } from "@/lib/types";
import { CATEGORY_LABELS } from "@/lib/types";

export default function AdminLoginPage() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // Check if already authenticated
    const auth = localStorage.getItem("admin_authenticated");
    if (auth === "true") {
      setAuthenticated(true);
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const adminSecret = process.env.NEXT_PUBLIC_ADMIN_SECRET || "change-me-in-production";
    
    // In production, this should be verified server-side
    if (password === adminSecret) {
      localStorage.setItem("admin_authenticated", "true");
      localStorage.setItem("admin_secret", password); // Store for API calls
      setAuthenticated(true);
      setError("");
    } else {
      setError("Invalid password");
    }
  };

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-black flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white dark:bg-gray-900 rounded-lg shadow-lg p-8">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
            Admin Login
          </h1>
          <form onSubmit={handleLogin} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-100 dark:bg-red-900/30 border border-red-400 text-red-700 dark:text-red-400 rounded">
                {error}
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors"
            >
              Login
            </button>
          </form>
        </div>
      </div>
    );
  }

  return <AdminDashboard />;
}

function AdminDashboard() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [filter, setFilter] = useState<"Pending" | "Verified" | "Rejected" | "All">("Pending");

  useEffect(() => {
    loadIncidents();
  }, [filter]);

  const loadIncidents = async () => {
    try {
      setLoading(true);
      const adminSecret = localStorage.getItem("admin_secret") || process.env.NEXT_PUBLIC_ADMIN_SECRET || "";

      const response = await fetch(`/api/admin/incidents?filter=${filter}`, {
        headers: {
          Authorization: `Bearer ${adminSecret}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to load incidents");
      }

      const { incidents } = await response.json();
      setIncidents(incidents || []);
    } catch (error) {
      console.error("Error loading incidents:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: string) => {
    try {
      const adminSecret = localStorage.getItem("admin_secret") || process.env.NEXT_PUBLIC_ADMIN_SECRET || "";
      
      const response = await fetch("/api/admin/approve", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminSecret}`,
        },
        body: JSON.stringify({ id }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to approve");
      }

      await loadIncidents();
      setSelectedIncident(null);
    } catch (error: any) {
      console.error("Error approving incident:", error);
      alert(error.message || "Failed to approve incident");
    }
  };

  const handleReject = async (id: string) => {
    if (!confirm("Are you sure you want to reject this incident? This action cannot be undone.")) {
      return;
    }

    try {
      const adminSecret = localStorage.getItem("admin_secret") || process.env.NEXT_PUBLIC_ADMIN_SECRET || "";
      
      const response = await fetch("/api/admin/reject", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminSecret}`,
        },
        body: JSON.stringify({ id }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to reject");
      }

      await loadIncidents();
      setSelectedIncident(null);
    } catch (error: any) {
      console.error("Error rejecting incident:", error);
      alert(error.message || "Failed to reject incident");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("admin_authenticated");
    localStorage.removeItem("admin_secret");
    window.location.reload();
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-BD", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-black">
      <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Admin Dashboard</h1>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg font-semibold transition-colors"
          >
            Logout
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Filter Tabs */}
        <div className="mb-6 flex gap-2">
          {(["Pending", "Verified", "Rejected", "All"] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                filter === status
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
              }`}
            >
              {status} {status !== "All" && `(${incidents.filter((i) => i.status === status).length})`}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">Loading incidents...</p>
          </div>
        ) : incidents.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600 dark:text-gray-400">No incidents found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Incident List */}
            <div className="space-y-4">
              {incidents.map((incident) => (
                <div
                  key={incident.id}
                  onClick={() => setSelectedIncident(incident)}
                  className={`p-4 bg-white dark:bg-gray-900 rounded-lg shadow cursor-pointer border-2 transition-colors ${
                    selectedIncident?.id === incident.id
                      ? "border-blue-500"
                      : "border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700"
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {incident.title}
                    </h3>
                    <span
                      className={`px-2 py-1 text-xs rounded ${
                        incident.status === "Verified"
                          ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                          : incident.status === "Rejected"
                          ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                          : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
                      }`}
                    >
                      {incident.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                    {CATEGORY_LABELS[incident.category as keyof typeof CATEGORY_LABELS] ??
                      "Unknown/Other"}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {incident.district && incident.thana
                      ? `${incident.thana}, ${incident.district}`
                      : incident.district || "Unknown"}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                    {formatDate(incident.incident_date)}
                  </p>
                </div>
              ))}
            </div>

            {/* Incident Detail */}
            {selectedIncident && (
              <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                  {selectedIncident.title}
                </h2>

                <div className="space-y-4 mb-6">
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Status
                    </label>
                    <p className="text-gray-900 dark:text-white">{selectedIncident.status}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Category
                    </label>
                    <p className="text-gray-900 dark:text-white">
                      {CATEGORY_LABELS[selectedIncident.category as keyof typeof CATEGORY_LABELS] ??
                        "Unknown/Other"}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Location
                    </label>
                    <p className="text-gray-900 dark:text-white">
                      {selectedIncident.district && selectedIncident.thana
                        ? `${selectedIncident.thana}, ${selectedIncident.district}`
                        : selectedIncident.district || "Unknown"}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-500">
                      {selectedIncident.latitude.toFixed(6)}, {selectedIncident.longitude.toFixed(6)}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Date of Incident
                    </label>
                    <p className="text-gray-900 dark:text-white">
                      {formatDate(selectedIncident.incident_date)}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Description
                    </label>
                    <div className="mt-1 p-3 bg-gray-50 dark:bg-gray-800 rounded text-sm text-gray-900 dark:text-white whitespace-pre-wrap">
                      {selectedIncident.description}
                    </div>
                  </div>

                  {selectedIncident.evidence_urls.length > 0 && (
                    <div>
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Evidence ({selectedIncident.evidence_urls.length} files)
                      </label>
                      <div className="mt-2 grid grid-cols-2 gap-2">
                        {selectedIncident.evidence_urls.map((url, index) => {
                          const isImage = url.match(/\.(jpg|jpeg|png)$/i);
                          return (
                            <div key={index} className="relative">
                              {isImage ? (
                                <img
                                  src={url}
                                  alt={`Evidence ${index + 1}`}
                                  className="w-full h-32 object-cover rounded border border-gray-300 dark:border-gray-700"
                                />
                              ) : (
                                <div className="w-full h-32 bg-gray-100 dark:bg-gray-800 rounded border border-gray-300 dark:border-gray-700 flex items-center justify-center">
                                  <span className="text-xs text-gray-600 dark:text-gray-400">
                                    Audio File
                                  </span>
                                </div>
                              )}
                              <a
                                href={url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="absolute top-1 right-1 bg-black/50 text-white text-xs px-2 py-1 rounded"
                              >
                                View
                              </a>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {selectedIncident.admin_notes && (
                    <div>
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Admin Notes
                      </label>
                      <p className="text-gray-900 dark:text-white">{selectedIncident.admin_notes}</p>
                    </div>
                  )}
                </div>

                {selectedIncident.status === "Pending" && (
                  <div className="flex gap-4">
                    <button
                      onClick={() => handleApprove(selectedIncident.id)}
                      className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition-colors"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleReject(selectedIncident.id)}
                      className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-colors"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
