import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import ActionButton from '../components/ActionButton';
import PageTitle from '../components/PageTitle';
import Screen from '../components/Screen';
import { useFinanceStore } from '../stores/financeStore';
import { colors } from '../theme';
import { currentMonthTransactions } from '../utils/finance';
import { formatRupiah } from '../utils/format';

const categories = ['Makan & minum', 'Transportasi', 'Belanja', 'Tagihan', 'Lainnya'];

export default function BudgetScreen() {
  const router = useRouter();
  const transactions = useFinanceStore((state) => state.transactions);
  const budgets = useFinanceStore((state) => state.budgets);
  const saveBudget = useFinanceStore((state) => state.saveBudget);
  const [showForm, setShowForm] = useState(false);
  const [category, setCategory] = useState(categories[0]);
  const [amountText, setAmountText] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const monthTransactions = useMemo(() => currentMonthTransactions(transactions), [transactions]);
  const totalBudget = budgets.reduce((sum, budget) => sum + budget.limitAmount, 0);
  const totalSpent = monthTransactions.filter((transaction) => transaction.type === 'expense').reduce((sum, transaction) => sum + transaction.amount, 0);

  async function submitBudget() {
    const amount = Number(amountText);
    if (!Number.isSafeInteger(amount) || amount <= 0) {
      setError('Masukkan batas anggaran lebih dari Rp0.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await saveBudget(category, amount);
      setAmountText('');
      setShowForm(false);
    } catch (cause: unknown) {
      console.error('Gagal menyimpan anggaran:', cause);
      setError('Anggaran belum dapat disimpan. Coba lagi.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton} accessibilityLabel="Kembali"><Ionicons name="arrow-back" size={20} color={colors.text} /></Pressable>
        <PageTitle title="Anggaran" subtitle="Batas yang nyaman, bukan yang bikin tertekan." />
      </View>
      <View style={styles.summary}>
        <Text style={styles.summaryLabel}>Total batas anggaran</Text>
        <Text style={styles.summaryAmount}>{formatRupiah(totalBudget)}</Text>
        <View style={styles.summaryBottom}>
          <Text style={styles.summaryHint}>Terpakai bulan ini</Text>
          <Text style={styles.summarySpent}>{formatRupiah(totalSpent)}</Text>
        </View>
        <View style={styles.track}><View style={[styles.fill, { width: `${totalBudget ? Math.min((totalSpent / totalBudget) * 100, 100) : 0}%` }]} /></View>
      </View>
      <View style={styles.sectionHeading}><Text style={styles.sectionTitle}>Anggaran per kategori</Text><Text style={styles.count}>{budgets.length} kategori</Text></View>
      {budgets.map((budget) => {
        const spent = monthTransactions.filter((transaction) => transaction.type === 'expense' && transaction.category === budget.category).reduce((sum, transaction) => sum + transaction.amount, 0);
        const ratio = budget.limitAmount ? spent / budget.limitAmount : 0;
        const barColor = ratio >= 1 ? colors.red : colors.yellow;
        return (
          <View key={budget.id} style={styles.budgetCard}>
            <View style={styles.budgetRow}>
              <View style={styles.categoryIcon}><Ionicons name="wallet-outline" size={17} color="#927600" /></View>
              <View style={styles.budgetTitleWrap}><Text style={styles.budgetTitle}>{budget.category}</Text><Text style={styles.budgetSpent}>{formatRupiah(spent)} terpakai</Text></View>
              <Text style={styles.percent}>{Math.round(ratio * 100)}%</Text>
            </View>
            <View style={styles.track}><View style={[styles.fill, { width: `${Math.min(ratio * 100, 100)}%`, backgroundColor: barColor }]} /></View>
            <Text style={styles.budgetLimit}>Batas {formatRupiah(budget.limitAmount)}</Text>
          </View>
        );
      })}

      {showForm ? (
        <View style={styles.form}>
          <Text style={styles.formTitle}>Buat anggaran</Text>
          <Text style={styles.fieldLabel}>Kategori</Text>
          <View style={styles.chips}>{categories.map((item) => <Pressable key={item} onPress={() => setCategory(item)} style={[styles.chip, category === item && styles.chipActive]}><Text style={styles.chipText}>{item}</Text></Pressable>)}</View>
          <Text style={styles.fieldLabel}>Batas pengeluaran (rupiah)</Text>
          <TextInput value={amountText} onChangeText={(value) => setAmountText(value.replace(/\D/g, ''))} keyboardType="number-pad" placeholder="Contoh: 300000" placeholderTextColor={colors.muted} style={styles.input} />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <View style={styles.formActions}><Pressable onPress={() => { setShowForm(false); setError(''); }}><Text style={styles.cancel}>Batal</Text></Pressable><View style={styles.saveButton}><ActionButton label="Simpan" onPress={submitBudget} busy={saving} /></View></View>
        </View>
      ) : (
        <View style={styles.addButton}><ActionButton label="+  Buat anggaran baru" onPress={() => setShowForm(true)} secondary /></View>
      )}
      {!showForm && error ? <Text style={styles.error}>{error}</Text> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  backButton: { width: 38, height: 38, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface, marginTop: 1 },
  summary: { padding: 17, borderRadius: 17, backgroundColor: colors.yellowSoft, marginBottom: 20 },
  summaryLabel: { color: colors.muted, fontSize: 11 },
  summaryAmount: { color: colors.text, fontSize: 25, fontWeight: '800', marginTop: 5 },
  summaryBottom: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  summaryHint: { color: colors.muted, fontSize: 11 },
  summarySpent: { color: colors.text, fontSize: 11, fontWeight: '700' },
  track: { height: 7, overflow: 'hidden', borderRadius: 8, backgroundColor: '#EDF0F4', marginTop: 10 },
  fill: { height: '100%', borderRadius: 8, backgroundColor: colors.yellow },
  sectionHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sectionTitle: { color: colors.text, fontSize: 15, fontWeight: '800' },
  count: { color: colors.muted, fontSize: 11 },
  budgetCard: { padding: 14, borderRadius: 15, backgroundColor: colors.surface, marginBottom: 10 },
  budgetRow: { flexDirection: 'row', alignItems: 'center' },
  categoryIcon: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.yellowSoft },
  budgetTitleWrap: { flex: 1, marginLeft: 10 },
  budgetTitle: { color: colors.text, fontSize: 12, fontWeight: '700' },
  budgetSpent: { color: colors.muted, fontSize: 10, marginTop: 3 },
  percent: { color: colors.text, fontSize: 12, fontWeight: '700' },
  budgetLimit: { color: colors.muted, fontSize: 10, marginTop: 7 },
  addButton: { marginTop: 8 },
  form: { padding: 16, borderRadius: 16, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, marginTop: 8 },
  formTitle: { color: colors.text, fontSize: 15, fontWeight: '800', marginBottom: 14 },
  fieldLabel: { color: colors.text, fontSize: 11, fontWeight: '700', marginBottom: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginBottom: 14 },
  chip: { paddingHorizontal: 10, paddingVertical: 8, borderRadius: 10, borderWidth: 1, borderColor: colors.border },
  chipActive: { backgroundColor: colors.yellowSoft, borderColor: colors.yellow },
  chipText: { color: colors.text, fontSize: 10 },
  input: { minHeight: 45, paddingHorizontal: 12, borderWidth: 1, borderColor: colors.border, borderRadius: 11, color: colors.text, fontSize: 13 },
  formActions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 17, marginTop: 14 },
  cancel: { color: colors.muted, fontSize: 12, fontWeight: '700' },
  saveButton: { width: 110 },
  error: { color: colors.red, fontSize: 11, marginTop: 9 },
});
