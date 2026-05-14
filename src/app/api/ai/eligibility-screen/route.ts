import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { screenEligibility, mapAnthropicError, isAIConfigured } from "@/lib/ai-client";
import { logAudit } from "@/lib/audit-logger";
import { prisma } from "@/lib/prisma";
import { requireSession, requireModule, requireRateLimit, isErrorResponse } from "@/lib/api-helpers";
import { LCD_CATEGORIES, type LCDCategory } from "@/types";

const InputSchema = z.object({
  patientId: z.string().optional(),
  referralText: z.string().min(50).max(60_000),
  lcdCategory: z.enum(Object.keys(LCD_CATEGORIES) as [LCDCategory, ...LCDCategory[]]),
});

export async function POST(req: NextRequest) {
  const sessionOrError = await requireSession();
  if (isErrorResponse(sessionOrError)) return sessionOrError;
  const session = sessionOrError;

  const moduleErr = requireModule(session, "eligibility");
  if (moduleErr) return moduleErr;

  const rlErr = await requireRateLimit(session, "eligibility-screen");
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
    const result = await screenEligibility({
      lcdCategory: body.lcdCategory,
      referralText: body.referralText,
    });

    const screening = await prisma.eligibilityScreening.create({
      data: {
        patientId: body.patientId ?? null,
        lcdCategory: body.lcdCategory,
        eligibilityResult: result.eligibilityResult,
        confidenceScore: result.confidenceScore,
        extractedData: result.extractedData as object,
        organizationId: session.organizationId,
        criteria: {
          create: result.criteria.map((c) => ({
            criterion: c.criterion,
            met: c.met,
            evidence: c.evidence ?? null,
          })),
        },
      },
    });

    await logAudit({
      userId: session.userId,
      organizationId: session.organizationId,
      action: "RUN_ELIGIBILITY",
      resourceType: "eligibility_screening",
      resourceId: screening.id,
      metadata: { route: "eligibility-screen", lcdCategory: body.lcdCategory, ...result.usage },
    });

    return NextResponse.json({
      id: screening.id,
      eligibilityResult: result.eligibilityResult,
      confidenceScore: result.confidenceScore,
      extractedData: result.extractedData,
      criteria: result.criteria,
    });
  } catch (err) {
    const mapped = mapAnthropicError(err);
    await logAudit({
      userId: session.userId,
      organizationId: session.organizationId,
      action: "RUN_ELIGIBILITY",
      resourceType: "eligibility_screening",
      metadata: { route: "eligibility-screen", error: mapped.code, status: mapped.status },
    });
    return NextResponse.json({ error: mapped.code, message: mapped.message }, { status: mapped.status });
  }
}
