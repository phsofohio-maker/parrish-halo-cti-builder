# Phase 4A: Staff Training & QAPI Dashboard

**Prerequisites:** Phase 3B complete (all clinical and financial modules functional). Read `COMMAND-CENTER.md`.
**Goal:** Complete the platform's compliance lifecycle with staff competency tracking, targeted education, QAPI metrics aggregation, and Performance Improvement Project management.
**Estimated Effort:** 3–4 sessions

---

## Context

This is the final phase, closing the loop between compliance monitoring and organizational improvement. The Training module identifies skill gaps from documentation scoring patterns and targets education accordingly. The QAPI Dashboard aggregates quality metrics across all modules for governing body review and CMS survey readiness.

---

## Part 1: Staff Training & Competency

### Task 1: Clinician Performance Profiles

#### 1a. Per-Clinician Scoring

Create `src/lib/clinician-analytics.ts`:

Aggregate documentation quality metrics by clinician:
- Average CDI scores across their patients (broken down by document type)
- Common documentation issues (from CDI and Narrative Analyzer)
- Pre-bill pass rate for their patients
- Improvement language frequency
- LCD compliance gap frequency by category

#### 1b. Skill Gap Identification

For each clinician, identify areas needing improvement:
- Document types they consistently score lower on
- Specific issue categories that recur (e.g., consistently missing required elements in nursing assessments)
- LCD categories where their documentation is weakest
- Comparison to org-wide averages (highlight outliers)

#### 1c. Clinician API

- `GET /api/training/clinicians` — list all clinicians with summary scores
- `GET /api/training/clinicians/[id]` — detailed performance profile
- `GET /api/training/clinicians/[id]/gaps` — identified skill gaps with recommended training
- `GET /api/training/clinicians/[id]/trends` — performance trends over time

---

### Task 2: Training Catalog & Assignment

#### 2a. Training Content Model

```typescript
interface TrainingModule {
  id: string;
  title: string;
  description: string;
  category: "documentation" | "compliance" | "clinical" | "lcd_specific";
  targetDocumentTypes?: DocumentType[];
  targetIssueCategories?: string[];
  targetLcdCategories?: LCDCategory[];
  format: "article" | "video" | "quiz" | "interactive";
  estimatedMinutes: number;
  content?: string; // For article format
  externalUrl?: string; // For video/external content
}
```

#### 2b. Smart Assignment Engine

Create `src/lib/training-engine.ts`:

Automatically recommend training based on skill gaps:
- If a clinician's nursing assessment scores are consistently low → assign nursing documentation training
- If improvement language is their top issue → assign "Avoiding Improvement Language" module
- If they struggle with a specific LCD category → assign LCD-specific documentation training

#### 2c. Training API

- `GET /api/training/modules` — list available training modules
- `POST /api/training/assignments` — assign training to a clinician
- `GET /api/training/assignments/[clinicianId]` — training assignments for a clinician
- `POST /api/training/completions` — mark training as completed
- `GET /api/training/compliance` — org-wide training compliance status

---

### Task 3: Training UI

#### 3a. Replace the Stub Page

Replace `src/app/(dashboard)/training/page.tsx` with:

**Views:**
1. **Org Overview** — training compliance dashboard showing: % staff with completed required training, overdue assignments, certification expirations
2. **Clinician Profiles** — sortable list of clinicians with performance scores and gap indicators
3. **Clinician Detail** — selected clinician's full profile: scores, gaps, assigned training, completion history
4. **Training Catalog** — available modules with assignment capability

**Clinician Profile Card:**
- Name, role, patient count
- Documentation quality score (derived from their patients' CDI scores)
- Top 3 skill gaps with recommended training
- Training completion status (% complete, overdue items)
- Trend indicator (improving, declining, stable)

---

## Part 2: QAPI Dashboard

### Task 4: Quality Metrics Aggregation

#### 4a. Metrics Engine

Create `src/lib/qapi-metrics.ts`:

Aggregate metrics across all platform modules:

| Metric | Source | Calculation |
|--------|--------|-------------|
| Clean Claim Rate | Pre-Bill | % of scrubs scoring ≥ 80% |
| CDI Composite Average | CDI Engine | Mean composite across active census |
| Narrative Compliance Rate | Narrative Analyzer | % passing consistency check first time |
| Eligibility Screening Accuracy | Eligibility Screener | AI recommendation agreement with clinical review |
| Audit Denial Rate | Audit Defense | % of audited claims denied |
| Time to Submission | Pre-Bill | Average days from cert period end to clean submission |
| Training Compliance | Training | % of staff with current required training |
| Documentation Completeness | CDI Engine | % of patients with all 7 doc types scored |

#### 4b. Trend Calculation

For each metric, calculate:
- Current value
- Previous period value (configurable: month, quarter, year)
- Trend direction and magnitude
- Target vs. actual comparison

#### 4c. QAPI API

- `GET /api/qapi/metrics` — all current metrics with trends
- `GET /api/qapi/metrics/[metricId]/history` — historical values for a specific metric
- `GET /api/qapi/report` — formatted QAPI report data for governing body review

---

### Task 5: Performance Improvement Projects (PIPs)

#### 5a. PIP Model

```typescript
interface PerformanceImprovementProject {
  id: string;
  title: string;
  description: string;
  targetMetric: string;
  baselineValue: number;
  targetValue: number;
  startDate: string;
  targetEndDate: string;
  status: "planning" | "active" | "completed" | "discontinued";
  interventions: PIPIntervention[];
  measurements: PIPMeasurement[];
  owner: string;
}
```

#### 5b. PIP Tracking

- Create, edit, and close PIPs
- Link PIPs to specific QAPI metrics
- Track interventions (actions taken) and measurements (periodic metric checks)
- Auto-update PIP measurements from platform metrics

#### 5c. PIP API

- `CRUD /api/qapi/pips` — PIP management
- `POST /api/qapi/pips/[id]/measurements` — add a measurement
- `POST /api/qapi/pips/[id]/interventions` — add an intervention

---

### Task 6: QAPI Dashboard UI

#### 6a. Replace the Stub Page

Replace `src/app/(dashboard)/qapi/page.tsx` with:

**Layout:**
1. **Metrics Overview** — grid of all QAPI metrics with current values, targets, and trend indicators
2. **Trend Charts** — time-series charts for key metrics (configurable reporting period)
3. **PIP Tracker** — active PIPs with progress bars and status
4. **Survey Readiness** — overall readiness score based on all metrics vs. targets

**Metric Cards:**
- Metric name and current value
- ScoreBar showing progress toward target
- Trend arrow (up/down/flat) with percentage change
- Sparkline showing recent trend
- Click-through to detailed metric view with full history

**Survey Readiness Score:**
Compute an overall readiness score based on:
- % of metrics meeting their targets
- Weighted by metric importance (clinical metrics weighted higher)
- Any critical metrics below threshold drag the score significantly

#### 6b. QAPI Reports

Generate exportable QAPI reports for governing body review:
- Executive summary with key metrics and trends
- Detailed metrics with historical data
- Active PIPs with progress
- Recommended focus areas for next quarter
- Use the docx skill to generate a professional Word document

---

## Completion Checklist

### Training Module
- [ ] Clinician performance profiles with per-doc-type scoring
- [ ] Skill gap identification based on documentation patterns
- [ ] Training catalog data model
- [ ] Smart training assignment engine
- [ ] Training UI with org overview, clinician profiles, catalog
- [ ] Training completion tracking with certification expiration alerts

### QAPI Dashboard
- [ ] Metrics aggregation engine pulling from all platform modules
- [ ] Trend calculation with configurable reporting periods
- [ ] PIP management (create, track, measure)
- [ ] QAPI Dashboard UI with metrics grid, trend charts, PIP tracker
- [ ] Survey readiness score calculation
- [ ] Exportable QAPI report (Word document)

### Final
- [ ] Both module statuses updated to FUNCTIONAL in COMMAND-CENTER.md
- [ ] All 11 modules now FUNCTIONAL
- [ ] `npm run build` passes
- [ ] Full platform walkthrough verified
- [ ] COMMAND-CENTER.md reflects final architecture and all decisions
