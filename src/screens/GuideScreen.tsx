import { StyleSheet, Text } from 'react-native';

import { Panel } from '../components/Panel';
import { Screen } from '../components/Screen';
import { colors } from '../theme';

const guide = [
  {
    title: 'What gets tracked',
    copy: 'TrackTivity records focused app sessions after you grant Android Usage Access. Website sessions arrive in a later opt-in milestone. Idle time is kept separate from active usage.'
  },
  {
    title: 'Usage Access',
    copy: 'Android Usage Access lets TrackTivity read foreground and background app events locally. Use Settings to open the Android permission screen, refresh tracking, pause collection, or change the idle timeout.'
  },
  {
    title: 'Website tracking',
    copy: 'Website detection will be opt-in and based on Android Accessibility. It stores domains such as youtube.com, not full URLs, paths, query strings, or tokens.'
  },
  {
    title: 'Where data lives',
    copy: 'Sessions and settings are stored in a local SQLite database on this device. The foundation has no account system, analytics, telemetry, external API, or cloud dependency.'
  },
  {
    title: 'Exporting',
    copy: 'Exports are manual. Later milestones will add CSV and XLSX files through the Android share sheet using only the date range you choose.'
  }
];

export function GuideScreen() {
  return (
    <Screen title="Guide" subtitle="How TrackTivity protects privacy while measuring activity.">
      {guide.map((item) => (
        <Panel key={item.title} title={item.title}>
          <Text style={styles.copy}>{item.copy}</Text>
        </Panel>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  copy: {
    fontSize: 14,
    lineHeight: 21,
    color: colors.muted
  }
});
