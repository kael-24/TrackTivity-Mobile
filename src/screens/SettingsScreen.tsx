import { StyleSheet, Text, View } from 'react-native';

import { Panel } from '../components/Panel';
import { Screen } from '../components/Screen';
import { useAppStateModel } from '../state/AppStateProvider';
import { colors, spacing } from '../theme';

export function SettingsScreen() {
  const { model } = useAppStateModel();

  return (
    <Screen title="Settings" subtitle="Local device configuration and tracking state.">
      <Panel title="Tracking">
        <SettingRow label="Usage Access" value={model.usageAccess} />
        <SettingRow label="Accessibility Access" value={model.accessibilityAccess} />
        <SettingRow label="Website tracking" value={model.websiteTrackingEnabled ? 'enabled' : 'disabled'} />
        <SettingRow label="Tracking paused" value={model.trackingPaused ? 'yes' : 'no'} />
        <SettingRow label="Idle timeout" value={`${model.idleTimeoutMinutes} minutes`} />
      </Panel>

      <Panel title="Storage">
        <SettingRow label="Database" value="Local SQLite" />
        <SettingRow label="Timezone" value={model.timezoneLabel} />
        <SettingRow label="Cloud sync" value="none" />
        <SettingRow label="Telemetry" value="none" />
      </Panel>
    </Screen>
  );
}

function SettingRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border
  },
  label: {
    flex: 1,
    fontSize: 14,
    color: colors.muted,
    fontWeight: '700'
  },
  value: {
    flex: 1,
    textAlign: 'right',
    fontSize: 14,
    color: colors.text,
    fontWeight: '800'
  }
});
