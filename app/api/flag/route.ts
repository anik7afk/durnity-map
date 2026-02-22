import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(request: NextRequest) {
  try {
    const { incident_id, reason, fingerprint_hash } = await request.json();

    if (!incident_id || !reason || !fingerprint_hash) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Insert flag
    // @ts-ignore
    const { error } = await supabase.from("flags").insert({
      incident_id,
      reason,
      fingerprint_hash,
    });

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Flag error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
