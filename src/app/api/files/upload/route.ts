import { NextResponse, type NextRequest } from "next/server";
import { getFileStorage } from "@/lib/file-storage";
import { logAudit } from "@/lib/audit-logger";
import { requireSession, isErrorResponse } from "@/lib/api-helpers";

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

const ALLOWED_MIME = new Set([
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "text/plain",
]);

export async function POST(req: NextRequest) {
  const sessionOrError = await requireSession();
  if (isErrorResponse(sessionOrError)) return sessionOrError;
  const session = sessionOrError;

  const form = await req.formData().catch(() => null);
  if (!form) {
    return NextResponse.json({ error: "invalid_form" }, { status: 400 });
  }
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "missing_file" }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "file_too_large", maxBytes: MAX_BYTES, size: file.size },
      { status: 413 },
    );
  }
  if (!ALLOWED_MIME.has(file.type)) {
    return NextResponse.json(
      { error: "unsupported_mime", mimeType: file.type, allowed: Array.from(ALLOWED_MIME) },
      { status: 415 },
    );
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const storage = getFileStorage();
    const meta = await storage.upload(buffer, {
      filename: file.name,
      mimeType: file.type,
      uploadedBy: session.userId,
      organizationId: session.organizationId,
    });

    await logAudit({
      userId: session.userId,
      organizationId: session.organizationId,
      action: "UPLOAD_FILE",
      resourceType: "file",
      resourceId: meta.fileId,
      metadata: { filename: meta.filename, mimeType: meta.mimeType, size: meta.size },
    });

    return NextResponse.json({
      fileId: meta.fileId,
      filename: meta.filename,
      mimeType: meta.mimeType,
      size: meta.size,
      uploadedAt: meta.uploadedAt,
    });
  } catch (err) {
    console.error("[files/upload] failed", err);
    return NextResponse.json({ error: "upload_failed" }, { status: 500 });
  }
}
