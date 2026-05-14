"use client";

import React, { useState } from "react";
import { Card, Badge, ScoreBar, StatusDot, PageHeader } from "@/components/ui";
import { DEMO_PATIENTS } from "@/lib/demo-data";
import { LCD_CATEGORIES, type Patient, type ComplianceStatus } from "@/types";
import { useHipaaMode } from "@/components/layout/AppShell";
import { Search, Filter, ChevronRight } from "lucide-react";

function maskName(p: Patient, h: boolean) {
  return h ? `${p.firstName[0]}. ${p.lastName[0]}.` : `${p.firstName} ${p.lastName}`;
}

const statusOrder: Record<ComplianceStatus, number> = { critical: 0, at_risk: 1, pending: 2, compliant: 3 };

export default function CensusPage() {
  const hipaaMode = useHipaaMode();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ComplianceStatus | "all">("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = DEMO_PATIENTS
    .filter((p) => p.status === "active")
    .filter((p) => statusFilter === "all" || p.complianceStatus === statusFilter)
    .filter((p) => {
      if (!search) return true;
      const q = search.toLowerCase();
      const name = `${p.firstName} ${p.lastName}`.toLowerCase();
      return name.includes(q) || p.icd10Primary.toLowerCase().includes(q) || LCD_CATEGORIES[p.lcdCategory].label.toLowerCase().includes(q);
    })
    .sort((a, b) => statusOrder[a.complianceStatus] - statusOrder[b.complianceStatus]);

  const selected = selectedId ? DEMO_PATIENTS.find((p) => p.id === selectedId) : null;

  return (
    <>
      <PageHeader title="Patient Census" description="Active patient list with compliance status and quick-action routing" />

      {/* Filters */}
      <div className="flex items-center gap-3 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            placeholder="Search patients, ICD-10, diagnosis..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-sm border border-zinc-200 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
          />
        </div>
        <div className="flex items-center gap-1.5">
          <Filter size={14} className="text-zinc-400" />
          {(["all", "critical", "at_risk", "compliant", "pending"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 text-xs font-medium rounded-full transition-all ${
                statusFilter === s
                  ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                  : "text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              }`}
            >
              {s === "all" ? "All" : s === "at_risk" ? "At Risk" : s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Patient List */}
        <div className="lg:col-span-2 space-y-2">
          {filtered.map((patient) => (
            <Card
              key={patient.id}
              padding="none"
              className={`cursor-pointer transition-all hover:shadow-md ${
                selectedId === patient.id ? "ring-2 ring-sky-500 shadow-md" : ""
              }`}
            >
              <button
                onClick={() => setSelectedId(patient.id)}
                className="w-full flex items-center gap-4 px-5 py-4 text-left"
              >
                <StatusDot status={patient.complianceStatus} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {maskName(patient, hipaaMode)}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {LCD_CATEGORIES[patient.lcdCategory].label} · {patient.icd10Primary}
                  </p>
                </div>
                <div className="w-24">
                  <p className="text-[10px] text-zinc-400 uppercase mb-1">CDI</p>
                  {patient.cdiComposite > 0 ? (
                    <ScoreBar score={patient.cdiComposite} size="sm" />
                  ) : (
                    <span className="text-xs text-zinc-400">Pending</span>
                  )}
                </div>
                <div className="w-24">
                  <p className="text-[10px] text-zinc-400 uppercase mb-1">Pre-Bill</p>
                  {patient.preBillScore > 0 ? (
                    <ScoreBar score={patient.preBillScore} size="sm" />
                  ) : (
                    <span className="text-xs text-zinc-400">Pending</span>
                  )}
                </div>
                <ChevronRight size={16} className="text-zinc-300 shrink-0" />
              </button>
            </Card>
          ))}
          {filtered.length === 0 && (
            <p className="text-sm text-zinc-400 text-center py-12">No patients match your filters.</p>
          )}
        </div>

        {/* Patient Detail Panel */}
        <div className="lg:col-span-1">
          {selected ? (
            <Card className="sticky top-8">
              <div className="flex items-center gap-3 mb-5">
                <StatusDot status={selected.complianceStatus} />
                <div>
                  <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                    {maskName(selected, hipaaMode)}
                  </h3>
                  <p className="text-xs text-zinc-500">ID: {hipaaMode ? "••••" : selected.id}</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-xs text-zinc-400 mb-0.5">Diagnosis</p>
                    <p className="font-medium text-zinc-700 dark:text-zinc-300">{LCD_CATEGORIES[selected.lcdCategory].label}</p>
                  </div>
                  <div>
                    <p className="text-xs text-zinc-400 mb-0.5">ICD-10</p>
                    <p className="font-medium text-zinc-700 dark:text-zinc-300">{selected.icd10Primary}</p>
                  </div>
                  <div>
                    <p className="text-xs text-zinc-400 mb-0.5">Cert Period</p>
                    <p className="font-medium text-zinc-700 dark:text-zinc-300">{selected.certificationPeriod.replace(/_/g, " ")}</p>
                  </div>
                  <div>
                    <p className="text-xs text-zinc-400 mb-0.5">Level of Care</p>
                    <p className="font-medium text-zinc-700 dark:text-zinc-300">{selected.levelOfCare.replace(/_/g, " ")}</p>
                  </div>
                  <div>
                    <p className="text-xs text-zinc-400 mb-0.5">Attending</p>
                    <p className="font-medium text-zinc-700 dark:text-zinc-300">{selected.attendingPhysician}</p>
                  </div>
                  <div>
                    <p className="text-xs text-zinc-400 mb-0.5">Hospice MD</p>
                    <p className="font-medium text-zinc-700 dark:text-zinc-300">{selected.hospicePhysician}</p>
                  </div>
                </div>

                <div className="border-t border-zinc-100 dark:border-zinc-800 pt-4 space-y-3">
                  <div>
                    <p className="text-xs text-zinc-400 mb-1.5">CDI Composite</p>
                    <ScoreBar score={selected.cdiComposite || 0} />
                  </div>
                  <div>
                    <p className="text-xs text-zinc-400 mb-1.5">Pre-Bill Score</p>
                    <ScoreBar score={selected.preBillScore || 0} />
                  </div>
                </div>

                <Badge variant={selected.complianceStatus === "compliant" ? "success" : selected.complianceStatus === "critical" ? "critical" : "warning"} dot>
                  {selected.complianceStatus === "at_risk" ? "At Risk" : selected.complianceStatus.charAt(0).toUpperCase() + selected.complianceStatus.slice(1)}
                </Badge>
              </div>
            </Card>
          ) : (
            <Card className="flex items-center justify-center h-64 text-zinc-400 text-sm">
              Select a patient to view details
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
