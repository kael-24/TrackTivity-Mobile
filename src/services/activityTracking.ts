import { NewActivitySession, PermissionState } from '../types';
import {
  getSetting,
  saveActivitySessions,
  setSetting
} from '../storage/repositories';
import { getUsageAccessModule, UsageAccessEvent } from '../native/TrackTivityUsageAccess';

type RefreshResult = {
  usageAccess: PermissionState;
  savedSessions: number;
};

const maxInitialLookbackMs = 60 * 60 * 1000;
const minimumSessionSeconds = 1;

export async function refreshActivityTracking(): Promise<RefreshResult> {
  const nativeUsageAccess = getUsageAccessModule();

  if (!nativeUsageAccess) {
    await setSetting('usage_access_enabled', 'unavailable');
    return { usageAccess: 'unavailable', savedSessions: 0 };
  }

  const hasAccess = nativeUsageAccess.hasUsageAccess();
  await setSetting('usage_access_enabled', hasAccess ? 'granted' : 'denied');

  if (!hasAccess) {
    return { usageAccess: 'denied', savedSessions: 0 };
  }

  const trackingPaused = (await getSetting('tracking_paused')) === 'true';
  const nowMs = Date.now();

  if (trackingPaused) {
    await setSetting('last_tracking_scan_at', String(nowMs));
    return { usageAccess: 'granted', savedSessions: 0 };
  }

  const idleTimeout = Number((await getSetting('idle_timeout_minutes')) ?? '3') || 3;
  const previousScanAt = Number(await getSetting('last_tracking_scan_at'));
  const startMs = Number.isFinite(previousScanAt) && previousScanAt > 0 ? previousScanAt : nowMs - maxInitialLookbackMs;
  const events = await nativeUsageAccess.queryUsageEvents(startMs, nowMs);
  const sessions = await normalizeUsageEvents(events, nowMs);
  const savedSessions = await saveActivitySessions(sessions, idleTimeout);

  await setSetting('last_tracking_scan_at', String(nowMs));

  return { usageAccess: 'granted', savedSessions };
}

export async function openUsageAccessSettings() {
  const nativeUsageAccess = getUsageAccessModule();

  if (!nativeUsageAccess) {
    await setSetting('usage_access_enabled', 'unavailable');
    return false;
  }

  nativeUsageAccess.openUsageAccessSettings();
  return true;
}

export async function setTrackingPaused(paused: boolean) {
  await setSetting('tracking_paused', paused ? 'true' : 'false');

  if (!paused) {
    await setSetting('last_tracking_scan_at', String(Date.now()));
  }
}

export async function setIdleTimeoutMinutes(minutes: number) {
  await setSetting('idle_timeout_minutes', String(minutes));
}

async function normalizeUsageEvents(events: UsageAccessEvent[], nowMs: number): Promise<NewActivitySession[]> {
  const foregroundByPackage = new Map<string, UsageAccessEvent>();
  const sortedEvents = [...events]
    .filter((event) => event.packageName && Number.isFinite(event.timestampMs))
    .sort((left, right) => left.timestampMs - right.timestampMs);
  const sessions: NewActivitySession[] = [];

  for (const event of sortedEvents) {
    if (event.eventType === 'foreground') {
      foregroundByPackage.set(event.packageName, event);
      continue;
    }

    const foregroundEvent = foregroundByPackage.get(event.packageName);

    if (!foregroundEvent) {
      continue;
    }

    const session = await createApplicationSession(foregroundEvent, event.timestampMs);

    if (session) {
      sessions.push(session);
    }

    foregroundByPackage.delete(event.packageName);
  }

  for (const foregroundEvent of foregroundByPackage.values()) {
    const session = await createApplicationSession(foregroundEvent, nowMs);

    if (session) {
      sessions.push(session);
    }
  }

  return sessions.sort(
    (left, right) => new Date(left.startTimestamp).getTime() - new Date(right.startTimestamp).getTime()
  );
}

async function createApplicationSession(
  foregroundEvent: UsageAccessEvent,
  endMs: number
): Promise<NewActivitySession | null> {
  if (endMs <= foregroundEvent.timestampMs) {
    return null;
  }

  const durationSeconds = Math.round((endMs - foregroundEvent.timestampMs) / 1000);

  if (durationSeconds < minimumSessionSeconds) {
    return null;
  }

  const packageName = foregroundEvent.packageName;

  return {
    startTimestamp: new Date(foregroundEvent.timestampMs).toISOString(),
    endTimestamp: new Date(endMs).toISOString(),
    durationSeconds,
    activityType: packageName ? 'application' : 'unknown',
    appName: await getAppLabel(packageName),
    processName: packageName || 'unknown',
    windowTitle: null,
    domain: null,
    pageTitle: null,
    category: 'uncategorized',
    source: 'android'
  };
}

async function getAppLabel(packageName: string) {
  const nativeUsageAccess = getUsageAccessModule();

  if (!nativeUsageAccess || !packageName) {
    return packageName || 'Unknown app';
  }

  return nativeUsageAccess.getInstalledAppLabel(packageName) ?? packageName;
}
