import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase";
import sharp from "sharp";
import { randomUUID } from "crypto";

/** Accepted MIME types and their file extensions. */
const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "audio/mpeg": "mp3",
  "audio/wav": "wav",
  "audio/mp3": "mp3",
};

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

function stripMp3Id3Tags(buf: Buffer): Buffer {
  let start = 0;
  if (buf.length > 10 && buf[0] === 0x49 && buf[1] === 0x44 && buf[2] === 0x33) {
    const syncsafeSize =
      ((buf[6] & 0x7f) << 21) |
      ((buf[7] & 0x7f) << 14) |
      ((buf[8] & 0x7f) << 7) |
      (buf[9] & 0x7f);
    start = 10 + syncsafeSize;
    // Guard against a crafted/malformed tag whose declared size exceeds the
    // actual file length — returning the original buffer is safer than
    // uploading an empty or garbage slice.
    if (start >= buf.length) return buf;
  }
  let end = buf.length;
  if (buf.length >= 128) {
    const tagOffset = buf.length - 128;
    if (buf[tagOffset] === 0x54 && buf[tagOffset + 1] === 0x41 && buf[tagOffset + 2] === 0x47) {
      end = tagOffset;
    }
  }
  return buf.slice(start, end);
}

function stripWavMetadata(buf: Buffer): Buffer {
  if (buf.length < 12) return buf;
  if (buf.slice(0, 4).toString("ascii") !== "RIFF" || buf.slice(8, 12).toString("ascii") !== "WAVE") return buf;

  const kept: Buffer[] = [buf.slice(0, 12)];
  let offset = 12;
  let totalDataSize = 4;

  while (offset + 8 <= buf.length) {
    const chunkId = buf.slice(offset, offset + 4).toString("ascii");
    const chunkSize = buf.readUInt32LE(offset + 4);
    const paddedSize = chunkSize + (chunkSize % 2);
    const chunkEnd = offset + 8 + paddedSize;

    if (chunkId === "fmt " || chunkId === "data") {
      kept.push(buf.slice(offset, Math.min(chunkEnd, buf.length)));
      totalDataSize += 8 + paddedSize;
    }
    offset = chunkEnd;
  }

  const result = Buffer.concat(kept);
  result.writeUInt32LE(totalDataSize, 4);
  return result;
}

/**
 * POST /api/upload
 *
 * Accepts a single file via multipart/form-data.
 * - Validates type and size.
 * - For images: re-encodes via sharp, stripping ALL EXIF/metadata (GPS, device, timestamps).
 * - Uploads the sanitised file to the private Supabase "evidence" bucket using the service-role key.
 * - Returns the storage path (NOT a public URL).
 */
export async function POST(request: NextRequest) {
  try {
    // --- Reject requests from outside this app ---
    // Compares the Origin header against the Host header so no extra env
    // vars are needed. Browsers always send Origin on cross-origin POSTs;
    // same-origin form submissions include it too. Direct curl/script abuse
    // from a different host is rejected here.
    const origin = request.headers.get("origin");
    const host = request.headers.get("host");
    if (!origin || !host || new URL(origin).host !== host) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // --- Validate MIME type ---
    const ext = ALLOWED_TYPES[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: `File type "${file.type}" is not allowed. Accepted: JPG, PNG, MP3, WAV.` },
        { status: 400 }
      );
    }

    // --- Validate size ---
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "File exceeds the 10 MB size limit." },
        { status: 400 }
      );
    }
    const rawBuffer = Buffer.from(await file.arrayBuffer());

    // Validate magic bytes for audio — MIME type alone can be spoofed
    if (file.type === "audio/mpeg" || file.type === "audio/mp3") {
      const isId3 = rawBuffer[0] === 0x49 && rawBuffer[1] === 0x44 && rawBuffer[2] === 0x33;
      const isMpegSync = rawBuffer[0] === 0xff && (rawBuffer[1] & 0xe0) === 0xe0;
      if (!isId3 && !isMpegSync) {
        return NextResponse.json({ error: "File content does not match declared type." }, { status: 400 });
      }
    }
    if (file.type === "audio/wav") {
      const isWav =
        rawBuffer.length > 12 &&
        rawBuffer.slice(0, 4).toString("ascii") === "RIFF" &&
        rawBuffer.slice(8, 12).toString("ascii") === "WAVE";
      if (!isWav) {
        return NextResponse.json({ error: "File content does not match declared type." }, { status: 400 });
      }
    }

    let processedBuffer: Buffer = rawBuffer;

    // --- Strip metadata for images ---
    if (file.type === "image/jpeg" || file.type === "image/png") {
      // sharp re-encodes the image, which inherently drops all EXIF,
      // IPTC, XMP, ICC, GPS, and thumbnail data.
      // .rotate() auto-orients based on the EXIF orientation tag
      // before discarding it, so the image stays right-side-up.
      processedBuffer = await sharp(rawBuffer)
        .rotate()
        .toFormat(file.type === "image/jpeg" ? "jpeg" : "png")
        .toBuffer();
    }
    if (file.type === "audio/mpeg" || file.type === "audio/mp3") {
      processedBuffer = stripMp3Id3Tags(rawBuffer);
    }
    if (file.type === "audio/wav") {
      processedBuffer = stripWavMetadata(rawBuffer);
    }

    // --- Upload to Supabase ---
    const adminClient = createAdminClient();
    const fileName = `${randomUUID()}.${ext}`;
    const filePath = `processed/${fileName}`;

    const { error: uploadError } = await adminClient.storage
      .from("evidence")
      .upload(filePath, processedBuffer, {
        contentType: file.type,
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      console.error("Supabase upload error:", uploadError);
      throw uploadError;
    }

    // Return the path, not a public URL. The report detail page will
    // generate a short-lived signed URL from this path at render time.
    return NextResponse.json({ path: filePath });
  } catch (error) {
    console.error("Upload processing error:", error);
    return NextResponse.json(
      { error: "Failed to process and upload file." },
      { status: 500 }
    );
  }
}
