import { notFound } from "next/navigation";
import { supabase, createAdminClient } from "@/lib/supabase";
import type { Incident } from "@/lib/types";
import type { Metadata } from "next";
import ReportClient from "./ReportClient";
import { normalizeEvidencePath } from "@/lib/evidence";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const { data: incident } = await supabase
    .from("incidents")
    .select("title, description, district, thana")
    .eq("id", id)
    .eq("status", "Verified")
    .single();

  if (!incident) {
    return { title: "Report Not Found" };
  }

  const description = incident.description.substring(0, 160).replace(/\n/g, " ");
  return {
    title: `${incident.title} - Durniti Map`,
    description,
    openGraph: {
      title: incident.title,
      description,
      type: "article",
      locale: "en_BD",
    },
    twitter: {
      card: "summary_large_image",
      title: incident.title,
      description,
    },
  };
}

export default async function ReportPage({ params }: PageProps) {
  const { id } = await params;

  const { data: incident, error } = await supabase
    .from("incidents")
    .select("*")
    .eq("id", id)
    .eq("status", "Verified")
    .single();

  if (error || !incident) {
    notFound();
  }
  const incidentRecord = incident as Incident;

  const { count } = await supabase
    .from("corroborations")
    .select("*", { count: "exact", head: true })
    .eq("incident_id", id);

  // Generate short-lived signed URLs for evidence so files are never
  // publicly accessible via a permanent link.
  const adminClient = createAdminClient();
  const rawUrls = incidentRecord.evidence_urls ?? [];
  const signedUrls = await Promise.all(
    rawUrls.map(async (entry: string) => {
      const evidencePath = normalizeEvidencePath(entry);
      if (!evidencePath) {
        console.error("Invalid evidence entry:", entry);
        return null;
      }

      const { data, error: signErr } = await adminClient.storage
        .from("evidence")
        .createSignedUrl(evidencePath, 900); // 15-minute expiry

      if (signErr || !data?.signedUrl) {
        console.error("Signed URL error:", signErr);
        return null;
      }
      return data.signedUrl;
    })
  );

  const safeIncident: Incident = {
    ...incidentRecord,
    evidence_urls: signedUrls.filter((url): url is string => Boolean(url)),
  };

  return <ReportClient incident={safeIncident} corroborationCount={count || 0} />;
}
