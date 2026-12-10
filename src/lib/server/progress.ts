import { createHash, randomInt } from "node:crypto";
import { getDb } from "./db.js";
import { CODE_ALPHABET, CODE_LENGTH, formatCode, normalizeCode } from "#lib/code.js";
import { normalizeState } from "#lib/model.js";
import type { AppState } from "#lib/model.js";

export function hashCode(code: string): string {
  return createHash("sha256").update(normalizeCode(code)).digest("hex");
}

function generateCode(): string {
  let code = "";
  for (let index = 0; index < CODE_LENGTH; index++) {
    code += CODE_ALPHABET.charAt(randomInt(CODE_ALPHABET.length));
  }
  return formatCode(code);
}

export function createProgress(state: unknown): string {
  const clean = JSON.stringify(normalizeState(state));
  const insert = getDb().prepare("INSERT INTO progress (code_hash, state) VALUES (?, ?)");
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = generateCode();
    try {
      insert.run(hashCode(code), clean);
      return code;
    } catch (error) {
      if ((error as { code?: string }).code !== "SQLITE_CONSTRAINT_UNIQUE") throw error;
    }
  }
  throw new Error("Kon geen unieke code maken.");
}

interface ProgressRow {
  state: string;
}

export function readProgress(code: string): AppState | null {
  const row = getDb().prepare("SELECT state FROM progress WHERE code_hash = ?").get(hashCode(code)) as ProgressRow | undefined;
  if (!row) return null;
  try {
    return normalizeState(JSON.parse(row.state) as unknown);
  } catch {
    return null;
  }
}

export function writeProgress(code: string, state: unknown): boolean {
  const result = getDb()
    .prepare("UPDATE progress SET state = ?, updated_at = datetime('now') WHERE code_hash = ?")
    .run(JSON.stringify(normalizeState(state)), hashCode(code));
  return result.changes > 0;
}
