import { describe, it, expect } from "vitest";
import { DEMO_PATIENTS, DEMO_DOCUMENT_SCORES, getCensusMetrics } from "@/lib/demo-data";
import { LCD_CATEGORIES, DOCUMENT_TYPES, type Patient } from "@/types";

describe("demo-data shape", () => {
  it("every patient has a valid LCD category", () => {
    for (const p of DEMO_PATIENTS) {
      expect(LCD_CATEGORIES[p.lcdCategory]).toBeDefined();
    }
  });

  it("every patient's status is one of the allowed values", () => {
    const allowed: Patient["status"][] = ["active", "discharged", "revoked", "deceased"];
    for (const p of DEMO_PATIENTS) {
      expect(allowed).toContain(p.status);
    }
  });

  it("every patient's compliance status is one of the allowed values", () => {
    const allowed: Patient["complianceStatus"][] = ["compliant", "at_risk", "critical", "pending"];
    for (const p of DEMO_PATIENTS) {
      expect(allowed).toContain(p.complianceStatus);
    }
  });

  it("every document score references a known document type", () => {
    for (const s of DEMO_DOCUMENT_SCORES) {
      expect(DOCUMENT_TYPES[s.documentType]).toBeDefined();
      expect(s.score).toBeGreaterThanOrEqual(0);
      expect(s.score).toBeLessThanOrEqual(s.maxScore);
    }
  });
});

describe("getCensusMetrics", () => {
  it("counts active patients across compliance buckets", () => {
    const m = getCensusMetrics(DEMO_PATIENTS);
    const sum = m.compliant + m.atRisk + m.critical + m.pending;
    expect(sum).toBe(m.totalCensus);
  });

  it("returns integer averages for CDI and pre-bill", () => {
    const m = getCensusMetrics(DEMO_PATIENTS);
    expect(Number.isInteger(m.avgCdi)).toBe(true);
    expect(Number.isInteger(m.avgPreBill)).toBe(true);
    expect(m.avgCdi).toBeGreaterThan(0);
    expect(m.avgPreBill).toBeGreaterThan(0);
  });
});
