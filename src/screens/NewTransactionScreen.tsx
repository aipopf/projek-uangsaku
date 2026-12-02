import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import ActionButton from '../components/ActionButton';
import PageTitle from '../components/PageTitle';
import Screen from '../components/Screen';
import { useFinanceStore } from '../stores/financeStore';
import { colors } from '../theme';
import type { TransactionType } from '../types/finance';
import { formatRupiah, localDateString } from '../utils/format';

const expenseCategories = ['Makan & minum', 'Transportasi', 'Belanja', 'Tagihan', 'Lainnya'];
const incomeCategories = ['Gaji', 'Freelance', 'Bonus', 'Lainnya'];
const accounts = ['Tunai', 'Rekening BCA'];

export default function NewTransactionScreen() {
  const router = useRouter();
  const addTransaction = useFinanceStore((state) => state.add);
  const [type, setType] = useState<TransactionType>('expense');
  const [title, setTitle] = useState('');
  const [amountText, setAmountText] = useState('');
  const [category, setCategory] = useState(expenseCategories[0]);
  const [account, setAccount] = useState(accounts[0]);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const categories = type === 'income' ? incomeCategories : expenseCategories;
  const amount = Number(amountText);

  function changeType(nextType: TransactionType) {
    setType(nextType);
    setCategory(nextType === 'income' ? incomeCategories[0] : expenseCategories[0]);
    setError('');
  }

  async function save() {
    if (!title.trim()) {
      setError('Masukkan nama transaksi.');
      return;
    }
    if (!Number.isSafeInteger(amount) || amount <= 0) {
      setError('Masukkan nominal lebih dari Rp0.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await addTransaction({
        id: `tx-${Date.now()}`,
        title: title.trim(),
        amount,
        type,
        category,
        account,
        note: note.trim(),
        date: localDateString(),
      });
      router.back();
    } catch (cause: unknown) {
      console.error('Gagal menyimpan transaksi:', cause);
      setError('Transaksi belum tersimpan. Periksa penyimpanan perangkat dan coba lagi.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton} accessibilityLabel="Kembali">
          <Ionicons name="arrow-back" size={20} color={colors.text} />
        </Pressable>
        <PageTitle title="Tambah transaksi" />
      </View>
      <View style={styles.segment}>
        <Pressable onPress={() => changeType('expense')} style={[styles.segmentItem, type === 'expense' && styles.segmentSelected]}>
          <Text style={[styles.segmentText, type === 'expense' && styles.segmentTextSelected]}>Pengeluaran</Text>
        </Pressable>
        <Pressable onPress={() => changeType('income')} style={[styles.segmentItem, type === 'income' && styles.segmentSelected]}>
          <Text style={[styles.segmentText, type === 'income' && styles.segmentTextSelected]}>Pemasukan</Text>
        </Pressable>
      </View>

      <View style={[styles.amountCard, type === 'income' && styles.incomeCard]}>
        <Text style={styles.label}>Nominal {type === 'income' ? 'pemasukan' : 'pengeluaran'}</Text>
        <View style={styles.amountRow}>
          <Text style={styles.currency}>Rp</Text>
          <TextInput
            value={amountText}
            onChangeText={(value) => setAmountText(value.replace(/\D/g, ''))}
            keyboardType="number-pad"
            placeholder="0"
            placeholderTextColor="#A6AAB2"
            style={styles.amountInput}
            accessibilityLabel="Nominal rupiah"
          />
        </View>
        {amount > 0 && Number.isSafeInteger(amount) ? <Text style={styles.amountPreview}>{formatRupiah(amount)}</Text> : null}
      </View>

      <Text style={styles.fieldLabel}>Nama transaksi</Text>
      <View style={styles.inputWrap}>
        <Ionicons name="create-outline" size={18} color={colors.muted} />
        <TextInput value={title} onChangeText={setTitle} placeholder="Contoh: Makan siang" placeholderTextColor={colors.muted} style={styles.input} maxLength={70} />
      </View>

      <Text style={styles.fieldLabel}>Kategori</Text>
      <View style={styles.chips}>
        {categories.map((item) => (
          <Pressable key={item} onPress={() => setCategory(item)} style={[styles.chip, category === item && styles.chipSelected]}>
            <Text style={[styles.chipText, category === item && styles.chipTextSelected]}>{item}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.fieldLabel}>Simpan ke</Text>
      <View style={styles.chips}>
        {accounts.map((item) => (
          <Pressable key={item} onPress={() => setAccount(item)} style={[styles.chip, account === item && styles.chipSelected]}>
            <Text style={[styles.chipText, account === item && styles.chipTextSelected]}>{item}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.fieldLabel}>Catatan (opsional)</Text>
      <View style={styles.inputWrap}>
        <Ionicons name="document-text-outline" size={18} color={colors.muted} />
        <TextInput value={note} onChangeText={setNote} placeholder="Tambahkan keterangan" placeholderTextColor={colors.muted} style={styles.input} maxLength={180} />
      </View>
      <Text style={styles.dateText}>Tanggal: {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <View style={styles.submit}><ActionButton label="Simpan transaksi" onPress={save} busy={saving} /></View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  backButton: { width: 38, height: 38, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface, marginTop: 1 },
  segment: { flexDirection: 'row', padding: 4, borderRadius: 13, backgroundColor: '#ECEFF3', marginBottom: 15 },
  segmentItem: { flex: 1, minHeight: 38, alignItems: 'center', justifyContent: 'center', borderRadius: 10 },
  segmentSelected: { backgroundColor: colors.surface },
  segmentText: { color: colors.muted, fontSize: 12, fontWeight: '600' },
  segmentTextSelected: { color: colors.text },
  amountCard: { padding: 17, borderRadius: 16, backgroundColor: '#FFF8DC', marginBottom: 17 },
  incomeCard: { backgroundColor: colors.greenSoft },
  label: { color: colors.muted, fontSize: 12 },
  amountRow: { flexDirection: 'row', alignItems: 'center', marginTop: 5 },
  currency: { color: colors.text, fontSize: 24, fontWeight: '800', marginRight: 7 },
  amountInput: { flex: 1, color: colors.text, fontSize: 28, fontWeight: '800', paddingVertical: 0 },
  amountPreview: { color: colors.muted, fontSize: 11, marginTop: 4 },
  fieldLabel: { color: colors.text, fontSize: 12, fontWeight: '700', marginBottom: 7, marginTop: 4 },
  inputWrap: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 13, borderRadius: 13, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, marginBottom: 15 },
  input: { flex: 1, color: colors.text, fontSize: 13, paddingVertical: 11 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  chip: { paddingHorizontal: 12, paddingVertical: 9, borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  chipSelected: { borderColor: colors.yellow, backgroundColor: colors.yellowSoft },
  chipText: { color: colors.muted, fontSize: 11 },
  chipTextSelected: { color: colors.text, fontWeight: '700' },
  dateText: { color: colors.muted, fontSize: 11, marginBottom: 12 },
  error: { color: colors.red, fontSize: 12, lineHeight: 17, marginBottom: 10 },
  submit: { marginTop: 'auto', paddingTop: 10 },
});
