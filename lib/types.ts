export const INCIDENT_ENTITIES = {
  bnp: { label: "BNP (Ruling)", color: "#D90429" },
  ldp: { label: "LDP", color: "#0077B6" },
  jatiya_party_jp: { label: "Jatiya Party - JP", color: "#2D6A4F" },
  samyabadi_dal_m_l: { label: "Samyabadi Dal (M.L)", color: "#9D0208" },
  ksjl: { label: "KSJL", color: "#FB8500" },
  cpb: { label: "CPB", color: "#FF0000" },
  awami_league_suspended: { label: "Awami League (Suspended)", color: "#006400" },
  gantantri_party: { label: "Gantantri Party", color: "#4361EE" },
  nap: { label: "NAP", color: "#8338EC" },
  workers_party: { label: "Workers Party", color: "#CC0000" },
  bikalpa_dhara: { label: "Bikalpa Dhara", color: "#FFB703" },
  jatiya_party_ershad: { label: "Jatiya Party (Ershad)", color: "#FF5400" },
  jasod: { label: "JASOD", color: "#E63946" },
  jamaat_e_islami: { label: "Jamaat-e-Islami", color: "#1B4332" },
  jsd: { label: "JSD", color: "#FFD60A" },
  zaker_party: { label: "Zaker Party", color: "#FF006E" },
  basad: { label: "BASAD", color: "#D00000" },
  bjp: { label: "BJP", color: "#606C38" },
  tariqat_federation: { label: "Tariqat Federation", color: "#00B4D8" },
  khelafat_andolan: { label: "Khelafat Andolan", color: "#1B4332" },
  muslim_league: { label: "Muslim League", color: "#023047" },
  npp: { label: "NPP", color: "#FF9F1C" },
  jamiat_ulema_e_islam: { label: "Jamiat Ulema-e-Islam", color: "#004B23" },
  gono_forum: { label: "Gono Forum", color: "#FF8C00" },
  gono_front: { label: "Gono Front", color: "#48CAE4" },
  bangladesh_nap: { label: "Bangladesh NAP", color: "#A5A58D" },
  bangladesh_jatiya_party: { label: "Bangladesh Jatiya Party", color: "#BC6C25" },
  islamic_front: { label: "Islamic Front", color: "#588157" },
  kalyan_party: { label: "Kalyan Party", color: "#3A0CA3" },
  islami_oikyajot: { label: "Islami Oikyajot", color: "#132A13" },
  khelafat_majlish: { label: "Khelafat Majlish", color: "#52B788" },
  islami_andolan: { label: "Islami Andolan", color: "#007F5F" },
  bangladesh_islami_front: { label: "Bangladesh Islami Front", color: "#F77F00" },
  jagpa: { label: "JAGPA", color: "#2B2D42" },
  revolutionary_workers_party: { label: "Revolutionary Workers Party", color: "#800E13" },
  khelafat_majlish_clock: { label: "Khelafat Majlish (Clock)", color: "#403D39" },
  muslim_league_bml: { label: "Muslim League (BML)", color: "#3D5A80" },
  mukti_jote: { label: "Mukti Jote", color: "#8D99AE" },
  bnf: { label: "BNF", color: "#212529" },
  ndm: { label: "NDM", color: "#E85D04" },
  bangladesh_congress: { label: "Bangladesh Congress", color: "#70E000" },
  trinamool_bnp: { label: "Trinamool BNP", color: "#FFD700" },
  insaniyat_biplob: { label: "Insaniyat Biplob", color: "#EE2400" },
  bangladesh_jasod: { label: "Bangladesh JASOD", color: "#AE2012" },
  bnm: { label: "BNM", color: "#003049" },
  supreme_party_bsp: { label: "Supreme Party (BSP)", color: "#9B2226" },
  ab_party: { label: "AB Party", color: "#001219" },
  gono_odhikar_parishad: { label: "Gono Odhikar Parishad", color: "#005F73" },
  nagorik_oikya: { label: "Nagorik Oikya", color: "#94D2BD" },
  gonosanghati_andolan: { label: "Gonosanghati Andolan", color: "#EE9B00" },
  development_party: { label: "Development Party", color: "#55A630" },
  minority_janata_party: { label: "Minority Janata Party", color: "#4CC9F0" },
  labor_party: { label: "Labor Party", color: "#F4A261" },
  republican_party: { label: "Republican Party", color: "#14213D" },
  jatiya_nagorik_party: { label: "Jatiya Nagorik Party", color: "#F72585" },
  basad_marxist: { label: "BASAD (Marxist)", color: "#9E0059" },
  jonotar_dal: { label: "Jonotar Dal", color: "#023E8A" },
  amjonotar_dal: { label: "Amjonotar Dal", color: "#FF70A6" },
  somoadhikar_party: { label: "Somoadhikar Party", color: "#3D348B" },
  nezame_islam_party: { label: "Nezame Islam Party", color: "#2A9D8F" },
  govt_police: { label: "Govt/Police", color: "#3A86FF" },
  land_property: { label: "Land/Property", color: "#6D4C41" },
  unknown_other: { label: "Unknown/Other", color: "#666666" },
} as const;

export type IncidentCategory = keyof typeof INCIDENT_ENTITIES;
export type IncidentStatus = "Pending" | "Verified" | "Rejected";

export interface Incident {
  id: string;
  title: string;
  description: string;
  latitude: number;
  longitude: number;
  division: string | null;
  district: string | null;
  thana: string | null;
  category: string;
  evidence_urls: string[];
  status: IncidentStatus;
  admin_notes: string | null;
  created_at: string;
  incident_date: string;
  corroboration_count?: number;
}

export interface IncidentSubmission {
  title: string;
  description: string;
  latitude: number;
  longitude: number;
  division?: string | null;
  district?: string | null;
  thana?: string | null;
  category: IncidentCategory;
  evidence_urls: string[];
  incident_date: string;
}

export const CATEGORY_LABELS = Object.fromEntries(
  Object.entries(INCIDENT_ENTITIES).map(([key, value]) => [key, value.label])
) as Record<IncidentCategory, string>;

export const CATEGORY_COLORS = Object.fromEntries(
  Object.entries(INCIDENT_ENTITIES).map(([key, value]) => [key, value.color])
) as Record<IncidentCategory, string>;

export const CATEGORY_COLOR_DEFAULT = INCIDENT_ENTITIES.unknown_other.color;
