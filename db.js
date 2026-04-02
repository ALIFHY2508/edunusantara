const path = require("path");
const sqlite3 = require("sqlite3").verbose();
const fs = require("fs");

const DB_PATH = process.env.DATABASE_PATH || path.join(__dirname, "data", "edunusantara.db");

function ensureDbDir() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function getDb() {
  ensureDbDir();
  const db = new sqlite3.Database(DB_PATH);
  return db;
}

function migrate(db, cb) {
  db.exec(
    `
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      display_name TEXT NOT NULL,
      profile_data TEXT,
      total_score INTEGER NOT NULL DEFAULT 0,
      last_login_at DATETIME,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS score_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      delta_score INTEGER NOT NULL,
      source TEXT,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `,
    cb
  );
}

function runMigrations(cb) {
  const db = getDb();
  migrate(db, (err) => {
    db.close(() => {
      if (cb) cb(err);
    });
  });
}

module.exports = {
  getDb,
  migrate,
  runMigrations,
};

