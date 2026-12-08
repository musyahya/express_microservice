import { Database } from "bun:sqlite";

const db = new Database("notification.sqlite", { create: true });

db.run(`
  CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    is_read INTEGER DEFAULT 0,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )
`);

export interface NotificationRecord {
  id: string;
  user_id: string;
  title: string;
  message: string;
  is_read: number;
  created_at: string;
}

export default db;