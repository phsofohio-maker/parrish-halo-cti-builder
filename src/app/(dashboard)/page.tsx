"use client";

import React from "react";
import Link from "next/link";
import { Card, Badge, Stat, ScoreBar, StatusDot, PageHeader } from "@/components/ui";
import { DEMO_PATIENTS, DEMO_ALERTS, getCensusMetrics } from "@/lib/demo-data";
import { LCD_CATEGORIES, type Patient } from "@/types";
import { useHipaaMode } from "@/components/layout/AppShell";
import {
  AlertTriangle,
  Bell,
  ArrowRight,
  Activity,
  Users,
  FileCheck,
  ClipboardCheck,
} from "lucide-react";

function maskName(patient: Patient, hipaaMode: boolean): string {
  if (!hipaaMode) return `${patient.firstName} ${patient.lastName}`;
  return `${patient.firstName[0]}. ${patient.lastName[0]}.`;
}

export default function DashboardPage() {
  const hipaaMode = useHipaaMode();
  const metrics = getCensusMetrics(DEMO_PATIENTS);
  const activePatients = DEMO_PATIENTS.filter((p) => p.status === "active");
  const unacknowledgedAlerts = DEMO_ALERTS.filter((a) => !a.acknowledged);

  return (
    <>
      <PageHeader
        title="Command Center"
        description="Real-time compliance overview across your patient census"
      />

      {/* Census Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-8">
        <Card>
          <Stat label="Active Census" value={metrics.totalCensus} />
        </Card>
        <Card>
          <Stat label="Compliant" value={metrics.compliant} variant="success" />
        </Card>
        <Card>
          <Stat label="At Risk" value={metrics.atRisk} variant="warning" />
        </Card>
        <Card>
          <Stat label="Critical" value={metrics.critical} variant="critical" />
        </Card>
        <Card>
          <Stat label="Avg CDI" value={`${metrics.avgCdi}%`} variant={metrics.avgCdi >= 80 ? "success" : "warning"} />
        </Card>
        <Card>
          <Stat label="Avg Pre-Bill" value={`${metrics.avgPreBill}%`} variant={metrics.avgPreBill >= 80 ? "success" : "warning"} />
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Alerts */}
        <Card className="lg:col-span-1" padding="none">
          <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-100 dark:border-zinc-800">
            <div className="flex items-center gap-2">
              <Bell size={16} className="text-zinc-400" />
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Active Alerts
              </h2>
            </div>
            <Badge variant={unacknowledgedAlerts.length > 0 ? "critical" : "success"} dot>
              {unacknowledgedAlerts.length}
            </Badge>
          </div>
          <div className="divide-y divide-zinc-50 dark:divide-zinc-800/50 max-h-[400px] overflow-y-auto">
            {DEMO_ALERTS.map((alert) => (
              <div
                key={alert.id}
                className={`px-5 py-3.5 ${alert.acknowledged ? "opacity-50" : ""}`}
              >
                <div className="flex items-start gap-2.5">
                  <AlertTriangle
                    size={14}
                    className={
                      alert.type === "critical"
                        ? "text-red-500 mt-0.5"
                        : alert.type === "warning"
                        ? "text-amber-500 mt-0.5"
                        : "text-sky-500 mt-0.5"
                    }
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                      {alert.title}
                    </p>
                    <p className="text-xs text-zinc-500 mt-0.5 line-clamp-2">
                      {alert.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Patient Compliance Grid */}
        <Card className="lg:col-span-2" padding="none">
          <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-100 dark:border-zinc-800">
            <div className="flex items-center gap-2">
              <Activity size={16} className="text-zinc-400" />
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Patient Compliance Grid
              </h2>
            </div>
            <Link
              href="/census"
              className="text-xs font-medium text-sky-600 hover:text-sky-500 flex items-center gap-1"
            >
              View All <ArrowRight size={12} />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-100 dark:border-zinc-800">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Patient</th>
                  <th className="text-left px-3 py-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Diagnosis</th>
                  <th className="text-left px-3 py-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Status</th>
                  <th className="text-left px-3 py-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider w-32">CDI</th>
                  <th className="text-left px-3 py-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider w-32">Pre-Bill</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-50 dark:divide-zinc-800/50">
                {activePatients.map((patient) => (
                  <tr key={patient.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-colors cursor-pointer">
                    <td className="px-5 py-3">
                      <Link href={`/census?id=${patient.id}`} className="block">
                        <p className="font-medium text-zinc-900 dark:text-zinc-100">{maskName(patient, hipaaMode)}</p>
                        <p className="text-xs text-zinc-400">{patient.icd10Primary}</p>
                      </Link>
                    </td>
                    <td className="px-3 py-3">
                      <span className="text-xs text-zinc-600 dark:text-zinc-400">{LCD_CATEGORIES[patient.lcdCategory].label}</span>
                    </td>
                    <td className="px-3 py-3">
                      <StatusDot status={patient.complianceStatus} showLabel />
                    </td>
                    <td className="px-3 py-3">
                      {patient.cdiComposite > 0 ? <ScoreBar score={patient.cdiComposite} size="sm" /> : <span className="text-xs text-zinc-400">—</span>}
                    </td>
                    <td className="px-3 py-3">
                      {patient.preBillScore > 0 ? <ScoreBar score={patient.preBillScore} size="sm" /> : <span className="text-xs text-zinc-400">—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Quick Module Links */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
        <Card className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950 flex items-center justify-center">
            <Users size={18} className="text-sky-600" />
          </div>
          <div className="flex-1">
            <p className="text-xs text-zinc-500 font-medium uppercase tracking-wider">Census</p>
            <p className="text-lg font-bold text-zinc-900 dark:text-zinc-100">{metrics.totalCensus} active</p>
          </div>
          <Link href="/census" className="text-sky-600 hover:text-sky-500"><ArrowRight size={16} /></Link>
        </Card>
        <Card className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950 flex items-center justify-center">
            <FileCheck size={18} className="text-emerald-600" />
          </div>
          <div className="flex-1">
            <p className="text-xs text-zinc-500 font-medium uppercase tracking-wider">Pre-Bill</p>
            <p className="text-lg font-bold text-zinc-900 dark:text-zinc-100">{metrics.avgPreBill}% avg</p>
          </div>
          <Link href="/pre-bill" className="text-sky-600 hover:text-sky-500"><ArrowRight size={16} /></Link>
        </Card>
        <Card className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-violet-950 flex items-center justify-center">
            <ClipboardCheck size={18} className="text-violet-600" />
          </div>
          <div className="flex-1">
            <p className="text-xs text-zinc-500 font-medium uppercase tracking-wider">CDI Engine</p>
            <p className="text-lg font-bold text-zinc-900 dark:text-zinc-100">{metrics.avgCdi}% avg</p>
          </div>
          <Link href="/cdi" className="text-sky-600 hover:text-sky-500"><ArrowRight size={16} /></Link>
        </Card>
      </div>
    </>
  );
}
