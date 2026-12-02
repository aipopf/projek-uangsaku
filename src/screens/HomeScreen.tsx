import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import ActionButton from '../components/ActionButton';
import Screen from '../components/Screen';
import TransactionItem from '../components/TransactionItem';
import { useFinanceStore } from '../stores/financeStore';
import { colors } from '../theme';
import { currentMonthTransactions, totalForType } from '../utils/finance';
import { formatRupiah } from '../utils/format';

export default function HomeScreen() {
  const router = useRouter();
  const transactions = useFinanceStore((state) => state.transactions);
  const budgets = useFinanceStore((state) => state.budgets);
  const [balanceVisible, setBalanceVisible] = useState(true);
  const monthTransactions = useMemo(() => currentMonthTransactions(transactions), [transactions]);
  const income = totalForType(monthTransactions, 'income');
  const expenses = totalForType(monthTransactions, 'expense');
  const recent = transactions.slice(0, 4);

  return (
    <Screen>
      <View style={styles.topBar}>
        <View>
          <Text style={styles.brand}>Keuangan<Text style={styles.brandAccent}>Ku</Text></Text>
          <Text style={styles.greeting}>Halo, Naya 👋</Text>
        </View>
        <View style={styles.actions}>
          <Pressable onPress={() => router.push('/budget')} style={styles.iconButton} accessibilityLabel="Lihat anggaran">
            <Ionicons name="pie-chart-outline" size={20} color={colors.text} />
          </Pressable>
          <View style={styles.avatar}><Text style={styles.avatarText}>NP</Text></View>
        </View>
      </View>

      <View style={styles.balanceCard}>
        <View style={styles.balanceHeading}>
          <Text style={styles.balanceLabel}>Saldo bulan ini</Text>
          <Pressable onPress={() => setBalanceVisible((visible) => !visible)} accessibilityLabel="Sembunyikan atau tampilkan saldo">
            <Ionicons name={balanceVisible ? 'eye-outline' : 'eye-off-outline'} size={19} color="#5F6262" />
          </Pressable>
        </View>
        <Text style={styles.balance}>{balanceVisible ? formatRupiah(income - expenses) : '••••••••'}</Text>
        <View style={styles.summaryRow}>
          <View style={styles.summaryPill}>
            <Ionicons name="arrow-down-circle-outline" size={17} color={colors.green} />
            <View><Text style={styles.summaryLabel}>Pemasukan</Text><Text style={styles.summaryValue}>{formatRupiah(income)}</Text></View>
          </View>
          <View style={styles.summaryPill}>
            <Ionicons name="arrow-up-circle-outline" size={17} color={colors.red} />
            <View><Text style={styles.summaryLabel}>Pengeluaran</Text><Text style={styles.summaryValue}>{formatRupiah(expenses)}</Text></View>
          </View>
        </View>
      </View>

      <View style={styles.quickActions}>
        <ActionButton label="+ Catat transaksi" onPress={() => router.push('/transaction/new')} />
        <Pressable onPress={() => router.push('/budget')} style={styles.secondaryAction}>
          <Ionicons name="wallet-outline" size={18} color={colors.text} />
          <Text style={styles.secondaryActionText}>Anggaran</Text>
        </Pressable>
      </View>

      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Anggaran bulan ini</Text>
        <Pressable onPress={() => router.push('/budget')}><Text style={styles.link}>Lihat semua</Text></Pressable>
      </View>
      {budgets.slice(0, 2).map((budget) => {
        const spent = monthTransactions
          .filter((transaction) => transaction.type === 'expense' && transaction.category === budget.category)
          .reduce((sum, transaction) => sum + transaction.amount, 0);
        const progress = budget.limitAmount > 0 ? Math.min(spent / budget.limitAmount, 1) : 0;
        return (
          <View key={budget.id} style={styles.budgetCard}>
            <View style={styles.budgetHeader}><Text style={styles.budgetName}>{budget.category}</Text><Text style={styles.budgetPercent}>{Math.round(progress * 100)}%</Text></View>
            <View style={styles.track}><View style={[styles.fill, { width: `${progress * 100}%` }]} /></View>
            <Text style={styles.budgetMeta}>{formatRupiah(spent)} dari {formatRupiah(budget.limitAmount)}</Text>
          </View>
        );
      })}

      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Transaksi terbaru</Text>
        <Pressable onPress={() => router.navigate('/(tabs)/history')}><Text style={styles.link}>Riwayat</Text></Pressable>
      </View>
      {recent.length > 0 ? recent.map((transaction) => (
        <TransactionItem
          key={transaction.id}
          transaction={transaction}
          onPress={() => router.push({ pathname: '/transaction/[id]', params: { id: transaction.id } })}
        />
      )) : (
        <Text style={styles.empty}>Transaksimu akan muncul di sini.</Text>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  brand: { color: colors.text, fontSize: 16, fontWeight: '800' },
  brandAccent: { color: '#D5A900' },
  greeting: { marginTop: 7, color: colors.muted, fontSize: 13 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  iconButton: { width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface },
  avatar: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.yellowSoft },
  avatarText: { color: colors.text, fontSize: 13, fontWeight: '800' },
  balanceCard: { padding: 18, borderRadius: 20, backgroundColor: colors.yellow },
  balanceHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  balanceLabel: { color: '#4D4A3C', fontSize: 13 },
  balance: { color: colors.text, fontSize: 30, fontWeight: '800', marginTop: 6, letterSpacing: -1 },
  summaryRow: { flexDirection: 'row', gap: 10, marginTop: 18 },
  summaryPill: { flex: 1, flexDirection: 'row', gap: 8, alignItems: 'center', borderRadius: 13, padding: 10, backgroundColor: 'rgba(255,255,255,0.65)' },
  summaryLabel: { color: colors.muted, fontSize: 10 },
  summaryValue: { color: colors.text, fontSize: 12, fontWeight: '700', marginTop: 3 },
  quickActions: { flexDirection: 'row', gap: 10, marginTop: 14 },
  secondaryAction: { paddingHorizontal: 15, minHeight: 50, flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: colors.surface, borderRadius: 14 },
  secondaryActionText: { color: colors.text, fontSize: 13, fontWeight: '700' },
  sectionHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 24, marginBottom: 10 },
  sectionTitle: { color: colors.text, fontSize: 16, fontWeight: '800' },
  link: { color: '#9E7C00', fontSize: 12, fontWeight: '700' },
  budgetCard: { borderRadius: 15, backgroundColor: colors.surface, padding: 14, marginBottom: 9 },
  budgetHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  budgetName: { color: colors.text, fontSize: 13, fontWeight: '700' },
  budgetPercent: { color: colors.text, fontSize: 12, fontWeight: '700' },
  track: { height: 7, backgroundColor: '#EFF1F4', borderRadius: 9, overflow: 'hidden', marginTop: 10 },
  fill: { height: '100%', borderRadius: 9, backgroundColor: colors.yellow },
  budgetMeta: { color: colors.muted, fontSize: 11, marginTop: 7 },
  empty: { color: colors.muted, textAlign: 'center', paddingVertical: 22, fontSize: 13 },
});
