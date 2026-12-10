import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";

type Db = InstanceType<typeof Database>;

declare global {
  var __openIctDb: Db | undefined;
}

const databasePath = resolve(process.env.DATABASE_PATH || "data/open-ict.sqlite");

function openDatabase(): Db {
  mkdirSync(dirname(databasePath), { recursive: true });
  const database = new Database(databasePath);
  database.pragma("journal_mode = WAL");
  database.pragma("synchronous = NORMAL");
  database.exec(`
    CREATE TABLE IF NOT EXISTS progress (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code_hash TEXT NOT NULL UNIQUE,
      state TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
  console.log("[open-ict] database:", databasePath);
  return database;
}

// Open pas bij het eerste echte verzoek. Zo maakt een build geen database aan.
export function getDb(): Db {
  if (globalThis.__openIctDb) return globalThis.__openIctDb;
  globalThis.__openIctDb = openDatabase();
  return globalThis.__openIctDb;
}
