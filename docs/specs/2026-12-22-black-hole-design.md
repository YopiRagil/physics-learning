# Physic: Modul Lubang Hitam — Desain

Tanggal: 2026-12-22. Pemilik: Yopi ("Lanjutkan 5 materi selanjutnya"). Isi modul adalah usulan Claude, boleh diubah. Id `black-hole`, rumus di `src/core/physics/blackhole.ts` (jangan diubah). Aturan proyek: `CLAUDE.md`. Semua tingkat `reviewed: false`.

## 1. Maksud
Lubang hitam memperlihatkan kecepatan lepas, relativitas umum (waktu melambat), dan bahwa ukuran cakrawala sebanding massa.

## 2. Tingkat
- **Dasar (`squeeze`, statis):** sebuah benda dimampatkan; laju lepas (`escapeSpeed`) naik dan mencapai c tepat di radius Schwarzschild. Gambar benda mengecil dan panah cahaya/roket yang lolos atau tidak.
- **Menengah (`clocks`, animasi):** dua jam: jam jauh dan jam diam di r = x·r_s; jam dekat berjalan lebih lambat dengan faktor `timeDilation`. Putaran animasi: 1 detik animasi = 1 satuan waktu jauh.
- **Lanjut (`anatomy`, statis):** cakrawala, bola foton 1,5 r_s, orbit stabil terdalam 3 r_s, posisi pengamat r = x·r_s, beda percepatan pasang surut pada tinggi 2 m (`tidalAcceleration`; tampilkan "tidak bermakna" bila r < 200 m), suhu Hawking, pembelokan cahaya medan lemah pada b = 10 r_s.

## 3. Slider
| Tingkat | id | Rentang | Awal |
|---|---|---|---|
| Dasar | `body` (pilihan) | 'earth' (5,972e24 kg, radius 6371 km), 'sun' (SOLAR_MASS, 696000 km), 'star10' (10 × SOLAR_MASS, anggap radius 4 × 10⁶ km) | 'sun' |
| Dasar | `shrink` (pilihan, radius sebagai kelipatan r_s) | 'asli','1000','10','2','1' | 'asli' |
| Menengah | `x` (r/r_s) | 1,01–10 langkah 0,01 | 2 |
| Lanjut | `mass` (pilihan) | '10' M☉, '1000', '4300000' (Sgr A*), '6500000000' (M87*) | '10' |
| Lanjut | `x` (r/r_s) | 1,5–20 langkah 0,5 | 3 |

## 4. Nilai acuan (dicek di Node)
- r_s: Bumi 8,87 mm; Matahari 2,953 km; 10 M☉ 29,53 km; Sgr A* 1,27 × 10⁷ km. Laju lepas permukaan Bumi 11,19 km/s.
- Faktor waktu: x = 1,01 → 0,0995; 1,5 → 0,5774; 2 → 0,7071; 3 → 0,8165; 10 → 0,9487.
- Suhu Hawking: 1 M☉ 6,17 × 10⁻⁸ K; 10 M☉ 6,17 × 10⁻⁹ K; Sgr A* 1,435 × 10⁻¹⁴ K. Pasang surut 2 m di r_s: 10 M☉ 2,061 × 10⁸ m/s²; Sgr A* 0,001115 m/s². Pembelokan di b = 10 r_s: 0,2 rad. Di tepi Matahari: 1,751″.

## 5. Catatan jujur (pemeriksa fisika mengonfirmasi)
Model Schwarzschild (tidak berputar, tidak bermuatan); lubang hitam nyata berputar sehingga radius berubah. Laju lepas Newton kebetulan memberi radius yang sama, penjelasan sebenarnya relativitas umum. Faktor waktu untuk pengamat yang ditahan diam, bukan yang jatuh bebas atau mengorbit. Pasang surut memakai rumus Newton. Radiasi Hawking belum pernah diamati. Massa Sgr A* dan M87* nilai pengamatan yang dibulatkan.
