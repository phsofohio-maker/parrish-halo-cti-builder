import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit-logger";
import { requireSession, requireAction, isErrorResponse } from "@/lib/api-helpers";

export async function GET(req: NextRequest) {
  const sessionOrError = await requireSession();
  if (isErrorResponse(sessionOrError)) return sessionOrError;
  const session = sessionOrError;

  const accessErr = requireAction(session, "view_audit_log");
  if (accessErr) return accessErr;

  const url = new URL(req.url);
  const userId = url.searchParams.get("userId");
  const resourceType = url.searchParams.get("resourceType");
  const from = url.searchParams.get("from");
  const to = url.searchParams.get("to");
  const limit = Math.min(parseInt(url.searchParams.get("limit") ?? "100", 10) || 100, 1000);

  const events = await prisma.auditEvent.findMany({
    where: {
      organizationId: session.organizationId,
      ...(userId ? { userId } : {}),
      ...(resourceType ? { resourceType } : {}),
      ...(from || to
        ? {
            timestamp: {
              ...(from ? { gte: new Date(from) } : {}),
              ...(to ? { lte: new Date(to) } : {}),
            },
          }
        : {}),
    },
    orderBy: { timestamp: "desc" },
    take: limit,
  });

  await logAudit({
    userId: session.userId,
    organizationId: session.organizationId,
    action: "VIEW_AUDIT_LOG",
    resourceType: "audit_event",
    metadata: { count: events.length, filters: { userId, resourceType, from, to } },
  });

  return NextResponse.json({ events, count: events.length });
}
