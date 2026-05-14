// ============================================================
// PARRISH HALO — Core Type Definitions
// ============================================================

// --- LCD Categories (10 supported diagnosis categories) ---

export type LCDCategory =
  | "alzheimers_dementia"
  | "heart_failure"
  | "cancer"
  | "copd_lung"
  | "debility_ftt"
  | "stroke_cva"
  | "renal_disease"
  | "liver_disease"
  | "hiv_aids"
  | "als_neuromuscular";

export const LCD_CATEGORIES: Record<
  LCDCategory,
  { label: string; icd10: string }
> = {
  alzheimers_dementia: { label: "Alzheimer's / Dementia", icd10: "G30.9" },
  heart_failure: { label: "Heart Failure (CHF)", icd10: "I50.9" },
  cancer: { label: "Cancer", icd10: "C80.1" },
  copd_lung: { label: "COPD / Lung Disease", icd10: "J44.1" },
  debility_ftt: { label: "Debility / FTT", icd10: "R54" },
  stroke_cva: { label: "Stroke / CVA", icd10: "I63.9" },
  renal_disease: { label: "Renal Disease", icd10: "N18.6" },
  liver_disease: { label: "Liver Disease", icd10: "K74.60" },
  hiv_aids: { label: "HIV/AIDS", icd10: "B20" },
  als_neuromuscular: { label: "ALS / Neuromuscular", icd10: "G12.21" },
};

// --- Document Types (7 clinical document types for CDI scoring) ---

export type DocumentType =
  | "cti"
  | "plan_of_care"
  | "nursing_assessment"
  | "aide_notes"
  | "social_work"
  | "spiritual_care"
  | "volunteer";

export const DOCUMENT_TYPES: Record<DocumentType, { label: string; weight: number }> = {
  cti: { label: "CTI Narrative", weight: 0.25 },
  plan_of_care: { label: "Plan of Care", weight: 0.20 },
  nursing_assessment: { label: "Nursing Assessment", weight: 0.20 },
  aide_notes: { label: "Aide Notes", weight: 0.10 },
  social_work: { label: "Social Work", weight: 0.10 },
  spiritual_care: { label: "Spiritual Care", weight: 0.08 },
  volunteer: { label: "Volunteer Notes", weight: 0.07 },
};

// --- Pre-Bill Validation Points (7-point weighted scrub) ---

export type ValidationPoint =
  | "face_to_face"
  | "cti_present"
  | "plan_of_care"
  | "attending_physician"
  | "lcd_criteria"
  | "documentation_complete"
  | "billing_codes";

export const VALIDATION_POINTS: Record<
  ValidationPoint,
  { label: string; weight: number }
> = {
  face_to_face: { label: "Face-to-Face Encounter", weight: 0.20 },
  cti_present: { label: "CTI on File", weight: 0.20 },
  plan_of_care: { label: "Plan of Care Current", weight: 0.15 },
  attending_physician: { label: "Attending Physician Order", weight: 0.15 },
  lcd_criteria: { label: "LCD Criteria Met", weight: 0.15 },
  documentation_complete: { label: "Documentation Complete", weight: 0.10 },
  billing_codes: { label: "Billing Codes Valid", weight: 0.05 },
};

// --- Patient & Clinical Models ---

export type ComplianceStatus = "compliant" | "at_risk" | "critical" | "pending";
export type CertificationPeriod = "initial" | "recert_1" | "recert_2" | "recert_3_plus";

export interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  admissionDate: string;
  lcdCategory: LCDCategory;
  icd10Primary: string;
  icd10Secondary?: string[];
  certificationPeriod: CertificationPeriod;
  certStartDate: string;
  certEndDate: string;
  attendingPhysician: string;
  hospicePhysician: string;
  levelOfCare: "routine" | "continuous" | "respite" | "general_inpatient";
  status: "active" | "discharged" | "revoked" | "deceased";
  complianceStatus: ComplianceStatus;
  cdiComposite: number;
  preBillScore: number;
  lastUpdated: string;
}

export interface DocumentScore {
  id: string;
  patientId: string;
  documentType: DocumentType;
  score: number;
  maxScore: number;
  issues: DocumentIssue[];
  scoredAt: string;
  scoredBy: "ai" | "manual";
}

export interface DocumentIssue {
  id: string;
  severity: "critical" | "warning" | "info";
  category: "improvement_language" | "contradiction" | "missing_element" | "lcd_gap" | "formatting";
  description: string;
  location?: string;
  suggestion?: string;
}

export interface PreBillResult {
  id: string;
  patientId: string;
  validationResults: Record<ValidationPoint, ValidationResult>;
  compositeScore: number;
  recommendation: "submit" | "hold" | "review";
  scrubbedAt: string;
}

export interface ValidationResult {
  passed: boolean;
  score: number;
  details: string;
  issues?: string[];
}

export interface EligibilityScreening {
  id: string;
  patientId?: string;
  referralDocumentUrl?: string;
  lcdCategory: LCDCategory;
  extractedData: Record<string, string>;
  eligibilityResult: "eligible" | "not_eligible" | "insufficient_data";
  confidenceScore: number;
  criteriaResults: EligibilityCriterion[];
  screenedAt: string;
}

export interface EligibilityCriterion {
  criterion: string;
  met: boolean;
  evidence?: string;
  notes?: string;
}

// --- Audit & Alerts ---

export interface AuditEvent {
  id: string;
  userId: string;
  action: string;
  resourceType: string;
  resourceId: string;
  timestamp: string;
  metadata?: Record<string, unknown>;
}

export interface Alert {
  id: string;
  type: "critical" | "warning" | "info";
  module: ModuleId;
  title: string;
  description: string;
  patientId?: string;
  createdAt: string;
  acknowledged: boolean;
}

// --- Module Definitions ---

export type ModuleId =
  | "dashboard"
  | "census"
  | "pre_bill"
  | "cdi"
  | "eligibility"
  | "cti_builder"
  | "narrative"
  | "audit"
  | "financial"
  | "training"
  | "qapi";

export type ModuleStatus = "functional" | "prototype" | "stub";

export interface ModuleDefinition {
  id: ModuleId;
  label: string;
  description: string;
  path: string;
  status: ModuleStatus;
  phase: 1 | 2 | 3 | 4;
  icon: string; // lucide icon name
}

export const MODULES: ModuleDefinition[] = [
  { id: "dashboard", label: "Command Center", description: "Census stats, compliance grid, AI insights, critical alerts", path: "/", status: "functional", phase: 1, icon: "LayoutDashboard" },
  { id: "census", label: "Patient Census", description: "Patient list, clinical summary, scores, quick-action routing", path: "/census", status: "functional", phase: 1, icon: "Users" },
  { id: "pre_bill", label: "Pre-Bill Scrubber", description: "7-point weighted validation engine, composite scoring", path: "/pre-bill", status: "functional", phase: 1, icon: "FileCheck" },
  { id: "cdi", label: "CDI Engine", description: "7 document types, per-doc scoring, weighted composite", path: "/cdi", status: "functional", phase: 1, icon: "ClipboardCheck" },
  { id: "eligibility", label: "Eligibility Screener", description: "AI-powered referral upload, LCD eligibility analysis", path: "/eligibility", status: "functional", phase: 1, icon: "ScanSearch" },
  { id: "cti_builder", label: "CTI Builder", description: "AI-assisted CTI narrative generation per LCD category", path: "/cti-builder", status: "prototype", phase: 2, icon: "PenTool" },
  { id: "narrative", label: "Narrative Analyzer", description: "Cross-document consistency, contradiction detection", path: "/narrative", status: "stub", phase: 2, icon: "BookOpenCheck" },
  { id: "audit", label: "Audit Defense", description: "Audit risk scoring, denial prediction, defense packets", path: "/audit", status: "stub", phase: 3, icon: "ShieldCheck" },
  { id: "financial", label: "Financial Risk", description: "Cap tracking, reimbursement forecasting, denial costs", path: "/financial", status: "stub", phase: 3, icon: "DollarSign" },
  { id: "training", label: "Staff Training", description: "Compliance training, skill gaps, competency tracking", path: "/training", status: "stub", phase: 4, icon: "GraduationCap" },
  { id: "qapi", label: "QAPI Dashboard", description: "Quality metrics, trends, PIP tracking", path: "/qapi", status: "stub", phase: 4, icon: "TrendingUp" },
];

// --- User & Auth ---

export type UserRole = "admin" | "compliance_officer" | "clinician" | "read_only";

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  organizationId: string;
}
