import { StyleSheet, Text, View } from 'react-native';

import { Panel } from '../components/Panel';
import { Screen } from '../components/Screen';
import { useAppStateModel } from '../state/AppStateProvider';
import { colors, spacing } from '../theme';
import { formatDuration, formatTimeRange } from '../utils/dateTime';

export function TimelineScreen() {
  const { model } = useAppStateModel();

  return (
    <Screen title="Timeline" subtitle="Recent local sessions, newest first.">
      <Panel title="Recent activity">
        {model.recentSessions.length === 0 ? (
          <Text style={styles.empty}>Sessions will appear here after tracking is connected.</Text>
        ) : (
          <View style={styles.list}>
            {model.recentSessions.map((session) => (
              <View key={session.id} style={styles.session}>
                <View style={styles.sessionHeader}>
                  <Text style={styles.sessionTitle} numberOfLines={1}>
                    {session.domain ?? session.appName}
                  </Text>
                  <Text style={styles.badge}>{session.activityType}</Text>
                </View>
                <Text style={styles.meta}>
                  {formatTimeRange(session.startTimestamp, session.endTimestamp)} ·{' '}
                  {formatDuration(session.durationSeconds)}
                </Text>
                <Text style={styles.meta} numberOfLines={1}>
                  {session.pageTitle ?? session.windowTitle ?? session.processName}
                </Text>
              </View>
            ))}
          </View>
        )}
      </Panel>
    </Screen>
  );
}

const styles = StyleSheet.create({
  empty: {
    fontSize: 14,
    color: colors.muted,
    lineHeight: 20
  },
  list: {
    gap: spacing.md
  },
  session: {
    gap: spacing.xs,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border
  },
  sessionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm
  },
  sessionTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '800',
    color: colors.text
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: 'hidden',
    fontSize: 11,
    fontWeight: '800',
    color: colors.primary,
    backgroundColor: colors.primarySoft
  },
  meta: {
    fontSize: 13,
    color: colors.muted
  }
});
