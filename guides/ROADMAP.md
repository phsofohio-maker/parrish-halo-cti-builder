# PARRISH HALO — Implementation Guide System

> **For Claude Code**: Read this file first, then `DECISIONS.md`, then the specific phase guide you're working on.

---

## HOW THIS SYSTEM WORKS

The Parrish Halo project is broken into phased implementation guides. Each guide is a self-contained document that tells you exactly what to build, what files to create/modify, and what decisions need human input before proceeding.

### Before Starting Any Work

1. **Read `DECISIONS.md`** — This is the command center. It contains all architectural decisions, design patterns, naming conventions, and the current file inventory.
2. **Read the relevant phase guide** — Each guide has a prerequisites section listing what must exist before you start.
3. **Check pending decisions** — If the guide references a pending decision from `DECISIONS.md`, stop and ask the user before proceeding.
4. **Verify file inventory** — Run `find src/ -name "*.tsx" -o -name "*.ts" | sort` and compare against the inventory in `DECISIONS.md`.

### Decision Flow

When you encounter something that isn't covered by existing decisions:

1. Check `DECISIONS.md` — is there a pending decision for this?
2. If yes: Ask the user, present the options, wait for an answer, then update `DECISIONS.md`
3. If no: Add it as a new pending decision to `DECISIONS.md`, ask the user, then proceed
4. After every decision: Move it from PENDING to MADE with a D-number and date

**Never guess on architectural decisions. Always ask.**

### After Completing Work

1. Update the file inventory in `DECISIONS.md`
2. Update the phase completion tracking table
3. Run `npm run build` to verify no compilation errors
4. Note any new pending decisions discovered during implementation

---

## PHASE GUIDE INDEX

| Guide | File | Scope | Depends On |
|-------|------|-------|------------|
| Phase 0: Scaffolding | ✅ COMPLETE (no guide needed) | Project scaffold, types, UI components, layout, dashboard, census, pre-bill | — |
| Phase 1A: Core Modules | `PHASE-1A.md` | CDI Engine, Eligibility Screener, globals.css cleanup | Phase 0 |
| Phase 1B: Infrastructure | `PHASE-1B.md` | Auth, database, API proxy, audit logging, stub pages | Phase 1A |
| Phase 2: Clinical AI | `PHASE-2.md` | CTI Builder, Narrative Consistency Analyzer | Phase 1B |
| Phase 3: Financial & Audit | `PHASE-3.md` | Audit Defense, Financial Risk Engine | Phase 1B |
| Phase 4: Operations | `PHASE-4.md` | Staff Training, QAPI Dashboard | Phase 1B |
| Phase 5: Production | `PHASE-5.md` | Testing, CI/CD, deployment, HIPAA hardening | All phases |

### Dependency Graph

```
Phase 0 (DONE)
    └── Phase 1A (CDI Engine + Eligibility Screener)
         └── Phase 1B (Infrastructure: Auth, DB, API, Stubs)
              ├── Phase 2 (CTI Builder + Narrative Analyzer)
              ├── Phase 3 (Audit Defense + Financial Risk)
              └── Phase 4 (Training + QAPI)
                   └── Phase 5 (Production Prep)
```

Phases 2, 3, and 4 can be worked in parallel after Phase 1B is complete.

---

## KEY REFERENCE FILES

These are the source-of-truth documents:

| File | Purpose |
|------|---------|
| `guides/DECISIONS.md` | All decisions, patterns, conventions, file inventory |
| `guides/ROADMAP.md` | This file — guide index and workflow instructions |
| `Parrish-Halo-Project-Plan.docx` | Original project plan with full requirements |
| `src/types/index.ts` | All TypeScript types and constants |
| `src/lib/demo-data.ts` | Demo patient data used across all modules |
| `src/components/ui/index.tsx` | Shared UI component library |

---

## TECHNICAL CONTEXT

### Installed Dependencies
- `next` (15.x) — Framework
- `react` / `react-dom` (19.x) — UI
- `typescript` — Type safety
- `tailwindcss` — Styling
- `lucide-react` — Icons
- `zustand` — Client state management
- `@tanstack/react-query` — Server state management

### Not Yet Installed (will be needed)
- `prisma` / `@prisma/client` — Database ORM (Phase 1B, pending P-002)
- `next-auth` — Authentication (Phase 1B, pending P-003)
- `vitest` / `@testing-library/react` / `playwright` — Testing (Phase 5, pending P-006)
- `zod` — Schema validation (Phase 1B)

### Project Structure Convention
```
src/
├── app/                          # Next.js App Router pages
│   ├── (dashboard)/              # Dashboard route group (all module pages)
│   │   └── [module]/page.tsx     # Each module gets its own page
│   ├── api/                      # Server-side API routes
│   │   └── ai/route.ts           # Claude API proxy
│   ├── layout.tsx                # Root layout with AppShell
│   └── page.tsx                  # Dashboard / Command Center
├── components/
│   ├── ui/                       # Shared primitives (Card, Badge, etc.)
│   └── layout/                   # App shell, sidebar
├── lib/                          # Utilities, demo data, helpers
├── types/                        # Centralized TypeScript types
├── stores/                       # Zustand stores
└── hooks/                        # Custom React hooks
```
