import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(request: NextRequest) {
  try {
    const { incident_id, fingerprint_hash } = await request.json();

    if (!incident_id || !fingerprint_hash) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Check if already corroborated
    const { data: existing } = await supabase
      .from("corroborations")
      .select("id")
      .eq("incident_id", incident_id)
      .eq("fingerprint_hash", fingerprint_hash)
      .single();

    if (existing) {
      return NextResponse.json({ message: "Already corroborated" }, { status: 200 });
    }

    // Insert corroboration
    // @ts-ignore
    const { error } = await supabase.from("corroborations").insert({
      incident_id,
      fingerprint_hash,
    });

    if (error) {
      // If it's a unique constraint error, that's okay
      if (error.code === "23505") {
        return NextResponse.json({ message: "Already corroborated" }, { status: 200 });
      }
      throw error;
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Corroboration error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
