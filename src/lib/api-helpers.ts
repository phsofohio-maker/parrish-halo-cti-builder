import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { canAccessModule, canPerformAction, type Action } from "@/lib/rbac";
import { aiRateLimiter, rateKey } from "@/lib/rate-limit";
import type { ModuleId, UserRole } from "@/types";

// ============================================================
// Route handler helpers
// Keep route files thin: auth + rbac + rate-limit + audit are reused everywhere.
// ============================================================

export interface AuthedSession {
  userId: string;
  organizationId: string;
  role: UserRole;
  email: string;
}

export async function requireSession(): Promise<AuthedSession | NextResponse> {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  }
  return {
    userId: session.user.id,
    organizationId: session.user.organizationId,
    role: session.user.role,
    email: session.user.email,
  };
}

export function requireModule(
  session: AuthedSession,
  moduleId: ModuleId,
): NextResponse | null {
  if (!canAccessModule(session.role, moduleId)) {
    return NextResponse.json(
      { error: "forbidden", reason: `role ${session.role} cannot access module ${moduleId}` },
      { status: 403 },
    );
  }
  return null;
}

export function requireAction(session: AuthedSession, action: Action): NextResponse | null {
  if (!canPerformAction(session.role, action)) {
    return NextResponse.json(
      { error: "forbidden", reason: `role ${session.role} cannot perform ${action}` },
      { status: 403 },
    );
  }
  return null;
}

export async function requireRateLimit(
  session: AuthedSession,
  route: string,
): Promise<NextResponse | null> {
  const r = await aiRateLimiter.consume(rateKey(session.userId, session.organizationId, route));
  if (!r.allowed) {
    return NextResponse.json(
      { error: "rate_limited", retryAfterMs: r.resetAt - Date.now() },
      { status: 429, headers: { "Retry-After": String(Math.ceil((r.resetAt - Date.now()) / 1000)) } },
    );
  }
  return null;
}

// Type guard: returns true if the result is a NextResponse (error to return).
export function isErrorResponse(x: unknown): x is NextResponse {
  return x instanceof NextResponse;
}
