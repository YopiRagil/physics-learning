# Physic: Modul Pasang Surut — Desain

Tanggal: 2026-12-22. Pemilik: Yopi. Status: Yopi meminta tiga materi berikutnya dengan animasi; isi adalah usulan Claude (**[Saya]**).

## Tujuan (id `tides`, rumus di `src/core/physics/tides.ts`)
- **Dasar (animasi):** dua tonjolan air, Bumi berotasi, satu titik pantai mengalami dua pasang dan dua surut tiap sekitar 24 jam 50 menit.
- **Menengah (animasi):** gabungan Bulan dan Matahari; slider sudut Matahari–Bulan 0–180° (pasang purnama dan perbani); grafik tinggi air.
- **Lanjut (animasi):** percepatan pasang surut di sekeliling Bumi; slider jarak Bulan 0,8–1,2 kali jarak rata-rata.

## Rumus (**pemeriksa fisika mengonfirmasi**)
Tinggi pasang kesetimbangan h = (M/M_B)(R⁴/d³)·(3cos²ψ − 1)/2; percepatan pasang surut di titik segaris ≈ 2GMR/d³. M Bulan 7,342×10²² kg, d 3,844×10⁸ m; M Matahari 1,989×10³⁰ kg, d 1,496×10¹¹ m; M Bumi 5,972×10²⁴ kg; R 6,371×10⁶ m.

## Catatan jujur
Model kesetimbangan pada Bumi berlapis air seluruhnya, di ekuator, Bulan sebidang. Pasang nyata sangat dipengaruhi bentuk pantai dan dasar laut.
