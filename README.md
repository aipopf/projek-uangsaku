# KeuanganKu

Aplikasi pencatat keuangan pribadi berbahasa Indonesia, dibuat dengan React Native, Expo Router, TypeScript, Zustand, dan SQLite.

## Menjalankan aplikasi

```bash
npm install
npx expo start
```

Transaksi dan anggaran saat ini disimpan di SQLite pada perangkat. Supabase, sinkronisasi akun, dan RevenueCat belum dikonfigurasi; tambahkan kredensial melalui konfigurasi lingkungan yang sesuai sebelum mengaktifkannya. Insight pada tab terkait dihitung secara lokal dan bukan hasil layanan AI daring.

## Fitur saat ini

- Ringkasan saldo bulanan, pemasukan, pengeluaran, serta anggaran kategori.
- Tambah, cari, lihat detail, dan hapus transaksi.
- Statistik pengeluaran bulanan dan insight dasar berdasarkan transaksi lokal.
- Batas anggaran bulanan per kategori.
