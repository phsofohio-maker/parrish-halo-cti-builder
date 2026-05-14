import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";

// ============================================================
// File Storage
// Adapter pattern: local dev writes to ./uploads (encrypted at rest);
// production swap to S3 by implementing FileStorage against the same interface.
// All files are AES-256-GCM encrypted before being written.
// ============================================================

export interface FileMetadata {
  fileId: string;
  filename: string;
  mimeType: string;
  size: number;
  uploadedAt: string;
  uploadedBy: string;
  organizationId: string;
}

export interface FileStorage {
  upload(buffer: Buffer, metadata: Omit<FileMetadata, "fileId" | "uploadedAt" | "size">): Promise<FileMetadata>;
  download(fileId: string): Promise<{ buffer: Buffer; metadata: FileMetadata }>;
  delete(fileId: string): Promise<void>;
  getMetadata(fileId: string): Promise<FileMetadata>;
}

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12;
const TAG_LENGTH = 16;

function getKey(): Buffer {
  const raw = process.env.FILE_ENCRYPTION_KEY;
  if (!raw) {
    throw new Error("FILE_ENCRYPTION_KEY environment variable is not set");
  }
  const key = Buffer.from(raw, "base64");
  if (key.length !== 32) {
    throw new Error(
      `FILE_ENCRYPTION_KEY must decode to 32 bytes (got ${key.length}). Generate with: openssl rand -base64 32`,
    );
  }
  return key;
}

function encrypt(plaintext: Buffer): { iv: Buffer; tag: Buffer; ciphertext: Buffer } {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, getKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const tag = cipher.getAuthTag();
  return { iv, tag, ciphertext };
}

function decrypt(iv: Buffer, tag: Buffer, ciphertext: Buffer): Buffer {
  const decipher = crypto.createDecipheriv(ALGORITHM, getKey(), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]);
}

export class LocalFileStorage implements FileStorage {
  private readonly base: string;

  constructor(base?: string) {
    this.base = path.resolve(base ?? process.env.FILE_STORAGE_PATH ?? "./uploads");
  }

  private async ensureDir() {
    await fs.mkdir(this.base, { recursive: true });
  }

  private dataPath(fileId: string) {
    // fileId is a cuid-ish opaque string; we treat it as an opaque token.
    if (!/^[A-Za-z0-9_-]+$/.test(fileId)) throw new Error("invalid fileId");
    return path.join(this.base, `${fileId}.enc`);
  }

  private metaPath(fileId: string) {
    if (!/^[A-Za-z0-9_-]+$/.test(fileId)) throw new Error("invalid fileId");
    return path.join(this.base, `${fileId}.json`);
  }

  async upload(
    buffer: Buffer,
    meta: Omit<FileMetadata, "fileId" | "uploadedAt" | "size">,
  ): Promise<FileMetadata> {
    await this.ensureDir();
    const fileId = crypto.randomBytes(16).toString("base64url");
    const { iv, tag, ciphertext } = encrypt(buffer);
    // Layout: [IV (12)][TAG (16)][CIPHERTEXT]
    const payload = Buffer.concat([iv, tag, ciphertext]);
    await fs.writeFile(this.dataPath(fileId), payload);

    const metadata: FileMetadata = {
      fileId,
      filename: meta.filename,
      mimeType: meta.mimeType,
      size: buffer.length,
      uploadedAt: new Date().toISOString(),
      uploadedBy: meta.uploadedBy,
      organizationId: meta.organizationId,
    };
    await fs.writeFile(this.metaPath(fileId), JSON.stringify(metadata, null, 2));
    return metadata;
  }

  async download(fileId: string): Promise<{ buffer: Buffer; metadata: FileMetadata }> {
    const metadata = await this.getMetadata(fileId);
    const payload = await fs.readFile(this.dataPath(fileId));
    const iv = payload.subarray(0, IV_LENGTH);
    const tag = payload.subarray(IV_LENGTH, IV_LENGTH + TAG_LENGTH);
    const ciphertext = payload.subarray(IV_LENGTH + TAG_LENGTH);
    const buffer = decrypt(iv, tag, ciphertext);
    return { buffer, metadata };
  }

  async delete(fileId: string): Promise<void> {
    await Promise.all([
      fs.rm(this.dataPath(fileId), { force: true }),
      fs.rm(this.metaPath(fileId), { force: true }),
    ]);
  }

  async getMetadata(fileId: string): Promise<FileMetadata> {
    const raw = await fs.readFile(this.metaPath(fileId), "utf8");
    return JSON.parse(raw) as FileMetadata;
  }
}

let _storage: FileStorage | null = null;
export function getFileStorage(): FileStorage {
  if (!_storage) _storage = new LocalFileStorage();
  return _storage;
}
