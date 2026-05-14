import { Patient, DocumentScore, Alert, LCDCategory } from "@/types";

// ============================================================
// DEMO DATA — Replaces hardcoded prototype data
// Will be replaced by database queries in production
// ============================================================

export const DEMO_PATIENTS: Patient[] = [
  {
    id: "pt-001",
    firstName: "Margaret",
    lastName: "Chen",
    dateOfBirth: "1938-03-15",
    admissionDate: "2026-01-10",
    lcdCategory: "alzheimers_dementia",
    icd10Primary: "G30.9",
    certificationPeriod: "recert_1",
    certStartDate: "2026-04-10",
    certEndDate: "2026-06-09",
    attendingPhysician: "Dr. Sarah Winters",
    hospicePhysician: "Dr. Robert Hale",
    levelOfCare: "routine",
    status: "active",
    complianceStatus: "compliant",
    cdiComposite: 87,
    preBillScore: 92,
    lastUpdated: "2026-05-11",
  },
  {
    id: "pt-002",
    firstName: "James",
    lastName: "Whitfield",
    dateOfBirth: "1941-11-22",
    admissionDate: "2026-02-05",
    lcdCategory: "heart_failure",
    icd10Primary: "I50.9",
    icd10Secondary: ["I25.10", "E11.9"],
    certificationPeriod: "initial",
    certStartDate: "2026-02-05",
    certEndDate: "2026-05-05",
    attendingPhysician: "Dr. Michael Torres",
    hospicePhysician: "Dr. Robert Hale",
    levelOfCare: "routine",
    status: "active",
    complianceStatus: "at_risk",
    cdiComposite: 68,
    preBillScore: 71,
    lastUpdated: "2026-05-10",
  },
  {
    id: "pt-003",
    firstName: "Dorothy",
    lastName: "Alvarez",
    dateOfBirth: "1935-07-08",
    admissionDate: "2025-11-20",
    lcdCategory: "cancer",
    icd10Primary: "C80.1",
    certificationPeriod: "recert_2",
    certStartDate: "2026-03-20",
    certEndDate: "2026-05-19",
    attendingPhysician: "Dr. Linda Park",
    hospicePhysician: "Dr. Anya Patel",
    levelOfCare: "continuous",
    status: "active",
    complianceStatus: "critical",
    cdiComposite: 52,
    preBillScore: 45,
    lastUpdated: "2026-05-12",
  },
  {
    id: "pt-004",
    firstName: "Robert",
    lastName: "Okafor",
    dateOfBirth: "1944-01-30",
    admissionDate: "2026-03-01",
    lcdCategory: "copd_lung",
    icd10Primary: "J44.1",
    icd10Secondary: ["J96.10"],
    certificationPeriod: "initial",
    certStartDate: "2026-03-01",
    certEndDate: "2026-05-30",
    attendingPhysician: "Dr. Sarah Winters",
    hospicePhysician: "Dr. Robert Hale",
    levelOfCare: "routine",
    status: "active",
    complianceStatus: "compliant",
    cdiComposite: 91,
    preBillScore: 88,
    lastUpdated: "2026-05-11",
  },
  {
    id: "pt-005",
    firstName: "Helen",
    lastName: "Novak",
    dateOfBirth: "1932-09-14",
    admissionDate: "2026-01-15",
    lcdCategory: "debility_ftt",
    icd10Primary: "R54",
    certificationPeriod: "recert_1",
    certStartDate: "2026-04-15",
    certEndDate: "2026-06-14",
    attendingPhysician: "Dr. Michael Torres",
    hospicePhysician: "Dr. Anya Patel",
    levelOfCare: "routine",
    status: "active",
    complianceStatus: "at_risk",
    cdiComposite: 73,
    preBillScore: 76,
    lastUpdated: "2026-05-09",
  },
  {
    id: "pt-006",
    firstName: "William",
    lastName: "Tanaka",
    dateOfBirth: "1940-05-03",
    admissionDate: "2025-10-12",
    lcdCategory: "stroke_cva",
    icd10Primary: "I63.9",
    certificationPeriod: "recert_3_plus",
    certStartDate: "2026-04-12",
    certEndDate: "2026-06-11",
    attendingPhysician: "Dr. Linda Park",
    hospicePhysician: "Dr. Robert Hale",
    levelOfCare: "routine",
    status: "active",
    complianceStatus: "compliant",
    cdiComposite: 84,
    preBillScore: 90,
    lastUpdated: "2026-05-12",
  },
  {
    id: "pt-007",
    firstName: "Eleanor",
    lastName: "Baptiste",
    dateOfBirth: "1937-12-28",
    admissionDate: "2026-04-01",
    lcdCategory: "renal_disease",
    icd10Primary: "N18.6",
    icd10Secondary: ["E11.22", "I12.9"],
    certificationPeriod: "initial",
    certStartDate: "2026-04-01",
    certEndDate: "2026-06-30",
    attendingPhysician: "Dr. Sarah Winters",
    hospicePhysician: "Dr. Anya Patel",
    levelOfCare: "routine",
    status: "active",
    complianceStatus: "pending",
    cdiComposite: 0,
    preBillScore: 0,
    lastUpdated: "2026-05-08",
  },
  {
    id: "pt-008",
    firstName: "Frank",
    lastName: "Morrison",
    dateOfBirth: "1943-06-17",
    admissionDate: "2026-03-15",
    lcdCategory: "liver_disease",
    icd10Primary: "K74.60",
    certificationPeriod: "initial",
    certStartDate: "2026-03-15",
    certEndDate: "2026-06-13",
    attendingPhysician: "Dr. Michael Torres",
    hospicePhysician: "Dr. Robert Hale",
    levelOfCare: "routine",
    status: "active",
    complianceStatus: "at_risk",
    cdiComposite: 65,
    preBillScore: 69,
    lastUpdated: "2026-05-10",
  },
];

export const DEMO_ALERTS: Alert[] = [
  {
    id: "alert-001",
    type: "critical",
    module: "cdi",
    title: "CDI Score Below Threshold",
    description: "Dorothy Alvarez CDI composite has dropped to 52%. Multiple document types have unresolved issues requiring immediate attention.",
    patientId: "pt-003",
    createdAt: "2026-05-12T08:30:00Z",
    acknowledged: false,
  },
  {
    id: "alert-002",
    type: "critical",
    module: "pre_bill",
    title: "Pre-Bill Hold Triggered",
    description: "Dorothy Alvarez pre-bill score 45% is below submission threshold. Claim held pending documentation remediation.",
    patientId: "pt-003",
    createdAt: "2026-05-12T08:31:00Z",
    acknowledged: false,
  },
  {
    id: "alert-003",
    type: "warning",
    module: "cdi",
    title: "Improvement Language Detected",
    description: "James Whitfield nursing assessment contains improvement language that may contradict terminal prognosis documentation.",
    patientId: "pt-002",
    createdAt: "2026-05-10T14:20:00Z",
    acknowledged: false,
  },
  {
    id: "alert-004",
    type: "warning",
    module: "pre_bill",
    title: "Certification Period Expiring",
    description: "James Whitfield certification period ends 2026-05-05. Recertification documentation required.",
    patientId: "pt-002",
    createdAt: "2026-05-09T09:00:00Z",
    acknowledged: true,
  },
  {
    id: "alert-005",
    type: "info",
    module: "eligibility",
    title: "New Referral Pending Review",
    description: "Eleanor Baptiste eligibility screening awaiting initial CDI scoring. Referral documents uploaded and extracted.",
    patientId: "pt-007",
    createdAt: "2026-05-08T11:15:00Z",
    acknowledged: false,
  },
];

export const DEMO_DOCUMENT_SCORES: DocumentScore[] = [
  // Margaret Chen - high compliance
  { id: "ds-001", patientId: "pt-001", documentType: "cti", score: 90, maxScore: 100, issues: [], scoredAt: "2026-05-11T10:00:00Z", scoredBy: "ai" },
  { id: "ds-002", patientId: "pt-001", documentType: "plan_of_care", score: 85, maxScore: 100, issues: [{ id: "i-001", severity: "info", category: "formatting", description: "Care plan update date is 3 days past preferred interval", suggestion: "Update care plan within 24 hours of IDG meeting" }], scoredAt: "2026-05-11T10:01:00Z", scoredBy: "ai" },
  { id: "ds-003", patientId: "pt-001", documentType: "nursing_assessment", score: 88, maxScore: 100, issues: [], scoredAt: "2026-05-11T10:02:00Z", scoredBy: "ai" },
  { id: "ds-004", patientId: "pt-001", documentType: "aide_notes", score: 82, maxScore: 100, issues: [], scoredAt: "2026-05-11T10:03:00Z", scoredBy: "ai" },
  { id: "ds-005", patientId: "pt-001", documentType: "social_work", score: 90, maxScore: 100, issues: [], scoredAt: "2026-05-11T10:04:00Z", scoredBy: "ai" },
  { id: "ds-006", patientId: "pt-001", documentType: "spiritual_care", score: 85, maxScore: 100, issues: [], scoredAt: "2026-05-11T10:05:00Z", scoredBy: "ai" },
  { id: "ds-007", patientId: "pt-001", documentType: "volunteer", score: 88, maxScore: 100, issues: [], scoredAt: "2026-05-11T10:06:00Z", scoredBy: "ai" },

  // Dorothy Alvarez - critical compliance issues
  { id: "ds-015", patientId: "pt-003", documentType: "cti", score: 40, maxScore: 100, issues: [
    { id: "i-010", severity: "critical", category: "lcd_gap", description: "CTI narrative lacks required LCD-specific decline indicators for Cancer diagnosis", suggestion: "Document specific functional decline metrics and clinical indicators per Cancer LCD criteria" },
    { id: "i-011", severity: "critical", category: "contradiction", description: "Narrative mentions 'stable pain management' which may contradict terminal trajectory", suggestion: "Reframe to document disease progression context for pain management approach" },
  ], scoredAt: "2026-05-12T08:30:00Z", scoredBy: "ai" },
  { id: "ds-016", patientId: "pt-003", documentType: "plan_of_care", score: 55, maxScore: 100, issues: [
    { id: "i-012", severity: "warning", category: "missing_element", description: "Plan of care missing updated prognosis discussion", suggestion: "Add current prognosis assessment with supporting clinical evidence" },
  ], scoredAt: "2026-05-12T08:31:00Z", scoredBy: "ai" },
  { id: "ds-017", patientId: "pt-003", documentType: "nursing_assessment", score: 48, maxScore: 100, issues: [
    { id: "i-013", severity: "critical", category: "improvement_language", description: "Assessment contains phrase 'patient showing improvement in appetite' — improvement language flagged", suggestion: "Replace with decline-consistent language: 'despite interventions, overall nutritional intake remains significantly below baseline'" },
  ], scoredAt: "2026-05-12T08:32:00Z", scoredBy: "ai" },
  { id: "ds-018", patientId: "pt-003", documentType: "aide_notes", score: 60, maxScore: 100, issues: [], scoredAt: "2026-05-12T08:33:00Z", scoredBy: "ai" },
  { id: "ds-019", patientId: "pt-003", documentType: "social_work", score: 50, maxScore: 100, issues: [
    { id: "i-014", severity: "warning", category: "missing_element", description: "Social work assessment missing family meeting documentation for current cert period" },
  ], scoredAt: "2026-05-12T08:34:00Z", scoredBy: "ai" },
  { id: "ds-020", patientId: "pt-003", documentType: "spiritual_care", score: 55, maxScore: 100, issues: [], scoredAt: "2026-05-12T08:35:00Z", scoredBy: "ai" },
  { id: "ds-021", patientId: "pt-003", documentType: "volunteer", score: 58, maxScore: 100, issues: [], scoredAt: "2026-05-12T08:36:00Z", scoredBy: "ai" },
];

// ============================================================
// ELIGIBILITY SCREENING TEMPLATES
// Per-LCD extraction fields and criteria for simulated screening
// ============================================================

export interface EligibilityTemplate {
  extractedData: Record<string, string>;
  criteria: string[];
}

const GENERIC_TEMPLATE: EligibilityTemplate = {
  extractedData: {
    "Primary Diagnosis": "Documented with supporting ICD-10",
    "Functional Status": "Decline noted over past 90 days",
    "Comorbidities": "Multiple chronic conditions present",
    "Recent Hospitalizations": "1 inpatient stay in last 60 days",
  },
  criteria: [
    "Life expectancy of six months or less if disease runs normal course",
    "Documented disease progression",
    "Decline in functional status (KPS/PPS)",
    "Comorbid conditions support terminal prognosis",
  ],
};

export const ELIGIBILITY_TEMPLATES: Record<LCDCategory, EligibilityTemplate> = {
  alzheimers_dementia: {
    extractedData: {
      "FAST Score": "Stage 7c",
      "Cognitive Function": "Unable to recognize family; speech limited to ≤6 words/day",
      "ADL Dependency": "Total assistance with bathing, dressing, toileting, transfers",
      "Decline Trajectory": "Progressive weight loss (>10%) over 6 months",
    },
    criteria: [
      "FAST stage 7 or beyond",
      "Inability to ambulate without assistance",
      "Speech limited to ≤6 intelligible words per day",
      "Documented functional decline over prior cert period",
      "Comorbidity present (aspiration pneumonia, sepsis, UTI, stage 3-4 pressure ulcer)",
    ],
  },
  heart_failure: {
    extractedData: {
      "NYHA Class": "Class IV — symptoms at rest",
      "Ejection Fraction": "18%",
      "Recent Hospitalizations": "3 admissions in past 6 months",
      "Medical Management": "Optimally treated; refractory to diuretics and ACE inhibitors",
    },
    criteria: [
      "NYHA Class IV with symptoms at rest",
      "Optimally treated and not surgical candidate",
      "Ejection fraction ≤ 20% (supportive)",
      "Recurrent CHF admissions despite optimal therapy",
      "Symptomatic arrhythmias resistant to treatment",
    ],
  },
  cancer: {
    extractedData: {
      "Cancer Type": "Adenocarcinoma, primary unknown (C80.1)",
      "PPS Score": "40% — mainly in bed; total care",
      "Metastasis Status": "Widespread metastatic disease, hepatic and osseous",
      "Treatment Status": "Palliative only; declined further chemotherapy",
    },
    criteria: [
      "Clinical findings of malignancy with widespread metastatic disease",
      "Palliative Performance Scale (PPS) ≤ 70%",
      "Continued decline despite or after treatment",
      "Patient/family elected palliative care over disease-directed therapy",
    ],
  },
  copd_lung: {
    extractedData: {
      "FEV1 (% predicted)": "26%",
      "Resting Dyspnea": "Disabling at rest; bed-to-chair existence",
      "Hypoxemia": "pO₂ ≤ 55 mmHg on room air",
      "Recent Exacerbations": "2 ED visits / 1 admission in past 90 days",
      "Weight Loss": ">10% body weight in last 6 months",
    },
    criteria: [
      "Disabling dyspnea at rest, poorly responsive to bronchodilators",
      "Progression of disease evidenced by ED visits or hospitalizations",
      "Hypoxemia on room air (pO₂ ≤ 55 mmHg) or oxygen saturation ≤ 88%",
      "Cor pulmonale or right heart failure secondary to lung disease",
      "Unintentional progressive weight loss > 10% over preceding 6 months",
    ],
  },
  debility_ftt: GENERIC_TEMPLATE,
  stroke_cva: GENERIC_TEMPLATE,
  renal_disease: GENERIC_TEMPLATE,
  liver_disease: GENERIC_TEMPLATE,
  hiv_aids: GENERIC_TEMPLATE,
  als_neuromuscular: GENERIC_TEMPLATE,
};

// Aggregate metric helpers
export function getCensusMetrics(patients: Patient[]) {
  const active = patients.filter((p) => p.status === "active");
  return {
    totalCensus: active.length,
    compliant: active.filter((p) => p.complianceStatus === "compliant").length,
    atRisk: active.filter((p) => p.complianceStatus === "at_risk").length,
    critical: active.filter((p) => p.complianceStatus === "critical").length,
    pending: active.filter((p) => p.complianceStatus === "pending").length,
    avgCdi: Math.round(
      active.filter((p) => p.cdiComposite > 0).reduce((sum, p) => sum + p.cdiComposite, 0) /
        active.filter((p) => p.cdiComposite > 0).length
    ),
    avgPreBill: Math.round(
      active.filter((p) => p.preBillScore > 0).reduce((sum, p) => sum + p.preBillScore, 0) /
        active.filter((p) => p.preBillScore > 0).length
    ),
  };
}
