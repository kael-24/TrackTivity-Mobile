import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing } from '../theme';

type MetricProps = {
  label: string;
  value: string;
};

export function Metric({ label, value }: MetricProps) {
  return (
    <View style={styles.metric}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  metric: {
    flex: 1,
    minWidth: 130,
    gap: spacing.xs,
    padding: spacing.md,
    borderRadius: 8,
    backgroundColor: colors.surfaceAlt
  },
  label: {
    fontSize: 12,
    color: colors.muted,
    fontWeight: '700'
  },
  value: {
    fontSize: 20,
    color: colors.text,
    fontWeight: '800'
  }
});
