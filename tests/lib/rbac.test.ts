import { describe, it, expect } from "vitest";
import { canAccessModule, canPerformAction } from "@/lib/rbac";

describe("canAccessModule", () => {
  it("admin can access every module", () => {
    const modules = [
      "dashboard", "census", "pre_bill", "cdi", "eligibility",
      "cti_builder", "narrative", "audit", "financial", "training", "qapi",
    ] as const;
    for (const m of modules) {
      expect(canAccessModule("admin", m)).toBe(true);
    }
  });

  it("read_only can see dashboard and census but not CDI or audit", () => {
    expect(canAccessModule("read_only", "dashboard")).toBe(true);
    expect(canAccessModule("read_only", "census")).toBe(true);
    expect(canAccessModule("read_only", "cdi")).toBe(false);
    expect(canAccessModule("read_only", "audit")).toBe(false);
  });

  it("clinician can use CDI and CTI Builder but not audit defense", () => {
    expect(canAccessModule("clinician", "cdi")).toBe(true);
    expect(canAccessModule("clinician", "cti_builder")).toBe(true);
    expect(canAccessModule("clinician", "audit")).toBe(false);
    expect(canAccessModule("clinician", "financial")).toBe(false);
  });

  it("compliance_officer can access all clinical and audit modules", () => {
    expect(canAccessModule("compliance_officer", "cdi")).toBe(true);
    expect(canAccessModule("compliance_officer", "audit")).toBe(true);
    expect(canAccessModule("compliance_officer", "financial")).toBe(true);
  });
});

describe("canPerformAction", () => {
  it("only admin can manage users", () => {
    expect(canPerformAction("admin", "manage_users")).toBe(true);
    expect(canPerformAction("compliance_officer", "manage_users")).toBe(false);
    expect(canPerformAction("clinician", "manage_users")).toBe(false);
    expect(canPerformAction("read_only", "manage_users")).toBe(false);
  });

  it("read_only cannot run AI or edit", () => {
    expect(canPerformAction("read_only", "view")).toBe(true);
    expect(canPerformAction("read_only", "edit")).toBe(false);
    expect(canPerformAction("read_only", "run_ai")).toBe(false);
  });

  it("admin and compliance_officer can view the audit log; clinician cannot", () => {
    expect(canPerformAction("admin", "view_audit_log")).toBe(true);
    expect(canPerformAction("compliance_officer", "view_audit_log")).toBe(true);
    expect(canPerformAction("clinician", "view_audit_log")).toBe(false);
  });
});
