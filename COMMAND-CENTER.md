# PARRISH HALO — Command Center

## Decision Log & Architectural Guide for Claude Code

**Last Updated:** May 13, 2026
**Status:** Active — update this document as decisions are made

---

## 1. What Is This?

This is the single source of truth for the Parrish Halo project. Every architectural decision, naming convention, and pattern is recorded here. Claude Code should read this file before starting any phase guide. If a phase guide conflicts with this document, this document wins.

---

## 2. Project Overview

**Parrish Halo** is a unified compliance intelligence platform for hospice organizations. It consolidates clinical documentation integrity, pre-bill validation, eligibility screening, audit defense, and financial risk management into a single AI-augmented system.

**Source of Truth:** `/Parrish-Halo-Project-Plan.docx` — the full project plan with module specs, LCD categories, risk register, and success metrics.

---

## 3. Decisions Made

### Architecture

| Decision | Choice | Rationale | Date |
|----------|--------|-----------|------|
| Framework | Next.js (App Router) | Unified frontend + API routes; simpler deploy for HIPAA-compliant hosting; server-side AI proxy via API routes | 2026-05-12 |
| Language | TypeScript (strict) | Type safety across the full stack; self-documenting module interfaces | 2026-05-12 |
| Styling | Tailwind CSS v4 | Utility-first; no runtime CSS-in-JS overhead; design token consistency | 2026-05-12 |
| State (server) | @tanstack/react-query | Cache management, background refetching, optimistic updates for API data | 2026-05-12 |
| State (client) | Zustand | Lightweight; no boilerplate; good for UI state like HIPAA mode, sidebar collapse | 2026-05-12 |
| Icons | lucide-react | Tree-shakeable, consistent style, good coverage | 2026-05-12 |
| AI Integration | Anthropic Claude API (server-side proxy) | API keys must never reach the browser; all AI calls go through /api/ai/* routes | 2026-05-12 |
| Database | PostgreSQL + Prisma (hosted Postgres for dev) | Production parity; type-safe queries from Prisma generated client; user-provided DATABASE_URL avoids Docker dependency in current sandbox | 2026-05-13 |
| Auth | NextAuth.js v5 (Auth.js, beta) | First-party Next.js support; Credentials provider for dev, extensible for OAuth/SAML; free, no vendor lock-in. Pinned to `5.0.0-beta.31`. | 2026-05-13 |
| Testing | Vitest + @testing-library/react + jsdom | Faster than Jest; ESM-native; minimal Next 16 config friction | 2026-05-13 |
| File storage (dev) | Local filesystem under `./uploads`, AES-256-GCM at rest | Encrypted at rest with `FILE_ENCRYPTION_KEY` env var; swappable for S3 via the `FileStorage` interface | 2026-05-13 |
| Rate limiting | In-memory token bucket (per-user, per-org, per-route) | Adequate for single-instance dev; `RateLimiter` interface ready to swap for Redis | 2026-05-13 |
| Input validation | zod | Runtime validation at API boundaries; types flow from schema declarations | 2026-05-13 |

### Decisions Pending

These need to be resolved as each phase begins. Update this section as decisions are made.

| Decision | Options | Phase Needed |
|----------|---------|--------------|
| File storage (prod) | S3 / MinIO / Azure Blob via the `FileStorage` interface | Phase 1C |
| EMR integration approach | FHIR API vs HL7 vs CSV import | Phase 1C |
| Deployment target | AWS GovCloud vs Azure Healthcare vs GCP w/ BAA | Phase 1C |
| AI model selection | `claude-opus-4-7` for both routes (default), or split CDI → `claude-haiku-4-5` + Eligibility → `claude-sonnet-4-6` for cost | Phase 2A |
| Rate limiter backend | Stay in-memory or move to Redis for multi-instance | Before prod deploy |

---

## 4. Project Structure

```
parrish-halo/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── layout.tsx                # Root layout (AppShell wrapper)
│   │   ├── page.tsx                  # Dashboard / Command Center
│   │   ├── globals.css               # Global styles (needs cleanup)
│   │   ├── (dashboard)/              # Route group for module pages
│   │   │   ├── census/page.tsx       # Patient Census — BUILT
│   │   │   ├── pre-bill/page.tsx     # Pre-Bill Scrubber — BUILT
│   │   │   ├── cdi/page.tsx          # CDI Engine — TODO
│   │   │   ├── eligibility/page.tsx  # Eligibility Screener — TODO
│   │   │   ├── cti-builder/page.tsx  # CTI Builder — TODO (Phase 2)
│   │   │   ├── narrative/page.tsx    # Narrative Analyzer — TODO (Phase 2)
│   │   │   ├── audit/page.tsx        # Audit Defense — TODO (Phase 3)
│   │   │   ├── financial/page.tsx    # Financial Risk — TODO (Phase 3)
│   │   │   ├── training/page.tsx     # Staff Training — TODO (Phase 4)
│   │   │   └── qapi/page.tsx         # QAPI Dashboard — TODO (Phase 4)
│   │   └── api/                      # Server-side API routes
│   │       └── ai/                   # Claude API proxy — TODO
│   ├── components/
│   │   ├── ui/index.tsx              # Shared primitives — BUILT
│   │   └── layout/
│   │       ├── Sidebar.tsx           # 11-module nav — BUILT
│   │       └── AppShell.tsx          # Root wrapper + HIPAA context — BUILT
│   ├── lib/
│   │   └── demo-data.ts             # Demo patient data — BUILT
│   ├── types/
│   │   └── index.ts                 # Core TypeScript types — BUILT
│   ├── stores/                      # Zustand stores — TODO
│   └── hooks/                       # Custom hooks — TODO
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── next.config.ts
```

---

## 5. Naming Conventions

| Thing | Convention | Example |
|-------|-----------|---------|
| Files (components) | PascalCase | `Sidebar.tsx`, `ScoreBar.tsx` |
| Files (pages) | `page.tsx` in folder | `census/page.tsx` |
| Files (lib/utils) | kebab-case | `demo-data.ts` |
| Types | PascalCase | `Patient`, `DocumentScore` |
| Type unions | snake_case values | `"at_risk"`, `"copd_lung"` |
| Constants | SCREAMING_SNAKE | `DEMO_PATIENTS`, `LCD_CATEGORIES` |
| API routes | kebab-case paths | `/api/ai/eligibility-screen` |
| CSS | Tailwind utilities only | No custom CSS classes except globals |
| Component props | Interface with Props suffix | `SidebarProps`, `CardProps` |

---

## 6. Shared UI Components (src/components/ui/index.tsx)

These are the design primitives. Every module should use them for visual consistency.

| Component | Props | Usage |
|-----------|-------|-------|
| `Card` | `padding?: "none" \| "sm" \| "md" \| "lg"` | Container for all content blocks |
| `Badge` | `variant, dot?` | Status labels, counts, tags |
| `Stat` | `label, value, variant` | KPI display with accent border |
| `ScoreBar` | `score, maxScore?, size?` | Progress bars with color thresholds (≥80 green, ≥60 amber, <60 red) |
| `StatusDot` | `status, showLabel?` | Compliance status indicator |
| `PageHeader` | `title, description?, actions?` | Page title with optional action buttons |
| `ModuleStub` | `moduleName, phase, description, icon` | Placeholder for unbuilt modules |

### Badge Variants
`default`, `success`, `warning`, `critical`, `info`, `muted`

### ScoreBar Thresholds
- ≥ 80%: emerald (green) — compliant
- ≥ 60%: amber — at risk
- < 60%: red — critical

---

## 7. Data Model Summary

All types are in `src/types/index.ts`. Key models:

**LCD Categories (10):** alzheimers_dementia, heart_failure, cancer, copd_lung, debility_ftt, stroke_cva, renal_disease, liver_disease, hiv_aids, als_neuromuscular

**Document Types (7):** cti (25%), plan_of_care (20%), nursing_assessment (20%), aide_notes (10%), social_work (10%), spiritual_care (8%), volunteer (7%)

**Validation Points (7):** face_to_face (20%), cti_present (20%), plan_of_care (15%), attending_physician (15%), lcd_criteria (15%), documentation_complete (10%), billing_codes (5%)

**Patient Compliance Statuses:** compliant, at_risk, critical, pending

**Module IDs (11):** dashboard, census, pre_bill, cdi, eligibility, cti_builder, narrative, audit, financial, training, qapi

---

## 8. HIPAA Safe Mode

Every module must support HIPAA Safe Mode. When enabled:
- Patient names display as initials: "Margaret Chen" → "M. C."
- Patient IDs are masked: "pt-001" → "••••"
- Any other PHI should be similarly redacted

Access HIPAA mode in any client component via:
```tsx
import { useHipaaMode } from "@/components/layout/AppShell";
const hipaaMode = useHipaaMode();
```

---

## 9. Module Status Definitions

| Status | Meaning | Visual Indicator |
|--------|---------|-----------------|
| **FUNCTIONAL** | Working UI + demo logic, ready for production hardening | Green dot in sidebar |
| **PROTOTYPE** | Partial UI, some logic, needs completion | Amber dot in sidebar |
| **STUB** | Placeholder screen only, no implementation | Gray dot in sidebar |

---

## 10. Demo Data Patterns

All demo data lives in `src/lib/demo-data.ts`. When building new modules:
- Use the existing `DEMO_PATIENTS` array (8 patients across different LCD categories and compliance statuses)
- Add module-specific demo data to the same file (e.g., `DEMO_DOCUMENT_SCORES` already exists for CDI)
- Use `getCensusMetrics()` for aggregate dashboard stats
- Always filter for `status === "active"` when showing current census

---

## 11. Phase Guide Index

| Guide | File | Scope |
|-------|------|-------|
| Phase 1A: Complete the Shell | `PHASE-1A.md` | CDI Engine, Eligibility Screener, stub pages, globals cleanup, build verification |
| Phase 1B: Infrastructure | `PHASE-1B.md` | Auth, database, API proxy, audit logging, file upload pipeline |
| Phase 1C: Production Hardening | `PHASE-1C.md` | Replace demo data with DB queries, AI scoring pipelines, EMR integration layer |
| Phase 2A: CTI Builder | `PHASE-2A.md` | Full CTI narrative generation with LCD templates and AI assistance |
| Phase 2B: Narrative Analyzer | `PHASE-2B.md` | Cross-document NLP scanning, contradiction detection, remediation |
| Phase 3A: Audit Defense | `PHASE-3A.md` | Risk scoring algorithm, denial prediction, defense packet generation |
| Phase 3B: Financial Risk | `PHASE-3B.md` | Cap tracking, reimbursement forecasting, denial cost analysis |
| Phase 4A: Training & QAPI | `PHASE-4A.md` | Staff competency tracking, QAPI metrics, PIP management |

---

## 12. Dependencies Added

### Phase 1B (2026-05-13)

Runtime dependencies:
- `prisma` / `@prisma/client` — ORM and generated client (pinned to v6; v7's new datasource config is intentionally avoided for now)
- `next-auth@beta` (v5.0.0-beta.31) — authentication
- `@auth/prisma-adapter` — NextAuth ↔ Prisma user store
- `bcryptjs` — password hashing for the Credentials provider
- `@anthropic-ai/sdk` — server-side Anthropic Claude API client (only ever imported under `src/lib/` or `src/app/api/`, never client components)
- `zod` — request body validation for `/api/ai/*` and `/api/files/upload`

Dev-only:
- `tsx` — runs `prisma/seed.ts` without a separate build step
- `vitest`, `@vitejs/plugin-react`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event` — test runner + React component testing
- `@types/bcryptjs` — bcryptjs type definitions

## 13. Server-side modules & their responsibilities

| Module | Path | Purpose |
|--------|------|---------|
| Prisma client singleton | [src/lib/prisma.ts](src/lib/prisma.ts) | Shared `PrismaClient` instance; uses `globalThis` cache in dev to survive hot-reload |
| Auth (Node) | [src/lib/auth.ts](src/lib/auth.ts) | NextAuth v5 full config with Credentials provider + bcrypt compare; exports `auth`, `handlers`, `signIn`, `signOut` |
| Auth (Edge) | [src/lib/auth.config.ts](src/lib/auth.config.ts) | Edge-safe subset of the auth config (no Prisma, no bcrypt) used by `src/proxy.ts` |
| Proxy middleware | [src/proxy.ts](src/proxy.ts) | Next 16 proxy (formerly `middleware.ts`) — redirects unauthenticated traffic to `/login` |
| RBAC | [src/lib/rbac.ts](src/lib/rbac.ts) | `canAccessModule(role, moduleId)` and `canPerformAction(role, action)` — single source of truth for role permissions |
| Route helpers | [src/lib/api-helpers.ts](src/lib/api-helpers.ts) | Shared `requireSession`, `requireModule`, `requireAction`, `requireRateLimit` for API routes |
| AI client | [src/lib/ai-client.ts](src/lib/ai-client.ts) | Wraps Anthropic SDK; system prompts use prompt caching; surfaces token usage for audit |
| Rate limiter | [src/lib/rate-limit.ts](src/lib/rate-limit.ts) | In-memory token bucket; `RateLimiter` interface ready to swap for Redis |
| Audit logger | [src/lib/audit-logger.ts](src/lib/audit-logger.ts) | Append-only writes to `AuditEvent`; never throws (logs to stderr on failure) |
| File storage | [src/lib/file-storage.ts](src/lib/file-storage.ts) | `FileStorage` interface + `LocalFileStorage` adapter; AES-256-GCM at rest |

## 14. API routes

| Route | Method | Auth | RBAC | Notes |
|-------|--------|------|------|-------|
| `/api/auth/[...nextauth]` | GET/POST | n/a | n/a | NextAuth catch-all (login, callback, session, csrf) |
| `/api/ai/cdi-score` | POST | required | `cdi` module | Document scoring; logs `CALL_AI` audit |
| `/api/ai/eligibility-screen` | POST | required | `eligibility` module | Screens referrals; persists `EligibilityScreening` row; logs `RUN_ELIGIBILITY` |
| `/api/ai/cti-generate` | POST | n/a (stub) | — | Returns 501 until Phase 2A |
| `/api/ai/narrative-analyze` | POST | n/a (stub) | — | Returns 501 until Phase 2B |
| `/api/files/upload` | POST | required | — | Multipart, ≤10MB, AES-256-GCM encrypted at rest; logs `UPLOAD_FILE` |
| `/api/files/[fileId]` | GET / DELETE | required | tenant scope | `organizationId` must match session; logs `DOWNLOAD_FILE` / `DELETE_FILE` |
| `/api/audit` | GET | required | `view_audit_log` action | Filters by `userId`, `resourceType`, `from`, `to`; admin + compliance_officer only |

## 15. Environment variables

All variables are documented in [.env.example](.env.example). Required for full functionality:

| Variable | Purpose | How to generate |
|----------|---------|-----------------|
| `DATABASE_URL` | Postgres connection string | Hosted Postgres (Supabase / Neon / Railway / RDS) |
| `NEXTAUTH_SECRET` | JWT signing secret | `openssl rand -base64 32` |
| `NEXTAUTH_URL` | Public URL for callbacks | `http://localhost:3000` for dev |
| `ANTHROPIC_API_KEY` | Server-side Claude API key | platform.claude.com — when absent, `/api/ai/*` routes return 503 |
| `FILE_STORAGE_PATH` | Upload directory | Default: `./uploads` |
| `FILE_ENCRYPTION_KEY` | AES-256-GCM key (32 bytes base64) | `openssl rand -base64 32` |
| `AI_MODEL_CDI` / `AI_MODEL_ELIGIBILITY` | Override default model | Default: `claude-opus-4-7` for both |

## 16. Rules for Claude Code

1. **Read this file first** before starting any phase guide.
2. **Never put API keys in client code.** All AI calls go through `/api/ai/*` routes.
3. **Every component is a client component** (`"use client"`) unless it's purely presentational with no hooks.
4. **Use the shared UI components** from `@/components/ui` — don't create one-off styled divs.
5. **Support HIPAA Safe Mode** in every module that displays patient data.
6. **Use existing types** from `@/types/index.ts` — extend them, don't duplicate.
7. **Add demo data** to `src/lib/demo-data.ts` — keep it centralized.
8. **Run `npm run build`** after completing each phase to verify no TypeScript or build errors.
9. **Don't install new dependencies** without documenting them in this file under a new "Dependencies Added" section.
10. **Keep module pages self-contained** — each page.tsx should be independently functional with demo data before backend integration.
