import { Database } from "bun:sqlite";

const db = new Database("auth.sqlite", { create: true });

// Buat tabel users secara otomatis jika belum ada
db.run(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )
`);

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  password: string;
  created_at: string;
}

export default db;