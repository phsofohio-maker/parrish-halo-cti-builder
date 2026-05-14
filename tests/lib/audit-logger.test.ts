import { describe, it, expect, vi, beforeEach } from "vitest";

const createMock = vi.fn();

vi.mock("@/lib/prisma", () => ({
  prisma: {
    auditEvent: {
      create: (...args: unknown[]) => createMock(...args),
    },
  },
}));

import { logAudit } from "@/lib/audit-logger";

beforeEach(() => {
  createMock.mockReset();
  createMock.mockResolvedValue({ id: "audit-1" });
});

describe("logAudit", () => {
  it("persists the expected fields", async () => {
    await logAudit({
      userId: "user-1",
      organizationId: "org-1",
      action: "CALL_AI",
      resourceType: "document_score",
      resourceId: "doc-42",
      metadata: { latencyMs: 314 },
    });

    expect(createMock).toHaveBeenCalledTimes(1);
    const arg = createMock.mock.calls[0][0];
    expect(arg.data.userId).toBe("user-1");
    expect(arg.data.organizationId).toBe("org-1");
    expect(arg.data.action).toBe("CALL_AI");
    expect(arg.data.resourceType).toBe("document_score");
    expect(arg.data.resourceId).toBe("doc-42");
    expect(arg.data.metadata).toEqual({ latencyMs: 314 });
  });

  it("does not throw when the database insert fails", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    createMock.mockRejectedValueOnce(new Error("db down"));
    await expect(
      logAudit({
        userId: "user-1",
        organizationId: "org-1",
        action: "LOGIN_FAIL",
        resourceType: "session",
      }),
    ).resolves.toBeUndefined();
    expect(consoleSpy).toHaveBeenCalled();
    consoleSpy.mockRestore();
  });
});
