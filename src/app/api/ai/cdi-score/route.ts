import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { scoreDocument, mapAnthropicError, isAIConfigured } from "@/lib/ai-client";
import { logAudit } from "@/lib/audit-logger";
import { requireSession, requireModule, requireRateLimit, isErrorResponse } from "@/lib/api-helpers";
import { LCD_CATEGORIES, type LCDCategory } from "@/types";

const InputSchema = z.object({
  patientId: z.string().optional(),
  documentType: z.string().min(1),
  documentText: z.string().min(20).max(40_000),
  lcdCategory: z.enum(Object.keys(LCD_CATEGORIES) as [LCDCategory, ...LCDCategory[]]),
  patientContext: z.string().max(2000).optional(),
});

export async function POST(req: NextRequest) {
  const sessionOrError = await requireSession();
  if (isErrorResponse(sessionOrError)) return sessionOrError;
  const session = sessionOrError;

  const moduleErr = requireModule(session, "cdi");
  if (moduleErr) return moduleErr;

  const rlErr = await requireRateLimit(session, "cdi-score");
  if (rlErr) return rlErr;

  if (!isAIConfigured()) {
    return NextResponse.json(
      { error: "ai_not_configured", message: "ANTHROPIC_API_KEY missing on server." },
      { status: 503 },
    );
  }

  let body: z.infer<typeof InputSchema>;
  try {
    body = InputSchema.parse(await req.json());
  } catch (err) {
    return NextResponse.json({ error: "invalid_input", details: String(err) }, { status: 400 });
  }

  try {
    const result = await scoreDocument({
      documentType: body.documentType,
      documentText: body.documentText,
      lcdCategory: body.lcdCategory,
      patientContext: body.patientContext,
    });

    await logAudit({
      userId: session.userId,
      organizationId: session.organizationId,
      action: "CALL_AI",
      resourceType: "document_score",
      resourceId: body.patientId ?? null,
      metadata: { route: "cdi-score", documentType: body.documentType, lcdCategory: body.lcdCategory, ...result.usage },
    });

    return NextResponse.json({
      score: result.score,
      issues: result.issues,
    });
  } catch (err) {
    const mapped = mapAnthropicError(err);
    await logAudit({
      userId: session.userId,
      organizationId: session.organizationId,
      action: "CALL_AI",
      resourceType: "document_score",
      metadata: { route: "cdi-score", error: mapped.code, status: mapped.status },
    });
    return NextResponse.json({ error: mapped.code, message: mapped.message }, { status: mapped.status });
  }
}
