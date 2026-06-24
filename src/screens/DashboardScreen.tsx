import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Metric } from '../components/Metric';
import { Panel } from '../components/Panel';
import { Screen } from '../components/Screen';
import { SummaryList } from '../components/SummaryList';
import { TimeRange } from '../types';
import { colors, spacing } from '../theme';
import { formatDuration } from '../utils/dateTime';
import { useAppStateModel } from '../state/AppStateProvider';

const ranges: Array<{ key: TimeRange; label: string }> = [
  { key: 'today', label: 'Today' },
  { key: 'week', label: 'Week' },
  { key: 'month', label: 'Month' },
  { key: 'all', label: 'All' }
];

export function DashboardScreen() {
  const { model, setSelectedRange } = useAppStateModel();

  return (
    <Screen title="TrackTivity" subtitle="Local activity summaries for this device.">
      <View style={styles.segmented}>
        {ranges.map((range) => {
          const active = model.selectedRange === range.key;

          return (
            <Pressable
              key={range.key}
              onPress={() => setSelectedRange(range.key)}
              style={[styles.segment, active && styles.activeSegment]}
            >
              <Text style={[styles.segmentText, active && styles.activeSegmentText]}>{range.label}</Text>
            </Pressable>
          );
        })}
      </View>

      <Panel>
        <View style={styles.metrics}>
          <Metric label="Active time" value={formatDuration(model.totalActiveSeconds)} />
          <Metric label="Idle time" value={formatDuration(model.totalIdleSeconds)} />
        </View>
        <Metric label="Tracking status" value={statusLabel(model.trackingStatus)} />
      </Panel>

      <Panel title="Top apps">
        <SummaryList emptyText="App usage appears here after Usage Access tracking is connected." items={model.topApps} />
      </Panel>

      <Panel title="Top websites">
        <SummaryList
          emptyText="Website domains appear here after Accessibility-based browser tracking is enabled."
          items={model.topWebsites}
        />
      </Panel>
    </Screen>
  );
}

function statusLabel(status: string) {
  if (status === 'active') {
    return 'Active';
  }

  if (status === 'paused') {
    return 'Paused';
  }

  return 'Needs permission';
}

const styles = StyleSheet.create({
  segmented: {
    flexDirection: 'row',
    gap: spacing.xs,
    padding: spacing.xs,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface
  },
  segment: {
    flex: 1,
    minHeight: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6
  },
  activeSegment: {
    backgroundColor: colors.primary
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.muted
  },
  activeSegmentText: {
    color: colors.surface
  },
  metrics: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md
  }
});
