import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import ActionButton from '../components/ActionButton';
import PageTitle from '../components/PageTitle';
import Screen from '../components/Screen';
import { useFinanceStore } from '../stores/financeStore';
import { colors } from '../theme';
import { currentMonthTransactions, spendingByCategory } from '../utils/finance';
import { formatRupiah } from '../utils/format';

export default function AssistantScreen() {
  const router = useRouter();
  const transactions = useFinanceStore((state) => state.transactions);
  const monthTransactions = useMemo(() => currentMonthTransactions(transactions), [transactions]);
  const topCategory = spendingByCategory(monthTransactions)[0];
  const expenseCount = monthTransactions.filter((transaction) => transaction.type === 'expense').length;
  const tip = topCategory
    ? `Pengeluaran terbesar bulan ini ada di ${topCategory.category}, sebesar ${formatRupiah(topCategory.amount)}. Coba tetapkan batas mingguan agar pengeluaran lebih terarah.`
    : 'Catat transaksi pertamamu untuk melihat ringkasan kebiasaan keuangan di sini.';

  return (
    <Screen>
      <PageTitle title="Insight" subtitle="Kenali kebiasaanmu, satu langkah kecil setiap hari." />
      <View style={styles.hero}>
        <View style={styles.sparkle}><Ionicons name="sparkles" size={20} color="#9A7900" /></View>
        <Text style={styles.eyebrow}>RINGKASAN BULAN INI</Text>
        <Text style={styles.heroTitle}>{expenseCount} transaksi pengeluaran tercatat</Text>
        <Text style={styles.heroBody}>Catatan yang rutin membantumu melihat pola dan menjaga rencana tetap realistis.</Text>
      </View>
      <Text style={styles.sectionTitle}>Saran untukmu</Text>
      <View style={styles.tipCard}>
        <View style={styles.tipIcon}><Ionicons name="bulb-outline" size={19} color="#AD8A00" /></View>
        <View style={styles.tipContent}>
          <Text style={styles.tipTitle}>{topCategory ? 'Perhatikan kategori terbesarmu' : 'Mulai dengan satu catatan'}</Text>
          <Text style={styles.tipText}>{tip}</Text>
        </View>
      </View>
      <View style={styles.tipCard}>
        <View style={[styles.tipIcon, styles.greenIcon]}><Ionicons name="shield-checkmark-outline" size={19} color={colors.green} /></View>
        <View style={styles.tipContent}>
          <Text style={styles.tipTitle}>Sisihkan sebelum belanja</Text>
          <Text style={styles.tipText}>Tentukan jumlah tabungan di awal bulan, lalu susun anggaran dari sisa saldo.</Text>
        </View>
      </View>
      <View style={styles.disclaimer}>
        <Ionicons name="information-circle-outline" size={17} color={colors.muted} />
        <Text style={styles.disclaimerText}>Insight dibuat dari data yang tersimpan di perangkat. Belum menggunakan layanan AI daring.</Text>
      </View>
      <ActionButton label="Catat transaksi" onPress={() => router.push('/transaction/new')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { padding: 20, borderRadius: 20, backgroundColor: colors.yellowSoft, marginBottom: 23 },
  sparkle: { width: 38, height: 38, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFED82' },
  eyebrow: { color: '#8D7000', fontSize: 10, fontWeight: '800', letterSpacing: 0.7, marginTop: 16 },
  heroTitle: { color: colors.text, fontSize: 21, lineHeight: 27, fontWeight: '800', marginTop: 7 },
  heroBody: { color: '#716B52', fontSize: 13, lineHeight: 19, marginTop: 7 },
  sectionTitle: { color: colors.text, fontSize: 16, fontWeight: '800', marginBottom: 10 },
  tipCard: { flexDirection: 'row', gap: 12, padding: 15, borderRadius: 16, backgroundColor: colors.surface, marginBottom: 10 },
  tipIcon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.yellowSoft },
  greenIcon: { backgroundColor: colors.greenSoft },
  tipContent: { flex: 1 },
  tipTitle: { color: colors.text, fontSize: 13, fontWeight: '700' },
  tipText: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 5 },
  disclaimer: { flexDirection: 'row', gap: 8, alignItems: 'flex-start', marginTop: 10, marginBottom: 18 },
  disclaimerText: { flex: 1, color: colors.muted, fontSize: 11, lineHeight: 16 },
});
