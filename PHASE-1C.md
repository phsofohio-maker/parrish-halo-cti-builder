# Phase 1C: Production Hardening

**Prerequisites:** Phase 1B complete (auth, database, API proxy, audit logging all working). Read `COMMAND-CENTER.md`.
**Goal:** Replace demo data with database-backed flows, implement real AI scoring pipelines, build EMR integration layer, and prepare for pilot deployment.
**Estimated Effort:** 4–6 sessions

---

## Task 1: Database-Backed Module Conversion

Convert each Phase 1 module from static demo data to database queries via API routes.

### 1a. Create API Routes for Data Access

| Route | Method | Purpose |
|-------|--------|---------|
| `/api/patients` | GET | List patients (filtered by org, status, compliance) |
| `/api/patients/[id]` | GET | Single patient detail |
| `/api/patients/[id]/documents` | GET | All documents for a patient |
| `/api/patients/[id]/scores` | GET | All document scores for a patient |
| `/api/patients/[id]/pre-bill` | GET | Latest pre-bill scrub result |
| `/api/patients/[id]/pre-bill` | POST | Run a new pre-bill scrub |
| `/api/patients/[id]/cdi` | GET | CDI composite and per-document scores |
| `/api/patients/[id]/cdi/score` | POST | Trigger AI scoring for a document |
| `/api/metrics/census` | GET | Aggregate census metrics (replaces getCensusMetrics) |
| `/api/metrics/alerts` | GET | Active alerts for the dashboard |

### 1b. React Query Integration

Create custom hooks in `src/hooks/`:

```typescript
// src/hooks/use-patients.ts
export function usePatients(filters?: PatientFilters)
export function usePatient(id: string)
export function usePatientDocuments(patientId: string)
export function usePatientScores(patientId: string)

// src/hooks/use-pre-bill.ts
export function usePreBillResult(patientId: string)
export function useRunPreBillScrub()

// src/hooks/use-cdi.ts
export function useCdiScores(patientId: string)
export function useRunCdiScore()

// src/hooks/use-metrics.ts
export function useCensusMetrics()
export function useAlerts()
```

Each hook should:
- Use React Query for caching and background refetching
- Include loading, error, and empty states
- Support optimistic updates where appropriate (e.g., acknowledging alerts)

### 1c. Update Module Pages

Refactor each page to use the hooks instead of importing from demo-data.ts:
- Dashboard: `useCensusMetrics()`, `useAlerts()`, `usePatients()`
- Census: `usePatients()`, `usePatient(selectedId)`
- Pre-Bill: `usePatients()`, `usePreBillResult()`, `useRunPreBillScrub()`
- CDI: `usePatients()`, `useCdiScores()`, `useRunCdiScore()`
- Eligibility: keep simulated for now (real AI integration in Task 2)

Add proper loading skeletons and error boundaries to each page.

---

## Task 2: AI Scoring Pipelines

### 2a. CDI Scoring Pipeline

Implement the real AI-powered document scoring in `/api/patients/[id]/cdi/score`:

**Input:** Patient ID + document type + document content (text)
**Process:**
1. Retrieve patient's LCD category and certification period
2. Build a scoring prompt that includes:
   - LCD-specific criteria for the patient's diagnosis category
   - Document type expectations (what should a CTI narrative contain vs. aide notes)
   - Known compliance red flags (improvement language patterns, contradiction markers)
3. Send to Claude API via the server-side proxy
4. Parse the structured response into a `DocumentScore` with issues
5. Store the score in the database
6. Update the patient's CDI composite
7. Log the scoring event in the audit trail

**Prompt Structure:**
The prompt should instruct Claude to:
- Score the document 0–100 against LCD-specific criteria
- Identify issues in these categories: improvement_language, contradiction, missing_element, lcd_gap, formatting
- Provide a severity for each issue (critical, warning, info)
- Suggest remediation for each issue
- Return structured JSON

**Response Parsing:**
Use a JSON schema or structured output format. Define a Zod schema that matches the DocumentScore/DocumentIssue types and validate the AI response against it.

### 2b. Eligibility Screening Pipeline

Implement real AI screening in `/api/ai/eligibility-screen`:

**Input:** Uploaded referral document (PDF/image) + selected LCD category
**Process:**
1. Extract text from the uploaded document (use a PDF parsing library)
2. Build a prompt that includes:
   - The extracted text
   - LCD-specific eligibility criteria for the selected diagnosis category
   - Instructions to extract clinical data points and evaluate against criteria
3. Send to Claude API
4. Parse the response into an `EligibilityScreening` result
5. Store the screening record
6. Log the event

**LCD Criteria Database:**
Create `src/lib/lcd-criteria.ts` with structured eligibility criteria for all 10 LCD categories. Each category should define:
- Required clinical indicators
- Required functional decline documentation
- Prognosis documentation requirements
- Specific ICD-10 code requirements
- FAST scale / PPS / other standardized assessment requirements where applicable

### 2c. Pre-Bill Validation Pipeline

Replace the simulated validation with real checks:

For each of the 7 validation points, implement actual database checks:
- **face_to_face:** Check if a Face-to-Face encounter document exists within the required timeframe
- **cti_present:** Check if a CTI narrative exists and is scored above threshold
- **plan_of_care:** Check if Plan of Care is current (within certification period)
- **attending_physician:** Check if attending physician order is on file
- **lcd_criteria:** Check if CDI scores for LCD-relevant documents meet threshold
- **documentation_complete:** Check if all 7 document types have been scored
- **billing_codes:** Validate ICD-10 codes against LCD category requirements

---

## Task 3: EMR Integration Layer

### 3a. Integration Abstraction

Create `src/lib/emr/` with:

```
emr/
  types.ts          — EMR data types (generic, not vendor-specific)
  interface.ts      — EMRAdapter interface definition
  csv-adapter.ts    — CSV/Excel import adapter (works with any EMR's export)
  fhir-adapter.ts   — FHIR R4 API adapter (future)
  mock-adapter.ts   — Mock adapter returning demo data (for development)
```

**EMRAdapter Interface:**
```typescript
interface EMRAdapter {
  getPatients(): Promise<EMRPatient[]>
  getPatient(id: string): Promise<EMRPatient>
  getDocuments(patientId: string): Promise<EMRDocument[]>
  getDocument(documentId: string): Promise<EMRDocumentContent>
  syncPatients(): Promise<SyncResult>
}
```

### 3b. CSV Import Tool

The most practical first integration is CSV import — almost every EMR can export to CSV. Build:
- A file upload UI for CSV/Excel files (admin-only)
- Column mapping interface (map EMR columns to Parrish Halo fields)
- Validation and preview before import
- Batch import with progress tracking
- Error reporting for rows that fail validation

### 3c. Data Sync Service

Create `src/lib/sync-service.ts` that:
- Runs on a configurable schedule (or on-demand)
- Pulls patient data from the configured EMR adapter
- Merges with existing database records (create new, update existing, flag removed)
- Logs all sync events in the audit trail

---

## Task 4: Notification & Alert System

### 4a. Alert Generation Engine

Create `src/lib/alert-engine.ts` that monitors for conditions and generates alerts:

| Condition | Alert Type | Module |
|-----------|-----------|--------|
| CDI composite drops below 60% | critical | cdi |
| Pre-bill score below submission threshold | critical | pre_bill |
| Improvement language detected in any document | warning | cdi |
| Certification period expiring within 14 days | warning | census |
| New referral pending eligibility review | info | eligibility |
| Document not scored within 48 hours of upload | warning | cdi |

### 4b. Alert API

- `GET /api/alerts` — list alerts (filtered by type, module, acknowledged status)
- `POST /api/alerts/[id]/acknowledge` — mark alert as acknowledged
- `GET /api/alerts/count` — unacknowledged count for badge display

### 4c. Dashboard Integration

Update the Dashboard to show real alerts from the database instead of DEMO_ALERTS.

---

## Task 5: Pilot Preparation

### 5a. HIPAA Security Checklist

Before any PHI enters the system, verify:
- [ ] All data encrypted at rest (database + file storage)
- [ ] All data encrypted in transit (HTTPS only, no HTTP)
- [ ] Authentication required for all routes
- [ ] RBAC enforced on all API endpoints
- [ ] Audit logging captures all PHI access
- [ ] Session timeout configured (15 minutes idle)
- [ ] Password requirements meet HIPAA standards
- [ ] API rate limiting in place
- [ ] No PHI in application logs
- [ ] No PHI in URL parameters
- [ ] HIPAA Safe Mode functional and tested

### 5b. User Acceptance Testing Plan

Create a UAT test script that a compliance team member can follow:
1. Login with each role type and verify access restrictions
2. View patient census — verify data displays correctly
3. Run pre-bill scrub — verify validation results make sense
4. Review CDI scores — verify issue detection is accurate
5. Screen eligibility — verify AI recommendations are reasonable
6. Toggle HIPAA Safe Mode — verify all PHI is masked
7. Export data — verify audit trail captures the event

### 5c. Environment Setup

Create Docker Compose configuration for:
- PostgreSQL database
- Next.js application
- (Optional) MinIO for S3-compatible file storage

Create deployment documentation covering:
- Environment variable configuration
- Database migration steps
- Initial admin user creation
- SSL certificate setup

---

## Completion Checklist

- [ ] All API routes created and returning data from database
- [ ] React Query hooks implemented for all data access patterns
- [ ] Module pages refactored to use hooks (no more direct demo-data imports)
- [ ] Loading skeletons and error boundaries on all pages
- [ ] CDI scoring pipeline calling Claude API with LCD-specific prompts
- [ ] Eligibility screening pipeline with document text extraction
- [ ] Pre-bill validation running real database checks
- [ ] LCD criteria database covering all 10 diagnosis categories
- [ ] EMR integration abstraction layer with CSV adapter
- [ ] Alert generation engine monitoring key conditions
- [ ] HIPAA security checklist passed
- [ ] UAT test script created
- [ ] Docker Compose configuration working
- [ ] `npm run build` passes
- [ ] COMMAND-CENTER.md updated with all new patterns and decisions
