# Phase 2B: Narrative Consistency Analyzer

**Prerequisites:** Phase 2A complete (CTI Builder functional). Read `COMMAND-CENTER.md`.
**Goal:** Build cross-document NLP scanning that detects improvement language, contradictions, and LCD compliance gaps across a patient's entire documentation set.
**Estimated Effort:** 3–4 sessions

---

## Context

The Narrative Consistency Analyzer is the quality assurance layer across all clinical documentation. While the CDI Engine scores individual documents, this module looks across documents to find contradictions (e.g., CTI says "declining" but nursing notes say "improving"), improvement language that auditors will flag, and gaps in LCD compliance documentation.

This module feeds back into CDI scores — narrative consistency is a component of the composite score.

---

## Task 1: Cross-Document Scanning Engine

### 1a. Document Aggregation

Create `src/lib/narrative-scanner.ts`:

For a given patient, aggregate text content from all 7 document types within the current certification period. Organize by:
- Document type
- Date of documentation
- Author/clinician

### 1b. AI Analysis Pipeline

Create `/api/ai/narrative-analyze`:

**Input:** Patient ID (system gathers all documents for the current cert period)
**Process:**
1. Aggregate all document content for the patient's current certification period
2. Build an analysis prompt that instructs Claude to:
   - Identify any improvement language across all documents
   - Find contradictions between documents (e.g., one says "weight stable" another says "continued weight loss")
   - Check that LCD-specific decline indicators are consistently documented
   - Flag timeline inconsistencies (events referenced in wrong order)
   - Identify missing cross-references (e.g., nursing assessment notes pain but no corresponding POC update)
3. Return structured results with:
   - Issue type (improvement_language, contradiction, lcd_gap, timeline_inconsistency, missing_cross_reference)
   - Severity (critical, warning, info)
   - Source documents (which documents are involved)
   - Specific text excerpts that triggered the flag
   - Remediation suggestion

### 1c. Improvement Language Detection

Create `src/lib/improvement-patterns.ts`:

Maintain a configurable list of improvement language patterns:
- Direct improvement: "improving," "getting better," "progress," "recovery," "stabilized"
- Implied improvement: "appetite increased," "more alert," "walking further," "sleeping better"
- Ambiguous (context-dependent): "maintained," "stable" (acceptable in some contexts, flagged in others)
- Numeric improvement: any documented metric that shows improvement vs. previous assessment

For each pattern:
- Regex or keyword match
- Context sensitivity level (always flag vs. flag-with-context)
- Suggested replacement language
- LCD category relevance (some patterns are worse in certain categories)

---

## Task 2: Contradiction Detection

### 2a. Cross-Document Comparison

For each clinical data point documented across multiple document types:
- Extract the factual claim (weight, mobility level, cognitive status, pain level, etc.)
- Compare across documents within the same timeframe
- Flag inconsistencies with the specific documents and text involved

### 2b. Temporal Consistency

Check that the documented trajectory is consistent:
- Decline indicators should trend in the expected direction
- A patient can't be "declining rapidly" in the CTI and "stable" in the nursing notes
- Weight, functional scores, and cognitive assessments should show consistent trajectory

### 2c. LCD Compliance Gap Detection

For each LCD category, define required documentation elements and check that they appear consistently:
- Required across all documents for the LCD category
- Required at specific intervals (e.g., weight documented at each nursing visit)
- Required to support the CTI narrative claims

---

## Task 3: Analyzer UI

### 3a. Replace the Stub Page

Replace `src/app/(dashboard)/narrative/page.tsx` with:

**Layout:**
1. **Patient selector** (left panel) — same pattern as other modules
2. **Analysis results** (center) — organized by severity, grouped by issue type
3. **Document cross-reference** (right panel) — when an issue is selected, show the relevant text from each involved document

**Issue Cards:**
Each detected issue shows:
- Severity badge (critical/warning/info)
- Issue category label
- Description of the inconsistency
- Source documents involved (clickable to see the specific text)
- Suggested remediation
- "Resolve" button (marks as addressed, opens the relevant module for editing)

### 3b. One-Click Remediation

When a user clicks "Resolve" on an issue:
- If it's improvement language: open the source document in the CDI module with the flagged text highlighted
- If it's a contradiction: show both documents side-by-side with conflicting text highlighted
- If it's a gap: open the relevant module with a prompt to add the missing documentation

### 3c. Configurable Sensitivity

Allow compliance officers to configure:
- Which patterns are flagged as critical vs. warning vs. info
- Organization-specific improvement language patterns (add/remove from the list)
- LCD category-specific sensitivity levels
- Minimum confidence threshold for AI-detected issues

---

## Task 4: CDI Integration

### 4a. Narrative Score Component

Add a "Narrative Consistency" score to the CDI composite:
- This becomes an 8th factor in the CDI composite (adjust weights)
- Score based on: number of issues found, severity distribution, percentage of documents with issues

### 4b. Dashboard Metrics

Add to the Dashboard:
- Narrative compliance rate (% of patients passing consistency check without issues)
- Most common issue types across the census
- Trend over time (are narrative issues increasing or decreasing?)

---

## Completion Checklist

- [ ] Cross-document scanning engine aggregating all 7 doc types per patient
- [ ] AI analysis pipeline detecting improvement language, contradictions, gaps
- [ ] Improvement language pattern library with configurable sensitivity
- [ ] Contradiction detection across documents and temporal trajectory
- [ ] LCD compliance gap detection per diagnosis category
- [ ] Full Narrative Analyzer UI replacing the stub page
- [ ] Issue cards with severity, source documents, remediation suggestions
- [ ] One-click remediation routing to source modules
- [ ] Configurable sensitivity settings
- [ ] Narrative consistency score integrated into CDI composite
- [ ] Dashboard metrics for narrative compliance
- [ ] Module status updated to FUNCTIONAL in COMMAND-CENTER.md
- [ ] `npm run build` passes
