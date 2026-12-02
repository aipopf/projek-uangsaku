import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import PageTitle from '../components/PageTitle';
import Screen from '../components/Screen';
import { useFinanceStore } from '../stores/financeStore';
import { colors } from '../theme';
import { formatRupiah } from '../utils/format';

export default function ProfileScreen() {
  const router = useRouter();
  const transactions = useFinanceStore((state) => state.transactions);
  const budgets = useFinanceStore((state) => state.budgets);
  const income = transactions.filter((transaction) => transaction.type === 'income').reduce((sum, transaction) => sum + transaction.amount, 0);

  return (
    <Screen>
      <PageTitle title="Profil" subtitle="Ringkasan akun dan pengaturan aplikasi." />
      <View style={styles.profileCard}>
        <View style={styles.avatar}><Text style={styles.initials}>NP</Text></View>
        <View style={styles.identity}>
          <Text style={styles.name}>Naya Putri</Text>
          <Text style={styles.email}>Catatan pribadi</Text>
          <Text style={styles.badge}>Data hanya tersimpan di perangkat ini</Text>
        </View>
      </View>
      <View style={styles.metrics}>
        <View style={styles.metricCard}><Text style={styles.metricValue}>{transactions.length}</Text><Text style={styles.metricLabel}>transaksi tercatat</Text></View>
        <View style={styles.metricCard}><Text style={styles.metricValue}>{formatRupiah(income)}</Text><Text style={styles.metricLabel}>total pemasukan</Text></View>
      </View>
      <Text style={styles.groupTitle}>KEUANGANKU</Text>
      <View style={styles.menu}>
        <MenuItem icon="pie-chart-outline" title="Anggaran" subtitle={`${budgets.length} kategori`} onPress={() => router.push('/budget')} />
        <MenuItem icon="swap-horizontal-outline" title="Riwayat transaksi" subtitle="Lihat semua catatan" onPress={() => router.navigate('/(tabs)/history')} />
        <MenuItem icon="stats-chart-outline" title="Statistik" subtitle="Ringkasan bulan ini" onPress={() => router.navigate('/(tabs)/stats')} />
      </View>
      <Text style={styles.groupTitle}>TENTANG</Text>
      <View style={styles.infoCard}>
        <Ionicons name="shield-checkmark-outline" size={18} color={colors.green} />
        <View style={styles.infoText}>
          <Text style={styles.infoTitle}>Privasi catatan</Text>
          <Text style={styles.infoBody}>Transaksi disimpan secara lokal. Sinkronisasi akun belum diaktifkan.</Text>
        </View>
      </View>
      <Text style={styles.version}>KeuanganKu · Versi 1.0</Text>
    </Screen>
  );
}

function MenuItem({
  icon,
  title,
  subtitle,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={styles.menuItem}>
      <View style={styles.menuIcon}><Ionicons name={icon} size={18} color={colors.text} /></View>
      <View style={styles.menuText}><Text style={styles.menuTitle}>{title}</Text><Text style={styles.menuSubtitle}>{subtitle}</Text></View>
      <Ionicons name="chevron-forward" size={17} color={colors.muted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  profileCard: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 17, backgroundColor: colors.surface },
  avatar: { width: 52, height: 52, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.yellowSoft },
  initials: { color: colors.text, fontSize: 16, fontWeight: '800' },
  identity: { flex: 1, marginLeft: 13 },
  name: { color: colors.text, fontSize: 16, fontWeight: '800' },
  email: { color: colors.muted, fontSize: 11, marginTop: 3 },
  badge: { alignSelf: 'flex-start', color: '#8D7000', fontSize: 9, fontWeight: '600', paddingHorizontal: 8, paddingVertical: 5, borderRadius: 8, backgroundColor: colors.yellowSoft, marginTop: 7 },
  metrics: { flexDirection: 'row', gap: 10, marginTop: 12, marginBottom: 20 },
  metricCard: { flex: 1, padding: 14, borderRadius: 15, backgroundColor: colors.surface },
  metricValue: { color: colors.text, fontSize: 16, fontWeight: '800' },
  metricLabel: { color: colors.muted, fontSize: 10, marginTop: 5 },
  groupTitle: { color: colors.muted, fontSize: 10, fontWeight: '800', letterSpacing: 0.6, marginBottom: 8, marginTop: 4 },
  menu: { paddingHorizontal: 13, borderRadius: 16, backgroundColor: colors.surface, marginBottom: 17 },
  menuItem: { flexDirection: 'row', alignItems: 'center', minHeight: 65, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.border },
  menuIcon: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 11, backgroundColor: '#F3F4F6' },
  menuText: { flex: 1, marginLeft: 10 },
  menuTitle: { color: colors.text, fontSize: 12, fontWeight: '700' },
  menuSubtitle: { color: colors.muted, fontSize: 10, marginTop: 3 },
  infoCard: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, padding: 14, borderRadius: 15, backgroundColor: colors.surface },
  infoText: { flex: 1 },
  infoTitle: { color: colors.text, fontSize: 12, fontWeight: '700' },
  infoBody: { color: colors.muted, fontSize: 11, lineHeight: 16, marginTop: 4 },
  version: { color: colors.muted, fontSize: 10, textAlign: 'center', marginTop: 20 },
});
