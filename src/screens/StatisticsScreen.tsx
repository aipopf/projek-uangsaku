import Svg, { Circle } from 'react-native-svg';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import PageTitle from '../components/PageTitle';
import Screen from '../components/Screen';
import { useFinanceStore } from '../stores/financeStore';
import { colors } from '../theme';
import { currentMonthTransactions, spendingByCategory, totalForType } from '../utils/finance';
import { formatRupiah } from '../utils/format';

const segmentColors = [colors.yellow, '#292D34', '#8CA6D8', '#E4E9F1', '#F3B87A', '#8BC7AE'];
const chartSize = 178;
const chartRadius = 68;
const chartCircumference = 2 * Math.PI * chartRadius;

export default function StatisticsScreen() {
  const transactions = useFinanceStore((state) => state.transactions);
  const monthTransactions = useMemo(() => currentMonthTransactions(transactions), [transactions]);
  const categories = useMemo(() => spendingByCategory(monthTransactions), [monthTransactions]);
  const expenses = totalForType(monthTransactions, 'expense');
  const income = totalForType(monthTransactions, 'income');
  let offset = 0;

  return (
    <Screen>
      <PageTitle title="Statistik" subtitle="Ringkasan pemasukan dan pengeluaran bulan ini." />
      <View style={styles.monthPill}><Text style={styles.monthText}>{new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}</Text></View>
      <View style={styles.summaryCards}>
        <View style={styles.summaryCard}><Text style={styles.cardLabel}>Pemasukan</Text><Text style={[styles.cardAmount, styles.income]}>{formatRupiah(income)}</Text></View>
        <View style={styles.summaryCard}><Text style={styles.cardLabel}>Pengeluaran</Text><Text style={[styles.cardAmount, styles.expense]}>{formatRupiah(expenses)}</Text></View>
      </View>
      <View style={styles.chartCard}>
        <Text style={styles.chartTitle}>Ke mana uangmu pergi?</Text>
        {expenses > 0 ? (
          <View style={styles.chartWrap}>
            <Svg width={chartSize} height={chartSize} viewBox={`0 0 ${chartSize} ${chartSize}`}>
              <Circle cx={chartSize / 2} cy={chartSize / 2} r={chartRadius} stroke="#F0F2F5" strokeWidth="19" fill="none" />
              {categories.map((entry, index) => {
                const length = chartCircumference * (entry.amount / expenses);
                const segmentOffset = offset;
                offset += length;
                return (
                  <Circle
                    key={entry.category}
                    cx={chartSize / 2}
                    cy={chartSize / 2}
                    r={chartRadius}
                    stroke={segmentColors[index % segmentColors.length]}
                    strokeWidth="19"
                    fill="none"
                    strokeDasharray={`${Math.max(0, length - 3)} ${chartCircumference}`}
                    strokeDashoffset={-segmentOffset}
                    rotation="-90"
                    origin={`${chartSize / 2}, ${chartSize / 2}`}
                  />
                );
              })}
            </Svg>
            <View style={styles.chartCenter}>
              <Text style={styles.centerLabel}>Total pengeluaran</Text>
              <Text style={styles.centerAmount}>{formatRupiah(expenses)}</Text>
              <Text style={styles.centerMonth}>bulan ini</Text>
            </View>
          </View>
        ) : (
          <Text style={styles.empty}>Belum ada pengeluaran bulan ini.</Text>
        )}
        {categories.map((entry, index) => (
          <View key={entry.category} style={styles.legendRow}>
            <View style={[styles.dot, { backgroundColor: segmentColors[index % segmentColors.length] }]} />
            <Text style={styles.legendName}>{entry.category}</Text>
            <Text style={styles.legendAmount}>{formatRupiah(entry.amount)}</Text>
            <Text style={styles.legendPercent}>{expenses ? `${Math.round((entry.amount / expenses) * 100)}%` : '0%'}</Text>
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  monthPill: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, backgroundColor: colors.surface, marginBottom: 12 },
  monthText: { color: colors.text, fontSize: 12, fontWeight: '700', textTransform: 'capitalize' },
  summaryCards: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  summaryCard: { flex: 1, padding: 14, borderRadius: 15, backgroundColor: colors.surface },
  cardLabel: { color: colors.muted, fontSize: 11 },
  cardAmount: { fontSize: 15, fontWeight: '800', marginTop: 8 },
  income: { color: colors.green },
  expense: { color: colors.red },
  chartCard: { alignItems: 'center', padding: 17, backgroundColor: colors.surface, borderRadius: 18 },
  chartTitle: { alignSelf: 'flex-start', color: colors.text, fontSize: 15, fontWeight: '800' },
  chartWrap: { width: chartSize, height: chartSize, alignItems: 'center', justifyContent: 'center', marginVertical: 15 },
  chartCenter: { position: 'absolute', alignItems: 'center' },
  centerLabel: { color: colors.muted, fontSize: 10 },
  centerAmount: { color: colors.text, fontSize: 17, fontWeight: '800', marginTop: 3 },
  centerMonth: { color: colors.muted, fontSize: 10, marginTop: 2 },
  legendRow: { width: '100%', flexDirection: 'row', alignItems: 'center', marginTop: 13 },
  dot: { width: 9, height: 9, borderRadius: 5, marginRight: 8 },
  legendName: { flex: 1, color: colors.text, fontSize: 11 },
  legendAmount: { color: colors.text, fontSize: 11, fontWeight: '700' },
  legendPercent: { width: 38, color: colors.muted, fontSize: 10, textAlign: 'right' },
  empty: { color: colors.muted, paddingVertical: 44, fontSize: 13 },
});
