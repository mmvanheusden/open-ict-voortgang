import { createHash, randomInt } from "node:crypto";
import { getDb } from "./db.js";
import { CODE_ALPHABET, CODE_LENGTH, formatCode, normalizeCode } from "#lib/code.js";
import { normalizeState } from "#lib/model.js";

export function hashCode(code) {
  return createHash("sha256").update(normalizeCode(code)).digest("hex");
}

function generateCode() {
  let code = "";
  for (let index = 0; index < CODE_LENGTH; index++) {
    code += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)];
  }
  return formatCode(code);
}

export function createProgress(state) {
  const clean = JSON.stringify(normalizeState(state));
  const insert = getDb().prepare("INSERT INTO progress (code_hash, state) VALUES (?, ?)");
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = generateCode();
    try {
      insert.run(hashCode(code), clean);
      return code;
    } catch (error) {
      if (error.code !== "SQLITE_CONSTRAINT_UNIQUE") throw error;
    }
  }
  throw new Error("Kon geen unieke code maken.");
}

export function readProgress(code) {
  const row = getDb().prepare("SELECT state FROM progress WHERE code_hash = ?").get(hashCode(code));
  if (!row) return null;
  try {
    return normalizeState(JSON.parse(row.state));
  } catch {
    return null;
  }
}

export function writeProgress(code, state) {
  const result = getDb()
    .prepare("UPDATE progress SET state = ?, updated_at = datetime('now') WHERE code_hash = ?")
    .run(JSON.stringify(normalizeState(state)), hashCode(code));
  return result.changes > 0;
}
