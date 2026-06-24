import * as SQLite from 'expo-sqlite';

const databaseName = 'tracktivity.db';

let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;

export function getDatabase() {
  databasePromise ??= SQLite.openDatabaseAsync(databaseName);
  return databasePromise;
}

export async function initializeDatabase() {
  const database = await getDatabase();

  await database.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS activity_sessions (
      id TEXT PRIMARY KEY NOT NULL,
      start_timestamp TEXT NOT NULL,
      end_timestamp TEXT NOT NULL,
      duration_seconds INTEGER NOT NULL,
      activity_type TEXT NOT NULL CHECK (activity_type IN ('application', 'website', 'idle', 'unknown')),
      app_name TEXT NOT NULL,
      process_name TEXT NOT NULL,
      window_title TEXT,
      domain TEXT,
      page_title TEXT,
      category TEXT NOT NULL DEFAULT 'uncategorized',
      source TEXT NOT NULL DEFAULT 'android',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_activity_sessions_start_timestamp
      ON activity_sessions(start_timestamp);

    CREATE INDEX IF NOT EXISTS idx_activity_sessions_activity_type
      ON activity_sessions(activity_type);

    CREATE INDEX IF NOT EXISTS idx_activity_sessions_domain
      ON activity_sessions(domain);

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  await seedDefaultSettings(database);
}

async function seedDefaultSettings(database: SQLite.SQLiteDatabase) {
  const now = new Date().toISOString();
  const defaults = [
    ['idle_timeout_minutes', '3'],
    ['tracking_paused', 'false'],
    ['usage_access_enabled', 'unknown'],
    ['accessibility_tracking_enabled', 'unknown'],
    ['website_tracking_enabled', 'false'],
    ['timezone_mode', 'device'],
    ['last_tracking_scan_at', '']
  ];

  for (const [key, value] of defaults) {
    await database.runAsync(
      'INSERT OR IGNORE INTO settings (key, value, updated_at) VALUES (?, ?, ?)',
      [key, value, now]
    );
  }
}
