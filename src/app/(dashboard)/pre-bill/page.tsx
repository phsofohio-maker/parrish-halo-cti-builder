"use client";

import React, { useState } from "react";
import { Card, Badge, ScoreBar, StatusDot, PageHeader } from "@/components/ui";
import { DEMO_PATIENTS } from "@/lib/demo-data";
import { VALIDATION_POINTS, LCD_CATEGORIES, type Patient, type ValidationPoint } from "@/types";
import { useHipaaMode } from "@/components/layout/AppShell";
import { CheckCircle2, XCircle, AlertCircle, Play, RotateCcw } from "lucide-react";

function maskName(p: Patient, h: boolean) {
  return h ? `${p.firstName[0]}. ${p.lastName[0]}.` : `${p.firstName} ${p.lastName}`;
}

// Simulated validation results based on patient demo data
function simulateValidation(patient: Patient): Record<ValidationPoint, { passed: boolean; score: number; detail: string }> {
  const risk = patient.complianceStatus;
  const basePass = risk === "compliant" ? 0.9 : risk === "at_risk" ? 0.65 : risk === "critical" ? 0.4 : 0.5;

  const points: ValidationPoint[] = ["face_to_face", "cti_present", "plan_of_care", "attending_physician", "lcd_criteria", "documentation_complete", "billing_codes"];

  const results: Record<string, { passed: boolean; score: number; detail: string }> = {};
  points.forEach((p, i) => {
    const passed = Math.random() < basePass + (i * 0.02);
    results[p] = {
      passed,
      score: passed ? VALIDATION_POINTS[p].weight * 100 : 0,
      detail: passed
        ? `${VALIDATION_POINTS[p].label} verified and current`
        : `${VALIDATION_POINTS[p].label} — missing or expired documentation`,
    };
  });
  return results as Record<ValidationPoint, { passed: boolean; score: number; detail: string }>;
}

export default function PreBillPage() {
  const hipaaMode = useHipaaMode();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [scrubResults, setScrubResults] = useState<Record<string, ReturnType<typeof simulateValidation>>>({});

  const activePatients = DEMO_PATIENTS.filter((p) => p.status === "active");
  const selected = selectedId ? DEMO_PATIENTS.find((p) => p.id === selectedId) : null;
  const results = selectedId ? scrubResults[selectedId] : null;

  function runScrub(patientId: string) {
    const patient = DEMO_PATIENTS.find((p) => p.id === patientId)!;
    setScrubResults((prev) => ({ ...prev, [patientId]: simulateValidation(patient) }));
  }

  function getComposite(res: Record<ValidationPoint, { passed: boolean; score: number; detail: string }>): number {
    const total = Object.values(res).reduce((sum, r) => sum + r.score, 0);
    return Math.round(total);
  }

  function getRecommendation(score: number): { label: string; variant: "success" | "warning" | "critical" } {
    if (score >= 80) return { label: "SUBMIT", variant: "success" };
    if (score >= 60) return { label: "REVIEW", variant: "warning" };
    return { label: "HOLD", variant: "critical" };
  }

  return (
    <>
      <PageHeader
        title="Pre-Bill Scrubber"
        description="7-point weighted validation engine — scrub claims before submission"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Patient Selector */}
        <div className="lg:col-span-1 space-y-2">
          <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3">Select Patient</p>
          {activePatients.map((p) => (
            <button
              key={p.id}
              onClick={() => setSelectedId(p.id)}
              className={`w-full text-left px-4 py-3 rounded-lg border transition-all text-sm ${
                selectedId === p.id
                  ? "border-sky-500 bg-sky-50 dark:bg-sky-950/30"
                  : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 bg-white dark:bg-zinc-900"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <StatusDot status={p.complianceStatus} />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-zinc-900 dark:text-zinc-100">{maskName(p, hipaaMode)}</p>
                  <p className="text-xs text-zinc-400">{LCD_CATEGORIES[p.lcdCategory].label}</p>
                </div>
                {scrubResults[p.id] && (
                  <Badge variant={getRecommendation(getComposite(scrubResults[p.id])).variant}>
                    {getComposite(scrubResults[p.id])}%
                  </Badge>
                )}
              </div>
            </button>
          ))}
        </div>

        {/* Scrub Results */}
        <div className="lg:col-span-2">
          {selected ? (
            <Card>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                    {maskName(selected, hipaaMode)}
                  </h3>
                  <p className="text-sm text-zinc-500">
                    {LCD_CATEGORIES[selected.lcdCategory].label} · {selected.certificationPeriod.replace(/_/g, " ")}
                  </p>
                </div>
                <button
                  onClick={() => runScrub(selected.id)}
                  className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors"
                >
                  {results ? <RotateCcw size={14} /> : <Play size={14} />}
                  {results ? "Re-Scrub" : "Run Scrub"}
                </button>
              </div>

              {results ? (
                <>
                  {/* Composite Score */}
                  <div className="mb-6 p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/50">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">Composite Score</p>
                      <Badge variant={getRecommendation(getComposite(results)).variant} dot>
                        {getRecommendation(getComposite(results)).label}
                      </Badge>
                    </div>
                    <ScoreBar score={getComposite(results)} size="lg" />
                  </div>

                  {/* Validation Points */}
                  <div className="space-y-3">
                    {(Object.entries(results) as [ValidationPoint, { passed: boolean; score: number; detail: string }][]).map(
                      ([key, val]) => (
                        <div
                          key={key}
                          className={`flex items-start gap-3 p-3 rounded-lg border ${
                            val.passed
                              ? "border-emerald-100 bg-emerald-50/50 dark:border-emerald-900/30 dark:bg-emerald-950/20"
                              : "border-red-100 bg-red-50/50 dark:border-red-900/30 dark:bg-red-950/20"
                          }`}
                        >
                          {val.passed ? (
                            <CheckCircle2 size={16} className="text-emerald-500 mt-0.5 shrink-0" />
                          ) : (
                            <XCircle size={16} className="text-red-500 mt-0.5 shrink-0" />
                          )}
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                                {VALIDATION_POINTS[key].label}
                              </p>
                              <span className="text-xs text-zinc-400">
                                Weight: {(VALIDATION_POINTS[key].weight * 100).toFixed(0)}%
                              </span>
                            </div>
                            <p className="text-xs text-zinc-500 mt-0.5">{val.detail}</p>
                          </div>
                        </div>
                      )
                    )}
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center h-64 text-zinc-400">
                  <AlertCircle size={32} className="mb-3" />
                  <p className="text-sm">Click &ldquo;Run Scrub&rdquo; to validate this claim</p>
                </div>
              )}
            </Card>
          ) : (
            <Card className="flex items-center justify-center h-64 text-zinc-400 text-sm">
              Select a patient to begin pre-bill validation
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
