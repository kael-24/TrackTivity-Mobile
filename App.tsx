import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, SafeAreaView, StyleSheet, Text, View } from 'react-native';

import { AppStateProvider } from './src/state/AppStateProvider';
import { AppShell } from './src/navigation/AppShell';
import { initializeDatabase } from './src/storage/database';
import { colors } from './src/theme';

export default function App() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    initializeDatabase()
      .then(() => {
        if (mounted) {
          setReady(true);
        }
      })
      .catch((cause: unknown) => {
        if (mounted) {
          setError(cause instanceof Error ? cause.message : 'Unable to initialize local database.');
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  if (error) {
    return (
      <SafeAreaView style={styles.centered}>
        <Text style={styles.title}>TrackTivity</Text>
        <Text style={styles.error}>{error}</Text>
        <StatusBar style="dark" />
      </SafeAreaView>
    );
  }

  if (!ready) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator color={colors.primary} />
        <Text style={styles.loading}>Preparing local storage</Text>
        <StatusBar style="dark" />
      </SafeAreaView>
    );
  }

  return (
    <AppStateProvider>
      <View style={styles.app}>
        <AppShell />
        <StatusBar style="dark" />
      </View>
    </AppStateProvider>
  );
}

const styles = StyleSheet.create({
  app: {
    flex: 1,
    backgroundColor: colors.background
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 24,
    backgroundColor: colors.background
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text
  },
  loading: {
    fontSize: 14,
    color: colors.muted
  },
  error: {
    fontSize: 14,
    color: colors.danger,
    textAlign: 'center'
  }
});
