import { ActivitySession, ActivityType, SummaryItem } from '../types';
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
