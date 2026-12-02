import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { initializeDatabase } from '../src/db/database';
import { useFinanceStore } from '../src/stores/financeStore';
import { colors } from '../src/theme';

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    initializeDatabase()
      .then(() => useFinanceStore.getState().load())
      .then(() => {
        if (active) setReady(true);
      })
      .catch((cause: unknown) => {
        console.error('Gagal menyiapkan penyimpanan lokal:', cause);
        if (active) {
          setError(cause instanceof Error ? cause.message : 'Terjadi kesalahan yang tidak diketahui.');
        }
      });
    return () => { active = false; };
  }, []);

  if (error) {
    return (
      <View style={styles.state}>
        <Text style={styles.errorTitle}>KeuanganKu belum dapat dibuka</Text>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  if (!ready) {
    return (
      <View style={styles.state}>
        <ActivityIndicator color={colors.yellow} size="large" />
        <Text style={styles.loadingText}>Menyiapkan catatan keuangan...</Text>
      </View>
    );
  }

  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="transaction/new" options={{ presentation: 'modal' }} />
        <Stack.Screen name="transaction/[id]" options={{ presentation: 'modal' }} />
        <Stack.Screen name="budget" />
      </Stack>
    </>
  );
}

const styles = StyleSheet.create({
  state: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28, backgroundColor: colors.background },
  loadingText: { marginTop: 14, color: colors.muted, fontSize: 14 },
  errorTitle: { color: colors.text, fontSize: 19, fontWeight: '800', textAlign: 'center' },
  errorText: { color: colors.muted, fontSize: 13, lineHeight: 20, textAlign: 'center', marginTop: 8 },
});
