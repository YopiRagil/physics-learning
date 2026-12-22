# Physic: Modul Bintang dan Diagram HR — Desain

Tanggal: 2026-12-22. Pemilik: Yopi ("Lanjutkan 5 materi selanjutnya"). Isi modul adalah usulan Claude, boleh diubah. Id `stars`, rumus di `src/core/physics/stars.ts` (jangan diubah). Aturan proyek: `CLAUDE.md`. Semua tingkat `reviewed: false`.

## 1. Maksud
Warna bintang menunjukkan suhunya, dan massa awalnya menentukan terang, umur, dan akhir hidupnya.

## 2. Tingkat
- **Dasar (`color`, statis):** bintang digambar dengan warna perkiraan menurut suhu; ukuran digambar dengan skala logaritmik (disebutkan) di samping Matahari. Luminositas (L☉) dari `luminosity`, panjang gelombang puncak (nm) dari `peakWavelength`.
- **Menengah (`hr`, statis):** diagram HR (sumbu suhu terbalik, sumbu luminositas logaritmik), garis deret utama dari `mainSequence`, titik bintang terpilih, L, R, T, umur deret utama, dan akhir hidup (`fate`) dengan gambar tahapannya.
- **Lanjut (`distance`, statis):** jarak, fluks (W/m²), magnitudo semu bolometrik, paralaks (detik busur), waktu tempuh cahaya (tahun cahaya).

## 3. Slider
| Tingkat | id | Rentang | Awal |
|---|---|---|---|
| Dasar | `temperature` (K) | 2500–30000 langkah 100 | 5800 |
| Dasar | `radius` (pilihan, R☉) | '0.01','0.1','1','10','100','1000' | '1' |
| Menengah | `mass` (M☉) | 0,2–20 langkah 0,1 | 1 |
| Lanjut | `star` (pilihan luminositas L☉) | '0.01','1','25','10000' | '1' |
| Lanjut | `distance` (parsec) | 1–1000 langkah 1 | 10 |

## 4. Nilai acuan (dicek di Node)
- Matahari (1 R☉, 5772 K): 3,828 × 10²⁶ W = 1 L☉; puncak 502 nm.
- Deret utama (L = M^3,5, R = M^0,8, umur 10·M/L miliar tahun): 0,5 M☉ → 0,08839 L☉, 0,5743 R☉, 4153 K, 56,57 miliar th; 2 → 11,31; 1,741; 8023 K; 1,768; 10 → 3162; 6,31; 17230 K; 0,03162; 20 → 35780; 10,99; 23950 K; 0,00559.
- 1 L☉ di 10 pc: magnitudo 4,74; 25 L☉ di 7,68 pc: 0,672. Fluks Matahari di 1 SA: 1361 W/m².

## 5. Catatan jujur (pemeriksa fisika mengonfirmasi)
Hukum pangkat deret utama hanya perkiraan kasar (bintang nyata menyebar). Batas akhir hidup (0,5; 8; 20 M☉) tidak pasti dan bergantung komposisi, rotasi, dan pasangan bintang. Bintang dianggap benda hitam. Warna layar hanya perkiraan. Katai merah belum ada yang sempat mati karena umurnya lebih panjang daripada umur alam semesta (sekitar 13,8 miliar tahun).
