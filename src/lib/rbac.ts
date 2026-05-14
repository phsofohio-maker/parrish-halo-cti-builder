import type { ModuleId, UserRole } from "@/types";

// ============================================================
// Role-Based Access Control
// Maps each role to the modules and actions it may use.
// Matches the RBAC table in PHASE-1B.md.
// ============================================================

const ROLE_MODULES: Record<UserRole, ReadonlySet<ModuleId> | "all"> = {
  admin: "all",
  compliance_officer: new Set<ModuleId>([
    "dashboard",
    "census",
    "pre_bill",
    "cdi",
    "eligibility",
    "cti_builder",
    "narrative",
    "audit",
    "financial",
    "training",
    "qapi",
  ]),
  clinician: new Set<ModuleId>(["dashboard", "census", "cdi", "cti_builder"]),
  read_only: new Set<ModuleId>(["dashboard", "census"]),
};

export type Action =
  | "view"
  | "edit"
  | "run_ai"
  | "export"
  | "manage_users"
  | "view_audit_log";

const ROLE_ACTIONS: Record<UserRole, ReadonlySet<Action>> = {
  admin: new Set<Action>(["view", "edit", "run_ai", "export", "manage_users", "view_audit_log"]),
  compliance_officer: new Set<Action>(["view", "edit", "run_ai", "export", "view_audit_log"]),
  clinician: new Set<Action>(["view", "edit", "run_ai"]),
  read_only: new Set<Action>(["view"]),
};

export function canAccessModule(role: UserRole, moduleId: ModuleId): boolean {
  const allowed = ROLE_MODULES[role];
  if (allowed === "all") return true;
  return allowed.has(moduleId);
}

export function canPerformAction(role: UserRole, action: Action): boolean {
  return ROLE_ACTIONS[role].has(action);
}
