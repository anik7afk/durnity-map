import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import type { Incident } from "@/lib/types";
import type { Metadata } from "next";
import ReportClient from "./ReportClient";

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
  const location = incident.district && incident.thana
    ? `${incident.thana}, ${incident.district}`
    : incident.district || "Bangladesh";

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

  const { count } = await supabase
    .from("corroborations")
    .select("*", { count: "exact", head: true })
    .eq("incident_id", id);

  return <ReportClient incident={incident as unknown as Incident} corroborationCount={count || 0} />;
}
