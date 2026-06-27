export type ActivityType = 'application' | 'website' | 'idle' | 'unknown';

export type PermissionState = 'unknown' | 'granted' | 'denied' | 'unavailable';

export type TrackingStatus = 'active' | 'paused' | 'needs-permission';

export type TimeRange = 'today' | 'week' | 'month' | 'all';

export type ActivitySession = {
  id: string;
  startTimestamp: string;
  endTimestamp: string;
  durationSeconds: number;
  activityType: ActivityType;
  appName: string;
  processName: string;
  windowTitle: string | null;
  domain: string | null;
  pageTitle: string | null;
  category: string;
  source: string;
};

export type NewActivitySession = Omit<ActivitySession, 'id'> & {
  id?: string;
};

export type SummaryItem = {
  label: string;
  seconds: number;
};

export type AppModel = {
  trackingStatus: TrackingStatus;
  usageAccess: PermissionState;
  accessibilityAccess: PermissionState;
  websiteTrackingEnabled: boolean;
  trackingPaused: boolean;
  idleTimeoutMinutes: number;
  timezoneLabel: string;
  selectedRange: TimeRange;
  totalActiveSeconds: number;
  totalIdleSeconds: number;
  topApps: SummaryItem[];
  topWebsites: SummaryItem[];
  recentSessions: ActivitySession[];
};
