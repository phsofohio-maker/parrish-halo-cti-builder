# PARRISH HALO — Decision Log & Command Center

> This is the single source of truth for all architectural, design, and implementation decisions.
> Every guide references this file. Update it as decisions are made.
> Claude Code should read this file at the start of every session.

---

## PROJECT IDENTITY

- **Product**: Parrish Halo — Unified Compliance Intelligence Platform for Hospice Organizations
- **Stack**: Next.js 15 (App Router), TypeScript, Tailwind CSS
- **State Management**: Zustand (UI state), React Query (server state)
- **AI Integration**: Anthropic Claude API via server-side proxy (`/api/ai/`)
- **Target Deployment**: HIPAA-eligible cloud (AWS GovCloud, Azure Healthcare, or GCP with BAA)
- **Repository Root**: `/parrish-halo/`

---

## DECISIONS MADE

### D-001: Framework — Next.js (Unified)
- **Date**: 2026-05-12
- **Choice**: Next.js with App Router over Express + React
- **Rationale**: Unified repo, built-in API routes for server-side AI proxy, SSR available, simpler HIPAA-compliant deployment
- **Impact**: All backend logic lives in `/app/api/`, no separate server process

### D-002: Styling — Tailwind CSS
- **Date**: 2026-05-12
- **Choice**: Tailwind CSS (installed with Next.js scaffold)
- **Rationale**: Utility-first, consistent with rapid prototyping, good dark mode support
- **Impact**: All components use Tailwind classes, no CSS modules or styled-components

### D-003: Font — Geist Sans/Mono
- **Date**: 2026-05-12
- **Choice**: Geist Sans (body) + Geist Mono (code/data), loaded via next/font
- **Rationale**: Clean, modern, good for data-heavy dashboards
- **Impact**: Set as CSS variables in root layout

### D-004: Color System — Zinc + Semantic Accents
- **Date**: 2026-05-12
- **Choice**: Zinc gray scale for neutrals, Emerald/Amber/Red for compliance status, Sky for primary actions
- **Rationale**: Medical/compliance context needs clear visual hierarchy without being alarming
- **Impact**: All components follow this palette via Tailwind classes

### D-005: Component Library — Custom primitives
- **Date**: 2026-05-12
- **Choice**: Custom Card, Badge, Stat, ScoreBar, StatusDot, PageHeader, ModuleStub components
- **Rationale**: Purpose-built for compliance scoring UI patterns; no external UI library needed
- **Impact**: All module pages import from `@/components/ui`

---

## DECISIONS PENDING

> When Claude Code encounters one of these, it should pause and ask.
> After the decision is made, move it to DECISIONS MADE with a D-number.

### P-001: Database — PostgreSQL vs. SQLite for dev
- **Context**: Production will be PostgreSQL with RLS. For local dev/prototyping, do we want a real Postgres instance or SQLite with Prisma for simplicity?
- **Options**: (A) PostgreSQL via Docker from day one (B) SQLite for dev, Postgres for staging/prod (C) Skip DB for now, use JSON file persistence
- **Recommendation**: (A) — catches SQL compatibility issues early, Prisma makes it painless

### P-002: ORM — Prisma vs. Drizzle
- **Context**: Need an ORM for type-safe database access with good migration support
- **Options**: (A) Prisma — mature, great DX, schema-first (B) Drizzle — lighter, SQL-closer, better edge runtime support
- **Recommendation**: (A) Prisma — better migration story, more team-friendly for healthcare devs

### P-003: Authentication — NextAuth vs. Custom
- **Context**: Need OAuth 2.0 / SAML SSO compatible with healthcare IdPs
- **Options**: (A) NextAuth.js with custom provider (B) Clerk (C) Custom JWT + session management
- **Recommendation**: Defer to Phase 1B — use mock auth context for now

### P-004: EMR Integration Strategy
- **Context**: Each hospice uses different EMR systems; need abstraction layer
- **Options**: (A) Start with FHIR R4 standard endpoints (B) Build custom adapters per EMR (C) CSV/file import as MVP
- **Recommendation**: (C) for Phase 1, (A) target for Phase 2

### P-005: AI Scoring Pipeline Architecture
- **Context**: CDI scoring, eligibility analysis, and narrative generation all need AI pipelines
- **Options**: (A) Single multipurpose prompt with structured output (B) Specialized prompts per module with shared extraction layer (C) Fine-tuned models per task
- **Recommendation**: (B) — each clinical task has unique LCD criteria; shared extraction reduces redundancy

### P-006: Testing Strategy
- **Context**: Need testing framework for CI/CD pipeline
- **Options**: (A) Vitest + Testing Library + Playwright (B) Jest + Testing Library + Cypress
- **Recommendation**: (A) — Vitest is faster, native ESM, better Next.js integration

### P-007: Dark Mode — Support or Not
- **Context**: Current components have dark mode classes. Do we maintain them?
- **Options**: (A) Full dark mode support (B) Light mode only for now (C) System-preference auto-detect
- **Recommendation**: (C) — minimal effort since Tailwind dark: classes are already in place

---

## DESIGN PATTERNS

> These are established conventions Claude Code should follow across all modules.

### File Naming
- Pages: `src/app/(dashboard)/[module]/page.tsx`
- Components: PascalCase (`ScoreBar.tsx`)
- Utilities: camelCase (`demo-data.ts`)
- Types: `src/types/index.ts` (centralized)
- API routes: `src/app/api/[service]/route.ts`

### Patient Name Masking (HIPAA Safe Mode)
```typescript
function maskName(patient: Patient, hipaaMode: boolean): string {
  if (!hipaaMode) return `${patient.firstName} ${patient.lastName}`;
  return `${patient.firstName[0]}. ${patient.lastName[0]}.`;
}
```
- Every component displaying patient names MUST use this pattern
- Access hipaaMode via `useHipaaMode()` hook from `@/components/layout/AppShell`

### Compliance Status Colors
| Status | Tailwind | Badge Variant | Use |
|--------|----------|---------------|-----|
| Compliant | emerald-500 | `success` | CDI ≥ 80, Pre-Bill ≥ 80 |
| At Risk | amber-500 | `warning` | CDI 60-79 or Pre-Bill 60-79 |
| Critical | red-500 | `critical` | CDI < 60 or Pre-Bill < 60 |
| Pending | zinc-400 | `muted` | Not yet scored |

### Score Thresholds
| Score Range | Color | Pre-Bill Recommendation |
|-------------|-------|------------------------|
| ≥ 80% | Emerald | SUBMIT |
| 60-79% | Amber | REVIEW |
| < 60% | Red | HOLD |

### Module Page Structure
Every functional module page should follow this pattern:
```tsx
"use client";
import { PageHeader } from "@/components/ui";
import { useHipaaMode } from "@/components/layout/AppShell";

export default function ModulePage() {
  const hipaaMode = useHipaaMode();
  return (
    <>
      <PageHeader title="Module Name" description="..." />
      {/* Module content */}
    </>
  );
}
```

---

## CURRENT FILE INVENTORY

> Updated as files are created. Claude Code should verify this matches reality.

```
src/
├── types/index.ts                          (236 lines) — Core TypeScript types
├── lib/demo-data.ts                        (274 lines) — Demo patient data
├── components/
│   ├── ui/index.tsx                        (207 lines) — Shared UI primitives
│   └── layout/
│       ├── Sidebar.tsx                     (162 lines) — 11-module sidebar nav
│       └── AppShell.tsx                     (31 lines) — Root layout wrapper + HIPAA context
├── app/
│   ├── layout.tsx                           (35 lines) — Root layout
│   ├── globals.css                                     — Tailwind globals (NEEDS CLEANUP)
│   ├── page.tsx                            (195 lines) — Dashboard / Command Center
│   └── (dashboard)/
│       ├── census/page.tsx                 (185 lines) — Patient Census & Detail
│       ├── pre-bill/page.tsx               (181 lines) — Pre-Bill Scrubber
│       ├── cdi/                                        — CDI Engine (NOT BUILT)
│       ├── eligibility/                                — Eligibility Screener (NOT BUILT)
│       ├── cti-builder/                                — CTI Builder (NOT BUILT)
│       ├── narrative/                                  — Narrative Analyzer (NOT BUILT)
│       ├── audit/                                      — Audit Defense (NOT BUILT)
│       ├── financial/                                  — Financial Risk (NOT BUILT)
│       ├── training/                                   — Staff Training (NOT BUILT)
│       └── qapi/                                       — QAPI Dashboard (NOT BUILT)
```

---

## PHASE COMPLETION TRACKING

| Phase | Guide | Status | Notes |
|-------|-------|--------|-------|
| 0 | Scaffolding & Foundation | ✅ COMPLETE | Types, components, layout, dashboard, census, pre-bill |
| 1A | Remaining Phase 1 Modules | 🔲 NOT STARTED | CDI Engine, Eligibility Screener |
| 1B | Infrastructure Hardening | 🔲 NOT STARTED | Auth, DB, API proxy, audit logging |
| 2A | CTI Builder | 🔲 NOT STARTED | AI narrative generation |
| 2B | Narrative Consistency Analyzer | 🔲 NOT STARTED | Cross-document NLP scanning |
| 3A | Audit Defense & Risk | 🔲 NOT STARTED | Risk scoring, denial prediction |
| 3B | Financial Risk Engine | 🔲 NOT STARTED | Cap tracking, forecasting |
| 4A | Staff Training & Competency | 🔲 NOT STARTED | Training catalog, skill gaps |
| 4B | QAPI Dashboard | 🔲 NOT STARTED | Quality metrics, PIP tracking |
| 5 | Polish & Production Prep | 🔲 NOT STARTED | Testing, CI/CD, deployment |

---

## LCD CATEGORY REFERENCE

> Quick reference for clinical content accuracy across all modules.

| Category | ICD-10 | Key Decline Indicators |
|----------|--------|----------------------|
| Alzheimer's/Dementia | G30.9 | FAST scale ≥ 7a, inability to ambulate, dress, bathe without assistance |
| Heart Failure (CHF) | I50.9 | NYHA Class IV, EF ≤ 20%, recurrent hospitalizations despite optimal treatment |
| Cancer | C80.1 | Declining PPS, metastatic disease, declining despite treatment or refused treatment |
| COPD/Lung | J44.1 | FEV1 < 30%, cor pulmonale, O2 sat ≤ 88% on supplemental O2 |
| Debility/FTT | R54 | BMI < 22, unintentional weight loss > 10%, Karnofsky ≤ 50 |
| Stroke/CVA | I63.9 | Coma/vegetative state, dysphagia requiring tube feeding, recurrent aspiration |
| Renal Disease | N18.6 | GFR < 10, creatinine clearance < 10cc/min, patient not seeking dialysis |
| Liver Disease | K74.60 | INR > 1.5, albumin < 2.5, ascites refractory to treatment |
| HIV/AIDS | B20 | CD4 < 25, viral load > 100k, CNS lymphoma, wasting syndrome |
| ALS/Neuromuscular | G12.21 | Rapid decline in breathing capacity, FVC < 30%, inability to speak |
