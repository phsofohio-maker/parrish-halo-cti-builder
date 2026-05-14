# Parrish Halo — Claude Code Instructions

## Start Here
1. Read `COMMAND-CENTER.md` — the single source of truth for all architecture decisions, naming conventions, and project structure.
2. Check which phase guide you're working on (see Phase Guide Index in the Command Center).
3. Follow the phase guide step by step. Each task has a clear deliverable and completion criteria.

## Critical Rules
- **Never put API keys in client code.** All AI calls go through `/api/ai/*` routes.
- **Every patient-facing component must support HIPAA Safe Mode.** Use `useHipaaMode()` from `@/components/layout/AppShell`.
- **Use shared UI components** from `@/components/ui` — don't create one-off styled divs.
- **Run `npm run build` after completing each phase** to verify no TypeScript or build errors.
- **Update COMMAND-CENTER.md** when making architectural decisions or adding dependencies.

## Project Plan
The full project spec is in `/Parrish-Halo-Project-Plan.docx` (project files). Refer to it for module requirements, LCD categories, risk register, and success metrics.

@AGENTS.md
