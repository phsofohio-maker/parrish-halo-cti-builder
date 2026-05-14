"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MODULES, ModuleStatus } from "@/types";
import {
  LayoutDashboard,
  Users,
  FileCheck,
  ClipboardCheck,
  ScanSearch,
  PenTool,
  BookOpenCheck,
  ShieldCheck,
  DollarSign,
  GraduationCap,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
  Shield,
  Eye,
  EyeOff,
} from "lucide-react";

// Map icon names to components
const iconMap: Record<string, React.ComponentType<{ size?: number }>> = {
  LayoutDashboard,
  Users,
  FileCheck,
  ClipboardCheck,
  ScanSearch,
  PenTool,
  BookOpenCheck,
  ShieldCheck,
  DollarSign,
  GraduationCap,
  TrendingUp,
};

const statusIndicator: Record<ModuleStatus, string> = {
  functional: "bg-emerald-500",
  prototype: "bg-amber-500",
  stub: "bg-zinc-300 dark:bg-zinc-600",
};

interface SidebarProps {
  hipaaMode: boolean;
  onHipaaModeChange: (enabled: boolean) => void;
}

export function Sidebar({ hipaaMode, onHipaaModeChange }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();

  // Group modules by phase
  const phases = [
    { phase: 1, label: "Core Platform" },
    { phase: 2, label: "Clinical Intelligence" },
    { phase: 3, label: "Financial & Audit" },
    { phase: 4, label: "Operations" },
  ];

  return (
    <aside
      className={`fixed left-0 top-0 h-screen bg-zinc-950 text-zinc-300 flex flex-col border-r border-zinc-800 transition-all duration-300 z-40 ${
        collapsed ? "w-[68px]" : "w-[260px]"
      }`}
    >
      {/* Brand */}
      <div className="flex items-center gap-3 px-4 h-16 border-b border-zinc-800 shrink-0">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sky-500 to-indigo-600 flex items-center justify-center shrink-0">
          <Shield size={16} className="text-white" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <p className="text-sm font-bold text-white tracking-wide">PARRISH HALO</p>
            <p className="text-[10px] text-zinc-500 tracking-widest uppercase">Compliance Intelligence</p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-6">
        {phases.map(({ phase, label }) => (
          <div key={phase}>
            {!collapsed && (
              <p className="text-[10px] font-semibold text-zinc-600 uppercase tracking-[0.15em] px-3 mb-2">
                {label}
              </p>
            )}
            <div className="space-y-0.5">
              {MODULES.filter((m) => m.phase === phase).map((mod) => {
                const Icon = iconMap[mod.icon] || LayoutDashboard;
                const isActive =
                  mod.path === "/"
                    ? pathname === "/"
                    : pathname.startsWith(mod.path);

                return (
                  <Link
                    key={mod.id}
                    href={mod.path}
                    className={`group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all relative ${
                      isActive
                        ? "bg-zinc-800 text-white"
                        : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50"
                    }`}
                    title={collapsed ? mod.label : undefined}
                  >
                    <Icon size={18} />
                    {!collapsed && (
                      <>
                        <span className="flex-1 truncate">{mod.label}</span>
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${statusIndicator[mod.status]}`}
                          title={mod.status}
                        />
                      </>
                    )}
                    {isActive && (
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-sky-500 rounded-r-full" />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* HIPAA Safe Mode Toggle */}
      <div className="border-t border-zinc-800 p-3 space-y-2 shrink-0">
        <button
          onClick={() => onHipaaModeChange(!hipaaMode)}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
            hipaaMode
              ? "bg-amber-500/10 text-amber-400 hover:bg-amber-500/20"
              : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50"
          }`}
          title={collapsed ? (hipaaMode ? "HIPAA Safe Mode ON" : "HIPAA Safe Mode OFF") : undefined}
        >
          {hipaaMode ? <EyeOff size={18} /> : <Eye size={18} />}
          {!collapsed && (
            <span className="flex-1 text-left">
              {hipaaMode ? "HIPAA Mode ON" : "HIPAA Safe Mode"}
            </span>
          )}
        </button>

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs text-zinc-600 hover:text-zinc-400 hover:bg-zinc-800/50 transition-all"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          {!collapsed && <span>Collapse</span>}
        </button>
      </div>
    </aside>
  );
}
