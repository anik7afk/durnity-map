// This file will be generated from Supabase schema
// For now, defining basic types based on PRD requirements

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type IncidentCategory = string;

export type IncidentStatus = "Pending" | "Verified" | "Rejected";

export interface Database {
  public: {
    Tables: {
      incidents: {
        Row: {
          id: string;
          title: string;
          description: string;
          latitude: number;
          longitude: number;
          division: string | null;
          district: string | null;
          thana: string | null;
          category: IncidentCategory;
          evidence_urls: string[];
          status: IncidentStatus;
          admin_notes: string | null;
          created_at: string;
          incident_date: string;
        };
        Insert: {
          id?: string;
          title: string;
          description: string;
          latitude: number;
          longitude: number;
          division?: string | null;
          district?: string | null;
          thana?: string | null;
          category: IncidentCategory;
          evidence_urls?: string[];
          status?: IncidentStatus;
          admin_notes?: string | null;
          created_at?: string;
          incident_date: string;
        };
        Update: {
          id?: string;
          title?: string;
          description?: string;
          latitude?: number;
          longitude?: number;
          division?: string | null;
          district?: string | null;
          thana?: string | null;
          category?: IncidentCategory;
          evidence_urls?: string[];
          status?: IncidentStatus;
          admin_notes?: string | null;
          created_at?: string;
          incident_date?: string;
        };
      };
      blocked_fingerprints: {
        Row: {
          id: string;
          fingerprint_hash: string;
          created_at: string;
          reason: string | null;
        };
        Insert: {
          id?: string;
          fingerprint_hash: string;
          created_at?: string;
          reason?: string | null;
        };
        Update: {
          id?: string;
          fingerprint_hash?: string;
          created_at?: string;
          reason?: string | null;
        };
      };
      corroborations: {
        Row: {
          id: string;
          incident_id: string;
          fingerprint_hash: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          incident_id: string;
          fingerprint_hash: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          incident_id?: string;
          fingerprint_hash?: string;
          created_at?: string;
        };
      };
      flags: {
        Row: {
          id: string;
          incident_id: string;
          reason: string;
          fingerprint_hash: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          incident_id: string;
          reason: string;
          fingerprint_hash: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          incident_id?: string;
          reason?: string;
          fingerprint_hash?: string;
          created_at?: string;
        };
      };
    };
  };
}
