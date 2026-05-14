import React from "react";

// ============================================================
// PARRISH HALO — Shared UI Component Library
// ============================================================

// --- Card ---
interface CardProps {
  children: React.ReactNode;
  className?: string;
  padding?: "none" | "sm" | "md" | "lg";
}

export function Card({ children, className = "", padding = "md" }: CardProps) {
  const padMap = { none: "", sm: "p-3", md: "p-5", lg: "p-7" };
  return (
    <div
      className={`bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm ${padMap[padding]} ${className}`}
    >
      {children}
    </div>
  );
}

// --- Badge ---
type BadgeVariant = "default" | "success" | "warning" | "critical" | "info" | "muted";

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
  dot?: boolean;
}

const badgeStyles: Record<BadgeVariant, string> = {
  default: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  success: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400",
  warning: "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-400",
  critical: "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-400",
  info: "bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-400",
  muted: "bg-zinc-50 text-zinc-500 dark:bg-zinc-800/50 dark:text-zinc-500",
};

const dotStyles: Record<BadgeVariant, string> = {
  default: "bg-zinc-400",
  success: "bg-emerald-500",
  warning: "bg-amber-500",
  critical: "bg-red-500",
  info: "bg-sky-500",
  muted: "bg-zinc-400",
};

export function Badge({ children, variant = "default", className = "", dot = false }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full tracking-wide ${badgeStyles[variant]} ${className}`}
    >
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${dotStyles[variant]}`} />}
      {children}
    </span>
  );
}

// --- Stat ---
interface StatProps {
  label: string;
  value: string | number;
  sublabel?: string;
  trend?: "up" | "down" | "flat";
  variant?: "default" | "success" | "warning" | "critical";
  className?: string;
}

const statAccent: Record<string, string> = {
  default: "border-l-zinc-300 dark:border-l-zinc-600",
  success: "border-l-emerald-500",
  warning: "border-l-amber-500",
  critical: "border-l-red-500",
};

export function Stat({ label, value, sublabel, variant = "default", className = "" }: StatProps) {
  return (
    <div className={`border-l-[3px] pl-4 ${statAccent[variant]} ${className}`}>
      <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1">
        {label}
      </p>
      <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
        {value}
      </p>
      {sublabel && (
        <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">{sublabel}</p>
      )}
    </div>
  );
}

// --- ScoreBar ---
interface ScoreBarProps {
  score: number;
  maxScore?: number;
  showLabel?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

function getScoreColor(pct: number): string {
  if (pct >= 80) return "bg-emerald-500";
  if (pct >= 60) return "bg-amber-500";
  return "bg-red-500";
}

function getScoreTrack(): string {
  return "bg-zinc-100 dark:bg-zinc-800";
}

export function ScoreBar({ score, maxScore = 100, showLabel = true, size = "md", className = "" }: ScoreBarProps) {
  const pct = Math.round((score / maxScore) * 100);
  const heightMap = { sm: "h-1.5", md: "h-2.5", lg: "h-3.5" };

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className={`flex-1 ${heightMap[size]} rounded-full ${getScoreTrack()} overflow-hidden`}>
        <div
          className={`h-full rounded-full ${getScoreColor(pct)} transition-all duration-500 ease-out`}
          style={{ width: `${pct}%` }}
        />
      </div>
      {showLabel && (
        <span className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 tabular-nums w-10 text-right">
          {pct}%
        </span>
      )}
    </div>
  );
}

// --- StatusDot ---
interface StatusDotProps {
  status: "compliant" | "at_risk" | "critical" | "pending";
  showLabel?: boolean;
  className?: string;
}

const statusConfig = {
  compliant: { color: "bg-emerald-500", label: "Compliant" },
  at_risk: { color: "bg-amber-500", label: "At Risk" },
  critical: { color: "bg-red-500", label: "Critical" },
  pending: { color: "bg-zinc-400", label: "Pending" },
};

export function StatusDot({ status, showLabel = false, className = "" }: StatusDotProps) {
  const config = statusConfig[status];
  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <span className={`w-2 h-2 rounded-full ${config.color}`} />
      {showLabel && (
        <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">{config.label}</span>
      )}
    </span>
  );
}

// --- PageHeader ---
interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <div className="flex items-start justify-between mb-8">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
          {title}
        </h1>
        {description && (
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400 max-w-2xl">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex items-center gap-3">{actions}</div>}
    </div>
  );
}

// --- ModuleStub (for Phase 2-4 modules) ---
interface ModuleStubProps {
  moduleName: string;
  phase: number;
  description: string;
  icon: React.ReactNode;
}

export function ModuleStub({ moduleName, phase, description, icon }: ModuleStubProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-8">
      <div className="w-16 h-16 rounded-2xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center mb-6 text-zinc-400">
        {icon}
      </div>
      <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100 mb-2">{moduleName}</h2>
      <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-md mb-4">{description}</p>
      <Badge variant="muted">Phase {phase} — In Development</Badge>
    </div>
  );
}
