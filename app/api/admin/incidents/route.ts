import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase";
import type { IncidentStatus } from "@/lib/database.types";
import { normalizeEvidencePath } from "@/lib/evidence";

type AdminIncident = Record<string, unknown> & {
  evidence_urls: string[] | null;
};

export async function GET(request: NextRequest) {
  try {
    // Verify admin authentication
    const authHeader = request.headers.get("authorization");
    if (!authHeader || authHeader !== `Bearer ${process.env.ADMIN_SECRET}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const filter = searchParams.get("filter") || "Pending";

    const adminClient = createAdminClient();

    let query = adminClient.from("incidents").select("*").order("created_at", { ascending: false });

    if (filter !== "All") {
      query = query.eq("status", filter as IncidentStatus);
    }

    const { data, error } = await query;

    if (error) throw error;

    // Generate signed URLs for any evidence paths
    const incidents = (data ?? []) as AdminIncident[];
    const incidentsWithSignedUrls = await Promise.all(
      incidents.map(async (incident) => {
        if (!incident.evidence_urls || incident.evidence_urls.length === 0) {
          return incident;
        }

        const signedUrls = await Promise.all(
          incident.evidence_urls.map(async (entry: string) => {
            const evidencePath = normalizeEvidencePath(entry);
            if (!evidencePath) {
              console.error("Invalid evidence entry:", entry);
              return null;
            }

            const { data: signData, error: signErr } = await adminClient.storage
              .from("evidence")
              .createSignedUrl(evidencePath, 900); // 15-minute expiry

            if (signErr || !signData?.signedUrl) {
              console.error("Signed URL error:", signErr);
              return null;
            }
            return signData.signedUrl;
          })
        );

        return {
          ...incident,
          evidence_urls: signedUrls.filter((url): url is string => Boolean(url)),
        };
      })
    );

    return NextResponse.json({ incidents: incidentsWithSignedUrls });
  } catch (error) {
    console.error("Fetch incidents error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
