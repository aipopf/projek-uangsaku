import { Link } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme';

export default function NotFoundScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Halaman tidak ditemukan</Text>
      <Link href="/" style={styles.link}>Kembali ke beranda</Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: colors.background },
  title: { color: colors.text, fontSize: 20, fontWeight: '800' },
  link: { color: '#8D7000', fontSize: 14, marginTop: 15 },
});
