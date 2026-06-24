import { useState } from 'react';
import { Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';

import { DashboardScreen } from '../screens/DashboardScreen';
import { TimelineScreen } from '../screens/TimelineScreen';
import { ExportScreen } from '../screens/ExportScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { GuideScreen } from '../screens/GuideScreen';
import { colors } from '../theme';

type TabKey = 'dashboard' | 'timeline' | 'export' | 'settings' | 'guide';

const tabs: Array<{ key: TabKey; label: string }> = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'timeline', label: 'Timeline' },
  { key: 'export', label: 'Export' },
  { key: 'settings', label: 'Settings' },
  { key: 'guide', label: 'Guide' }
];

export function AppShell() {
  const [activeTab, setActiveTab] = useState<TabKey>('dashboard');

  return (
    <SafeAreaView style={styles.shell}>
      <View style={styles.content}>{renderTab(activeTab)}</View>
      <View style={styles.tabBar}>
        {tabs.map((tab) => {
          const active = tab.key === activeTab;

          return (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              key={tab.key}
              onPress={() => setActiveTab(tab.key)}
              style={[styles.tab, active && styles.activeTab]}
            >
              <Text style={[styles.tabText, active && styles.activeTabText]} numberOfLines={1}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

function renderTab(tab: TabKey) {
  switch (tab) {
    case 'timeline':
      return <TimelineScreen />;
    case 'export':
      return <ExportScreen />;
    case 'settings':
      return <SettingsScreen />;
    case 'guide':
      return <GuideScreen />;
    case 'dashboard':
    default:
      return <DashboardScreen />;
  }
}

const styles = StyleSheet.create({
  shell: {
    flex: 1,
    backgroundColor: colors.background
  },
  content: {
    flex: 1
  },
  tabBar: {
    flexDirection: 'row',
    gap: 4,
    paddingHorizontal: 8,
    paddingTop: 8,
    paddingBottom: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface
  },
  tab: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8
  },
  activeTab: {
    backgroundColor: colors.primarySoft
  },
  tabText: {
    fontSize: 11,
    color: colors.muted,
    fontWeight: '600'
  },
  activeTabText: {
    color: colors.primary
  }
});
