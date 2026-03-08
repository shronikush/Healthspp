const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'health.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS meals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    calories INTEGER NOT NULL,
    protein REAL DEFAULT 0,
    carbs REAL DEFAULT 0,
    fat REAL DEFAULT 0,
    fiber REAL DEFAULT 0,
    date TEXT NOT NULL,
    meal_type TEXT DEFAULT 'other',
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS exercises (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    duration_minutes INTEGER NOT NULL,
    calories_burned INTEGER DEFAULT 0,
    date TEXT NOT NULL,
    notes TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS daily_goals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    calories INTEGER DEFAULT 2000,
    protein REAL DEFAULT 150,
    carbs REAL DEFAULT 250,
    fat REAL DEFAULT 65,
    fiber REAL DEFAULT 25,
    updated_at TEXT DEFAULT (datetime('now'))
  );
`);

// Insert default goals if none exist
const goalsCount = db.prepare('SELECT COUNT(*) as count FROM daily_goals').get();
if (goalsCount.count === 0) {
  db.prepare('INSERT INTO daily_goals (calories, protein, carbs, fat, fiber) VALUES (?, ?, ?, ?, ?)')
    .run(2000, 150, 250, 65, 25);
}

module.exports = db;
