import { createContext, PropsWithChildren, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';

import { getDeviceTimezoneLabel } from '../utils/dateTime';
import { AppModel, PermissionState, TimeRange } from '../types';
import {
  getDurationTotal,
  getRecentSessions,
  getSetting,
  getTopApps,
  getTopWebsites
} from '../storage/repositories';
import {
  openUsageAccessSettings,
  refreshActivityTracking,
  setIdleTimeoutMinutes,
  setTrackingPaused
} from '../services/activityTracking';

type AppStateContextValue = {
  model: AppModel;
  refresh: () => Promise<void>;
  openUsageSettings: () => Promise<void>;
  refreshTrackingNow: () => Promise<void>;
  setPaused: (paused: boolean) => Promise<void>;
  setIdleTimeout: (minutes: number) => Promise<void>;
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

  const refreshModel = useCallback(async () => {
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
    const usageStatus = normalizePermissionState(usageAccess);

    setModel((current) => ({
      ...current,
      usageAccess: usageStatus,
      accessibilityAccess: normalizePermissionState(accessibilityAccess),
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
  }, []);

  const refresh = useCallback(async () => {
    await refreshActivityTracking();
    await refreshModel();
  }, [refreshModel]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        void refresh();
      }
    });

    return () => {
      subscription.remove();
    };
  }, [refresh]);

  const value = useMemo<AppStateContextValue>(
    () => ({
      model,
      refresh,
      openUsageSettings: async () => {
        await openUsageAccessSettings();
        await refreshModel();
      },
      refreshTrackingNow: refresh,
      setPaused: async (paused) => {
        await setTrackingPaused(paused);
        await refreshModel();
      },
      setIdleTimeout: async (minutes) => {
        await setIdleTimeoutMinutes(minutes);
        await refreshModel();
      },
      setSelectedRange: (selectedRange) => setModel((current) => ({ ...current, selectedRange }))
    }),
    [model, refresh, refreshModel]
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

function normalizePermissionState(value: string | null): PermissionState {
  if (value === 'granted' || value === 'denied' || value === 'unavailable') {
    return value;
  }

  return 'unknown';
}
