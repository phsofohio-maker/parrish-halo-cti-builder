"use client";

import React, { useState } from "react";
import { Card, Badge, PageHeader } from "@/components/ui";
import { ELIGIBILITY_TEMPLATES } from "@/lib/demo-data";
import { LCD_CATEGORIES, type LCDCategory } from "@/types";
import {
  UploadCloud,
  FileText,
  CheckCircle2,
  XCircle,
  Loader2,
  ScanSearch,
  RotateCcw,
} from "lucide-react";

type ScreeningResult = {
  lcdCategory: LCDCategory;
  fileName: string;
  extractedData: Record<string, string>;
  criteria: { criterion: string; met: boolean }[];
  metCount: number;
  totalCount: number;
  confidenceScore: number;
  determination: "eligible" | "not_eligible" | "insufficient_data";
};

function getConfidenceVariant(score: number): "success" | "warning" | "critical" {
  if (score >= 85) return "success";
  if (score >= 60) return "warning";
  return "critical";
}

function getConfidenceBarColor(score: number): string {
  if (score >= 85) return "bg-emerald-500";
  if (score >= 60) return "bg-amber-500";
  return "bg-red-500";
}

function getDeterminationLabel(d: ScreeningResult["determination"]): {
  label: string;
  variant: "success" | "warning" | "critical";
} {
  if (d === "eligible") return { label: "ELIGIBLE", variant: "success" };
  if (d === "not_eligible") return { label: "NOT ELIGIBLE", variant: "critical" };
  return { label: "INSUFFICIENT DATA", variant: "warning" };
}

// Deterministic per file/category so repeated screenings of the same combo are stable.
function seeded(seed: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return ((h >>> 0) % 100000) / 100000;
  };
}

function runScreening(category: LCDCategory, fileName: string): ScreeningResult {
  const template = ELIGIBILITY_TEMPLATES[category];
  const rand = seeded(`${fileName}-${category}`);

  // 65–95% of criteria met for plausible eligibility distribution
  const criteria = template.criteria.map((c) => ({
    criterion: c,
    met: rand() > 0.3,
  }));
  const metCount = criteria.filter((c) => c.met).length;
  const totalCount = criteria.length;
  const metPct = (metCount / totalCount) * 100;

  // Confidence reflects how decisive the screening is: high when nearly all met or nearly none met.
  const decisiveness = Math.abs(metPct - 50) / 50; // 0 = ambiguous, 1 = decisive
  const confidenceScore = Math.round(55 + decisiveness * 40 + rand() * 5);

  let determination: ScreeningResult["determination"];
  if (confidenceScore < 60) determination = "insufficient_data";
  else if (metPct >= 70) determination = "eligible";
  else determination = "not_eligible";

  return {
    lcdCategory: category,
    fileName,
    extractedData: template.extractedData,
    criteria,
    metCount,
    totalCount,
    confidenceScore,
    determination,
  };
}

export default function EligibilityPage() {
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [category, setCategory] = useState<LCDCategory | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ScreeningResult | null>(null);

  function handleSimulatedUpload(name?: string) {
    setUploadedFile(name ?? "referral-document.pdf");
    setResult(null);
  }

  function handleDrop(e: React.DragEvent<HTMLLabelElement>) {
    e.preventDefault();
    setDragActive(false);
    const fileName = e.dataTransfer.files?.[0]?.name ?? "referral-document.pdf";
    handleSimulatedUpload(fileName);
  }

  function handleFileInput(e: React.ChangeEvent<HTMLInputElement>) {
    const fileName = e.target.files?.[0]?.name;
    handleSimulatedUpload(fileName);
  }

  function handleScreen() {
    if (!uploadedFile || !category) return;
    setLoading(true);
    setResult(null);
    setTimeout(() => {
      setResult(runScreening(category, uploadedFile));
      setLoading(false);
    }, 1200);
  }

  function handleReset() {
    setUploadedFile(null);
    setCategory(null);
    setResult(null);
    setLoading(false);
  }

  const canScreen = uploadedFile && category && !loading;

  return (
    <>
      <PageHeader
        title="Eligibility Screener"
        description="AI-powered referral analysis and LCD eligibility determination"
        actions={
          (uploadedFile || result) && (
            <button
              onClick={handleReset}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 border border-zinc-200 dark:border-zinc-700 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-900"
            >
              <RotateCcw size={12} />
              Reset
            </button>
          )
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Upload + Category */}
        <div className="space-y-6">
          <Card>
            <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-3">
              1. Upload Referral Document
            </p>
            <label
              htmlFor="referral-upload"
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              className={`flex flex-col items-center justify-center text-center p-8 rounded-xl border-2 border-dashed cursor-pointer transition-colors ${
                dragActive
                  ? "border-sky-500 bg-sky-50 dark:bg-sky-950/30"
                  : uploadedFile
                  ? "border-emerald-300 bg-emerald-50/50 dark:border-emerald-900 dark:bg-emerald-950/20"
                  : "border-zinc-300 dark:border-zinc-700 hover:border-zinc-400 dark:hover:border-zinc-600 bg-zinc-50 dark:bg-zinc-900/40"
              }`}
            >
              {uploadedFile ? (
                <>
                  <FileText size={28} className="text-emerald-600 mb-2" />
                  <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    {uploadedFile}
                  </p>
                  <p className="text-xs text-zinc-500 mt-1">Click to replace</p>
                </>
              ) : (
                <>
                  <UploadCloud size={28} className="text-zinc-400 mb-2" />
                  <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                    Drop referral document here or click to browse
                  </p>
                  <p className="text-xs text-zinc-400 mt-1">PDF, DOCX, or scanned image</p>
                </>
              )}
              <input
                id="referral-upload"
                type="file"
                className="hidden"
                accept=".pdf,.docx,.png,.jpg,.jpeg"
                onChange={handleFileInput}
              />
            </label>
          </Card>

          <Card>
            <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-3">
              2. Select LCD Category
            </p>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(LCD_CATEGORIES) as LCDCategory[]).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`text-left px-3 py-2.5 rounded-lg border text-xs transition-all ${
                    category === cat
                      ? "border-sky-500 bg-sky-50 dark:bg-sky-950/30"
                      : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 bg-white dark:bg-zinc-900"
                  }`}
                >
                  <p className="font-medium text-zinc-900 dark:text-zinc-100">
                    {LCD_CATEGORIES[cat].label}
                  </p>
                  <p className="text-[11px] text-zinc-400 mt-0.5">{LCD_CATEGORIES[cat].icd10}</p>
                </button>
              ))}
            </div>
          </Card>

          <button
            onClick={handleScreen}
            disabled={!canScreen}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 disabled:bg-zinc-300 dark:disabled:bg-zinc-700 disabled:cursor-not-allowed rounded-lg transition-colors"
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Screening...
              </>
            ) : (
              <>
                <ScanSearch size={16} />
                Screen Eligibility
              </>
            )}
          </button>
        </div>

        {/* Right: Results */}
        <div>
          {loading ? (
            <Card className="flex flex-col items-center justify-center h-96 text-zinc-400">
              <Loader2 size={32} className="animate-spin mb-3 text-sky-500" />
              <p className="text-sm">Extracting clinical data and evaluating LCD criteria…</p>
            </Card>
          ) : result ? (
            <Card>
              {/* Determination header */}
              <div className="flex items-center justify-between mb-5">
                <div>
                  <Badge variant={getDeterminationLabel(result.determination).variant} dot>
                    {getDeterminationLabel(result.determination).label}
                  </Badge>
                  <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mt-2">
                    {LCD_CATEGORIES[result.lcdCategory].label}
                  </h3>
                  <p className="text-xs text-zinc-500">
                    ICD-10: {LCD_CATEGORIES[result.lcdCategory].icd10} · Source:{" "}
                    {result.fileName}
                  </p>
                </div>
              </div>

              {/* Confidence */}
              <div className="mb-5 p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/50">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    AI Confidence
                  </p>
                  <Badge variant={getConfidenceVariant(result.confidenceScore)}>
                    {result.confidenceScore}%
                  </Badge>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-2.5 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${getConfidenceBarColor(
                        result.confidenceScore
                      )} transition-all duration-500`}
                      style={{ width: `${result.confidenceScore}%` }}
                    />
                  </div>
                </div>
                <p className="text-xs text-zinc-500 mt-2">
                  {result.confidenceScore >= 85
                    ? "High confidence — determination ready for clinician sign-off."
                    : result.confidenceScore >= 60
                    ? "Moderate confidence — recommend secondary clinician review."
                    : "Low confidence — additional documentation required before determination."}
                </p>
              </div>

              {/* Extracted Data */}
              <div className="mb-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">
                  Extracted Clinical Data
                </p>
                <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 divide-y divide-zinc-100 dark:divide-zinc-800">
                  {Object.entries(result.extractedData).map(([key, value]) => (
                    <div key={key} className="flex items-start gap-3 px-3 py-2">
                      <span className="text-xs font-medium text-zinc-500 w-40 shrink-0">
                        {key}
                      </span>
                      <span className="text-xs text-zinc-700 dark:text-zinc-300 flex-1">
                        {value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Criteria checklist */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    LCD Criteria
                  </p>
                  <span className="text-xs text-zinc-500">
                    {result.metCount} of {result.totalCount} met
                  </span>
                </div>
                <div className="space-y-2">
                  {result.criteria.map((c, i) => (
                    <div
                      key={i}
                      className={`flex items-start gap-2.5 p-2.5 rounded-md border text-xs ${
                        c.met
                          ? "border-emerald-100 bg-emerald-50/40 dark:border-emerald-900/30 dark:bg-emerald-950/20"
                          : "border-red-100 bg-red-50/40 dark:border-red-900/30 dark:bg-red-950/20"
                      }`}
                    >
                      {c.met ? (
                        <CheckCircle2
                          size={14}
                          className="text-emerald-500 mt-0.5 shrink-0"
                        />
                      ) : (
                        <XCircle size={14} className="text-red-500 mt-0.5 shrink-0" />
                      )}
                      <span className="text-zinc-700 dark:text-zinc-300">{c.criterion}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          ) : (
            <Card className="flex flex-col items-center justify-center h-96 text-zinc-400 text-center px-8">
              <ScanSearch size={32} className="mb-3" />
              <p className="text-sm">
                Upload a referral document and select an LCD category to begin screening.
              </p>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
