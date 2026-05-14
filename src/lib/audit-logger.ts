import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";

// ============================================================
// AUDIT LOGGER
// AuditEvent is append-only at the application layer.
// Every PHI access and data mutation must go through logAudit().
// ============================================================

export type AuditAction =
  | "LOGIN_SUCCESS"
  | "LOGIN_FAIL"
  | "LOGOUT"
  | "VIEW_PATIENT"
  | "LIST_PATIENTS"
  | "UPDATE_PATIENT"
  | "DELETE_PATIENT"
  | "SCORE_DOCUMENT"
  | "RUN_SCRUB"
  | "RUN_ELIGIBILITY"
  | "CALL_AI"
  | "UPLOAD_FILE"
  | "DOWNLOAD_FILE"
  | "DELETE_FILE"
  | "EXPORT_DATA"
  | "VIEW_AUDIT_LOG";

export interface LogAuditInput {
  userId?: string | null;
  organizationId: string;
  action: AuditAction;
  resourceType: string;
  resourceId?: string | null;
  metadata?: Record<string, unknown>;
}

export async function logAudit(input: LogAuditInput): Promise<void> {
  try {
    await prisma.auditEvent.create({
      data: {
        userId: input.userId ?? null,
        organizationId: input.organizationId,
        action: input.action,
        resourceType: input.resourceType,
        resourceId: input.resourceId ?? null,
        metadata: input.metadata
          ? (input.metadata as Prisma.InputJsonValue)
          : Prisma.JsonNull,
      },
    });
  } catch (err) {
    // Audit failures must not break the user's request. Surface to stderr for ops.
    console.error("[audit-logger] failed to write AuditEvent", err);
  }
}
