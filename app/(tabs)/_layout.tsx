import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { StyleSheet } from 'react-native';

import { colors } from '../../src/theme';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.text,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: styles.bar,
        tabBarLabelStyle: styles.label,
        tabBarIconStyle: styles.icon,
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Beranda', tabBarIcon: ({ focused, size }) => <Ionicons name="home-outline" color={focused ? colors.text : colors.muted} size={size} /> }} />
      <Tabs.Screen name="history" options={{ title: 'Riwayat', tabBarIcon: ({ focused, size }) => <Ionicons name="swap-horizontal-outline" color={focused ? colors.text : colors.muted} size={size} /> }} />
      <Tabs.Screen name="assistant" options={{ title: 'Insight', tabBarIcon: ({ focused, size }) => <Ionicons name="sparkles-outline" color={focused ? colors.text : colors.muted} size={size} /> }} />
      <Tabs.Screen name="stats" options={{ title: 'Statistik', tabBarIcon: ({ focused, size }) => <Ionicons name="stats-chart-outline" color={focused ? colors.text : colors.muted} size={size} /> }} />
      <Tabs.Screen name="profile" options={{ title: 'Profil', tabBarIcon: ({ focused, size }) => <Ionicons name="person-outline" color={focused ? colors.text : colors.muted} size={size} /> }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: { height: 64, paddingTop: 5, paddingBottom: 6, borderTopColor: colors.border, backgroundColor: colors.surface, elevation: 8 },
  label: { fontSize: 10, fontWeight: '600' },
  icon: { marginTop: 1 },
});
