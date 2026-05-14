"use client";

import React, { useMemo, useState } from "react";
import { Card, Badge, ScoreBar, StatusDot, PageHeader } from "@/components/ui";
import { DEMO_PATIENTS, DEMO_DOCUMENT_SCORES } from "@/lib/demo-data";
import {
  DOCUMENT_TYPES,
  LCD_CATEGORIES,
  type DocumentType,
  type DocumentIssue,
  type DocumentScore,
  type Patient,
} from "@/types";
import { useHipaaMode } from "@/components/layout/AppShell";
import { ChevronDown, ChevronRight, FileText, Lightbulb, AlertCircle } from "lucide-react";

function maskName(p: Patient, h: boolean) {
  return h ? `${p.firstName[0]}. ${p.lastName[0]}.` : `${p.firstName} ${p.lastName}`;
}

const ISSUE_CATEGORY_LABELS: Record<DocumentIssue["category"], string> = {
  improvement_language: "Improvement Language",
  contradiction: "Contradiction",
  missing_element: "Missing Element",
  lcd_gap: "LCD Compliance Gap",
  formatting: "Formatting",
};

const SEVERITY_VARIANT: Record<DocumentIssue["severity"], "critical" | "warning" | "info"> = {
  critical: "critical",
  warning: "warning",
  info: "info",
};

const DOC_TYPE_ORDER: DocumentType[] = [
  "cti",
  "plan_of_care",
  "nursing_assessment",
  "aide_notes",
  "social_work",
  "spiritual_care",
  "volunteer",
];

// Deterministic pseudo-random so re-renders don't reshuffle scores.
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

function simulateScores(patient: Patient): DocumentScore[] {
  if (patient.complianceStatus === "pending") return [];

  const ranges: Record<Exclude<Patient["complianceStatus"], "pending">, [number, number]> = {
    compliant: [75, 95],
    at_risk: [55, 80],
    critical: [30, 65],
  };
  const [min, max] = ranges[patient.complianceStatus];
  const rand = seeded(patient.id);

  return DOC_TYPE_ORDER.map((docType) => {
    const score = Math.round(min + rand() * (max - min));
    return {
      id: `sim-${patient.id}-${docType}`,
      patientId: patient.id,
      documentType: docType,
      score,
      maxScore: 100,
      issues: [],
      scoredAt: patient.lastUpdated,
      scoredBy: "ai" as const,
    };
  });
}

function getScoresForPatient(patient: Patient): DocumentScore[] {
  const real = DEMO_DOCUMENT_SCORES.filter((s) => s.patientId === patient.id);
  if (real.length > 0) {
    return DOC_TYPE_ORDER
      .map((dt) => real.find((s) => s.documentType === dt))
      .filter((s): s is DocumentScore => Boolean(s));
  }
  return simulateScores(patient);
}

function computeComposite(scores: DocumentScore[]): number {
  if (scores.length === 0) return 0;
  const weighted = scores.reduce((sum, s) => {
    const w = DOCUMENT_TYPES[s.documentType].weight;
    return sum + (s.score / s.maxScore) * 100 * w;
  }, 0);
  return Math.round(weighted);
}

export default function CDIPage() {
  const hipaaMode = useHipaaMode();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [expandedDoc, setExpandedDoc] = useState<string | null>(null);

  const activePatients = DEMO_PATIENTS.filter((p) => p.status === "active");
  const selected = selectedId ? DEMO_PATIENTS.find((p) => p.id === selectedId) : null;

  const scoresByPatient = useMemo(() => {
    const map: Record<string, DocumentScore[]> = {};
    for (const p of activePatients) {
      map[p.id] = getScoresForPatient(p);
    }
    return map;
  }, [activePatients]);

  const selectedScores = selected ? scoresByPatient[selected.id] : [];
  const composite = selected ? computeComposite(selectedScores) : 0;

  return (
    <>
      <PageHeader
        title="CDI Engine"
        description="Clinical Documentation Integrity — 7-document weighted scoring with issue drill-down"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Patient selector */}
        <div className="lg:col-span-1 space-y-2">
          <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3">
            Select Patient
          </p>
          {activePatients.map((p) => {
            const scores = scoresByPatient[p.id];
            const comp = computeComposite(scores);
            const hasScores = scores.length > 0;
            return (
              <button
                key={p.id}
                onClick={() => {
                  setSelectedId(p.id);
                  setExpandedDoc(null);
                }}
                className={`w-full text-left px-4 py-3 rounded-lg border transition-all text-sm ${
                  selectedId === p.id
                    ? "border-sky-500 bg-sky-50 dark:bg-sky-950/30"
                    : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 bg-white dark:bg-zinc-900"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <StatusDot status={p.complianceStatus} />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-zinc-900 dark:text-zinc-100">
                      {maskName(p, hipaaMode)}
                    </p>
                    <p className="text-xs text-zinc-400">{LCD_CATEGORIES[p.lcdCategory].label}</p>
                  </div>
                  {hasScores ? (
                    <Badge
                      variant={comp >= 80 ? "success" : comp >= 60 ? "warning" : "critical"}
                    >
                      {comp}%
                    </Badge>
                  ) : (
                    <Badge variant="muted">Pending</Badge>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Scoring detail */}
        <div className="lg:col-span-2">
          {selected ? (
            <Card>
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                    {maskName(selected, hipaaMode)}
                  </h3>
                  <p className="text-sm text-zinc-500">
                    {LCD_CATEGORIES[selected.lcdCategory].label} ·{" "}
                    {selected.certificationPeriod.replace(/_/g, " ")} · ID:{" "}
                    {hipaaMode ? "••••" : selected.id}
                  </p>
                </div>
              </div>

              {selectedScores.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 text-zinc-400">
                  <AlertCircle size={32} className="mb-3" />
                  <p className="text-sm">Not yet scored — referral in initial review</p>
                </div>
              ) : (
                <>
                  {/* Composite */}
                  <div className="mb-6 p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/50">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                        Weighted CDI Composite
                      </p>
                      <Badge
                        variant={
                          composite >= 80 ? "success" : composite >= 60 ? "warning" : "critical"
                        }
                        dot
                      >
                        {composite >= 80
                          ? "COMPLIANT"
                          : composite >= 60
                          ? "AT RISK"
                          : "CRITICAL"}
                      </Badge>
                    </div>
                    <ScoreBar score={composite} size="lg" />
                  </div>

                  {/* Document type breakdown */}
                  <div className="space-y-2">
                    {selectedScores.map((doc) => {
                      const meta = DOCUMENT_TYPES[doc.documentType];
                      const isExpanded = expandedDoc === doc.id;
                      const hasIssues = doc.issues.length > 0;
                      return (
                        <div
                          key={doc.id}
                          className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900"
                        >
                          <button
                            onClick={() => setExpandedDoc(isExpanded ? null : doc.id)}
                            disabled={!hasIssues}
                            className={`w-full flex items-center gap-3 px-4 py-3 text-left ${
                              hasIssues
                                ? "hover:bg-zinc-50 dark:hover:bg-zinc-800/50 cursor-pointer"
                                : "cursor-default"
                            }`}
                          >
                            <FileText size={16} className="text-zinc-400 shrink-0" />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                                  {meta.label}
                                </p>
                                <span className="text-xs text-zinc-400">
                                  Weight {(meta.weight * 100).toFixed(0)}%
                                </span>
                                {hasIssues && (
                                  <Badge
                                    variant={
                                      doc.issues.some((i) => i.severity === "critical")
                                        ? "critical"
                                        : doc.issues.some((i) => i.severity === "warning")
                                        ? "warning"
                                        : "info"
                                    }
                                  >
                                    {doc.issues.length}{" "}
                                    {doc.issues.length === 1 ? "issue" : "issues"}
                                  </Badge>
                                )}
                              </div>
                              <div className="mt-1.5">
                                <ScoreBar score={doc.score} maxScore={doc.maxScore} size="sm" />
                              </div>
                            </div>
                            {hasIssues &&
                              (isExpanded ? (
                                <ChevronDown size={16} className="text-zinc-400 shrink-0" />
                              ) : (
                                <ChevronRight size={16} className="text-zinc-400 shrink-0" />
                              ))}
                          </button>

                          {isExpanded && hasIssues && (
                            <div className="border-t border-zinc-100 dark:border-zinc-800 px-4 py-3 space-y-3 bg-zinc-50/50 dark:bg-zinc-800/20">
                              {doc.issues.map((issue) => (
                                <div
                                  key={issue.id}
                                  className="rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3"
                                >
                                  <div className="flex items-center gap-2 mb-1.5">
                                    <Badge variant={SEVERITY_VARIANT[issue.severity]} dot>
                                      {issue.severity.toUpperCase()}
                                    </Badge>
                                    <span className="text-xs text-zinc-500">
                                      {ISSUE_CATEGORY_LABELS[issue.category]}
                                    </span>
                                  </div>
                                  <p className="text-sm text-zinc-700 dark:text-zinc-300">
                                    {issue.description}
                                  </p>
                                  {issue.suggestion && (
                                    <div className="mt-2 flex items-start gap-2 rounded-md bg-sky-50 dark:bg-sky-950/30 px-3 py-2">
                                      <Lightbulb
                                        size={14}
                                        className="text-sky-600 mt-0.5 shrink-0"
                                      />
                                      <p className="text-xs text-sky-900 dark:text-sky-300">
                                        {issue.suggestion}
                                      </p>
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </Card>
          ) : (
            <Card className="flex items-center justify-center h-64 text-zinc-400 text-sm">
              Select a patient to view CDI document scoring
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
