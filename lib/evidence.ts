const EVIDENCE_STORAGE_PREFIXES = [
  "/storage/v1/object/public/evidence/",
  "/storage/v1/object/sign/evidence/",
  "/storage/v1/object/authenticated/evidence/",
];

/**
 * Converts a stored evidence entry into a bucket-relative path.
 * Supports both the new stored-path format and legacy full Supabase URLs.
 */
export function normalizeEvidencePath(entry: string): string | null {
  const trimmed = entry.trim();
  if (!trimmed) return null;

  if (!/^https?:\/\//i.test(trimmed)) {
    return trimmed.replace(/^\/+/, "") || null;
  }

  let pathname: string;
  try {
    pathname = decodeURIComponent(new URL(trimmed).pathname);
  } catch {
    return null;
  }

  for (const prefix of EVIDENCE_STORAGE_PREFIXES) {
    const index = pathname.indexOf(prefix);
    if (index >= 0) {
      const relativePath = pathname.slice(index + prefix.length);
      return relativePath || null;
    }
  }

  return null;
}

function getEvidencePathname(url: string): string {
  try {
    return new URL(url, "https://example.invalid").pathname.toLowerCase();
  } catch {
    return url.toLowerCase();
  }
}

export function isImageEvidenceUrl(url: string): boolean {
  return /\.(jpe?g|png)$/i.test(getEvidencePathname(url));
}

export function isAudioEvidenceUrl(url: string): boolean {
  return /\.(mp3|wav)$/i.test(getEvidencePathname(url));
}
