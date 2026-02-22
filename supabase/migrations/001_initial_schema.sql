-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create enum types
CREATE TYPE incident_category AS ENUM (
  'Political_A',
  'Political_B',
  'Government_Services',
  'Land_Property'
);

CREATE TYPE incident_status AS ENUM (
  'Pending',
  'Verified',
  'Rejected'
);

-- Incidents table
CREATE TABLE incidents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  division TEXT,
  district TEXT,
  thana TEXT,
  category incident_category NOT NULL,
  evidence_urls TEXT[] DEFAULT '{}',
  status incident_status DEFAULT 'Pending',
  admin_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  incident_date DATE NOT NULL
);

-- Blocked fingerprints table (for ban hammer)
CREATE TABLE blocked_fingerprints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fingerprint_hash TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  reason TEXT
);

-- Corroborations table
CREATE TABLE corroborations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  incident_id UUID NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
  fingerprint_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(incident_id, fingerprint_hash)
);

-- Flags table (for reporting issues)
CREATE TABLE flags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  incident_id UUID NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  fingerprint_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_incidents_status ON incidents(status);
CREATE INDEX idx_incidents_category ON incidents(category);
CREATE INDEX idx_incidents_location ON incidents(latitude, longitude);
CREATE INDEX idx_incidents_created_at ON incidents(created_at);
CREATE INDEX idx_incidents_incident_date ON incidents(incident_date);
CREATE INDEX idx_corroborations_incident_id ON corroborations(incident_id);
CREATE INDEX idx_flags_incident_id ON flags(incident_id);

-- RLS Policies

-- Enable RLS
ALTER TABLE incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocked_fingerprints ENABLE ROW LEVEL SECURITY;
ALTER TABLE corroborations ENABLE ROW LEVEL SECURITY;
ALTER TABLE flags ENABLE ROW LEVEL SECURITY;

-- Public can read verified incidents only
CREATE POLICY "Public can read verified incidents"
  ON incidents FOR SELECT
  USING (status = 'Verified');

-- Anyone can insert incidents (anonymous submissions)
CREATE POLICY "Anyone can insert incidents"
  ON incidents FOR INSERT
  WITH CHECK (true);

-- Public cannot read blocked fingerprints
CREATE POLICY "Blocked fingerprints are private"
  ON blocked_fingerprints FOR SELECT
  USING (false);

-- Public can insert corroborations
CREATE POLICY "Anyone can corroborate"
  ON corroborations FOR INSERT
  WITH CHECK (true);

-- Public can read corroborations for verified incidents
CREATE POLICY "Public can read corroborations for verified incidents"
  ON corroborations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM incidents
      WHERE incidents.id = corroborations.incident_id
      AND incidents.status = 'Verified'
    )
  );

-- Public can insert flags
CREATE POLICY "Anyone can flag incidents"
  ON flags FOR INSERT
  WITH CHECK (true);

-- Public cannot read flags (admin only)
CREATE POLICY "Flags are private"
  ON flags FOR SELECT
  USING (false);

-- Note: Admin operations (UPDATE, DELETE) should be done via service role key
-- or through authenticated admin policies (not implemented here for security)
