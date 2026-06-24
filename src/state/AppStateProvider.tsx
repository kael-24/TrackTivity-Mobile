import { createContext, PropsWithChildren, useContext, useEffect, useMemo, useState } from 'react';

import { getDeviceTimezoneLabel } from '../utils/dateTime';
import { AppModel, TimeRange } from '../types';
import {
  getDurationTotal,
  getRecentSessions,
  getSetting,
  getTopApps,
  getTopWebsites
} from '../storage/repositories';

type AppStateContextValue = {
  model: AppModel;
  refresh: () => Promise<void>;
  setSelectedRange: (range: TimeRange) => void;
};

const defaultModel: AppModel = {
  trackingStatus: 'needs-permission',
  usageAccess: 'unknown',
  accessibilityAccess: 'unknown',
  websiteTrackingEnabled: false,
  trackingPaused: false,
  idleTimeoutMinutes: 3,
  timezoneLabel: getDeviceTimezoneLabel(),
  selectedRange: 'today',
  totalActiveSeconds: 0,
  totalIdleSeconds: 0,
  topApps: [],
  topWebsites: [],
  recentSessions: []
};

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: PropsWithChildren) {
  const [model, setModel] = useState<AppModel>(defaultModel);

  async function refresh() {
    const [
      usageAccess,
      accessibilityAccess,
      websiteTrackingEnabled,
      trackingPaused,
      idleTimeout,
      totalActiveSeconds,
      totalIdleSeconds,
      topApps,
      topWebsites,
      recentSessions
    ] = await Promise.all([
      getSetting('usage_access_enabled'),
      getSetting('accessibility_tracking_enabled'),
      getSetting('website_tracking_enabled'),
      getSetting('tracking_paused'),
      getSetting('idle_timeout_minutes'),
      getDurationTotal(['application', 'website', 'unknown']),
      getDurationTotal(['idle']),
      getTopApps(),
      getTopWebsites(),
      getRecentSessions()
    ]);

    const isPaused = trackingPaused === 'true';
    const usageStatus = usageAccess === 'granted' ? 'granted' : usageAccess === 'denied' ? 'denied' : 'unknown';

    setModel((current) => ({
      ...current,
      usageAccess: usageStatus,
      accessibilityAccess:
        accessibilityAccess === 'granted' ? 'granted' : accessibilityAccess === 'denied' ? 'denied' : 'unknown',
      websiteTrackingEnabled: websiteTrackingEnabled === 'true',
      trackingPaused: isPaused,
      idleTimeoutMinutes: idleTimeout ? Number(idleTimeout) : 3,
      trackingStatus: usageStatus === 'granted' ? (isPaused ? 'paused' : 'active') : 'needs-permission',
      totalActiveSeconds,
      totalIdleSeconds,
      topApps,
      topWebsites,
      recentSessions
    }));
  }

  useEffect(() => {
    void refresh();
  }, []);

  const value = useMemo<AppStateContextValue>(
    () => ({
      model,
      refresh,
      setSelectedRange: (selectedRange) => setModel((current) => ({ ...current, selectedRange }))
    }),
    [model]
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppStateModel() {
  const value = useContext(AppStateContext);

  if (!value) {
    throw new Error('useAppStateModel must be used inside AppStateProvider.');
  }

  return value;
}
