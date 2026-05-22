import Database from 'better-sqlite3';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const DB_PATH = process.env.DATABASE_PATH ?? 'data/app.db';

mkdirSync(dirname(DB_PATH), { recursive: true });

export const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
	CREATE TABLE IF NOT EXISTS users (
		id            INTEGER PRIMARY KEY AUTOINCREMENT,
		username      TEXT NOT NULL UNIQUE,
		display_name  TEXT NOT NULL,
		password_hash TEXT NOT NULL,
		password_salt TEXT NOT NULL,
		created_at    TEXT NOT NULL DEFAULT (datetime('now'))
	);

	CREATE TABLE IF NOT EXISTS auth_sessions (
		id         TEXT PRIMARY KEY,
		user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
		expires_at TEXT NOT NULL,
		created_at TEXT NOT NULL DEFAULT (datetime('now'))
	);

	CREATE INDEX IF NOT EXISTS idx_auth_sessions_user ON auth_sessions(user_id);

	CREATE TABLE IF NOT EXISTS cases (
		id                INTEGER PRIMARY KEY AUTOINCREMENT,
		name              TEXT NOT NULL,
		assignment_type   TEXT NOT NULL,
		start_date        TEXT NOT NULL,
		jugendamt_contact TEXT,
		hilfeplan_goals   TEXT,
		created_at        TEXT NOT NULL DEFAULT (datetime('now')),
		created_by        INTEGER NOT NULL REFERENCES users(id)
	);

	CREATE INDEX IF NOT EXISTS idx_cases_created_at ON cases(created_at DESC);

	CREATE TABLE IF NOT EXISTS case_sessions (
		id               INTEGER PRIMARY KEY AUTOINCREMENT,
		case_id          INTEGER NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
		occurred_at      TEXT NOT NULL,
		duration_minutes INTEGER NOT NULL,
		modality         TEXT NOT NULL,
		location         TEXT,
		present_persons  TEXT,
		notes            TEXT,
		created_at       TEXT NOT NULL DEFAULT (datetime('now')),
		created_by       INTEGER NOT NULL REFERENCES users(id)
	);

	CREATE INDEX IF NOT EXISTS idx_case_sessions_case ON case_sessions(case_id, occurred_at DESC);
`);
