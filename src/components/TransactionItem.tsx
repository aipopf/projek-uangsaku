import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme';
import type { Transaction } from '../types/finance';
import { formatRupiah } from '../utils/format';

type TransactionItemProps = { transaction: Transaction; onPress?: () => void };

const categoryIcons: Record<string, keyof typeof Ionicons.glyphMap> = {
  'Makan & minum': 'restaurant-outline',
  Transportasi: 'bus-outline',
  Belanja: 'cart-outline',
  Tagihan: 'receipt-outline',
  Freelance: 'laptop-outline',
  Gaji: 'briefcase-outline',
};

export default function TransactionItem({ transaction, onPress }: TransactionItemProps) {
  const isIncome = transaction.type === 'income';
  const icon = categoryIcons[transaction.category] ?? 'wallet-outline';

  return (
    <Pressable onPress={onPress} style={styles.row}>
      <View style={[styles.iconWrap, isIncome && styles.incomeIcon]}>
        <Ionicons name={icon} size={19} color={isIncome ? colors.green : colors.text} />
      </View>
      <View style={styles.details}>
        <Text style={styles.title} numberOfLines={1}>{transaction.title}</Text>
        <Text style={styles.meta}>{transaction.category} · {transaction.account}</Text>
      </View>
      <Text style={[styles.amount, isIncome && styles.incomeAmount]}>
        {isIncome ? '+' : '−'}{formatRupiah(transaction.amount)}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F1F3F6',
  },
  incomeIcon: { backgroundColor: colors.greenSoft },
  details: { flex: 1, minWidth: 0, marginHorizontal: 12 },
  title: { color: colors.text, fontSize: 14, fontWeight: '700' },
  meta: { color: colors.muted, fontSize: 11, marginTop: 4 },
  amount: { color: colors.text, fontSize: 13, fontWeight: '700' },
  incomeAmount: { color: colors.green },
});
