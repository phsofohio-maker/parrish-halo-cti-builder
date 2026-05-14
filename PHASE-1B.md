# Phase 1B: Infrastructure & Backend Foundation

**Prerequisites:** Phase 1A complete (all 11 routes rendering, clean build). Read `COMMAND-CENTER.md`.
**Goal:** Build the server-side foundation — auth, database, AI proxy, audit logging — so modules can move off demo data.
**Estimated Effort:** 3–5 sessions

---

## Decisions Required Before Starting

These decisions were deferred from initial scaffolding. They must be resolved before writing code. Update `COMMAND-CENTER.md` with each decision.

### Decision 1: Database

| Option | Pros | Cons |
|--------|------|------|
| **PostgreSQL + Prisma** | Production-grade, row-level security, Prisma gives type-safe queries | Requires running a Postgres instance for local dev |
| **SQLite (dev) + PostgreSQL (prod)** | Zero-config local dev, swap to Postgres for deployment | ORM abstraction layer needed; some SQL behavior differences |
| **Supabase** | Hosted Postgres, built-in auth, row-level security, real-time | Vendor lock-in; may complicate HIPAA BAA |

**Recommendation:** PostgreSQL + Prisma for both dev and prod. Use Docker Compose for local Postgres. This avoids dev/prod divergence and Prisma's type generation integrates beautifully with our existing TypeScript types.

### Decision 2: Authentication

| Option | Pros | Cons |
|--------|------|------|
| **NextAuth.js (Auth.js v5)** | First-party Next.js support, many providers, SAML possible | Complex config for healthcare SSO |
| **Clerk** | Excellent DX, built-in RBAC, SAML/SCIM for enterprise | Paid; another vendor dependency |
| **Custom JWT** | Full control, no vendor | Security risk if not done perfectly |

**Recommendation:** NextAuth.js v5 — free, flexible, supports OAuth/SAML. Healthcare orgs often use Azure AD or Okta, both well-supported.

### Decision 3: Testing Framework

| Option | Pros | Cons |
|--------|------|------|
| **Vitest** | Fast, ESM-native, compatible with Vite ecosystem | Slightly newer, smaller community |
| **Jest** | Battle-tested, huge ecosystem | Slower, ESM config can be painful with Next.js |

**Recommendation:** Vitest — faster, better ESM support, less config friction with modern Next.js.

---

## Task 1: Database Setup (PostgreSQL + Prisma)

### 1a. Install Dependencies

```bash
npm install prisma @prisma/client
npm install -D @types/node
npx prisma init
```

### 1b. Schema Design

Create `prisma/schema.prisma` with these models. Map directly from our TypeScript types but follow Prisma conventions:

**Core Models:**

- **Organization** — multi-tenant root; every record is scoped to an org
- **User** — auth identity with role (admin, compliance_officer, clinician, read_only)
- **Patient** — clinical patient record (maps to our Patient type)
- **Document** — clinical document instance (one of 7 types)
- **DocumentScore** — AI or manual score for a document
- **DocumentIssue** — specific issue found during scoring
- **PreBillResult** — pre-bill scrub result for a patient
- **ValidationResult** — individual validation point result within a pre-bill scrub
- **EligibilityScreening** — referral screening record
- **AuditEvent** — immutable append-only audit trail

**Key Relationships:**
- Organization has many Users, Patients
- Patient belongs to Organization, has many Documents, PreBillResults, EligibilityScreenings
- Document belongs to Patient, has many DocumentScores
- DocumentScore has many DocumentIssues
- All tables include `createdAt`, `updatedAt`, `organizationId` (for multi-tenant filtering)

**Important Constraints:**
- AuditEvent table: no UPDATE or DELETE allowed (append-only). Enforce at application layer.
- Patient data must support soft deletes (`deletedAt` nullable timestamp)
- All PHI fields should be clearly marked with comments for encryption-at-rest auditing

### 1c. Seed Script

Create `prisma/seed.ts` that inserts the demo data from `src/lib/demo-data.ts` into the database. This ensures the demo data works identically whether loaded from the static file or the database.

---

## Task 2: Authentication & Authorization

### 2a. NextAuth Setup

Install and configure NextAuth.js v5:

```bash
npm install next-auth@beta
```

Create the auth configuration:
- `src/lib/auth.ts` — NextAuth config with credentials provider (for dev) and extensible for OAuth/SAML
- `src/app/api/auth/[...nextauth]/route.ts` — API route handler
- `src/middleware.ts` — protect all routes except `/api/auth/*` and login page

### 2b. Role-Based Access Control

Implement RBAC middleware that checks user roles against module access:

| Role | Modules | Actions |
|------|---------|---------|
| admin | All | All (including user management) |
| compliance_officer | All except admin settings | View, edit, run AI tools |
| clinician | Dashboard, Census, CDI, CTI Builder | View, limited edit on own patients |
| read_only | Dashboard, Census | View only |

Create a `src/lib/rbac.ts` utility:

```typescript
export function canAccessModule(role: UserRole, moduleId: ModuleId): boolean
export function canPerformAction(role: UserRole, action: string): boolean
```

### 2c. Login Page

Create `src/app/login/page.tsx` — simple login form. For development, support email/password credentials. The page should:
- Not use the AppShell layout (no sidebar)
- Show the Parrish Halo branding
- Redirect to Dashboard on successful auth

---

## Task 3: Server-Side AI Proxy

### 3a. API Route Structure

Create API routes under `src/app/api/ai/`:

| Route | Method | Purpose |
|-------|--------|---------|
| `/api/ai/eligibility-screen` | POST | Process referral document and return LCD eligibility analysis |
| `/api/ai/cdi-score` | POST | Score a clinical document against LCD criteria |
| `/api/ai/cti-generate` | POST | Generate CTI narrative draft (Phase 2, but stub the route now) |
| `/api/ai/narrative-analyze` | POST | Analyze narrative consistency (Phase 2, but stub the route now) |

### 3b. AI Proxy Middleware

Create `src/lib/ai-client.ts`:

- Wraps the Anthropic SDK (`@anthropic-ai/sdk`)
- Reads API key from environment variable `ANTHROPIC_API_KEY` (never from client)
- Implements request logging (what was sent, what was returned, latency)
- Implements rate limiting (per-user, per-org)
- Implements token counting and usage tracking
- Returns typed responses that match our TypeScript interfaces

```bash
npm install @anthropic-ai/sdk
```

### 3c. Environment Configuration

Create `.env.example` with all required variables:

```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/parrish_halo

# Auth
NEXTAUTH_SECRET=generate-a-secret-here
NEXTAUTH_URL=http://localhost:3000

# AI
ANTHROPIC_API_KEY=sk-ant-...

# File Storage
FILE_STORAGE_PATH=./uploads
```

Add `.env` and `.env.local` to `.gitignore`.

---

## Task 4: Audit Logging Infrastructure

### 4a. Audit Logger Service

Create `src/lib/audit-logger.ts`:

Every PHI access and data modification must be logged. The audit log captures:

- `userId` — who performed the action
- `action` — what they did (VIEW_PATIENT, SCORE_DOCUMENT, RUN_SCRUB, EXPORT_DATA, etc.)
- `resourceType` — what type of resource (patient, document, score, etc.)
- `resourceId` — which specific resource
- `metadata` — additional context (IP address, user agent, request path)
- `timestamp` — when it happened (server-side, not client)
- `organizationId` — which org

### 4b. Audit Middleware

Create Next.js middleware or route handler wrapper that automatically logs:
- All PHI view events (any time patient data is returned from an API route)
- All mutation events (create, update, delete)
- All AI API calls (what was sent, what was returned)
- All export/download events

### 4c. Audit Log Viewer (Stub)

This doesn't need a full UI yet — just an API endpoint that returns audit log entries for an admin user:

`GET /api/audit?userId=&resourceType=&from=&to=`

---

## Task 5: File Upload Pipeline

### 5a. Upload API Route

Create `/api/files/upload` that:
- Accepts multipart file uploads (PDF, images)
- Validates file type and size (max 10MB)
- Stores files in a configurable location (local filesystem for dev, S3 for prod)
- Returns a file reference ID and metadata

### 5b. File Storage Abstraction

Create `src/lib/file-storage.ts` with an interface that supports:
- `upload(file: Buffer, metadata: FileMetadata): Promise<string>` — returns file ID
- `download(fileId: string): Promise<Buffer>`
- `delete(fileId: string): Promise<void>`
- `getMetadata(fileId: string): Promise<FileMetadata>`

Implement a local filesystem adapter for development. The interface should be swappable for S3 in production without changing calling code.

### 5c. Encryption

All stored files must be encrypted at rest. For local dev, use Node.js crypto with AES-256-GCM. The encryption key comes from an environment variable `FILE_ENCRYPTION_KEY`.

---

## Task 6: Testing Foundation

### 6a. Setup Vitest

```bash
npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom
```

Configure `vitest.config.ts` with:
- jsdom environment for component tests
- Path alias support matching tsconfig
- Coverage reporting

### 6b. Initial Test Suite

Write tests for:
- Type validation (ensure demo data matches type definitions)
- `getCensusMetrics()` function
- RBAC utility functions
- Audit logger (unit test that it captures the right fields)
- UI components (Card, Badge, ScoreBar render correctly)

---

## Completion Checklist

- [ ] Database decision made and documented in COMMAND-CENTER.md
- [ ] Auth decision made and documented in COMMAND-CENTER.md
- [ ] Prisma schema created with all core models
- [ ] Database migrations run successfully
- [ ] Seed script populates demo data
- [ ] NextAuth configured with credentials provider
- [ ] RBAC utility implemented and tested
- [ ] Login page created (outside AppShell)
- [ ] AI proxy routes created (eligibility-screen and cdi-score functional, others stubbed)
- [ ] AI client wrapper with logging and rate limiting
- [ ] Environment variables documented in .env.example
- [ ] Audit logging service implemented
- [ ] Audit middleware capturing PHI access
- [ ] File upload route with encryption
- [ ] File storage abstraction (local adapter)
- [ ] Vitest configured and initial tests passing
- [ ] `npm run build` still passes
- [ ] COMMAND-CENTER.md updated with all decisions and new dependencies
