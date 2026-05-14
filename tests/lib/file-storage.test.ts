import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { promises as fs } from "fs";
import path from "path";
import os from "os";
import crypto from "crypto";
import { LocalFileStorage } from "@/lib/file-storage";

let tmpDir: string;
let prevKey: string | undefined;

beforeEach(async () => {
  tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "parrish-halo-test-"));
  prevKey = process.env.FILE_ENCRYPTION_KEY;
  process.env.FILE_ENCRYPTION_KEY = crypto.randomBytes(32).toString("base64");
});

afterEach(async () => {
  if (prevKey === undefined) delete process.env.FILE_ENCRYPTION_KEY;
  else process.env.FILE_ENCRYPTION_KEY = prevKey;
  await fs.rm(tmpDir, { recursive: true, force: true });
});

describe("LocalFileStorage", () => {
  it("encrypts at rest and decrypts on download", async () => {
    const storage = new LocalFileStorage(tmpDir);
    const plaintext = Buffer.from("the patient's terminal diagnosis is documented", "utf8");

    const meta = await storage.upload(plaintext, {
      filename: "note.txt",
      mimeType: "text/plain",
      uploadedBy: "user-1",
      organizationId: "org-1",
    });

    const onDiskPath = path.join(tmpDir, `${meta.fileId}.enc`);
    const onDiskBytes = await fs.readFile(onDiskPath);
    expect(onDiskBytes.includes(plaintext)).toBe(false);

    const { buffer, metadata } = await storage.download(meta.fileId);
    expect(buffer.toString("utf8")).toBe("the patient's terminal diagnosis is documented");
    expect(metadata.organizationId).toBe("org-1");
    expect(metadata.size).toBe(plaintext.length);
  });

  it("rejects an invalid fileId", async () => {
    const storage = new LocalFileStorage(tmpDir);
    await expect(storage.download("../../etc/passwd")).rejects.toThrow();
  });

  it("removes both data and metadata on delete", async () => {
    const storage = new LocalFileStorage(tmpDir);
    const meta = await storage.upload(Buffer.from("x"), {
      filename: "x.txt",
      mimeType: "text/plain",
      uploadedBy: "u",
      organizationId: "o",
    });
    await storage.delete(meta.fileId);
    await expect(storage.getMetadata(meta.fileId)).rejects.toThrow();
  });
});
