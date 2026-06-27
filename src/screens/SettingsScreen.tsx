import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Panel } from '../components/Panel';
import { Screen } from '../components/Screen';
import { useAppStateModel } from '../state/AppStateProvider';
import { colors, spacing } from '../theme';

const idleTimeoutOptions = [1, 3, 5, 10, 15];

export function SettingsScreen() {
  const { model, openUsageSettings, refreshTrackingNow, setIdleTimeout, setPaused } = useAppStateModel();

  return (
    <Screen title="Settings" subtitle="Local device configuration and tracking state.">
      <Panel title="Tracking">
        <SettingRow label="Usage Access" value={model.usageAccess} />
        <View style={styles.actions}>
          <ActionButton label="Usage Access" onPress={openUsageSettings} />
          <ActionButton label="Refresh now" onPress={refreshTrackingNow} />
        </View>
        <SettingRow label="Accessibility Access" value={model.accessibilityAccess} />
        <SettingRow label="Website tracking" value={model.websiteTrackingEnabled ? 'enabled' : 'disabled'} />
        <SettingRow label="Tracking paused" value={model.trackingPaused ? 'yes' : 'no'} />
        <ActionButton
          label={model.trackingPaused ? 'Resume tracking' : 'Pause tracking'}
          onPress={() => setPaused(!model.trackingPaused)}
        />
        <SettingRow label="Idle timeout" value={`${model.idleTimeoutMinutes} minutes`} />
        <View style={styles.timeoutGroup}>
          {idleTimeoutOptions.map((minutes) => {
            const active = model.idleTimeoutMinutes === minutes;

            return (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                key={minutes}
                onPress={() => setIdleTimeout(minutes)}
                style={[styles.timeoutButton, active && styles.activeTimeoutButton]}
              >
                <Text style={[styles.timeoutText, active && styles.activeTimeoutText]}>{minutes}m</Text>
              </Pressable>
            );
          })}
        </View>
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

function ActionButton({ label, onPress }: { label: string; onPress: () => Promise<void> | void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.button}>
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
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
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm
  },
  button: {
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: 8,
    backgroundColor: colors.primary
  },
  buttonText: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.surface
  },
  timeoutGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm
  },
  timeoutButton: {
    minWidth: 48,
    minHeight: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.surface
  },
  activeTimeoutButton: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft
  },
  timeoutText: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.muted
  },
  activeTimeoutText: {
    color: colors.primary
  }
});
