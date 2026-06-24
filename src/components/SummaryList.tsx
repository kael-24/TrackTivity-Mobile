import { StyleSheet, Text, View } from 'react-native';

import { SummaryItem } from '../types';
import { colors, spacing } from '../theme';
import { formatDuration } from '../utils/dateTime';

type SummaryListProps = {
  emptyText: string;
  items: SummaryItem[];
};

export function SummaryList({ emptyText, items }: SummaryListProps) {
  if (items.length === 0) {
    return <Text style={styles.empty}>{emptyText}</Text>;
  }

  const maxSeconds = Math.max(...items.map((item) => item.seconds), 1);

  return (
    <View style={styles.list}>
      {items.map((item) => (
        <View key={item.label} style={styles.row}>
          <View style={styles.rowHeader}>
            <Text style={styles.label} numberOfLines={1}>
              {item.label}
            </Text>
            <Text style={styles.duration}>{formatDuration(item.seconds)}</Text>
          </View>
          <View style={styles.barTrack}>
            <View style={[styles.barFill, { width: `${Math.max((item.seconds / maxSeconds) * 100, 8)}%` }]} />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.md
  },
  row: {
    gap: spacing.sm
  },
  rowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md
  },
  label: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: colors.text
  },
  duration: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.muted
  },
  barTrack: {
    height: 8,
    overflow: 'hidden',
    borderRadius: 999,
    backgroundColor: colors.surfaceAlt
  },
  barFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: colors.primary
  },
  empty: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.muted
  }
});
