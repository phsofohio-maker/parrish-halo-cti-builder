# Phase 3A: Audit Defense & Risk Monitoring

**Prerequisites:** Phase 2B complete (narrative analysis functional, CDI composite includes narrative score). Read `COMMAND-CENTER.md`.
**Goal:** Proactive audit risk identification, denial prediction, automated defense packet generation, and ADR/SMRC workflow management.
**Estimated Effort:** 3–4 sessions

---

## Context

Hospice organizations face two primary audit types: Additional Documentation Requests (ADRs) from MACs, and Supplemental Medical Review Contractor (SMRC) reviews. A denied claim can cost $5,000–$15,000+ in lost revenue per patient. The goal of this module is to identify which records are most likely to be audited, predict which would be denied, and pre-build defense documentation.

---

## Task 1: Audit Risk Scoring Algorithm

### 1a. Risk Factor Model

Create `src/lib/audit-risk.ts`:

Score each patient's audit risk on a 0–100 scale based on weighted factors:

| Factor | Weight | Data Source | High-Risk Indicators |
|--------|--------|-------------|---------------------|
| CDI composite score | 20% | CDI Engine | Score below 70% |
| Pre-bill score | 15% | Pre-Bill Scrubber | Score below 75% |
| Narrative consistency | 15% | Narrative Analyzer | Any critical issues unresolved |
| Certification period length | 10% | Patient record | 3+ recertifications (longer stays draw scrutiny) |
| LCD category risk profile | 10% | Static config | Debility/FTT and COPD historically have higher denial rates |
| Documentation completeness | 10% | CDI Engine | Missing document types |
| Face-to-face encounter timing | 10% | Pre-Bill | F2F outside compliant window |
| Improvement language presence | 10% | Narrative Analyzer | Any unresolved improvement language flags |

### 1b. Risk API

- `GET /api/patients/[id]/audit-risk` — risk score and breakdown for a single patient
- `GET /api/audit/risk-summary` — census-wide risk distribution
- `GET /api/audit/high-risk` — patients above configurable risk threshold (default: 60)

### 1c. Historical Pattern Analysis

If historical audit data is available (from the org):
- Track which patients were audited and the outcome
- Feed outcomes back into the risk model to improve accuracy
- Track denial rates by LCD category, certification period, and clinician

---

## Task 2: Denial Prediction

### 2a. Prediction Model

Create `src/lib/denial-predictor.ts`:

For each patient, predict the probability of denial if audited:

**Input signals:**
- All risk factors from Task 1
- Specific documentation deficiencies identified by CDI and Narrative Analyzer
- Historical denial patterns for similar profiles (LCD category + cert period + deficiency type)

**Output:**
- Denial probability (0–100%)
- Top 3 denial reasons (ranked by likelihood)
- Estimated financial impact (per-patient reimbursement at risk)
- Recommended actions to reduce denial risk

### 2b. Financial Impact Calculation

For each at-risk patient:
- Calculate the reimbursement at stake based on level of care and days in current cert period
- Aggregate across all high-risk patients for total revenue exposure
- Factor in appeal success rates for net expected loss

---

## Task 3: Defense Packet Generation

### 3a. Defense Packet Builder

Create `/api/audit/defense-packet/[patientId]`:

When a record is selected for audit defense, automatically assemble:
1. **Cover letter** — templated response acknowledging the audit request
2. **CTI narrative** — current attested version with compliance annotations
3. **Clinical documentation summary** — key documents with relevant excerpts
4. **LCD criteria mapping** — explicit mapping of patient's documented indicators to LCD requirements
5. **Timeline of care** — chronological summary of significant clinical events
6. **Supporting evidence index** — list of all documents included with page references

### 3b. AI-Assisted Defense Narrative

Create `/api/ai/defense-narrative`:

Generate a narrative that:
- Summarizes why this patient meets hospice eligibility criteria
- Addresses likely audit concerns proactively
- References specific documentation with dates
- Uses clinical language appropriate for auditor review
- Avoids defensive tone while being thorough

### 3c. Packet Export

Generate defense packets as downloadable PDF bundles:
- Use the PDF skill to create a professional formatted document
- Include a table of contents
- Number all pages
- Include organization header and certification

---

## Task 4: ADR/SMRC Workflow Management

### 4a. Audit Case Tracking

Create a data model for audit cases:

```typescript
interface AuditCase {
  id: string;
  patientId: string;
  auditType: "adr" | "smrc" | "rac" | "other";
  requestDate: string;
  responseDeadline: string;
  status: "received" | "in_progress" | "submitted" | "under_review" | "decided";
  outcome?: "upheld" | "overturned" | "partially_overturned" | "pending";
  assignedTo: string;
  defensePacketId?: string;
  notes: string[];
  timeline: AuditTimelineEvent[];
}
```

### 4b. Workflow UI

The Audit Defense page should include:
1. **Risk Dashboard** — census-wide risk heat map showing high-risk patients
2. **Active Cases** — list of current audit cases with status and deadlines
3. **Defense Builder** — select a patient, review their risk profile, generate/edit defense packet
4. **Outcome Tracking** — log audit outcomes and track trends

### 4c. Deadline Alerts

Integrate with the alert system:
- Alert at 14 days before response deadline
- Alert at 7 days before deadline
- Critical alert at 3 days before deadline
- Track average response time as a metric

---

## Task 5: Audit Analytics

### 5a. Trend Dashboard

Show audit trends over time:
- Audit volume by month
- Denial rate trend
- Average risk score trend across census
- Revenue at risk trend
- Most common denial reasons

### 5b. Clinician-Level Analysis

Track audit risk patterns by clinician:
- Which clinicians' documentation consistently scores lower
- Which clinicians' patients are audited more frequently
- Feed into the Training module (Phase 4) for targeted education

---

## Completion Checklist

- [ ] Audit risk scoring algorithm with weighted factors
- [ ] Risk API endpoints (per-patient, census summary, high-risk list)
- [ ] Denial prediction with probability, top reasons, financial impact
- [ ] Defense packet auto-assembly (cover letter, CTI, clinical summary, LCD mapping)
- [ ] AI-assisted defense narrative generation
- [ ] Defense packet PDF export
- [ ] Audit case tracking data model and API
- [ ] Audit workflow UI (risk dashboard, active cases, defense builder)
- [ ] Deadline alerts integrated with alert system
- [ ] Audit analytics (trends, clinician-level analysis)
- [ ] Module status updated to FUNCTIONAL in COMMAND-CENTER.md
- [ ] `npm run build` passes
