import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase";
import type { IncidentStatus } from "@/lib/database.types";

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

    return NextResponse.json({ incidents: data || [] });
  } catch (error) {
    console.error("Fetch incidents error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
