import { StyleSheet, Text, View } from 'react-native';

import { Panel } from '../components/Panel';
import { Screen } from '../components/Screen';
import { colors, spacing } from '../theme';

const options = ['Today as CSV', 'Today as XLSX', 'Selected dates as CSV', 'Selected dates as XLSX'];

export function ExportScreen() {
  return (
    <Screen title="Export" subtitle="Manual local exports will be added after session recording is in place.">
      <Panel title="Export actions">
        <View style={styles.options}>
          {options.map((option) => (
            <View key={option} style={styles.option}>
              <Text style={styles.optionText}>{option}</Text>
              <Text style={styles.pending}>Planned</Text>
            </View>
          ))}
        </View>
      </Panel>

      <Panel title="Privacy boundary">
        <Text style={styles.copy}>
          TrackTivity exports only when you choose to share a file. There is no login, cloud sync, telemetry, or
          automatic upload path in this app foundation.
        </Text>
      </Panel>
    </Screen>
  );
}

const styles = StyleSheet.create({
  options: {
    gap: spacing.sm
  },
  option: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: 8,
    backgroundColor: colors.surfaceAlt
  },
  optionText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '800',
    color: colors.text
  },
  pending: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.accent
  },
  copy: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.muted
  }
});
