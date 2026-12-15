// db.js – SQLite database initialization and schema setup
// Uses better-sqlite3 for synchronous, high-performance SQLite access
// Database file: server/toc_smartlab.db (auto-created on first run)

import Database from 'better-sqlite3'
import fs from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join, isAbsolute, resolve } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const configuredDbPath = process.env.DB_PATH || './toc_smartlab.db'
const DB_PATH = isAbsolute(configuredDbPath)
  ? configuredDbPath
  : resolve(__dirname, configuredDbPath)

fs.mkdirSync(dirname(DB_PATH), { recursive: true })

let db

export function getDb() {
  if (db) return db

  db = new Database(DB_PATH)

  // Enable WAL mode for better concurrent read performance
  db.pragma('journal_mode = WAL')
  db.pragma('foreign_keys = ON')

  // ── Create Tables ──────────────────────────────────────────────────────────

  db.exec(`
    -- Quiz scores: every quiz attempt the student makes
    CREATE TABLE IF NOT EXISTS quiz_scores (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      topic       TEXT    NOT NULL,
      score       INTEGER NOT NULL,
      total       INTEGER NOT NULL,
      time_taken  INTEGER NOT NULL DEFAULT 0,
      mode        TEXT    NOT NULL DEFAULT 'practice',
      created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
    );

    -- Solver history: problems solved in the Automata Solver
    CREATE TABLE IF NOT EXISTS solver_history (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      type        TEXT    NOT NULL,
      input       TEXT    NOT NULL DEFAULT '',
      result      TEXT    NOT NULL DEFAULT '',
      created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
    );

    -- Diagram challenge attempts
    CREATE TABLE IF NOT EXISTS diagram_attempts (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      topic       TEXT    NOT NULL DEFAULT 'dfa',
      correct     INTEGER NOT NULL DEFAULT 0,
      created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
    );

    -- Reverse Automata Lab attempts
    CREATE TABLE IF NOT EXISTS reverse_attempts (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      correct     INTEGER NOT NULL DEFAULT 0,
      created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
    );

    -- Topics visited by the student
    CREATE TABLE IF NOT EXISTS topics_visited (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      topic       TEXT    NOT NULL UNIQUE,
      first_visit TEXT    NOT NULL DEFAULT (datetime('now'))
    );

    -- Session metadata: streak tracking, last visit
    CREATE TABLE IF NOT EXISTS session_meta (
      key         TEXT PRIMARY KEY,
      value       TEXT NOT NULL
    );
  `)

  // ── Create Indexes for faster queries ──────────────────────────────────────

  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_quiz_topic      ON quiz_scores(topic);
    CREATE INDEX IF NOT EXISTS idx_quiz_created     ON quiz_scores(created_at);
    CREATE INDEX IF NOT EXISTS idx_solver_created   ON solver_history(created_at);
    CREATE INDEX IF NOT EXISTS idx_diagram_topic    ON diagram_attempts(topic);
    CREATE INDEX IF NOT EXISTS idx_diagram_created  ON diagram_attempts(created_at);
    CREATE INDEX IF NOT EXISTS idx_reverse_created  ON reverse_attempts(created_at);
  `)

  // Initialize session meta defaults if they don't exist
  const insertMeta = db.prepare(
    'INSERT OR IGNORE INTO session_meta (key, value) VALUES (?, ?)'
  )
  insertMeta.run('streak_days', '0')
  insertMeta.run('last_visit', '')

  console.log(`[DB] SQLite database ready at ${DB_PATH}`)
  return db
}

export function closeDb() {
  if (db) {
    db.close()
    db = null
    console.log('[DB] Database connection closed')
  }
}
