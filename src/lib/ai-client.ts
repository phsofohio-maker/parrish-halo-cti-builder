import Anthropic from "@anthropic-ai/sdk";
import type { LCDCategory } from "@/types";
import { ELIGIBILITY_TEMPLATES } from "@/lib/demo-data";

// ============================================================
// AI Client — Anthropic Claude API proxy
// All Anthropic calls go through here. Never imported by client components.
// ============================================================

const apiKey = process.env.ANTHROPIC_API_KEY;

// Lazy singleton — module import must not crash when key is absent
// (so the rest of the app remains usable for UI work without an Anthropic key).
let _client: Anthropic | null = null;
function getClient(): Anthropic {
  if (!apiKey) {
    throw new AIClientError("ANTHROPIC_API_KEY not configured", "config_missing", 503);
  }
  if (!_client) {
    _client = new Anthropic({ apiKey });
  }
  return _client;
}

export class AIClientError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly httpStatus: number,
  ) {
    super(message);
    this.name = "AIClientError";
  }
}

// Default models. Override per-deploy via env vars.
const MODEL_CDI = process.env.AI_MODEL_CDI ?? "claude-opus-4-7";
const MODEL_ELIGIBILITY = process.env.AI_MODEL_ELIGIBILITY ?? "claude-opus-4-7";

export interface AIUsage {
  model: string;
  inputTokens: number;
  cacheCreationInputTokens: number;
  cacheReadInputTokens: number;
  outputTokens: number;
  latencyMs: number;
  stopReason: string | null;
}

// ------------------------------------------------------------
// CDI document scoring
// ------------------------------------------------------------

const CDI_SCORING_SYSTEM = `You are a Clinical Documentation Integrity (CDI) reviewer for a hospice organization.

Your role is to score a single clinical document against LCD (Local Coverage Determination) criteria for hospice eligibility and compliance. You return a structured JSON object only — no preamble, no explanation outside the schema.

Scoring rubric (0-100 scale):
- 90-100: Documentation fully supports terminal prognosis; no remediation needed.
- 75-89:  Minor formatting or completeness issues; LCD criteria substantially met.
- 60-74:  At-risk — missing supporting evidence or unclear decline trajectory.
- 40-59:  Critical gaps; documentation does not adequately support eligibility.
- 0-39:   Severe issues; contradicts terminal prognosis or omits required elements.

Issue categories:
- improvement_language: phrases suggesting recovery or rehabilitation potential (e.g. "patient is improving")
- contradiction: statements that conflict with terminal prognosis or other documents
- missing_element: required clinical element absent (IDG note, prognosis statement, decline metrics)
- lcd_gap: LCD-specific criterion not addressed
- formatting: structural or date issues (untimely signature, missing fields)

Severity:
- critical: blocks compliance; must be remediated before submission
- warning: should be addressed in next documentation cycle
- info: best-practice suggestion

For each issue, include a concrete, actionable suggestion phrased as a documentation edit.`;

export interface ScoreDocumentInput {
  documentType: string;
  documentText: string;
  lcdCategory: LCDCategory;
  patientContext?: string;
}

export interface ScoreDocumentOutput {
  score: number;
  issues: Array<{
    severity: "critical" | "warning" | "info";
    category: "improvement_language" | "contradiction" | "missing_element" | "lcd_gap" | "formatting";
    description: string;
    suggestion: string;
  }>;
  usage: AIUsage;
}

const CDI_OUTPUT_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["score", "issues"],
  properties: {
    score: { type: "integer" },
    issues: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["severity", "category", "description", "suggestion"],
        properties: {
          severity: { type: "string", enum: ["critical", "warning", "info"] },
          category: {
            type: "string",
            enum: ["improvement_language", "contradiction", "missing_element", "lcd_gap", "formatting"],
          },
          description: { type: "string" },
          suggestion: { type: "string" },
        },
      },
    },
  },
} as const;

export async function scoreDocument(input: ScoreDocumentInput): Promise<ScoreDocumentOutput> {
  const startedAt = Date.now();
  const client = getClient();

  const userMessage = [
    `Document type: ${input.documentType}`,
    `LCD category: ${input.lcdCategory}`,
    input.patientContext ? `Patient context: ${input.patientContext}` : null,
    "",
    "Document text:",
    "---",
    input.documentText,
    "---",
  ]
    .filter(Boolean)
    .join("\n");

  const response = await client.messages.create({
    model: MODEL_CDI,
    max_tokens: 4096,
    thinking: { type: "disabled" },
    system: [
      {
        type: "text",
        text: CDI_SCORING_SYSTEM,
        cache_control: { type: "ephemeral" },
      },
    ],
    messages: [{ role: "user", content: userMessage }],
    output_config: {
      format: { type: "json_schema", schema: CDI_OUTPUT_SCHEMA },
    },
  } as Anthropic.MessageCreateParamsNonStreaming);

  const parsed = extractJson(response) as Pick<ScoreDocumentOutput, "score" | "issues">;

  return {
    score: parsed.score,
    issues: parsed.issues,
    usage: extractUsage(response, startedAt),
  };
}

// ------------------------------------------------------------
// Eligibility screening
// ------------------------------------------------------------

const ELIGIBILITY_SYSTEM = `You are a hospice eligibility screener. You analyze a referral document and determine whether the patient meets the LCD (Local Coverage Determination) criteria for the given diagnosis category.

You return a structured JSON object only — no preamble.

Confidence calibration:
- 85-100: All criteria clearly addressed in the documentation; determination is decisive.
- 60-84:  Most criteria addressed but some ambiguity or missing evidence; second clinician review recommended.
- 0-59:   Insufficient documentation; additional records needed before a determination is possible.

Eligibility result:
- eligible: ≥70% of criteria met AND confidence ≥60
- not_eligible: <70% of criteria met AND confidence ≥60
- insufficient_data: confidence <60 (regardless of criteria)

Extract clinical data fields relevant to the LCD category. Do not invent values — if a field is not in the document, use "not documented".`;

export interface ScreenEligibilityInput {
  lcdCategory: LCDCategory;
  referralText: string;
}

export interface ScreenEligibilityOutput {
  eligibilityResult: "eligible" | "not_eligible" | "insufficient_data";
  confidenceScore: number;
  extractedData: Record<string, string>;
  criteria: Array<{ criterion: string; met: boolean; evidence?: string }>;
  usage: AIUsage;
}

const ELIGIBILITY_OUTPUT_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["eligibilityResult", "confidenceScore", "extractedData", "criteria"],
  properties: {
    eligibilityResult: { type: "string", enum: ["eligible", "not_eligible", "insufficient_data"] },
    confidenceScore: { type: "integer" },
    extractedData: {
      type: "object",
      additionalProperties: { type: "string" },
    },
    criteria: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["criterion", "met"],
        properties: {
          criterion: { type: "string" },
          met: { type: "boolean" },
          evidence: { type: "string" },
        },
      },
    },
  },
} as const;

export async function screenEligibility(
  input: ScreenEligibilityInput,
): Promise<ScreenEligibilityOutput> {
  const startedAt = Date.now();
  const client = getClient();

  const template = ELIGIBILITY_TEMPLATES[input.lcdCategory];
  const criteriaList = template.criteria.map((c, i) => `${i + 1}. ${c}`).join("\n");
  const fieldList = Object.keys(template.extractedData).join(", ");

  const userMessage = [
    `LCD category: ${input.lcdCategory}`,
    "",
    "Required criteria for this LCD:",
    criteriaList,
    "",
    `Extract these fields if present: ${fieldList}`,
    "",
    "Referral document:",
    "---",
    input.referralText,
    "---",
  ].join("\n");

  const response = await client.messages.create({
    model: MODEL_ELIGIBILITY,
    max_tokens: 8192,
    thinking: { type: "adaptive" },
    output_config: { effort: "high", format: { type: "json_schema", schema: ELIGIBILITY_OUTPUT_SCHEMA } },
    system: [
      {
        type: "text",
        text: ELIGIBILITY_SYSTEM,
        cache_control: { type: "ephemeral" },
      },
    ],
    messages: [{ role: "user", content: userMessage }],
  } as Anthropic.MessageCreateParamsNonStreaming);

  const parsed = extractJson(response) as Omit<ScreenEligibilityOutput, "usage">;
  return { ...parsed, usage: extractUsage(response, startedAt) };
}

// ------------------------------------------------------------
// Helpers
// ------------------------------------------------------------

function extractJson(response: Anthropic.Message): unknown {
  for (const block of response.content) {
    if (block.type === "text") {
      try {
        return JSON.parse(block.text);
      } catch {
        throw new AIClientError(
          `AI response was not valid JSON: ${block.text.slice(0, 200)}`,
          "invalid_json",
          502,
        );
      }
    }
  }
  throw new AIClientError("AI response contained no text block", "no_content", 502);
}

function extractUsage(response: Anthropic.Message, startedAt: number): AIUsage {
  return {
    model: response.model,
    inputTokens: response.usage.input_tokens,
    cacheCreationInputTokens: response.usage.cache_creation_input_tokens ?? 0,
    cacheReadInputTokens: response.usage.cache_read_input_tokens ?? 0,
    outputTokens: response.usage.output_tokens,
    latencyMs: Date.now() - startedAt,
    stopReason: response.stop_reason,
  };
}

export function isAIConfigured(): boolean {
  return Boolean(apiKey);
}

export function mapAnthropicError(err: unknown): { status: number; message: string; code: string } {
  if (err instanceof AIClientError) {
    return { status: err.httpStatus, message: err.message, code: err.code };
  }
  if (err instanceof Anthropic.RateLimitError) {
    return { status: 429, message: "AI service rate-limited; please retry.", code: "rate_limited" };
  }
  if (err instanceof Anthropic.AuthenticationError) {
    return { status: 503, message: "AI service authentication failed.", code: "auth_failed" };
  }
  if (err instanceof Anthropic.APIError) {
    return { status: err.status ?? 502, message: err.message, code: "api_error" };
  }
  return { status: 500, message: "Unexpected AI error.", code: "unknown" };
}
