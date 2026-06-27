import { ActivitySession, ActivityType, NewActivitySession, SummaryItem } from '../types';
import { getDatabase } from './database';

type SessionRow = {
  id: string;
  start_timestamp: string;
  end_timestamp: string;
  duration_seconds: number;
  activity_type: ActivityType;
  app_name: string;
  process_name: string;
  window_title: string | null;
  domain: string | null;
  page_title: string | null;
  category: string;
  source: string;
};

export async function getRecentSessions(limit = 25): Promise<ActivitySession[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<SessionRow>(
    `SELECT id, start_timestamp, end_timestamp, duration_seconds, activity_type,
      app_name, process_name, window_title, domain, page_title, category, source
     FROM activity_sessions
     ORDER BY start_timestamp DESC
     LIMIT ?`,
    [limit]
  );

  return rows.map(mapSessionRow);
}

export async function getDurationTotal(activityTypes: ActivityType[]) {
  const database = await getDatabase();
  const placeholders = activityTypes.map(() => '?').join(', ');
  const row = await database.getFirstAsync<{ total: number | null }>(
    `SELECT SUM(duration_seconds) AS total
     FROM activity_sessions
     WHERE activity_type IN (${placeholders})`,
    activityTypes
  );

  return row?.total ?? 0;
}

export async function getTopApps(limit = 5): Promise<SummaryItem[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<{ label: string; seconds: number }>(
    `SELECT app_name AS label, SUM(duration_seconds) AS seconds
     FROM activity_sessions
     WHERE activity_type = 'application'
     GROUP BY app_name
     ORDER BY seconds DESC
     LIMIT ?`,
    [limit]
  );

  return rows;
}

export async function getTopWebsites(limit = 5): Promise<SummaryItem[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<{ label: string; seconds: number }>(
    `SELECT domain AS label, SUM(duration_seconds) AS seconds
     FROM activity_sessions
     WHERE activity_type = 'website' AND domain IS NOT NULL AND domain != ''
     GROUP BY domain
     ORDER BY seconds DESC
     LIMIT ?`,
    [limit]
  );

  return rows;
}

export async function getSetting(key: string) {
  const database = await getDatabase();
  const row = await database.getFirstAsync<{ value: string }>(
    'SELECT value FROM settings WHERE key = ?',
    [key]
  );

  return row?.value ?? null;
}

export async function setSetting(key: string, value: string) {
  const database = await getDatabase();
  const now = new Date().toISOString();

  await database.runAsync(
    `INSERT INTO settings (key, value, updated_at)
     VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
    [key, value, now]
  );
}

export async function insertActivitySession(session: NewActivitySession) {
  const database = await getDatabase();
  const now = new Date().toISOString();
  const id = session.id ?? createId();

  await database.runAsync(
    `INSERT OR REPLACE INTO activity_sessions (
      id, start_timestamp, end_timestamp, duration_seconds, activity_type, app_name,
      process_name, window_title, domain, page_title, category, source, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      session.startTimestamp,
      session.endTimestamp,
      session.durationSeconds,
      session.activityType,
      session.appName,
      session.processName,
      session.windowTitle,
      session.domain,
      session.pageTitle,
      session.category,
      session.source,
      now,
      now
    ]
  );

  return id;
}

export async function getLatestSessionBefore(startTimestamp: string): Promise<ActivitySession | null> {
  const database = await getDatabase();
  const row = await database.getFirstAsync<SessionRow>(
    `SELECT id, start_timestamp, end_timestamp, duration_seconds, activity_type,
      app_name, process_name, window_title, domain, page_title, category, source
     FROM activity_sessions
     WHERE end_timestamp <= ?
     ORDER BY end_timestamp DESC
     LIMIT 1`,
    [startTimestamp]
  );

  return row ? mapSessionRow(row) : null;
}

export async function extendActivitySession(sessionId: string, endTimestamp: string, durationSeconds: number) {
  const database = await getDatabase();

  await database.runAsync(
    `UPDATE activity_sessions
     SET end_timestamp = ?, duration_seconds = ?, updated_at = ?
     WHERE id = ?`,
    [endTimestamp, durationSeconds, new Date().toISOString(), sessionId]
  );
}

export async function saveActivitySessions(sessions: NewActivitySession[], idleTimeoutMinutes: number) {
  let saved = 0;

  for (const session of sessions) {
    const latest = await getLatestSessionBefore(session.startTimestamp);

    if (latest) {
      const gapSeconds = secondsBetween(latest.endTimestamp, session.startTimestamp);
      const canMerge =
        session.activityType === 'application' &&
        latest.activityType === 'application' &&
        latest.processName === session.processName &&
        gapSeconds >= 0 &&
        gapSeconds < idleTimeoutMinutes * 60;

      if (canMerge) {
        await extendActivitySession(
          latest.id,
          session.endTimestamp,
          secondsBetween(latest.startTimestamp, session.endTimestamp)
        );
        saved += 1;
        continue;
      }

      if (gapSeconds >= idleTimeoutMinutes * 60) {
        await insertActivitySession({
          startTimestamp: latest.endTimestamp,
          endTimestamp: session.startTimestamp,
          durationSeconds: gapSeconds,
          activityType: 'idle',
          appName: 'Idle',
          processName: 'idle',
          windowTitle: null,
          domain: null,
          pageTitle: null,
          category: 'uncategorized',
          source: 'android'
        });
        saved += 1;
      }
    }

    await insertActivitySession(session);
    saved += 1;
  }

  return saved;
}

function mapSessionRow(row: SessionRow): ActivitySession {
  return {
    id: row.id,
    startTimestamp: row.start_timestamp,
    endTimestamp: row.end_timestamp,
    durationSeconds: row.duration_seconds,
    activityType: row.activity_type,
    appName: row.app_name,
    processName: row.process_name,
    windowTitle: row.window_title,
    domain: row.domain,
    pageTitle: row.page_title,
    category: row.category,
    source: row.source
  };
}

function secondsBetween(startTimestamp: string, endTimestamp: string) {
  return Math.max(0, Math.round((new Date(endTimestamp).getTime() - new Date(startTimestamp).getTime()) / 1000));
}

function createId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
