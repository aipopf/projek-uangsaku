import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import PageTitle from '../components/PageTitle';
import Screen from '../components/Screen';
import TransactionItem from '../components/TransactionItem';
import { useFinanceStore } from '../stores/financeStore';
import { colors } from '../theme';
import type { TransactionType } from '../types/finance';
import { formatDate } from '../utils/format';

type Filter = 'all' | TransactionType;

export default function HistoryScreen() {
  const router = useRouter();
  const transactions = useFinanceStore((state) => state.transactions);
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => transactions.filter((transaction) => {
    const matchesType = filter === 'all' || transaction.type === filter;
    const search = query.trim().toLocaleLowerCase('id-ID');
    const matchesQuery = !search || `${transaction.title} ${transaction.category}`.toLocaleLowerCase('id-ID').includes(search);
    return matchesType && matchesQuery;
  }), [filter, query, transactions]);

  return (
    <Screen>
      <View style={styles.titleRow}>
        <PageTitle title="Riwayat transaksi" subtitle="Semua catatan keuanganmu, tersusun rapi." />
        <Pressable onPress={() => router.push('/transaction/new')} style={styles.addButton} accessibilityLabel="Tambah transaksi">
          <Ionicons name="add" size={22} color={colors.text} />
        </Pressable>
      </View>
      <View style={styles.searchBox}>
        <Ionicons name="search-outline" size={18} color={colors.muted} />
        <TextInput value={query} onChangeText={setQuery} placeholder="Cari transaksi" placeholderTextColor={colors.muted} style={styles.searchInput} />
      </View>
      <View style={styles.filters}>
        {([
          ['all', 'Semua'],
          ['income', 'Pemasukan'],
          ['expense', 'Pengeluaran'],
        ] as const).map(([key, label]) => (
          <Pressable key={key} onPress={() => setFilter(key)} style={[styles.filterButton, filter === key && styles.filterActive]}>
            <Text style={[styles.filterText, filter === key && styles.filterTextActive]}>{label}</Text>
          </Pressable>
        ))}
      </View>
      <Text style={styles.count}>{filtered.length} transaksi</Text>
      {filtered.length ? filtered.map((transaction, index) => {
        const previous = filtered[index - 1];
        const showDate = !previous || previous.date !== transaction.date;
        return (
          <View key={transaction.id}>
            {showDate ? <Text style={styles.dateLabel}>{formatDate(transaction.date)}</Text> : null}
            <TransactionItem
              transaction={transaction}
              onPress={() => router.push({ pathname: '/transaction/[id]', params: { id: transaction.id } })}
            />
          </View>
        );
      }) : <Text style={styles.empty}>Belum ada transaksi yang cocok.</Text>}
    </Screen>
  );
}

const styles = StyleSheet.create({
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  addButton: { width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.yellow },
  searchBox: { minHeight: 46, flexDirection: 'row', alignItems: 'center', gap: 9, backgroundColor: colors.surface, paddingHorizontal: 13, borderRadius: 13, borderWidth: 1, borderColor: colors.border },
  searchInput: { flex: 1, color: colors.text, fontSize: 13 },
  filters: { flexDirection: 'row', backgroundColor: '#EEF0F4', borderRadius: 12, padding: 4, marginTop: 14 },
  filterButton: { flex: 1, minHeight: 35, alignItems: 'center', justifyContent: 'center', borderRadius: 9 },
  filterActive: { backgroundColor: colors.surface },
  filterText: { color: colors.muted, fontSize: 11, fontWeight: '600' },
  filterTextActive: { color: colors.text },
  count: { color: colors.muted, fontSize: 11, marginTop: 17 },
  dateLabel: { color: colors.text, fontSize: 13, fontWeight: '700', marginTop: 14 },
  empty: { color: colors.muted, textAlign: 'center', paddingVertical: 40, fontSize: 13 },
});
