import { NextResponse, type NextRequest } from "next/server";
import { getFileStorage } from "@/lib/file-storage";
import { logAudit } from "@/lib/audit-logger";
import { requireSession, isErrorResponse } from "@/lib/api-helpers";

export async function GET(_req: NextRequest, ctx: { params: Promise<{ fileId: string }> }) {
  const { fileId } = await ctx.params;

  const sessionOrError = await requireSession();
  if (isErrorResponse(sessionOrError)) return sessionOrError;
  const session = sessionOrError;

  try {
    const { buffer, metadata } = await getFileStorage().download(fileId);

    if (metadata.organizationId !== session.organizationId) {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }

    await logAudit({
      userId: session.userId,
      organizationId: session.organizationId,
      action: "DOWNLOAD_FILE",
      resourceType: "file",
      resourceId: fileId,
      metadata: { filename: metadata.filename, mimeType: metadata.mimeType },
    });

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": metadata.mimeType,
        "Content-Length": String(buffer.length),
        "Content-Disposition": `attachment; filename="${encodeURIComponent(metadata.filename)}"`,
      },
    });
  } catch {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
}

export async function DELETE(_req: NextRequest, ctx: { params: Promise<{ fileId: string }> }) {
  const { fileId } = await ctx.params;

  const sessionOrError = await requireSession();
  if (isErrorResponse(sessionOrError)) return sessionOrError;
  const session = sessionOrError;

  try {
    const metadata = await getFileStorage().getMetadata(fileId);
    if (metadata.organizationId !== session.organizationId) {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }
    await getFileStorage().delete(fileId);
    await logAudit({
      userId: session.userId,
      organizationId: session.organizationId,
      action: "DELETE_FILE",
      resourceType: "file",
      resourceId: fileId,
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
}
