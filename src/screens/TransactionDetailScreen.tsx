import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import ActionButton from '../components/ActionButton';
import PageTitle from '../components/PageTitle';
import DetailRow from '../components/DetailRow';
import Screen from '../components/Screen';
import { useFinanceStore } from '../stores/financeStore';
import { colors } from '../theme';
import { formatDate, formatRupiah } from '../utils/format';

export default function TransactionDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const transaction = useFinanceStore((state) => state.transactions.find((item) => item.id === id));
  const remove = useFinanceStore((state) => state.remove);
  const [error, setError] = useState('');
  const isIncome = transaction?.type === 'income';

  function confirmDelete() {
    if (!transaction) return;
    Alert.alert('Hapus transaksi?', 'Catatan ini akan dihapus dari perangkat.', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: () => {
          remove(transaction.id)
            .then(() => router.back())
            .catch((cause: unknown) => {
              console.error('Gagal menghapus transaksi:', cause);
              setError('Transaksi belum dapat dihapus. Coba lagi.');
            });
        },
      },
    ]);
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton} accessibilityLabel="Kembali">
          <Ionicons name="arrow-back" size={20} color={colors.text} />
        </Pressable>
        <PageTitle title="Detail transaksi" />
      </View>
      {transaction ? (
        <>
          <View style={styles.main}>
            <View style={[styles.icon, isIncome && styles.incomeIcon]}>
              <Ionicons name={isIncome ? 'arrow-down-outline' : 'restaurant-outline'} size={23} color={isIncome ? colors.green : colors.text} />
            </View>
            <Text style={styles.name}>{transaction.title}</Text>
            <Text style={[styles.amount, isIncome && styles.incomeAmount]}>{isIncome ? '+' : '−'}{formatRupiah(transaction.amount)}</Text>
            <Text style={styles.status}>●  Tersimpan di perangkat</Text>
          </View>
          <View style={styles.details}>
            <DetailRow label="Kategori" value={transaction.category} />
            <DetailRow label="Tanggal" value={formatDate(transaction.date)} />
            <DetailRow label="Akun" value={transaction.account} />
            <DetailRow label="Jenis" value={isIncome ? 'Pemasukan' : 'Pengeluaran'} />
          </View>
          {transaction.note ? <View style={styles.note}><Text style={styles.noteLabel}>Catatan</Text><Text style={styles.noteText}>{transaction.note}</Text></View> : null}
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <View style={styles.deleteButton}><ActionButton label="Hapus transaksi" onPress={confirmDelete} secondary /></View>
        </>
      ) : <Text style={styles.notFound}>Transaksi ini tidak ditemukan.</Text>}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  backButton: { width: 38, height: 38, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface, marginTop: 1 },
  main: { alignItems: 'center', paddingVertical: 14 },
  icon: { width: 52, height: 52, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.yellowSoft },
  incomeIcon: { backgroundColor: colors.greenSoft },
  name: { color: colors.text, fontSize: 15, fontWeight: '700', marginTop: 10 },
  amount: { color: colors.text, fontSize: 27, fontWeight: '800', marginTop: 7 },
  incomeAmount: { color: colors.green },
  status: { color: colors.green, fontSize: 11, marginTop: 8 },
  details: { paddingHorizontal: 15, paddingVertical: 3, borderRadius: 15, backgroundColor: colors.surface, marginTop: 10 },
  detailRow: { minHeight: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.border },
  detailLabel: { color: colors.muted, fontSize: 12 },
  detailValue: { color: colors.text, fontSize: 12, fontWeight: '600', maxWidth: '60%', textAlign: 'right' },
  note: { padding: 15, borderRadius: 15, backgroundColor: colors.surface, marginTop: 12 },
  noteLabel: { color: colors.muted, fontSize: 11 },
  noteText: { color: colors.text, fontSize: 13, lineHeight: 19, marginTop: 6 },
  deleteButton: { marginTop: 22 },
  error: { color: colors.red, fontSize: 12, marginTop: 12 },
  notFound: { color: colors.muted, textAlign: 'center', padding: 25 },
});
