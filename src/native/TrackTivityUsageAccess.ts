import { Platform } from 'react-native';
import { requireNativeModule } from 'expo-modules-core';

export type UsageAccessEventType = 'foreground' | 'background';

export type UsageAccessEvent = {
  packageName: string;
  className: string | null;
  eventType: UsageAccessEventType;
  timestampMs: number;
};

type TrackTivityUsageAccessModule = {
  hasUsageAccess: () => boolean;
  openUsageAccessSettings: () => void;
  queryUsageEvents: (startMs: number, endMs: number) => Promise<UsageAccessEvent[]>;
  getInstalledAppLabel: (packageName: string) => string | null;
};

let nativeModule: TrackTivityUsageAccessModule | null | undefined;

export function getUsageAccessModule() {
  if (Platform.OS !== 'android') {
    return null;
  }

  if (nativeModule === undefined) {
    try {
      nativeModule = requireNativeModule<TrackTivityUsageAccessModule>('TrackTivityUsageAccess');
    } catch {
      nativeModule = null;
    }
  }

  return nativeModule;
}

export function isUsageAccessAvailable() {
  return getUsageAccessModule() !== null;
}
