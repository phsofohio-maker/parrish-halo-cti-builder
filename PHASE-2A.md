# Phase 2A: CTI Builder — Full Implementation

**Prerequisites:** Phase 1C complete (database-backed modules, AI scoring pipelines, working auth). Read `COMMAND-CENTER.md`.
**Goal:** Build the full Certification of Terminal Illness (CTI) narrative builder with AI-assisted generation, LCD-specific templates, and physician review workflow.
**Estimated Effort:** 3–4 sessions

---

## Context

The CTI narrative is the single most critical compliance document in hospice care. It must demonstrate that a patient has a terminal illness with a prognosis of 6 months or less if the disease runs its normal course. The narrative must be specific to the patient's LCD category and include clinical evidence supporting the terminal prognosis.

A weak or generic CTI narrative is the #1 reason claims are denied on audit. This module is the core differentiator of the platform.

---

## Task 1: LCD-Specific Narrative Templates

### 1a. Template Database

Create `src/lib/cti-templates.ts` with structured narrative templates for all 10 LCD categories.

Each template should define:
- **Required sections** — what the narrative must address
- **Required clinical indicators** — specific data points that must be documented
- **Decline language patterns** — approved phrasing that documents decline without triggering improvement language flags
- **Contraindicated phrases** — words/patterns to avoid (improvement language, ambiguous prognosis)
- **Example narrative snippets** — model language for each section (not full narratives — building blocks)

### Template Structure per LCD Category

**Alzheimer's / Dementia (G30.9):**
- Required: FAST stage (must be 7A or beyond), cognitive assessment, ADL dependency, weight/nutritional status, complications (aspiration pneumonia, UTIs, decubiti)
- Key indicators: inability to ambulate, dress, bathe independently; limited intelligible speech (< 6 words); urinary/fecal incontinence
- Decline language: "progressive deterioration," "continued functional decline," "increasing dependency"

**Heart Failure (I50.9):**
- Required: NYHA Class (III or IV), ejection fraction, symptoms at rest, treatment optimization documentation, comorbidities
- Key indicators: dyspnea at rest or minimal exertion, recurrent hospitalizations, refractory to treatment optimization
- Decline language: "despite optimal medical management," "progressive cardiac decompensation"

**Cancer (C80.1):**
- Required: primary site, staging, metastatic status, treatment decision (declined/exhausted/not a candidate), functional status (PPS or KPS)
- Key indicators: distant metastases, declining functional status, disease progression despite treatment
- Decline language: "disease progression," "declining performance status"

*Continue for all 10 categories with similar depth.*

### 1b. Template API

Create `/api/cti/templates/[lcdCategory]` that returns the structured template for a given LCD category.

---

## Task 2: AI Narrative Generation

### 2a. Generation API Route

Create `/api/ai/cti-generate`:

**Input:**
- Patient ID
- LCD category
- Certification period (initial, recert_1, recert_2, recert_3_plus)
- Clinical data points (pulled from patient's latest documents and scores)
- Optional: previous CTI narrative (for recertification continuity)

**Process:**
1. Load the LCD-specific template
2. Gather patient's clinical data from the database (latest nursing assessment, CDI scores, documented decline indicators)
3. If recertification, load the previous CTI narrative for continuity
4. Build a generation prompt that:
   - Provides the template structure and required elements
   - Includes all available clinical data
   - Specifies the certification period context
   - Instructs Claude to use approved decline language
   - Instructs Claude to avoid improvement language
   - Requests structured output with sections clearly delineated
5. Send to Claude API
6. Parse and validate the response
7. Run the generated narrative through a compliance check (look for improvement language, missing required elements)
8. Return the narrative with compliance annotations

**Compliance Guardrails:**
The AI must never generate a narrative that:
- Contains improvement language
- Makes a definitive medical claim without supporting evidence
- Copies a previous narrative verbatim (each cert period needs fresh documentation of decline)
- Omits required LCD-specific criteria

### 2b. Compliance Validation

Create `src/lib/cti-validator.ts`:

Before returning any generated narrative, validate it:
1. Check for required sections per LCD category
2. Scan for improvement language patterns (maintain a blocklist)
3. Verify LCD-specific indicators are present
4. Compare against previous narrative (if recert) for inappropriate similarity
5. Return a compliance score and any flagged issues

---

## Task 3: CTI Builder UI

### 3a. Replace the Stub Page

Replace `src/app/(dashboard)/cti-builder/page.tsx` with a full implementation.

**Layout:**
Three-panel layout:
1. **Left panel (narrow):** Patient selector + certification period indicator
2. **Center panel (wide):** Narrative editor with template guidance
3. **Right panel (narrow):** Compliance checklist and issue flags

**Workflow:**
1. User selects a patient
2. System shows the patient's LCD category, current cert period, and available clinical data
3. User clicks "Generate Draft"
4. System calls the AI generation API
5. Draft appears in the editor with:
   - Green highlights on sections that meet LCD criteria
   - Amber highlights on sections that need review
   - Red highlights on any improvement language or compliance issues
6. User can edit the narrative directly in a rich text editor
7. Real-time compliance checking updates as the user edits
8. User clicks "Submit for Review" when satisfied

### 3b. Narrative Editor Component

Create `src/components/cti/NarrativeEditor.tsx`:
- Rich text editing (use contenteditable or a lightweight editor — not a full WYSIWYG)
- Section headers matching the LCD template structure
- Inline compliance annotations (highlight flagged text with tooltips)
- Word count and section completeness indicators
- Side-by-side view option (generated draft vs. edited version)

### 3c. Version History

Track every version of a CTI narrative:
- Initial AI draft
- Each user edit (save snapshots on explicit save, not every keystroke)
- Submitted version
- Physician-attested version

**API Routes:**
- `POST /api/patients/[id]/cti` — create or update CTI narrative
- `GET /api/patients/[id]/cti/history` — list all versions
- `GET /api/patients/[id]/cti/history/[versionId]` — get specific version

---

## Task 4: Physician Review Workflow

### 4a. Review Status Model

CTI narratives move through a workflow:
1. **Draft** — AI generated or manually written, still being edited
2. **Submitted** — compliance officer has submitted for physician review
3. **In Review** — physician has opened the narrative
4. **Revision Requested** — physician has requested changes (with comments)
5. **Attested** — physician has signed off on the narrative

### 4b. Review UI

When a physician logs in (clinician role), they see:
- A queue of CTI narratives pending their review
- Read-only narrative view with the compliance checklist
- Ability to add comments on specific sections
- "Request Revision" button (sends back to compliance officer with comments)
- "Attest" button (marks as physician-approved)

### 4c. Attestation Record

When a physician attests, capture:
- Physician user ID
- Timestamp
- Attestation statement (configurable per org, e.g., "I certify that I have reviewed this narrative and it accurately reflects the patient's terminal prognosis")
- Log in the audit trail

---

## Task 5: Recertification Support

### 5a. Recertification Comparison View

When generating a CTI for a recertification period:
- Show the previous narrative side-by-side with the new draft
- Highlight what has changed (diff view)
- Flag if the new narrative is too similar to the previous one (red flag for auditors)
- Require documentation of continued decline since the last certification

### 5b. Certification Timeline

Create a visual timeline component showing:
- All certification periods for a patient
- CTI narrative status for each period (draft, submitted, attested)
- Days remaining in current period
- Alerts for upcoming recertification deadlines

---

## Completion Checklist

- [ ] LCD-specific narrative templates for all 10 categories
- [ ] AI generation API with compliance guardrails
- [ ] CTI compliance validator (improvement language, required elements, similarity check)
- [ ] Full CTI Builder UI replacing the stub page
- [ ] Narrative editor with inline compliance annotations
- [ ] Version history tracking
- [ ] Physician review workflow (submit → review → revise/attest)
- [ ] Attestation capture with audit logging
- [ ] Recertification comparison view
- [ ] Certification timeline component
- [ ] Module status updated to FUNCTIONAL in COMMAND-CENTER.md
- [ ] `npm run build` passes
