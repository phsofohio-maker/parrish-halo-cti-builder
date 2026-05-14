# Phase 1A: Complete the Shell

**Prerequisites:** Read `COMMAND-CENTER.md` first.
**Goal:** Get all 11 module routes rendering, the 5 Phase 1 modules fully functional with demo data, and a clean build.
**Estimated Effort:** 1–2 sessions

---

## What Already Exists

Before writing any code, verify these files exist and review them for patterns to follow:

- `src/types/index.ts` — all core types, LCD categories, document types, validation points, module definitions
- `src/lib/demo-data.ts` — 8 demo patients, 5 alerts, document scores for patients pt-001 and pt-003
- `src/components/ui/index.tsx` — Card, Badge, Stat, ScoreBar, StatusDot, PageHeader, ModuleStub
- `src/components/layout/Sidebar.tsx` — 11-module navigation with phase grouping
- `src/components/layout/AppShell.tsx` — root wrapper with HipaaModeContext
- `src/app/page.tsx` — Dashboard / Command Center (FUNCTIONAL)
- `src/app/(dashboard)/census/page.tsx` — Patient Census (FUNCTIONAL)
- `src/app/(dashboard)/pre-bill/page.tsx` — Pre-Bill Scrubber (FUNCTIONAL)

---

## Task 1: Clean Up globals.css

The default Next.js globals.css has boilerplate styles that conflict with our Tailwind setup. Replace its contents with a minimal reset:

```css
@import "tailwindcss";

/* Parrish Halo — Global Styles */

body {
  font-family: var(--font-geist-sans), system-ui, sans-serif;
}

/* Scrollbar styling for sidebar and overflow containers */
::-webkit-scrollbar {
  width: 6px;
}
::-webkit-scrollbar-track {
  background: transparent;
}
::-webkit-scrollbar-thumb {
  background: #d4d4d8;
  border-radius: 3px;
}
.dark ::-webkit-scrollbar-thumb {
  background: #3f3f46;
}
```

---

## Task 2: Build the CDI Scoring Engine Page

**File:** `src/app/(dashboard)/cdi/page.tsx`
**Status to achieve:** FUNCTIONAL

This is the Clinical Documentation Integrity engine. It scores 7 document types per patient and computes a weighted composite.

### Requirements

1. **Patient selector** — list of active patients on the left (reuse the pattern from pre-bill/page.tsx)
2. **Document type grid** — when a patient is selected, show all 7 document types with their individual scores
3. **Weighted composite calculation** — compute the CDI composite using the weights from `DOCUMENT_TYPES` in types/index.ts:
   - CTI Narrative: 25%
   - Plan of Care: 20%
   - Nursing Assessment: 20%
   - Aide Notes: 10%
   - Social Work: 10%
   - Spiritual Care: 8%
   - Volunteer Notes: 7%
4. **Issue drill-down** — for documents with issues (from `DEMO_DOCUMENT_SCORES`), show expandable issue cards with severity, category, description, and suggestion
5. **Score visualization** — use ScoreBar for each document type and the composite
6. **HIPAA Safe Mode** — mask patient names and IDs

### Demo Data

`DEMO_DOCUMENT_SCORES` in demo-data.ts already has scores for:
- pt-001 (Margaret Chen) — high compliance, 7 documents scored
- pt-003 (Dorothy Alvarez) — critical, 7 documents scored with multiple issues

For other patients, generate simulated scores in the component (similar to how pre-bill simulates validation results). Base the simulation on the patient's `complianceStatus`:
- compliant: scores 75–95
- at_risk: scores 55–80
- critical: scores 30–65
- pending: no scores (show "Not yet scored")

### UI Pattern

Follow the 2-column layout from pre-bill:
- Left column (1/3): patient selector with status dots and composite scores
- Right column (2/3): document scoring detail with issue expansion

### Issue Severity Colors
- critical: red (use Badge variant="critical")
- warning: amber (use Badge variant="warning")
- info: sky blue (use Badge variant="info")

### Issue Categories
Map these to human-readable labels:
- improvement_language → "Improvement Language"
- contradiction → "Contradiction"
- missing_element → "Missing Element"
- lcd_gap → "LCD Compliance Gap"
- formatting → "Formatting"

---

## Task 3: Build the Eligibility Screener Page

**File:** `src/app/(dashboard)/eligibility/page.tsx`
**Status to achieve:** FUNCTIONAL

This module handles AI-powered referral document analysis and LCD eligibility determination.

### Requirements

1. **Upload zone** — a drag-and-drop area for referral documents (simulated — don't actually process files yet, just show the UI)
2. **LCD category selector** — dropdown or button group for all 10 LCD categories (from `LCD_CATEGORIES` in types)
3. **Simulated extraction results** — when a user "uploads" a document and selects an LCD category, show simulated extracted clinical data
4. **Eligibility criteria checklist** — show LCD-specific criteria with met/not-met status
5. **Eligibility determination** — display eligible / not eligible / insufficient data with a confidence score
6. **Result card** — summary with the LCD category, ICD-10 code, confidence score, and criteria breakdown

### Simulated Flow

Since there's no backend yet, simulate the full flow:
1. User clicks the upload zone (show a file icon and "Drop referral document here or click to browse" text)
2. User selects an LCD category
3. User clicks "Screen Eligibility"
4. Show a brief loading state (1-2 seconds with a spinner)
5. Display simulated results

### Simulated Data per LCD Category

Create a helper function that returns plausible extracted data and criteria results for each LCD category. For example, for Alzheimer's/Dementia:
- Extracted data: FAST score, cognitive function notes, ADL dependency level, decline trajectory
- Criteria: FAST stage 7+ (met/not), inability to ambulate (met/not), limited speech (met/not), functional decline documented (met/not)

You don't need all 10 categories fully fleshed out — do 3-4 well (alzheimers_dementia, heart_failure, cancer, copd_lung) and generate generic criteria for the rest.

### Confidence Score Display

Use ScoreBar but invert the color logic:
- ≥ 85%: green (high confidence)
- ≥ 60%: amber (moderate — needs review)
- < 60%: red (low — insufficient data)

---

## Task 4: Create Stub Pages for Phase 2–4 Modules

Create placeholder pages for the remaining 6 modules. Each should use the `ModuleStub` component from the UI library.

### Files to Create

Each file follows this exact pattern — just change the props:

```tsx
"use client";

import { ModuleStub } from "@/components/ui";
import { ICON_COMPONENT } from "lucide-react";

export default function MODULE_NAMEPage() {
  return (
    <ModuleStub
      moduleName="MODULE LABEL"
      phase={PHASE_NUMBER}
      description="DESCRIPTION FROM MODULES ARRAY"
      icon={<ICON_COMPONENT size={28} />}
    />
  );
}
```

### Specific stubs needed:

| File | Module | Phase | Icon Import | Description |
|------|--------|-------|-------------|-------------|
| `cti-builder/page.tsx` | CTI Builder | 2 | `PenTool` | AI-assisted CTI narrative generation per LCD category |
| `narrative/page.tsx` | Narrative Analyzer | 2 | `BookOpenCheck` | Cross-document consistency, contradiction detection |
| `audit/page.tsx` | Audit Defense | 3 | `ShieldCheck` | Audit risk scoring, denial prediction, defense packets |
| `financial/page.tsx` | Financial Risk | 3 | `DollarSign` | Cap tracking, reimbursement forecasting, denial costs |
| `training/page.tsx` | Staff Training | 4 | `GraduationCap` | Compliance training, skill gaps, competency tracking |
| `qapi/page.tsx` | QAPI Dashboard | 4 | `TrendingUp` | Quality metrics, trends, PIP tracking |

---

## Task 5: Build Verification

After all tasks are complete:

1. Run `npm run build` and fix any TypeScript or build errors
2. Run `npm run lint` and fix any linting issues
3. Verify every route renders:
   - `/` (Dashboard)
   - `/census` (Patient Census)
   - `/pre-bill` (Pre-Bill Scrubber)
   - `/cdi` (CDI Engine)
   - `/eligibility` (Eligibility Screener)
   - `/cti-builder` (CTI Builder stub)
   - `/narrative` (Narrative Analyzer stub)
   - `/audit` (Audit Defense stub)
   - `/financial` (Financial Risk stub)
   - `/training` (Staff Training stub)
   - `/qapi` (QAPI Dashboard stub)
4. Verify sidebar navigation highlights the correct module on each route
5. Verify HIPAA Safe Mode toggle masks names on Dashboard and Census pages

### Common Build Issues to Watch For

- Missing `"use client"` directive on pages that use hooks
- Import paths using relative instead of `@/` alias
- Unused imports (especially lucide-react icons)
- Type mismatches between demo data and type definitions

---

## Completion Checklist

- [ ] globals.css cleaned up
- [ ] CDI Engine page functional with 7-doc scoring, composite, issue drill-down
- [ ] Eligibility Screener page functional with upload UI, LCD selection, simulated screening
- [ ] All 6 stub pages created (cti-builder, narrative, audit, financial, training, qapi)
- [ ] `npm run build` passes with zero errors
- [ ] All 11 routes render correctly
- [ ] HIPAA Safe Mode works on all patient-facing pages
- [ ] Any new demo data added to `src/lib/demo-data.ts` (not inline in components)
